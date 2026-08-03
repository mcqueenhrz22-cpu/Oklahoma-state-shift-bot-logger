/**
 * One-time script to register slash commands with Discord.
 * Run: node src/deploy-commands.js
 *
 * Requires DISCORD_TOKEN and CLIENT_ID in .env (or environment).
 */

require('dotenv').config();
const { REST, Routes } = require('discord.js');
const path = require('path');
const fs   = require('fs');

const GUILD_ID = process.env.GUILD_ID || '1526432726402728027';

async function main() {
  const token    = process.env.DISCORD_TOKEN;
  const clientId = process.env.CLIENT_ID;

  if (!token || !clientId) {
    console.error('❌ DISCORD_TOKEN and CLIENT_ID must be set in .env');
    process.exit(1);
  }

  const commandsDir = path.join(__dirname, 'commands');
  const files       = fs.readdirSync(commandsDir).filter((f) => f.endsWith('.js'));
  const commands    = [];

  for (const file of files) {
    const cmd = require(path.join(commandsDir, file));
    if (cmd?.data?.toJSON) {
      commands.push(cmd.data.toJSON());
      console.log(`  Loaded: /${cmd.data.name}`);
    }
  }

  const rest = new REST().setToken(token);

  console.log(`\nDeploying ${commands.length} command(s) to guild ${GUILD_ID}…`);

  const data = await rest.put(
    Routes.applicationGuildCommands(clientId, GUILD_ID),
    { body: commands },
  );

  console.log(`✅ Successfully registered ${data.length} application (/) command(s).`);
}

main().catch((err) => {
  console.error('Deploy failed:', err);
  process.exit(1);
});
