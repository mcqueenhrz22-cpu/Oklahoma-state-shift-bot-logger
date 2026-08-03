/**
 * /leaderboard — Top 10 earners by lifetime pay.
 */

const { SlashCommandBuilder, EmbedBuilder } = require('discord.js');
const { COLORS, BANNER_URL } = require('../utils/constants');
const { formatMoney, formatMinutes } = require('../utils/formatters');
const db = require('../database');

function withBanner(embed) {
  if (BANNER_URL) embed.setImage(BANNER_URL);
  return embed;
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName('leaderboard')
    .setDescription('View the top 10 earners on the server.'),

  async execute(interaction) {
    await interaction.deferReply();

    const rows = db.getLeaderboard();
    if (!rows.length) {
      return interaction.editReply({ content: 'No shift data recorded yet.' });
    }

    const medals = ['🥇', '🥈', '🥉'];
    const lines  = rows.map((row, i) => {
      const medal  = medals[i] ?? `**${i + 1}.**`;
      const name   = row.roblox_username ?? `<@${row.discord_id}>`;
      const earned = formatMoney(row.lifetime_earnings);
      const hours  = formatMinutes(row.total_minutes);
      return `${medal} **${name}** — ${earned} | ${hours}`;
    });

    const embed = withBanner(
      new EmbedBuilder()
        .setColor(COLORS.PRIMARY)
        .setTitle('🏆 Earnings Leaderboard')
        .setDescription(lines.join('\n'))
        .setTimestamp()
        .setFooter({ text: 'Oklahoma State Shift Bot' }),
    );

    return interaction.editReply({ embeds: [embed] });
  },
};
