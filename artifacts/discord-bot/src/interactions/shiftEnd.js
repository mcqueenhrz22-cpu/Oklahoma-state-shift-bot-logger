/**
 * End Shift flow — calculates earnings, shows summary, persists to DB, logs.
 */

const { EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const { COLORS, BANNER_URL } = require('../utils/constants');
const { calculateEarnings, formatMoney, formatMinutes, formatTimestamp } = require('../utils/formatters');
const { logShiftEnd } = require('../utils/logger');
const db = require('../database');

function withBanner(embed) {
  if (BANNER_URL) embed.setImage(BANNER_URL);
  return embed;
}

async function handleEndShift(interaction, client) {
  await interaction.deferUpdate();

  const shift = db.getActiveShift(interaction.user.id);
  if (!shift) {
    return interaction.editReply({ content: '⚠️ No active shift found.', embeds: [], components: [] });
  }

  const nowMs  = Date.now();
  const nowSec = Math.floor(nowMs / 1000);

  // If on break, count the ongoing break duration too
  let totalBreakMs = (shift.break_duration ?? 0) * 1000;
  if (shift.status === 'break' && shift.break_start) {
    totalBreakMs += (nowSec - shift.break_start) * 1000;
  }

  const { earnings, minutes } = calculateEarnings(shift.start_time * 1000, nowMs, totalBreakMs, shift.hourly_rate);

  // Persist
  db.completeShift(nowSec, minutes, earnings, shift.id);
  db.updateLifetimeStats(earnings, minutes, interaction.user.id);

  const embed = withBanner(
    new EmbedBuilder()
      .setColor(COLORS.SUCCESS)
      .setTitle('🏁 Shift Complete — Pay Summary')
      .addFields(
        { name: 'Roblox Username',   value: shift.roblox_username,              inline: true },
        { name: 'Department',        value: shift.department,                   inline: true },
        ...(shift.army_rank ? [{ name: 'Army Rank',  value: shift.army_rank,  inline: true }] : []),
        ...(shift.business  ? [{ name: 'Business',   value: shift.business,   inline: true }] : []),
        { name: 'Time Worked',       value: formatMinutes(minutes),             inline: true },
        { name: 'Hourly Rate',       value: formatMoney(shift.hourly_rate),     inline: true },
        { name: 'Total Earned',      value: `**${formatMoney(earnings)}**`,     inline: true },
        { name: 'Shift Started',     value: formatTimestamp(shift.start_time),  inline: true },
        { name: 'Shift Ended',       value: formatTimestamp(nowSec),            inline: true },
      )
      .setTimestamp()
      .setFooter({ text: 'Oklahoma State Shift Bot' }),
  );

  await interaction.editReply({ embeds: [embed], components: [] });

  // Post log to Bot Updates channel
  await logShiftEnd(client, {
    discordId:      interaction.user.id,
    robloxUsername: shift.roblox_username,
    department:     shift.department,
    business:       shift.business  ?? null,
    armyRank:       shift.army_rank ?? null,
    hourlyRate:     shift.hourly_rate,
    totalMinutes:   minutes,
    totalEarnings:  earnings,
    startTime:      shift.start_time,
    endTime:        nowSec,
  });
}

module.exports = { handleEndShift };
