export enum Unit {
  Weeks = 604_800_000,
  Days = 86_400_000,
  Hours = 3_600_000,
  Minutes = 60_000,
  Seconds = 1_000,
  Milliseconds = 1,
}

export function fromTimestamp(timestamp: string): number {
  const parts = timestamp.split(':').map(Number);

  if (parts.some(isNaN)) {
    throw new Error(`Invalid timestamp: ${timestamp}`);
  }

  if (parts.length === 2) {
    const [minutes, seconds] = parts;
    return minutes! * Unit.Minutes + seconds! * Unit.Seconds;
  }

  if (parts.length === 3) {
    const [hours, minutes, seconds] = parts;
    return hours! * Unit.Hours + minutes! * Unit.Minutes + seconds! * Unit.Seconds;
  }

  if (parts.length === 4) {
    const [days, hours, minutes, seconds] = parts;
    return days! * Unit.Days + hours! * Unit.Hours + minutes! * Unit.Minutes + seconds! * Unit.Seconds;
  }

  throw new Error(`Invalid timestamp format: ${timestamp}`);
}

export function toTimestamp(ms: number): string {
  if (ms < 0) throw new Error('Milliseconds must be non-negative');

  const pad = (n: number) => String(n).padStart(2, '0');

  const days = Math.floor(ms / Unit.Days);
  const hours = Math.floor((ms % Unit.Days) / Unit.Hours);
  const minutes = Math.floor((ms % Unit.Hours) / Unit.Minutes);
  const seconds = Math.floor((ms % Unit.Minutes) / Unit.Seconds);

  const parts: number[] = [];
  if (days) parts.push(days, hours, minutes, seconds);
  else if (hours) parts.push(hours, minutes, seconds);
  else parts.push(minutes, seconds);
  const str = parts.map(pad).join(':');
  if (str.startsWith('0')) return str.substring(1);
  return str;
}

const DURATION_PATTERN = /^(?:(\d+)w)?\s*(?:(\d+)d)?\s*(?:(\d+)h)?\s*(?:(\d+)m)?\s*(?:(\d+)s)?\s*(?:(\d+)ms)?$/;

export function fromDuration(duration: string): number {
  const trimmed = duration.trim();

  if (!trimmed) {
    throw new Error('Duration string must not be empty');
  }

  const match = trimmed.match(DURATION_PATTERN);

  if (!match || match.slice(1).every((v) => v === undefined)) {
    throw new Error(`Invalid duration: ${duration}`);
  }

  const [, weeks, days, hours, minutes, seconds, milliseconds] = match;

  return (weeks ? parseInt(weeks) * Unit.Weeks : 0) + (days ? parseInt(days) * Unit.Days : 0) + (hours ? parseInt(hours) * Unit.Hours : 0) + (minutes ? parseInt(minutes) * Unit.Minutes : 0) + (seconds ? parseInt(seconds) * Unit.Seconds : 0) + (milliseconds ? parseInt(milliseconds) * Unit.Milliseconds : 0);
}

export function toDuration(ms: number): string {
  if (ms < 0) throw new Error('Milliseconds must be non-negative');

  const weeks = Math.floor(ms / Unit.Weeks);
  const days = Math.floor((ms % Unit.Weeks) / Unit.Days);
  const hours = Math.floor((ms % Unit.Days) / Unit.Hours);
  const minutes = Math.floor((ms % Unit.Hours) / Unit.Minutes);
  const seconds = Math.floor((ms % Unit.Minutes) / Unit.Seconds);
  const milliseconds = ms % Unit.Seconds;

  const parts: string[] = [];

  if (weeks) parts.push(`${weeks}w`);
  if (days) parts.push(`${days}d`);
  if (hours) parts.push(`${hours}h`);
  if (minutes) parts.push(`${minutes}m`);
  if (seconds) parts.push(`${seconds}s`);
  if (milliseconds) parts.push(`${milliseconds}ms`);

  return parts.length ? parts.join(' ') : '0s';
}
