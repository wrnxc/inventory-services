const BANGKOK_TIME_ZONE = 'Asia/Bangkok';

function getParts(value, withTime = false) {
  if (value == null || value === '') return null;
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  const options = {
    timeZone: BANGKOK_TIME_ZONE,
    day: 'numeric',
    month: 'numeric',
    year: 'numeric',
    ...(withTime ? { hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' } : {}),
  };
  const parts = new Intl.DateTimeFormat('en-GB', options).formatToParts(date);
  return Object.fromEntries(parts.filter((part) => part.type !== 'literal').map((part) => [part.type, part.value]));
}

export function formatThaiDate(value, fallback = '-') {
  const parts = getParts(value);
  if (!parts) return fallback;
  return `${Number(parts.day)}/${Number(parts.month)}/${Number(parts.year) + 543}`;
}

export function formatThaiDateTime(value, fallback = '-') {
  const parts = getParts(value, true);
  if (!parts) return fallback;
  return `${Number(parts.day)}/${Number(parts.month)}/${Number(parts.year) + 543} ${parts.hour}:${parts.minute}:${parts.second}`;
}
