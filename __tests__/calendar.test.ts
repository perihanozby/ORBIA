import { monthGrid, shiftDate } from '../src/domain/calendar';
import { localDate } from '../src/domain/productivity';
test('month grid aligns dates to configured weekday and respects leap years', () => {
  const monday = monthGrid(localDate('2026-11-01'), 1);
  expect(monday.slice(0, 6)).toEqual(Array(6).fill(null));
  expect(monday[6]).toBe('2026-11-01');
  expect(monday.length % 7).toBe(0);
  expect(monthGrid(localDate('2026-11-01'), 0)[0]).toBe('2026-11-01');
  expect(monthGrid(localDate('2024-02-10'), 1).filter(Boolean)).toHaveLength(
    29,
  );
  expect(shiftDate(localDate('2026-12-31'), 1)).toBe('2027-01-01');
});
