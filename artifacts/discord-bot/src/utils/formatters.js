/**
 * Formatting helpers for time, pay, and display values.
 */

/**
 * Format milliseconds into a human-readable duration string.
 * @param {number} ms - Duration in milliseconds
 * @returns {string} e.g. "2h 14m 36s"
 */
function formatDuration(ms) {
  const totalSeconds = Math.floor(ms / 1000);
  const hours   = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const parts = [];
  if (hours   > 0) parts.push(`${hours}h`);
  if (minutes > 0) parts.push(`${minutes}m`);
  if (seconds > 0 || parts.length === 0) parts.push(`${seconds}s`);
  return parts.join(' ');
}

/**
 * Format minutes into a human-readable string.
 * @param {number} minutes
 * @returns {string} e.g. "2h 14m"
 */
function formatMinutes(minutes) {
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  const parts = [];
  if (h > 0) parts.push(`${h}h`);
  if (m > 0 || parts.length === 0) parts.push(`${m}m`);
  return parts.join(' ');
}

/**
 * Calculate earnings based on active work time and hourly rate.
 * @param {number} startMs    - Shift start time in ms
 * @param {number} endMs      - Shift end time in ms
 * @param {number} breakMs    - Total break duration in ms
 * @param {number} hourlyRate - Pay per hour
 * @returns {{ earnings: number, minutes: number }}
 */
function calculateEarnings(startMs, endMs, breakMs, hourlyRate) {
  const activeMs = endMs - startMs - breakMs;
  const activeMinutes = Math.max(0, Math.floor(activeMs / 1000 / 60));
  const earnings = parseFloat(((activeMinutes / 60) * hourlyRate).toFixed(2));
  return { earnings, minutes: activeMinutes };
}

/**
 * Format a Unix timestamp (seconds) into a readable date/time string.
 * @param {number} unixSeconds
 * @returns {string}
 */
function formatTimestamp(unixSeconds) {
  return new Date(unixSeconds * 1000).toLocaleString('en-US', {
    month:  'short',
    day:    'numeric',
    year:   'numeric',
    hour:   'numeric',
    minute: '2-digit',
    hour12: true,
  });
}

/**
 * Format a dollar amount.
 * @param {number} amount
 * @returns {string} e.g. "$42.75"
 */
function formatMoney(amount) {
  return `$${Number(amount).toFixed(2)}`;
}

module.exports = { formatDuration, formatMinutes, calculateEarnings, formatTimestamp, formatMoney };
