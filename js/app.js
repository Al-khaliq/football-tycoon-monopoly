/**
 * Football Tycoon Monopoly — Application Bootstrap, API Loader, i18n & Persistence
 */

import { normalizeBoardDataset, TEAM_COLORS, TOKEN_CATALOG } from './boardData.js';
import { BoardCameraController, POV_MODES } from './boardCamera.js';
import { FootballMonopolyEngine } from './gameEngine.js';
import { onLangChange, t } from './i18n.js';
import {
  openBigMatchBettingModal,
  openBlindAuctionModal,
  openFreeKickModal,
  openSuddenDeathPenaltyModal,
  openVarRouletteModal,
} from './miniGames.js';
import { soundFX } from './soundFX.js';
import { UIRenderer } from './uiRenderer.js';

const LOCAL_MATCHES_KEY = 'football_tycoon_monopoly_matches_v1';
const LOCAL_HOF_KEY = 'football_tycoon_monopoly_hof_v1';
const CAM_MODE_KEY = 'football_tycoon_cam_v1';

const ui = new UIRenderer();
let cameraMode = (() => {
  try {
    const stored = localStorage.getItem(CAM_MODE_KEY);
    return POV_MODES.includes(stored) ? stored : '2d';
  } catch {
    return '2d';
  }
})();

let boardDataset = normalizeBoardDataset(null, null);
let apiAvailable = false;
let engine = null;
let boardCamera = null;
let blitzEnabled = false;
let blitzSecondsLeft = 30;
let blitzLastSignature = '';
let blitzIntervalId = null;

// Default 4-manager lobby lineup
let playerCount = 4;
const lobbySlots = [
  { name: 'Manajer Utama', type: 'human', difficulty: 'Normal', token: TOKEN_CATALOG[0].id, color: TEAM_COLORS[0] },
  { name: 'Coach Sterling', type: 'bot', difficulty: 'Agak Jago', token: TOKEN_CATALOG[1].id, color: TEAM_COLORS[1] },
  { name: 'Taktisi Nusantara', type: 'bot', difficulty: 'Normal', token: TOKEN_CATALOG[4].id, color: TEAM_COLORS[2] },
  { name: 'Direktur AI', type: 'bot', difficulty: 'Agak Jago', token: TOKEN_CATALOG[5].id, color: TEAM_COLORS[3] },
];

function getLocalMatches() {
  try {
    const raw = localStorage.getItem(LOCAL_MATCHES_KEY);
    return raw ? JSON.parse(raw) : [];
  } catch {
    return [];
  }
}

function saveLocalMatch(state) {
  try {
    const list = getLocalMatches();
    const record = {
      match_code: state.matchCode,
      match_name: state.matchName,
      status: state.status,
      current_turn: state.currentTurn,
      turn_number: state.turnNumber,
      players: state.players,
      board_state: state.boardState,
      game_log: state.gameLog,
      settings: {
        ...state.settings,
        jackpotPot: state.jackpotPot,
        lastBigMatchTurn: state.lastBigMatchTurn,
        decks: state.decks,
      },
      winner_name: state.winnerName,
      player_count: state.players.length,
      updated_at: new Date().toISOString(),
    };
    const idx = list.findIndex((m) => m.match_code === state.matchCode);
    if (idx >= 0) list[idx] = record;
    else list.unshift(record);
    localStorage.setItem(LOCAL_MATCHES_KEY, JSON.stringify(list.slice(0, 12)));
  } catch {
    // Ignore storage quota errors
  }
}

function getLocalHof() {
  try {
    const raw = localStorage.getItem(LOCAL_HOF_KEY);
    if (raw) return JSON.parse(raw);
  } catch {
    // ignore
  }
  return [
    {
      manager_name: 'Sir Alex AI',
      club_badge: 'trophy',
      team_color: '#f59e0b',
      difficulty_mode: 'Agak Jago',
      total_wealth: 3450,
      clubs_owned: 11,
      turns_played: 48,
    },
  ];
}

function saveLocalHof(entry) {
  try {
    const list = getLocalHof();
    list.push(entry);
    list.sort((a, b) => b.total_wealth - a.total_wealth);
    localStorage.setItem(LOCAL_HOF_KEY, JSON.stringify(list.slice(0, 20)));
  } catch {
    // ignore
  }
}

async function fetchJsonWithTimeout(url, options = {}, timeoutMs = 2400) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, { ...options, signal: controller.signal });
    let data = null;
    try {
      data = await res.json();
    } catch {
      data = null;
    }
    if (!res.ok || !data || data.ok === false) {
      throw new Error(data?.error || `HTTP ${res.status}`);
    }
    return data;
  } finally {
    clearTimeout(timer);
  }
}

async function loadBoardFromApiOrFallback() {
  try {
    const data = await fetchJsonWithTimeout('api/board_setup.php');
    boardDataset = normalizeBoardDataset(data.tiles, data.cards);
    apiAvailable = true;
    ui.setDataSourceStatus('mysql');
  } catch {
    boardDataset = normalizeBoardDataset(null, null);
    apiAvailable = false;
    ui.setDataSourceStatus('local');
  }
}

async function refreshSavedMatchesList() {
  if (apiAvailable) {
    try {
      const data = await fetchJsonWithTimeout('api/match_state.php');
      ui.renderSavedMatches(data.matches, resumeMatchByCode);
      return;
    } catch {
      // Fallback to localStorage below
    }
  }
  ui.renderSavedMatches(getLocalMatches(), resumeMatchByCode);
}

async function persistMatchState(action, state, showFeedback = false) {
  if (!state) return;
  saveLocalMatch(state);

  if (apiAvailable) {
    try {
      await fetchJsonWithTimeout('api/match_state.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action,
          match_code: state.matchCode,
          match_name: state.matchName,
          status: state.status,
          current_turn: state.currentTurn,
          turn_number: state.turnNumber,
          players: state.players,
          board_state: state.boardState,
          game_log: state.gameLog,
          settings: {
            ...state.settings,
            jackpotPot: state.jackpotPot,
            lastBigMatchTurn: state.lastBigMatchTurn,
            decks: state.decks,
          },
          winner_name: state.winnerName,
        }),
      });
      if (showFeedback) {
        ui.showToast(t('log.savedMysql', { code: state.matchCode }));
      }
      return;
    } catch {
      // Saved locally already
    }
  }

  if (showFeedback) {
    ui.showToast(t('log.savedLocal', { code: state.matchCode }));
  }
}

async function recordHallOfFame(summary) {
  const payload = {
    manager_name: summary.winner.name,
    club_badge: summary.winner.token,
    team_color: summary.winner.color,
    difficulty_mode: summary.winner.type === 'bot' ? summary.winner.difficulty : 'Human Tycoon',
    total_wealth: summary.totalWealth,
    clubs_owned: summary.clubsOwned,
    turns_played: summary.turnsPlayed,
    win_reason: summary.winReason,
    match_code: summary.matchCode,
  };

  saveLocalHof(payload);
  if (apiAvailable) {
    try {
      await fetchJsonWithTimeout('api/hall_of_fame.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
    } catch {
      // Ignore network failure since local backup saved
    }
  }
}

async function openLeaderboard() {
  if (apiAvailable) {
    try {
      const data = await fetchJsonWithTimeout('api/hall_of_fame.php');
      ui.renderLeaderboard(data.entries, 'mysql');
      return;
    } catch {
      // Fallback to local
    }
  }
  ui.renderLeaderboard(getLocalHof(), 'local');
}

function getActionHandlers() {
  return {
    onBuyTile: () => engine?.buyCurrentTile(),
    onAuctionTile: () => engine?.declineAndAuctionCurrentTile(),
    onUpgradeTile: (pos) => engine?.upgradeTile(pos),
    onDowngradeTile: (pos) => engine?.downgradeTile(pos),
    onMortgageTile: (pos) => engine?.mortgageTile(pos),
    onUnmortgageTile: (pos) => engine?.unmortgageTile(pos),
    onPlaceBid: (amt) => engine?.placeAuctionBid(amt),
    onFoldAuction: () => engine?.foldAuctionTurn(),
  };
}

function handleBoardTileClick(pos) {
  if (!engine) return;
  engine.selectTile(pos);
  const tile = engine.tiles[pos];
  if (tile) {
    ui.openTileCertificateModal(engine, pos, getActionHandlers());
  }
}

function updateTurnTimerDisplay() {
  const pill = document.getElementById('btnToggleTurnTimer');
  const valEl = document.getElementById('centerTimerValue');
  if (!valEl) return;
  if (!blitzEnabled) {
    pill?.classList.remove('is-blitz');
    valEl.textContent = t('center.timerRelax');
    return;
  }
  pill?.classList.add('is-blitz');
  const sec = Math.max(0, blitzSecondsLeft);
  const formatted = `0:${String(sec).padStart(2, '0')}`;
  valEl.textContent = t('center.timerBlitz', { t: formatted });
}

function resetBlitzClockForState() {
  if (!engine?.state) return;
  const sig = `${engine.state.turnNumber}:${engine.state.currentTurn}:${engine.state.phase}`;
  if (sig !== blitzLastSignature) {
    blitzLastSignature = sig;
    blitzSecondsLeft = 30;
  }
  updateTurnTimerDisplay();
}

function startBlitzTicker() {
  if (blitzIntervalId) clearInterval(blitzIntervalId);
  blitzIntervalId = setInterval(() => {
    if (!blitzEnabled || !engine?.state || engine.state.status !== 'active') return;
    const player = engine.getCurrentPlayer();
    if (!player || player.type !== 'human') return;
    const hasOpenModal = Array.from(document.querySelectorAll('.modal-backdrop, .pass-curtain')).some(
      (el) => !el.classList.contains('hidden')
    );
    if (hasOpenModal) return;

    if (!['awaiting_roll', 'awaiting_buy_decision', 'awaiting_end_turn'].includes(engine.state.phase)) {
      return;
    }

    blitzSecondsLeft -= 1;
    updateTurnTimerDisplay();

    if (blitzSecondsLeft <= 0) {
      blitzSecondsLeft = 30;
      if (engine.state.phase === 'awaiting_roll') {
        engine.rollTurnDice();
      } else if (engine.state.phase === 'awaiting_buy_decision') {
        engine.declineAndAuctionCurrentTile();
      } else if (engine.state.phase === 'awaiting_end_turn') {
        engine.endTurn();
      }
    }
  }, 1000);
}

function createEngine() {
  if (engine) {
    engine.destroy();
  }
  ui.resetCashTracker();

  const handlers = getActionHandlers();
  engine = new FootballMonopolyEngine({
    tiles: boardDataset.tiles,
    cards: boardDataset.cards,
    callbacks: {
      onStateChange: () => {
        ui.renderGameState(engine, handlers);
        resetBlitzClockForState();
        const cur = engine.getCurrentPlayer();
        if (cur && boardCamera?.povMode === 'follow') {
          boardCamera.followTilePosition(cur.position);
        }
      },
      onAnimateDice: (dice) => ui.animateDice(dice),
      onStepHop: ({ position }) => {
        ui.pulseTileHop(position);
        if (boardCamera?.povMode === 'follow') {
          boardCamera.followTilePosition(position);
        }
      },
      onSpeechBubble: ({ playerId, key }) => ui.triggerSpeechBubble(playerId, key),
      onShowEventCard: (payload) => ui.showEventCardModal(payload),
      onOpenPenalty: (payload) => ui.openPenaltyModal(payload),
      onOpenVarRoulette: (payload) => openVarRouletteModal(payload),
      onOpenBigMatch: (payload) => openBigMatchBettingModal({ engine, ...payload }),
      onOpenSuddenDeath: (payload) => openSuddenDeathPenaltyModal(payload),
      onOpenFreeKick: (payload) => openFreeKickModal(payload),
      onOpenBlindAuction: (payload) => openBlindAuctionModal({ engine, ...payload }),
      onOpenAuction: (auction) => ui.renderAuctionModal(engine, auction, handlers),
      onCloseAuction: () => ui.closeAuctionModal(),
      onShowCurtain: (player) => ui.showPassCurtain(player, () => engine.resumeAfterCurtain()),
      onAutoSave: ({ action, state }) => persistMatchState(action, state, false),
      onToast: ({ message, kind }) => ui.showToast(message, kind),
      onMatchFinished: async (summary) => {
        await recordHallOfFame(summary);
        ui.showVictoryModal(summary, () => {
          ui.showView('lobby');
          refreshSavedMatchesList();
        });
      },
    },
  });

  ui.buildBoardTiles(boardDataset.tiles, handleBoardTileClick);
}

async function resumeMatchByCode(matchCode) {
  let saved = null;
  if (apiAvailable) {
    try {
      const data = await fetchJsonWithTimeout(`api/match_state.php?match_code=${encodeURIComponent(matchCode)}`);
      saved = data.match;
    } catch {
      saved = null;
    }
  }

  if (!saved) {
    saved = getLocalMatches().find((m) => m.match_code === matchCode) || null;
  }

  if (!saved) {
    ui.showToast(t('msg.notFoundMatch'), 'error');
    return;
  }

  createEngine();
  ui.showView('game');
  boardCamera?.resetView();
  engine.loadSavedMatch(saved);
  ui.showToast(t('log.resumed', { code: saved.match_code }));
}

function renderLobbyLineup() {
  const activeSlots = lobbySlots.slice(0, playerCount);
  ui.renderLobbySlots(activeSlots, (idx, patch, rerender = false) => {
    Object.assign(lobbySlots[idx], patch);
    if (rerender) {
      renderLobbyLineup();
    }
  });
}

function bindGlobalEvents() {
  const matchInput = document.getElementById('inputMatchName');
  matchInput?.addEventListener('input', () => {
    matchInput.dataset.userEdited = '1';
  });

  // Player count tabs
  document.querySelectorAll('.count-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.count-tab').forEach((tEl) => tEl.classList.remove('active'));
      tab.classList.add('active');
      playerCount = Number(tab.dataset.count);
      renderLobbyLineup();
    });
  });

  // Sound toggles
  const lobbySoundToggle = document.getElementById('toggleLobbySound');
  lobbySoundToggle?.addEventListener('change', (e) => {
    soundFX.setEnabled(e.target.checked);
    ui.updateSoundButton(soundFX.isEnabled());
  });

  document.getElementById('btnToggleSound')?.addEventListener('click', () => {
    const next = !soundFX.isEnabled();
    soundFX.setEnabled(next);
    if (lobbySoundToggle) lobbySoundToggle.checked = next;
    ui.updateSoundButton(next);
  });

  // Turntable, 3-POV & Center-Anchored Zoom Camera Controls
  boardCamera = new BoardCameraController(
    document.getElementById('boardStage'),
    document.getElementById('boardViewport'),
    document.getElementById('monopolyBoard'),
    { initialPov: cameraMode }
  );
  document.querySelectorAll('.camera-pov-btn[data-pov]').forEach((btn) => {
    btn.addEventListener('click', () => {
      cameraMode = btn.dataset.pov;
      try {
        localStorage.setItem(CAM_MODE_KEY, cameraMode);
      } catch {
        // ignore storage errors
      }
      boardCamera?.setPovMode(cameraMode);
      ui.setCameraMode(cameraMode);
      if (cameraMode === 'follow' && engine?.getCurrentPlayer()) {
        boardCamera?.followTilePosition(engine.getCurrentPlayer().position);
      }
    });
  });
  document.getElementById('btnRotateLeft')?.addEventListener('click', () => boardCamera?.rotateLeft());
  document.getElementById('btnRotateRight')?.addEventListener('click', () => boardCamera?.rotateRight());
  document.getElementById('btnZoomIn')?.addEventListener('click', () => boardCamera?.zoomIn());
  document.getElementById('btnZoomOut')?.addEventListener('click', () => boardCamera?.zoomOut());
  document.getElementById('btnZoomReset')?.addEventListener('click', () => boardCamera?.resetView());
  document.getElementById('btnExpandMatchLog')?.addEventListener('click', () => ui.openMatchHistoryModal());

  // Start Match
  document.getElementById('btnStartMatch')?.addEventListener('click', () => {
    const matchName = document.getElementById('inputMatchName').value;
    const startingCash = Number(document.getElementById('selectStartingCash').value);
    const jackpotEnabled = document.getElementById('toggleJackpotPot').checked;
    const penaltyEnabled = document.getElementById('togglePenaltyGame').checked;
    const passCurtainEnabled = document.getElementById('togglePassCurtain').checked;

    createEngine();
    ui.showView('game');
    boardCamera?.resetView();
    engine.startNewMatch({
      matchName,
      playerConfigs: lobbySlots.slice(0, playerCount),
      settings: { startingCash, jackpotEnabled, penaltyEnabled, passCurtainEnabled },
    });
  });

  // Game Touchline Controls
  document.getElementById('btnRollDice')?.addEventListener('click', () => engine?.rollTurnDice());
  document.getElementById('btnEndTurn')?.addEventListener('click', () => engine?.endTurn());
  document.getElementById('btnPayBail')?.addEventListener('click', () => engine?.payJailBail());
  document.getElementById('btnUseAppeal')?.addEventListener('click', () => engine?.useAppealCard());
  document.getElementById('btnManageClubs')?.addEventListener('click', () => {
    if (engine) ui.openPortfolioModal(engine, getActionHandlers());
  });
  document.getElementById('btnOpenBarter')?.addEventListener('click', () => {
    if (engine) ui.openTradeModal(engine, (offer) => engine.proposeTrade(offer), 'deals');
  });
  document.getElementById('btnProposeTrade')?.addEventListener('click', () => {
    if (engine) ui.openTradeModal(engine, (offer) => engine.proposeTrade(offer), 'scout');
  });
  document.getElementById('btnBorrowLoan')?.addEventListener('click', () => {
    const res = engine?.borrowFederationLoan();
    if (res) ui.showToast(res.message, res.ok ? 'info' : 'warn');
  });
  document.getElementById('btnRepayLoan')?.addEventListener('click', () => {
    const res = engine?.repayFederationLoanEarly();
    if (res) ui.showToast(res.message, res.ok ? 'info' : 'warn');
  });
  document.getElementById('btnToggleTurnTimer')?.addEventListener('click', () => {
    blitzEnabled = !blitzEnabled;
    blitzSecondsLeft = 30;
    updateTurnTimerDisplay();
  });
  document.querySelectorAll('.sticker-btn[data-sticker]').forEach((btn) => {
    btn.addEventListener('click', () => {
      if (!engine?.state) return;
      const target = engine.getCurrentPlayer() || engine.getActivePlayers()[0];
      if (!target) return;
      ui.triggerSpeechBubble(target.id, btn.dataset.sticker);
      soundFX.playCardFlip();
      ui.renderGameState(engine, getActionHandlers());
    });
  });

  // Header & Lobby Navigation
  document.getElementById('btnSaveMatch')?.addEventListener('click', () => {
    if (engine?.state) persistMatchState('save', engine.state, true);
  });

  document.getElementById('btnBackToLobby')?.addEventListener('click', () => {
    if (engine?.state) {
      persistMatchState('save', engine.state, false);
      engine.destroy();
    }
    ui.showView('lobby');
    refreshSavedMatchesList();
  });

  document.getElementById('btnRefreshMatches')?.addEventListener('click', refreshSavedMatchesList);
  document.getElementById('btnOpenLeaderboardLobby')?.addEventListener('click', openLeaderboard);
  document.getElementById('btnOpenLeaderboardGame')?.addEventListener('click', openLeaderboard);

  // Close modal buttons
  document.querySelectorAll('[data-close-modal]').forEach((btn) => {
    btn.addEventListener('click', () => {
      document.getElementById(btn.dataset.closeModal)?.classList.add('hidden');
    });
  });

  // Live bilingual switch without resetting active match
  onLangChange(() => {
    ui.renderLangToggles();
    ui.applyStaticTranslations();
    ui.setDataSourceStatus(apiAvailable ? 'mysql' : 'local');
    ui.updateSoundButton(soundFX.isEnabled());
    renderLobbyLineup();
    refreshSavedMatchesList();

    if (engine?.state) {
      ui.buildBoardTiles(engine.tiles, handleBoardTileClick);
      ui.renderGameState(engine, getActionHandlers());
    }
    updateTurnTimerDisplay();
  });
}

async function bootstrap() {
  bindGlobalEvents();
  startBlitzTicker();
  ui.applyStaticTranslations();
  ui.setCameraMode(cameraMode);
  updateTurnTimerDisplay();
  renderLobbyLineup();
  ui.updateSoundButton(soundFX.isEnabled());
  await loadBoardFromApiOrFallback();
  await refreshSavedMatchesList();
}

bootstrap();
