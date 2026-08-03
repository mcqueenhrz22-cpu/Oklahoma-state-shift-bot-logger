/**
 * Shift start flow — handles department button clicks through to confirmation.
 *
 * Flow:
 *  dept button clicked
 *    → role check
 *    → session check
 *    → Roblox username check (modal if missing)
 *    → rank/business selection if needed  (EMS / Army / Custom Business)
 *    → confirmation embed
 *    → confirmed → start shift in DB
 */

const {
  EmbedBuilder,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  StringSelectMenuBuilder,
  ModalBuilder,
  TextInputBuilder,
  TextInputStyle,
} = require('discord.js');

const {
  ROLES,
  DEPARTMENT_LABELS,
  PAY_RATES,
  EMS_RANKS,
  ARMY_RANKS,
  CUSTOM_BUSINESSES,
  COLORS,
  BANNER_URL,
} = require('../utils/constants');
const { isSessionOnline }      = require('../utils/sessionCheck');
const { logSecurityViolation } = require('../utils/logger');
const { formatMoney }          = require('../utils/formatters');
const db                       = require('../database');
const pending                  = require('./pendingShifts');

// Map from button customId → dept key
const DEPT_BUTTON_MAP = {
  dept_POLICE:           'POLICE',
  dept_FIRE:             'FIRE',
  dept_EMS:              'EMS',
  dept_HIGHWAY_PATROL:   'HIGHWAY_PATROL',
  dept_DOT:              'DOT',
  dept_US_ARMY:          'US_ARMY',
  dept_CUSTOMS_AUTO:     'CUSTOMS_AUTO',
  dept_CUSTOM_BUSINESS:  'CUSTOM_BUSINESS',
};

/** Returns the hourly pay rate for a department (optionally filtered by rank). */
function getPayRate(deptKey, rank) {
  switch (deptKey) {
    case 'POLICE':         return PAY_RATES.POLICE;
    case 'FIRE':           return PAY_RATES.FIRE;
    case 'HIGHWAY_PATROL': return PAY_RATES.HIGHWAY_PATROL;
    case 'DOT':            return PAY_RATES.DOT;
    case 'CUSTOMS_AUTO':   return PAY_RATES.CUSTOMS_AUTO;
    case 'EMS':            return PAY_RATES.EMS_RANKS[rank] ?? PAY_RATES.EMS_RANKS['EMT'];
    case 'US_ARMY':        return PAY_RATES.ARMY_RANKS[rank] ?? 30;
    case 'CUSTOM_BUSINESS':return PAY_RATES.CUSTOM_BUSINESS_EMPLOYEE;
    default:               return 25;
  }
}

function withBanner(embed) {
  if (BANNER_URL) embed.setImage(BANNER_URL);
  return embed;
}

/** Build the confirmation embed + Confirm / Cancel buttons. */
function buildConfirmEmbed({ deptKey, deptLabel, rank, business, hourlyRate, robloxUsername }) {
  const rankLine     = rank     ? `\n**Rank:** ${rank}`         : '';
  const businessLine = business ? `\n**Business:** ${business}` : '';

  const embed = withBanner(
    new EmbedBuilder()
      .setColor(COLORS.INFO)
      .setTitle('Shift Confirmation')
      .setDescription(
        `Please confirm your shift details:\n\n` +
        `**Department:** ${deptLabel}${rankLine}${businessLine}\n` +
        `**Roblox Username:** ${robloxUsername}\n` +
        `**Hourly Rate:** ${formatMoney(hourlyRate)}/hr\n\n` +
        `Click **Confirm** to start your shift.`,
      )
      .setTimestamp()
      .setFooter({ text: 'Oklahoma State Shift Bot' }),
  );

  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId('confirm_shift')
      .setLabel('✅ Confirm Shift')
      .setStyle(ButtonStyle.Success),
    new ButtonBuilder()
      .setCustomId('cancel_shift')
      .setLabel('❌ Cancel')
      .setStyle(ButtonStyle.Danger),
  );

  return { embeds: [embed], components: [row], ephemeral: true };
}

/** Show the Roblox username modal (must not have a deferred/replied interaction). */
function buildRobloxModal() {
  const modal = new ModalBuilder()
    .setCustomId('modal_roblox_username')
    .setTitle('Enter Your Roblox Username');

  const input = new TextInputBuilder()
    .setCustomId('roblox_username_input')
    .setLabel('Roblox Username')
    .setStyle(TextInputStyle.Short)
    .setPlaceholder('e.g. CoolRobloxPlayer123')
    .setRequired(true)
    .setMaxLength(50);

  modal.addComponents(new ActionRowBuilder().addComponents(input));
  return modal;
}

/**
 * Handle a department button click (dept_POLICE, dept_FIRE, …)
 */
async function handleDeptButton(interaction, client) {
  const deptKey = DEPT_BUTTON_MAP[interaction.customId];
  if (!deptKey) return;

  await interaction.deferReply({ ephemeral: true });

  const member = interaction.member;

  // ── Role check ──────────────────────────────────────────────────────────────
  const requiredRoleId = ROLES[deptKey];
  if (!member.roles.cache.has(requiredRoleId)) {
    await logSecurityViolation(client, {
      discordId:           interaction.user.id,
      attemptedDepartment: DEPARTMENT_LABELS[deptKey],
      hasRoles:            [...member.roles.cache.keys()],
      timestamp:           Date.now(),
    });

    return interaction.editReply({
      content:
        '🚫 **Access Denied.** You do not have the required role for this department.\n' +
        'This attempt has been logged and the server owner has been notified.',
    });
  }

  // ── Duplicate active shift check ─────────────────────────────────────────────
  const activeShift = db.getActiveShift(interaction.user.id);
  if (activeShift) {
    return interaction.editReply({
      content: '⚠️ You already have an active shift. End your current shift before starting a new one.',
    });
  }

  // ── Session check ────────────────────────────────────────────────────────────
  const session = await isSessionOnline(client);
  if (!session.online) {
    return interaction.editReply({ content: `❌ ${session.reason}` });
  }

  // ── Custom Business → show business select menu ──────────────────────────────
  if (deptKey === 'CUSTOM_BUSINESS') {
    pending.set(interaction.user.id, {
      dept:          deptKey,
      business:      null,
      armyRank:      null,
      hourlyRate:    PAY_RATES.CUSTOM_BUSINESS_EMPLOYEE,
      robloxUsername: db.getUser(interaction.user.id)?.roblox_username ?? null,
    });

    const select = new StringSelectMenuBuilder()
      .setCustomId('select_custom_business')
      .setPlaceholder('Select your business…')
      .addOptions(CUSTOM_BUSINESSES);

    return interaction.editReply({ content: 'Select your business:', components: [new ActionRowBuilder().addComponents(select)] });
  }

  // ── US Army → show rank select menu ─────────────────────────────────────────
  if (deptKey === 'US_ARMY') {
    pending.set(interaction.user.id, {
      dept:          deptKey,
      business:      null,
      armyRank:      null,
      hourlyRate:    30,
      robloxUsername: db.getUser(interaction.user.id)?.roblox_username ?? null,
    });

    const select = new StringSelectMenuBuilder()
      .setCustomId('select_army_rank')
      .setPlaceholder('Select your army rank…')
      .addOptions(ARMY_RANKS.map((r) => ({ label: r, value: r })));

    return interaction.editReply({ content: 'Select your army rank:', components: [new ActionRowBuilder().addComponents(select)] });
  }

  // ── EMS → show rank select menu ──────────────────────────────────────────────
  if (deptKey === 'EMS') {
    pending.set(interaction.user.id, {
      dept:          deptKey,
      business:      null,
      armyRank:      null,
      hourlyRate:    PAY_RATES.EMS_RANKS['EMT'],
      robloxUsername: db.getUser(interaction.user.id)?.roblox_username ?? null,
    });

    const select = new StringSelectMenuBuilder()
      .setCustomId('select_ems_rank')
      .setPlaceholder('Select your EMS rank…')
      .addOptions(EMS_RANKS.map((r) => ({ label: r, value: r })));

    return interaction.editReply({ content: 'Select your EMS rank:', components: [new ActionRowBuilder().addComponents(select)] });
  }

  // ── All other departments ────────────────────────────────────────────────────
  const hourlyRate = getPayRate(deptKey, null);
  const user       = db.getUser(interaction.user.id);

  // No Roblox username on file → show modal
  if (!user?.roblox_username) {
    pending.set(interaction.user.id, { dept: deptKey, business: null, armyRank: null, hourlyRate, robloxUsername: null });

    // To show a modal we cannot have already replied — delete the deferred reply first
    await interaction.deleteReply().catch(() => {});
    return interaction.showModal(buildRobloxModal());
  }

  // All good → show confirmation
  pending.set(interaction.user.id, { dept: deptKey, business: null, armyRank: null, hourlyRate, robloxUsername: user.roblox_username });

  return interaction.editReply(
    buildConfirmEmbed({ deptKey, deptLabel: DEPARTMENT_LABELS[deptKey], rank: null, business: null, hourlyRate, robloxUsername: user.roblox_username }),
  );
}

/**
 * Called after a rank/business select menu is submitted.
 * Shows Roblox modal if needed, otherwise shows confirmation.
 */
async function proceedAfterSelection(interaction, deptKey, rank, business) {
  const hourlyRate = getPayRate(deptKey, rank ?? business);
  const user       = db.getUser(interaction.user.id);

  const prev = pending.get(interaction.user.id) ?? {};
  pending.set(interaction.user.id, {
    ...prev,
    dept:          deptKey,
    armyRank:      rank     ?? prev.armyRank,
    business:      business ?? prev.business,
    hourlyRate,
    robloxUsername: user?.roblox_username ?? null,
  });

  if (!user?.roblox_username) {
    return interaction.showModal(buildRobloxModal());
  }

  return interaction.update(
    buildConfirmEmbed({
      deptKey,
      deptLabel:     DEPARTMENT_LABELS[deptKey],
      rank,
      business,
      hourlyRate,
      robloxUsername: user.roblox_username,
    }),
  );
}

/**
 * Confirm shift → write to DB, show active shift embed with Break/End buttons.
 */
async function handleConfirmShift(interaction, client) {
  await interaction.deferUpdate();

  const p = pending.get(interaction.user.id);
  if (!p) {
    return interaction.editReply({ content: '⚠️ Session expired. Please start the shift flow again.', components: [] });
  }

  pending.remove(interaction.user.id);

  // Race-condition guard
  if (db.getActiveShift(interaction.user.id)) {
    return interaction.editReply({ content: '⚠️ You already have an active shift.', components: [] });
  }

  const now = Math.floor(Date.now() / 1000);

  db.ensureUser(interaction.user.id);
  db.upsertUser(interaction.user.id, p.robloxUsername);

  const result = db.createShift({
    discordId:     interaction.user.id,
    robloxUsername: p.robloxUsername,
    department:    DEPARTMENT_LABELS[p.dept],
    business:      p.business  ?? null,
    armyRank:      p.armyRank  ?? null,
    hourlyRate:    p.hourlyRate,
    startTime:     now,
  });

  const shiftId   = result.lastInsertRowid;
  const deptLine  = p.armyRank ? `${DEPARTMENT_LABELS[p.dept]} — ${p.armyRank}` : DEPARTMENT_LABELS[p.dept];
  const bizLine   = p.business ? `\n> **Business:** ${p.business}` : '';

  const embed = withBanner(
    new EmbedBuilder()
      .setColor(COLORS.SUCCESS)
      .setTitle('✅ Shift Started')
      .setDescription(
        `**${p.robloxUsername}** has clocked in.\n\n` +
        `> **Department:** ${deptLine}${bizLine}\n` +
        `> **Hourly Rate:** ${formatMoney(p.hourlyRate)}/hr\n` +
        `> **Shift ID:** \`${shiftId}\``,
      )
      .setTimestamp()
      .setFooter({ text: 'Oklahoma State Shift Bot' }),
  );

  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder().setCustomId('shift_break').setLabel('☕ Break').setStyle(ButtonStyle.Secondary),
    new ButtonBuilder().setCustomId('shift_end').setLabel('🛑 End Shift').setStyle(ButtonStyle.Danger),
  );

  return interaction.editReply({ embeds: [embed], components: [row] });
}

/** Cancel pending shift. */
async function handleCancelShift(interaction) {
  pending.remove(interaction.user.id);
  await interaction.update({ content: 'Shift cancelled.', embeds: [], components: [] });
}

module.exports = {
  DEPT_BUTTON_MAP,
  handleDeptButton,
  proceedAfterSelection,
  handleConfirmShift,
  handleCancelShift,
  buildConfirmEmbed,
  getPayRate,
  withBanner,
};
