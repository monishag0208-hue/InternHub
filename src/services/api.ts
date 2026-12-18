import { API_BASE } from '../config';
import { Task, Announcement } from '../types';

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 8000);
  try {
    const res = await fetch(`${API_BASE}${path}`, {
      ...options,
      headers: { 'Content-Type': 'application/json' },
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(`Server error (${res.status})`);
    return (await res.json()) as T;
  } catch (e: any) {
    if (e.name === 'AbortError') throw new Error('Request timed out. Check your connection.');
    if (typeof e.message === 'string' && e.message.startsWith('Server error')) throw e;
    throw new Error('Cannot reach the server. Check WiFi and API address.');
  } finally {
    clearTimeout(timer);
  }
}

export async function getTasks(): Promise<Task[]> {
  const data = await request<Task[]>('/tasks');
  return data.reverse();
}

export async function createTask(task: Task): Promise<Task> {
  return request<Task>('/tasks', { method: 'POST', body: JSON.stringify(task) });
}

export async function updateTask(id: string, patch: Partial<Task>): Promise<Task> {
  return request<Task>(`/tasks/${id}`, { method: 'PATCH', body: JSON.stringify(patch) });
}

export async function getAnnouncements(): Promise<Announcement[]> {
  return request<Announcement[]>('/announcements');
}