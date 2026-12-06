/**
 * Football Tycoon Monopoly — Core Game Engine
 * Handles Web Crypto RNG dice, movement, rent (+25% Derby & +30% Marquee),
 * upgrades (with 50% discount coupon), buffCards, and all 6 mini-games.
 */

import { FALLBACK_CARDS, LEAGUE_GROUPS } from './boardData.js';
import {
  createBotTurnWatchdog,
  decideBotAuctionBid,
  decideBotJailAction,
  decideBotManagementActions,
  decideBotPenaltyZone,
  decideBotPurchase,
  decideBotScoutPack,
  decideBotSuddenDeathChallenge,
  decideBotVarGamble,
  evaluateBotTradeOffer,
  pickBotMarqueeClub,
} from './botAI.js';
import { getLocalizedCard, getLocalizedTile, getLocalizedUpgradeLabel, t } from './i18n.js';
import { rollScoutPackRarity, SCOUT_PACK_TIERS } from './miniGames.js';
import { soundFX } from './soundFX.js';

const PASS_GO_BONUS = 200;
const JAIL_BAIL_COST = 50;
const JACKPOT_SEED = 100;
const TARGET_WEALTH_GOAL = 5000;
const BOT_WATCHDOG_MS = 15000;
export const FEDERATION_LOAN_PRINCIPAL = 500;
export const FEDERATION_LOAN_INSTALLMENT = 120;
export const FEDERATION_LOAN_LAPS = 5;

function normalizeEventDeckKey(typeOrDeck) {
  const key = String(typeOrDeck || '').trim().toLowerCase();
  if (['community', 'federation', 'ruang_ganti', 'dressing_room'].includes(key)) {
    return 'community';
  }
  return 'chance';
}

/**
 * Unbiased 1..6 die roll using Web Crypto API rejection sampling.
 */
export function rollCryptoDie() {
  if (typeof globalThis.crypto !== 'undefined' && typeof globalThis.crypto.getRandomValues === 'function') {
    const arr = new Uint32Array(1);
    const maxValid = Math.floor(0x100000000 / 6) * 6;
    let rand = 0;
    do {
      globalThis.crypto.getRandomValues(arr);
      rand = arr[0];
    } while (rand >= maxValid);
    return (rand % 6) + 1;
  }
  return Math.floor(Math.random() * 6) + 1;
}

function shuffleArray(items) {
  const copy = items.slice();
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function generateMatchCode() {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let code = '';
  for (let i = 0; i < 6; i += 1) {
    code += chars[Math.floor(Math.random() * chars.length)];
  }
  return code;
}

export class FootballMonopolyEngine {
  constructor({ tiles, cards, callbacks = {} }) {
    this.tiles = tiles;
    this.cards = cards;
    this.callbacks = callbacks;
    this.state = null;
    this.activeAuction = null;
    this._botTimer = null;
    this._botWatchdog = null;
    this._turnGeneration = 0;
  }

  _emit(name, payload) {
    const fn = this.callbacks[name];
    if (typeof fn === 'function') {
      return fn(payload, this.state);
    }
    return undefined;
  }

  _notifyUpdate() {
    this._emit('onStateChange', this.state);
  }

  _emitCashDelta(player, amount) {
    const delta = Math.round(Number(amount));
    if (!player || !Number.isFinite(delta) || delta === 0) return;
    this._emit('onCashDelta', { playerId: player.id, amount: delta });
  }

  _triggerBigPayoutJuice(amount, source = 'payout') {
    if (!this.state) return;
    this._emit('onBigPayout', { amount: Math.round(Number(amount) || 0), source });
  }

  isFergieTime() {
    if (!this.state) return false;
    const roundLimit = Number(this.state.settings?.roundLimit || 0);
    if (roundLimit > 0) {
      return this.state.turnNumber >= Math.max(1, roundLimit - 4);
    }
    return this.state.turnNumber >= 15;
  }

  getKickOffBonusAmount(player) {
    let bonus = PASS_GO_BONUS;
    if (this.isFergieTime()) {
      bonus *= 2;
    }
    if (player?.onFire) {
      bonus = Math.round(bonus * 1.5);
    }
    return bonus;
  }

  _awardKickOffBonus(player, { checkLapFire = true } = {}) {
    if (!player || !this.state) return 0;
    if (checkLapFire) {
      if (!player.paidRentThisLap) {
        const newlyIgnited = !player.onFire;
        player.onFire = true;
        if (newlyIgnited) {
          this._log('', 'deal', 'log.onFireActivated', { name: player.name });
        }
      } else {
        player.paidRentThisLap = false;
        player.onFire = false;
      }
    }
    const bonus = this.getKickOffBonusAmount(player);
    player.cash += bonus;
    this._emitCashDelta(player, bonus);
    soundFX.playCashRegister();
    this._emit('onSpeechBubble', { playerId: player.id, key: 'bubble.boss' });
    this._log('', 'deal', 'log.passGo', { name: player.name, amt: bonus });
    return bonus;
  }

  _syncHighestClubOwned(player, tile) {
    if (!player || !tile) return;
    const price = Number(tile.purchase_price || 0);
    if (price > (player.stats?.highestClubOwned || 0)) {
      player.stats.highestClubOwned = price;
    }
  }

  _aiState() {
    return { ...this.state, tiles: this.tiles };
  }

  _log(text, type = 'normal', i18nKey = null, i18nParams = null) {
    if (!this.state) return;
    const now = new Date();
    const stamp = now.toTimeString().slice(0, 5);
    const rendered = i18nKey ? t(i18nKey, i18nParams || {}) : text;
    this.state.gameLog.unshift({
      time: stamp,
      text: rendered,
      type,
      i18nKey,
      i18nParams,
    });
    if (this.state.gameLog.length > 90) {
      this.state.gameLog.length = 90;
    }
    this.state.latestTicker = rendered;
  }

  _clearBotWatchdog() {
    if (this._botWatchdog) {
      this._botWatchdog.clear();
      this._botWatchdog = null;
    }
  }

  _armBotWatchdog(bot, turnGen) {
    this._clearBotWatchdog();
    if (!bot || bot.type !== 'bot' || !this.state || this.state.status !== 'active') return;
    this._botWatchdog = createBotTurnWatchdog(() => {
      if (!this.state || this.state.status !== 'active') return;
      if (turnGen !== this._turnGeneration) return;
      if (this.getCurrentPlayer()?.id !== bot.id) return;
      console.warn(`[BotWatchdog] Recovering stalled turn for bot "${bot.name}"`);
      this._emit('onForceCloseModals');
      this.endTurn({ force: true });
    }, BOT_WATCHDOG_MS);
  }

  _delay(ms) {
    return new Promise((resolve) => {
      this._botTimer = setTimeout(resolve, ms);
    });
  }

  destroy() {
    this._turnGeneration += 1;
    this._clearBotWatchdog();
    if (this._botTimer) {
      clearTimeout(this._botTimer);
      this._botTimer = null;
    }
  }

  startNewMatch({ matchName, playerConfigs, settings }) {
    this.destroy();

    const boardState = {};
    for (const tile of this.tiles) {
      if (['club', 'transport', 'stadium_utility'].includes(tile.tile_type)) {
        boardState[tile.position] = {
          ownerId: null,
          upgrades: 0,
          mortgaged: false,
          marqueeSigned: false,
        };
      }
    }

    const players = playerConfigs.map((cfg, idx) => ({
      id: idx,
      name: cfg.name.trim() || `Manager ${idx + 1}`,
      type: cfg.type === 'bot' ? 'bot' : 'human',
      difficulty: cfg.difficulty || 'Normal',
      token: cfg.token || 'trophy',
      color: cfg.color || '#10b981',
      cash: Number(settings.startingCash || 1500),
      position: 0,
      jailed: false,
      jailTurns: 0,
      appealCards: 0,
      buffCards: [],
      scoutPackUsedThisTurn: false,
      loanTaken: false,
      loanLapsRemaining: 0,
      bankrupt: false,
      doublesCount: 0,
      paidRentThisLap: false,
      onFire: false,
      rivalId: null,
      rivalTurnsLeft: 0,
      stats: {
        clubsBought: 0,
        rentCollected: 0,
        rentPaid: 0,
        penaltiesWon: 0,
        penaltyGoals: 0,
        gachaOpened: 0,
        highestClubOwned: 0,
      },
    }));

    const chanceDeck = shuffleArray(
      this.cards.filter((c) => normalizeEventDeckKey(c.deck) === 'chance').map((c) => c.id)
    );
    const communityDeck = shuffleArray(
      this.cards.filter((c) => normalizeEventDeckKey(c.deck) === 'community').map((c) => c.id)
    );

    this.state = {
      matchCode: generateMatchCode(),
      matchName: (matchName || t('lobby.defaultMatchName')).trim(),
      status: 'active',
      turnNumber: 1,
      currentTurn: 0,
      lastBigMatchTurn: 0,
      phase: 'awaiting_roll',
      turnPhase: 'roll_ready',
      isMoving: false,
      isResolvingCard: false,
      activeModal: null,
      hasRolled: false,
      doublesCount: 0,
      players,
      boardState,
      jackpotPot: settings.jackpotEnabled ? JACKPOT_SEED : 0,
      settings: {
        startingCash: Number(settings.startingCash || 1500),
        roundLimit: settings.roundLimit !== undefined ? Number(settings.roundLimit) : 25,
        jackpotEnabled: Boolean(settings.jackpotEnabled),
        penaltyEnabled: Boolean(settings.penaltyEnabled),
        passCurtainEnabled: Boolean(settings.passCurtainEnabled),
        selectedBoardTheme: ['standard', 'madrid', 'mu'].includes(settings.selectedBoardTheme)
          ? settings.selectedBoardTheme
          : 'standard',
        selectedDiceSkin: ['classic', 'skull', 'angel_demon'].includes(settings.selectedDiceSkin)
          ? settings.selectedDiceSkin
          : 'classic',
        selectedEventMode: settings.selectedEventMode || 'standard',
      },
      selectedBoardTheme: ['standard', 'madrid', 'mu'].includes(settings.selectedBoardTheme)
        ? settings.selectedBoardTheme
        : 'standard',
      selectedDiceSkin: ['classic', 'skull', 'angel_demon'].includes(settings.selectedDiceSkin)
        ? settings.selectedDiceSkin
        : 'classic',
      selectedEventMode: settings.selectedEventMode || 'standard',
      fergieTimeAnnounced: false,
      decks: {
        chance: chanceDeck,
        community: communityDeck,
      },
      lastDice: { d1: 1, d2: 1, total: 2, isDoubles: false },
      selectedTilePos: 39,
      winnerName: null,
      latestTicker: t('hud.tickerWelcome'),
      gameLog: [],
    };

    this._log('', 'deal', 'log.matchKickoff', { name: this.state.matchName, count: players.length });
    this._notifyUpdate();
    this._emit('onAutoSave', { action: 'create', state: this.state });
    this._prepareTurnStart(false);
  }

  loadSavedMatch(savedMatch) {
    this.destroy();
    const rawBoard = savedMatch.board_state || {};
    const boardState = {};
    for (const key of Object.keys(rawBoard)) {
      boardState[key] = {
        ownerId: rawBoard[key]?.ownerId ?? null,
        upgrades: Number(rawBoard[key]?.upgrades ?? 0),
        mortgaged: Boolean(rawBoard[key]?.mortgaged),
        marqueeSigned: Boolean(rawBoard[key]?.marqueeSigned),
      };
    }

    const players = (savedMatch.players || []).map((p, idx) => ({
      id: p.id ?? idx,
      name: p.name,
      type: p.type || 'human',
      difficulty: p.difficulty || 'Normal',
      token: p.token || 'trophy',
      color: p.color || '#10b981',
      cash: Number(p.cash ?? 0),
      position: Number(p.position ?? 0),
      jailed: Boolean(p.jailed),
      jailTurns: Number(p.jailTurns ?? 0),
      appealCards: Number(p.appealCards ?? 0),
      buffCards: Array.isArray(p.buffCards) ? p.buffCards.slice() : [],
      scoutPackUsedThisTurn: Boolean(p.scoutPackUsedThisTurn),
      loanTaken: Boolean(p.loanTaken),
      loanLapsRemaining: Number(p.loanLapsRemaining ?? 0),
      bankrupt: Boolean(p.bankrupt),
      doublesCount: Number(p.doublesCount ?? 0),
      paidRentThisLap: Boolean(p.paidRentThisLap),
      onFire: Boolean(p.onFire),
      rivalId: p.rivalId ?? null,
      rivalTurnsLeft: Number(p.rivalTurnsLeft ?? 0),
      stats: {
        clubsBought: Number(p.stats?.clubsBought || 0),
        rentCollected: Number(p.stats?.rentCollected || 0),
        rentPaid: Number(p.stats?.rentPaid || 0),
        penaltiesWon: Number(p.stats?.penaltiesWon || 0),
        penaltyGoals: Number(p.stats?.penaltyGoals ?? p.stats?.penaltiesWon ?? 0),
        gachaOpened: Number(p.stats?.gachaOpened || 0),
        highestClubOwned: Number(p.stats?.highestClubOwned || 0),
      },
    }));

    const settings = savedMatch.settings || {};
    this.state = {
      matchCode: savedMatch.match_code,
      matchName: savedMatch.match_name || 'Saved Match',
      status: savedMatch.status || 'active',
      turnNumber: Number(savedMatch.turn_number || 1),
      currentTurn: Number(savedMatch.current_turn || 0),
      lastBigMatchTurn: Number(settings.lastBigMatchTurn || 0),
      phase: savedMatch.status === 'finished' ? 'finished' : 'awaiting_roll',
      turnPhase: savedMatch.status === 'finished' ? 'finished' : 'roll_ready',
      isMoving: false,
      isResolvingCard: false,
      activeModal: null,
      hasRolled: false,
      doublesCount: 0,
      players,
      boardState,
      jackpotPot: Number(settings.jackpotPot ?? (settings.jackpotEnabled !== false ? JACKPOT_SEED : 0)),
      settings: {
        startingCash: Number(settings.startingCash || 1500),
        roundLimit: settings.roundLimit !== undefined ? Number(settings.roundLimit) : 0,
        jackpotEnabled: settings.jackpotEnabled !== false,
        penaltyEnabled: settings.penaltyEnabled !== false,
        passCurtainEnabled: settings.passCurtainEnabled !== false,
        selectedBoardTheme: ['standard', 'madrid', 'mu'].includes(settings.selectedBoardTheme)
          ? settings.selectedBoardTheme
          : 'standard',
        selectedDiceSkin: ['classic', 'skull', 'angel_demon'].includes(settings.selectedDiceSkin)
          ? settings.selectedDiceSkin
          : 'classic',
        selectedEventMode: settings.selectedEventMode || 'standard',
      },
      selectedBoardTheme: ['standard', 'madrid', 'mu'].includes(settings.selectedBoardTheme)
        ? settings.selectedBoardTheme
        : 'standard',
      selectedDiceSkin: ['classic', 'skull', 'angel_demon'].includes(settings.selectedDiceSkin)
        ? settings.selectedDiceSkin
        : 'classic',
      selectedEventMode: settings.selectedEventMode || 'standard',
      fergieTimeAnnounced: Boolean(settings.fergieTimeAnnounced),
      decks: settings.decks || {
        chance: shuffleArray(this.cards.filter((c) => normalizeEventDeckKey(c.deck) === 'chance').map((c) => c.id)),
        community: shuffleArray(this.cards.filter((c) => normalizeEventDeckKey(c.deck) === 'community').map((c) => c.id)),
      },
      lastDice: { d1: 1, d2: 1, total: 2, isDoubles: false },
      selectedTilePos: 39,
      winnerName: savedMatch.winner_name || null,
      latestTicker: t('log.resumed', { code: savedMatch.match_code }),
      gameLog: Array.isArray(savedMatch.game_log) ? savedMatch.game_log : [],
    };

    this._notifyUpdate();
    if (this.state.status === 'active') {
      this._prepareTurnStart(false);
    }
  }

  getCurrentPlayer() {
    if (!this.state) return null;
    return this.state.players[this.state.currentTurn] || null;
  }

  getActivePlayers() {
    if (!this.state) return [];
    return this.state.players.filter((p) => !p.bankrupt);
  }

  getOwnedPositions(playerId) {
    if (!this.state) return [];
    return Object.keys(this.state.boardState)
      .map(Number)
      .filter((pos) => this.state.boardState[pos]?.ownerId === playerId)
      .sort((a, b) => a - b);
  }

  getNetWorthBreakdown(player) {
    if (!this.state || !player || player.bankrupt) {
      return { cash: 0, propertyValue: 0, upgradeValue: 0, clubValue: 0, loanDebt: 0, netWorth: 0 };
    }
    let clubValue = 0;
    let upgradeValue = 0;
    for (const pos of this.getOwnedPositions(player.id)) {
      const tile = this.tiles[pos];
      const asset = this.state.boardState[pos];
      if (!tile || !asset) continue;
      clubValue += asset.mortgaged ? tile.mortgage_value : tile.purchase_price;
      upgradeValue += (asset.upgrades || 0) * (tile.upgrade_cost || 0);
    }
    const propertyValue = clubValue + upgradeValue;
    const loanDebt = (player.loanLapsRemaining || 0) * FEDERATION_LOAN_INSTALLMENT;
    const netWorth = player.cash + propertyValue - loanDebt;
    return {
      cash: player.cash,
      clubValue,
      upgradeValue,
      propertyValue,
      loanDebt,
      netWorth,
    };
  }

  calculateNetWorth(player) {
    return this.getNetWorthBreakdown(player).netWorth;
  }

  getRankedStandings() {
    if (!this.state) return [];
    return this.state.players
      .map((player) => {
        const bd = this.getNetWorthBreakdown(player);
        const clubsOwned = this.getOwnedPositions(player.id).length;
        return {
          player,
          clubsOwned,
          ...bd,
        };
      })
      .sort((a, b) => {
        if (a.player.bankrupt !== b.player.bankrupt) {
          return a.player.bankrupt ? 1 : -1;
        }
        if (b.netWorth !== a.netWorth) return b.netWorth - a.netWorth;
        if (b.cash !== a.cash) return b.cash - a.cash;
        if (b.clubsOwned !== a.clubsOwned) return b.clubsOwned - a.clubsOwned;
        return a.player.id - b.player.id;
      });
  }

  getMatchHighlights() {
    if (!this.state) {
      return { propertyKing: null, penaltyKing: null, topCollector: null };
    }

    let propertyKing = null;
    for (const tile of this.tiles) {
      const asset = this.state.boardState[tile.position];
      if (!asset || asset.ownerId === null || asset.mortgaged) continue;
      const owner = this.state.players[asset.ownerId];
      if (!owner || owner.bankrupt) continue;
      const rentMeta = this.getTileDisplayRent(tile, asset);
      const rentValue = rentMeta?.kind === 'fixed'
        ? rentMeta.amount
        : rentMeta?.kind === 'multiplier'
          ? rentMeta.multiplier * 7
          : 0;
      if (!propertyKing || rentValue > propertyKing.rent) {
        propertyKing = {
          tilePos: tile.position,
          clubName: getLocalizedTile(tile).short_name,
          rent: rentValue,
          ownerName: owner.name,
          ownerColor: owner.color,
        };
      }
    }

    let penaltyKing = null;
    let topCollector = null;
    for (const p of this.state.players) {
      const goals = Number(p.stats?.penaltyGoals ?? p.stats?.penaltiesWon ?? 0);
      if (!penaltyKing || goals > penaltyKing.goals) {
        penaltyKing = {
          playerId: p.id,
          name: p.name,
          color: p.color,
          goals,
        };
      }
      const clubs = this.getOwnedPositions(p.id).length;
      const packs = Number(p.stats?.gachaOpened || 0);
      const score = clubs + packs;
      if (!topCollector || score > topCollector.score) {
        topCollector = {
          playerId: p.id,
          name: p.name,
          color: p.color,
          clubs,
          packs,
          score,
        };
      }
    }

    return { propertyKing, penaltyKing, topCollector };
  }

  hasFullGroup(playerId, leagueGroup) {
    if (!leagueGroup || !LEAGUE_GROUPS[leagueGroup]) return false;
    const positions = LEAGUE_GROUPS[leagueGroup].positions;
    return positions.every((pos) => this.state.boardState[pos]?.ownerId === playerId);
  }

  isDerbyActive(ownerId, leagueGroup) {
    if (ownerId === null || ownerId === undefined || !leagueGroup) return false;
    if (leagueGroup === 'hub' || leagueGroup === 'media') return false;
    const group = LEAGUE_GROUPS[leagueGroup];
    if (!group) return false;
    const count = group.positions.filter(
      (pos) => this.state.boardState[pos]?.ownerId === ownerId && !this.state.boardState[pos]?.mortgaged
    ).length;
    return count >= 2;
  }

  getEffectiveUpgradeCost(playerId, tile) {
    const player = this.state?.players[playerId];
    if (!tile || !player) return tile?.upgrade_cost || 0;
    if (player.buffCards?.includes('upgrade_discount')) {
      return Math.floor(tile.upgrade_cost * 0.5);
    }
    return tile.upgrade_cost;
  }

  canUpgradeTile(playerId, pos, cashOverride = null) {
    const tile = this.tiles[pos];
    const asset = this.state.boardState[pos];
    const player = this.state.players[playerId];
    const availableCash = cashOverride !== null ? cashOverride : player?.cash ?? 0;

    if (!tile || !asset || !player) return { ok: false, reason: 'Invalid asset.' };
    if (tile.tile_type !== 'club') return { ok: false, reason: 'Only football clubs can be upgraded.' };
    if (asset.ownerId !== playerId) return { ok: false, reason: 'Not your club.' };
    if (asset.mortgaged) return { ok: false, reason: 'Mortgaged.' };
    if ((asset.upgrades || 0) >= 5) return { ok: false, reason: 'Max Tier (Mega Stadium).' };
    if (!this.hasFullGroup(playerId, tile.league_group)) {
      return { ok: false, reason: `Full ${getLocalizedTile(tile).league_label} group required.` };
    }

    const groupPositions = LEAGUE_GROUPS[tile.league_group].positions;
    if (groupPositions.some((p) => this.state.boardState[p]?.mortgaged)) {
      return { ok: false, reason: 'League group contains mortgaged club.' };
    }

    const minLevel = Math.min(...groupPositions.map((p) => this.state.boardState[p]?.upgrades || 0));
    if ((asset.upgrades || 0) > minLevel) {
      return { ok: false, reason: 'Upgrade evenly across the league.' };
    }

    const cost = this.getEffectiveUpgradeCost(playerId, tile);
    if (availableCash < cost) {
      return { ok: false, reason: t('msg.needUpgradeCash', { cost }) };
    }

    return { ok: true, cost };
  }

  canDowngradeTile(playerId, pos) {
    const tile = this.tiles[pos];
    const asset = this.state.boardState[pos];
    if (!tile || !asset || asset.ownerId !== playerId || tile.tile_type !== 'club') {
      return { ok: false, reason: 'Not an upgradeable club.' };
    }
    if ((asset.upgrades || 0) <= 0) {
      return { ok: false, reason: 'No upgrades.' };
    }
    const groupPositions = LEAGUE_GROUPS[tile.league_group].positions;
    const maxLevel = Math.max(...groupPositions.map((p) => this.state.boardState[p]?.upgrades || 0));
    if ((asset.upgrades || 0) < maxLevel) {
      return { ok: false, reason: 'Sell upgrades evenly.' };
    }
    return { ok: true };
  }

  canMortgageTile(playerId, pos) {
    const tile = this.tiles[pos];
    const asset = this.state.boardState[pos];
    if (!tile || !asset || asset.ownerId !== playerId) {
      return { ok: false, reason: 'Not owner.' };
    }
    if (asset.mortgaged) return { ok: false, reason: 'Already mortgaged.' };

    if (tile.league_group && LEAGUE_GROUPS[tile.league_group] && tile.tile_type === 'club') {
      const anyUpgrades = LEAGUE_GROUPS[tile.league_group].positions.some(
        (p) => (this.state.boardState[p]?.upgrades || 0) > 0
      );
      if (anyUpgrades) {
        return { ok: false, reason: 'Sell upgrades in this league first.' };
      }
    }
    return { ok: true };
  }

  canUnmortgageTile(playerId, pos) {
    const tile = this.tiles[pos];
    const asset = this.state.boardState[pos];
    const player = this.state.players[playerId];
    if (!tile || !asset || !player || asset.ownerId !== playerId) {
      return { ok: false, reason: 'Not owner.' };
    }
    if (!asset.mortgaged) return { ok: false, reason: 'Not mortgaged.' };
    const cost = Math.ceil(tile.mortgage_value * 1.1);
    if (player.cash < cost) {
      return { ok: false, reason: `Need €${cost}M.` };
    }
    return { ok: true, cost };
  }

  selectTile(pos) {
    if (!this.state) return;
    this.state.selectedTilePos = pos;
    this._notifyUpdate();
  }

  upgradeTile(pos) {
    const player = this.getCurrentPlayer();
    if (!player) return false;
    const check = this.canUpgradeTile(player.id, pos);
    if (!check.ok) {
      this._emit('onToast', { message: check.reason, kind: 'warn' });
      return false;
    }
    const tile = this.tiles[pos];
    const asset = this.state.boardState[pos];
    const cost = check.cost;
    const discountIdx = player.buffCards.indexOf('upgrade_discount');
    if (discountIdx >= 0) {
      player.buffCards.splice(discountIdx, 1);
    }

    player.cash -= cost;
    asset.upgrades = (asset.upgrades || 0) + 1;
    this._emitCashDelta(player, -cost);

    soundFX.playCashRegister();
    if (asset.upgrades === 5) {
      soundFX.playCrowdCheer();
    }
    this._log('', 'deal', 'log.upgraded', {
      name: player.name,
      tile: tile.name,
      tilePos: tile.position,
      tier: getLocalizedUpgradeLabel(asset.upgrades),
      tierIdx: asset.upgrades,
      cost,
    });
    this._notifyUpdate();
    return true;
  }

  downgradeTile(pos) {
    const player = this.getCurrentPlayer();
    if (!player) return false;
    const check = this.canDowngradeTile(player.id, pos);
    if (!check.ok) {
      this._emit('onToast', { message: check.reason, kind: 'warn' });
      return false;
    }
    const tile = this.tiles[pos];
    const asset = this.state.boardState[pos];
    const refund = Math.floor(tile.upgrade_cost * 0.5);
    asset.upgrades -= 1;
    player.cash += refund;
    this._emitCashDelta(player, refund);
    soundFX.playCashRegister();
    this._log('', 'normal', 'log.downgraded', {
      name: player.name,
      tile: tile.name,
      tilePos: tile.position,
      refund,
    });
    this._notifyUpdate();
    return true;
  }

  mortgageTile(pos) {
    const player = this.getCurrentPlayer();
    if (!player) return false;
    const check = this.canMortgageTile(player.id, pos);
    if (!check.ok) {
      this._emit('onToast', { message: check.reason, kind: 'warn' });
      return false;
    }
    const tile = this.tiles[pos];
    this.state.boardState[pos].mortgaged = true;
    player.cash += tile.mortgage_value;
    this._emitCashDelta(player, tile.mortgage_value);
    soundFX.playCashRegister();
    this._log('', 'alert', 'log.mortgaged', {
      name: player.name,
      tile: tile.name,
      tilePos: tile.position,
      amt: tile.mortgage_value,
    });
    this._notifyUpdate();
    return true;
  }

  unmortgageTile(pos) {
    const player = this.getCurrentPlayer();
    if (!player) return false;
    const check = this.canUnmortgageTile(player.id, pos);
    if (!check.ok) {
      this._emit('onToast', { message: check.reason, kind: 'warn' });
      return false;
    }
    const tile = this.tiles[pos];
    player.cash -= check.cost;
    this.state.boardState[pos].mortgaged = false;
    this._emitCashDelta(player, -check.cost);
    soundFX.playCashRegister();
    this._log('', 'deal', 'log.unmortgaged', {
      name: player.name,
      tile: tile.name,
      tilePos: tile.position,
      cost: check.cost,
    });
    this._notifyUpdate();
    return true;
  }

  /**
   * A. Gacha Mystery Scout Pack purchase & reward execution.
   */
  purchaseScoutPack(playerId, tier = 'silver', forcedRarity = null) {
    const player = this.state?.players[playerId];
    const cfg = SCOUT_PACK_TIERS[tier];
    if (!player || !cfg || player.scoutPackUsedThisTurn || player.cash < cfg.price) {
      return { ok: false };
    }

    player.cash -= cfg.price;
    player.scoutPackUsedThisTurn = true;
    player.stats.gachaOpened += 1;
    this._emitCashDelta(player, -cfg.price);
    const rarity = forcedRarity || rollScoutPackRarity(tier);

    if (rarity === 'common') {
      player.cash += 40;
      this._emitCashDelta(player, 40);
    } else if (rarity === 'rare') {
      player.buffCards.push('upgrade_discount');
    } else if (rarity === 'epic') {
      const hasEligibleClub = this.getOwnedPositions(player.id).some(
        (pos) => this.tiles[pos]?.tile_type === 'club' && !this.state.boardState[pos]?.marqueeSigned
      );
      if (!hasEligibleClub) {
        player.buffCards.push('marquee_boost');
      }
    } else if (rarity === 'legendary') {
      player.buffCards.push('rent_shield');
      player.cash += 300;
      this._emitCashDelta(player, 300);
      this._triggerBigPayoutJuice(300, 'scout_legendary');
    }

    this._log('', 'deal', 'log.scoutPack', {
      name: player.name,
      pack: tier === 'gold' ? t('scout.goldTitle') : t('scout.silverTitle'),
      rarity: t(`scout.rarity.${rarity}`),
    });
    this._notifyUpdate();
    return { ok: true, rarity };
  }

  applyMarqueeSigning(playerId, pos) {
    const player = this.state?.players[playerId];
    const asset = this.state?.boardState[pos];
    const tile = this.tiles[pos];
    if (!player || !asset || !tile || asset.ownerId !== playerId || tile.tile_type !== 'club' || asset.marqueeSigned) {
      return false;
    }

    asset.marqueeSigned = true;
    const boostIdx = player.buffCards.indexOf('marquee_boost');
    if (boostIdx >= 0) {
      player.buffCards.splice(boostIdx, 1);
    }

    soundFX.playPackWalkout('epic');
    this._log('', 'deal', 'log.marqueeApplied', {
      name: player.name,
      tile: getLocalizedTile(tile).name,
      tilePos: tile.position,
    });
    this._notifyUpdate();
    return true;
  }

  payJailBail() {
    const player = this.getCurrentPlayer();
    if (!player || !player.jailed || this.state.phase !== 'awaiting_roll') return false;
    if (player.cash < JAIL_BAIL_COST) {
      this._emit('onToast', { message: t('msg.noCashBuy'), kind: 'warn' });
      return false;
    }
    player.cash -= JAIL_BAIL_COST;
    this._emitCashDelta(player, -JAIL_BAIL_COST);
    if (this.state.settings.jackpotEnabled) {
      this.state.jackpotPot += JAIL_BAIL_COST;
    }
    player.jailed = false;
    player.jailTurns = 0;
    soundFX.playCashRegister();
    this._log('', 'deal', 'log.bailPaid', { name: player.name, amt: JAIL_BAIL_COST });
    this._notifyUpdate();
    return true;
  }

  useAppealCard() {
    const player = this.getCurrentPlayer();
    if (!player || !player.jailed || player.appealCards <= 0 || this.state.phase !== 'awaiting_roll') return false;
    player.appealCards -= 1;
    player.jailed = false;
    player.jailTurns = 0;
    soundFX.playVarBeep();
    this._log('', 'var', 'log.appealUsed', { name: player.name });
    this._notifyUpdate();
    return true;
  }

  async _maybeTriggerBigMatch() {
    if (!this.state || this.state.status === 'finished') return;
    const turnNum = this.state.turnNumber;
    if (turnNum >= 5 && turnNum % 5 === 0 && this.state.lastBigMatchTurn !== turnNum) {
      this.state.lastBigMatchTurn = turnNum;
      const clubs = this.tiles.filter((tile) => tile.tile_type === 'club');
      if (clubs.length < 2) return;
      const shuffled = shuffleArray(clubs);
      const homeClub = shuffled[0];
      const awayClub = shuffled[1];

      const outcome = await this._emit('onOpenBigMatch', {
        weekNumber: turnNum,
        homeClub,
        awayClub,
        passCurtainEnabled: this.state.settings.passCurtainEnabled,
      });

      if (outcome && Array.isArray(outcome.payouts)) {
        let anyBetWon = false;
        let maxBetWin = 0;
        for (const row of outcome.payouts) {
          const p = this.state.players[row.playerId];
          if (!p || p.bankrupt) continue;
          if (row.won) {
            const netWin = row.payout - row.stake;
            p.cash += netWin;
            this._emitCashDelta(p, netWin);
            anyBetWon = true;
            if (netWin > maxBetWin) maxBetWin = netWin;
          } else {
            this._chargePlayer(p, row.stake, null, 'Big Match Bet');
          }
        }
        if (anyBetWon && maxBetWin > 0) {
          this._triggerBigPayoutJuice(maxBetWin, 'big_match');
        }
        this._log('', 'deal', 'log.bigMatchResult', {
          week: turnNum,
          home: getLocalizedTile(homeClub).short_name,
          hg: outcome.result.hg,
          ag: outcome.result.ag,
          away: getLocalizedTile(awayClub).short_name,
        });
        this._notifyUpdate();
      }
    }
  }

  async _prepareTurnStart(showCurtain) {
    const turnGen = this._turnGeneration;
    if (!this.state || this.state.status === 'finished') return;
    await this._maybeTriggerBigMatch();
    if (turnGen !== this._turnGeneration || !this.state || this.state.status === 'finished') return;

    const player = this.getCurrentPlayer();
    if (!player || player.bankrupt) {
      this.endTurn();
      return;
    }

    const activeHumans = this.state.players.filter((p) => !p.bankrupt && p.type === 'human');
    if (
      showCurtain &&
      player.type === 'human' &&
      activeHumans.length >= 2 &&
      this.state.settings.passCurtainEnabled
    ) {
      this._emit('onShowCurtain', player);
      return;
    }

    if (player.type === 'bot') {
      await this._executeBotTurn(player);
    }
  }

  async _executeBotTurn(bot) {
    const turnGen = this._turnGeneration;
    this._armBotWatchdog(bot, turnGen);
    try {
      await this._delay(650);
      if (
        turnGen !== this._turnGeneration ||
        !this.state ||
        this.state.status !== 'active' ||
        this.getCurrentPlayer()?.id !== bot.id
      ) {
        return;
      }

      if (bot.jailed) {
        const jailDecision = decideBotJailAction(this._aiState(), bot);
        if (jailDecision === 'use_card') {
          this.useAppealCard();
          await this._delay(450);
        } else if (jailDecision === 'pay_bail') {
          this.payJailBail();
          await this._delay(450);
        }
      }

      if (
        turnGen !== this._turnGeneration ||
        !this.state ||
        this.state.status !== 'active' ||
        this.getCurrentPlayer()?.id !== bot.id
      ) {
        return;
      }

      this._botWatchdog?.reset();
      await this.rollTurnDice();
    } catch (err) {
      console.error('[BotTurn]', err);
      if (
        turnGen === this._turnGeneration &&
        this.state &&
        this.state.status === 'active' &&
        this.getCurrentPlayer()?.id === bot.id
      ) {
        this.endTurn({ force: true });
      }
    }
  }

  async rollTurnDice() {
    if (!this.state || this.state.phase !== 'awaiting_roll') return;
    const player = this.getCurrentPlayer();
    if (!player || player.bankrupt) return;

    const turnGen = this._turnGeneration;
    this.state.hasRolled = true;
    this.state.turnPhase = 'resolving';
    this.state.phase = 'rolling';
    this._notifyUpdate();

    try {
      const d1 = rollCryptoDie();
      const d2 = rollCryptoDie();
      const total = d1 + d2;
      const isDoubles = d1 === d2;

      this.state.lastDice = { d1, d2, total, isDoubles };
      soundFX.playDiceRattle();
      this._emit('onAnimateDice', {
        d1,
        d2,
        total,
        isDoubles,
        diceSkin: this.state.settings?.selectedDiceSkin || 'classic',
      });
      await this._delay(820);
      if (turnGen !== this._turnGeneration || !this.state || this.state.status === 'finished') return;

      // Brief 450ms anticipation pause after dice settle before pawn stepping begins
      await this._delay(450);
      if (turnGen !== this._turnGeneration || !this.state || this.state.status === 'finished') return;

      this._log('', isDoubles ? 'deal' : 'normal', 'log.rolled', {
        name: player.name,
        d1,
        d2,
        total,
        isDoubles,
        doubles: isDoubles ? t('log.doublesTag') : '',
      });

      if (player.jailed) {
        if (isDoubles) {
          player.jailed = false;
          player.jailTurns = 0;
          player.doublesCount = 0;
          this.state.doublesCount = 0;
          soundFX.playRefereeWhistle();
          this._log('', 'deal', 'log.doublesEscape', { name: player.name });
          await this._movePlayerSteps(player, total);
          if (turnGen !== this._turnGeneration || !this.state || this.state.status === 'finished' || player.bankrupt) return;
          await this._resolveLanding(player, this.tiles[player.position], total, false);
          return;
        }

        player.jailTurns += 1;
        if (player.jailTurns >= 3) {
          this._log('', 'alert', 'log.jailExpired', { name: player.name, amt: JAIL_BAIL_COST });
          const survived = this._chargePlayer(player, JAIL_BAIL_COST, null, 'Red Card mandatory fine');
          if (!survived) return;
          player.jailed = false;
          player.jailTurns = 0;
          await this._movePlayerSteps(player, total);
          if (turnGen !== this._turnGeneration || !this.state || this.state.status === 'finished' || player.bankrupt) return;
          await this._resolveLanding(player, this.tiles[player.position], total, false);
          return;
        }

        this._log('', 'var', 'log.jailStay', { name: player.name, turns: player.jailTurns });
        this.state.turnPhase = 'action_ready';
        this.state.phase = 'awaiting_end_turn';
        this._notifyUpdate();
        if (player.type === 'bot') {
          await this._finishBotTurn(player, false, turnGen);
        }
        return;
      }

      if (isDoubles) {
        player.doublesCount += 1;
        this.state.doublesCount = player.doublesCount;
        if (player.doublesCount >= 3) {
          soundFX.playRefereeWhistle();
          this._sendPlayerToJail(player, '', 'log.threeDoubles', { name: player.name });
          this.state.turnPhase = 'action_ready';
          this.state.phase = 'awaiting_end_turn';
          this._notifyUpdate();
          if (player.type === 'bot') {
            await this._finishBotTurn(player, false, turnGen);
          }
          return;
        }
      } else {
        player.doublesCount = 0;
        this.state.doublesCount = 0;
      }

      await this._movePlayerSteps(player, total);
      if (turnGen !== this._turnGeneration || !this.state || this.state.status === 'finished' || player.bankrupt) return;
      await this._resolveLanding(player, this.tiles[player.position], total, isDoubles);
    } catch (err) {
      console.error('[rollTurnDice]', err);
      if (
        turnGen === this._turnGeneration &&
        this.state &&
        this.state.status === 'active' &&
        player?.type === 'bot' &&
        this.getCurrentPlayer()?.id === player.id
      ) {
        this.endTurn({ force: true });
      }
    } finally {
      if (
        turnGen === this._turnGeneration &&
        this.state &&
        this.state.status === 'active' &&
        ['rolling', 'moving'].includes(this.state.phase)
      ) {
        this.state.isMoving = false;
        this.state.isResolvingCard = false;
        this.state.activeModal = null;
        if (player?.type === 'bot' && !player.bankrupt && this.getCurrentPlayer()?.id === player.id) {
          this.endTurn({ force: true });
        } else {
          this.state.phase = player && !player.bankrupt ? 'awaiting_end_turn' : 'awaiting_roll';
          this.state.turnPhase = this.state.phase === 'awaiting_roll' ? 'roll_ready' : 'action_ready';
          this._notifyUpdate();
        }
      }
    }
  }

  async _movePlayerSteps(player, steps) {
    this.state.isMoving = true;
    this.state.phase = 'moving';
    this._notifyUpdate();

    const dir = steps >= 0 ? 1 : -1;
    const count = Math.abs(steps);

    try {
      for (let i = 0; i < count; i += 1) {
        const prev = player.position;
        const next = (prev + dir + 40) % 40;
        player.position = next;

        if (dir > 0 && next === 0) {
          this._awardKickOffBonus(player, { checkLapFire: true });

          if (player.loanLapsRemaining > 0) {
            player.loanLapsRemaining -= 1;
            const survived = this._chargePlayer(player, FEDERATION_LOAN_INSTALLMENT, null, 'Dana Talangan Federasi');
            if (!survived) return false;
            if (player.loanLapsRemaining === 0) {
              this._log('', 'deal', 'log.loanCleared', { name: player.name, amt: FEDERATION_LOAN_INSTALLMENT });
              this._checkSoloVictory();
            } else {
              this._log('', 'var', 'log.loanInstallment', {
                name: player.name,
                amt: FEDERATION_LOAN_INSTALLMENT,
                left: player.loanLapsRemaining,
              });
            }
          }
        }

        soundFX.playTokenHop();
        this._emit('onStepHop', { playerId: player.id, position: next });
        this._notifyUpdate();
        await this._delay(280);
      }

      this.state.selectedTilePos = player.position;
      this._notifyUpdate();
      return true;
    } finally {
      if (this.state) {
        this.state.isMoving = false;
      }
    }
  }

  borrowFederationLoan(playerId = null) {
    if (!this.state || this.state.status !== 'active') {
      return { ok: false, message: t('loan.unavailable') };
    }
    if (['rolling', 'moving', 'in_auction', 'in_penalty'].includes(this.state.phase)) {
      return { ok: false, message: t('loan.unavailable') };
    }
    const current = this.getCurrentPlayer();
    const player = playerId !== null ? this.state.players[playerId] : current;
    if (!player || !current || player.id !== current.id || player.bankrupt) {
      return { ok: false, message: t('loan.onlyActive') };
    }
    if (player.loanTaken) {
      return { ok: false, message: t('loan.alreadyUsed') };
    }

    player.loanTaken = true;
    player.loanLapsRemaining = FEDERATION_LOAN_LAPS;
    player.cash += FEDERATION_LOAN_PRINCIPAL;
    this._emitCashDelta(player, FEDERATION_LOAN_PRINCIPAL);
    soundFX.playCashRegister();
    this._emit('onSpeechBubble', { playerId: player.id, key: 'bubble.boss' });
    this._log('', 'deal', 'log.loanBorrowed', {
      name: player.name,
      amt: FEDERATION_LOAN_PRINCIPAL,
      inst: FEDERATION_LOAN_INSTALLMENT,
      laps: FEDERATION_LOAN_LAPS,
    });
    this._notifyUpdate();
    this._emit('onAutoSave', { action: 'save', state: this.state });
    return { ok: true, message: t('loan.borrowedToast', { amt: FEDERATION_LOAN_PRINCIPAL }) };
  }

  repayFederationLoanEarly(playerId = null) {
    if (!this.state || this.state.status !== 'active') {
      return { ok: false, message: t('loan.unavailable') };
    }
    const current = this.getCurrentPlayer();
    const player = playerId !== null ? this.state.players[playerId] : current;
    if (!player || !current || player.id !== current.id || player.bankrupt) {
      return { ok: false, message: t('loan.onlyActive') };
    }
    if (!player.loanLapsRemaining || player.loanLapsRemaining <= 0) {
      return { ok: false, message: t('loan.noDebt') };
    }
    const totalOwed = player.loanLapsRemaining * FEDERATION_LOAN_INSTALLMENT;
    if (player.cash < totalOwed) {
      return { ok: false, message: t('loan.needCashPayoff', { amt: totalOwed }) };
    }

    player.cash -= totalOwed;
    player.loanLapsRemaining = 0;
    this._emitCashDelta(player, -totalOwed);
    soundFX.playCashRegister();
    this._log('', 'deal', 'log.loanCleared', { name: player.name, amt: totalOwed });
    this._notifyUpdate();
    this._checkSoloVictory();
    return { ok: true, message: t('loan.clearedToast') };
  }

  _checkSoloVictory() {
    if (!this.state || this.state.status === 'finished') return false;
    const remaining = this.getActivePlayers();
    if (remaining.length === 1 && (remaining[0].loanLapsRemaining || 0) <= 0) {
      this._finishMatch(remaining[0], t('victory.reasonLastStanding'));
      return true;
    }
    return this._checkTargetWealthVictory();
  }

  _checkTargetWealthVictory() {
    if (!this.state || this.state.status === 'finished') return false;
    const roundLimit = Number(this.state.settings?.roundLimit || 0);
    if (roundLimit !== 0) return false;
    for (const p of this.getActivePlayers()) {
      if ((p.loanLapsRemaining || 0) <= 0 && this.calculateNetWorth(p) >= TARGET_WEALTH_GOAL) {
        this._finishMatch(p, t('victory.reasonTargetWealth'));
        return true;
      }
    }
    return false;
  }

  _sendPlayerToJail(player, fallbackText, i18nKey = null, i18nParams = null) {
    player.position = 10;
    player.jailed = true;
    player.jailTurns = 0;
    player.doublesCount = 0;
    this.state.selectedTilePos = 10;
    this._emit('onSpeechBubble', { playerId: player.id, key: 'bubble.redCard' });
    this._log(fallbackText, 'alert', i18nKey, i18nParams);
  }

  async _handleVarTaxOrJailGamble(player, mode, amount, title) {
    if (player.type === 'bot') {
      if (!decideBotVarGamble(player)) {
        return { gambled: false, won: false };
      }
      const won = Math.random() < 0.5;
      this._log('', won ? 'deal' : 'alert', won ? 'log.varGambleWin' : 'log.varGambleLose', {
        name: player.name,
        reason: title,
        amt: mode === 'tax' ? amount * 2 : 100,
      });
      return { gambled: true, won };
    }

    const res = await this._emit('onOpenVarRoulette', { player, mode, amount, title });
    if (res?.gambled) {
      this._log('', res.won ? 'deal' : 'alert', res.won ? 'log.varGambleWin' : 'log.varGambleLose', {
        name: player.name,
        reason: title,
        amt: mode === 'tax' ? amount * 2 : 100,
      });
    }
    return res || { gambled: false, won: false };
  }

  async _runFreeKickChallenge(player) {
    const res = await this._emit('onOpenFreeKick', {
      player,
      jackpotPot: this.state.jackpotPot,
    });
    if (!res) return;

    if (res.delta > 0) {
      player.cash += res.delta;
      player.stats.penaltyGoals += 1;
      this._emitCashDelta(player, res.delta);
      this._triggerBigPayoutJuice(res.delta, 'freekick');
      if (res.zone === 'gold') {
        this.state.jackpotPot = this.state.settings.jackpotEnabled ? JACKPOT_SEED : 0;
      } else if (res.zone === 'green') {
        this.state.jackpotPot = this.state.settings.jackpotEnabled
          ? Math.max(JACKPOT_SEED, Math.floor(this.state.jackpotPot * 0.5))
          : 0;
      }
      this._emit('onSpeechBubble', { playerId: player.id, key: 'bubble.goal' });
      this._log('', 'deal', 'log.freeKickWin', { name: player.name, amt: res.delta });
    } else if (res.delta < 0) {
      const fee = Math.abs(res.delta);
      if (this.state.settings.jackpotEnabled) {
        this.state.jackpotPot += fee;
      }
      this._log('', 'var', 'log.freeKickMiss', { name: player.name });
      this._chargePlayer(player, fee, null, 'Free-Kick Miss');
    }
    this._notifyUpdate();
  }

  async _resolveLanding(player, tile, diceTotal, bonusTurnEligible) {
    if (!this.state || this.state.status === 'finished' || !player || player.bankrupt || !tile) return;

    let handledNextState = false;
    try {
      switch (tile.tile_type) {
        case 'start':
        case 'jail':
          break;

        case 'tax': {
          const taxAmt = tile.rent_base || 100;
          const locName = getLocalizedTile(tile).name;
          const gamble = await this._handleVarTaxOrJailGamble(player, 'tax', taxAmt, locName);

          if (gamble.gambled && gamble.won) {
            this._emit('onSpeechBubble', { playerId: player.id, key: 'bubble.lucky' });
            this._notifyUpdate();
            break;
          }
          const finalTax = gamble.gambled && !gamble.won ? taxAmt * 2 : taxAmt;
          if (this.state.settings.jackpotEnabled) {
            this.state.jackpotPot += finalTax;
          }
          soundFX.playVarBeep();
          this._log('', 'alert', 'log.paidTax', {
            name: player.name,
            amt: finalTax,
            tile: locName,
            tilePos: tile.position,
          });
          if (!this._chargePlayer(player, finalTax, null, tile.name)) {
            handledNextState = true;
            return;
          }
          break;
        }

        case 'go_to_jail': {
          soundFX.playRefereeWhistle();
          const locName = getLocalizedTile(tile).name;
          const gamble = await this._handleVarTaxOrJailGamble(player, 'jail', 100, locName);
          if (gamble.gambled && gamble.won) {
            this._emit('onSpeechBubble', { playerId: player.id, key: 'bubble.lucky' });
            this._notifyUpdate();
            break;
          }
          this._sendPlayerToJail(player, '', 'log.varRedCard', { name: player.name });
          bonusTurnEligible = false;
          if (gamble.gambled && !gamble.won) {
            if (this.state.settings.jackpotEnabled) {
              this.state.jackpotPot += 100;
            }
            if (!this._chargePlayer(player, 100, null, 'VAR Appeal Rejected Fine')) {
              handledNextState = true;
              return;
            }
          }
          break;
        }

        case 'free_parking': {
          if (this.state.settings.penaltyEnabled) {
            await this._runFreeKickChallenge(player);
            if (player.bankrupt) {
              handledNextState = true;
              return;
            }
          } else if (this.state.settings.jackpotEnabled && this.state.jackpotPot > 0) {
            const pot = this.state.jackpotPot;
            player.cash += pot;
            this._emitCashDelta(player, pot);
            this.state.jackpotPot = JACKPOT_SEED;
            soundFX.playCrowdCheer();
            this._log('', 'deal', 'log.claimedPot', { name: player.name, amt: pot });
          }
          break;
        }

        case 'chance':
        case 'var':
        case 'community':
        case 'federation':
        case 'ruang_ganti':
        case 'dressing_room': {
          const deckName = normalizeEventDeckKey(tile.tile_type);
          const card = this._drawEventCard(deckName);
          if (card) {
            this._botWatchdog?.reset();
            this.state.isResolvingCard = true;
            this.state.activeModal = 'event_card';
            try {
              await this._emit('onShowEventCard', { card, player });
            } catch (modalErr) {
              console.error('[EventCardModal]', modalErr);
            } finally {
              if (this.state) {
                this.state.isResolvingCard = false;
                this.state.activeModal = null;
              }
            }
            this._botWatchdog?.reset();
            const delegated = await this._applyEventCard(player, card, diceTotal, bonusTurnEligible);
            if (delegated || player.bankrupt || this.state.status === 'finished') {
              handledNextState = true;
              return;
            }
          }
          break;
        }

        case 'club':
        case 'transport':
        case 'stadium_utility': {
          const asset = this.state.boardState[tile.position];

          // E. Free-Kick Timing Bar on Iconic Stadiums when unowned or owned by active player
          if (
            tile.tile_type === 'transport' &&
            this.state.settings.penaltyEnabled &&
            (asset.ownerId === null || asset.ownerId === player.id)
          ) {
            await this._runFreeKickChallenge(player);
            if (player.bankrupt) {
              handledNextState = true;
              return;
            }
          }

          if (asset.ownerId === null) {
            if (player.type === 'human') {
              this.state.phase = 'awaiting_buy_decision';
              this._pendingBonusTurn = bonusTurnEligible;
              this._notifyUpdate();
              handledNextState = true;
              return;
            }

            await this._delay(450);
            if (decideBotPurchase(this._aiState(), player, tile)) {
              this._completePurchase(player, tile);
            } else {
              this._log('', 'var', 'log.declinedAuction', {
                name: player.name,
                tile: getLocalizedTile(tile).name,
                tilePos: tile.position,
              });
              await this.startAuction(tile.position, bonusTurnEligible);
              handledNextState = true;
              return;
            }
          } else if (asset.ownerId !== player.id) {
            const owner = this.state.players[asset.ownerId];
            if (owner && !owner.bankrupt && !asset.mortgaged) {
              const rent = this._calculateRent(tile, asset, owner.id, diceTotal);
              const isDerby = tile.tile_type === 'club' && this.isDerbyActive(owner.id, tile.league_group);
              const isRivalLanding = player.rivalId === owner.id && (player.rivalTurnsLeft || 0) > 0;
              const revengeBonus = isRivalLanding ? Math.max(80, Math.round(rent * 0.5)) : 0;

              // Check Ballon d'Or Rent Immunity Shield first
              const shieldIdx = player.buffCards.indexOf('rent_shield');
              if (shieldIdx >= 0) {
                player.buffCards.splice(shieldIdx, 1);
                soundFX.playVarBeep();
                this._emit('onSpeechBubble', { playerId: player.id, key: 'bubble.shield' });
                this._log('', 'deal', 'log.shieldBlocked', {
                  name: player.name,
                  amt: rent,
                  tile: getLocalizedTile(tile).name,
                  tilePos: tile.position,
                });
                this._emit('onToast', {
                  message: t('log.shieldBlocked', { name: player.name, amt: rent, tile: getLocalizedTile(tile).short_name }),
                  kind: 'info',
                });
                this._notifyUpdate();
                break;
              }

              // D. Adu Penalti Sudden Death (rent >= €100M) OR Balas Dendam Penalti (Rival target!)
              let finalRent = rent;
              if (rent >= 100 || isRivalLanding) {
                if (player.type === 'human') {
                  const sd = await this._emit('onOpenSuddenDeath', {
                    shooter: player,
                    owner,
                    tile,
                    rent,
                    isRevenge: isRivalLanding,
                    revengeBonus,
                    passCurtainEnabled: this.state.settings.passCurtainEnabled,
                  });
                  if (sd?.challenged) {
                    finalRent = sd.amountOwed;
                    if (sd.scored) {
                      player.stats.penaltyGoals += 1;
                      if (isRivalLanding) {
                        player.cash += revengeBonus;
                        this._emitCashDelta(player, revengeBonus);
                        player.rivalId = null;
                        player.rivalTurnsLeft = 0;
                        this._triggerBigPayoutJuice(revengeBonus, 'revenge');
                        this._log('', 'deal', 'log.revengeGoal', {
                          name: player.name,
                          owner: owner.name,
                          bonus: revengeBonus,
                        });
                      } else {
                        this._triggerBigPayoutJuice(rent, 'sd_penalty');
                      }
                    }
                    if (!isRivalLanding || !sd.scored) {
                      this._log(
                        '',
                        sd.scored ? 'deal' : 'alert',
                        sd.scored ? 'log.sdPenaltyWin' : 'log.sdPenaltyLose',
                        {
                          name: player.name,
                          tile: getLocalizedTile(tile).name,
                          tilePos: tile.position,
                          amt: finalRent,
                          owner: owner.name,
                        }
                      );
                    }
                  }
                } else if (isRivalLanding || decideBotSuddenDeathChallenge(player, rent)) {
                  const dirs = ['left', 'center', 'right'];
                  const shotDir = dirs[Math.floor(Math.random() * dirs.length)];
                  const keeperDir = dirs[Math.floor(Math.random() * dirs.length)];
                  const scored = shotDir !== keeperDir;
                  finalRent = scored ? 0 : Math.round(rent * 1.5);
                  if (scored) {
                    player.stats.penaltyGoals += 1;
                    if (isRivalLanding) {
                      player.cash += revengeBonus;
                      this._emitCashDelta(player, revengeBonus);
                      player.rivalId = null;
                      player.rivalTurnsLeft = 0;
                      this._triggerBigPayoutJuice(revengeBonus, 'revenge');
                      this._log('', 'deal', 'log.revengeGoal', {
                        name: player.name,
                        owner: owner.name,
                        bonus: revengeBonus,
                      });
                    } else {
                      this._triggerBigPayoutJuice(rent, 'sd_penalty');
                    }
                  }
                  if (!isRivalLanding || !scored) {
                    this._log(
                      '',
                      scored ? 'deal' : 'alert',
                      scored ? 'log.sdPenaltyWin' : 'log.sdPenaltyLose',
                      {
                        name: player.name,
                        tile: getLocalizedTile(tile).name,
                        tilePos: tile.position,
                        amt: finalRent,
                        owner: owner.name,
                      }
                    );
                  }
                }
              }

              if (finalRent > 0) {
                if (finalRent >= 100) {
                  this._emit('onSpeechBubble', { playerId: player.id, key: 'bubble.ouch' });
                }
                this._log('', 'alert', 'log.paidRent', {
                  name: player.name,
                  owner: owner.name,
                  tile: getLocalizedTile(tile).name,
                  tilePos: tile.position,
                  amt: finalRent,
                });
                const survived = this._chargePlayer(player, finalRent, owner.id, `${tile.name} rent`);
                if (!survived) {
                  handledNextState = true;
                  return;
                }
                if (finalRent >= 120 && !player.bankrupt && !owner.bankrupt) {
                  player.rivalId = owner.id;
                  player.rivalTurnsLeft = 3;
                  this._log('', 'var', 'log.rivalryMarked', {
                    name: player.name,
                    rival: owner.name,
                  });
                }
                if (finalRent >= 150 || isDerby) {
                  this._triggerBigPayoutJuice(finalRent, isDerby ? 'derby_rent' : 'high_rent');
                }
              }
            } else if (asset.mortgaged) {
              this._log('', 'normal', 'log.mortgagedVisit', {
                tile: getLocalizedTile(tile).name,
                tilePos: tile.position,
              });
            }
          }
          break;
        }

        default:
          break;
      }

      handledNextState = true;
      await this._afterLandingResolved(player, bonusTurnEligible);
    } catch (err) {
      console.error('[ResolveLanding]', err);
    } finally {
      if (!handledNextState && this.state && this.state.status === 'active' && !player.bankrupt && this.state.phase === 'moving') {
        await this._afterLandingResolved(player, false);
      }
    }
  }

  async _afterLandingResolved(player, bonusTurnEligible) {
    if (!this.state || this.state.status === 'finished' || player.bankrupt) return;
    if (this._checkTargetWealthVictory()) return;

    this.state.isMoving = false;
    this.state.isResolvingCard = false;
    this.state.activeModal = null;

    if (bonusTurnEligible && !player.jailed) {
      this.state.hasRolled = false;
      this.state.turnPhase = 'roll_ready';
      this.state.phase = 'awaiting_roll';
      this._log('', 'deal', 'log.bonusRoll', { name: player.name });
      this._notifyUpdate();
      if (player.type === 'bot') {
        await this._executeBotTurn(player);
      }
      return;
    }

    this.state.turnPhase = 'action_ready';
    this.state.phase = 'awaiting_end_turn';
    this._notifyUpdate();

    if (player.type === 'bot') {
      await this._finishBotTurn(player, false);
    }
  }

  async _finishBotTurn(bot, canRollAgain, expectedTurnGen = this._turnGeneration) {
    if (!this.state || this.state.status === 'finished' || bot.bankrupt) return;
    this._botWatchdog?.reset();
    try {
      await this._delay(450);
      if (expectedTurnGen !== this._turnGeneration || !this.state || this.state.status !== 'active' || this.getCurrentPlayer()?.id !== bot.id) {
        return;
      }

      // Bot Gacha Scout Pack
      const packTier = decideBotScoutPack(this._aiState(), bot);
      if (packTier) {
        const packRes = this.purchaseScoutPack(bot.id, packTier);
        if (packRes.ok && (packRes.rarity === 'epic' || bot.buffCards.includes('marquee_boost'))) {
          const bestPos = pickBotMarqueeClub(this._aiState(), bot);
          if (bestPos !== null) {
            this.applyMarqueeSigning(bot.id, bestPos);
          }
        }
        await this._delay(250);
      }

      const mgmtActions = decideBotManagementActions(this._aiState(), bot, {
        getOwnedPositions: (id) => this.getOwnedPositions(id),
        canUpgradeTile: (id, pos, cash) => this.canUpgradeTile(id, pos, cash),
      });

      for (const act of mgmtActions) {
        if (expectedTurnGen !== this._turnGeneration || !this.state || this.state.status !== 'active' || this.getCurrentPlayer()?.id !== bot.id) {
          return;
        }
        if (act.type === 'unmortgage') this.unmortgageTile(act.pos);
        if (act.type === 'upgrade') this.upgradeTile(act.pos);
        await this._delay(240);
      }
    } catch (err) {
      console.error('[FinishBotTurn]', err);
    } finally {
      if (
        !canRollAgain &&
        expectedTurnGen === this._turnGeneration &&
        this.state &&
        this.state.status === 'active' &&
        this.getCurrentPlayer()?.id === bot.id
      ) {
        await this._delay(350);
        if (
          expectedTurnGen === this._turnGeneration &&
          this.state &&
          this.state.status === 'active' &&
          this.getCurrentPlayer()?.id === bot.id
        ) {
          this.endTurn({ force: true });
        }
      }
    }
  }

  _calculateRent(tile, asset, ownerId, diceTotal) {
    if (tile.tile_type === 'club') {
      const tier = asset.upgrades || 0;
      let rent = tile.rent_tiers[tier] || tile.rent_base;
      if (tier === 0 && this.hasFullGroup(ownerId, tile.league_group)) {
        const groupHasMortgaged = LEAGUE_GROUPS[tile.league_group].positions.some(
          (p) => this.state.boardState[p]?.mortgaged
        );
        if (!groupHasMortgaged) {
          rent *= 2;
        }
      }
      if (this.isDerbyActive(ownerId, tile.league_group)) {
        rent = Math.round(rent * 1.25);
      }
      if (asset.marqueeSigned) {
        rent = Math.round(rent * 1.3);
      }
      if (this.isFergieTime()) {
        rent *= 2;
      }
      return rent;
    }

    if (tile.tile_type === 'transport') {
      const ownedHubs = LEAGUE_GROUPS.hub.positions.filter(
        (p) => this.state.boardState[p]?.ownerId === ownerId && !this.state.boardState[p]?.mortgaged
      ).length;
      let rent = tile.rent_tiers[Math.max(0, ownedHubs - 1)] || 25;
      if (this.isFergieTime()) {
        rent *= 2;
      }
      return rent;
    }

    if (tile.tile_type === 'stadium_utility') {
      const ownedMedia = LEAGUE_GROUPS.media.positions.filter(
        (p) => this.state.boardState[p]?.ownerId === ownerId && !this.state.boardState[p]?.mortgaged
      ).length;
      const multiplier = ownedMedia >= 2 ? 10 : 4;
      let rent = Math.max(1, diceTotal) * multiplier;
      if (this.isFergieTime()) {
        rent *= 2;
      }
      return rent;
    }

    return 0;
  }

  getEffectiveClubTierRent(tile, asset, tierIdx) {
    if (!tile || tile.tile_type !== 'club') return 0;
    let rent = tile.rent_tiers[tierIdx] || tile.rent_base;
    if (asset && asset.ownerId !== null) {
      if (this.isDerbyActive(asset.ownerId, tile.league_group)) {
        if (tierIdx === 0 && this.hasFullGroup(asset.ownerId, tile.league_group)) {
          rent *= 2;
        }
        rent = Math.round(rent * 1.25);
      }
      if (asset.marqueeSigned) {
        rent = Math.round(rent * 1.3);
      }
      if (this.isFergieTime()) {
        rent *= 2;
      }
    }
    return rent;
  }

  getTileDisplayRent(tile, asset) {
    if (!tile || !asset || asset.ownerId === null || asset.mortgaged) {
      return null;
    }
    if (tile.tile_type === 'club' || tile.tile_type === 'transport') {
      const rent = this._calculateRent(tile, asset, asset.ownerId, 7);
      return { kind: 'fixed', amount: rent };
    }
    if (tile.tile_type === 'stadium_utility') {
      const ownedMedia = LEAGUE_GROUPS.media.positions.filter(
        (p) => this.state.boardState[p]?.ownerId === asset.ownerId && !this.state.boardState[p]?.mortgaged
      ).length;
      return { kind: 'multiplier', multiplier: ownedMedia >= 2 ? 10 : 4 };
    }
    return null;
  }

  _completePurchase(player, tile, customPrice = null) {
    const price = customPrice !== null ? customPrice : tile.purchase_price;
    if (player.cash < price) return false;
    player.cash -= price;
    player.stats.clubsBought += 1;
    this._syncHighestClubOwned(player, tile);
    this._emitCashDelta(player, -price);
    this.state.boardState[tile.position].ownerId = player.id;
    soundFX.playCashRegister();
    const isDerby = tile.tile_type === 'club' && this.isDerbyActive(player.id, tile.league_group);
    this._emit('onSpeechBubble', { playerId: player.id, key: isDerby ? 'bubble.derby' : 'bubble.boss' });
    this._log('', 'deal', 'log.bought', {
      name: player.name,
      tile: getLocalizedTile(tile).name,
      tilePos: tile.position,
      amt: price,
    });
    this._notifyUpdate();
    return true;
  }

  async buyCurrentTile() {
    if (!this.state || this.state.phase !== 'awaiting_buy_decision') return;
    const player = this.getCurrentPlayer();
    const tile = this.tiles[player.position];
    if (!this._completePurchase(player, tile)) {
      this._emit('onToast', { message: t('msg.noCashBuy'), kind: 'error' });
      return;
    }
    const bonus = Boolean(this._pendingBonusTurn);
    this._pendingBonusTurn = false;
    await this._afterLandingResolved(player, bonus);
  }

  async declineAndAuctionCurrentTile() {
    if (!this.state || this.state.phase !== 'awaiting_buy_decision') return;
    const player = this.getCurrentPlayer();
    const tile = this.tiles[player.position];
    const bonus = Boolean(this._pendingBonusTurn);
    this._pendingBonusTurn = false;
    this._log('', 'var', 'log.declinedAuction', {
      name: player.name,
      tile: getLocalizedTile(tile).name,
      tilePos: tile.position,
    });
    await this.startAuction(tile.position, bonus);
  }

  /**
   * F. Blind Auction / Lelang Gelap (Sealed-Bid Auction)
   */
  async startAuction(tilePos, bonusTurnAfter = false) {
    const tile = this.tiles[tilePos];
    const activePlayers = this.getActivePlayers();
    if (!tile || activePlayers.length === 0) return;

    this.state.phase = 'in_auction';
    this.state.activeModal = 'blind_auction';
    this._clearBotWatchdog();
    this._notifyUpdate();

    const result = await this._emit('onOpenBlindAuction', { tile });
    if (this.state) {
      this.state.activeModal = null;
    }
    if (result && result.winnerId !== null && result.winnerId !== undefined) {
      const winner = this.state.players[result.winnerId];
      if (winner) {
        this._completePurchase(winner, tile, result.amount);
        this._log('', 'deal', 'log.blindWin', {
          name: winner.name,
          tile: getLocalizedTile(tile).name,
          tilePos: tile.position,
          amt: result.amount,
        });
      }
    } else {
      this._log('', 'normal', 'log.auctionNoBids', {
        tile: getLocalizedTile(tile).name,
        tilePos: tile.position,
      });
    }

    const currentPlayer = this.getCurrentPlayer();
    if (currentPlayer?.type === 'bot' && this.state?.status === 'active') {
      this._armBotWatchdog(currentPlayer, this._turnGeneration);
    }
    await this._afterLandingResolved(currentPlayer, bonusTurnAfter);
  }

  _drawEventCard(deckName) {
    const normalizedDeck = normalizeEventDeckKey(deckName);
    if (!this.state.decks) {
      this.state.decks = { chance: [], community: [] };
    }

    const poolFromCards = this.cards.filter((c) => normalizeEventDeckKey(c.deck) === normalizedDeck);
    const fallbackPool = FALLBACK_CARDS.filter((c) => normalizeEventDeckKey(c.deck) === normalizedDeck);
    const activePool = poolFromCards.length > 0 ? poolFromCards : fallbackPool;

    let queue = this.state.decks[normalizedDeck];
    if (!Array.isArray(queue) || queue.length === 0) {
      queue = shuffleArray(activePool.map((c) => c.id));
      this.state.decks[normalizedDeck] = queue;
    }

    const cardId = queue.shift();
    let card = activePool.find((c) => c.id === cardId) || fallbackPool.find((c) => c.id === cardId) || null;
    if (!card) {
      queue = shuffleArray(activePool.map((c) => c.id));
      this.state.decks[normalizedDeck] = queue;
      const retryId = queue.shift();
      card = activePool.find((c) => c.id === retryId) || activePool[0] || fallbackPool[0] || null;
    }

    if (card) {
      this.state.decks[normalizedDeck].push(card.id);
    }
    return card;
  }

  async _applyEventCard(player, card, diceTotal, bonusTurnEligible = false) {
    if (!card || !player || !this.state) return false;
    const locCard = getLocalizedCard(card) || {};
    const isVarDeck = card.deck === 'chance' || card.deck === 'var';
    const deckLabel = isVarDeck ? t('center.deckChance') : t('center.deckCommunity');
    const cardTitle = locCard.title || card.title || deckLabel;
    const cardDesc = locCard.description || card.description || cardTitle;
    this._log(`${deckLabel} (${player.name}): ${cardTitle} — ${cardDesc}`, 'var');

    let delegatedLanding = false;
    const effectType = card.action_type || card.effect_type || '';
    const actionVal = Number(card.action_value || 0);

    try {
      switch (effectType) {
        case 'collect':
        case 'add_money':
          player.cash += actionVal;
          this._emitCashDelta(player, actionVal);
          soundFX.playCashRegister();
          break;

        case 'pay':
        case 'pay_money':
          if (this.state.settings.jackpotEnabled) {
            this.state.jackpotPot += actionVal;
          }
          this._chargePlayer(player, actionVal, null, cardTitle);
          break;

        case 'get_out_of_jail':
          player.appealCards += 1;
          break;

        case 'go_to_jail': {
          soundFX.playRefereeWhistle();
          const gamble = await this._handleVarTaxOrJailGamble(player, 'jail', 100, cardTitle);
          if (gamble.gambled && gamble.won) break;
          this._sendPlayerToJail(player, '', 'log.varRedCard', { name: player.name });
          if (gamble.gambled && !gamble.won) {
            if (this.state.settings.jackpotEnabled) this.state.jackpotPot += 100;
            this._chargePlayer(player, 100, null, cardTitle);
          }
          break;
        }

        case 'move_to': {
          const target = card.target_position ?? 0;
          const steps = (target - player.position + 40) % 40;
          if (steps > 0) {
            const moved = await this._movePlayerSteps(player, steps);
            if (!moved) return true;
          } else if (target === 0) {
            this._awardKickOffBonus(player, { checkLapFire: false });
          }
          if (target !== 0 && target !== 10) {
            delegatedLanding = true;
            await this._resolveLanding(player, this.tiles[player.position], diceTotal, bonusTurnEligible);
          }
          break;
        }

        case 'move_rel':
        case 'move_steps': {
          const moved = await this._movePlayerSteps(player, actionVal);
          if (!moved) return true;
          delegatedLanding = true;
          await this._resolveLanding(player, this.tiles[player.position], diceTotal, bonusTurnEligible);
          break;
        }

        case 'collect_from_all': {
          for (const rival of this.getActivePlayers()) {
            if (rival.id === player.id) continue;
            this._chargePlayer(rival, actionVal, player.id, cardTitle);
          }
          break;
        }

        case 'pay_all': {
          for (const rival of this.getActivePlayers()) {
            if (rival.id === player.id) continue;
            const ok = this._chargePlayer(player, actionVal, rival.id, cardTitle);
            if (!ok) break;
          }
          break;
        }

        case 'pay_per_upgrade':
        case 'facility_repair': {
          let totalFee = 0;
          for (const pos of this.getOwnedPositions(player.id)) {
            const upgrades = this.state.boardState[pos]?.upgrades || 0;
            if (upgrades === 5) {
              totalFee += actionVal + 75;
            } else {
              totalFee += upgrades * actionVal;
            }
          }
          if (totalFee > 0) {
            if (this.state.settings.jackpotEnabled) {
              this.state.jackpotPot += totalFee;
            }
            this._chargePlayer(player, totalFee, null, cardTitle);
          }
          break;
        }

        case 'penalty_shootout': {
          if (this.state.settings.penaltyEnabled) {
            await this._triggerPenaltyShootout(player, actionVal || 150, cardTitle);
          } else {
            const half = Math.round((actionVal || 150) * 0.5);
            player.cash += half;
            this._emitCashDelta(player, half);
            soundFX.playCashRegister();
          }
          break;
        }

        default:
          break;
      }
    } catch (err) {
      console.error('[ApplyEventCard]', err);
    }

    this._notifyUpdate();
    return delegatedLanding;
  }

  async _triggerPenaltyShootout(player, prizeAmount, contextTitle) {
    if (player.type === 'bot') {
      const shooterZone = decideBotPenaltyZone();
      const keeperZone = decideBotPenaltyZone();
      const scored = shooterZone !== keeperZone;
      if (scored) {
        player.cash += prizeAmount;
        player.stats.penaltiesWon += 1;
        player.stats.penaltyGoals += 1;
        this._emitCashDelta(player, prizeAmount);
        this._triggerBigPayoutJuice(prizeAmount, 'penalty_card');
        soundFX.playPenaltyOutcome(true);
        this._log('', 'deal', 'log.penaltyGoal', { name: player.name, amt: prizeAmount });
      } else {
        soundFX.playPenaltyOutcome(false);
        this._log('', 'var', 'log.penaltySaved', { name: player.name });
      }
      this._notifyUpdate();
      return;
    }

    this.state.phase = 'in_penalty';
    this._notifyUpdate();
    const result = await this._emit('onOpenPenalty', { player, prizeAmount, contextTitle });
    if (result?.scored) {
      player.cash += prizeAmount;
      player.stats.penaltiesWon += 1;
      player.stats.penaltyGoals += 1;
      this._emitCashDelta(player, prizeAmount);
      this._triggerBigPayoutJuice(prizeAmount, 'penalty_card');
      this._log('', 'deal', 'log.penaltyGoal', { name: player.name, amt: prizeAmount });
    } else {
      this._log('', 'var', 'log.penaltySaved', { name: player.name });
    }
    this._notifyUpdate();
  }

  _chargePlayer(payer, amount, creditorId = null, reason = 'Fee') {
    if (amount <= 0) return true;

    if (creditorId !== null && creditorId !== payer.id) {
      payer.paidRentThisLap = true;
      payer.onFire = false;
    }

    payer.cash -= amount;
    payer.stats.rentPaid += amount;
    this._emitCashDelta(payer, -amount);

    if (payer.cash < 0) {
      this._autoLiquidate(payer);
    }

    if (payer.cash >= 0) {
      if (creditorId !== null && this.state.players[creditorId]) {
        this.state.players[creditorId].cash += amount;
        this.state.players[creditorId].stats.rentCollected += amount;
        this._emitCashDelta(this.state.players[creditorId], amount);
        soundFX.playCashRegister();
      }
      this._notifyUpdate();
      return true;
    }

    const availablePayout = Math.max(0, amount + payer.cash);
    if (creditorId !== null && this.state.players[creditorId] && availablePayout > 0) {
      this.state.players[creditorId].cash += availablePayout;
      this.state.players[creditorId].stats.rentCollected += availablePayout;
      this._emitCashDelta(this.state.players[creditorId], availablePayout);
    }

    this._declareBankruptcy(payer, creditorId, reason);
    return false;
  }

  _autoLiquidate(player) {
    const owned = this.getOwnedPositions(player.id);

    let soldSomething = true;
    while (player.cash < 0 && soldSomething) {
      soldSomething = false;
      for (const pos of owned) {
        if (this.canDowngradeTile(player.id, pos).ok) {
          this.downgradeTile(pos);
          soldSomething = true;
          if (player.cash >= 0) break;
        }
      }
    }

    for (const pos of owned) {
      if (player.cash >= 0) break;
      if (this.canMortgageTile(player.id, pos).ok) {
        this.mortgageTile(pos);
      }
    }
  }

  _declareBankruptcy(player, creditorId, reason) {
    player.cash = 0;
    player.bankrupt = true;
    soundFX.playRefereeWhistle();

    const owned = this.getOwnedPositions(player.id);
    for (const pos of owned) {
      const asset = this.state.boardState[pos];
      asset.upgrades = 0;
      asset.marqueeSigned = false;
      if (creditorId !== null && this.state.players[creditorId] && !this.state.players[creditorId].bankrupt) {
        asset.ownerId = creditorId;
        this._syncHighestClubOwned(this.state.players[creditorId], this.tiles[pos]);
      } else {
        asset.ownerId = null;
        asset.mortgaged = false;
      }
    }

    if (creditorId !== null && this.state.players[creditorId]) {
      this.state.players[creditorId].appealCards += player.appealCards;
    }
    player.appealCards = 0;
    player.buffCards = [];

    this._log('', 'alert', 'log.bankrupt', { name: player.name, reason });

    const remaining = this.getActivePlayers();
    if (remaining.length === 1) {
      if ((remaining[0].loanLapsRemaining || 0) > 0) {
        this._log('', 'alert', 'log.victoryBlockedByLoan', {
          name: remaining[0].name,
          laps: remaining[0].loanLapsRemaining,
        });
        this._notifyUpdate();
        if (this.getCurrentPlayer()?.id === player.id) {
          this.endTurn();
        }
      } else {
        this._finishMatch(remaining[0], t('victory.reasonLastStanding'));
      }
    } else if (remaining.length === 0) {
      this.state.status = 'finished';
      this.state.phase = 'finished';
      this._notifyUpdate();
    } else {
      this._notifyUpdate();
      if (this.getCurrentPlayer()?.id === player.id) {
        this.endTurn();
      }
    }
  }

  _finishMatch(winner, winReason) {
    this._turnGeneration += 1;
    this._clearBotWatchdog();
    this.state.status = 'finished';
    this.state.phase = 'finished';
    this.state.turnPhase = 'finished';
    this.state.isMoving = false;
    this.state.isResolvingCard = false;
    this.state.activeModal = null;
    this.state.winnerName = winner.name;

    soundFX.playCrowdCheer();
    this._log('', 'deal', 'log.champion', {
      name: winner.name,
      match: this.state.matchName,
      reason: winReason,
    });
    this._notifyUpdate();
    this._emit('onAutoSave', { action: 'finish', state: this.state });
    this._emit('onMatchFinished', {
      winner,
      winReason,
      totalWealth: this.calculateNetWorth(winner),
      clubsOwned: this.getOwnedPositions(winner.id).length,
      turnsPlayed: this.state.turnNumber,
      roundLimit: Number(this.state.settings?.roundLimit || 0),
      matchCode: this.state.matchCode,
      matchName: this.state.matchName,
      standings: this.getRankedStandings(),
      highlights: this.getMatchHighlights(),
      playerConfigs: this.state.players.map((p) => ({
        name: p.name,
        type: p.type,
        difficulty: p.difficulty,
        token: p.token,
        color: p.color,
      })),
      settings: { ...this.state.settings },
    });
  }

  proposeTrade(offer) {
    const from = this.state.players[offer.fromPlayerId];
    const to = this.state.players[offer.toPlayerId];
    if (!from || !to || from.bankrupt || to.bankrupt || from.id === to.id) {
      return { ok: false, message: t('msg.tradeInvalid') };
    }
    if (from.cash < offer.offerCash || to.cash < offer.requestCash) {
      return { ok: false, message: t('msg.tradeNoCash') };
    }

    const allTraded = [...offer.offerPositions, ...offer.requestPositions];
    for (const pos of allTraded) {
      if ((this.state.boardState[pos]?.upgrades || 0) > 0) {
        return {
          ok: false,
          message: t('msg.tradeSellUpgrades', { tile: getLocalizedTile(this.tiles[pos]).short_name }),
        };
      }
    }

    if (to.type === 'bot') {
      const evalResult = evaluateBotTradeOffer(this._aiState(), to, offer);
      if (!evalResult.accept) {
        this._log(evalResult.reason, 'var');
        this._notifyUpdate();
        return { ok: false, message: evalResult.reason };
      }
    }

    const fromDelta = offer.requestCash - offer.offerCash;
    const toDelta = offer.offerCash - offer.requestCash;
    from.cash += fromDelta;
    to.cash += toDelta;
    this._emitCashDelta(from, fromDelta);
    this._emitCashDelta(to, toDelta);

    for (const pos of offer.offerPositions) {
      this.state.boardState[pos].ownerId = to.id;
      this._syncHighestClubOwned(to, this.tiles[pos]);
    }
    for (const pos of offer.requestPositions) {
      this.state.boardState[pos].ownerId = from.id;
      this._syncHighestClubOwned(from, this.tiles[pos]);
    }

    soundFX.playCashRegister();
    this._log('', 'deal', 'log.tradeDone', {
      from: from.name,
      to: to.name,
      c1: offer.offerPositions.length,
      c2: offer.requestPositions.length,
    });
    this._notifyUpdate();
    return { ok: true, message: t('msg.tradeSigned') };
  }

  endTurn({ force = false } = {}) {
    if (!this.state || this.state.status === 'finished') return;
    if (!force && ['rolling', 'moving', 'in_auction', 'in_penalty'].includes(this.state.phase)) return;

    this._turnGeneration += 1;
    this._clearBotWatchdog();

    const current = this.getCurrentPlayer();
    if (current) {
      current.scoutPackUsedThisTurn = false;
      current.doublesCount = 0;
      if ((current.rivalTurnsLeft || 0) > 0) {
        current.rivalTurnsLeft -= 1;
        if (current.rivalTurnsLeft === 0) {
          current.rivalId = null;
        }
      }
    }

    const totalPlayers = this.state.players.length;
    let nextIdx = this.state.currentTurn;
    for (let i = 0; i < totalPlayers; i += 1) {
      nextIdx = (nextIdx + 1) % totalPlayers;
      if (!this.state.players[nextIdx].bankrupt) {
        break;
      }
    }

    if (this._checkTargetWealthVictory()) return;

    if (nextIdx <= this.state.currentTurn) {
      const roundLimit = Number(this.state.settings?.roundLimit || 0);
      if (roundLimit > 0 && this.state.turnNumber >= roundLimit) {
        const ranked = this.getRankedStandings();
        const topWinner = ranked[0]?.player;
        if (topWinner) {
          this._finishMatch(topWinner, t('victory.reasonRoundLimit', { rounds: roundLimit }));
          return;
        }
      }
      this.state.turnNumber += 1;
      if (this.isFergieTime() && !this.state.fergieTimeAnnounced) {
        this.state.fergieTimeAnnounced = true;
        soundFX.playRefereeWhistle();
        this._log('', 'var', 'log.fergieTime');
        this._emit('onToast', { message: t('fergie.banner'), kind: 'warn' });
      }
    }

    this.state.currentTurn = nextIdx;
    this.state.isMoving = false;
    this.state.isResolvingCard = false;
    this.state.activeModal = null;
    this.state.hasRolled = false;
    this.state.doublesCount = 0;
    this.state.turnPhase = 'roll_ready';
    this.state.phase = 'awaiting_roll';
    this._pendingBonusTurn = false;
    if (this.state.players[nextIdx]) {
      this.state.players[nextIdx].doublesCount = 0;
    }

    this._notifyUpdate();
    this._emit('onAutoSave', { action: 'save', state: this.state });
    this._prepareTurnStart(true);
  }

  async resumeAfterCurtain() {
    const player = this.getCurrentPlayer();
    if (player && player.type === 'bot') {
      await this._executeBotTurn(player);
    }
  }
}
