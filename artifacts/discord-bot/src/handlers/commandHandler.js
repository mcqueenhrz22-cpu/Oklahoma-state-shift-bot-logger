/**
 * Loads all slash commands from src/commands/ and registers them
 * on the client.commands Collection.
 */

const path = require('path');
const fs   = require('fs');

/**
 * @param {import('discord.js').Client} client
 */
function loadCommands(client) {
  const commandsDir = path.join(__dirname, '../commands');
  const files = fs.readdirSync(commandsDir).filter((f) => f.endsWith('.js'));

  for (const file of files) {
    const command = require(path.join(commandsDir, file));
    if (!command?.data?.name || !command?.execute) {
      console.warn(`[CommandHandler] Skipping ${file} — missing data or execute`);
      continue;
    }
    client.commands.set(command.data.name, command);
    console.log(`[CommandHandler] Loaded /${command.data.name}`);
  }
}

module.exports = { loadCommands };
