/**
 * SQLite database — connection, schema initialisation, and prepared statements.
 * Uses the built-in node:sqlite module (Node.js 22.5+ / Node.js 24).
 * No native compilation required.
 */

const { DatabaseSync } = require('node:sqlite');
const path = require('path');
const fs   = require('fs');

const DB_PATH = process.env.DB_PATH || path.join(__dirname, '../../data/bot.db');

// Ensure the data directory exists
const dataDir = path.dirname(DB_PATH);
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

const db = new DatabaseSync(DB_PATH);

// Performance and integrity settings
db.exec("PRAGMA journal_mode = WAL");
db.exec("PRAGMA foreign_keys = ON");
db.exec("PRAGMA synchronous = NORMAL");

// ── Schema ────────────────────────────────────────────────────────────────────
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    discord_id         TEXT PRIMARY KEY,
    roblox_username    TEXT,
    lifetime_earnings  REAL    DEFAULT 0,
    total_minutes      INTEGER DEFAULT 0,
    created_at         INTEGER DEFAULT (strftime('%s','now')),
    updated_at         INTEGER DEFAULT (strftime('%s','now'))
  );

  CREATE TABLE IF NOT EXISTS shifts (
    id               INTEGER PRIMARY KEY AUTOINCREMENT,
    discord_id       TEXT    NOT NULL,
    roblox_username  TEXT    NOT NULL,
    department       TEXT    NOT NULL,
    business         TEXT,
    army_rank        TEXT,
    hourly_rate      REAL    NOT NULL,
    start_time       INTEGER NOT NULL,
    end_time         INTEGER,
    break_start      INTEGER,
    break_duration   INTEGER DEFAULT 0,
    total_minutes    INTEGER,
    total_earnings   REAL,
    status           TEXT    DEFAULT 'active',
    created_at       INTEGER DEFAULT (strftime('%s','now')),
    FOREIGN KEY (discord_id) REFERENCES users(discord_id)
  );

  CREATE TABLE IF NOT EXISTS security_logs (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    discord_id  TEXT NOT NULL,
    action      TEXT NOT NULL,
    details     TEXT,
    timestamp   INTEGER DEFAULT (strftime('%s','now'))
  );

  CREATE INDEX IF NOT EXISTS idx_shifts_discord_id ON shifts(discord_id);
  CREATE INDEX IF NOT EXISTS idx_shifts_status     ON shifts(status);
  CREATE INDEX IF NOT EXISTS idx_security_discord  ON security_logs(discord_id);
`);

// ── Helper to set allow bare named parameters ─────────────────────────────────
function stmt(sql) {
  const s = db.prepare(sql);
  s.setAllowBareNamedParameters(true);
  return s;
}

// ── Users ─────────────────────────────────────────────────────────────────────
const getUser = stmt('SELECT * FROM users WHERE discord_id = :discordId');

const upsertUser = stmt(`
  INSERT INTO users (discord_id, roblox_username, updated_at)
  VALUES (:discordId, :robloxUsername, strftime('%s','now'))
  ON CONFLICT(discord_id) DO UPDATE SET
    roblox_username = excluded.roblox_username,
    updated_at      = strftime('%s','now')
`);

const ensureUser = stmt(`
  INSERT OR IGNORE INTO users (discord_id) VALUES (:discordId)
`);

const updateLifetimeStats = stmt(`
  UPDATE users SET
    lifetime_earnings = lifetime_earnings + :earnings,
    total_minutes     = total_minutes     + :minutes,
    updated_at        = strftime('%s','now')
  WHERE discord_id = :discordId
`);

const getLeaderboard = stmt(`
  SELECT discord_id, roblox_username, lifetime_earnings, total_minutes
  FROM users
  ORDER BY lifetime_earnings DESC
  LIMIT 10
`);

// ── Shifts ────────────────────────────────────────────────────────────────────
const getActiveShift = stmt(`
  SELECT * FROM shifts
  WHERE discord_id = :discordId AND status IN ('active','break')
  LIMIT 1
`);

const createShift = stmt(`
  INSERT INTO shifts
    (discord_id, roblox_username, department, business, army_rank, hourly_rate, start_time)
  VALUES
    (:discordId, :robloxUsername, :department, :business, :armyRank, :hourlyRate, :startTime)
`);

const startBreak = stmt(`
  UPDATE shifts SET status = 'break', break_start = :now
  WHERE id = :id
`);

const resumeFromBreak = stmt(`
  UPDATE shifts SET
    status         = 'active',
    break_duration = break_duration + (:now - break_start),
    break_start    = NULL
  WHERE id = :id
`);

const completeShift = stmt(`
  UPDATE shifts SET
    status         = 'completed',
    end_time       = :endTime,
    total_minutes  = :totalMinutes,
    total_earnings = :totalEarnings
  WHERE id = :id
`);

const getShiftHistory = stmt(`
  SELECT * FROM shifts
  WHERE discord_id = :discordId AND status = 'completed'
  ORDER BY start_time DESC
  LIMIT :limit
`);

const getTotalCompleted = stmt(`
  SELECT COUNT(*) AS count FROM shifts
  WHERE discord_id = :discordId AND status = 'completed'
`);

// ── Security logs ─────────────────────────────────────────────────────────────
const createSecurityLog = stmt(`
  INSERT INTO security_logs (discord_id, action, details)
  VALUES (:discordId, :action, :details)
`);

module.exports = {
  db,
  getUser:           (discordId)              => getUser.get({ discordId }),
  upsertUser:        (discordId, roblox)      => upsertUser.run({ discordId, robloxUsername: roblox }),
  ensureUser:        (discordId)              => ensureUser.run({ discordId }),
  updateLifetimeStats: (earnings, minutes, discordId) =>
    updateLifetimeStats.run({ earnings, minutes, discordId }),
  getLeaderboard:    ()                       => getLeaderboard.all(),
  getActiveShift:    (discordId)              => getActiveShift.get({ discordId }),
  createShift:       (data)                   => createShift.run(data),
  startBreak:        (now, id)                => startBreak.run({ now, id }),
  resumeFromBreak:   (now, id)                => resumeFromBreak.run({ now, id }),
  completeShift:     (endTime, totalMinutes, totalEarnings, id) =>
    completeShift.run({ endTime, totalMinutes, totalEarnings, id }),
  getShiftHistory:   (discordId, limit)       => getShiftHistory.all({ discordId, limit }),
  getTotalCompleted: (discordId)              => getTotalCompleted.get({ discordId }),
  createSecurityLog: (discordId, action, details) =>
    createSecurityLog.run({ discordId, action, details }),
};
