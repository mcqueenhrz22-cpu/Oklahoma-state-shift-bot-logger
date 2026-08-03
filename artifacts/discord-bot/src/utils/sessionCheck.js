/**
 * Session check — reads the latest embed in the session channel and determines
 * whether the server is currently online (i.e. shifts are allowed).
 */

const { SESSION_CHANNEL_ID } = require('./constants');

/**
 * Fetch the most recent embed in the session channel and return true if the
 * server session is online.
 *
 * Considers the session ONLINE if the latest embed contains:
 *   - "Status: Online"  or  "🟢 Online"
 *
 * Considers the session OFFLINE if the latest embed contains:
 *   - "Status: Offline"  or  "🔴 Offline"
 *
 * @param {import('discord.js').Client} client
 * @returns {Promise<{ online: boolean, reason: string }>}
 */
async function isSessionOnline(client) {
  try {
    const channel = await client.channels.fetch(SESSION_CHANNEL_ID).catch(() => null);
    if (!channel) {
      return { online: false, reason: 'Could not access the session channel.' };
    }

    // Fetch the last 10 messages to find the most recent embed
    const messages = await channel.messages.fetch({ limit: 10 });
    const withEmbed = messages.find((m) => m.embeds.length > 0);

    if (!withEmbed) {
      return { online: false, reason: 'No session embed found. The host must start a session first.' };
    }

    const embed = withEmbed.embeds[0];
    const searchableText = [
      embed.title    ?? '',
      embed.description ?? '',
      ...(embed.fields?.map((f) => `${f.name} ${f.value}`) ?? []),
    ].join(' ');

    const isOnline = /Status:\s*Online/i.test(searchableText)
      || /🟢\s*Online/i.test(searchableText);

    const isOffline = /Status:\s*Offline/i.test(searchableText)
      || /🔴\s*Offline/i.test(searchableText);

    if (isOnline) {
      return { online: true, reason: 'Session is online.' };
    }

    if (isOffline) {
      return {
        online: false,
        reason: '🔴 No active session. A host must start a session before you can begin your shift.',
      };
    }

    // Embed found but no status detected — default to offline for safety
    return {
      online: false,
      reason: 'Session status is unknown. Please wait for a host to post a session update.',
    };
  } catch (err) {
    console.error('Session check error:', err);
    return { online: false, reason: 'Failed to check session status. Please try again.' };
  }
}

module.exports = { isSessionOnline };
