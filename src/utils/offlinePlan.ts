import { Task } from '../types';

export type TaskPlan = {
  steps: string[];
  tips: string[];
  source: 'ai' | 'offline';
};

export function daysUntil(deadline: string, today: Date = new Date()): number | null {
  const d = new Date(`${deadline}T00:00:00`);
  if (isNaN(d.getTime())) return null;
  const start = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  return Math.round((d.getTime() - start.getTime()) / 86400000);
}

export function buildOfflinePlan(
  task: Pick<Task, 'title' | 'description' | 'deadline'>,
  today: Date = new Date()
): TaskPlan {
  const text = `${task.title} ${task.description}`.toLowerCase();
  const steps: string[] = [`Read the task again and note what must be delivered: "${task.title}".`];

  if (/(api|rest|fetch)/.test(text)) steps.push('Test the API in the browser first, then connect it to the app.');
  if (/(screen|ui|design|login|form)/.test(text)) steps.push('Sketch the screen and list the components you need.');
  if (/(report|document|readme)/.test(text)) steps.push('Write an outline first, then fill each section and add screenshots.');
  if (/(github|repo|push|commit)/.test(text)) steps.push('Commit small changes often and push to GitHub.');

  steps.push('Build the main part first, then handle errors and edge cases.');
  steps.push('Test everything once on your phone and fix the bugs.');
  steps.push('Submit your work with a clear note for your mentor.');

  const tips: string[] = [];
  const left = daysUntil(task.deadline, today);
  if (left === null) tips.push('Check the deadline with your mentor.');
  else if (left < 0) tips.push('This task is overdue. Submit what you have and tell your mentor.');
  else if (left === 0) tips.push('Due today. Finish the must-have part first.');
  else if (left <= 2) tips.push(`Only ${left} day(s) left. Start now and submit early.`);
  else tips.push(`${left} days left. Plan one small milestone per day.`);
  tips.push('Ask your mentor early if any requirement is unclear.');

  return { steps, tips, source: 'offline' };
}