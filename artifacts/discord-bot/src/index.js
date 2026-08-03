/**
 * Oklahoma State Shift Bot — Main Entry Point
 *
 * Initialises the Discord client, loads command/interaction handlers,
 * and starts the bot.
 */

require('dotenv').config();

const { Client, GatewayIntentBits, Partials, Collection } = require('discord.js');
const { loadCommands }       = require('./handlers/commandHandler');
const { handleButton }       = require('./handlers/buttonHandler');
const { handleSelectMenu }   = require('./handlers/selectMenuHandler');
const { handleModal }        = require('./handlers/modalHandler');

// ── Client setup ──────────────────────────────────────────────────────────────
const client = new Client({
  intents: [
    GatewayIntentBits.Guilds,
    GatewayIntentBits.GuildMessages,
    GatewayIntentBits.MessageContent,
  ],
  partials: [Partials.Channel],
});

/** @type {Collection<string, import('./handlers/commandHandler')>} */
client.commands = new Collection();

// ── Load commands ─────────────────────────────────────────────────────────────
loadCommands(client);

// ── Ready ─────────────────────────────────────────────────────────────────────
client.once('ready', () => {
  console.log(`✅ Online as ${client.user.tag}`);
  console.log(`📡 Watching ${client.guilds.cache.size} guild(s)`);
  console.log('🤖 Oklahoma State Shift Bot is running.');
});

// ── Interaction router ────────────────────────────────────────────────────────
client.on('interactionCreate', async (interaction) => {
  try {
    if (interaction.isChatInputCommand()) {
      const command = client.commands.get(interaction.commandName);
      if (!command) {
        return interaction.reply({ content: '⚠️ Unknown command.', ephemeral: true });
      }
      await command.execute(interaction, client);
    } else if (interaction.isButton()) {
      await handleButton(interaction, client);
    } else if (interaction.isStringSelectMenu()) {
      await handleSelectMenu(interaction, client);
    } else if (interaction.isModalSubmit()) {
      await handleModal(interaction, client);
    }
  } catch (err) {
    console.error(`[InteractionError] ${interaction.type} — ${err.message}`, err);

    const errorMsg = { content: '❌ Something went wrong. Please try again.', ephemeral: true };
    if (interaction.replied || interaction.deferred) {
      await interaction.followUp(errorMsg).catch(() => {});
    } else {
      await interaction.reply(errorMsg).catch(() => {});
    }
  }
});

// ── Error handling ────────────────────────────────────────────────────────────
client.on('error',   (err)     => console.error('[ClientError]',   err));
client.on('warn',    (msg)     => console.warn('[ClientWarning]', msg));
client.on('shardDisconnect', (evt, id) =>
  console.warn(`[Shard ${id}] Disconnected (code ${evt.code}) — will auto-reconnect`),
);

process.on('unhandledRejection', (reason) =>
  console.error('[UnhandledRejection]', reason),
);

process.on('uncaughtException', (err) => {
  console.error('[UncaughtException]', err);
  // Do not exit — let the process recover where possible
});

process.on('SIGTERM', () => {
  console.log('SIGTERM received — shutting down gracefully…');
  client.destroy();
  process.exit(0);
});

// ── Login ─────────────────────────────────────────────────────────────────────
const token = process.env.DISCORD_TOKEN;
if (!token) {
  console.error('❌ DISCORD_TOKEN is not set. Please add it to your .env file.');
  process.exit(1);
}

client.login(token);
