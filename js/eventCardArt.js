/**
 * Bespoke Cel-Shaded Comic Illustrations for all 20 Event Cards
 * Cards 1..10: BULETIN VAR & FIFA ('chance')
 * Cards 11..20: RUANG GANTI & SPONSOR ('community')
 */

const CARD_META = {
  // 10 BULETIN VAR & FIFA
  1: { theme: 'gold', badge: 'UCL BONUS' },
  2: { theme: 'blue', badge: 'KICK-OFF' },
  3: { theme: 'blue', badge: 'BERNABEU' },
  4: { theme: 'blue', badge: 'ANFIELD' },
  5: { theme: 'red', badge: 'VAR FOUL!' },
  6: { theme: 'green', badge: 'APPEAL' },
  7: { theme: 'red', badge: 'PITCH AUDIT' },
  8: { theme: 'blue', badge: 'SPRINT +3' },
  9: { theme: 'red', badge: 'OFFSIDE -3' },
  10: { theme: 'gold', badge: 'PENALTY!' },
  // 10 RUANG GANTI & SPONSOR
  11: { theme: 'gold', badge: 'SPONSOR' },
  12: { theme: 'gold', badge: 'WONDERKID' },
  13: { theme: 'gold', badge: 'SOLD OUT' },
  14: { theme: 'red', badge: 'INJURY!' },
  15: { theme: 'red', badge: 'AGENT FEE' },
  16: { theme: 'gold', badge: 'NAMING' },
  17: { theme: 'green', badge: 'SHIELD' },
  18: { theme: 'red', badge: 'SQUAD PAY' },
  19: { theme: 'red', badge: 'LEVY' },
  20: { theme: 'gold', badge: 'SHOOTOUT' },
};

const THEME_PALETTES = {
  gold: { bgTop: '#FEF08A', bgBot: '#F59E0B', frame: '#FACC15', glow: '#FFFBEB' },
  red: { bgTop: '#FECDD3', bgBot: '#EF4444', frame: '#F43F5E', glow: '#FFF1F2' },
  blue: { bgTop: '#BAE6FD', bgBot: '#2563EB', frame: '#38BDF8', glow: '#F0F9FF' },
  green: { bgTop: '#BBF7D0', bgBot: '#16A34A', frame: '#22C55E', glow: '#F0FDF4' },
};

function renderSceneArt(cardId) {
  switch (Number(cardId)) {
    // 1: UEFA Champions Bonus — Starball trophy & flying gold notes
    case 1:
      return `
        <path d="M120 42h80v34c0 24-18 42-40 42s-40-18-40-42z" fill="#FACC15" stroke="#1E293B" stroke-width="4"/>
        <path d="M120 50h-18c0 18 9 28 18 30M200 50h18c0 18-9 28-18 30" fill="none" stroke="#CA8A04" stroke-width="6" stroke-linecap="round"/>
        <rect x="148" y="116" width="24" height="22" fill="#EAB308" stroke="#1E293B" stroke-width="3.5"/>
        <rect x="130" y="136" width="60" height="14" rx="5" fill="#78350F" stroke="#1E293B" stroke-width="3.5"/>
        <circle cx="160" cy="76" r="16" fill="#FFFFFF" stroke="#1E293B" stroke-width="3"/>
        <polygon points="160,64 164,73 173,73 166,79 169,88 160,82 151,88 154,79 147,73 156,73" fill="#1E293B"/>
        <rect x="52" y="54" width="38" height="22" rx="4" transform="rotate(-18 52 54)" fill="#4ADE80" stroke="#1E293B" stroke-width="3"/>
        <rect x="228" y="48" width="38" height="22" rx="4" transform="rotate(15 228 48)" fill="#4ADE80" stroke="#1E293B" stroke-width="3"/>
        <text x="64" y="70" transform="rotate(-18 64 70)" font-family="Fredoka,sans-serif" font-weight="700" font-size="13" fill="#052E16">€150M</text>
      `;

    // 2: Advance to Kick-Off — Corner flag, sprint track arrow & €200M coin
    case 2:
      return `
        <ellipse cx="160" cy="134" rx="115" ry="20" fill="#15803D" stroke="#1E293B" stroke-width="3.5"/>
        <path d="M58 134 Q155 76 248 118" fill="none" stroke="#FFFFFF" stroke-width="6" stroke-dasharray="10 6" stroke-linecap="round"/>
        <line x1="88" y1="34" x2="88" y2="128" stroke="#1E293B" stroke-width="5" stroke-linecap="round"/>
        <polygon points="90,36 142,50 90,68" fill="#FACC15" stroke="#1E293B" stroke-width="3.5" stroke-linejoin="round"/>
        <circle cx="222" cy="78" r="30" fill="#FACC15" stroke="#1E293B" stroke-width="4"/>
        <text x="222" y="86" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="17" fill="#78350F">+200</text>
      `;

    // 3: Bernabeu Showcase Fixture — Royal white stadium bowl + crown
    case 3:
      return `
        <path d="M46 120 Q160 54 274 120 L260 148 Q160 132 60 148 Z" fill="#FFFFFF" stroke="#1E293B" stroke-width="4" stroke-linejoin="round"/>
        <ellipse cx="160" cy="110" rx="82" ry="22" fill="#22C55E" stroke="#1E293B" stroke-width="3.5"/>
        <path d="M126 68 L118 36 L142 52 L160 28 L178 52 L202 36 L194 68 Z" fill="#FACC15" stroke="#1E293B" stroke-width="3.5" stroke-linejoin="round"/>
        <circle cx="160" cy="24" r="5" fill="#38BDF8" stroke="#1E293B" stroke-width="2.5"/>
      `;

    // 4: Anfield Cup Clash — Crimson stand arches & floodlight towers
    case 4:
      return `
        <rect x="64" y="42" width="12" height="94" fill="#CBD5E1" stroke="#1E293B" stroke-width="3"/>
        <rect x="244" y="42" width="12" height="94" fill="#CBD5E1" stroke="#1E293B" stroke-width="3"/>
        <rect x="52" y="30" width="36" height="16" rx="4" fill="#FEF08A" stroke="#1E293B" stroke-width="3"/>
        <rect x="232" y="30" width="36" height="16" rx="4" fill="#FEF08A" stroke="#1E293B" stroke-width="3"/>
        <path d="M78 138 L92 78 L228 78 L242 138 Z" fill="#DC2626" stroke="#1E293B" stroke-width="4" stroke-linejoin="round"/>
        <circle cx="160" cy="108" r="20" fill="#FFFFFF" stroke="#1E293B" stroke-width="3.5"/>
        <text x="160" y="114" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="14" fill="#B91C1C">CUP</text>
      `;

    // 5: VAR Retroactive Red Card! — VAR monitor with red X + Red Card & whistle
    case 5:
      return `
        <rect x="56" y="38" width="128" height="86" rx="10" fill="#0F172A" stroke="#1E293B" stroke-width="4"/>
        <rect x="66" y="48" width="108" height="66" rx="5" fill="#1E293B"/>
        <path d="M98 64 L142 98 M142 64 L98 98" stroke="#EF4444" stroke-width="9" stroke-linecap="round"/>
        <rect x="106" y="124" width="28" height="16" fill="#64748B" stroke="#1E293B" stroke-width="3"/>
        <rect x="196" y="36" width="54" height="78" rx="7" transform="rotate(11 223 75)" fill="#EF4444" stroke="#1E293B" stroke-width="4"/>
        <circle cx="232" cy="128" r="14" fill="#E2E8F0" stroke="#1E293B" stroke-width="3.5"/>
        <rect x="205" y="122" width="24" height="10" rx="4" fill="#E2E8F0" stroke="#1E293B" stroke-width="3"/>
      `;

    // 6: FIFA Arbitration Appeal (Chance) — Emerald shield & judge gavel
    case 6:
      return `
        <path d="M160 28 L216 46 V86 C216 118 190 138 160 148 C130 138 104 118 104 86 V46 Z" fill="#22C55E" stroke="#1E293B" stroke-width="4" stroke-linejoin="round"/>
        <path d="M138 88 L154 104 L188 68" fill="none" stroke="#FFFFFF" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
        <rect x="210" y="96" width="52" height="22" rx="6" transform="rotate(-24 236 107)" fill="#FACC15" stroke="#1E293B" stroke-width="3.5"/>
        <line x1="234" y1="112" x2="256" y2="146" stroke="#78350F" stroke-width="7" stroke-linecap="round"/>
      `;

    // 7: Pitch Maintenance Audit — Torn pitch turf, roller & repair wrench
    case 7:
      return `
        <rect x="52" y="96" width="216" height="44" rx="10" fill="#16A34A" stroke="#1E293B" stroke-width="4"/>
        <path d="M74 96 L94 126 L124 102 L148 130 L176 98" fill="none" stroke="#78350F" stroke-width="7" stroke-linecap="round"/>
        <rect x="194" y="42" width="44" height="54" rx="8" fill="#FEF9C3" stroke="#1E293B" stroke-width="3.5"/>
        <text x="216" y="74" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="16" fill="#DC2626">-€25</text>
        <path d="M84 44 L126 86" stroke="#CBD5E1" stroke-width="11" stroke-linecap="round"/>
        <circle cx="80" cy="40" r="14" fill="#94A3B8" stroke="#1E293B" stroke-width="3.5"/>
      `;

    // 8: Counter-Attack Surge — Flaming sprint boot + +3 speed streaks
    case 8:
      return `
        <path d="M44 64 H116 M34 86 H104 M52 108 H122" stroke="#FACC15" stroke-width="7" stroke-linecap="round"/>
        <path d="M118 68 L168 58 L194 94 L244 102 C258 106 260 124 242 126 H120 Z" fill="#F97316" stroke="#1E293B" stroke-width="4" stroke-linejoin="round"/>
        <path d="M132 126 L132 136 M168 126 L168 136 M208 126 L208 136" stroke="#1E293B" stroke-width="6" stroke-linecap="round"/>
        <circle cx="242" cy="48" r="22" fill="#38BDF8" stroke="#1E293B" stroke-width="3.5"/>
        <text x="242" y="55" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="18" fill="#FFFFFF">+3</text>
      `;

    // 9: Offside Trap Backfire — Linesman checkered flag + -3 back arrow
    case 9:
      return `
        <line x1="94" y1="36" x2="94" y2="140" stroke="#1E293B" stroke-width="5" stroke-linecap="round"/>
        <rect x="96" y="38" width="68" height="44" fill="#FACC15" stroke="#1E293B" stroke-width="3.5"/>
        <rect x="96" y="38" width="34" height="22" fill="#EF4444"/>
        <rect x="130" y="60" width="34" height="22" fill="#EF4444"/>
        <path d="M258 96 H196 L216 74 M196 96 L216 118" fill="none" stroke="#1E293B" stroke-width="9" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="242" cy="48" r="20" fill="#EF4444" stroke="#1E293B" stroke-width="3.5"/>
        <text x="242" y="54" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="16" fill="#FFFFFF">-3</text>
      `;

    // 10: Champions Penalty Shootout! — Goal frame, crosshair & ball
    case 10:
      return `
        <path d="M68 134 V40 H252 V134" fill="none" stroke="#FFFFFF" stroke-width="7" stroke-linejoin="round"/>
        <rect x="74" y="45" width="172" height="88" fill="rgba(15,23,42,0.22)" stroke="#1E293B" stroke-width="2" stroke-dasharray="8 8"/>
        <circle cx="216" cy="68" r="18" fill="none" stroke="#EF4444" stroke-width="4"/>
        <line x1="194" y1="68" x2="238" y2="68" stroke="#EF4444" stroke-width="3"/>
        <line x1="216" y1="46" x2="216" y2="90" stroke="#EF4444" stroke-width="3"/>
        <circle cx="152" cy="122" r="21" fill="#FFFFFF" stroke="#1E293B" stroke-width="4"/>
        <polygon points="152,110 162,118 158,130 146,130 142,118" fill="#1E293B"/>
      `;

    // 11: Global Shirt Sponsor Deal — Golden jersey & floating coins
    case 11:
      return `
        <path d="M116 36 L142 30 C152 40 168 40 178 30 L204 36 L232 62 L212 82 L196 68 V138 H124 V68 L108 82 L88 62 Z" fill="#2563EB" stroke="#1E293B" stroke-width="4" stroke-linejoin="round"/>
        <polygon points="160,64 166,78 181,78 169,87 173,102 160,93 147,102 151,87 139,78 154,78" fill="#FACC15" stroke="#1E293B" stroke-width="2.5"/>
        <circle cx="68" cy="108" r="22" fill="#FACC15" stroke="#1E293B" stroke-width="3.5"/>
        <circle cx="252" cy="106" r="22" fill="#FACC15" stroke="#1E293B" stroke-width="3.5"/>
        <text x="68" y="114" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="16" fill="#78350F">€</text>
        <text x="252" y="112" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="16" fill="#78350F">€</text>
      `;

    // 12: Academy Wonderkid Sold — Rising star badge & transfer briefcase
    case 12:
      return `
        <circle cx="116" cy="70" r="26" fill="#FDBA74" stroke="#1E293B" stroke-width="4"/>
        <path d="M78 134 C78 104 154 104 154 134 Z" fill="#22C55E" stroke="#1E293B" stroke-width="4"/>
        <polygon points="116,24 122,38 136,38 125,46 129,60 116,52 103,60 107,46 96,38 110,38" fill="#FACC15" stroke="#1E293B" stroke-width="2.5"/>
        <rect x="182" y="68" width="84" height="58" rx="10" fill="#78350F" stroke="#1E293B" stroke-width="4"/>
        <path d="M206 68 V54 H242 V68" fill="none" stroke="#1E293B" stroke-width="5"/>
        <text x="224" y="104" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="16" fill="#FEF08A">+€100</text>
      `;

    // 13: Sold-Out Derby Gate Receipts — Golden match tickets & stadium crowd
    case 13:
      return `
        <rect x="58" y="48" width="130" height="62" rx="10" transform="rotate(-10 123 79)" fill="#FACC15" stroke="#1E293B" stroke-width="4"/>
        <rect x="128" y="64" width="130" height="62" rx="10" transform="rotate(8 193 95)" fill="#FEF08A" stroke="#1E293B" stroke-width="4"/>
        <text x="194" y="100" transform="rotate(8 194 100)" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="18" fill="#1E293B">DERBY VIP</text>
      `;

    // 14: Emergency Physio & Rehab — Medkit & bandaged leg
    case 14:
      return `
        <rect x="64" y="54" width="96" height="74" rx="12" fill="#FFFFFF" stroke="#1E293B" stroke-width="4"/>
        <path d="M92 54 V40 H132 V54" fill="none" stroke="#1E293B" stroke-width="5"/>
        <path d="M112 72 V110 M93 91 H131" stroke="#EF4444" stroke-width="11" stroke-linecap="round"/>
        <rect x="188" y="42" width="52" height="92" rx="18" fill="#FDBA74" stroke="#1E293B" stroke-width="4"/>
        <rect x="186" y="72" width="56" height="28" fill="#FFFFFF" stroke="#1E293B" stroke-width="3"/>
        <line x1="192" y1="86" x2="236" y2="86" stroke="#CBD5E1" stroke-width="3" stroke-dasharray="6 4"/>
      `;

    // 15: Agent Commission Dispute — Red fee invoice & megaphone
    case 15:
      return `
        <rect x="66" y="34" width="102" height="108" rx="8" fill="#FFFBEB" stroke="#1E293B" stroke-width="4"/>
        <line x1="84" y1="58" x2="150" y2="58" stroke="#1E293B" stroke-width="5" stroke-linecap="round"/>
        <line x1="84" y1="78" x2="142" y2="78" stroke="#1E293B" stroke-width="5" stroke-linecap="round"/>
        <text x="118" y="118" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="20" fill="#DC2626">-€100M</text>
        <polygon points="184,84 252,50 252,126 184,96" fill="#EF4444" stroke="#1E293B" stroke-width="4" stroke-linejoin="round"/>
        <rect x="194" y="96" width="14" height="32" rx="4" fill="#1E293B"/>
      `;

    // 16: Stadium Naming Rights — Neon skyline dome & spotlight ribbon
    case 16:
      return `
        <path d="M44 128 C66 56 254 56 276 128 Z" fill="#0EA5E9" stroke="#1E293B" stroke-width="4"/>
        <rect x="88" y="32" width="144" height="34" rx="10" fill="#FEF08A" stroke="#1E293B" stroke-width="4"/>
        <text x="160" y="55" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="16" fill="#0F172A">MEGA ARENA</text>
        <rect x="96" y="102" width="128" height="24" rx="6" fill="#22C55E" stroke="#1E293B" stroke-width="3"/>
      `;

    // 17: FIFA Arbitration Appeal (Community) — Keeper glove & shield stamp
    case 17:
      return `
        <path d="M160 28 L216 46 V86 C216 118 190 138 160 148 C130 138 104 118 104 86 V46 Z" fill="#10B981" stroke="#1E293B" stroke-width="4"/>
        <circle cx="160" cy="84" r="24" fill="#FEF08A" stroke="#1E293B" stroke-width="3.5"/>
        <path d="M148 84 L157 93 L175 74" fill="none" stroke="#15803D" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>
      `;

    // 18: Squad Bonus Payout — Envelopes & coins paying teammates
    case 18:
      return `
        <rect x="52" y="52" width="96" height="64" rx="8" fill="#FEF9C3" stroke="#1E293B" stroke-width="4"/>
        <polyline points="54,54 100,88 146,54" fill="none" stroke="#1E293B" stroke-width="4"/>
        <rect x="172" y="64" width="96" height="64" rx="8" fill="#FEF9C3" stroke="#1E293B" stroke-width="4"/>
        <polyline points="174,66 220,100 266,66" fill="none" stroke="#1E293B" stroke-width="4"/>
        <circle cx="160" cy="46" r="20" fill="#EF4444" stroke="#1E293B" stroke-width="3.5"/>
        <text x="160" y="52" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="14" fill="#FFFFFF">-€25</text>
      `;

    // 19: Club Infrastructure Levy — Tram train & construction crane
    case 19:
      return `
        <line x1="76" y1="32" x2="76" y2="136" stroke="#FACC15" stroke-width="8" stroke-linecap="round"/>
        <line x1="76" y1="42" x2="178" y2="42" stroke="#FACC15" stroke-width="8" stroke-linecap="round"/>
        <rect x="122" y="76" width="136" height="48" rx="12" fill="#38BDF8" stroke="#1E293B" stroke-width="4"/>
        <rect x="136" y="88" width="30" height="20" rx="4" fill="#E0F2FE" stroke="#1E293B" stroke-width="2.5"/>
        <rect x="176" y="88" width="30" height="20" rx="4" fill="#E0F2FE" stroke="#1E293B" stroke-width="2.5"/>
        <rect x="216" y="88" width="28" height="20" rx="4" fill="#E0F2FE" stroke="#1E293B" stroke-width="2.5"/>
      `;

    // 20: Pre-Season Cup Shootout — Summer bunting flags & football burst
    case 20:
    default:
      return `
        <polygon points="56,34 86,34 71,62" fill="#F43F5E" stroke="#1E293B" stroke-width="3"/>
        <polygon points="100,34 130,34 115,62" fill="#38BDF8" stroke="#1E293B" stroke-width="3"/>
        <polygon points="190,34 220,34 205,62" fill="#22C55E" stroke="#1E293B" stroke-width="3"/>
        <polygon points="234,34 264,34 249,62" fill="#FACC15" stroke="#1E293B" stroke-width="3"/>
        <circle cx="160" cy="98" r="32" fill="#FFFFFF" stroke="#1E293B" stroke-width="4"/>
        <polygon points="160,78 175,90 169,108 151,108 145,90" fill="#1E293B"/>
      `;
  }
}

export function getEventCardMeta(card) {
  const id = Number(card?.id || 0);
  if (CARD_META[id]) return CARD_META[id];
  if (card?.action_type === 'go_to_jail' || card?.action_type === 'pay' || card?.action_type === 'pay_per_upgrade') {
    return { theme: 'red', badge: 'PENALTY' };
  }
  if (card?.action_type === 'get_out_of_jail') {
    return { theme: 'green', badge: 'APPEAL' };
  }
  if (card?.action_type === 'move_to' || card?.action_type === 'move_rel') {
    return { theme: 'blue', badge: 'MOVE' };
  }
  return { theme: 'gold', badge: 'BONUS' };
}

export function renderEventCardArtSvg(card) {
  const meta = getEventCardMeta(card);
  const pal = THEME_PALETTES[meta.theme] || THEME_PALETTES.gold;
  const uid = `ec_${card?.id || 0}`;

  return `
    <svg class="event-art-svg" viewBox="0 0 320 168" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${meta.badge}">
      <defs>
        <linearGradient id="${uid}_bg" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="${pal.bgTop}"/>
          <stop offset="100%" stop-color="${pal.bgBot}"/>
        </linearGradient>
      </defs>
      <rect width="320" height="168" fill="url(#${uid}_bg)"/>
      <circle cx="160" cy="84" r="68" fill="${pal.glow}" opacity="0.32"/>
      <g stroke-linecap="round">${renderSceneArt(card?.id)}</g>
    </svg>
  `;
}
