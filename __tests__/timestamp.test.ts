import { isUtcTimestamp } from '../src/domain/time';
test('backups accept explicit UTC timestamps and reject ambiguous or normalized invalid dates', () => {
  expect(isUtcTimestamp('2026-11-30T10:20:30.123Z')).toBe(true);
  expect(isUtcTimestamp('2026-11-30T10:20:30Z')).toBe(true);
  for (const value of [
    '2026-11-30',
    '2026-02-30T10:20:30Z',
    '2026-11-30T25:00:00Z',
    '2026-11-30T10:20:30+03:00',
    null,
  ]) {
    expect(isUtcTimestamp(value)).toBe(false);
  }
});
