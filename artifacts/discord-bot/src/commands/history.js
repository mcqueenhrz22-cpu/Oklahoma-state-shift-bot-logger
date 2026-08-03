/**
 * /history — Shows the last N completed shifts for a user.
 */

const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { COLORS, BANNER_URL } = require('../utils/constants');
const { formatMoney, formatMinutes, formatTimestamp } = require('../utils/formatters');
const db = require('../database');

function withBanner(embed) {
  if (BANNER_URL) embed.setImage(BANNER_URL);
  return embed;
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName('history')
    .setDescription('View your recent shift history.')
    .addIntegerOption((opt) =>
      opt.setName('count')
        .setDescription('Number of shifts to show (1–10, default 5)')
        .setMinValue(1)
        .setMaxValue(10),
    ),

  async execute(interaction) {
    await interaction.deferReply({ ephemeral: true });

    const count  = interaction.options.getInteger('count') ?? 5;
    const shifts = db.getShiftHistory(interaction.user.id, count);

    if (!shifts.length) {
      return interaction.editReply({ content: 'No completed shifts on record yet.' });
    }

    const fields = shifts.map((s, i) => {
      const rank     = s.army_rank ? ` (${s.army_rank})` : '';
      const business = s.business  ? ` — ${s.business}`  : '';
      return {
        name: `Shift #${i + 1} — ${formatTimestamp(s.start_time)}`,
        value:
          `> **Dept:** ${s.department}${rank}${business}\n` +
          `> **Time:** ${formatMinutes(s.total_minutes ?? 0)}  |  **Rate:** ${formatMoney(s.hourly_rate)}  |  **Earned:** **${formatMoney(s.total_earnings ?? 0)}**`,
        inline: false,
      };
    });

    const embed = withBanner(
      new EmbedBuilder()
        .setColor(COLORS.INFO)
        .setTitle('📋 Shift History')
        .setDescription(`Showing your last **${shifts.length}** shift(s).`)
        .addFields(fields)
        .setTimestamp()
        .setFooter({ text: 'Oklahoma State Shift Bot' }),
    );

    return interaction.editReply({ embeds: [embed] });
  },
};
