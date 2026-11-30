import { habitStats } from '../src/domain/habitStats';
import type { Habit, Occurrence } from '../src/domain/models';
import { localDate } from '../src/domain/productivity';
const habit: Habit = {
  id: 'h',
  title: 'Walk',
  description: '',
  weekdays: '1,2,3,4,5',
  archived: 0,
  createdAt: '2026-11-23T12:00:00Z',
};
const record = (
  date: string,
  state: Occurrence['state'] = 'complete',
): Occurrence => ({ habitId: 'h', date: localDate(date), state });
test('unscheduled weekends and explicit skips preserve rhythm; a missed due day breaks it', () => {
  const rows = [
    record('2026-11-23'),
    record('2026-11-24', 'skipped'),
    record('2026-11-25'),
    record('2026-11-26'),
    record('2026-11-27'),
  ];
  expect(habitStats(habit, rows, localDate('2026-11-30'))).toMatchObject({
    current: 4,
    best: 4,
  });
  expect(habitStats(habit, rows, localDate('2026-12-01')).current).toBe(0);
  const stats = habitStats(habit, rows, localDate('2026-11-27'));
  expect(stats.rate).toBe(1);
  expect(stats.scheduled).toBe(4);
});
test('completion today restarts after missed scheduled days and future records are ignored', () => {
  expect(
    habitStats(
      habit,
      [record('2026-11-23'), record('2026-11-25'), record('2026-12-01')],
      localDate('2026-11-25'),
    ),
  ).toMatchObject({ current: 1, best: 1 });
  expect(habitStats(habit, [], localDate('2026-11-22'))).toMatchObject({
    current: 0,
    best: 0,
    rate: 0,
  });
});
