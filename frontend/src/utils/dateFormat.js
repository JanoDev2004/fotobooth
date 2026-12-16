/**
 * Formats a date string, timestamp, or Date instance as "Dec 13, 2026".
 * Returns an empty string when input is missing or invalid.
 */
export function formatDate(value) {
  if (!value) return '';
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return '';

  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
}
