/**
 * Break / Resume flow for active shifts.
 */

const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { COLORS, BANNER_URL } = require('../utils/constants');
const { formatDuration }     = require('../utils/formatters');
const db                     = require('../database');

function withBanner(embed) {
  if (BANNER_URL) embed.setImage(BANNER_URL);
  return embed;
}

/** Start a break on the user's active shift. */
async function handleBreak(interaction) {
  await interaction.deferUpdate();

  const shift = db.getActiveShift(interaction.user.id);
  if (!shift) {
    return interaction.editReply({ content: '⚠️ No active shift found.', components: [] });
  }
  if (shift.status === 'break') {
    return interaction.editReply({ content: '⚠️ You are already on break.' });
  }

  const now          = Math.floor(Date.now() / 1000);
  const workedSoFar  = now - shift.start_time - (shift.break_duration ?? 0);

  db.startBreak(now, shift.id);

  const embed = withBanner(
    new EmbedBuilder()
      .setColor(COLORS.BREAK)
      .setTitle('☕ On Break')
      .setDescription(
        `**${shift.roblox_username}** is now on break.\n\n` +
        `> **Department:** ${shift.department}\n` +
        `> **Active time so far:** ${formatDuration(workedSoFar * 1000)}`,
      )
      .setTimestamp()
      .setFooter({ text: 'Oklahoma State Shift Bot' }),
  );

  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('shift_resume').setLabel('▶️ Resume').setStyle(ButtonStyle.Success),
    new ButtonBuilder().setCustomId('shift_end').setLabel('🛑 End Shift').setStyle(ButtonStyle.Danger),
  );

  return interaction.editReply({ embeds: [embed], components: [row] });
}

/** Resume from break. */
async function handleResume(interaction) {
  await interaction.deferUpdate();

  const shift = db.getActiveShift(interaction.user.id);
  if (!shift) {
    return interaction.editReply({ content: '⚠️ No active shift found.', components: [] });
  }
  if (shift.status !== 'break') {
    return interaction.editReply({ content: '⚠️ You are not currently on break.' });
  }

  const now       = Math.floor(Date.now() / 1000);
  const breakTime = now - shift.break_start;

  db.resumeFromBreak(now, shift.id);

  const embed = withBanner(
    new EmbedBuilder()
      .setColor(COLORS.SUCCESS)
      .setTitle('▶️ Break Ended')
      .setDescription(
        `**${shift.roblox_username}** is back on shift.\n\n` +
        `> **Department:** ${shift.department}\n` +
        `> **Break duration:** ${formatDuration(breakTime * 1000)}`,
      )
      .setTimestamp()
      .setFooter({ text: 'Oklahoma State Shift Bot' }),
  );

  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('shift_break').setLabel('☕ Break').setStyle(ButtonStyle.Secondary),
    new ButtonBuilder().setCustomId('shift_end').setLabel('🛑 End Shift').setStyle(ButtonStyle.Danger),
  );

  return interaction.editReply({ embeds: [embed], components: [row] });
}

module.exports = { handleBreak, handleResume };
