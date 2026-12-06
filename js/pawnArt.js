/**
 * Football Tycoon Monopoly — Pawn Character Registry Bridge
 * Delegates to the 12 custom stylized character figurines in pawnCharacters.js.
 */

import {
  CHARACTER_CATALOG,
  normalizeCharacterId,
  renderCharacterPawnSvg,
} from './pawnCharacters.js';

export const PAWN_CATALOG = CHARACTER_CATALOG;

export function normalizePawnId(pawnId) {
  return normalizeCharacterId(pawnId);
}

export function renderChibiPawnSvg(pawnId, jerseyColor = '#60519B', size = 28) {
  return renderCharacterPawnSvg(pawnId, jerseyColor, size);
}
