import { calendarDate, type Habit, type Occurrence } from './models';
import type { LocalDate } from './productivity';
function ordinal(date: LocalDate) {
  const [y, m, d] = date.split('-').map(Number);
  const value = new Date(0);
  value.setUTCFullYear(y, m - 1, d);
  value.setUTCHours(0, 0, 0, 0);
  return Math.floor(value.getTime() / 86400000);
}
function scheduledBetween(start: number, end: number, weekdays: Set<number>) {
  if (end < start) {
    return 0;
  }
  const length = end - start + 1;
  let count = Math.floor(length / 7) * weekdays.size;
  for (let n = 0; n < length % 7; n++) {
    if (weekdays.has(new Date((start + n) * 86400000).getUTCDay())) {
      count++;
    }
  }
  return count;
}
export function habitStats(
  habit: Habit,
  occurrences: Occurrence[],
  today: LocalDate,
) {
  const start = ordinal(calendarDate(new Date(habit.createdAt))),
    end = ordinal(today);
  const weekdays = new Set(habit.weekdays.split(',').map(Number));
  const records = occurrences
    .filter(row => row.habitId === habit.id && row.date <= today)
    .map(row => ({ ...row, day: ordinal(row.date) }))
    .filter(
      row =>
        row.day >= start &&
        weekdays.has(new Date(row.day * 86400000).getUTCDay()),
    )
    .sort((a, b) => a.day - b.day);
  let current = 0,
    best = 0,
    previous = start - 1;
  for (const row of records) {
    if (scheduledBetween(previous + 1, row.day - 1, weekdays) > 0) {
      current = 0;
    }
    if (row.state === 'complete') {
      current++;
      best = Math.max(best, current);
    }
    previous = row.day;
  }
  // Today's unfinished occurrence remains possible until the local date ends.
  if (scheduledBetween(previous + 1, end - 1, weekdays) > 0) {
    current = 0;
  }
  const rateStart = Math.max(start, end - 6);
  const skipped = records.filter(
    row => row.day >= rateStart && row.state === 'skipped',
  ).length;
  const denominator = scheduledBetween(rateStart, end, weekdays) - skipped;
  const completed = records.filter(
    row => row.day >= rateStart && row.state === 'complete',
  ).length;
  return {
    current,
    best,
    rate: denominator > 0 ? completed / denominator : 0,
    completed,
    scheduled: denominator,
  };
}
