/**
 * Routes select-menu interactions to the appropriate handler.
 */

const { proceedAfterSelection } = require('../interactions/shiftStart');
const pending                   = require('../interactions/pendingShifts');

/**
 * @param {import('discord.js').StringSelectMenuInteraction} interaction
 * @param {import('discord.js').Client} client
 */
async function handleSelectMenu(interaction, client) {
  const { customId, values } = interaction;
  const selected = values[0];

  switch (customId) {
    case 'select_army_rank': {
      const p = pending.get(interaction.user.id);
      if (!p) return interaction.update({ content: '⚠️ Session expired. Please start again.', components: [] });
      return proceedAfterSelection(interaction, p.dept, selected, null);
    }

    case 'select_ems_rank': {
      const p = pending.get(interaction.user.id);
      if (!p) return interaction.update({ content: '⚠️ Session expired. Please start again.', components: [] });
      return proceedAfterSelection(interaction, p.dept, selected, null);
    }

    case 'select_custom_business': {
      const p = pending.get(interaction.user.id);
      if (!p) return interaction.update({ content: '⚠️ Session expired. Please start again.', components: [] });
      return proceedAfterSelection(interaction, p.dept, null, selected);
    }

    default:
      return interaction.reply({ content: '⚠️ Unknown select menu.', ephemeral: true });
  }
}

module.exports = { handleSelectMenu };
