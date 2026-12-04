/**
 * Football Tycoon Monopoly — 2D Hand-Drawn Cartoon Vector Illustrations
 * Thick #1E293B ink outlines, cel-shaded highlights, 6 Coach/Player Avatars,
 * 5-Tier Cartoon Stadium Buildings, and Mini-Game Comic Sprites.
 */

const AVATAR_ALIASES = {
  trophy: 'tactical_boss',
  boot: 'wonderkid',
  ball: 'giant_keeper',
  board: 'hairdryer_legend',
  whistle: 'robo_coach',
  crown: 'cyber_tactician',
};

export const CARTOON_AVATAR_CATALOG = [
  { id: 'tactical_boss', labelKey: 'avatar.tactical_boss' },
  { id: 'wonderkid', labelKey: 'avatar.wonderkid' },
  { id: 'giant_keeper', labelKey: 'avatar.giant_keeper' },
  { id: 'hairdryer_legend', labelKey: 'avatar.hairdryer_legend' },
  { id: 'robo_coach', labelKey: 'avatar.robo_coach' },
  { id: 'cyber_tactician', labelKey: 'avatar.cyber_tactician' },
];

/**
 * Render one of the 6 expressive cel-shaded Cartoon Coach/Player Avatars.
 */
export function renderCartoonAvatarSvg(avatarId, size = 48) {
  const key = AVATAR_ALIASES[avatarId] || avatarId || 'tactical_boss';
  const s = Number(size);

  switch (key) {
    case 'wonderkid':
      // Wonderkid Striker: spiky hair, headband, energetic grin, golden collar
      return `
        <svg class="cartoon-svg" width="${s}" height="${s}" viewBox="0 0 64 64" aria-hidden="true">
          <circle cx="32" cy="34" r="24" fill="#fde68a" stroke="#1E293B" stroke-width="3"/>
          <!-- Jersey shoulders -->
          <path d="M12 54 C14 44 50 44 52 54 Z" fill="#ef4444" stroke="#1E293B" stroke-width="3" stroke-linejoin="round"/>
          <!-- Face -->
          <circle cx="32" cy="32" r="16" fill="#fed7aa" stroke="#1E293B" stroke-width="2.8"/>
          <!-- Spiky Hair -->
          <path d="M15 27 L18 14 L25 20 L31 10 L37 19 L45 12 L48 26 Z" fill="#1E293B" stroke="#1E293B" stroke-width="2.2" stroke-linejoin="round"/>
          <!-- Sport Headband -->
          <rect x="16" y="22" width="32" height="6" rx="3" fill="#f59e0b" stroke="#1E293B" stroke-width="2.4"/>
          <!-- Eyes & Confident Grin -->
          <circle cx="26" cy="33" r="2.6" fill="#1E293B"/>
          <circle cx="38" cy="33" r="2.6" fill="#1E293B"/>
          <circle cx="26.8" cy="32.2" r="0.9" fill="#ffffff"/>
          <circle cx="38.8" cy="32.2" r="0.9" fill="#ffffff"/>
          <path d="M25 40 Q32 46 39 39" fill="#ffffff" stroke="#1E293B" stroke-width="2.4" stroke-linecap="round"/>
        </svg>
      `;

    case 'giant_keeper':
      // Giant Goalkeeper: cap, beard, oversized neon gloves
      return `
        <svg class="cartoon-svg" width="${s}" height="${s}" viewBox="0 0 64 64" aria-hidden="true">
          <circle cx="32" cy="34" r="24" fill="#bbf7d0" stroke="#1E293B" stroke-width="3"/>
          <path d="M12 55 C14 44 50 44 52 55 Z" fill="#10b981" stroke="#1E293B" stroke-width="3" stroke-linejoin="round"/>
          <circle cx="32" cy="32" r="15.5" fill="#fdba74" stroke="#1E293B" stroke-width="2.8"/>
          <!-- Beard -->
          <path d="M18 35 C18 46 46 46 46 35 L41 38 L32 41 L23 38 Z" fill="#475569" stroke="#1E293B" stroke-width="2.4" stroke-linejoin="round"/>
          <!-- Keeper Cap -->
          <path d="M16 24 C17 13 47 13 48 24 Z" fill="#0ea5e9" stroke="#1E293B" stroke-width="2.6"/>
          <path d="M15 24 L52 24 L48 28 L15 27 Z" fill="#0284c7" stroke="#1E293B" stroke-width="2.4" stroke-linejoin="round"/>
          <!-- Eyes & Smile -->
          <circle cx="26" cy="32" r="2.5" fill="#1E293B"/>
          <circle cx="38" cy="32" r="2.5" fill="#1E293B"/>
          <path d="M27 39 Q32 42 37 39" fill="none" stroke="#ffffff" stroke-width="2.2" stroke-linecap="round"/>
          <!-- Giant Neon Gloves -->
          <circle cx="13" cy="46" r="6.5" fill="#fde047" stroke="#1E293B" stroke-width="2.5"/>
          <circle cx="51" cy="46" r="6.5" fill="#fde047" stroke="#1E293B" stroke-width="2.5"/>
        </svg>
      `;

    case 'hairdryer_legend':
      // Hairdryer Legend: fiery veteran boss with glasses, rosy cheeks & silver hair
      return `
        <svg class="cartoon-svg" width="${s}" height="${s}" viewBox="0 0 64 64" aria-hidden="true">
          <circle cx="32" cy="34" r="24" fill="#fecaca" stroke="#1E293B" stroke-width="3"/>
          <path d="M12 55 C14 45 50 45 52 55 Z" fill="#1e293b" stroke="#1E293B" stroke-width="3"/>
          <path d="M28 46 L36 46 L34 55 L30 55 Z" fill="#dc2626" stroke="#1E293B" stroke-width="2"/>
          <circle cx="32" cy="32" r="15.5" fill="#fecdd3" stroke="#1E293B" stroke-width="2.8"/>
          <!-- Silver Hair -->
          <path d="M16 26 C16 14 48 14 48 26 C42 20 22 20 16 26 Z" fill="#e2e8f0" stroke="#1E293B" stroke-width="2.5"/>
          <!-- Thick Glasses -->
          <rect x="20" y="28" width="10" height="8" rx="2.5" fill="#ffffff" stroke="#1E293B" stroke-width="2.4"/>
          <rect x="34" y="28" width="10" height="8" rx="2.5" fill="#ffffff" stroke="#1E293B" stroke-width="2.4"/>
          <line x1="30" y1="32" x2="34" y2="32" stroke="#1E293B" stroke-width="2.4"/>
          <circle cx="25" cy="32" r="2" fill="#1E293B"/>
          <circle cx="39" cy="32" r="2" fill="#1E293B"/>
          <!-- Shouting mouth -->
          <ellipse cx="32" cy="41" rx="5" ry="3.5" fill="#991b1b" stroke="#1E293B" stroke-width="2.2"/>
        </svg>
      `;

    case 'robo_coach':
      // Robo-Coach AI: tactical robot with antenna, glowing visor & coaching cap
      return `
        <svg class="cartoon-svg" width="${s}" height="${s}" viewBox="0 0 64 64" aria-hidden="true">
          <circle cx="32" cy="34" r="24" fill="#bae6fd" stroke="#1E293B" stroke-width="3"/>
          <!-- Antenna -->
          <line x1="32" y1="8" x2="32" y2="16" stroke="#1E293B" stroke-width="3"/>
          <circle cx="32" cy="7" r="3.5" fill="#fbbf24" stroke="#1E293B" stroke-width="2.2"/>
          <!-- Robot Body -->
          <path d="M14 55 C16 44 48 44 50 55 Z" fill="#3b82f6" stroke="#1E293B" stroke-width="3"/>
          <!-- Robot Head -->
          <rect x="16" y="16" width="32" height="28" rx="9" fill="#e2e8f0" stroke="#1E293B" stroke-width="3"/>
          <!-- Glowing Visor -->
          <rect x="20" y="23" width="24" height="10" rx="4" fill="#0f172a" stroke="#1E293B" stroke-width="2.2"/>
          <circle cx="27" cy="28" r="2.6" fill="#22d3ee"/>
          <circle cx="37" cy="28" r="2.6" fill="#22d3ee"/>
          <!-- Speaker Grille -->
          <rect x="24" y="37" width="16" height="4" rx="2" fill="#64748b" stroke="#1E293B" stroke-width="1.8"/>
        </svg>
      `;

    case 'cyber_tactician':
      // Cyber Tactician: crown headset + sleek neon shades
      return `
        <svg class="cartoon-svg" width="${s}" height="${s}" viewBox="0 0 64 64" aria-hidden="true">
          <circle cx="32" cy="34" r="24" fill="#ddd6fe" stroke="#1E293B" stroke-width="3"/>
          <path d="M12 55 C14 45 50 45 52 55 Z" fill="#7c3aed" stroke="#1E293B" stroke-width="3"/>
          <circle cx="32" cy="33" r="15.5" fill="#fed7aa" stroke="#1E293B" stroke-width="2.8"/>
          <!-- Golden Crown -->
          <path d="M19 20 L22 10 L28 16 L32 8 L36 16 L42 10 L45 20 Z" fill="#fbbf24" stroke="#1E293B" stroke-width="2.4" stroke-linejoin="round"/>
          <!-- Neon Visor Shades -->
          <path d="M18 28 L46 28 L44 36 L34 36 L32 33 L30 36 L20 36 Z" fill="#06b6d4" stroke="#1E293B" stroke-width="2.4" stroke-linejoin="round"/>
          <line x1="22" y1="30" x2="28" y2="30" stroke="#ffffff" stroke-width="1.8" stroke-linecap="round"/>
          <path d="M26 41 Q32 45 38 41" fill="none" stroke="#1E293B" stroke-width="2.4" stroke-linecap="round"/>
        </svg>
      `;

    case 'tactical_boss':
    default:
      // Tactical Boss: slick dark-blue suit, headset, raised eyebrow, confident smirk
      return `
        <svg class="cartoon-svg" width="${s}" height="${s}" viewBox="0 0 64 64" aria-hidden="true">
          <circle cx="32" cy="34" r="24" fill="#a7f3d0" stroke="#1E293B" stroke-width="3"/>
          <!-- Suit & Tie -->
          <path d="M12 55 C14 44 50 44 52 55 Z" fill="#0f172a" stroke="#1E293B" stroke-width="3"/>
          <polygon points="32,45 28,55 36,55" fill="#fbbf24" stroke="#1E293B" stroke-width="2"/>
          <!-- Face -->
          <circle cx="32" cy="32" r="15.5" fill="#ffedd5" stroke="#1E293B" stroke-width="2.8"/>
          <!-- Styled Hair -->
          <path d="M16 27 C17 14 45 12 48 26 C40 20 24 21 16 27 Z" fill="#334155" stroke="#1E293B" stroke-width="2.6" stroke-linejoin="round"/>
          <!-- Tactical Headset -->
          <circle cx="16" cy="32" r="4" fill="#10b981" stroke="#1E293B" stroke-width="2.2"/>
          <path d="M16 34 Q22 41 28 40" fill="none" stroke="#1E293B" stroke-width="2.2" stroke-linecap="round"/>
          <!-- Eyes & Confident Smirk -->
          <circle cx="26" cy="31" r="2.4" fill="#1E293B"/>
          <circle cx="38" cy="31" r="2.4" fill="#1E293B"/>
          <path d="M35 26 Q39 24 42 26" fill="none" stroke="#1E293B" stroke-width="2.2" stroke-linecap="round"/>
          <path d="M27 39 Q34 42 39 37" fill="none" stroke="#1E293B" stroke-width="2.4" stroke-linecap="round"/>
        </svg>
      `;
  }
}

/**
 * Render On-Board Cartoon Stadium Upgrade Buildings (Levels 1..5).
 * Level 1: Training Cones -> Level 2: Youth Academy -> Level 3: VIP Stand
 * -> Level 4: Floodlight Stand -> Level 5: Mega Dome Stadium with waving flags.
 */
export function renderCartoonBuildingSvg(level, size = 24) {
  const lvl = Math.max(0, Math.min(5, Number(level || 0)));
  if (lvl === 0) return '';
  const s = Number(size);

  switch (lvl) {
    case 1:
      // Training Cones + Ball
      return `
        <svg class="cartoon-building-svg" width="${s}" height="${s}" viewBox="0 0 32 32" aria-hidden="true">
          <polygon points="8,26 12,11 16,26" fill="#f97316" stroke="#1E293B" stroke-width="2.2" stroke-linejoin="round"/>
          <line x1="9.5" y1="20" x2="14.5" y2="20" stroke="#ffffff" stroke-width="2"/>
          <polygon points="18,26 22,13 26,26" fill="#fb923c" stroke="#1E293B" stroke-width="2.2" stroke-linejoin="round"/>
          <circle cx="24" cy="10" r="4" fill="#ffffff" stroke="#1E293B" stroke-width="2"/>
        </svg>
      `;
    case 2:
      // Youth Academy Clubhouse
      return `
        <svg class="cartoon-building-svg" width="${s}" height="${s}" viewBox="0 0 32 32" aria-hidden="true">
          <rect x="6" y="14" width="20" height="13" rx="2" fill="#e2e8f0" stroke="#1E293B" stroke-width="2.2"/>
          <polygon points="4,15 16,5 28,15" fill="#10b981" stroke="#1E293B" stroke-width="2.2" stroke-linejoin="round"/>
          <rect x="13" y="19" width="6" height="8" rx="1" fill="#0f172a"/>
          <circle cx="16" cy="11" r="2" fill="#fbbf24" stroke="#1E293B" stroke-width="1.2"/>
        </svg>
      `;
    case 3:
      // VIP Hospitality Stand
      return `
        <svg class="cartoon-building-svg" width="${s}" height="${s}" viewBox="0 0 32 32" aria-hidden="true">
          <rect x="4" y="15" width="24" height="12" rx="2" fill="#38bdf8" stroke="#1E293B" stroke-width="2.2"/>
          <path d="M3 15 L7 8 L25 8 L29 15 Z" fill="#f59e0b" stroke="#1E293B" stroke-width="2.2" stroke-linejoin="round"/>
          <rect x="8" y="18" width="16" height="4" rx="1" fill="#fef08a" stroke="#1E293B" stroke-width="1.5"/>
          <line x1="16" y1="4" x2="16" y2="8" stroke="#1E293B" stroke-width="2"/>
        </svg>
      `;
    case 4:
      // Floodlight Stand
      return `
        <svg class="cartoon-building-svg" width="${s}" height="${s}" viewBox="0 0 32 32" aria-hidden="true">
          <!-- Floodlight Towers -->
          <line x1="7" y1="6" x2="7" y2="26" stroke="#1E293B" stroke-width="2.4"/>
          <line x1="25" y1="6" x2="25" y2="26" stroke="#1E293B" stroke-width="2.4"/>
          <rect x="3" y="4" width="8" height="5" rx="1.5" fill="#fef08a" stroke="#1E293B" stroke-width="2"/>
          <rect x="21" y="4" width="8" height="5" rx="1.5" fill="#fef08a" stroke="#1E293B" stroke-width="2"/>
          <!-- Stand -->
          <rect x="8" y="16" width="16" height="11" rx="2" fill="#22c55e" stroke="#1E293B" stroke-width="2.2"/>
          <path d="M8 16 L16 11 L24 16 Z" fill="#fbbf24" stroke="#1E293B" stroke-width="2" stroke-linejoin="round"/>
        </svg>
      `;
    case 5:
    default:
      // Mega Dome Stadium with Waving Flags
      return `
        <svg class="cartoon-building-svg cartoon-building--mega" width="${s}" height="${s}" viewBox="0 0 36 32" aria-hidden="true">
          <!-- Waving Flags -->
          <line x1="8" y1="3" x2="8" y2="12" stroke="#1E293B" stroke-width="2"/>
          <path d="M8 3 L15 5.5 L8 8 Z" fill="#ef4444" stroke="#1E293B" stroke-width="1.4"/>
          <line x1="28" y1="3" x2="28" y2="12" stroke="#1E293B" stroke-width="2"/>
          <path d="M28 3 L35 5.5 L28 8 Z" fill="#38bdf8" stroke="#1E293B" stroke-width="1.4"/>
          <!-- Golden Dome Roof -->
          <path d="M4 16 Q18 5 32 16 Z" fill="#fbbf24" stroke="#1E293B" stroke-width="2.4" stroke-linejoin="round"/>
          <!-- Bowl Base -->
          <rect x="3" y="16" width="30" height="12" rx="4" fill="#f8fafc" stroke="#1E293B" stroke-width="2.4"/>
          <ellipse cx="18" cy="22" rx="10" ry="3.5" fill="#10b981" stroke="#1E293B" stroke-width="1.8"/>
        </svg>
      `;
  }
}

/**
 * Cartoon Referee sprite for Rulet Banding VAR & Big Match modals.
 */
export function renderCartoonRefereeSvg(mood = 'var', size = 58) {
  const s = Number(size);
  const prop = mood === 'red_card'
    ? '<rect x="44" y="14" width="12" height="17" rx="2" fill="#ef4444" stroke="#1E293B" stroke-width="2.5" transform="rotate(10 50 22)"/>'
    : '<rect x="42" y="18" width="16" height="12" rx="2" fill="#38bdf8" stroke="#1E293B" stroke-width="2.4"/><text x="50" y="27" text-anchor="middle" font-family="Lilita One, sans-serif" font-size="7" fill="#0f172a">VAR</text>';

  return `
    <svg class="cartoon-svg" width="${s}" height="${s}" viewBox="0 0 64 64" aria-hidden="true">
      <!-- Striped Ref Shirt -->
      <path d="M12 56 C14 43 46 43 48 56 Z" fill="#f8fafc" stroke="#1E293B" stroke-width="3"/>
      <line x1="22" y1="46" x2="22" y2="56" stroke="#1E293B" stroke-width="3"/>
      <line x1="30" y1="45" x2="30" y2="56" stroke="#1E293B" stroke-width="3"/>
      <line x1="38" y1="46" x2="38" y2="56" stroke="#1E293B" stroke-width="3"/>
      <!-- Head -->
      <circle cx="30" cy="29" r="14" fill="#fed7aa" stroke="#1E293B" stroke-width="2.8"/>
      <path d="M16 24 C17 14 43 14 44 24 Z" fill="#1E293B"/>
      <circle cx="25" cy="28" r="2.2" fill="#1E293B"/>
      <circle cx="35" cy="28" r="2.2" fill="#1E293B"/>
      <!-- Whistle -->
      <circle cx="30" cy="36" r="3" fill="#fbbf24" stroke="#1E293B" stroke-width="2"/>
      ${prop}
    </svg>
  `;
}

/**
 * Cartoon Diving Goalkeeper sprite for Penalty Shootout & Sudden Death modals.
 */
export function renderCartoonKeeperSvg(size = 56) {
  const s = Number(size);
  return `
    <svg class="cartoon-svg" width="${s}" height="${s}" viewBox="0 0 64 64" aria-hidden="true">
      <circle cx="14" cy="28" r="7" fill="#fde047" stroke="#1E293B" stroke-width="2.6"/>
      <circle cx="50" cy="28" r="7" fill="#fde047" stroke="#1E293B" stroke-width="2.6"/>
      <path d="M18 32 L46 32 L42 52 L22 52 Z" fill="#10b981" stroke="#1E293B" stroke-width="2.8" stroke-linejoin="round"/>
      <circle cx="32" cy="22" r="11" fill="#fdba74" stroke="#1E293B" stroke-width="2.8"/>
      <path d="M21 18 C22 10 42 10 43 18 Z" fill="#0ea5e9" stroke="#1E293B" stroke-width="2.2"/>
      <circle cx="28" cy="22" r="2" fill="#1E293B"/>
      <circle cx="36" cy="22" r="2" fill="#1E293B"/>
      <path d="M28 27 Q32 30 36 27" fill="none" stroke="#1E293B" stroke-width="2.2" stroke-linecap="round"/>
    </svg>
  `;
}

/**
 * Bursting Cartoon Scout Pack illustration for Gacha Mystery Scout Pack.
 */
export function renderCartoonPackSvg(tier = 'silver', size = 64) {
  const s = Number(size);
  const isGold = tier === 'gold';
  const main = isGold ? '#fbbf24' : '#cbd5e1';
  const accent = isGold ? '#f59e0b' : '#64748b';
  return `
    <svg class="cartoon-svg" width="${s}" height="${s}" viewBox="0 0 64 64" aria-hidden="true">
      <!-- Comic burst rays -->
      <polygon points="32,2 37,14 49,7 44,19 58,20 47,29 58,38 45,40 49,53 37,46 32,60 27,46 15,53 19,40 6,38 17,29 6,20 20,19 15,7 27,14" fill="${isGold ? '#fef08a' : '#bae6fd'}" opacity="0.7"/>
      <!-- Pack Foil Body -->
      <rect x="17" y="11" width="30" height="42" rx="5" fill="${main}" stroke="#1E293B" stroke-width="3"/>
      <path d="M17 18 L47 18" stroke="#1E293B" stroke-width="2.5"/>
      <path d="M17 46 L47 46" stroke="#1E293B" stroke-width="2.5"/>
      <polygon points="32,23 35,29 42,30 37,35 38,41 32,38 26,41 27,35 22,30 29,29" fill="${accent}" stroke="#1E293B" stroke-width="2.2" stroke-linejoin="round"/>
    </svg>
  `;
}
