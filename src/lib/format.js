const FALLBACK_ZONES = [
  'UTC', 'Africa/Lagos', 'Africa/Accra', 'Africa/Nairobi', 'Africa/Johannesburg', 'Europe/London',
  'Europe/Paris', 'America/New_York', 'America/Chicago', 'America/Los_Angeles', 'Asia/Dubai',
  'Asia/Kolkata', 'Asia/Tokyo', 'Australia/Sydney',
];

export const browserTimezone = () => Intl.DateTimeFormat().resolvedOptions().timeZone || 'UTC';

export function timezoneOptions() {
  try {
    const list = Intl.supportedValuesOf('timeZone');
    return list.includes('UTC') ? list : ['UTC', ...list];
  } catch {
    return FALLBACK_ZONES;
  }
}

// e.g. "25 Dec, 00:00" shown in the recipient's own timezone
export function formatWhen(iso, timeZone) {
  return new Date(iso).toLocaleString('en-GB', {
    timeZone,
    day: 'numeric',
    month: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

export function generateCode(name) {
  const first = (name.trim().split(/\s+/)[0] || '').replace(/[^a-z]/gi, '').toUpperCase().slice(0, 10) || 'GIFT';
  const digits = String(Math.floor(1000 + Math.random() * 9000));
  return `${first}-${digits}`;
}

// letter = { has_content, release_at, first_opened_at } or null
export function letterStatus(letter) {
  if (!letter || !letter.has_content) return { key: 'empty', label: 'Not written' };
  if (letter.first_opened_at) return { key: 'opened', label: 'Opened' };
  if (new Date(letter.release_at) > new Date()) return { key: 'scheduled', label: 'Scheduled' };
  return { key: 'unopened', label: 'Unopened' };
}
