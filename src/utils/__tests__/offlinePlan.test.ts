import { buildOfflinePlan, daysUntil } from '../offlinePlan';

const today = new Date(2026, 11, 20); // 20 Dec 2026

describe('daysUntil', () => {
  it('counts days to the deadline', () => {
    expect(daysUntil('2026-12-25', today)).toBe(5);
    expect(daysUntil('2026-12-20', today)).toBe(0);
    expect(daysUntil('2026-12-18', today)).toBe(-2);
  });
  it('returns null for a bad date', () => {
    expect(daysUntil('bad', today)).toBeNull();
  });
});

describe('buildOfflinePlan', () => {
  const apiTask = {
    title: 'API Integration',
    description: 'Connect the app to the REST API',
    deadline: '2026-12-25',
  };

  it('adds an API step for API tasks', () => {
    const plan = buildOfflinePlan(apiTask, today);
    expect(plan.steps.some((s) => s.includes('Test the API'))).toBe(true);
  });

  it('does not add an API step for other tasks', () => {
    const plan = buildOfflinePlan(
      { title: 'Write Report', description: 'Report with screenshots', deadline: '2026-12-25' },
      today
    );
    expect(plan.steps.some((s) => s.includes('Test the API'))).toBe(false);
  });

  it('is marked as offline and has steps and tips', () => {
    const plan = buildOfflinePlan(apiTask, today);
    expect(plan.source).toBe('offline');
    expect(plan.steps.length).toBeGreaterThan(3);
    expect(plan.tips.length).toBeGreaterThan(0);
  });

  it('warns when the task is overdue', () => {
    const plan = buildOfflinePlan({ ...apiTask, deadline: '2026-12-18' }, today);
    expect(plan.tips[0]).toContain('overdue');
  });
});