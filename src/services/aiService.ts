import AsyncStorage from '@react-native-async-storage/async-storage';
import { AI_BASE } from '../config';
import { Task } from '../types';
import { TaskPlan, buildOfflinePlan } from '../utils/offlinePlan';

const key = (id: string) => `ai:plan:${id}`;

export async function getCachedPlan(id: string): Promise<TaskPlan | null> {
  try {
    const raw = await AsyncStorage.getItem(key(id));
    return raw ? (JSON.parse(raw) as TaskPlan) : null;
  } catch {
    return null;
  }
}

export async function getTaskPlan(task: Task): Promise<TaskPlan> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 25000);
  try {
    const res = await fetch(`${AI_BASE}/ai/breakdown`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: task.title,
        description: task.description,
        deadline: task.deadline,
      }),
      signal: controller.signal,
    });
    if (!res.ok) throw new Error(`AI server error (${res.status})`);
    const data = await res.json();
    if (!Array.isArray(data.steps) || data.steps.length === 0) throw new Error('Empty AI response');

    const plan: TaskPlan = {
      steps: data.steps.map(String),
      tips: Array.isArray(data.tips) ? data.tips.map(String) : [],
      source: 'ai',
    };
    await AsyncStorage.setItem(key(task.id), JSON.stringify(plan));
    return plan;
  } catch {
    // AI unreachable: use the saved AI plan if there is one, else the offline plan.
    return (await getCachedPlan(task.id)) ?? buildOfflinePlan(task);
  } finally {
    clearTimeout(timer);
  }
}