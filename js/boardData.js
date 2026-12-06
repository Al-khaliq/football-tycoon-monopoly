/**
 * Football Tycoon Monopoly — Board Coordinates, League Metadata & Fallback Dataset
 */

export const UPGRADE_TIER_LABELS = [
  'Base Ownership',
  'Training Ground',
  'Youth Academy',
  'VIP Hospitality',
  'North Stand Expansion',
  'Mega Stadium',
];

export const TOKEN_CATALOG = [
  { id: 'teller', label: 'TELLER' },
  { id: 'brutus', label: 'BRUTUS' },
  { id: 'choker', label: 'CHOKER' },
  { id: 'miki', label: 'MIKI' },
  { id: 'peep', label: 'PEEP' },
  { id: 'cole', label: 'COLE' },
  { id: 'perish', label: 'PERISH' },
  { id: 'cherish', label: 'CHERISH' },
  { id: 'caesar', label: 'CAESAR' },
  { id: 'charlie', label: 'CHARLIE' },
  { id: 'rover', label: 'ROVER' },
  { id: 'parry', label: 'PARRY' },
];

export const TEAM_COLORS = [
  '#60519B', // Royal Dusk Violet
  '#9FD5C8', // Sage Mint
  '#A01F2D', // Velvet Crimson
  '#D4AF37', // Muted Championship Gold
  '#B76CDE', // Amethyst Glow
  '#3B82F6', // Twilight Cobalt
  '#E07A5F', // Terracotta Ember
  '#7DD3FC', // Frost Mist Blue
];

export const LEAGUE_GROUPS = {
  challenger: {
    label: 'Nusantara Derby',
    color: '#78350F',
    positions: [1, 3],
  },
  iberian_dutch: {
    label: 'Atlantic Talents',
    color: '#0284C7',
    positions: [6, 8, 9],
  },
  serie_a: {
    label: 'Serie A Giants',
    color: '#DB2777',
    positions: [11, 13, 14],
  },
  bundesliga: {
    label: 'Bundesliga Elite',
    color: '#EA580C',
    positions: [16, 18, 19],
  },
  ligue_1: {
    label: 'French Heavyweights',
    color: '#DC2626',
    positions: [21, 23, 24],
  },
  premier_league: {
    label: 'Premier League',
    color: '#EAB308',
    positions: [26, 27, 29],
  },
  super_elite: {
    label: 'Continental Superpowers',
    color: '#16A34A',
    positions: [31, 32, 34],
  },
  galacticos: {
    label: 'Crown Jewels',
    color: '#1E3A8A',
    positions: [37, 39],
  },
  hub: {
    label: 'Iconic Stadiums',
    color: '#334155',
    positions: [5, 15, 25, 35],
  },
  media: {
    label: 'Commercial Rights',
    color: '#06B6D4',
    positions: [12, 28],
  },
};

/**
 * Crisp 2-5 character TV scoreboard codes for narrow mobile portrait tiles (<= 768px).
 */
export const TILE_ABBR_BY_POS = {
  0: { id: 'MULAI', en: 'GO' },
  1: { id: 'PSJ', en: 'PSJ' },
  2: { id: 'GANTI', en: 'DRESS' },
  3: { id: 'PSB', en: 'PSB' },
  4: { id: 'FFP', en: 'FFP' },
  5: { id: 'WEM', en: 'WEM' },
  6: { id: 'SCP', en: 'SCP' },
  7: { id: 'VAR', en: 'VAR' },
  8: { id: 'BEN', en: 'BEN' },
  9: { id: 'AJX', en: 'AJX' },
  10: { id: 'SKOR', en: 'BAN' },
  11: { id: 'ROM', en: 'ROM' },
  12: { id: 'TV', en: 'TV' },
  13: { id: 'ACM', en: 'ACM' },
  14: { id: 'INT', en: 'INT' },
  15: { id: 'GBK', en: 'GBK' },
  16: { id: 'LEV', en: 'LEV' },
  17: { id: 'GANTI', en: 'DRESS' },
  18: { id: 'BVB', en: 'BVB' },
  19: { id: 'BMU', en: 'BMU' },
  20: { id: 'TOUR', en: 'TOUR' },
  21: { id: 'MAR', en: 'MAR' },
  22: { id: 'VAR', en: 'VAR' },
  23: { id: 'MON', en: 'MON' },
  24: { id: 'PSG', en: 'PSG' },
  25: { id: 'MRC', en: 'MRC' },
  26: { id: 'CHE', en: 'CHE' },
  27: { id: 'ARS', en: 'ARS' },
  28: { id: 'KIT', en: 'KIT' },
  29: { id: 'LFC', en: 'LFC' },
  30: { id: 'RED', en: 'RED' },
  31: { id: 'MCI', en: 'MCI' },
  32: { id: 'ATM', en: 'ATM' },
  33: { id: 'GANTI', en: 'DRESS' },
  34: { id: 'FCB', en: 'FCB' },
  35: { id: 'AZT', en: 'AZT' },
  36: { id: 'VAR', en: 'VAR' },
  37: { id: 'JUV', en: 'JUV' },
  38: { id: 'TAX', en: 'TAX' },
  39: { id: 'RMA', en: 'RMA' },
};

export function getTileAbbreviation(tile, lang = 'id') {
  if (!tile) return '';
  const entry = TILE_ABBR_BY_POS[tile.position];
  if (entry) {
    return lang === 'en' ? entry.en : entry.id;
  }
  return String(tile.short_name || tile.name || '').slice(0, 3).toUpperCase();
}

/**
 * Map board tile index (0..39) to 1-indexed 11x11 CSS Grid row/column & edge orientation.
 */
export function getTileGridPosition(position) {
  const pos = ((position % 40) + 40) % 40;
  if (pos === 0) return { row: 11, col: 11, edge: 'corner', isCorner: true };
  if (pos > 0 && pos < 10) return { row: 11, col: 11 - pos, edge: 'bottom', isCorner: false };
  if (pos === 10) return { row: 11, col: 1, edge: 'corner', isCorner: true };
  if (pos > 10 && pos < 20) return { row: 11 - (pos - 10), col: 1, edge: 'left', isCorner: false };
  if (pos === 20) return { row: 1, col: 1, edge: 'corner', isCorner: true };
  if (pos > 20 && pos < 30) return { row: 1, col: 1 + (pos - 20), edge: 'top', isCorner: false };
  if (pos === 30) return { row: 1, col: 11, edge: 'corner', isCorner: true };
  return { row: 1 + (pos - 30), col: 11, edge: 'right', isCorner: false };
}

/**
 * Full 40-tile fallback dataset mirroring database.sql.
 */
export const FALLBACK_TILES = [
  {
    id: 1, position: 0, name: 'KICK-OFF (GO)', short_name: 'KICK-OFF', tile_type: 'start',
    league_group: null, league_label: 'Matchday Start', country_code: 'UEFA',
    badge_color: '#10B981', accent_color: '#ECFDF5', purchase_price: 0, mortgage_value: 0, upgrade_cost: 0,
    rent_base: 0, rent_tiers: [0, 0, 0, 0, 0, 0],
    flavor_text: 'Collect €200M TV & Matchday Gate Revenue every time you pass or land here.',
  },
  {
    id: 2, position: 1, name: 'Persija Jakarta', short_name: 'Persija', tile_type: 'club',
    league_group: 'challenger', league_label: 'Nusantara Derby', country_code: 'IDN',
    badge_color: '#78350F', accent_color: '#DC2626', purchase_price: 60, mortgage_value: 30, upgrade_cost: 50,
    rent_base: 2, rent_tiers: [2, 10, 30, 90, 160, 250],
    flavor_text: 'Kemayoran Tigers roaring in crimson & orange with passionate Jakmania backing.',
  },
  {
    id: 3, position: 2, name: 'Dressing Room Briefing', short_name: 'Dressing Room', tile_type: 'community',
    league_group: null, league_label: 'Club Operations', country_code: 'BOX',
    badge_color: '#0EA5E9', accent_color: '#E0F2FE', purchase_price: 0, mortgage_value: 0, upgrade_cost: 0,
    rent_base: 0, rent_tiers: [0, 0, 0, 0, 0, 0],
    flavor_text: 'Draw a Dressing Room & Sponsors card for squad morale or commercial windfalls.',
  },
  {
    id: 4, position: 3, name: 'Persib Bandung', short_name: 'Persib', tile_type: 'club',
    league_group: 'challenger', league_label: 'Nusantara Derby', country_code: 'IDN',
    badge_color: '#78350F', accent_color: '#1D4ED8', purchase_price: 60, mortgage_value: 30, upgrade_cost: 50,
    rent_base: 4, rent_tiers: [4, 20, 60, 180, 320, 450],
    flavor_text: 'Maung Bandung pride draped in royal blue & white with massive Bobotoh support.',
  },
  {
    id: 5, position: 4, name: 'Financial Fair Play Tax', short_name: 'FFP Tax', tile_type: 'tax',
    league_group: null, league_label: 'UEFA Compliance', country_code: 'FFP',
    badge_color: '#DC2626', accent_color: '#FEF2F2', purchase_price: 0, mortgage_value: 0, upgrade_cost: 0,
    rent_base: 200, rent_tiers: [200, 0, 0, 0, 0, 0],
    flavor_text: 'Pay €200M Financial Fair Play compliance levy into the League Jackpot Pot.',
  },
  {
    id: 6, position: 5, name: 'Wembley Stadium', short_name: 'Wembley', tile_type: 'transport',
    league_group: 'hub', league_label: 'Iconic Stadiums', country_code: 'ENG',
    badge_color: '#334155', accent_color: '#F8FAFC', purchase_price: 200, mortgage_value: 100, upgrade_cost: 0,
    rent_base: 25, rent_tiers: [25, 50, 100, 200, 0, 0],
    flavor_text: 'Own more Iconic Stadiums to multiply cup final & international gate revenue.',
  },
  {
    id: 7, position: 6, name: 'Sporting CP', short_name: 'Sporting CP', tile_type: 'club',
    league_group: 'iberian_dutch', league_label: 'Atlantic Talents', country_code: 'POR',
    badge_color: '#0284C7', accent_color: '#16A34A', purchase_price: 100, mortgage_value: 50, upgrade_cost: 50,
    rent_base: 6, rent_tiers: [6, 30, 90, 270, 400, 550],
    flavor_text: 'Lisbon academy powerhouse renowned for producing Ballon d\'Or legends.',
  },
  {
    id: 8, position: 7, name: 'VAR & FIFA Bulletin', short_name: 'VAR Review', tile_type: 'chance',
    league_group: null, league_label: 'Match Officials', country_code: 'VAR',
    badge_color: '#F59E0B', accent_color: '#FFFBEB', purchase_price: 0, mortgage_value: 0, upgrade_cost: 0,
    rent_base: 0, rent_tiers: [0, 0, 0, 0, 0, 0],
    flavor_text: 'Draw a VAR & FIFA Bulletin card — rulings, fines, or surprise away fixtures.',
  },
  {
    id: 9, position: 8, name: 'SL Benfica', short_name: 'Benfica', tile_type: 'club',
    league_group: 'iberian_dutch', league_label: 'Atlantic Talents', country_code: 'POR',
    badge_color: '#0284C7', accent_color: '#EF4444', purchase_price: 100, mortgage_value: 50, upgrade_cost: 50,
    rent_base: 6, rent_tiers: [6, 30, 90, 270, 400, 550],
    flavor_text: 'Eagles of Estádio da Luz with an unmatched scouting network across continents.',
  },
  {
    id: 10, position: 9, name: 'AFC Ajax', short_name: 'Ajax', tile_type: 'club',
    league_group: 'iberian_dutch', league_label: 'Atlantic Talents', country_code: 'NED',
    badge_color: '#0284C7', accent_color: '#DC2626', purchase_price: 120, mortgage_value: 60, upgrade_cost: 50,
    rent_base: 8, rent_tiers: [8, 40, 100, 300, 450, 600],
    flavor_text: 'Total Football pioneers built on world-famous De Toekomst youth mastery.',
  },
  {
    id: 11, position: 10, name: 'RED CARD BAN (Visiting)', short_name: 'Red Card Box', tile_type: 'jail',
    league_group: null, league_label: 'Disciplinary', country_code: 'BAN',
    badge_color: '#B91C1C', accent_color: '#FEE2E2', purchase_price: 0, mortgage_value: 0, upgrade_cost: 0,
    rent_base: 0, rent_tiers: [0, 0, 0, 0, 0, 0],
    flavor_text: 'Just visiting the touchline — unless serving a 3-turn Red Card suspension.',
  },
  {
    id: 12, position: 11, name: 'AS Roma', short_name: 'AS Roma', tile_type: 'club',
    league_group: 'serie_a', league_label: 'Serie A Giants', country_code: 'ITA',
    badge_color: '#DB2777', accent_color: '#F59E0B', purchase_price: 140, mortgage_value: 70, upgrade_cost: 100,
    rent_base: 10, rent_tiers: [10, 50, 150, 450, 625, 750],
    flavor_text: 'Giallorossi passion echoing beneath the floodlights of the Stadio Olimpico.',
  },
  {
    id: 13, position: 12, name: 'Global Sports TV Rights', short_name: 'TV Broadcast', tile_type: 'stadium_utility',
    league_group: 'media', league_label: 'Commercial Rights', country_code: 'TV',
    badge_color: '#06B6D4', accent_color: '#ECFEFF', purchase_price: 150, mortgage_value: 75, upgrade_cost: 0,
    rent_base: 4, rent_tiers: [4, 10, 0, 0, 0, 0],
    flavor_text: 'Collect 4x dice roll (or 10x if you control both Commercial Rights assets).',
  },
  {
    id: 14, position: 13, name: 'AC Milan', short_name: 'AC Milan', tile_type: 'club',
    league_group: 'serie_a', league_label: 'Serie A Giants', country_code: 'ITA',
    badge_color: '#DB2777', accent_color: '#DC2626', purchase_price: 140, mortgage_value: 70, upgrade_cost: 100,
    rent_base: 10, rent_tiers: [10, 50, 150, 450, 625, 750],
    flavor_text: 'Seven-time European champions draped in iconic Rossoneri heritage.',
  },
  {
    id: 15, position: 14, name: 'Inter Milan', short_name: 'Inter Milan', tile_type: 'club',
    league_group: 'serie_a', league_label: 'Serie A Giants', country_code: 'ITA',
    badge_color: '#DB2777', accent_color: '#1D4ED8', purchase_price: 160, mortgage_value: 80, upgrade_cost: 100,
    rent_base: 12, rent_tiers: [12, 60, 180, 500, 700, 900],
    flavor_text: 'Nerazzurri tactical machine dominating San Siro nights with ruthless flair.',
  },
  {
    id: 16, position: 15, name: 'Gelora Bung Karno', short_name: 'Stadion GBK', tile_type: 'transport',
    league_group: 'hub', league_label: 'Iconic Stadiums', country_code: 'IDN',
    badge_color: '#334155', accent_color: '#F59E0B', purchase_price: 200, mortgage_value: 100, upgrade_cost: 0,
    rent_base: 25, rent_tiers: [25, 50, 100, 200, 0, 0],
    flavor_text: 'Jakarta\'s iconic ring-roofed cauldron hosting thunderous Garuda nights.',
  },
  {
    id: 17, position: 16, name: 'Bayer Leverkusen', short_name: 'Leverkusen', tile_type: 'club',
    league_group: 'bundesliga', league_label: 'Bundesliga Elite', country_code: 'GER',
    badge_color: '#EA580C', accent_color: '#DC2626', purchase_price: 180, mortgage_value: 90, upgrade_cost: 100,
    rent_base: 14, rent_tiers: [14, 70, 200, 550, 750, 950],
    flavor_text: 'Invincible pressing juggernaut turning BayArena into a fortress.',
  },
  {
    id: 18, position: 17, name: 'Dressing Room Briefing', short_name: 'Dressing Room', tile_type: 'community',
    league_group: null, league_label: 'Club Operations', country_code: 'BOX',
    badge_color: '#0EA5E9', accent_color: '#E0F2FE', purchase_price: 0, mortgage_value: 0, upgrade_cost: 0,
    rent_base: 0, rent_tiers: [0, 0, 0, 0, 0, 0],
    flavor_text: 'Draw a Dressing Room & Sponsors card for squad morale or commercial windfalls.',
  },
  {
    id: 19, position: 18, name: 'Borussia Dortmund', short_name: 'Dortmund', tile_type: 'club',
    league_group: 'bundesliga', league_label: 'Bundesliga Elite', country_code: 'GER',
    badge_color: '#EA580C', accent_color: '#FACC15', purchase_price: 180, mortgage_value: 90, upgrade_cost: 100,
    rent_base: 14, rent_tiers: [14, 70, 200, 550, 750, 950],
    flavor_text: 'Home of the thunderous Yellow Wall — 81,000 fans roaring every matchday.',
  },
  {
    id: 20, position: 19, name: 'Bayern Munich', short_name: 'Bayern', tile_type: 'club',
    league_group: 'bundesliga', league_label: 'Bundesliga Elite', country_code: 'GER',
    badge_color: '#EA580C', accent_color: '#B91C1C', purchase_price: 200, mortgage_value: 100, upgrade_cost: 100,
    rent_base: 16, rent_tiers: [16, 80, 220, 600, 800, 1000],
    flavor_text: 'Rekordmeister juggernaut backed by fortress finances and European pedigree.',
  },
  {
    id: 21, position: 20, name: 'PRE-SEASON TOUR', short_name: 'Pre-Season', tile_type: 'free_parking',
    league_group: null, league_label: 'Summer Tour & Pot', country_code: 'TOUR',
    badge_color: '#16A34A', accent_color: '#DCFCE7', purchase_price: 0, mortgage_value: 0, upgrade_cost: 0,
    rent_base: 0, rent_tiers: [0, 0, 0, 0, 0, 0],
    flavor_text: 'Rest your squad, collect the League Jackpot Pot, and test your nerve in a Penalty Shootout!',
  },
  {
    id: 22, position: 21, name: 'Olympique Marseille', short_name: 'Marseille', tile_type: 'club',
    league_group: 'ligue_1', league_label: 'French Heavyweights', country_code: 'FRA',
    badge_color: '#DC2626', accent_color: '#38BDF8', purchase_price: 220, mortgage_value: 110, upgrade_cost: 150,
    rent_base: 18, rent_tiers: [18, 90, 250, 700, 875, 1050],
    flavor_text: 'Electric Mediterranean atmosphere inside the roaring Stade Vélodrome.',
  },
  {
    id: 23, position: 22, name: 'VAR & FIFA Bulletin', short_name: 'VAR Review', tile_type: 'chance',
    league_group: null, league_label: 'Match Officials', country_code: 'VAR',
    badge_color: '#F59E0B', accent_color: '#FFFBEB', purchase_price: 0, mortgage_value: 0, upgrade_cost: 0,
    rent_base: 0, rent_tiers: [0, 0, 0, 0, 0, 0],
    flavor_text: 'Draw a VAR & FIFA Bulletin card — rulings, fines, or surprise away fixtures.',
  },
  {
    id: 24, position: 23, name: 'AS Monaco', short_name: 'AS Monaco', tile_type: 'club',
    league_group: 'ligue_1', league_label: 'French Heavyweights', country_code: 'MON',
    badge_color: '#DC2626', accent_color: '#EF4444', purchase_price: 220, mortgage_value: 110, upgrade_cost: 150,
    rent_base: 18, rent_tiers: [18, 90, 250, 700, 875, 1050],
    flavor_text: 'Principality talent factory turning wonderkids into €100M superstars.',
  },
  {
    id: 25, position: 24, name: 'Paris Saint-Germain', short_name: 'PSG', tile_type: 'club',
    league_group: 'ligue_1', league_label: 'French Heavyweights', country_code: 'FRA',
    badge_color: '#DC2626', accent_color: '#1E3A8A', purchase_price: 240, mortgage_value: 120, upgrade_cost: 150,
    rent_base: 20, rent_tiers: [20, 100, 300, 750, 925, 1100],
    flavor_text: 'Parc des Princes spectacle blending global superstardom and Parisian luxury.',
  },
  {
    id: 26, position: 25, name: 'Maracanã Stadium', short_name: 'Maracanã', tile_type: 'transport',
    league_group: 'hub', league_label: 'Iconic Stadiums', country_code: 'BRA',
    badge_color: '#334155', accent_color: '#FACC15', purchase_price: 200, mortgage_value: 100, upgrade_cost: 0,
    rent_base: 25, rent_tiers: [25, 50, 100, 200, 0, 0],
    flavor_text: 'Rio\'s legendary cathedral of Samba football and World Cup finals.',
  },
  {
    id: 27, position: 26, name: 'Chelsea FC', short_name: 'Chelsea', tile_type: 'club',
    league_group: 'premier_league', league_label: 'Premier League', country_code: 'ENG',
    badge_color: '#EAB308', accent_color: '#1D4ED8', purchase_price: 260, mortgage_value: 130, upgrade_cost: 150,
    rent_base: 22, rent_tiers: [22, 110, 330, 800, 975, 1150],
    flavor_text: 'Stamford Bridge tacticians backed by relentless squad investment.',
  },
  {
    id: 28, position: 27, name: 'Arsenal FC', short_name: 'Arsenal', tile_type: 'club',
    league_group: 'premier_league', league_label: 'Premier League', country_code: 'ENG',
    badge_color: '#EAB308', accent_color: '#DC2626', purchase_price: 260, mortgage_value: 130, upgrade_cost: 150,
    rent_base: 22, rent_tiers: [22, 110, 330, 800, 975, 1150],
    flavor_text: 'North London entertainers playing crisp possession football at the Emirates.',
  },
  {
    id: 29, position: 28, name: 'Kit & Merch Mega-Deal', short_name: 'Merch Rights', tile_type: 'stadium_utility',
    league_group: 'media', league_label: 'Commercial Rights', country_code: 'KIT',
    badge_color: '#06B6D4', accent_color: '#ECFEFF', purchase_price: 150, mortgage_value: 75, upgrade_cost: 0,
    rent_base: 4, rent_tiers: [4, 10, 0, 0, 0, 0],
    flavor_text: 'Collect 4x dice roll (or 10x if you control both Commercial Rights assets).',
  },
  {
    id: 30, position: 29, name: 'Liverpool FC', short_name: 'Liverpool', tile_type: 'club',
    league_group: 'premier_league', league_label: 'Premier League', country_code: 'ENG',
    badge_color: '#EAB308', accent_color: '#B91C1C', purchase_price: 280, mortgage_value: 140, upgrade_cost: 150,
    rent_base: 24, rent_tiers: [24, 120, 360, 850, 1025, 1200],
    flavor_text: 'Anfield aura and heavy-metal counter-pressing that rattles every visitor.',
  },
  {
    id: 31, position: 30, name: 'VAR RED CARD!', short_name: 'Sent Off!', tile_type: 'go_to_jail',
    league_group: null, league_label: 'Match Official', country_code: 'RED',
    badge_color: '#991B1B', accent_color: '#FEE2E2', purchase_price: 0, mortgage_value: 0, upgrade_cost: 0,
    rent_base: 0, rent_tiers: [0, 0, 0, 0, 0, 0],
    flavor_text: 'Immediate touchline suspension! Proceed directly to the Red Card Box without collecting €200M.',
  },
  {
    id: 32, position: 31, name: 'Manchester City', short_name: 'Man City', tile_type: 'club',
    league_group: 'super_elite', league_label: 'Continental Superpowers', country_code: 'ENG',
    badge_color: '#16A34A', accent_color: '#38BDF8', purchase_price: 300, mortgage_value: 150, upgrade_cost: 200,
    rent_base: 26, rent_tiers: [26, 130, 390, 900, 1100, 1275],
    flavor_text: 'Precision-engineered treble machine dominating possession in every competition.',
  },
  {
    id: 33, position: 32, name: 'Atlético Madrid', short_name: 'Atlético', tile_type: 'club',
    league_group: 'super_elite', league_label: 'Continental Superpowers', country_code: 'ESP',
    badge_color: '#16A34A', accent_color: '#DC2626', purchase_price: 300, mortgage_value: 150, upgrade_cost: 200,
    rent_base: 26, rent_tiers: [26, 130, 390, 900, 1100, 1275],
    flavor_text: 'Iron-willed Metropolitano warriors breaking opponents with relentless grit.',
  },
  {
    id: 34, position: 33, name: 'Dressing Room Briefing', short_name: 'Dressing Room', tile_type: 'community',
    league_group: null, league_label: 'Club Operations', country_code: 'BOX',
    badge_color: '#0EA5E9', accent_color: '#E0F2FE', purchase_price: 0, mortgage_value: 0, upgrade_cost: 0,
    rent_base: 0, rent_tiers: [0, 0, 0, 0, 0, 0],
    flavor_text: 'Draw a Dressing Room & Sponsors card for squad morale or commercial windfalls.',
  },
  {
    id: 35, position: 34, name: 'FC Barcelona', short_name: 'Barcelona', tile_type: 'club',
    league_group: 'super_elite', league_label: 'Continental Superpowers', country_code: 'ESP',
    badge_color: '#16A34A', accent_color: '#1D4ED8', purchase_price: 320, mortgage_value: 160, upgrade_cost: 200,
    rent_base: 28, rent_tiers: [28, 150, 450, 1000, 1200, 1400],
    flavor_text: 'Camp Nou heritage powered by La Masia prodigies and tiki-taka artistry.',
  },
  {
    id: 36, position: 35, name: 'Estadio Azteca', short_name: 'Azteca', tile_type: 'transport',
    league_group: 'hub', league_label: 'Iconic Stadiums', country_code: 'MEX',
    badge_color: '#334155', accent_color: '#EA580C', purchase_price: 200, mortgage_value: 100, upgrade_cost: 0,
    rent_base: 25, rent_tiers: [25, 50, 100, 200, 0, 0],
    flavor_text: 'High-altitude colossus etched in World Cup history and 87,000 roaring fans.',
  },
  {
    id: 37, position: 36, name: 'VAR & FIFA Bulletin', short_name: 'VAR Review', tile_type: 'chance',
    league_group: null, league_label: 'Match Officials', country_code: 'VAR',
    badge_color: '#F59E0B', accent_color: '#FFFBEB', purchase_price: 0, mortgage_value: 0, upgrade_cost: 0,
    rent_base: 0, rent_tiers: [0, 0, 0, 0, 0, 0],
    flavor_text: 'Draw a VAR & FIFA Bulletin card — rulings, fines, or surprise away fixtures.',
  },
  {
    id: 38, position: 37, name: 'Juventus FC', short_name: 'Juventus', tile_type: 'club',
    league_group: 'galacticos', league_label: 'Crown Jewels', country_code: 'ITA',
    badge_color: '#1E3A8A', accent_color: '#0F172A', purchase_price: 350, mortgage_value: 175, upgrade_cost: 200,
    rent_base: 35, rent_tiers: [35, 175, 500, 1100, 1300, 1500],
    flavor_text: 'Turin\'s Old Lady — Italian aristocracy forged in decades of Scudetto glory.',
  },
  {
    id: 39, position: 38, name: 'Luxury Transfer Levy', short_name: 'Transfer Levy', tile_type: 'tax',
    league_group: null, league_label: 'Transfer Bureau', country_code: 'TAX',
    badge_color: '#DC2626', accent_color: '#FEF2F2', purchase_price: 0, mortgage_value: 0, upgrade_cost: 0,
    rent_base: 100, rent_tiers: [100, 0, 0, 0, 0, 0],
    flavor_text: 'Pay €100M super-agent luxury levy into the League Jackpot Pot.',
  },
  {
    id: 40, position: 39, name: 'Real Madrid CF', short_name: 'Real Madrid', tile_type: 'club',
    league_group: 'galacticos', league_label: 'Crown Jewels', country_code: 'ESP',
    badge_color: '#1E3A8A', accent_color: '#F59E0B', purchase_price: 400, mortgage_value: 200, upgrade_cost: 200,
    rent_base: 50, rent_tiers: [50, 200, 600, 1400, 1700, 2000],
    flavor_text: 'Kings of Europe at the Santiago Bernabéu — football\'s ultimate crown jewel.',
  },
];

export const FALLBACK_CARDS = [
  // 10 VAR & FIFA Bulletin ('chance')
  { id: 1, deck: 'chance', title: 'UEFA Champions Bonus', description: 'Your club qualifies for the knockout bracket! Collect €150M in UEFA prize money.', action_type: 'collect', action_value: 150, target_position: null },
  { id: 2, deck: 'chance', title: 'Advance to Kick-Off', description: 'International break ends early. Sprint back to KICK-OFF (GO) and collect €200M!', action_type: 'move_to', action_value: 200, target_position: 0 },
  { id: 3, deck: 'chance', title: 'Bernabéu Showcase Fixture', description: 'Invited to a gala match at Real Madrid CF. Advance directly to tile 39!', action_type: 'move_to', action_value: 0, target_position: 39 },
  { id: 4, deck: 'chance', title: 'Anfield Cup Clash', description: 'Fixture congestion sends your squad straight to Liverpool FC (collect €200M if you pass Kick-Off).', action_type: 'move_to', action_value: 0, target_position: 29 },
  { id: 5, deck: 'chance', title: 'VAR Retroactive Red Card!', description: 'Studio replay spots an off-the-ball foul. Go straight to the Red Card Box without collecting €200M.', action_type: 'go_to_jail', action_value: 0, target_position: 10 },
  { id: 6, deck: 'chance', title: 'FIFA Arbitration Appeal', description: 'Keep this card! Use it to cancel a Red Card Suspension free of charge.', action_type: 'get_out_of_jail', action_value: 1, target_position: null },
  { id: 7, deck: 'chance', title: 'Pitch Maintenance Audit', description: 'UEFA mandates turf & floodlight upgrades: pay €25M per standard upgrade and €100M per Mega Stadium.', action_type: 'pay_per_upgrade', action_value: 25, target_position: null },
  { id: 8, deck: 'chance', title: 'Counter-Attack Surge', description: 'Lightning wing play pushes your squad forward 3 tiles!', action_type: 'move_rel', action_value: 3, target_position: null },
  { id: 9, deck: 'chance', title: 'Offside Trap Backfire', description: 'Caught high up the pitch! Drop back 3 tiles immediately.', action_type: 'move_rel', action_value: -3, target_position: null },
  { id: 10, deck: 'chance', title: 'Champions Penalty Shootout!', description: 'Step up to the spot! Win the Penalty Shootout mini-game for up to €180M.', action_type: 'penalty_shootout', action_value: 180, target_position: null },

  // 10 Dressing Room & Sponsors ('community')
  { id: 11, deck: 'community', title: 'Global Shirt Sponsor Deal', description: 'A record-breaking front-of-shirt sponsor signs on! Collect €200M.', action_type: 'collect', action_value: 200, target_position: null },
  { id: 12, deck: 'community', title: 'Academy Wonderkid Sold', description: 'Your U-19 prodigy moves abroad for a massive fee. Collect €100M.', action_type: 'collect', action_value: 100, target_position: null },
  { id: 13, deck: 'community', title: 'Sold-Out Derby Gate Receipts', description: 'Every rival club pays €50M toward your blockbuster matchday hospitality.', action_type: 'collect_from_all', action_value: 50, target_position: null },
  { id: 14, deck: 'community', title: 'Emergency Physio & Rehab', description: 'Hamstring crisis hits the starting XI. Pay €50M to the League Jackpot Pot.', action_type: 'pay', action_value: 50, target_position: null },
  { id: 15, deck: 'community', title: 'Agent Commission Dispute', description: 'Super-agent fees spike unexpectedly! Pay €100M to the League Jackpot Pot.', action_type: 'pay', action_value: 100, target_position: null },
  { id: 16, deck: 'community', title: 'Stadium Naming Rights', description: 'A global tech giant rebrands your arena! Collect €150M.', action_type: 'collect', action_value: 150, target_position: null },
  { id: 17, deck: 'community', title: 'FIFA Arbitration Appeal', description: 'Keep this card! Use it to clear any Red Card Suspension without paying €50M.', action_type: 'get_out_of_jail', action_value: 1, target_position: null },
  { id: 18, deck: 'community', title: 'Squad Bonus Payout', description: 'Winning streak triggers dressing-room bonuses: pay €25M to every other manager.', action_type: 'pay_all', action_value: 25, target_position: null },
  { id: 19, deck: 'community', title: 'Club Infrastructure Levy', description: 'Council upgrades surrounding tram lines: pay €40M per standard upgrade and €115M per Mega Stadium.', action_type: 'pay_per_upgrade', action_value: 40, target_position: null },
  { id: 20, deck: 'community', title: 'Pre-Season Cup Shootout', description: 'Fan festival exhibition! Step up for a live Penalty Shootout for €150M.', action_type: 'penalty_shootout', action_value: 150, target_position: null },
];

export function normalizeBoardDataset(rawTiles, rawCards) {
  const tiles = (Array.isArray(rawTiles) && rawTiles.length === 40 ? rawTiles : FALLBACK_TILES)
    .slice()
    .sort((a, b) => Number(a.position) - Number(b.position))
    .map((tile) => ({
      ...tile,
      position: Number(tile.position),
      purchase_price: Number(tile.purchase_price || 0),
      mortgage_value: Number(tile.mortgage_value || 0),
      upgrade_cost: Number(tile.upgrade_cost || 0),
      rent_base: Number(tile.rent_base || 0),
      rent_tiers: Array.isArray(tile.rent_tiers)
        ? tile.rent_tiers.map((v) => Number(v || 0))
        : [
            Number(tile.rent_base || 0),
            Number(tile.rent_tier_1 || 0),
            Number(tile.rent_tier_2 || 0),
            Number(tile.rent_tier_3 || 0),
            Number(tile.rent_tier_4 || 0),
            Number(tile.rent_tier_5 || 0),
          ],
    }));

  const cards = (Array.isArray(rawCards) && rawCards.length > 0 ? rawCards : FALLBACK_CARDS).map((card) => ({
    ...card,
    id: Number(card.id),
    action_value: Number(card.action_value || 0),
    target_position: card.target_position !== null && card.target_position !== undefined
      ? Number(card.target_position)
      : null,
  }));

  return { tiles, cards };
}
