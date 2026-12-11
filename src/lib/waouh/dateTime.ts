const beninClock = new Intl.DateTimeFormat('fr-FR', {
  timeZone: 'Africa/Porto-Novo', day: '2-digit', month: '2-digit',
  year: 'numeric', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
});

export function waouhDateTime(value: unknown): string | null {
  if (!(value instanceof Date) && (typeof value !== 'string' || !value.trim())) return null;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isFinite(date.getTime()) ? beninClock.format(date) : null;
}
