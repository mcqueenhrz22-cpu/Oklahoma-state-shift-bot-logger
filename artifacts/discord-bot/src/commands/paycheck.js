/**
 * /paycheck — Shows estimated pay for an ongoing active shift.
 */

const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { COLORS, BANNER_URL } = require('../utils/constants');
const { calculateEarnings, formatMoney, formatMinutes } = require('../utils/formatters');
const db = require('../database');

function withBanner(embed) {
  if (BANNER_URL) embed.setImage(BANNER_URL);
  return embed;
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName('paycheck')
    .setDescription('Check your estimated earnings for your current shift.'),

  async execute(interaction) {
    await interaction.deferReply({ ephemeral: true });

    const shift = db.getActiveShift(interaction.user.id);
    if (!shift) {
      return interaction.editReply({ content: 'You have no active shift right now.' });
    }

    const nowMs   = Date.now();
    let breakMs   = (shift.break_duration ?? 0) * 1000;
    if (shift.status === 'break' && shift.break_start) {
      breakMs += (Math.floor(nowMs / 1000) - shift.break_start) * 1000;
    }

    const { earnings, minutes } = calculateEarnings(shift.start_time * 1000, nowMs, breakMs, shift.hourly_rate);

    const embed = withBanner(
      new EmbedBuilder()
        .setColor(COLORS.INFO)
        .setTitle('💵 Current Paycheck Estimate')
        .setDescription(shift.status === 'break' ? '⏸️ You are currently on break — break time is excluded from pay.' : null)
        .addFields(
          { name: 'Department',    value: shift.department,                inline: true },
          { name: 'Hourly Rate',   value: formatMoney(shift.hourly_rate),  inline: true },
          { name: 'Active Time',   value: formatMinutes(minutes),          inline: true },
          { name: 'Estimated Pay', value: `**${formatMoney(earnings)}**`,  inline: true },
        )
        .setTimestamp()
        .setFooter({ text: 'Oklahoma State Shift Bot — estimate only' }),
    );

    return interaction.editReply({ embeds: [embed] });
  },
};
