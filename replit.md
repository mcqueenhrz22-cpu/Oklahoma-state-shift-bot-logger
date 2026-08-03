# Oklahoma State Shift Bot

A production-ready Discord bot for **Oklahoma State Roleplay**. Employees select their department from an Employment Panel, clock in, take breaks, and clock out — with per-minute pay calculations and full SQLite persistence.

## Run & Operate

- `node artifacts/discord-bot/src/index.js` — start the bot (workflow: "Oklahoma State Shift Bot")
- `node artifacts/discord-bot/src/deploy-commands.js` — register slash commands with Discord (run once after setup)

## Required Secrets

- `DISCORD_TOKEN` — your bot token from the Discord Developer Portal
- `CLIENT_ID` — your application/client ID from the Discord Developer Portal

## Optional Secrets

- `BANNER_URL` — URL of the Oklahoma State Roleplay banner image (shown in all embeds)

## Stack

- Node.js 24, Discord.js v14
- `node:sqlite` (built-in Node.js 22.5+ SQLite — no native compilation)
- dotenv for environment configuration

## Bot Features

- `/setup` — Post the Employment Panel (admin-only)
- `/profile` — View Roblox username, lifetime earnings, total hours
- `/history` — View last N completed shifts
- `/paycheck` — Check estimated pay for current shift
- `/leaderboard` — Top 10 earners
- `/adminreload` — Hot-reload slash commands (owner-only)
- Shift flow: department selection → role verification → session check → Roblox username → confirmation → clock in
- Break / Resume / End shift buttons
- Security logging + owner DM on unauthorized access
- Shift logs posted to Bot Updates channel

## Where things live

- `artifacts/discord-bot/src/` — all bot source code
- `artifacts/discord-bot/src/commands/` — slash command definitions
- `artifacts/discord-bot/src/interactions/` — shift start/break/end logic
- `artifacts/discord-bot/src/handlers/` — interaction routers (buttons, menus, modals)
- `artifacts/discord-bot/src/database/` — SQLite schema and prepared statements
- `artifacts/discord-bot/src/utils/` — constants (IDs, pay rates), formatters, session check, logger
- `artifacts/discord-bot/data/bot.db` — SQLite database (auto-created)

## IDs configured

- Guild: `1526432726402728027`
- Session Channel: `1526438573425819678`
- Bot Updates Channel: `1526438619974471710`
- Owner: `1367972415900090392`

## User preferences

_Populate as you build — explicit user instructions worth remembering across sessions._

## Gotchas

- Always run `node src/deploy-commands.js` after adding new slash commands — they won't appear until deployed to Discord.
- The bot uses `node:sqlite` (Node.js built-in). Requires Node.js ≥ 22.5.0.
- The "SQLite is an experimental feature" warning is expected and harmless.
- Session status is read from the latest embed in channel `1526438573425819678`. Shifts are blocked if no online embed is found.
