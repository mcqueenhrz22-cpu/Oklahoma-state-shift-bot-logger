/**
 * Routes modal-submit interactions to the appropriate handler.
 */

const {
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
} = require('discord.js');

const pending               = require('../interactions/pendingShifts');
const db                    = require('../database');
const { DEPARTMENT_LABELS, COLORS, BANNER_URL } = require('../utils/constants');
const { buildConfirmEmbed } = require('../interactions/shiftStart');

function withBanner(embed) {
  if (BANNER_URL) embed.setImage(BANNER_URL);
  return embed;
}

/** Show the "Change Username" modal. */
async function handleChangeUsername(interaction) {
  const modal = new ModalBuilder()
    .setCustomId('modal_change_username')
    .setTitle('Change Roblox Username');

  const input = new TextInputBuilder()
    .setCustomId('roblox_username_input')
    .setLabel('New Roblox Username')
    .setStyle(TextInputStyle.Short)
    .setPlaceholder('e.g. CoolRobloxPlayer123')
    .setRequired(true)
    .setMaxLength(50);

  modal.addComponents(new ActionRowBuilder().addComponents(input));
  await interaction.showModal(modal);
}

/** @param {import('discord.js').ModalSubmitInteraction} interaction */
async function handleModal(interaction, client) {
  if (interaction.customId === 'modal_roblox_username')  return handleRobloxUsernameModal(interaction);
  if (interaction.customId === 'modal_change_username')  return handleChangeUsernameModal(interaction);
  return interaction.reply({ content: '⚠️ Unknown modal.', ephemeral: true });
}

/** First-time Roblox username — save and continue the shift flow. */
async function handleRobloxUsernameModal(interaction) {
  await interaction.deferReply({ ephemeral: true });

  const username = interaction.fields.getTextInputValue('roblox_username_input').trim();
  if (!username) return interaction.editReply({ content: '❌ Username cannot be empty.' });

  const p = pending.get(interaction.user.id);
  if (!p) return interaction.editReply({ content: '⚠️ Session expired. Please start the shift flow again.' });

  db.ensureUser(interaction.user.id);
  db.upsertUser(interaction.user.id, username);

  pending.set(interaction.user.id, { ...p, robloxUsername: username });

  return interaction.editReply(
    buildConfirmEmbed({
      deptKey:        p.dept,
      deptLabel:      DEPARTMENT_LABELS[p.dept],
      rank:           p.armyRank,
      business:       p.business,
      hourlyRate:     p.hourlyRate,
      robloxUsername: username,
    }),
  );
}

/** Change saved Roblox username. */
async function handleChangeUsernameModal(interaction) {
  await interaction.deferReply({ ephemeral: true });

  const username = interaction.fields.getTextInputValue('roblox_username_input').trim();
  if (!username) return interaction.editReply({ content: '❌ Username cannot be empty.' });

  db.ensureUser(interaction.user.id);
  db.upsertUser(interaction.user.id, username);

  const embed = withBanner(
    new EmbedBuilder()
      .setColor(COLORS.SUCCESS)
      .setTitle('✅ Username Updated')
      .setDescription(`Your Roblox username has been updated to **${username}**.`)
      .setTimestamp()
      .setFooter({ text: 'Oklahoma State Shift Bot' }),
  );

  return interaction.editReply({ embeds: [embed] });
}

module.exports = { handleModal, handleChangeUsername };
