/**
 * In-memory store for pending (unconfirmed) shift starts.
 * Keyed by Discord user ID. Entries expire after 5 minutes.
 */

/** @type {Map<string, { dept: string, business: string|null, armyRank: string|null, hourlyRate: number, robloxUsername: string, expiresAt: number }>} */
const pending = new Map();

const TTL_MS = 5 * 60 * 1000; // 5 minutes

function set(userId, data) {
  pending.set(userId, { ...data, expiresAt: Date.now() + TTL_MS });
}

function get(userId) {
  const entry = pending.get(userId);
  if (!entry) return null;
  if (Date.now() > entry.expiresAt) {
    pending.delete(userId);
    return null;
  }
  return entry;
}

function remove(userId) {
  pending.delete(userId);
}

// Clean up stale entries every minute
setInterval(() => {
  const now = Date.now();
  for (const [id, entry] of pending) {
    if (now > entry.expiresAt) pending.delete(id);
  }
}, 60_000);

module.exports = { set, get, remove };
