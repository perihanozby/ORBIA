import { emptySnapshot } from '../src/domain/models';
import { planItemReminders } from '../src/domain/reminderPlan';
import { localDate } from '../src/domain/productivity';
test('item reminder plan reflects task edits/completion and habit skip/archive without exact alarms', () => {
  const data = emptySnapshot();
  const now = new Date('2026-11-30T08:00:00');
  data.tasks.push({
    id: 'task',
    title: 'Read',
    description: '',
    createdAt: now.toISOString(),
    completedAt: null,
    dueDate: localDate('2026-11-30'),
    priority: 0,
    goalId: null,
    reminderTime: '09:00',
  });
  data.habits.push({
    id: 'habit',
    title: 'Walk',
    description: '',
    createdAt: now.toISOString(),
    weekdays: '1,3',
    archived: 0,
    reminderTime: '10:00',
  });
  expect(planItemReminders(data, now)).toHaveLength(3);
  data.tasks[0].completedAt = now.toISOString();
  data.occurrences.push({
    habitId: 'habit',
    date: localDate('2026-11-30'),
    state: 'skipped',
  });
  const plan = planItemReminders(data, now);
  expect(plan).toHaveLength(2);
  expect(
    new Date(plan.find(r => r.id.endsWith('-1'))!.timestamp).getDate(),
  ).toBe(7);
  data.habits[0].archived = 1;
  expect(planItemReminders(data, now)).toEqual([]);
});
