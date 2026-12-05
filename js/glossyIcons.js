/**
 * Inline 3D-Styled Glossy Casual Mobile SVG Icons
 * Zero external fetch latency on Vercel; matches assets/icons/*.svg drop-ins.
 */

export function renderGlossyIconSvg(name, size = 18) {
  const s = Number(size) || 18;
  switch (name) {
    case 'coin':
      return `<svg class="glossy-icon glossy-icon--coin" width="${s}" height="${s}" viewBox="0 0 48 48" aria-hidden="true">
        <defs>
          <radialGradient id="giCoin" cx="34%" cy="28%" r="72%">
            <stop offset="0%" stop-color="#FEF08A"/>
            <stop offset="56%" stop-color="#FACC15"/>
            <stop offset="100%" stop-color="#CA8A04"/>
          </radialGradient>
        </defs>
        <circle cx="24" cy="26" r="20" fill="#92400E"/>
        <circle cx="24" cy="23" r="20" fill="url(#giCoin)" stroke="#FEF9C3" stroke-width="2.5"/>
        <circle cx="24" cy="23" r="13.5" fill="none" stroke="#B45309" stroke-width="2.2"/>
        <ellipse cx="18" cy="14" rx="6.5" ry="3" transform="rotate(-24 18 14)" fill="#FFFFFF" opacity="0.68"/>
        <text x="24" y="29" text-anchor="middle" font-family="Fredoka, sans-serif" font-weight="700" font-size="16" fill="#78350F">€</text>
      </svg>`;

    case 'lightning':
      return `<svg class="glossy-icon glossy-icon--lightning" width="${s}" height="${s}" viewBox="0 0 48 48" aria-hidden="true">
        <defs>
          <linearGradient id="giBolt" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#FEF08A"/>
            <stop offset="55%" stop-color="#FACC15"/>
            <stop offset="100%" stop-color="#EA580C"/>
          </linearGradient>
        </defs>
        <path d="M27 6L11 27h11l-3 17 18-22H26z" fill="#7C2D12"/>
        <path d="M27 4L11 25h11l-3 18 18-23H26z" fill="url(#giBolt)" stroke="#FEF9C3" stroke-width="2" stroke-linejoin="round"/>
        <path d="M24 9l-8 11h5z" fill="#FFFFFF" opacity="0.55"/>
      </svg>`;

    case 'shield':
      return `<svg class="glossy-icon glossy-icon--shield" width="${s}" height="${s}" viewBox="0 0 48 48" aria-hidden="true">
        <defs>
          <linearGradient id="giShield" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#7DD3FC"/>
            <stop offset="55%" stop-color="#0EA5E9"/>
            <stop offset="100%" stop-color="#1D4ED8"/>
          </linearGradient>
        </defs>
        <path d="M24 7l16 6v12c0 10.5-6.8 18-16 20.5C14.8 43 8 35.5 8 25V13z" fill="#0F172A"/>
        <path d="M24 5l16 6v12c0 10.5-6.8 18-16 20.5C14.8 41 8 33.5 8 23V11z" fill="url(#giShield)" stroke="#E0F2FE" stroke-width="2.2" stroke-linejoin="round"/>
        <path d="M24 9l11 4v9c0 7.4-4.7 13.2-11 15.5z" fill="#FFFFFF" opacity="0.24"/>
      </svg>`;

    case 'trophy':
      return `<svg class="glossy-icon glossy-icon--trophy" width="${s}" height="${s}" viewBox="0 0 48 48" aria-hidden="true">
        <defs>
          <linearGradient id="giTrophy" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#FEF08A"/>
            <stop offset="55%" stop-color="#FACC15"/>
            <stop offset="100%" stop-color="#CA8A04"/>
          </linearGradient>
        </defs>
        <path d="M20 29h8v9h-8z" fill="#92400E"/>
        <path d="M13 10h22v10c0 6.5-4.9 11-11 11s-11-4.5-11-11z" fill="url(#giTrophy)" stroke="#FEF9C3" stroke-width="2"/>
        <path d="M13 12H8c0 5 2.4 8 5 9M35 12h5c0 5-2.4 8-5 9" fill="none" stroke="#FACC15" stroke-width="3" stroke-linecap="round"/>
        <rect x="14" y="38" width="20" height="5" rx="2.5" fill="#78350F" stroke="#FDE047" stroke-width="1.5"/>
        <ellipse cx="19" cy="15" rx="3" ry="5.5" fill="#FFFFFF" opacity="0.52"/>
      </svg>`;

    case 'crown':
      return `<svg class="glossy-icon glossy-icon--crown" width="${s}" height="${s}" viewBox="0 0 48 48" aria-hidden="true">
        <defs>
          <linearGradient id="giCrown" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#FEF08A"/>
            <stop offset="60%" stop-color="#FACC15"/>
            <stop offset="100%" stop-color="#B45309"/>
          </linearGradient>
        </defs>
        <path d="M7 35l-3-18 11 8 9-14 9 14 11-8-3 18z" fill="#78350F"/>
        <path d="M7 33l-3-18 11 8 9-14 9 14 11-8-3 18z" fill="url(#giCrown)" stroke="#FEF9C3" stroke-width="2" stroke-linejoin="round"/>
        <rect x="7" y="33" width="34" height="6" rx="3" fill="#B45309" stroke="#FDE047" stroke-width="1.5"/>
        <circle cx="24" cy="10" r="3" fill="#F43F5E" stroke="#FEF9C3" stroke-width="1.2"/>
      </svg>`;

    case 'soundOn':
      return `<svg class="glossy-icon" width="${s}" height="${s}" viewBox="0 0 48 48" aria-hidden="true">
        <path d="M9 19h9l11-9v28l-11-9H9z" fill="#F8FAFC" stroke="#0F172A" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M34 16c3.5 4.2 3.5 11.8 0 16M39 11c5.8 7 5.8 19 0 26" fill="none" stroke="#FEF08A" stroke-width="3.2" stroke-linecap="round"/>
      </svg>`;

    case 'soundOff':
      return `<svg class="glossy-icon" width="${s}" height="${s}" viewBox="0 0 48 48" aria-hidden="true">
        <path d="M9 19h9l11-9v28l-11-9H9z" fill="#CBD5E1" stroke="#0F172A" stroke-width="2.5" stroke-linejoin="round"/>
        <path d="M34 18l10 12M44 18L34 30" stroke="#F43F5E" stroke-width="3.6" stroke-linecap="round"/>
      </svg>`;

    case 'save':
      return `<svg class="glossy-icon" width="${s}" height="${s}" viewBox="0 0 48 48" aria-hidden="true">
        <rect x="8" y="8" width="32" height="32" rx="6" fill="#E0F2FE" stroke="#0F172A" stroke-width="2.5"/>
        <rect x="14" y="8" width="18" height="11" rx="2" fill="#38BDF8" stroke="#0F172A" stroke-width="2"/>
        <rect x="14" y="25" width="20" height="12" rx="2" fill="#FACC15" stroke="#0F172A" stroke-width="2"/>
      </svg>`;

    case 'lobby':
      return `<svg class="glossy-icon" width="${s}" height="${s}" viewBox="0 0 48 48" aria-hidden="true">
        <path d="M6 23L24 8l18 15v17a3 3 0 0 1-3 3H9a3 3 0 0 1-3-3z" fill="#FFFFFF" stroke="#0F172A" stroke-width="2.5" stroke-linejoin="round"/>
        <rect x="19" y="27" width="10" height="16" rx="2" fill="#FACC15" stroke="#0F172A" stroke-width="2"/>
      </svg>`;

    default:
      return '';
  }
}
