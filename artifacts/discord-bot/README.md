# Oklahoma State Shift Bot

A production-ready Discord shift-tracking bot for **Oklahoma State Roleplay**. Employees select their department, clock in, take breaks, and clock out — all tracked in SQLite with per-minute pay calculations.

---

## Features

- `/setup` — Post the Employment Panel (admin-only)
- `/profile` — View your Roblox username, lifetime earnings, and total hours
- `/history` — See your last N completed shifts
- `/paycheck` — Check estimated pay for your current shift
- `/leaderboard` — Top 10 earners
- `/adminreload` — Hot-reload slash commands (owner-only)
- Slash commands, buttons, select menus, and modals (Discord.js v14)
- Persistent SQLite storage via `better-sqlite3`
- Role-based department access with security logging
- Live session check (reads the session channel embed)
- Roblox username saved on first shift — auto-used for future shifts
- Break / Resume / End Shift flow with accurate per-minute calculations
- Shift logs posted to the Bot Updates channel
- Owner DM alerts on unauthorized access attempts
- Railway, Koyeb, and Replit Deployments ready

---

## Quick Start

### 1. Create a Discord application & bot

1. Go to <https://discord.com/developers/applications> and create a new application.
2. Under **Bot**, create a bot and copy the **Token**.
3. Under **OAuth2 → URL Generator**, select `bot` + `applications.commands` scopes and the following permissions:
   - Send Messages, Embed Links, Read Message History, Use Slash Commands, Manage Roles (optional)
4. Invite the bot to your server using the generated URL.
5. Copy your **Application / Client ID** from the General Information page.

### 2. Configure environment variables

```bash
cp .env.example .env
```

Edit `.env`:

```env
DISCORD_TOKEN=your_bot_token_here
CLIENT_ID=your_application_client_id_here
BANNER_URL=https://i.imgur.com/your_banner.png   # Optional
```

### 3. Install dependencies

```bash
npm install
```

### 4. Deploy slash commands

Run once to register `/setup`, `/profile`, `/history`, `/paycheck`, `/leaderboard`, and `/adminreload` on your Discord server:

```bash
node src/deploy-commands.js
```

### 5. Start the bot

```bash
npm start
```

Or for development with auto-restart on file changes:

```bash
npm run dev
```

---

## Banner Image

All embeds display a banner image at the top. Set the `BANNER_URL` environment variable to your Oklahoma State Roleplay banner image URL.

---

## Deployment

### Railway

1. Push this directory to a GitHub repo.
2. Create a new Railway project from GitHub.
3. Add `DISCORD_TOKEN`, `CLIENT_ID`, and (optionally) `BANNER_URL` as environment variables.
4. Railway will detect `railway.toml` and build the Dockerfile automatically.

### Koyeb

1. Push to GitHub.
2. Create a new Koyeb service → **Deploy from GitHub** → select your repo.
3. Koyeb detects `koyeb.yaml` and `Dockerfile` automatically.
4. Add your environment variables in the Koyeb dashboard.

### Replit Deployments

1. Add `DISCORD_TOKEN`, `CLIENT_ID`, and `BANNER_URL` as Replit Secrets.
2. Set the Run command to: `node artifacts/discord-bot/src/index.js`
3. Deploy via the **Publish** button.

---

## Pay Rates (per hour)

| Department / Rank             | Rate       |
|-------------------------------|------------|
| Police Department             | $40        |
| Fire Department               | $38        |
| EMS — EMT                     | $35        |
| EMS — Paramedic               | $40        |
| Highway Patrol                | $45        |
| Department of Transportation  | $28        |
| Oklahoma Customs & Auto Body  | $30        |
| Custom Business Employee      | $37 (mid)  |
| Army — Private E1/E2          | $30        |
| Army — PFC                    | $32        |
| Army — Specialist             | $35        |
| Army — Sergeant               | $40        |
| Army — Staff Sergeant         | $45        |
| Army — Sergeant First Class   | $50        |
| Army — Master Sergeant        | $55        |
| Army — Sergeant Major         | $60        |
| Army — Warrant Officer        | $62        |
| Army — Officer                | $75        |
| Army — General                | $100       |

Pay is calculated to the nearest minute. Break time is excluded.

---

## File Structure

```
artifacts/discord-bot/
├── src/
│   ├── index.js                 # Entry point
│   ├── deploy-commands.js       # One-time command registration
│   ├── commands/                # Slash command definitions
│   │   ├── setup.js
│   │   ├── profile.js
│   │   ├── history.js
│   │   ├── paycheck.js
│   │   ├── leaderboard.js
│   │   └── adminreload.js
│   ├── handlers/                # Interaction routers
│   │   ├── commandHandler.js
│   │   ├── buttonHandler.js
│   │   ├── selectMenuHandler.js
│   │   └── modalHandler.js
│   ├── interactions/            # Feature logic
│   │   ├── shiftPanel.js        # Employment panel embed + buttons
│   │   ├── shiftStart.js        # Dept button → role check → session → confirm
│   │   ├── shiftBreak.js        # Break / Resume
│   │   ├── shiftEnd.js          # End shift, calculate pay, log
│   │   └── pendingShifts.js     # In-memory pending-shift state
│   ├── database/
│   │   └── index.js             # SQLite schema + prepared statements
│   └── utils/
│       ├── constants.js         # IDs, roles, pay rates
│       ├── formatters.js        # Time/pay formatting helpers
│       ├── sessionCheck.js      # Reads session channel embed
│       └── logger.js            # Shift & security log embeds
├── data/                        # SQLite database files (auto-created)
├── .env.example
├── Dockerfile
├── railway.toml
├── koyeb.yaml
└── README.md
```

---

## Security

- Role membership is verified before any shift is allowed.
- Unauthorized department access attempts are:
  - Logged to the database
  - Posted to the Bot Updates channel
  - DM'd to the server owner
- Attempts to start multiple simultaneous shifts are blocked.
