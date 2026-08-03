/**
 * Employment Panel — creates the main /setup embed with department buttons.
 */

const {
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
} = require('discord.js');
const { COLORS, BANNER_URL } = require('../utils/constants');

function buildEmploymentPanel() {
  const embed = new EmbedBuilder()
    .setColor(COLORS.PRIMARY)
    .setTitle('Oklahoma State Roleplay Employment Center')
    .setDescription(
      'Select the department you are currently working in.\n\n' +
      '⚠️ **WARNING**\n' +
      'Choosing a department or rank you are not authorized to work in to receive higher pay is considered **abuse**.\n\n' +
      'Attempts are logged.\n\n' +
      'Violators may be **permanently banned**.',
    )
    .setTimestamp()
    .setFooter({ text: 'Oklahoma State Shift Bot' });

  if (BANNER_URL) embed.setImage(BANNER_URL);

  // Discord limits 5 buttons per ActionRow, max 5 rows = 25 buttons
  const row1 = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('dept_POLICE')          .setLabel('Police Department')             .setStyle(ButtonStyle.Primary)  .setEmoji('👮'),
    new ButtonBuilder().setCustomId('dept_FIRE')            .setLabel('Fire Department')               .setStyle(ButtonStyle.Danger)   .setEmoji('🔥'),
    new ButtonBuilder().setCustomId('dept_EMS')             .setLabel('EMS')                           .setStyle(ButtonStyle.Success)  .setEmoji('🚑'),
    new ButtonBuilder().setCustomId('dept_HIGHWAY_PATROL')  .setLabel('Highway Patrol')                .setStyle(ButtonStyle.Primary)  .setEmoji('🚔'),
    new ButtonBuilder().setCustomId('dept_DOT')             .setLabel('Department of Transportation')  .setStyle(ButtonStyle.Secondary).setEmoji('🚧'),
  );

  const row2 = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('dept_US_ARMY')         .setLabel('US Army')                       .setStyle(ButtonStyle.Secondary).setEmoji('🎖️'),
    new ButtonBuilder().setCustomId('dept_CUSTOMS_AUTO')    .setLabel('Oklahoma Customs & Auto Body Shop').setStyle(ButtonStyle.Secondary).setEmoji('🔧'),
    new ButtonBuilder().setCustomId('dept_CUSTOM_BUSINESS') .setLabel('Custom Business')               .setStyle(ButtonStyle.Secondary).setEmoji('🏢'),
  );

  return { embeds: [embed], components: [row1, row2] };
}

module.exports = { buildEmploymentPanel };
