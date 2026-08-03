/**
 * Logging helpers — sends structured shift/security log embeds to the
 * Bot Updates channel and DMs the owner on security violations.
 */

const { EmbedBuilder } = require('discord.js');
const { BOT_UPDATES_CHANNEL_ID, OWNER_ID, BANNER_URL, COLORS } = require('./constants');
const { formatTimestamp, formatMoney, formatMinutes } = require('./formatters');
const db = require('../database');

function withBanner(embed) {
  if (BANNER_URL) embed.setImage(BANNER_URL);
  return embed;
}

/** Log a completed shift to the Bot Updates channel. */
async function logShiftEnd(client, { discordId, robloxUsername, department, business, armyRank, hourlyRate, totalMinutes, totalEarnings, startTime, endTime }) {
  try {
    const channel = await client.channels.fetch(BOT_UPDATES_CHANNEL_ID).catch(() => null);
    if (!channel) return;

    const embed = withBanner(
      new EmbedBuilder()
        .setColor(COLORS.SUCCESS)
        .setTitle('✅ Shift Completed')
        .addFields(
          { name: 'Employee',      value: `<@${discordId}>`,           inline: true },
          { name: 'Roblox',        value: robloxUsername,              inline: true },
          { name: 'Department',    value: department,                  inline: true },
          { name: 'Business',      value: business    || 'N/A',        inline: true },
          { name: 'Army Rank',     value: armyRank    || 'N/A',        inline: true },
          { name: 'Hourly Rate',   value: formatMoney(hourlyRate),     inline: true },
          { name: 'Time Worked',   value: formatMinutes(totalMinutes), inline: true },
          { name: 'Total Earned',  value: formatMoney(totalEarnings),  inline: true },
          { name: 'Shift Start',   value: formatTimestamp(startTime),  inline: true },
          { name: 'Shift End',     value: formatTimestamp(endTime),    inline: true },
        )
        .setTimestamp()
        .setFooter({ text: 'Oklahoma State Shift Bot' }),
    );

    await channel.send({ embeds: [embed] });
  } catch (err) {
    console.error('logShiftEnd error:', err);
  }
}

/**
 * Log a security violation to the Bot Updates channel AND DM the owner.
 */
async function logSecurityViolation(client, { discordId, attemptedDepartment, hasRoles, timestamp }) {
  // Persist to DB
  db.createSecurityLog(discordId, 'UNAUTHORIZED_DEPARTMENT', JSON.stringify({ attemptedDepartment, hasRoles }));

  const embed = withBanner(
    new EmbedBuilder()
      .setColor(COLORS.DANGER)
      .setTitle('🚨 Security Violation — Unauthorized Department Access')
      .addFields(
        { name: 'User',                 value: `<@${discordId}>`,    inline: true },
        { name: 'Discord ID',           value: discordId,            inline: true },
        { name: 'Attempted Department', value: attemptedDepartment,  inline: true },
        { name: 'Time',                 value: formatTimestamp(Math.floor(timestamp / 1000)), inline: false },
      )
      .setTimestamp()
      .setFooter({ text: 'Oklahoma State Shift Bot — Security Alert' }),
  );

  // Log to Bot Updates channel
  try {
    const channel = await client.channels.fetch(BOT_UPDATES_CHANNEL_ID).catch(() => null);
    if (channel) await channel.send({ embeds: [embed] });
  } catch (err) {
    console.error('logSecurityViolation channel error:', err);
  }

  // DM the owner
  try {
    const owner = await client.users.fetch(OWNER_ID).catch(() => null);
    if (owner) {
      await owner.send({
        content: '⚠️ **Security Alert** — An unauthorized department access attempt was detected.',
        embeds: [embed],
      });
    }
  } catch (err) {
    console.error('logSecurityViolation DM error:', err);
  }
}

module.exports = { withBanner, logShiftEnd, logSecurityViolation };
