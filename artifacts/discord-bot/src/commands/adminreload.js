/**
 * /adminreload — Reloads all slash commands (re-deploys to Discord).
 * Owner-only.
 */

const { SlashCommandBuilder, PermissionFlagsBits, REST, Routes } = require('discord.js');
const path = require('path');
const fs   = require('fs');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('adminreload')
    .setDescription('Reload and re-deploy all slash commands to Discord.')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

  async execute(interaction, client) {
    // Additional owner-only guard
    if (interaction.user.id !== process.env.OWNER_ID && interaction.user.id !== '1367972415900090392') {
      return interaction.reply({ content: '🚫 Only the bot owner can use this command.', ephemeral: true });
    }

    await interaction.deferReply({ ephemeral: true });

    try {
      // Re-collect all command data
      const commandsDir = path.join(__dirname);
      const files = fs.readdirSync(commandsDir).filter((f) => f.endsWith('.js'));
      const commands = [];

      for (const file of files) {
        // Clear require cache so hot-reloaded changes are picked up
        delete require.cache[require.resolve(path.join(commandsDir, file))];
        const cmd = require(path.join(commandsDir, file));
        if (cmd?.data?.toJSON) {
          commands.push(cmd.data.toJSON());
        }
      }

      const rest = new REST().setToken(process.env.DISCORD_TOKEN);

      await rest.put(
        Routes.applicationGuildCommands(client.user.id, process.env.GUILD_ID || '1526432726402728027'),
        { body: commands },
      );

      await interaction.editReply({ content: `✅ Successfully reloaded **${commands.length}** command(s).` });
    } catch (error) {
      console.error('adminreload error:', error);
      await interaction.editReply({ content: `❌ Failed to reload commands:\n\`\`\`${error.message}\`\`\`` });
    }
  },
};
