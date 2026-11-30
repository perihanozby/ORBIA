export function validateTime(value: string | null | undefined): string | null {
  if (value === null || value === undefined) {
    return null;
  }
  if (!/^([01]\d|2[0-3]):[0-5]\d$/.test(value)) {
    throw new Error('invalidTime');
  }
  return value;
}
export function isUtcTimestamp(value: unknown): value is string {
  if (typeof value !== 'string') {
    return false;
  }
  const match =
    /^(\d{4}-\d{2}-\d{2})T([0-2]\d):([0-5]\d):([0-5]\d)(?:\.(\d{1,3}))?Z$/.exec(
      value,
    );
  if (!match || Number(match[2]) > 23) {
    return false;
  }
  const canonical = `${match[1]}T${match[2]}:${match[3]}:${match[4]}.${(
    match[5] || ''
  ).padEnd(3, '0')}Z`;
  try {
    return new Date(value).toISOString() === canonical;
  } catch {
    return false;
  }
}
