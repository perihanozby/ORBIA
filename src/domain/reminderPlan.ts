import type { Snapshot } from './models';
import { calendarDate } from './models';
import { dateAtNoon } from './calendar';
import { validateTime } from './time';
export interface PlannedReminder {
  id: string;
  timestamp: number;
  title: string;
  repeat: 'weekly' | null;
}
export function planItemReminders(
  data: Snapshot,
  now = new Date(),
): PlannedReminder[] {
  const planned: PlannedReminder[] = [];
  if (data.preferences.itemReminders === 'no') {
    return planned;
  }
  for (const task of data.tasks) {
    if (task.completedAt || !task.dueDate || !task.reminderTime) {
      continue;
    }
    validateTime(task.reminderTime);
    const date = new Date(`${task.dueDate}T${task.reminderTime}:00`);
    if (date.getTime() > now.getTime()) {
      planned.push({
        id: `orbia-task-${task.id}`,
        timestamp: date.getTime(),
        title: task.title,
        repeat: null,
      });
    }
  }
  for (const habit of data.habits) {
    if (habit.archived || !habit.reminderTime) {
      continue;
    }
    validateTime(habit.reminderTime);
    const [hours, minutes] = habit.reminderTime.split(':').map(Number);
    for (const weekday of habit.weekdays.split(',').map(Number)) {
      const date = dateAtNoon(calendarDate(now));
      date.setDate(date.getDate() + ((weekday - date.getDay() + 7) % 7));
      date.setHours(hours, minutes, 0, 0);
      const markedToday = data.occurrences.some(
        o => o.habitId === habit.id && o.date === calendarDate(now),
      );
      if (
        date.getTime() <= now.getTime() ||
        (calendarDate(date) === calendarDate(now) && markedToday)
      ) {
        date.setDate(date.getDate() + 7);
      }
      planned.push({
        id: `orbia-habit-${habit.id}-${weekday}`,
        timestamp: date.getTime(),
        title: habit.title,
        repeat: 'weekly',
      });
    }
  }
  return planned.sort(
    (a, b) => a.timestamp - b.timestamp || a.id.localeCompare(b.id),
  );
}
