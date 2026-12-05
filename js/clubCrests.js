/**
 * Football Tycoon Monopoly — Custom Website Brand Logo & Stylized SVG Club Crests
 * Copyright-safe stylized geometric crests for all 22 football clubs, 4 iconic stadiums,
 * and 2 commercial assets using authentic club color palettes.
 */

/**
 * Custom inline SVG Brand Logo (stadium shield + classic football + gold crown + Oswald type)
 */
export function renderBrandLogoSvg({ compact = false } = {}) {
  if (compact) {
    return `
      <svg class="brand-logo-svg brand-logo-svg--compact" viewBox="0 0 250 56" width="210" height="46" role="img" aria-label="Football Tycoon Monopoly">
        <defs>
          <linearGradient id="logoShieldGradC" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#06B6D4"/>
            <stop offset="100%" stop-color="#0F172A"/>
          </linearGradient>
          <linearGradient id="logoGoldC" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#FEF08A"/>
            <stop offset="50%" stop-color="#FACC15"/>
            <stop offset="100%" stop-color="#B45309"/>
          </linearGradient>
        </defs>
        <path d="M26 6 L46 12 L46 29 C46 40 36 47 26 51 C16 47 6 40 6 29 L6 12 Z" fill="url(#logoShieldGradC)" stroke="url(#logoGoldC)" stroke-width="2.2"/>
        <path d="M16 14 L19 8 L23 12 L26 6 L29 12 L33 8 L36 14 Z" fill="url(#logoGoldC)"/>
        <circle cx="26" cy="31" r="10.5" fill="#F8FAFC" stroke="#090E1A" stroke-width="1.5"/>
        <polygon points="26,25 31,29 29,35 23,35 21,29" fill="#090E1A"/>
        <text x="58" y="27" font-family="'Barlow Condensed', 'Oswald', sans-serif" font-weight="800" font-size="19" letter-spacing="1.2" fill="#F8FAFC">FOOTBALL TYCOON</text>
        <text x="58" y="44" font-family="'Barlow Condensed', 'Oswald', sans-serif" font-weight="700" font-size="12" letter-spacing="3.2" fill="#FACC15">MONOPOLY</text>
      </svg>
    `;
  }

  return `
    <svg class="brand-logo-svg" viewBox="0 0 360 76" width="320" height="68" role="img" aria-label="Football Tycoon Monopoly">
      <defs>
        <linearGradient id="logoShieldGrad" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#06B6D4"/>
          <stop offset="55%" stop-color="#0E7490"/>
          <stop offset="100%" stop-color="#090E1A"/>
        </linearGradient>
        <linearGradient id="logoGold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#FEF08A"/>
          <stop offset="50%" stop-color="#FACC15"/>
          <stop offset="100%" stop-color="#B45309"/>
        </linearGradient>
      </defs>
      <!-- Stadium Shield -->
      <path d="M36 9 L64 17 L64 40 C64 55 50 64 36 69 C22 64 8 55 8 40 L8 17 Z" fill="url(#logoShieldGrad)" stroke="url(#logoGold)" stroke-width="2.6"/>
      <path d="M13 21 L59 21" stroke="rgba(255,255,255,0.28)" stroke-width="1.2"/>
      <!-- Gold Crown -->
      <path d="M22 18 L26 9 L31.5 14.5 L36 7 L40.5 14.5 L46 9 L50 18 Z" fill="url(#logoGold)" stroke="#451a03" stroke-width="1"/>
      <!-- Classic Football -->
      <circle cx="36" cy="43" r="14.5" fill="#f8fafc" stroke="#0f172a" stroke-width="1.8"/>
      <polygon points="36,35 43,40 40.5,48.5 31.5,48.5 29,40" fill="#0f172a"/>
      <line x1="36" y1="35" x2="36" y2="28.5" stroke="#0f172a" stroke-width="1.4"/>
      <line x1="43" y1="40" x2="49.5" y2="38" stroke="#0f172a" stroke-width="1.4"/>
      <line x1="29" y1="40" x2="22.5" y2="38" stroke="#0f172a" stroke-width="1.4"/>
      <line x1="40.5" y1="48.5" x2="44.5" y2="54" stroke="#0f172a" stroke-width="1.4"/>
      <line x1="31.5" y1="48.5" x2="27.5" y2="54" stroke="#0f172a" stroke-width="1.4"/>
      <!-- Bold Broadcast Typography -->
      <text x="78" y="37" font-family="'Barlow Condensed', 'Oswald', sans-serif" font-weight="800" font-size="28" letter-spacing="1.4" fill="#F8FAFC">FOOTBALL TYCOON</text>
      <rect x="78" y="45" width="212" height="2" fill="url(#logoGold)" opacity="0.8"/>
      <text x="78" y="65" font-family="'Barlow Condensed', 'Oswald', sans-serif" font-weight="700" font-size="16" letter-spacing="4.8" fill="#FACC15">MONOPOLY</text>
    </svg>
  `;
}

export const CLUB_CREST_CONFIG = {
  // 22 Clubs
  1:  { code: 'PSJ', shape: 'shield', pattern: 'sash',          c1: '#dc2626', c2: '#f97316', c3: '#ffffff', text: '#ffffff' }, // Persija Jakarta
  3:  { code: 'PSB', shape: 'shield', pattern: 'stripes',       c1: '#1d4ed8', c2: '#f8fafc', c3: '#0f172a', text: '#0f172a' }, // Persib Bandung
  6:  { code: 'SCP', shape: 'shield', pattern: 'hoops',         c1: '#16a34a', c2: '#ffffff', c3: '#f59e0b', text: '#052e16' }, // Sporting CP
  8:  { code: 'SLB', shape: 'shield', pattern: 'halves',        c1: '#dc2626', c2: '#ffffff', c3: '#f59e0b', text: '#0f172a' }, // SL Benfica
  9:  { code: 'AJX', shape: 'circle', pattern: 'center_stripe', c1: '#ffffff', c2: '#dc2626', c3: '#0f172a', text: '#ffffff' }, // AFC Ajax
  11: { code: 'ASR', shape: 'shield', pattern: 'halves_horiz',  c1: '#881337', c2: '#f59e0b', c3: '#ffffff', text: '#ffffff' }, // AS Roma
  13: { code: 'ACM', shape: 'circle', pattern: 'stripes',       c1: '#dc2626', c2: '#111827', c3: '#ffffff', text: '#ffffff' }, // AC Milan
  14: { code: 'INT', shape: 'circle', pattern: 'stripes',       c1: '#1d4ed8', c2: '#0f172a', c3: '#fbbf24', text: '#ffffff' }, // Inter Milan
  16: { code: 'B04', shape: 'circle', pattern: 'sash',          c1: '#111827', c2: '#dc2626', c3: '#f8fafc', text: '#ffffff' }, // Bayer Leverkusen
  18: { code: 'BVB', shape: 'circle', pattern: 'split_diag',    c1: '#facc15', c2: '#111827', c3: '#111827', text: '#facc15' }, // Borussia Dortmund
  19: { code: 'FCB', shape: 'circle', pattern: 'chevron',       c1: '#dc2626', c2: '#1d4ed8', c3: '#ffffff', text: '#ffffff' }, // Bayern Munich
  21: { code: 'OM',  shape: 'shield', pattern: 'center_stripe', c1: '#f8fafc', c2: '#38bdf8', c3: '#0284c7', text: '#0f172a' }, // Olympique Marseille
  23: { code: 'ASM', shape: 'shield', pattern: 'split_diag',    c1: '#dc2626', c2: '#ffffff', c3: '#f59e0b', text: '#0f172a' }, // AS Monaco
  24: { code: 'PSG', shape: 'circle', pattern: 'center_stripe', c1: '#1e3a8a', c2: '#dc2626', c3: '#ffffff', text: '#ffffff' }, // PSG
  26: { code: 'CHE', shape: 'circle', pattern: 'solid_ring',    c1: '#1d4ed8', c2: '#f59e0b', c3: '#ffffff', text: '#ffffff' }, // Chelsea FC
  27: { code: 'ARS', shape: 'shield', pattern: 'sleeves',       c1: '#dc2626', c2: '#ffffff', c3: '#f59e0b', text: '#ffffff' }, // Arsenal FC
  29: { code: 'LFC', shape: 'shield', pattern: 'solid_ring',    c1: '#b91c1c', c2: '#14b8a6', c3: '#f59e0b', text: '#ffffff' }, // Liverpool FC
  31: { code: 'MCI', shape: 'circle', pattern: 'sash',          c1: '#38bdf8', c2: '#1e3a8a', c3: '#ffffff', text: '#ffffff' }, // Manchester City
  32: { code: 'ATM', shape: 'shield', pattern: 'stripes_corner',c1: '#dc2626', c2: '#ffffff', c3: '#1e3a8a', text: '#ffffff' }, // Atletico Madrid
  34: { code: 'FCB', shape: 'shield', pattern: 'stripes',       c1: '#1d4ed8', c2: '#991b1b', c3: '#f59e0b', text: '#fef08a' }, // FC Barcelona
  37: { code: 'JUV', shape: 'shield', pattern: 'stripes',       c1: '#111827', c2: '#f8fafc', c3: '#f59e0b', text: '#111827' }, // Juventus FC
  39: { code: 'RMA', shape: 'circle', pattern: 'sash_crown',    c1: '#f8fafc', c2: '#7c3aed', c3: '#f59e0b', text: '#0f172a' }, // Real Madrid CF

  // 4 Iconic Stadiums (transport hubs)
  5:  { code: 'WEM', shape: 'stadium', pattern: 'stadium', c1: '#1e293b', c2: '#dc2626', c3: '#e2e8f0', text: '#ffffff' }, // Wembley Stadium
  15: { code: 'GBK', shape: 'stadium', pattern: 'stadium', c1: '#7f1d1d', c2: '#f59e0b', c3: '#ffffff', text: '#ffffff' }, // Gelora Bung Karno
  25: { code: 'MAR', shape: 'stadium', pattern: 'stadium', c1: '#065f46', c2: '#facc15', c3: '#38bdf8', text: '#ffffff' }, // Maracana Stadium
  35: { code: 'AZT', shape: 'stadium', pattern: 'stadium', c1: '#0f766e', c2: '#ea580c', c3: '#f8fafc', text: '#ffffff' }, // Estadio Azteca

  // 2 Commercial Utilities
  12: { code: 'TV',  shape: 'utility', pattern: 'tv',  c1: '#0891b2', c2: '#22d3ee', c3: '#ecfeff', text: '#ffffff' },
  28: { code: 'KIT', shape: 'utility', pattern: 'kit', c1: '#0284c7', c2: '#38bdf8', c3: '#f8fafc', text: '#ffffff' },
};

function buildPatternSvg(cfg, clipId) {
  switch (cfg.pattern) {
    case 'stripes':
      return `
        <g clip-path="url(#${clipId})">
          <rect x="0" y="0" width="40" height="40" fill="${cfg.c1}"/>
          <rect x="6" y="0" width="7" height="40" fill="${cfg.c2}"/>
          <rect x="19" y="0" width="7" height="40" fill="${cfg.c2}"/>
          <rect x="31" y="0" width="7" height="40" fill="${cfg.c2}"/>
        </g>
      `;
    case 'stripes_corner':
      return `
        <g clip-path="url(#${clipId})">
          <rect x="0" y="0" width="40" height="40" fill="${cfg.c2}"/>
          <rect x="6" y="0" width="6" height="40" fill="${cfg.c1}"/>
          <rect x="17" y="0" width="6" height="40" fill="${cfg.c1}"/>
          <rect x="28" y="0" width="6" height="40" fill="${cfg.c1}"/>
          <polygon points="0,0 22,0 0,22" fill="${cfg.c3}"/>
        </g>
      `;
    case 'center_stripe':
      return `
        <g clip-path="url(#${clipId})">
          <rect x="0" y="0" width="40" height="40" fill="${cfg.c1}"/>
          <rect x="14" y="0" width="12" height="40" fill="${cfg.c2}"/>
        </g>
      `;
    case 'sash':
      return `
        <g clip-path="url(#${clipId})">
          <rect x="0" y="0" width="40" height="40" fill="${cfg.c1}"/>
          <polygon points="-4,30 30,-4 44,10 10,44" fill="${cfg.c2}"/>
        </g>
      `;
    case 'sash_crown':
      return `
        <g clip-path="url(#${clipId})">
          <rect x="0" y="0" width="40" height="40" fill="${cfg.c1}"/>
          <polygon points="-4,30 30,-4 44,10 10,44" fill="${cfg.c2}" opacity="0.88"/>
        </g>
      `;
    case 'hoops':
      return `
        <g clip-path="url(#${clipId})">
          <rect x="0" y="0" width="40" height="40" fill="${cfg.c2}"/>
          <rect x="0" y="6" width="40" height="6" fill="${cfg.c1}"/>
          <rect x="0" y="18" width="40" height="6" fill="${cfg.c1}"/>
          <rect x="0" y="30" width="40" height="6" fill="${cfg.c1}"/>
        </g>
      `;
    case 'halves':
      return `
        <g clip-path="url(#${clipId})">
          <rect x="0" y="0" width="20" height="40" fill="${cfg.c1}"/>
          <rect x="20" y="0" width="20" height="40" fill="${cfg.c2}"/>
        </g>
      `;
    case 'halves_horiz':
      return `
        <g clip-path="url(#${clipId})">
          <rect x="0" y="0" width="40" height="20" fill="${cfg.c2}"/>
          <rect x="0" y="20" width="40" height="20" fill="${cfg.c1}"/>
        </g>
      `;
    case 'split_diag':
      return `
        <g clip-path="url(#${clipId})">
          <rect x="0" y="0" width="40" height="40" fill="${cfg.c1}"/>
          <polygon points="0,40 40,0 40,40" fill="${cfg.c2}"/>
        </g>
      `;
    case 'chevron':
      return `
        <g clip-path="url(#${clipId})">
          <rect x="0" y="0" width="40" height="40" fill="${cfg.c1}"/>
          <polygon points="4,12 20,26 36,12 36,20 20,34 4,20" fill="${cfg.c2}"/>
        </g>
      `;
    case 'sleeves':
      return `
        <g clip-path="url(#${clipId})">
          <rect x="0" y="0" width="40" height="40" fill="${cfg.c1}"/>
          <rect x="0" y="0" width="7" height="40" fill="${cfg.c2}"/>
          <rect x="33" y="0" width="7" height="40" fill="${cfg.c2}"/>
        </g>
      `;
    default:
      return `
        <g clip-path="url(#${clipId})">
          <rect x="0" y="0" width="40" height="40" fill="${cfg.c1}"/>
          <circle cx="20" cy="20" r="14" fill="none" stroke="${cfg.c2}" stroke-width="2.2" opacity="0.85"/>
        </g>
      `;
  }
}

export function renderClubCrestSvg(position, size = 28) {
  const cfg = CLUB_CREST_CONFIG[Number(position)];
  if (!cfg) return '';

  const s = Number(size);
  const uid = `crest_${position}_${Math.round(s)}`;

  if (cfg.shape === 'stadium') {
    return `
      <svg class="club-crest-svg" width="${s}" height="${s}" viewBox="0 0 40 40" aria-hidden="true">
        <rect x="2" y="4" width="36" height="32" rx="8" fill="${cfg.c1}" stroke="${cfg.c2}" stroke-width="2"/>
        <!-- Stadium arch & pitch bowl -->
        <path d="M7 22 Q20 10 33 22" fill="none" stroke="${cfg.c3}" stroke-width="2.2"/>
        <ellipse cx="20" cy="26" rx="12" ry="5" fill="#15803d" stroke="#86efac" stroke-width="1"/>
        <rect x="9" y="29" width="22" height="9" rx="3" fill="rgba(7,13,22,0.9)" stroke="${cfg.c2}" stroke-width="1"/>
        <text x="20" y="36" text-anchor="middle" font-family="'Oswald', sans-serif" font-weight="700" font-size="8.2" fill="${cfg.text}">${cfg.code}</text>
      </svg>
    `;
  }

  if (cfg.shape === 'utility') {
    const icon = cfg.pattern === 'tv'
      ? '<rect x="8" y="11" width="24" height="16" rx="3" fill="none" stroke="#fff" stroke-width="2"/><polygon points="17,15 17,23 25,19" fill="#fff"/>'
      : '<path d="M12 10 L17 8 L20 11 L23 8 L28 10 L32 16 L28 19 L26 16 L26 30 L14 30 L14 16 L12 19 L8 16 Z" fill="#fff" opacity="0.92"/>';
    return `
      <svg class="club-crest-svg" width="${s}" height="${s}" viewBox="0 0 40 40" aria-hidden="true">
        <circle cx="20" cy="20" r="17" fill="${cfg.c1}" stroke="${cfg.c2}" stroke-width="2"/>
        ${icon}
      </svg>
    `;
  }

  const isCircle = cfg.shape === 'circle';
  const clipShape = isCircle
    ? '<circle cx="20" cy="20" r="16"/>'
    : '<path d="M20 4 L35 9 L35 22 C35 30 28 35 20 38 C12 35 5 30 5 22 L5 9 Z"/>';

  const outerStroke = isCircle
    ? `<circle cx="20" cy="20" r="16" fill="none" stroke="${cfg.c3}" stroke-width="2.2"/>`
    : `<path d="M20 4 L35 9 L35 22 C35 30 28 35 20 38 C12 35 5 30 5 22 L5 9 Z" fill="none" stroke="${cfg.c3}" stroke-width="2.2"/>`;

  const crown = cfg.pattern === 'sash_crown'
    ? '<path d="M13 8 L15.5 3.5 L20 6.5 L24.5 3.5 L27 8 Z" fill="#f59e0b" stroke="#78350f" stroke-width="0.7"/>'
    : '';

  return `
    <svg class="club-crest-svg" width="${s}" height="${s}" viewBox="0 0 40 40" aria-hidden="true">
      <defs>
        <clipPath id="${uid}">${clipShape}</clipPath>
      </defs>
      ${buildPatternSvg(cfg, uid)}
      ${outerStroke}
      ${crown}
      <rect x="7.5" y="14.5" width="25" height="11" rx="3" fill="rgba(7,13,22,0.86)" stroke="${cfg.c3}" stroke-width="0.9"/>
      <text x="20" y="22.8" text-anchor="middle" font-family="'Oswald', sans-serif" font-weight="700" font-size="8.6" letter-spacing="0.4" fill="#f8fafc">${cfg.code}</text>
    </svg>
  `;
}
