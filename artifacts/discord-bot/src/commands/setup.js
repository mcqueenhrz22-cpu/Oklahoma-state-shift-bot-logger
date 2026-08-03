/**
 * /setup — Posts the Employment Panel in the current channel.
 * Admin-only.
 */

const { SlashCommandBuilder, PermissionFlagsBits } = require('discord.js');
const { buildEmploymentPanel } = require('../interactions/shiftPanel');

module.exports = {
  data: new SlashCommandBuilder()
    .setName('setup')
    .setDescription('Post the Employment Panel in this channel.')
    .setDefaultMemberPermissions(PermissionFlagsBits.Administrator),

  async execute(interaction) {
    await interaction.deferReply({ ephemeral: true });
    await interaction.channel.send(buildEmploymentPanel());
    await interaction.editReply({ content: '✅ Employment Panel posted successfully.' });
  },
};
