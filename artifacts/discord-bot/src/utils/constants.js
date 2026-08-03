/**
 * Oklahoma State Shift Bot — Core constants
 * All Discord IDs, role IDs, pay rates, and static config live here.
 */

module.exports = {
  // ── Server IDs ──────────────────────────────────────────────────────────────
  GUILD_ID: '1526432726402728027',
  SESSION_CHANNEL_ID: '1526438573425819678',
  BOT_UPDATES_CHANNEL_ID: '1526438619974471710',
  OWNER_ID: '1367972415900090392',

  // Banner shown at the top of every embed (set BANNER_URL in .env to override)
  BANNER_URL: process.env.BANNER_URL || null,

  // ── Role IDs ─────────────────────────────────────────────────────────────────
  ROLES: {
    POLICE:           '1533191337694859284',
    FIRE:             '1533191394338803872',
    EMS:              '1533663047514587277',
    HIGHWAY_PATROL:   '1533191482188763316',
    DOT:              '1533191576204087386',
    US_ARMY:          '1533661584310800507',
    CUSTOMS_AUTO:     '1533191646676652214',
    CUSTOM_BUSINESS:  '1533661665533497364',
  },

  // ── Department labels ────────────────────────────────────────────────────────
  DEPARTMENT_LABELS: {
    POLICE:           'Police Department',
    FIRE:             'Fire Department',
    EMS:              'EMS',
    HIGHWAY_PATROL:   'Highway Patrol',
    DOT:              'Department of Transportation',
    US_ARMY:          'US Army',
    CUSTOMS_AUTO:     'Oklahoma Customs & Auto Body Shop',
    CUSTOM_BUSINESS:  'Custom Business',
  },

  // ── Pay rates (per hour, in dollars) ────────────────────────────────────────
  PAY_RATES: {
    POLICE:         40,
    FIRE:           38,
    HIGHWAY_PATROL: 45,
    DOT:            28,
    CUSTOMS_AUTO:   30,

    EMS_RANKS: {
      'EMT':        35,
      'Paramedic':  40,
    },

    ARMY_RANKS: {
      'Private E1/E2':      30,
      'PFC':                32,
      'Specialist':         35,
      'Sergeant':           40,
      'Staff Sergeant':     45,
      'Sergeant First Class': 50,
      'Master Sergeant':    55,
      'Sergeant Major':     60,
      'Warrant Officer':    62,
      'Officer':            75,
      'General':            100,
    },

    // Custom business defaults (midpoint of range used for calculations)
    CUSTOM_BUSINESS_EMPLOYEE: 37,
    CUSTOM_BUSINESS_OWNER:    75,
  },

  // ── EMS rank options ─────────────────────────────────────────────────────────
  EMS_RANKS: ['EMT', 'Paramedic'],

  // ── Army rank options ────────────────────────────────────────────────────────
  ARMY_RANKS: [
    'Private E1/E2',
    'PFC',
    'Specialist',
    'Sergeant',
    'Staff Sergeant',
    'Sergeant First Class',
    'Master Sergeant',
    'Sergeant Major',
    'Warrant Officer',
    'Officer',
    'General',
  ],

  // ── Custom businesses ────────────────────────────────────────────────────────
  CUSTOM_BUSINESSES: [
    { label: 'Buckeye Hauling',                           value: 'Buckeye Hauling' },
    { label: "Void's Commercial Mowing and Lawn Servicing", value: "Void's Commercial Mowing and Lawn Servicing" },
    { label: 'Patriot Towing & Recovery',                 value: 'Patriot Towing & Recovery' },
    { label: 'American Industrial Auction Group',         value: 'American Industrial Auction Group' },
  ],

  // ── Embed colours ────────────────────────────────────────────────────────────
  COLORS: {
    PRIMARY:  0x1e6fa8,
    SUCCESS:  0x2ecc71,
    WARNING:  0xe67e22,
    DANGER:   0xe74c3c,
    INFO:     0x3498db,
    BREAK:    0xf1c40f,
  },
};
