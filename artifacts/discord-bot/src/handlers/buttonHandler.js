/**
 * Routes button interactions to the appropriate handler.
 */

const { DEPT_BUTTON_MAP, handleDeptButton, handleConfirmShift, handleCancelShift } = require('../interactions/shiftStart');
const { handleBreak, handleResume } = require('../interactions/shiftBreak');
const { handleEndShift }            = require('../interactions/shiftEnd');
const { handleChangeUsername }      = require('./modalHandler');

/**
 * @param {import('discord.js').ButtonInteraction} interaction
 * @param {import('discord.js').Client} client
 */
async function handleButton(interaction, client) {
  const { customId } = interaction;

  // Department buttons
  if (DEPT_BUTTON_MAP[customId]) {
    return handleDeptButton(interaction, client);
  }

  switch (customId) {
    case 'confirm_shift':       return handleConfirmShift(interaction, client);
    case 'cancel_shift':        return handleCancelShift(interaction);
    case 'shift_break':         return handleBreak(interaction);
    case 'shift_resume':        return handleResume(interaction);
    case 'shift_end':           return handleEndShift(interaction, client);
    case 'change_username':     return handleChangeUsername(interaction);
    default:
      return interaction.reply({ content: '⚠️ Unknown button action.', ephemeral: true });
  }
}

module.exports = { handleButton };
