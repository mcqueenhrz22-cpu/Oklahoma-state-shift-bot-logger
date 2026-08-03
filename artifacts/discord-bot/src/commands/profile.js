/**
 * /profile — Shows a user's stats: Roblox username, lifetime earnings, hours, shift count.
 * Includes a "Change Username" button.
 */

const {
  SlashCommandBuilder,
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
} = require('discord.js');
const { COLORS, BANNER_URL } = require('../utils/constants');
const { formatMoney, formatMinutes } = require('../utils/formatters');
const db = require('../database');

function withBanner(embed) {
  if (BANNER_URL) embed.setImage(BANNER_URL);
  return embed;
}

module.exports = {
  data: new SlashCommandBuilder()
    .setName('profile')
    .setDescription('View your employee profile and lifetime stats.'),

  async execute(interaction) {
    await interaction.deferReply({ ephemeral: true });

    const user = db.getUser(interaction.user.id);

    if (!user) {
      return interaction.editReply({
        content: "You haven't started any shifts yet. Use the Employment Panel to clock in!",
      });
    }

    const totalShifts = db.getTotalCompleted(interaction.user.id)?.count ?? 0;
    const activeShift = db.getActiveShift(interaction.user.id);

    const statusLine = activeShift
      ? `🟢 Currently on shift (${activeShift.department})`
      : '⚫ Not currently on shift';

    const embed = withBanner(
      new EmbedBuilder()
        .setColor(COLORS.PRIMARY)
        .setTitle('👤 Employee Profile')
        .setThumbnail(interaction.user.displayAvatarURL({ dynamic: true }))
        .addFields(
          { name: 'Discord',           value: `<@${interaction.user.id}>`,       inline: true },
          { name: 'Roblox Username',   value: user.roblox_username ?? 'Not set', inline: true },
          { name: 'Status',            value: statusLine,                        inline: false },
          { name: 'Lifetime Earnings', value: formatMoney(user.lifetime_earnings ?? 0), inline: true },
          { name: 'Total Hours',       value: formatMinutes(user.total_minutes ?? 0),   inline: true },
          { name: 'Total Shifts',      value: String(totalShifts),               inline: true },
        )
        .setTimestamp()
        .setFooter({ text: 'Oklahoma State Shift Bot' }),
    );

    const row = new ActionRowBuilder().addComponents(
      new ButtonBuilder()
        .setCustomId('change_username')
        .setLabel('✏️ Change Roblox Username')
        .setStyle(ButtonStyle.Secondary),
    );

    return interaction.editReply({ embeds: [embed], components: [row] });
  },
};
