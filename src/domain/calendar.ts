import { calendarDate } from './models';
import { localDate, type LocalDate } from './productivity';
export function dateAtNoon(value: LocalDate): Date {
  localDate(value);
  return new Date(`${value}T12:00:00`);
}
export function shiftDate(value: LocalDate, days: number): LocalDate {
  const date = dateAtNoon(value);
  date.setDate(date.getDate() + days);
  return localDate(calendarDate(date));
}
export function monthGrid(
  month: LocalDate,
  weekStart: 0 | 1,
): Array<LocalDate | null> {
  const start = dateAtNoon(month);
  start.setDate(1);
  const offset = (start.getDay() - weekStart + 7) % 7;
  const end = new Date(start);
  end.setMonth(end.getMonth() + 1);
  end.setDate(0);
  const count = Math.ceil((offset + end.getDate()) / 7) * 7;
  return Array.from({ length: count }, (_, index) =>
    index < offset || index >= offset + end.getDate()
      ? null
      : shiftDate(calendarDate(start), index - offset),
  );
}
