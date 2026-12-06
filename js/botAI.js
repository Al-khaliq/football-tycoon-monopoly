/**
 * Football Tycoon Monopoly — Rule-Based Bot AI Heuristics
 * Supports "Normal" and "Agak Jago" (Tactical / Monopoly-aware) difficulties.
 */

import { LEAGUE_GROUPS } from './boardData.js';
import { t } from './i18n.js';

function getGroupProgress(state, tile, playerId) {
  if (!tile.league_group || !LEAGUE_GROUPS[tile.league_group]) {
    return { total: 0, ownedByMe: 0, ownedByOthers: 0, otherOwners: new Set() };
  }
  const positions = LEAGUE_GROUPS[tile.league_group].positions;
  let ownedByMe = 0;
  let ownedByOthers = 0;
  const otherOwners = new Set();

  for (const pos of positions) {
    const asset = state.boardState[pos];
    if (asset && asset.ownerId !== null && asset.ownerId !== undefined) {
      if (asset.ownerId === playerId) {
        ownedByMe += 1;
      } else {
        ownedByOthers += 1;
        otherOwners.add(asset.ownerId);
      }
    }
  }

  return { total: positions.length, ownedByMe, ownedByOthers, otherOwners };
}

function estimateMaxOpponentThreat(state, botId) {
  let maxRent = 120;
  for (const posKey of Object.keys(state.boardState)) {
    const pos = Number(posKey);
    const asset = state.boardState[pos];
    if (!asset || asset.ownerId === null || asset.ownerId === botId || asset.mortgaged) continue;
    const tile = state.tiles[pos];
    if (!tile) continue;
    if (tile.tile_type === 'club') {
      const rent = tile.rent_tiers[asset.upgrades || 0] || tile.rent_base;
      if (rent > maxRent) maxRent = rent;
    }
  }
  return maxRent;
}

function computeStrategicTileValue(state, player, tile) {
  const basePrice = tile.purchase_price;
  if (!basePrice) return 0;

  const progress = getGroupProgress(state, tile, player.id);
  let multiplier = 1.0;

  // High-traffic orange/red/light-blue sweet spots after Red Card Box
  if (['bundesliga', 'ligue_1', 'iberian_dutch', 'serie_a'].includes(tile.league_group)) {
    multiplier += 0.14;
  }

  // Completing a monopoly is huge
  if (progress.total > 0 && progress.ownedByMe === progress.total - 1 && progress.ownedByOthers === 0) {
    multiplier += 0.65;
  } else if (progress.ownedByMe > 0) {
    multiplier += 0.25;
  }

  // Blocking a rival who already holds all other clubs in the group
  if (progress.total > 0 && progress.otherOwners.size === 1 && progress.ownedByOthers === progress.total - 1) {
    multiplier += 0.55;
  }

  if (tile.tile_type === 'transport') {
    multiplier = 1.0 + progress.ownedByMe * 0.25;
  }

  return Math.round(basePrice * multiplier);
}

/**
 * Decide whether a bot buys an unowned tile when landing on it.
 */
export function decideBotPurchase(state, player, tile) {
  if (!tile.purchase_price || player.cash < tile.purchase_price) {
    return false;
  }

  const isSmart = player.difficulty === 'Agak Jago';
  if (!isSmart) {
    // Normal bot: keeps at least €120M cash reserve unless cheap club
    const minReserve = tile.purchase_price <= 120 ? 60 : 140;
    return player.cash - tile.purchase_price >= minReserve;
  }

  // Agak Jago bot: evaluates monopoly completion, blocking, and dynamic threat reserve
  const threat = estimateMaxOpponentThreat(state, player.id);
  const progress = getGroupProgress(state, tile, player.id);
  const completesOrBlocks =
    (progress.total > 0 && progress.ownedByMe === progress.total - 1 && progress.ownedByOthers === 0) ||
    (progress.total > 0 && progress.otherOwners.size === 1 && progress.ownedByOthers === progress.total - 1);

  const safeReserve = completesOrBlocks ? 40 : Math.min(240, Math.round(threat * 0.45));
  return player.cash - tile.purchase_price >= safeReserve;
}

/**
 * Decide how a bot bids in a live auction.
 */
export function decideBotAuctionBid(state, player, tile, currentBid, hasLeadingBid) {
  if (hasLeadingBid) {
    return { action: 'pass' };
  }

  const isSmart = player.difficulty === 'Agak Jago';
  const reserve = isSmart ? 60 : 120;
  const maxAffordable = player.cash - reserve;

  if (maxAffordable <= currentBid) {
    return { action: 'pass' };
  }

  const maxWilling = isSmart
    ? computeStrategicTileValue(state, player, tile)
    : Math.round(tile.purchase_price * 0.95);

  const nextBid = currentBid + (isSmart && maxWilling - currentBid >= 40 ? 20 : 10);
  if (nextBid <= maxWilling && nextBid <= maxAffordable) {
    return { action: 'bid', amount: nextBid };
  }

  return { action: 'pass' };
}

/**
 * Decide how a bot handles Red Card Suspension (Jail) before rolling.
 */
export function decideBotJailAction(state, player) {
  if (player.appealCards > 0) {
    return 'use_card';
  }
  const isSmart = player.difficulty === 'Agak Jago';
  if (isSmart) {
    // Pay early when unowned clubs remain; stay in jail late-game when board is dangerous!
    const unownedClubs = state.tiles.filter(
      (t) => t.purchase_price > 0 && state.boardState[t.position]?.ownerId === null
    ).length;
    if (unownedClubs >= 5 && player.cash > 220) {
      return 'pay_bail';
    }
    return player.jailTurns >= 2 && player.cash >= 50 ? 'pay_bail' : 'roll';
  }

  return player.cash > 350 ? 'pay_bail' : 'roll';
}

/**
 * Decide upgrades, unmortgages, or emergency mortgages during the bot's turn.
 */
export function decideBotManagementActions(state, player, helpers) {
  const actions = [];
  const isSmart = player.difficulty === 'Agak Jago';
  let virtualCash = player.cash;

  // 1. Unmortgage clubs if flush with cash
  const reserveForUnmortgage = isSmart ? 240 : 320;
  const ownedPositions = helpers.getOwnedPositions(player.id);

  for (const pos of ownedPositions) {
    const asset = state.boardState[pos];
    const tile = state.tiles[pos];
    if (!asset?.mortgaged) continue;
    const cost = Math.ceil(tile.mortgage_value * 1.1);
    if (virtualCash - cost >= reserveForUnmortgage) {
      actions.push({ type: 'unmortgage', pos });
      virtualCash -= cost;
    }
  }

  // 2. Upgrade monopolies evenly (Agak Jago pushes to Tier 3 sweet spot aggressively)
  const reserveAfterUpgrade = isSmart ? 180 : 360;
  const targetMaxTier = isSmart ? 5 : 4;

  // Sort upgradeable groups by rent efficiency (highest ROI groups first)
  let progressMade = true;
  let guard = 0;
  while (progressMade && guard < 12) {
    progressMade = false;
    guard += 1;

    const candidates = ownedPositions
      .map((pos) => ({ pos, tile: state.tiles[pos], asset: state.boardState[pos] }))
      .filter(({ pos, tile, asset }) => (
        tile.tile_type === 'club' &&
        (asset.upgrades || 0) < targetMaxTier &&
        helpers.canUpgradeTile(player.id, pos, virtualCash).ok &&
        virtualCash - tile.upgrade_cost >= reserveAfterUpgrade
      ));

    if (candidates.length === 0) break;

    candidates.sort((a, b) => {
      if (isSmart) {
        // Prioritize reaching tier 3 (massive rent jump) on mid-to-high tier groups
        const aScore = (a.asset.upgrades < 3 ? 100 : 0) + a.tile.purchase_price;
        const bScore = (b.asset.upgrades < 3 ? 100 : 0) + b.tile.purchase_price;
        return bScore - aScore;
      }
      return a.tile.upgrade_cost - b.tile.upgrade_cost;
    });

    const chosen = candidates[0];
    actions.push({ type: 'upgrade', pos: chosen.pos });
    virtualCash -= chosen.tile.upgrade_cost;
    progressMade = true;
  }

  return actions;
}

/**
 * Evaluate a transfer trade offer proposed to a bot.
 * offer = { fromPlayerId, toPlayerId, offerPositions, offerCash, requestPositions, requestCash }
 */
export function evaluateBotTradeOffer(state, botPlayer, offer) {
  const isSmart = botPlayer.difficulty === 'Agak Jago';

  let incomingValue = offer.offerCash || 0;
  let outgoingValue = offer.requestCash || 0;

  if (botPlayer.cash < outgoingValue + 60) {
    return { accept: false, reason: t('msg.tradeLowCash', { name: botPlayer.name }) };
  }

  for (const pos of offer.offerPositions) {
    const tile = state.tiles[pos];
    incomingValue += isSmart ? computeStrategicTileValue(state, botPlayer, tile) : tile.purchase_price;
  }

  for (const pos of offer.requestPositions) {
    const tile = state.tiles[pos];
    const progress = getGroupProgress(state, tile, botPlayer.id);
    let outVal = isSmart ? computeStrategicTileValue(state, botPlayer, tile) : tile.purchase_price;

    // Never easily give up a club from an already completed monopoly
    if (progress.total > 0 && progress.ownedByMe === progress.total) {
      outVal *= 2.8;
    }

    // Check if giving this club completes the proposer's monopoly
    const proposerProgress = getGroupProgress(state, tile, offer.fromPlayerId);
    if (isSmart && proposerProgress.total > 0 && proposerProgress.ownedByMe === proposerProgress.total - 1) {
      outVal *= 1.65;
    }

    outgoingValue += Math.round(outVal);
  }

  const requiredRatio = isSmart ? 1.15 : 1.02;
  if (incomingValue >= outgoingValue * requiredRatio && (offer.offerPositions.length > 0 || offer.offerCash > 0)) {
    return { accept: true, reason: t('msg.tradeAccepted', { name: botPlayer.name }) };
  }

  return {
    accept: false,
    reason: t('msg.tradeRejected', { name: botPlayer.name, out: outgoingValue, in: incomingValue }),
  };
}

/**
 * Pick a random goal zone for Penalty Shootout bot turns.
 */
export function decideBotPenaltyZone() {
  const zones = ['top-left', 'top-center', 'top-right', 'bottom-left', 'bottom-right'];
  return zones[Math.floor(Math.random() * zones.length)];
}

/**
 * A. Gacha Mystery Scout Pack bot decision.
 * Normal: Silver (€100M) if cash > 800 (30% chance).
 * Agak Jago: Gold (€250M) if cash > 1000 and owns >= 1 club (50% chance).
 */
export function decideBotScoutPack(state, bot) {
  if (bot.scoutPackUsedThisTurn) return null;
  if (bot.difficulty === 'Agak Jago') {
    const ownsClub = Object.values(state.boardState).some(
      (a, idx) => a?.ownerId === bot.id && state.tiles[idx]?.tile_type === 'club'
    );
    if (bot.cash > 1000 && ownsClub && Math.random() < 0.5) {
      return 'gold';
    }
    return null;
  }

  if (bot.cash > 800 && Math.random() < 0.3) {
    return 'silver';
  }
  return null;
}

/**
 * Pick highest-rent owned club without Marquee Signing yet.
 */
export function pickBotMarqueeClub(state, bot) {
  let bestPos = null;
  let bestRent = -1;
  for (const posKey of Object.keys(state.boardState)) {
    const pos = Number(posKey);
    const asset = state.boardState[pos];
    const tile = state.tiles[pos];
    if (!asset || !tile || asset.ownerId !== bot.id || tile.tile_type !== 'club' || asset.marqueeSigned) {
      continue;
    }
    const rent = tile.rent_tiers[asset.upgrades || 0] || tile.rent_base;
    if (rent > bestRent) {
      bestRent = rent;
      bestPos = pos;
    }
  }
  return bestPos;
}

/**
 * B. Rulet Banding VAR (50:50 gamble).
 * Normal: always pays safely.
 * Agak Jago: gambles whenever cash < €250M.
 */
export function decideBotVarGamble(bot) {
  if (bot.difficulty === 'Agak Jago') {
    return bot.cash < 250;
  }
  return false;
}

/**
 * C. Taruhan Big Match betting decision.
 * Normal: bets €50M randomly.
 * Agak Jago: bets €100M-€200M favoring Home Win or Draw when cash > €400M.
 */
export function decideBotBigMatchBet(bot) {
  if (bot.cash < 50) return { stake: 0, outcome: null };

  if (bot.difficulty === 'Agak Jago') {
    if (bot.cash > 400) {
      const stake = bot.cash > 900 && Math.random() < 0.5 ? 200 : 100;
      const roll = Math.random();
      const outcome = roll < 0.55 ? 'home' : roll < 0.85 ? 'draw' : 'away';
      return { stake, outcome };
    }
    return { stake: 50, outcome: Math.random() < 0.65 ? 'home' : 'draw' };
  }

  const outcomes = ['home', 'draw', 'away'];
  return {
    stake: 50,
    outcome: outcomes[Math.floor(Math.random() * outcomes.length)],
  };
}

/**
 * D. Adu Penalti Sudden Death (when rent >= €100M).
 * Normal: never challenges.
 * Agak Jago: challenges if rent > €180M or rent > 40% of current cash.
 */
export function decideBotSuddenDeathChallenge(bot, rent) {
  if (bot.difficulty === 'Agak Jago') {
    return rent > 180 || rent > bot.cash * 0.4;
  }
  return false;
}

/**
 * E. Free-Kick Timing Bar simulated gauge accuracy.
 * Normal: 35% Gold/Green accuracy.
 * Agak Jago: 65% Gold/Green accuracy.
 */
export function decideBotFreeKickMarker(bot) {
  const accuracy = bot.difficulty === 'Agak Jago' ? 0.65 : 0.35;
  if (Math.random() < accuracy) {
    // Land inside Gold (40..60) or Green (24..40 / 60..76)
    return Math.random() < 0.45
      ? 42 + Math.random() * 16
      : 26 + Math.random() * 13;
  }
  // Miss into Red outer zone (0..22 or 78..98)
  return Math.random() < 0.5 ? 5 + Math.random() * 16 : 79 + Math.random() * 16;
}

/**
 * Safety watchdog for bot turns so transient modal/timer failures never stall play.
 */
export function createBotTurnWatchdog(onTimeout, timeoutMs = 15000) {
  let timerId = null;
  let cleared = false;

  const arm = () => {
    if (cleared) return;
    if (timerId !== null) {
      clearTimeout(timerId);
    }
    timerId = setTimeout(() => {
      timerId = null;
      if (cleared) return;
      cleared = true;
      onTimeout();
    }, timeoutMs);
  };

  const clear = () => {
    cleared = true;
    if (timerId !== null) {
      clearTimeout(timerId);
      timerId = null;
    }
  };

  arm();
  return { arm, reset: arm, clear };
}

/**
 * F. Blind Auction / Lelang Gelap sealed bid.
 * Normal: 70%-110% of base price.
 * Agak Jago: 105%-135% (up to 155% if completing a league monopoly).
 */
export function decideBotBlindAuctionBid(state, bot, tile) {
  const basePrice = tile.purchase_price || 100;
  const minBid = Math.max(10, Math.round((basePrice * 0.5) / 10) * 10);
  const reserve = bot.difficulty === 'Agak Jago' ? 50 : 120;
  const maxCash = bot.cash - reserve;

  if (maxCash < minBid) return 0;

  let pct;
  if (bot.difficulty === 'Agak Jago') {
    const progress = getGroupProgress(state, tile, bot.id);
    const completesMonopoly = progress.total > 0 && progress.ownedByMe === progress.total - 1 && progress.ownedByOthers === 0;
    pct = completesMonopoly
      ? 1.35 + Math.random() * 0.2 // up to 155%
      : 1.05 + Math.random() * 0.3; // 105% - 135%
  } else {
    pct = 0.7 + Math.random() * 0.4; // 70% - 110%
  }

  let bid = Math.round((basePrice * pct) / 10) * 10;
  bid = Math.max(minBid, Math.min(bid, Math.floor(maxCash / 10) * 10));
  return bid >= minBid ? bid : 0;
}
