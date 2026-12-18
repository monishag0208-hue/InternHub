import { createContext, useCallback, useContext, useEffect, useRef, useState, ReactNode } from 'react';
import { AppState } from 'react-native';
import NetInfo from '@react-native-community/netinfo';
import { Task } from '../types';
import {
  loadCachedTasks,
  saveCachedTasks,
  loadQueue,
  saveQueue,
  loadLastSynced,
  QueuedAction,
} from '../services/storage';
import { syncOnce } from '../services/syncService';
import {
  setupNotifications,
  notifyNow,
  scheduleDeadlineReminder,
  cancelReminder,
} from '../services/notifications';
import { registerBackgroundSync } from '../services/backgroundSync';
import { useAuth } from './AuthContext';

type NewTask = { title: string; description: string; deadline: string; mentor: string };

type TasksState = {
  tasks: Task[];
  loading: boolean;
  refreshing: boolean;
  syncing: boolean;
  error: string | null;
  lastUpdated: Date | null;
  offline: boolean;
  pending: number;
  refresh: () => Promise<void>;
  addTask: (input: NewTask) => Promise<void>;
  submitWork: (id: string, link: string, note: string) => Promise<void>;
  approveTask: (id: string) => Promise<void>;
};

const TasksContext = createContext<TasksState | null>(null);
const POLL_MS = 10000;

export function TasksProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth();
  const userRef = useRef(user);
  userRef.current = user;

  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [syncing, setSyncing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [connected, setConnected] = useState(true);
  const [serverDown, setServerDown] = useState(false);
  const [pending, setPending] = useState(0);

  const tasksRef = useRef<Task[]>([]);
  const syncingRef = useRef(false);
  const connectedRef = useRef(true);

  const persist = async (next: Task[]) => {
    tasksRef.current = next;
    setTasks(next);
    await saveCachedTasks(next);
  };

  const enqueue = async (action: QueuedAction) => {
    const queue = await loadQueue();
    const next = [...queue, action];
    await saveQueue(next);
    setPending(next.length);
  };

  const refreshReminders = (list: Task[]) => {
    if (userRef.current?.role !== 'Intern') return;
    list.forEach((t) => {
      if (t.status === 'Pending') scheduleDeadlineReminder(t);
      else cancelReminder(t.id);
    });
  };

  const detectChanges = (prev: Task[], next: Task[]) => {
    const u = userRef.current;
    if (!u || prev.length === 0) return;
    const before = new Map(prev.map((t) => [t.id, t]));

    if (u.role === 'Intern') {
      const added = next.filter((t) => !before.has(t.id));
      if (added.length > 0) {
        notifyNow('New task', added.length === 1 ? added[0].title : `${added.length} new tasks assigned`);
      }
      const approved = next.filter(
        (t) => before.get(t.id)?.status === 'Submitted' && t.status === 'Done'
      );
      if (approved.length > 0) {
        notifyNow('Work approved', approved.length === 1 ? approved[0].title : `${approved.length} tasks approved`);
      }
    } else {
      const submitted = next.filter((t) => {
        const old = before.get(t.id);
        return old && old.status !== 'Submitted' && t.status === 'Submitted';
      });
      if (submitted.length > 0) {
        notifyNow('New submission', submitted.length === 1 ? submitted[0].title : `${submitted.length} new submissions`);
      }
    }
  };

  const sync = useCallback(async () => {
    if (syncingRef.current) return;
    syncingRef.current = true;
    setSyncing(true);
    try {
      const res = await syncOnce();
      setPending(res.pending);
      if (res.blocked) {
        setServerDown(true);
        return;
      }
      setServerDown(false);
      if (res.tasks) {
        const prev = tasksRef.current;
        const changed = JSON.stringify(prev) !== JSON.stringify(res.tasks);
        if (changed) {
          detectChanges(prev, res.tasks);
          refreshReminders(res.tasks);
          tasksRef.current = res.tasks;
          setTasks(res.tasks);
        }
        setLastUpdated(new Date());
        setError(null);
      }
    } catch (e: any) {
      setServerDown(true);
      if (tasksRef.current.length === 0) setError(e.message);
    } finally {
      syncingRef.current = false;
      setSyncing(false);
      setLoading(false);
    }
  }, []);

  // Start: show saved data first, then sync with the server.
  useEffect(() => {
    (async () => {
      const cached = await loadCachedTasks();
      if (cached.length > 0) {
        tasksRef.current = cached;
        setTasks(cached);
        setLoading(false);
      }
      setPending((await loadQueue()).length);
      const last = await loadLastSynced();
      if (last) setLastUpdated(new Date(last));
      setupNotifications();
      registerBackgroundSync();
      sync();
    })();
    const timer = setInterval(sync, POLL_MS);
    return () => clearInterval(timer);
  }, [sync]);

  // Sync again when internet comes back.
  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      const isConnected = !!state.isConnected;
      const was = connectedRef.current;
      connectedRef.current = isConnected;
      setConnected(isConnected);
      if (!was && isConnected) sync();
    });
    return unsubscribe;
  }, [sync]);

  // Sync when the app comes back to the foreground.
  useEffect(() => {
    const sub = AppState.addEventListener('change', (state) => {
      if (state === 'active') sync();
    });
    return () => sub.remove();
  }, [sync]);

  // Schedule reminders when an intern logs in.
  useEffect(() => {
    refreshReminders(tasksRef.current);
  }, [user?.id]);

  const refresh = async () => {
    setRefreshing(true);
    await sync();
    setRefreshing(false);
  };

  const addTask = async (input: NewTask) => {
    const task: Task = { id: Date.now().toString(), status: 'Pending', ...input };
    await persist([task, ...tasksRef.current]);
    await enqueue({ type: 'create', task });
    sync();
  };

  const applyUpdate = async (id: string, patch: Partial<Task>) => {
    await persist(tasksRef.current.map((t): Task => (t.id === id ? { ...t, ...patch } : t)));
    await enqueue({ type: 'update', id, patch });
    sync();
  };

  const submitWork = async (id: string, link: string, note: string) => {
    cancelReminder(id);
    await applyUpdate(id, { status: 'Submitted', submissionLink: link, submissionNote: note });
  };

  const approveTask = async (id: string) => {
    await applyUpdate(id, { status: 'Done' });
  };

  const offline = !connected || serverDown;

  return (
    <TasksContext.Provider
      value={{
        tasks,
        loading,
        refreshing,
        syncing,
        error,
        lastUpdated,
        offline,
        pending,
        refresh,
        addTask,
        submitWork,
        approveTask,
      }}
    >
      {children}
    </TasksContext.Provider>
  );
}

export function useTasks() {
  const ctx = useContext(TasksContext);
  if (!ctx) throw new Error('useTasks must be used inside TasksProvider');
  return ctx;
}