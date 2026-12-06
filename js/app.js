/**
 * Football Tycoon Monopoly — Application Bootstrap, API Loader, i18n & Persistence
 */

import { normalizeBoardDataset, TEAM_COLORS, TOKEN_CATALOG } from './boardData.js';
import { FootballMonopolyEngine } from './gameEngine.js';
import { getLang, onLangChange, setLang, t } from './i18n.js';
import {
  openBigMatchBettingModal,
  openBlindAuctionModal,
  openFreeKickModal,
  openSuddenDeathPenaltyModal,
  openVarRouletteModal,
} from './miniGames.js';
import { soundFX } from './soundFX.js';
import { NavHistoryManager } from './navHistory.js';
import { UIRenderer } from './uiRenderer.js';

const LOCAL_MATCHES_KEY = 'football_tycoon_monopoly_matches_v1';
const LOCAL_HOF_KEY = 'football_tycoon_monopoly_hof_v1';
const BOARD_THEME_ORDER = ['standard', 'madrid', 'mu'];
const DICE_SKIN_ORDER = ['classic', 'skull', 'angel_demon'];

const ui = new UIRenderer();

let currentScreen = 'title';
let selectedBoardTheme = 'standard';
let selectedDiceSkin = 'classic';
let selectedEventMode = 'standard';

const navHistory = new NavHistoryManager({
  onShowConfirm: ({ from, onConfirm, onCancel }) => {
    ui.openNavConfirm({ from, onConfirm, onCancel });
  },
  onApplyScreen: (targetScreen, { from: fromScreen } = {}) => {
    ui.closeOptionsModal();
    ui.closeHowToPlayModal();
    document.getElementById('savedMatchesModal')?.classList.add('hidden');

    if (fromScreen === 'game' && targetScreen !== 'game' && engine?.state) {
      persistMatchState('save', engine.state, false);
      engine.destroy();
    }

    currentScreen = targetScreen;
    if (targetScreen === 'customize') {
      ui.renderCustomizeScreen({ selectedBoardTheme, selectedDiceSkin, selectedEventMode });
    } else if (targetScreen === 'lobby' || targetScreen === 'title') {
      refreshSavedMatchesList();
    }
    ui.showView(targetScreen);
  },
});

function navigateTo(screen) {
  currentScreen = screen;
  if (screen === 'customize') {
    ui.renderCustomizeScreen({ selectedBoardTheme, selectedDiceSkin, selectedEventMode });
  }
  ui.showView(screen);
  navHistory.pushScreen(screen);
}

let boardDataset = normalizeBoardDataset(null, null);
let apiAvailable = false;
let engine = null;
let blitzEnabled = false;
let blitzSecondsLeft = 30;
let blitzLastSignature = '';
let blitzIntervalId = null;

// Default 4-manager lobby lineup (12 custom stylized characters)
let playerCount = 4;
let activeLobbySlotIdx = 0;
const lobbySlots = [
  { name: 'Manajer Utama', type: 'human', difficulty: 'Normal', token: TOKEN_CATALOG[0].id, color: TEAM_COLORS[0] },
  { name: 'Coach Sterling', type: 'bot', difficulty: 'Agak Jago', token: TOKEN_CATALOG[1].id, color: TEAM_COLORS[1] },
  { name: 'Taktisi Nusantara', type: 'bot', difficulty: 'Normal', token: TOKEN_CATALOG[5].id, color: TEAM_COLORS[2] },
  { name: 'Direktur AI', type: 'bot', difficulty: 'Agak Jago', token: TOKEN_CATALOG[8].id, color: TEAM_COLORS[3] },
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

function removeLocalMatch(matchCode) {
  try {
    const code = String(matchCode || '').trim().toUpperCase();
    const list = getLocalMatches().filter(
      (m) => String(m.match_code || '').trim().toUpperCase() !== code
    );
    localStorage.setItem(LOCAL_MATCHES_KEY, JSON.stringify(list));
  } catch {
    // Ignore storage errors
  }
}

function clearLocalMatches() {
  try {
    localStorage.removeItem(LOCAL_MATCHES_KEY);
  } catch {
    // Ignore storage errors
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
      ui.renderSavedMatches(data.matches, resumeMatchByCode, deleteSavedMatch);
      return;
    } catch {
      // Fallback to localStorage below
    }
  }
  ui.renderSavedMatches(getLocalMatches(), resumeMatchByCode, deleteSavedMatch);
}

async function deleteSavedMatch(matchCode) {
  const code = String(matchCode || '').trim().toUpperCase();
  if (!code) return;
  removeLocalMatch(code);

  if (apiAvailable) {
    try {
      await fetchJsonWithTimeout('api/match_state.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'delete',
          match_code: code,
        }),
      });
    } catch {
      // Offline / static Vercel fallback already removed locally
    }
  }

  soundFX.playClick();
  ui.showToast(t('lobby.deletedToast', { code }), 'info');
  await refreshSavedMatchesList();
}

async function clearAllSavedMatches() {
  clearLocalMatches();

  if (apiAvailable) {
    try {
      await fetchJsonWithTimeout('api/match_state.php', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'clear_all',
        }),
      });
    } catch {
      // Offline / static Vercel fallback already cleared locally
    }
  }

  soundFX.playClick();
  ui.showToast(t('lobby.clearedToast'), 'info');
  await refreshSavedMatchesList();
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

function syncOptionsMenuControls() {
  const lang = getLang();
  document.getElementById('btnOptLangId')?.classList.toggle('active', lang === 'id');
  document.getElementById('btnOptLangEn')?.classList.toggle('active', lang === 'en');

  document.getElementById('btnOptTimerRelax')?.classList.toggle('active', !blitzEnabled);
  document.getElementById('btnOptTimerBlitz')?.classList.toggle('active', blitzEnabled);

  const sfxBtn = document.getElementById('btnOptToggleSfx');
  if (sfxBtn) {
    const on = soundFX.isEnabled();
    sfxBtn.classList.toggle('active', on);
    sfxBtn.textContent = t(on ? 'options.stateOn' : 'options.stateOff');
  }

  const ambBtn = document.getElementById('btnOptToggleAmbience');
  if (ambBtn) {
    const on = soundFX.isAmbienceEnabled();
    ambBtn.classList.toggle('active', on);
    ambBtn.textContent = t(on ? 'options.stateOn' : 'options.stateOff');
  }

  const inActiveMatch = Boolean(
    engine?.state && !document.getElementById('gameView')?.classList.contains('hidden')
  );
  const codeEl = document.getElementById('optionsMatchCodeDisplay');
  if (codeEl) {
    codeEl.textContent = engine?.state?.matchCode || 'LOCAL';
  }
  const btnSave = document.getElementById('btnSaveMatch');
  if (btnSave) btnSave.disabled = !inActiveMatch;
  const btnCopy = document.getElementById('btnCopyMatchCode');
  if (btnCopy) btnCopy.disabled = !inActiveMatch;
  const btnExit = document.getElementById('btnBackToLobby');
  if (btnExit) btnExit.disabled = !inActiveMatch;
}
function updateTurnTimerDisplay() {
  const pill = document.getElementById('btnToggleTurnTimer');
  const valEl = document.getElementById('centerTimerValue');
  if (!valEl) return;
  if (!blitzEnabled) {
    pill?.classList.remove('is-blitz');
    valEl.textContent = t('center.timerRelax');
    syncOptionsMenuControls();
    return;
  }
  pill?.classList.add('is-blitz');
  const sec = Math.max(0, blitzSecondsLeft);
  const formatted = `0:${String(sec).padStart(2, '0')}`;
  valEl.textContent = t('center.timerBlitz', { t: formatted });
  syncOptionsMenuControls();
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
      },
      onCashDelta: ({ playerId, amount }) => ui.showCashDelta(playerId, amount),
      onBigPayout: (payload) => ui.triggerBigPayoutJuice(payload),
      onAnimateDice: (dice) => ui.animateDice(dice),
      onStepHop: ({ position }) => ui.pulseTileHop(position),
      onSpeechBubble: ({ playerId, key }) => ui.triggerSpeechBubble(playerId, key),
      onShowEventCard: (payload) => ui.showEventCardModal(payload),
      onForceCloseModals: () => ui.closeTransientModals(),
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
      onMatchFinished: (summary) => {
        ui.showPostMatchModal(summary, {
          onSaveAndLobby: async () => {
            await recordHallOfFame(summary);
            navigateTo('lobby');
            await refreshSavedMatchesList();
          },
          onRematch: () => {
            createEngine();
            navigateTo('game');
            engine.startNewMatch({
              matchName: summary.matchName,
              playerConfigs: summary.playerConfigs,
              settings: summary.settings,
            });
          },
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
  navigateTo('game');
  engine.loadSavedMatch(saved);
  selectedBoardTheme = engine.state?.settings?.selectedBoardTheme || 'standard';
  selectedDiceSkin = engine.state?.settings?.selectedDiceSkin || 'classic';
  selectedEventMode = engine.state?.settings?.selectedEventMode || 'standard';
  ui.showToast(t('log.resumed', { code: saved.match_code }));
}

function renderLobbyLineup() {
  if (activeLobbySlotIdx >= playerCount) {
    activeLobbySlotIdx = Math.max(0, playerCount - 1);
  }
  document.querySelectorAll('.count-tab').forEach((tEl) => {
    tEl.classList.toggle('active', Number(tEl.dataset.count) === playerCount);
  });
  const addBtn = document.getElementById('btnLobbyAddSlot');
  if (addBtn) addBtn.disabled = playerCount >= 4;
  const remBtn = document.getElementById('btnLobbyRemoveSlot');
  if (remBtn) remBtn.disabled = playerCount <= 2;

  const activeSlots = lobbySlots.slice(0, playerCount);
  ui.renderLobbySlots(
    activeSlots,
    activeLobbySlotIdx,
    (idx, patch, rerender = false) => {
      Object.assign(lobbySlots[idx], patch);
      if (rerender) {
        renderLobbyLineup();
      }
    },
    (nextSlotIdx) => {
      activeLobbySlotIdx = Math.max(0, Math.min(playerCount - 1, Number(nextSlotIdx) || 0));
      renderLobbyLineup();
    }
  );
}

function bindGlobalEvents() {
  const matchInput = document.getElementById('inputMatchName');
  matchInput?.addEventListener('input', () => {
    matchInput.dataset.userEdited = '1';
  });

  // Player count tabs + Add/Remove slot controls
  document.querySelectorAll('.count-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      soundFX.playClick?.();
      playerCount = Number(tab.dataset.count);
      if (activeLobbySlotIdx >= playerCount) {
        activeLobbySlotIdx = Math.max(0, playerCount - 1);
      }
      renderLobbyLineup();
    });
  });

  document.getElementById('btnLobbyAddSlot')?.addEventListener('click', () => {
    if (playerCount >= 4) return;
    soundFX.playClick?.();
    playerCount += 1;
    activeLobbySlotIdx = playerCount - 1;
    renderLobbyLineup();
  });

  document.getElementById('btnLobbyRemoveSlot')?.addEventListener('click', () => {
    if (playerCount <= 2) return;
    soundFX.playClick?.();
    playerCount -= 1;
    if (activeLobbySlotIdx >= playerCount) {
      activeLobbySlotIdx = Math.max(0, playerCount - 1);
    }
    renderLobbyLineup();
  });

  // Sound toggles
  const lobbySoundToggle = document.getElementById('toggleLobbySound');
  lobbySoundToggle?.addEventListener('change', (e) => {
    soundFX.setEnabled(e.target.checked);
    ui.updateSoundButton(soundFX.isEnabled());
  });

  const toggleGlobalSound = () => {
    const next = !soundFX.isEnabled();
    soundFX.setEnabled(next);
    if (lobbySoundToggle) lobbySoundToggle.checked = next;
    ui.updateSoundButton(next);
    syncOptionsMenuControls();
  };

  document.getElementById('btnToggleSound')?.addEventListener('click', toggleGlobalSound);
  document.getElementById('btnTitleToggleSound')?.addEventListener('click', toggleGlobalSound);

  // Lobby -> Pre-Match Customization Screen (#customize-screen)
  const goToCustomizeScreen = () => {
    try {
      soundFX.playClick?.();
      // Validate/read lobby config cleanly so nothing throws silently
      const matchInput = document.getElementById('inputMatchName');
      const startCashEl = document.getElementById('selectStartingCash');
      const roundLimitEl = document.getElementById('selectRoundLimit');
      void matchInput?.value;
      void startCashEl?.value;
      void roundLimitEl?.value;
      if (currentScreen !== 'customize') {
        navigateTo('customize');
      } else {
        ui.renderCustomizeScreen({ selectedBoardTheme, selectedDiceSkin, selectedEventMode });
        ui.showView('customize');
      }
    } catch (err) {
      console.error('[goToCustomizeScreen]', err);
      ui.showView('customize');
    }
  };

  const toCustomizeBtn = document.getElementById('btnLobbyToCustomize');
  toCustomizeBtn?.addEventListener('click', (e) => {
    e.preventDefault();
    e.stopPropagation();
    goToCustomizeScreen();
  });

  // Delegated fallback listener on Lobby container so button always fires
  document.getElementById('lobbyView')?.addEventListener('click', (e) => {
    const trigger = e.target?.closest?.('#btnLobbyToCustomize, [data-action="to-customize"]');
    if (trigger) {
      e.preventDefault();
      goToCustomizeScreen();
    }
  });

  // Pre-Match Customization Controls (Themes, Ball-Selector Dice Picker, Event Mode)
  const syncCustomizeUi = () => {
    ui.renderCustomizeScreen({ selectedBoardTheme, selectedDiceSkin, selectedEventMode });
  };

  const selectBoardTheme = (themeId) => {
    selectedBoardTheme = themeId || 'standard';
    soundFX.playClick?.();
    syncCustomizeUi();
  };

  const stepBoardTheme = (delta) => {
    const idx = BOARD_THEME_ORDER.indexOf(selectedBoardTheme);
    const cur = idx >= 0 ? idx : 0;
    const nextIdx = (cur + delta + BOARD_THEME_ORDER.length) % BOARD_THEME_ORDER.length;
    selectBoardTheme(BOARD_THEME_ORDER[nextIdx]);
  };

  const selectDiceSkin = (skinId) => {
    selectedDiceSkin = skinId || 'classic';
    soundFX.playClick?.();
    syncCustomizeUi();
    ui.animateShowcaseDiceRoll(selectedDiceSkin);
  };

  const stepDiceSkin = (delta) => {
    const idx = DICE_SKIN_ORDER.indexOf(selectedDiceSkin);
    const nextIdx = (idx + delta + DICE_SKIN_ORDER.length) % DICE_SKIN_ORDER.length;
    selectDiceSkin(DICE_SKIN_ORDER[nextIdx]);
  };

  const testDiceShowcaseVfx = () => {
    soundFX.playClick?.();
    ui.animateShowcaseDiceRoll(selectedDiceSkin);
  };

  const selectEventMode = (modeId) => {
    selectedEventMode = modeId || 'standard';
    soundFX.playClick?.();
    syncCustomizeUi();
  };

  const startConfiguredMatch = () => {
    try {
      soundFX.playClick?.();
      const matchName = document.getElementById('inputMatchName')?.value || t('lobby.defaultMatchName');
      const startingCash = Number(document.getElementById('selectStartingCash')?.value ?? 1500);
      const roundLimit = Number(document.getElementById('selectRoundLimit')?.value ?? 25);
      const jackpotEnabled = document.getElementById('toggleJackpotPot')?.checked ?? true;
      const penaltyEnabled = document.getElementById('togglePenaltyGame')?.checked ?? true;
      const passCurtainEnabled = document.getElementById('togglePassCurtain')?.checked ?? true;

      createEngine();
      navigateTo('game');
      engine.startNewMatch({
        matchName,
        playerConfigs: lobbySlots.slice(0, playerCount),
        settings: {
          startingCash,
          roundLimit,
          jackpotEnabled,
          penaltyEnabled,
          passCurtainEnabled,
          selectedBoardTheme,
          selectedDiceSkin,
          selectedEventMode,
        },
      });
    } catch (err) {
      console.error('[btnStartMatch]', err);
    }
  };

  document.querySelectorAll('[data-board-theme-choice]').forEach((card) => {
    card.addEventListener('click', (e) => {
      e.__handledCustomizeClick = true;
      selectBoardTheme(card.dataset.boardThemeChoice);
    });
  });

  document.getElementById('btnThemePrev')?.addEventListener('click', (e) => {
    e.__handledCustomizeClick = true;
    stepBoardTheme(-1);
  });

  document.getElementById('btnThemeNext')?.addEventListener('click', (e) => {
    e.__handledCustomizeClick = true;
    stepBoardTheme(1);
  });

  const themeGridEl = document.getElementById('boardThemeGrid');
  if (themeGridEl) {
    let themeTouchX = null;
    themeGridEl.addEventListener('touchstart', (e) => {
      themeTouchX = e.changedTouches?.[0]?.clientX ?? null;
    }, { passive: true });
    themeGridEl.addEventListener('touchend', (e) => {
      if (themeTouchX === null) return;
      const endX = e.changedTouches?.[0]?.clientX ?? themeTouchX;
      const dx = endX - themeTouchX;
      themeTouchX = null;
      if (Math.abs(dx) >= 36) {
        stepBoardTheme(dx < 0 ? 1 : -1);
      }
    }, { passive: true });
  }

  document.querySelectorAll('[data-dice-skin-choice]').forEach((card) => {
    card.addEventListener('click', (e) => {
      e.__handledCustomizeClick = true;
      selectDiceSkin(card.dataset.diceSkinChoice);
    });
  });

  document.getElementById('btnDicePrev')?.addEventListener('click', (e) => {
    e.__handledCustomizeClick = true;
    stepDiceSkin(-1);
  });

  document.getElementById('btnDiceNext')?.addEventListener('click', (e) => {
    e.__handledCustomizeClick = true;
    stepDiceSkin(1);
  });

  document.getElementById('btnTestDiceVfx')?.addEventListener('click', (e) => {
    e.__handledCustomizeClick = true;
    testDiceShowcaseVfx();
  });

  document.querySelectorAll('[data-event-mode-choice]').forEach((card) => {
    card.addEventListener('click', (e) => {
      if (card.classList.contains('is-coming-soon')) return;
      e.__handledCustomizeClick = true;
      selectEventMode(card.dataset.eventModeChoice);
    });
  });

  // Start Match (Kick-Off from #customize-screen)
  document.getElementById('btnStartMatch')?.addEventListener('click', (e) => {
    e.__handledCustomizeClick = true;
    startConfiguredMatch();
  });

  // Delegated fallback handler directly on #customize-screen so every control always fires
  document.getElementById('customize-screen')?.addEventListener('click', (e) => {
    if (e.__handledCustomizeClick) return;
    const target = e.target;
    if (!target || typeof target.closest !== 'function') return;

    const backBtn = target.closest('#btnCustomizeBack');
    if (backBtn) {
      e.__handledCustomizeClick = true;
      soundFX.playClick?.();
      navHistory.requestBack();
      return;
    }

    const langBtn = target.closest('[data-set-lang]');
    if (langBtn) {
      e.__handledCustomizeClick = true;
      setLang(langBtn.dataset.setLang);
      return;
    }

    const themeCard = target.closest('[data-board-theme-choice]');
    if (themeCard) {
      e.__handledCustomizeClick = true;
      selectBoardTheme(themeCard.dataset.boardThemeChoice);
      return;
    }

    if (target.closest('#btnThemePrev')) {
      e.__handledCustomizeClick = true;
      stepBoardTheme(-1);
      return;
    }

    if (target.closest('#btnThemeNext')) {
      e.__handledCustomizeClick = true;
      stepBoardTheme(1);
      return;
    }

    if (target.closest('#btnDicePrev')) {
      e.__handledCustomizeClick = true;
      stepDiceSkin(-1);
      return;
    }

    if (target.closest('#btnDiceNext')) {
      e.__handledCustomizeClick = true;
      stepDiceSkin(1);
      return;
    }

    if (target.closest('#btnTestDiceVfx')) {
      e.__handledCustomizeClick = true;
      testDiceShowcaseVfx();
      return;
    }

    const diceCard = target.closest('[data-dice-skin-choice]');
    if (diceCard) {
      e.__handledCustomizeClick = true;
      selectDiceSkin(diceCard.dataset.diceSkinChoice);
      return;
    }

    const eventCard = target.closest('[data-event-mode-choice]:not(.is-coming-soon)');
    if (eventCard) {
      e.__handledCustomizeClick = true;
      selectEventMode(eventCard.dataset.eventModeChoice);
      return;
    }

    if (target.closest('#btnStartMatch')) {
      e.__handledCustomizeClick = true;
      startConfiguredMatch();
    }
  });

  // Sidebar Quick & Club Management Controls
  const openBarterHub = () => {
    if (!engine) return;
    ui.openTradeModal(engine, (offer) => engine.proposeTrade(offer), 'deals');
  };
  const openPortfolioHub = () => {
    if (!engine) return;
    ui.openPortfolioModal(engine, getActionHandlers());
  };
  const openGachaHub = () => {
    if (!engine) return;
    ui.openTradeModal(engine, (offer) => engine.proposeTrade(offer), 'scout');
  };
  const handleBorrowLoan = () => {
    const res = engine?.borrowFederationLoan();
    if (res) ui.showToast(res.message, res.ok ? 'info' : 'warn');
  };
  const handleRepayLoan = () => {
    const res = engine?.repayFederationLoanEarly();
    if (res) ui.showToast(res.message, res.ok ? 'info' : 'warn');
  };

  // Game Touchline Controls
  document.getElementById('btnRollDice')?.addEventListener('click', () => engine?.rollTurnDice());
  document.getElementById('btnEndTurn')?.addEventListener('click', () => engine?.endTurn());
  document.getElementById('btnPayBail')?.addEventListener('click', () => engine?.payJailBail());
  document.getElementById('btnUseAppeal')?.addEventListener('click', () => engine?.useAppealCard());
  document.getElementById('btnManageClubs')?.addEventListener('click', openPortfolioHub);
  document.getElementById('btnOpenBarter')?.addEventListener('click', openBarterHub);
  document.getElementById('btnProposeTrade')?.addEventListener('click', openGachaHub);
  document.getElementById('btnBorrowLoan')?.addEventListener('click', handleBorrowLoan);
  document.getElementById('btnRepayLoan')?.addEventListener('click', handleRepayLoan);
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

  // Console Options Menu Controls (#game-options-modal)
  const openOptionsMenu = (tab = 'general') => {
    document.getElementById('optionsSaveStatusBadge')?.classList.add('hidden');
    syncOptionsMenuControls();
    ui.openOptionsModal(tab);
  };

  document.getElementById('btnOpenOptionsMenu')?.addEventListener('click', () => openOptionsMenu('general'));
  document.getElementById('btnOptHowToPlay')?.addEventListener('click', () => {
    ui.closeOptionsModal();
    ui.openHowToPlayModal(0);
  });

  // Main Title Screen (#title-screen) Navigation & Hero Parallax
  document.getElementById('btnTitleNewMatch')?.addEventListener('click', () => navigateTo('lobby'));
  document.getElementById('btnLobbyBackToTitle')?.addEventListener('click', () => navHistory.requestBack());
  document.getElementById('btnCustomizeBack')?.addEventListener('click', () => navHistory.requestBack());
  document.getElementById('btnTitleContinue')?.addEventListener('click', async () => {
    await refreshSavedMatchesList();
    document.getElementById('savedMatchesModal')?.classList.remove('hidden');
  });
  document.getElementById('btnSavedGoLobby')?.addEventListener('click', () => {
    ui.closeClearAllConfirm();
    document.getElementById('savedMatchesModal')?.classList.add('hidden');
    navigateTo('lobby');
  });
  document.getElementById('btnClearAllMatches')?.addEventListener('click', () => {
    ui.openClearAllConfirm();
  });
  document.getElementById('btnCancelClearAllMatches')?.addEventListener('click', () => {
    ui.closeClearAllConfirm();
  });
  document.getElementById('btnConfirmClearAllMatches')?.addEventListener('click', async () => {
    ui.closeClearAllConfirm();
    await clearAllSavedMatches();
  });
  document.getElementById('btnTitleHowToPlay')?.addEventListener('click', () => ui.openHowToPlayModal(0));
  document.getElementById('btnTitleHof')?.addEventListener('click', openLeaderboard);
  document.getElementById('btnTitleOptions')?.addEventListener('click', () => openOptionsMenu('general'));

  // Subtle GPU mouse-cursor parallax for Title Hero Footballer
  const titleScreenEl = document.getElementById('title-screen');
  const heroParallaxEl = document.getElementById('titleHeroParallax');
  if (titleScreenEl && heroParallaxEl) {
    let parallaxRaf = 0;
    let targetX = 0;
    let targetY = 0;
    const applyParallax = () => {
      parallaxRaf = 0;
      heroParallaxEl.style.transform = `translate3d(${targetX.toFixed(1)}px, ${targetY.toFixed(1)}px, 0)`;
    };
    titleScreenEl.addEventListener('mousemove', (e) => {
      if (titleScreenEl.classList.contains('hidden')) return;
      if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
      const rect = titleScreenEl.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = (e.clientX - rect.left) / rect.width - 0.5;
      const ny = (e.clientY - rect.top) / rect.height - 0.5;
      targetX = nx * -18;
      targetY = ny * -12;
      if (!parallaxRaf) {
        parallaxRaf = requestAnimationFrame(applyParallax);
      }
    });
    titleScreenEl.addEventListener('mouseleave', () => {
      targetX = 0;
      targetY = 0;
      if (!parallaxRaf) {
        parallaxRaf = requestAnimationFrame(applyParallax);
      }
    });
  }

  // Career Mode Top Tabs highlight switcher
  document.querySelectorAll('.lobby-career-tabs .career-tab').forEach((tab) => {
    tab.addEventListener('click', () => {
      document.querySelectorAll('.lobby-career-tabs .career-tab').forEach((el) => el.classList.remove('active'));
      tab.classList.add('active');
    });
  });

  // 5-Slide Interactive How to Play Modal (#how-to-play-modal)
  document.querySelectorAll('#guideStepTabs .guide-tab-btn').forEach((btn) => {
    btn.addEventListener('click', () => ui.renderGuideSlide(Number(btn.dataset.guideSlide)));
  });
  document.getElementById('btnGuidePrev')?.addEventListener('click', () => {
    ui.renderGuideSlide(ui.guideSlideIndex - 1);
  });
  document.getElementById('btnGuideNext')?.addEventListener('click', () => {
    if (ui.guideSlideIndex >= 4) {
      ui.closeHowToPlayModal();
    } else {
      ui.renderGuideSlide(ui.guideSlideIndex + 1);
    }
  });
  document.getElementById('how-to-play-modal')?.addEventListener('click', (e) => {
    if (e.target.id === 'how-to-play-modal') ui.closeHowToPlayModal();
  });
  document.getElementById('savedMatchesModal')?.addEventListener('click', (e) => {
    if (e.target.id === 'savedMatchesModal') document.getElementById('savedMatchesModal')?.classList.add('hidden');
  });

  document.getElementById('btnOptionsBack')?.addEventListener('click', () => ui.closeOptionsModal());
  document.getElementById('game-options-modal')?.addEventListener('click', (e) => {
    if (e.target.id === 'game-options-modal') ui.closeOptionsModal();
  });

  document.querySelectorAll('.options-tab-btn[data-options-tab]').forEach((btn) => {
    btn.addEventListener('click', () => ui.setOptionsTab(btn.dataset.optionsTab));
  });

  document.querySelectorAll('[data-opt-lang]').forEach((btn) => {
    btn.addEventListener('click', () => setLang(btn.dataset.optLang));
  });

  document.querySelectorAll('[data-opt-timer]').forEach((btn) => {
    btn.addEventListener('click', () => {
      blitzEnabled = btn.dataset.optTimer === 'blitz';
      blitzSecondsLeft = 30;
      updateTurnTimerDisplay();
    });
  });

  document.getElementById('btnOptToggleSfx')?.addEventListener('click', () => {
    const next = !soundFX.isEnabled();
    soundFX.setEnabled(next);
    if (lobbySoundToggle) lobbySoundToggle.checked = next;
    ui.updateSoundButton(next);
    syncOptionsMenuControls();
  });

  document.getElementById('btnOptToggleAmbience')?.addEventListener('click', () => {
    soundFX.setAmbienceEnabled(!soundFX.isAmbienceEnabled());
    syncOptionsMenuControls();
  });

  document.getElementById('btnSaveMatch')?.addEventListener('click', async () => {
    if (!engine?.state) return;
    await persistMatchState('save', engine.state, true);
    const badge = document.getElementById('optionsSaveStatusBadge');
    if (badge) {
      const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      badge.textContent = t('options.savedNowBadge', { time: now });
      badge.classList.remove('hidden');
    }
  });

  document.getElementById('btnCopyMatchCode')?.addEventListener('click', async () => {
    const code = engine?.state?.matchCode || 'LOCAL';
    try {
      await navigator.clipboard?.writeText(code);
    } catch {
      // Clipboard API unavailable in restricted contexts; toast still confirms
    }
    ui.showToast(t('options.copiedToast', { code }));
  });

  document.getElementById('btnBackToLobby')?.addEventListener('click', () => {
    document.getElementById('optionsExitConfirmBox')?.classList.remove('hidden');
  });

  document.getElementById('btnCancelBackToLobby')?.addEventListener('click', () => {
    document.getElementById('optionsExitConfirmBox')?.classList.add('hidden');
  });

  document.getElementById('btnConfirmBackToLobby')?.addEventListener('click', () => {
    ui.closeOptionsModal();
    if (engine?.state) {
      persistMatchState('save', engine.state, false);
      engine.destroy();
    }
    navigateTo('lobby');
    refreshSavedMatchesList();
  });

  document.addEventListener('keydown', (e) => {
    if (e.key !== 'Escape') return;
    if (ui.isNavConfirmOpen()) {
      document.getElementById('btnNavConfirmCancel')?.click();
      return;
    }
    const guideEl = document.getElementById('how-to-play-modal');
    if (guideEl && !guideEl.classList.contains('hidden')) {
      ui.closeHowToPlayModal();
      return;
    }
    const savedModalEl = document.getElementById('savedMatchesModal');
    if (savedModalEl && !savedModalEl.classList.contains('hidden')) {
      savedModalEl.classList.add('hidden');
      return;
    }
    if (ui.isOptionsModalOpen()) {
      ui.closeOptionsModal();
      return;
    }

    for (const id of ['certificateModal', 'tradeModal', 'leaderboardModal']) {
      const el = document.getElementById(id);
      if (el && !el.classList.contains('hidden')) {
        el.classList.add('hidden');
        return;
      }
    }

    const gameView = document.getElementById('gameView');
    if (!gameView || gameView.classList.contains('hidden')) return;

    const hasBlockingModal = ['auctionModal', 'eventCardModal', 'penaltyModal', 'miniGameModal', 'post-match-modal', 'passDeviceCurtain']
      .some((id) => {
        const el = document.getElementById(id);
        return el && !el.classList.contains('hidden');
      });
    if (!hasBlockingModal) {
      openOptionsMenu('general');
    }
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
    ui.renderCustomizeScreen({ selectedBoardTheme, selectedDiceSkin, selectedEventMode });
    refreshSavedMatchesList();

    if (engine?.state) {
      ui.buildBoardTiles(engine.tiles, handleBoardTileClick);
      ui.renderGameState(engine, getActionHandlers());
    }
    const guideEl = document.getElementById('how-to-play-modal');
    if (guideEl && !guideEl.classList.contains('hidden')) {
      ui.renderGuideSlide(ui.guideSlideIndex);
    }
    updateTurnTimerDisplay();
    syncOptionsMenuControls();
  });
}

async function bootstrap() {
  ui.showView('title');
  navHistory.init('title');
  bindGlobalEvents();
  startBlitzTicker();
  ui.applyStaticTranslations();
  ui.renderCustomizeScreen({ selectedBoardTheme, selectedDiceSkin, selectedEventMode });
  updateTurnTimerDisplay();
  renderLobbyLineup();
  ui.updateSoundButton(soundFX.isEnabled());
  await loadBoardFromApiOrFallback();
  await refreshSavedMatchesList();
}

bootstrap();
