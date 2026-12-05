/**
 * 6 Chunky Geometric Chibi Footballer Pawn SVG Tokens
 * Bold solid color blocks, cute eyes/visors, stubby legs, thick dark ink outlines (#1E293B),
 * dynamically tinted with each player's jersey color.
 */

export const PAWN_CATALOG = [
  { id: 'capitan', label: 'El Capitán' },
  { id: 'muro', label: 'El Muro' },
  { id: 'pulga', label: 'La Pulga' },
  { id: 'maestro', label: 'Il Maestro' },
  { id: 'robo', label: 'Robo-Striker' },
  { id: 'rey', label: 'El Rey' },
];

const LEGACY_PAWN_MAP = {
  tactical_boss: 'maestro',
  wonderkid: 'pulga',
  giant_keeper: 'muro',
  hairdryer_legend: 'capitan',
  robo_coach: 'robo',
  cyber_tactician: 'rey',
  trophy: 'rey',
  boot: 'pulga',
  ball: 'capitan',
  board: 'maestro',
  whistle: 'robo',
  crown: 'rey',
};

export function normalizePawnId(pawnId) {
  if (PAWN_CATALOG.some((p) => p.id === pawnId)) return pawnId;
  return LEGACY_PAWN_MAP[pawnId] || 'capitan';
}

/**
 * Render a chunky rounded-rectangle chibi footballer pawn SVG.
 */
export function renderChibiPawnSvg(pawnId, jerseyColor = '#2563EB', size = 28) {
  const id = normalizePawnId(pawnId);
  const s = Number(size) || 28;
  const jersey = jerseyColor || '#2563EB';
  const outline = '#1E293B';

  switch (id) {
    // 1. El Capitán — Striker with colorful mohawk, captain armband & football
    case 'capitan':
      return `<svg class="chibi-pawn-svg" width="${s}" height="${s}" viewBox="0 0 64 64" aria-hidden="true">
        <path d="M25 14 L29 4 L34 11 L39 5 L41 15 Z" fill="#FACC15" stroke="${outline}" stroke-width="3" stroke-linejoin="round"/>
        <rect x="20" y="47" width="9" height="11" rx="4" fill="#0F172A" stroke="${outline}" stroke-width="2.5"/>
        <rect x="35" y="47" width="9" height="11" rx="4" fill="#0F172A" stroke="${outline}" stroke-width="2.5"/>
        <rect x="16" y="29" width="32" height="21" rx="9" fill="${jersey}" stroke="${outline}" stroke-width="3"/>
        <rect x="13" y="34" width="7" height="7" rx="2" fill="#FACC15" stroke="${outline}" stroke-width="2"/>
        <rect x="19" y="13" width="26" height="20" rx="9" fill="#FDBA74" stroke="${outline}" stroke-width="3"/>
        <circle cx="27" cy="23" r="2.4" fill="${outline}"/>
        <circle cx="37" cy="23" r="2.4" fill="${outline}"/>
        <path d="M29 27 Q32 30 35 27" fill="none" stroke="${outline}" stroke-width="2.2" stroke-linecap="round"/>
        <circle cx="50" cy="49" r="7" fill="#FFFFFF" stroke="${outline}" stroke-width="2.5"/>
        <polygon points="50,45 53,48 52,52 48,52 47,48" fill="${outline}"/>
      </svg>`;

    // 2. El Muro — Wide-bodied goalkeeper with oversized blocky foam gloves & cap
    case 'muro':
      return `<svg class="chibi-pawn-svg" width="${s}" height="${s}" viewBox="0 0 64 64" aria-hidden="true">
        <rect x="19" y="48" width="10" height="10" rx="4" fill="#0F172A" stroke="${outline}" stroke-width="2.5"/>
        <rect x="35" y="48" width="10" height="10" rx="4" fill="#0F172A" stroke="${outline}" stroke-width="2.5"/>
        <rect x="13" y="29" width="38" height="22" rx="10" fill="${jersey}" stroke="${outline}" stroke-width="3"/>
        <rect x="26" y="31" width="12" height="18" rx="4" fill="#FFFFFF" opacity="0.28"/>
        <rect x="18" y="13" width="28" height="20" rx="9" fill="#FED7AA" stroke="${outline}" stroke-width="3"/>
        <path d="M17 17 C17 9 47 9 47 17 Z" fill="#0EA5E9" stroke="${outline}" stroke-width="3"/>
        <rect x="36" y="15" width="14" height="4.5" rx="2" fill="#0284C7" stroke="${outline}" stroke-width="2.2"/>
        <circle cx="27" cy="24" r="2.5" fill="${outline}"/>
        <circle cx="37" cy="24" r="2.5" fill="${outline}"/>
        <rect x="4" y="31" width="12" height="15" rx="5" fill="#22C55E" stroke="${outline}" stroke-width="3"/>
        <rect x="48" y="31" width="12" height="15" rx="5" fill="#22C55E" stroke="${outline}" stroke-width="3"/>
      </svg>`;

    // 3. La Pulga — Speed winger with athletic headband, winged cleats & lightning chest badge
    case 'pulga':
      return `<svg class="chibi-pawn-svg" width="${s}" height="${s}" viewBox="0 0 64 64" aria-hidden="true">
        <rect x="19" y="47" width="10" height="11" rx="4" fill="#FACC15" stroke="${outline}" stroke-width="2.5"/>
        <rect x="35" y="47" width="10" height="11" rx="4" fill="#FACC15" stroke="${outline}" stroke-width="2.5"/>
        <polygon points="14,52 19,49 19,55" fill="#FFFFFF" stroke="${outline}" stroke-width="1.8"/>
        <polygon points="50,52 45,49 45,55" fill="#FFFFFF" stroke="${outline}" stroke-width="1.8"/>
        <rect x="16" y="30" width="32" height="20" rx="9" fill="${jersey}" stroke="${outline}" stroke-width="3"/>
        <polygon points="33,33 27,41 32,41 30,48 37,39 32,39" fill="#FEF08A" stroke="${outline}" stroke-width="1.6" stroke-linejoin="round"/>
        <rect x="19" y="12" width="26" height="21" rx="9" fill="#FDBA74" stroke="${outline}" stroke-width="3"/>
        <rect x="18" y="14" width="28" height="6" rx="3" fill="#EF4444" stroke="${outline}" stroke-width="2.4"/>
        <circle cx="27" cy="25" r="2.3" fill="${outline}"/>
        <circle cx="37" cy="25" r="2.3" fill="${outline}"/>
      </svg>`;

    // 4. Il Maestro — Tactical manager with boxy glasses, suit jacket over jersey & mini clipboard
    case 'maestro':
      return `<svg class="chibi-pawn-svg" width="${s}" height="${s}" viewBox="0 0 64 64" aria-hidden="true">
        <rect x="20" y="48" width="9" height="10" rx="4" fill="#0F172A" stroke="${outline}" stroke-width="2.5"/>
        <rect x="35" y="48" width="9" height="10" rx="4" fill="#0F172A" stroke="${outline}" stroke-width="2.5"/>
        <rect x="15" y="29" width="34" height="21" rx="9" fill="#1E293B" stroke="${outline}" stroke-width="3"/>
        <polygon points="26,30 38,30 32,45" fill="${jersey}"/>
        <rect x="19" y="12" width="26" height="20" rx="9" fill="#FDE68A" stroke="${outline}" stroke-width="3"/>
        <path d="M19 16 Q32 7 45 16 Z" fill="#94A3B8" stroke="${outline}" stroke-width="2.5"/>
        <rect x="21" y="19" width="9" height="7" rx="2" fill="#E0F2FE" stroke="${outline}" stroke-width="2.2"/>
        <rect x="34" y="19" width="9" height="7" rx="2" fill="#E0F2FE" stroke="${outline}" stroke-width="2.2"/>
        <line x1="30" y1="22" x2="34" y2="22" stroke="${outline}" stroke-width="2.2"/>
        <rect x="44" y="34" width="12" height="15" rx="3" fill="#B45309" stroke="${outline}" stroke-width="2.5"/>
        <rect x="47" y="37" width="6" height="9" rx="1" fill="#FFFFFF"/>
      </svg>`;

    // 5. Robo-Striker — Retro-futuristic boxy football robot with glowing eye visor & antenna
    case 'robo':
      return `<svg class="chibi-pawn-svg" width="${s}" height="${s}" viewBox="0 0 64 64" aria-hidden="true">
        <line x1="32" y1="5" x2="32" y2="13" stroke="${outline}" stroke-width="3" stroke-linecap="round"/>
        <circle cx="32" cy="5" r="3.8" fill="#38BDF8" stroke="${outline}" stroke-width="2.2"/>
        <rect x="20" y="48" width="9" height="10" rx="3" fill="#475569" stroke="${outline}" stroke-width="2.5"/>
        <rect x="35" y="48" width="9" height="10" rx="3" fill="#475569" stroke="${outline}" stroke-width="2.5"/>
        <rect x="15" y="29" width="34" height="21" rx="7" fill="${jersey}" stroke="${outline}" stroke-width="3"/>
        <circle cx="32" cy="40" r="5" fill="#7DD3FC" stroke="${outline}" stroke-width="2"/>
        <rect x="17" y="12" width="30" height="20" rx="6" fill="#CBD5E1" stroke="${outline}" stroke-width="3"/>
        <rect x="21" y="17" width="22" height="9" rx="4" fill="#0F172A" stroke="${outline}" stroke-width="2.2"/>
        <rect x="24" y="20" width="6" height="3.5" rx="1.5" fill="#38BDF8"/>
        <rect x="34" y="20" width="6" height="3.5" rx="1.5" fill="#38BDF8"/>
      </svg>`;

    // 6. El Rey — Golden-crowned football legend with mini cape & golden boot
    case 'rey':
    default:
      return `<svg class="chibi-pawn-svg" width="${s}" height="${s}" viewBox="0 0 64 64" aria-hidden="true">
        <path d="M14 33 L8 52 L56 52 L50 33 Z" fill="#BE123C" stroke="${outline}" stroke-width="2.5" stroke-linejoin="round"/>
        <rect x="20" y="47" width="9" height="11" rx="4" fill="#FACC15" stroke="${outline}" stroke-width="2.5"/>
        <rect x="35" y="47" width="9" height="11" rx="4" fill="#FACC15" stroke="${outline}" stroke-width="2.5"/>
        <rect x="16" y="30" width="32" height="20" rx="9" fill="${jersey}" stroke="${outline}" stroke-width="3"/>
        <rect x="19" y="13" width="26" height="20" rx="9" fill="#FDBA74" stroke="${outline}" stroke-width="3"/>
        <polygon points="20,15 23,5 29,11 32,4 35,11 41,5 44,15" fill="#FACC15" stroke="${outline}" stroke-width="2.6" stroke-linejoin="round"/>
        <circle cx="27" cy="24" r="2.4" fill="${outline}"/>
        <circle cx="37" cy="24" r="2.4" fill="${outline}"/>
        <path d="M28 28 Q32 31 36 28" fill="none" stroke="${outline}" stroke-width="2.2" stroke-linecap="round"/>
      </svg>`;
  }
}
