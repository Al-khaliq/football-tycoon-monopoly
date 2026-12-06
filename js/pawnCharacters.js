/**
 * Football Tycoon Monopoly — 12 Custom Stylized Character Pawns
 * Dark-fantasy & stylized mascot figurines with standing silhouettes, expressive faces/masks,
 * and dynamic team-color binding on collars, scarves, capes, and aura accents.
 */

export const CHARACTER_CATALOG = [
  { id: 'teller', label: 'TELLER', titleId: 'Makhluk Telinga Tinggi', titleEn: 'Tall-Eared Shadow' },
  { id: 'brutus', label: 'BRUTUS', titleId: 'Monster Tanduk Gelap', titleEn: 'Horned Shadow Beast' },
  { id: 'choker', label: 'CHOKER', titleId: 'Aktor Panggung Gelap', titleEn: 'Theatrical Phantom' },
  { id: 'miki', label: 'MIKI', titleId: 'Badut Lonceng Kembar', titleEn: 'Twin-Belled Jester' },
  { id: 'peep', label: 'PEEP', titleId: 'Roh Bermata Satu', titleEn: 'Cyclops Wraith' },
  { id: 'cole', label: 'COLE', titleId: 'Roh Api Membara', titleEn: 'Ember Flame Spirit' },
  { id: 'perish', label: 'PERISH', titleId: 'Ksatria Halo Gelap', titleEn: 'Dark-Haloed Knight' },
  { id: 'cherish', label: 'CHERISH', titleId: 'Penjaga Tudung Gading', titleEn: 'Ivory-Hooded Oracle' },
  { id: 'caesar', label: 'CAESAR', titleId: 'Bangsawan Bertanduk', titleEn: 'High-Collar Sovereign' },
  { id: 'charlie', label: 'CHARLIE', titleId: 'Anjing Syal Hangat', titleEn: 'Cozy Scarf Hound' },
  { id: 'rover', label: 'ROVER', titleId: 'Serigala Empat Mata', titleEn: 'Four-Eyed Wolf' },
  { id: 'parry', label: 'PARRY', titleId: 'Pendekar Topeng Putih', titleEn: 'Horned Mask Warrior' },
];

const LEGACY_CHARACTER_MAP = {
  capitan: 'teller',
  muro: 'brutus',
  pulga: 'cole',
  maestro: 'caesar',
  robo: 'peep',
  rey: 'parry',
  tactical_boss: 'caesar',
  wonderkid: 'miki',
  giant_keeper: 'brutus',
  hairdryer_legend: 'choker',
  robo_coach: 'peep',
  cyber_tactician: 'parry',
  trophy: 'caesar',
  boot: 'cole',
  ball: 'charlie',
  board: 'perish',
  whistle: 'cherish',
  crown: 'parry',
};

export function normalizeCharacterId(id) {
  const key = String(id || '').trim().toLowerCase();
  if (CHARACTER_CATALOG.some((c) => c.id === key)) return key;
  return LEGACY_CHARACTER_MAP[key] || 'teller';
}

export function renderCharacterPawnSvg(charId, teamColor = '#60519B', size = 44) {
  const id = normalizeCharacterId(charId);
  const s = Number(size) || 44;
  const accent = teamColor || '#60519B';
  const ink = '#0B0B0E';
  const slate = '#1E202C';
  const cream = '#F1EDE6';
  const silver = '#BFC0D1';
  const crimson = '#A01F2D';
  const gold = '#D4AF37';
  const mint = '#9FD5C8';
  const violet = '#B76CDE';

  switch (id) {
    // 1. TELLER — Tall-eared shadow creature with layered glowing eyes & floating collar
    case 'teller':
      return `<svg class="chibi-pawn-svg pawn-char--teller" width="${s}" height="${s}" viewBox="0 0 64 64" aria-hidden="true">
        <path d="M21 24 L15 4 L27 17 Z" fill="${slate}" stroke="${ink}" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M43 24 L49 4 L37 17 Z" fill="${slate}" stroke="${ink}" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M20 20 L18 9 L24 17 Z" fill="${accent}" opacity="0.85"/>
        <path d="M44 20 L46 9 L40 17 Z" fill="${accent}" opacity="0.85"/>
        <path d="M22 40 L19 56 L28 56 L30 46 L34 46 L36 56 L45 56 L42 40 Z" fill="${slate}" stroke="${ink}" stroke-width="2.4" stroke-linejoin="round"/>
        <ellipse cx="32" cy="39" rx="14" ry="5" fill="${accent}" stroke="${ink}" stroke-width="2.2"/>
        <ellipse cx="32" cy="25" rx="14" ry="12" fill="#181924" stroke="${ink}" stroke-width="2.5"/>
        <ellipse cx="26.5" cy="24" rx="3.2" ry="4.2" fill="${mint}"/>
        <ellipse cx="37.5" cy="24" rx="3.2" ry="4.2" fill="${mint}"/>
        <circle cx="26.5" cy="24.5" r="1.4" fill="${ink}"/>
        <circle cx="37.5" cy="24.5" r="1.4" fill="${ink}"/>
        <ellipse cx="32" cy="19.5" rx="2" ry="1.4" fill="${violet}" opacity="0.9"/>
      </svg>`;

    // 2. BRUTUS — Horned shadow beast with glowing jagged grin
    case 'brutus':
      return `<svg class="chibi-pawn-svg pawn-char--brutus" width="${s}" height="${s}" viewBox="0 0 64 64" aria-hidden="true">
        <path d="M18 18 C11 12 10 4 17 3 C18 8 21 12 24 15 Z" fill="${cream}" stroke="${ink}" stroke-width="2.4"/>
        <path d="M46 18 C53 12 54 4 47 3 C46 8 43 12 40 15 Z" fill="${cream}" stroke="${ink}" stroke-width="2.4"/>
        <rect x="17" y="34" width="30" height="22" rx="8" fill="#181924" stroke="${ink}" stroke-width="2.6"/>
        <path d="M17 37 L32 45 L47 37 L47 42 L32 50 L17 42 Z" fill="${accent}" stroke="${ink}" stroke-width="1.8"/>
        <rect x="19" y="14" width="26" height="22" rx="9" fill="${slate}" stroke="${ink}" stroke-width="2.6"/>
        <circle cx="26" cy="22" r="2.6" fill="${gold}"/>
        <circle cx="38" cy="22" r="2.6" fill="${gold}"/>
        <path d="M22 29 L26 32 L29 29 L32 32 L35 29 L38 32 L42 29" fill="none" stroke="${mint}" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>`;

    // 3. CHOKER — Side-parted dark-haired character with dramatic theatrical face markings
    case 'choker':
      return `<svg class="chibi-pawn-svg pawn-char--choker" width="${s}" height="${s}" viewBox="0 0 64 64" aria-hidden="true">
        <path d="M19 37 L14 56 L50 56 L45 37 Z" fill="${slate}" stroke="${ink}" stroke-width="2.4" stroke-linejoin="round"/>
        <polygon points="24,37 40,37 32,51" fill="${accent}" stroke="${ink}" stroke-width="1.8"/>
        <circle cx="32" cy="24" r="13.5" fill="${cream}" stroke="${ink}" stroke-width="2.5"/>
        <path d="M18 22 C19 10 38 7 45 19 C39 14 27 16 18 22 Z" fill="${ink}"/>
        <path d="M26 20 L26 31" stroke="${crimson}" stroke-width="2" stroke-linecap="round"/>
        <path d="M38 20 L38 31" stroke="${accent}" stroke-width="2" stroke-linecap="round"/>
        <circle cx="26" cy="24" r="2.1" fill="${ink}"/>
        <circle cx="38" cy="24" r="2.1" fill="${ink}"/>
        <path d="M27 31 Q32 34 37 31" fill="none" stroke="${ink}" stroke-width="2" stroke-linecap="round"/>
      </svg>`;

    // 4. MIKI — Twin-belled jester with diamond collar & playful mask
    case 'miki':
      return `<svg class="chibi-pawn-svg pawn-char--miki" width="${s}" height="${s}" viewBox="0 0 64 64" aria-hidden="true">
        <path d="M23 14 C16 6 9 11 10 17" fill="none" stroke="${accent}" stroke-width="5" stroke-linecap="round"/>
        <path d="M41 14 C48 6 55 11 54 17" fill="none" stroke="${slate}" stroke-width="5" stroke-linecap="round"/>
        <circle cx="10" cy="18" r="3.5" fill="${gold}" stroke="${ink}" stroke-width="1.8"/>
        <circle cx="54" cy="18" r="3.5" fill="${gold}" stroke="${ink}" stroke-width="1.8"/>
        <rect x="20" y="38" width="24" height="18" rx="6" fill="${slate}" stroke="${ink}" stroke-width="2.4"/>
        <polygon points="18,38 25,44 32,38 39,44 46,38 39,34 25,34" fill="${accent}" stroke="${ink}" stroke-width="1.8"/>
        <circle cx="32" cy="24" r="12" fill="${cream}" stroke="${ink}" stroke-width="2.4"/>
        <path d="M20 22 C24 19 29 20 32 23 C35 20 40 19 44 22 C43 27 38 28 32 26 C26 28 21 27 20 22 Z" fill="${ink}"/>
        <circle cx="26.5" cy="23.5" r="1.8" fill="${mint}"/>
        <circle cx="37.5" cy="23.5" r="1.8" fill="${mint}"/>
        <path d="M28 30 Q32 33 36 30" fill="none" stroke="${crimson}" stroke-width="2" stroke-linecap="round"/>
      </svg>`;

    // 5. PEEP — One-eyed shadow wraith with floating aura droplet
    case 'peep':
      return `<svg class="chibi-pawn-svg pawn-char--peep" width="${s}" height="${s}" viewBox="0 0 64 64" aria-hidden="true">
        <path d="M49 9 C52 14 53 19 49 21 C45 19 46 14 49 9 Z" fill="${accent}" stroke="${ink}" stroke-width="1.8"/>
        <path d="M18 30 C16 44 15 54 20 56 L26 51 L32 56 L38 51 L44 56 C49 54 48 44 46 30 C46 17 40 11 32 11 C24 11 18 17 18 30 Z" fill="#161722" stroke="${ink}" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M20 34 Q32 40 44 34" fill="none" stroke="${accent}" stroke-width="4" stroke-linecap="round"/>
        <circle cx="32" cy="24" r="7.5" fill="${cream}" stroke="${ink}" stroke-width="2.2"/>
        <circle cx="32" cy="24" r="3.4" fill="${accent}"/>
        <circle cx="32" cy="24" r="1.5" fill="${ink}"/>
      </svg>`;

    // 6. COLE — Blazing flame-headed spirit rising from an ember collar
    case 'cole':
      return `<svg class="chibi-pawn-svg pawn-char--cole" width="${s}" height="${s}" viewBox="0 0 64 64" aria-hidden="true">
        <path d="M20 40 L18 56 L46 56 L44 40 Z" fill="${slate}" stroke="${ink}" stroke-width="2.4"/>
        <path d="M17 38 Q32 46 47 38 L44 33 Q32 38 20 33 Z" fill="${accent}" stroke="${ink}" stroke-width="2"/>
        <path d="M21 34 C16 24 22 14 27 10 C27 15 30 16 32 6 C37 13 38 18 42 13 C47 21 46 30 43 34 Z" fill="${accent}" stroke="${ink}" stroke-width="2.3" stroke-linejoin="round"/>
        <path d="M25 33 C23 26 27 20 32 15 C36 21 40 26 39 33 Z" fill="${gold}" opacity="0.92"/>
        <polygon points="25,26 30,28 26,30" fill="${ink}"/>
        <polygon points="39,26 34,28 38,30" fill="${ink}"/>
      </svg>`;

    // 7. PERISH — Dark-haloed knight with crimson cross-straps
    case 'perish':
      return `<svg class="chibi-pawn-svg pawn-char--perish" width="${s}" height="${s}" viewBox="0 0 64 64" aria-hidden="true">
        <ellipse cx="32" cy="9" rx="13" ry="3.6" fill="none" stroke="${accent}" stroke-width="2.8"/>
        <rect x="19" y="36" width="26" height="20" rx="6" fill="${slate}" stroke="${ink}" stroke-width="2.5"/>
        <line x1="21" y1="38" x2="43" y2="54" stroke="${crimson}" stroke-width="3.2" stroke-linecap="round"/>
        <line x1="43" y1="38" x2="21" y2="54" stroke="${crimson}" stroke-width="3.2" stroke-linecap="round"/>
        <path d="M16 37 L22 37 L20 45 L14 42 Z" fill="${accent}" stroke="${ink}" stroke-width="1.8"/>
        <path d="M48 37 L42 37 L44 45 L50 42 Z" fill="${accent}" stroke="${ink}" stroke-width="1.8"/>
        <rect x="20" y="14" width="24" height="22" rx="8" fill="#181924" stroke="${silver}" stroke-width="2"/>
        <rect x="24" y="22" width="16" height="5" rx="2" fill="${ink}"/>
        <circle cx="28" cy="24.5" r="1.6" fill="${crimson}"/>
        <circle cx="36" cy="24.5" r="1.6" fill="${crimson}"/>
      </svg>`;

    // 8. CHERISH — Ivory-hooded figure with golden halo & calm expression
    case 'cherish':
      return `<svg class="chibi-pawn-svg pawn-char--cherish" width="${s}" height="${s}" viewBox="0 0 64 64" aria-hidden="true">
        <ellipse cx="32" cy="8" rx="11" ry="3" fill="none" stroke="${gold}" stroke-width="2.6"/>
        <path d="M18 34 L13 56 L51 56 L46 34 C44 17 39 12 32 12 C25 12 20 17 18 34 Z" fill="${cream}" stroke="${ink}" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M22 39 L42 39 L39 55 L25 55 Z" fill="${accent}" stroke="${ink}" stroke-width="1.8"/>
        <circle cx="32" cy="25" r="9.5" fill="${slate}" stroke="${ink}" stroke-width="2"/>
        <path d="M26 25 Q28 27 30 25" fill="none" stroke="${mint}" stroke-width="1.9" stroke-linecap="round"/>
        <path d="M34 25 Q36 27 38 25" fill="none" stroke="${mint}" stroke-width="1.9" stroke-linecap="round"/>
        <path d="M30 29 Q32 30.5 34 29" fill="none" stroke="${silver}" stroke-width="1.6" stroke-linecap="round"/>
      </svg>`;

    // 9. CAESAR — Tall horned masked figure with golden high collar
    case 'caesar':
      return `<svg class="chibi-pawn-svg pawn-char--caesar" width="${s}" height="${s}" viewBox="0 0 64 64" aria-hidden="true">
        <path d="M21 16 L16 3 L26 12 Z" fill="${gold}" stroke="${ink}" stroke-width="2.2"/>
        <path d="M43 16 L48 3 L38 12 Z" fill="${gold}" stroke="${ink}" stroke-width="2.2"/>
        <path d="M15 32 L13 56 L51 56 L49 32 L41 37 L23 37 Z" fill="${accent}" stroke="${ink}" stroke-width="2.4" stroke-linejoin="round"/>
        <path d="M16 31 L23 39 L41 39 L48 31 L43 26 L21 26 Z" fill="${gold}" stroke="${ink}" stroke-width="2"/>
        <ellipse cx="32" cy="23" rx="11.5" ry="11" fill="${cream}" stroke="${ink}" stroke-width="2.4"/>
        <line x1="32" y1="13" x2="32" y2="33" stroke="${silver}" stroke-width="1.4"/>
        <polygon points="24,22 29,21 28,24" fill="${ink}"/>
        <polygon points="40,22 35,21 36,24" fill="${ink}"/>
      </svg>`;

    // 10. CHARLIE — Loyal hound mascot wearing a cozy scarf
    case 'charlie':
      return `<svg class="chibi-pawn-svg pawn-char--charlie" width="${s}" height="${s}" viewBox="0 0 64 64" aria-hidden="true">
        <ellipse cx="18" cy="25" rx="5.5" ry="10" fill="${slate}" stroke="${ink}" stroke-width="2.3"/>
        <ellipse cx="46" cy="25" rx="5.5" ry="10" fill="${slate}" stroke="${ink}" stroke-width="2.3"/>
        <rect x="20" y="38" width="24" height="18" rx="7" fill="${cream}" stroke="${ink}" stroke-width="2.4"/>
        <rect x="18" y="34" width="28" height="8" rx="4" fill="${accent}" stroke="${ink}" stroke-width="2"/>
        <rect x="35" y="38" width="7" height="13" rx="3" fill="${accent}" stroke="${ink}" stroke-width="1.8"/>
        <circle cx="32" cy="24" r="12.5" fill="${cream}" stroke="${ink}" stroke-width="2.4"/>
        <circle cx="27" cy="22" r="2.2" fill="${ink}"/>
        <circle cx="37" cy="22" r="2.2" fill="${ink}"/>
        <ellipse cx="32" cy="27" rx="3.4" ry="2.2" fill="${ink}"/>
        <path d="M29 30 Q32 33 35 30" fill="none" stroke="${ink}" stroke-width="1.8" stroke-linecap="round"/>
      </svg>`;

    // 11. ROVER — Four-eyed shadow wolf with studded collar
    case 'rover':
      return `<svg class="chibi-pawn-svg pawn-char--rover" width="${s}" height="${s}" viewBox="0 0 64 64" aria-hidden="true">
        <path d="M19 21 L16 6 L28 15 Z" fill="${slate}" stroke="${ink}" stroke-width="2.4"/>
        <path d="M45 21 L48 6 L36 15 Z" fill="${slate}" stroke="${ink}" stroke-width="2.4"/>
        <rect x="19" y="37" width="26" height="19" rx="7" fill="#171822" stroke="${ink}" stroke-width="2.5"/>
        <rect x="18" y="34" width="28" height="6.5" rx="3" fill="${accent}" stroke="${ink}" stroke-width="2"/>
        <circle cx="24" cy="37.2" r="1.4" fill="${silver}"/>
        <circle cx="32" cy="37.2" r="1.4" fill="${silver}"/>
        <circle cx="40" cy="37.2" r="1.4" fill="${silver}"/>
        <ellipse cx="32" cy="24" rx="13.5" ry="11.5" fill="${slate}" stroke="${ink}" stroke-width="2.5"/>
        <circle cx="26" cy="20" r="1.8" fill="${violet}"/>
        <circle cx="38" cy="20" r="1.8" fill="${violet}"/>
        <circle cx="25" cy="25.5" r="2.3" fill="${mint}"/>
        <circle cx="39" cy="25.5" r="2.3" fill="${mint}"/>
        <path d="M28 31 L32 29 L36 31" fill="none" stroke="${silver}" stroke-width="1.8" stroke-linecap="round"/>
      </svg>`;

    // 12. PARRY — Horned white-masked warrior with forehead crest
    case 'parry':
    default:
      return `<svg class="chibi-pawn-svg pawn-char--parry" width="${s}" height="${s}" viewBox="0 0 64 64" aria-hidden="true">
        <path d="M19 19 C13 13 13 6 19 4 C19 9 21 13 24 15 Z" fill="${slate}" stroke="${ink}" stroke-width="2.3"/>
        <path d="M45 19 C51 13 51 6 45 4 C45 9 43 13 40 15 Z" fill="${slate}" stroke="${ink}" stroke-width="2.3"/>
        <path d="M16 36 L13 56 L51 56 L48 36 Z" fill="${slate}" stroke="${ink}" stroke-width="2.5"/>
        <path d="M20 36 L44 55 L34 55 L17 41 Z" fill="${accent}" stroke="${ink}" stroke-width="1.8"/>
        <path d="M21 17 Q32 11 43 17 L41 34 Q32 39 23 34 Z" fill="${cream}" stroke="${ink}" stroke-width="2.4" stroke-linejoin="round"/>
        <polygon points="32,14 35,20 32,23 29,20" fill="${accent}" stroke="${ink}" stroke-width="1.4"/>
        <rect x="24" y="24" width="6" height="3" rx="1" fill="${ink}"/>
        <rect x="34" y="24" width="6" height="3" rx="1" fill="${ink}"/>
      </svg>`;
  }
}
