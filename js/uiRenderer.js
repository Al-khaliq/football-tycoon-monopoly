/**
 * Football Tycoon Monopoly — UI Renderer & Interactive Modals
 * Renders Brand Logo, Stylized SVG Club Crests, Bilingual UI (ID/EN),
 * On-Board Ownership & Derby +25% Badges, Floating Cash Deltas & Gold Confetti.
 */

import { getTileAbbreviation, getTileGridPosition, TEAM_COLORS, TOKEN_CATALOG } from './boardData.js';
import {
  renderCartoonAvatarSvg,
  renderCartoonBuildingSvg,
  renderCartoonKeeperSvg,
} from './cartoonArt.js';
import { renderBrandLogoSvg, renderClubCrestSvg } from './clubCrests.js';
import { getEventCardMeta, renderEventCardArtSvg } from './eventCardArt.js';
import { renderGlossyIconSvg } from './glossyIcons.js';
import {
  formatLogEntry,
  getLang,
  getLocalizedCard,
  getLocalizedTile,
  getLocalizedUpgradeLabel,
  renderLangToggleHtml,
  setLang,
  t,
} from './i18n.js';
import { renderMysteryScoutTab } from './miniGames.js';
import { normalizePawnId, PAWN_CATALOG, renderChibiPawnSvg } from './pawnArt.js';
import { soundFX } from './soundFX.js';

export function escapeHtml(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function hexToRgba(hex, alpha) {
  const clean = String(hex || '#10b981').replace('#', '');
  const full = clean.length === 3
    ? clean.split('').map((c) => c + c).join('')
    : clean.padEnd(6, '0').slice(0, 6);
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return `rgba(16, 185, 129, ${alpha})`;
  const r = (num >> 16) & 255;
  const g = (num >> 8) & 255;
  const b = num & 255;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function getManagerInitials(name) {
  const words = String(name || 'M').trim().split(/\s+/).filter(Boolean);
  if (words.length >= 2) {
    return `${words[0][0]}${words[1][0]}`.toUpperCase();
  }
  return words[0].slice(0, 2).toUpperCase();
}

export function renderTokenSvg(tokenId, size = 16, jerseyColor = '#60519B') {
  return renderChibiPawnSvg(tokenId, jerseyColor, size);
}

export function formatCompactCash(amount) {
  const n = Number(amount) || 0;
  const abs = Math.abs(n);
  const sign = n < 0 ? '-' : '';
  if (abs >= 1000) {
    return `${sign}€${(abs / 1000).toFixed(1).replace(/\.0$/, '')}k`;
  }
  return `${sign}€${abs}M`;
}

function getSpecialTileIcon(tile) {
  switch (tile.tile_type) {
    case 'start': return '⚽';
    case 'chance':
    case 'var': return '📺';
    case 'community':
    case 'federation':
    case 'ruang_ganti':
    case 'dressing_room': return '💼';
    case 'tax': return '💸';
    case 'jail': return '🟥';
    case 'free_parking': return '⛳';
    case 'go_to_jail': return '🚨';
    default: return '';
  }
}

export class UIRenderer {
  constructor() {
    this.el = {
      titleScreen: document.getElementById('title-screen'),
      lobbyView: document.getElementById('lobbyView'),
      customizeScreen: document.getElementById('customize-screen'),
      gameView: document.getElementById('gameView'),
      titleBrandLogo: document.getElementById('titleBrandLogo'),
      lobbyBrandLogo: document.getElementById('lobbyBrandLogo'),
      customizeBrandLogo: document.getElementById('customizeBrandLogo'),
      hudBrandLogo: document.getElementById('hudBrandLogo'),
      centerBrandLogo: document.getElementById('centerBrandLogo'),
      titleLangToggle: document.getElementById('titleLangToggle'),
      lobbyLangToggle: document.getElementById('lobbyLangToggle'),
      customizeLangToggle: document.getElementById('customizeLangToggle'),
      hudLangToggle: document.getElementById('hudLangToggle'),
      boardThemeGrid: document.getElementById('boardThemeGrid'),
      themeShowcaseCounter: document.getElementById('themeShowcaseCounter'),
      diceSkinGrid: document.getElementById('diceSkinGrid'),
      showcaseDiceArena: document.getElementById('showcaseDiceArena'),
      showcaseDiceVfxLayer: document.getElementById('showcaseDiceVfxLayer'),
      showcaseDiceUnit1: document.getElementById('showcaseDiceUnit1'),
      showcaseDiceUnit2: document.getElementById('showcaseDiceUnit2'),
      showcaseDice1: document.getElementById('showcaseDice1'),
      showcaseDice2: document.getElementById('showcaseDice2'),
      diceShowcaseTitle: document.getElementById('diceShowcaseTitle'),
      diceShowcaseDesc: document.getElementById('diceShowcaseDesc'),
      diceShowcaseCounter: document.getElementById('diceShowcaseCounter'),
      navConfirmModal: document.getElementById('navConfirmModal'),
      navConfirmHint: document.getElementById('navConfirmHint'),
      btnNavConfirmYes: document.getElementById('btnNavConfirmYes'),
      btnNavConfirmCancel: document.getElementById('btnNavConfirmCancel'),
      titleSyncText: document.getElementById('titleSyncText'),
      titleFooterSync: document.getElementById('titleFooterSync'),
      titleSavedBadge: document.getElementById('titleSavedBadge'),
      titleHeroParallax: document.getElementById('titleHeroParallax'),
      btnTitleToggleSound: document.getElementById('btnTitleToggleSound'),
      titleSfxIcon: document.getElementById('titleSfxIcon'),
      titleSavedMatchesList: document.getElementById('titleSavedMatchesList'),
      savedMatchesModal: document.getElementById('savedMatchesModal'),
      btnClearAllMatches: document.getElementById('btnClearAllMatches'),
      savedModalClearConfirm: document.getElementById('savedModalClearConfirm'),
      savedModalClearConfirmText: document.getElementById('savedModalClearConfirmText'),
      dataSourcePill: document.getElementById('dataSourcePill'),
      lobbyPlayerSlots: document.getElementById('lobbyPlayerSlots'),
      savedMatchesList: document.getElementById('savedMatchesList'),
      howToPlayModal: document.getElementById('how-to-play-modal'),
      guideVisualStage: document.getElementById('guideVisualStage'),
      guideSlideContent: document.getElementById('guideSlideContent'),
      guideStepCounter: document.getElementById('guideStepCounter'),
      btnGuidePrev: document.getElementById('btnGuidePrev'),
      btnGuideNext: document.getElementById('btnGuideNext'),
      hudMatchTitle: document.getElementById('hudMatchTitle'),
      hudMatchCode: document.getElementById('hudMatchCode'),
      hudTurnNumber: document.getElementById('hudTurnNumber'),
      hudHeaderCash: document.getElementById('hudHeaderCash'),
      hudHeaderCoinIcon: document.getElementById('hudHeaderCoinIcon'),
      hudHeaderBoltIcon: document.getElementById('hudHeaderBoltIcon'),
      playersDockCard: document.querySelector('.players-dock-card'),
      playersPanel: document.getElementById('playersPanel'),
      gameOptionsModal: document.getElementById('game-options-modal'),
      activeTurnPill: document.getElementById('activeTurnPill'),
      phaseBadge: document.getElementById('phaseBadge'),
      btnRollDice: document.getElementById('btnRollDice'),
      btnEndTurn: document.getElementById('btnEndTurn'),
      btnPayBail: document.getElementById('btnPayBail'),
      btnUseAppeal: document.getElementById('btnUseAppeal'),
      jailActionsRow: document.getElementById('jailActionsRow'),
      btnManageClubs: document.getElementById('btnManageClubs'),
      btnProposeTrade: document.getElementById('btnProposeTrade'),
      btnOpenBarter: document.getElementById('btnOpenBarter'),
      btnBorrowLoan: document.getElementById('btnBorrowLoan'),
      btnRepayLoan: document.getElementById('btnRepayLoan'),
      loanStatusBadge: document.getElementById('loanStatusBadge'),
      centerRoundLabel: document.getElementById('centerRoundLabel'),
      centerTimerValue: document.getElementById('centerTimerValue'),
      btnToggleTurnTimer: document.getElementById('btnToggleTurnTimer'),
      boardStage: document.getElementById('boardStage'),
      monopolyBoard: document.getElementById('monopolyBoard'),
      boardPayoutLayer: document.getElementById('boardPayoutLayer'),
      fergieTimeBanner: document.getElementById('fergieTimeBanner'),
      jackpotAmount: document.getElementById('jackpotAmount'),
      diceArena: document.getElementById('diceArena'),
      diceVfxLayer: document.getElementById('diceVfxLayer'),
      diceUnit1: document.getElementById('diceUnit1'),
      diceUnit2: document.getElementById('diceUnit2'),
      dice1: document.getElementById('dice1'),
      dice2: document.getElementById('dice2'),
      diceResultBadge: document.getElementById('diceResultBadge'),
      centerPromptText: document.getElementById('centerPromptText'),
      centerDecisionButtons: document.getElementById('centerDecisionButtons'),
      matchLogFeed: document.getElementById('matchLogFeed'),
      boardCenter: document.querySelector('.board-center'),
      centerCommentaryBox: document.getElementById('centerCommentaryBox'),
      centerActionBanner: document.getElementById('centerActionBanner'),
      mobileCommentaryDock: document.getElementById('mobileCommentaryDock'),
      passDeviceCurtain: document.getElementById('passDeviceCurtain'),
      curtainTokenBadge: document.getElementById('curtainTokenBadge'),
      curtainManagerName: document.getElementById('curtainManagerName'),
      curtainSubtitle: document.getElementById('curtainSubtitle'),
      certificateModal: document.getElementById('certificateModal'),
      certificateModalBody: document.getElementById('certificateModalBody'),
      auctionModal: document.getElementById('auctionModal'),
      auctionModalBody: document.getElementById('auctionModalBody'),
      tradeModal: document.getElementById('tradeModal'),
      tradeModalBody: document.getElementById('tradeModalBody'),
      eventCardModal: document.getElementById('eventCardModal'),
      eventCardModalBody: document.getElementById('eventCardModalBody'),
      penaltyModal: document.getElementById('penaltyModal'),
      penaltyModalBody: document.getElementById('penaltyModalBody'),
      leaderboardModal: document.getElementById('leaderboardModal'),
      leaderboardModalBody: document.getElementById('leaderboardModalBody'),
      hofSourceBadge: document.getElementById('hofSourceBadge'),
      postMatchModal: document.getElementById('post-match-modal'),
      postMatchModalBody: document.getElementById('postMatchModalBody'),
      toastContainer: document.getElementById('toastContainer'),
      btnToggleSound: document.getElementById('btnToggleSound'),
      confettiCanvas: document.getElementById('confettiCanvas'),
    };
    this.tileElements = new Map();
    this._pendingCashDeltas = [];
    this._activeSpeechBubbles = new Map();
    this._activeModalClosers = new Set();
    this._confettiRaf = null;
    this.guideSlideIndex = 0;

    this.renderBrandLogos();
    this.renderLangToggles();
    this.renderStaticGlossyIcons();
    this.initResponsiveLayoutSync();
  }

  initResponsiveLayoutSync() {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') return;
    this._mobilePortraitQuery = window.matchMedia('(max-width: 768px)');
    const sync = () => this.syncResponsiveCommentaryPlacement();
    if (typeof this._mobilePortraitQuery.addEventListener === 'function') {
      this._mobilePortraitQuery.addEventListener('change', sync);
    } else if (typeof this._mobilePortraitQuery.addListener === 'function') {
      this._mobilePortraitQuery.addListener(sync);
    }
    sync();
  }

  syncResponsiveCommentaryPlacement() {
    const box = this.el.centerCommentaryBox;
    const mobileDock = this.el.mobileCommentaryDock;
    const center = this.el.boardCenter;
    const banner = this.el.centerActionBanner;
    if (!box || !mobileDock || !center) return;

    const isMobilePortrait = this._mobilePortraitQuery
      ? this._mobilePortraitQuery.matches
      : (typeof window !== 'undefined' && window.innerWidth <= 768);

    if (isMobilePortrait) {
      if (box.parentElement !== mobileDock) {
        mobileDock.appendChild(box);
      }
    } else if (box.parentElement !== center) {
      if (banner && banner.parentElement === center) {
        center.insertBefore(box, banner);
      } else {
        center.appendChild(box);
      }
    }
  }

  renderStaticGlossyIcons() {
    if (this.el.hudHeaderCoinIcon) {
      this.el.hudHeaderCoinIcon.innerHTML = renderGlossyIconSvg('coin', 18);
    }
    if (this.el.hudHeaderBoltIcon) {
      this.el.hudHeaderBoltIcon.innerHTML = renderGlossyIconSvg('lightning', 16);
    }
    document.querySelectorAll('[data-glossy-icon]').forEach((slot) => {
      slot.innerHTML = renderGlossyIconSvg(slot.dataset.glossyIcon, 18);
    });
  }

  renderBrandLogos() {
    if (this.el.titleBrandLogo) {
      this.el.titleBrandLogo.innerHTML = renderBrandLogoSvg({ compact: true });
    }
    if (this.el.lobbyBrandLogo) {
      this.el.lobbyBrandLogo.innerHTML = renderBrandLogoSvg({ compact: false });
    }
    if (this.el.customizeBrandLogo) {
      this.el.customizeBrandLogo.innerHTML = renderBrandLogoSvg({ compact: true });
    }
    if (this.el.hudBrandLogo) {
      this.el.hudBrandLogo.innerHTML = renderBrandLogoSvg({ compact: true });
    }
  }

  renderLangToggles() {
    const html = renderLangToggleHtml();
    [this.el.titleLangToggle, this.el.lobbyLangToggle, this.el.customizeLangToggle, this.el.hudLangToggle].forEach((mount) => {
      if (!mount) return;
      mount.innerHTML = html;
      mount.querySelectorAll('[data-set-lang]').forEach((btn) => {
        btn.addEventListener('click', () => setLang(btn.dataset.setLang));
      });
    });
  }

  applyStaticTranslations() {
    document.documentElement.lang = getLang();
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      el.textContent = t(el.dataset.i18n);
    });
    document.querySelectorAll('[data-i18n-title]').forEach((el) => {
      el.title = t(el.dataset.i18nTitle);
    });
    document.querySelectorAll('#playerCountSelector .count-tab').forEach((tab) => {
      tab.textContent = t('lobby.managersCount', { n: tab.dataset.count });
    });
    const matchInput = document.getElementById('inputMatchName');
    if (matchInput && !matchInput.dataset.userEdited) {
      matchInput.value = t('lobby.defaultMatchName');
    }
  }

  resetCashTracker() {
    this._pendingCashDeltas = [];
    this._activeSpeechBubbles.clear();
    this.el.playersDockCard?.querySelectorAll('.cash-delta-float').forEach((n) => n.remove());
  }

  showCashDelta(playerId, amount) {
    const delta = Math.round(Number(amount));
    if (!Number.isFinite(delta) || delta === 0) return;

    try {
      const dock = this.el.playersDockCard;
      const card = this.el.playersPanel?.querySelector(`.player-card[data-player-id="${playerId}"]`);
      if (!dock || !card) {
        this._pendingCashDeltas.push({ playerId, amount: delta });
        return;
      }

      const dockRect = dock.getBoundingClientRect();
      const cardRect = card.getBoundingClientRect();
      if (!dockRect || !cardRect || dockRect.width === 0 || cardRect.width === 0) {
        return;
      }

      const existingCount = dock.querySelectorAll('.cash-delta-float').length;
      const badge = document.createElement('span');
      badge.className = `cash-delta-float ${delta > 0 ? 'cash-delta-float--pos' : 'cash-delta-float--neg'}`;
      badge.textContent = `${delta > 0 ? '+' : '-'}€${Math.abs(delta)}M`;
      badge.style.top = `${Math.round(cardRect.top - dockRect.top - 6 - Math.min(2, existingCount) * 18)}px`;
      badge.style.right = `${Math.max(8, Math.round(dockRect.right - cardRect.right + 10))}px`;
      dock.appendChild(badge);
      setTimeout(() => badge.remove(), 1320);
    } catch {
      // Ignore DOM measurement issues cleanly
    }
  }

  triggerSpeechBubble(playerId, bubbleKey) {
    this._activeSpeechBubbles.set(playerId, {
      key: bubbleKey,
      expiresAt: Date.now() + 1850,
    });
  }

  setDataSourceStatus(source) {
    const pill = this.el.dataSourcePill;
    const msg = source === 'mysql' ? t('lobby.apiMysql') : t('lobby.apiLocal');
    if (pill) {
      pill.className = source === 'mysql' ? 'status-pill status-pill--mysql' : 'status-pill status-pill--local';
      pill.textContent = msg;
    }
    if (this.el.titleSyncText) {
      this.el.titleSyncText.textContent = msg;
    }
    if (this.el.titleFooterSync) {
      this.el.titleFooterSync.textContent = msg;
    }
  }

  showView(viewName) {
    this.el.titleScreen?.classList.toggle('hidden', viewName !== 'title');
    this.el.lobbyView?.classList.toggle('hidden', viewName !== 'lobby');
    this.el.customizeScreen?.classList.toggle('hidden', viewName !== 'customize');
    this.el.gameView?.classList.toggle('hidden', viewName !== 'game');
    if (viewName === 'game') {
      this.syncResponsiveCommentaryPlacement();
    } else {
      this.closeOptionsModal();
    }
    if (typeof window !== 'undefined' && typeof window.scrollTo === 'function') {
      try {
        window.scrollTo({ top: 0, behavior: 'instant' });
      } catch {
        window.scrollTo(0, 0);
      }
    }
  }

  openNavConfirm({ from = 'lobby', onConfirm, onCancel } = {}) {
    const modal = this.el.navConfirmModal;
    if (!modal) {
      if (typeof onConfirm === 'function') onConfirm();
      return;
    }

    if (this.el.navConfirmHint) {
      this.el.navConfirmHint.classList.toggle('hidden', from !== 'game');
    }

    modal.classList.remove('hidden');

    const cleanup = () => {
      if (this.el.btnNavConfirmYes) this.el.btnNavConfirmYes.onclick = null;
      if (this.el.btnNavConfirmCancel) this.el.btnNavConfirmCancel.onclick = null;
      modal.onclick = null;
    };

    const handleCancel = () => {
      this.closeNavConfirm();
      cleanup();
      if (typeof onCancel === 'function') onCancel();
    };

    const handleConfirm = () => {
      this.closeNavConfirm();
      cleanup();
      if (typeof onConfirm === 'function') onConfirm();
    };

    if (this.el.btnNavConfirmYes) this.el.btnNavConfirmYes.onclick = handleConfirm;
    if (this.el.btnNavConfirmCancel) this.el.btnNavConfirmCancel.onclick = handleCancel;
    modal.onclick = (e) => {
      if (e.target === modal) handleCancel();
    };
  }

  closeNavConfirm() {
    this.el.navConfirmModal?.classList.add('hidden');
  }

  isNavConfirmOpen() {
    return Boolean(this.el.navConfirmModal && !this.el.navConfirmModal.classList.contains('hidden'));
  }

  applyBoardAndDiceAppearance({ boardTheme = 'standard', diceSkin = 'classic' } = {}) {
    const validTheme = ['standard', 'madrid', 'mu'].includes(boardTheme) ? boardTheme : 'standard';
    const validDice = ['classic', 'skull', 'angel_demon'].includes(diceSkin) ? diceSkin : 'classic';
    if (this.el.gameView) {
      this.el.gameView.dataset.boardTheme = validTheme;
    }
    if (this.el.diceArena) {
      this.el.diceArena.dataset.diceSkin = validDice;
    }
  }

  renderCustomizeScreen({ selectedBoardTheme = 'standard', selectedDiceSkin = 'classic', selectedEventMode = 'standard' } = {}) {
    const themeOrder = ['standard', 'madrid', 'mu'];
    const activeTheme = themeOrder.includes(selectedBoardTheme) ? selectedBoardTheme : 'standard';
    const activeThemeIdx = themeOrder.indexOf(activeTheme);
    const prevTheme = themeOrder[(activeThemeIdx - 1 + themeOrder.length) % themeOrder.length];
    const nextTheme = themeOrder[(activeThemeIdx + 1) % themeOrder.length];

    const diceMetaMap = {
      classic: { index: 1, titleKey: 'custom.diceClassic', descKey: 'custom.diceClassicSub' },
      skull: { index: 2, titleKey: 'custom.diceSkull', descKey: 'custom.diceSkullSub' },
      angel_demon: { index: 3, titleKey: 'custom.diceAngelDemon', descKey: 'custom.diceAngelDemonSub' },
    };
    const activeDice = diceMetaMap[selectedDiceSkin] ? selectedDiceSkin : 'classic';
    const meta = diceMetaMap[activeDice];

    document.querySelectorAll('[data-board-theme-choice]').forEach((card) => {
      const choice = card.dataset.boardThemeChoice;
      const selected = choice === activeTheme;
      card.classList.toggle('is-selected', selected);
      card.classList.toggle('is-active', selected);
      card.classList.toggle('is-prev', choice === prevTheme);
      card.classList.toggle('is-next', choice === nextTheme);
      card.setAttribute('aria-pressed', selected ? 'true' : 'false');
    });

    if (this.el.themeShowcaseCounter) {
      this.el.themeShowcaseCounter.textContent = `${activeThemeIdx + 1} / ${themeOrder.length}`;
    }

    document.querySelectorAll('[data-dice-skin-choice]').forEach((card) => {
      const selected = card.dataset.diceSkinChoice === activeDice;
      card.classList.toggle('is-selected', selected);
      card.setAttribute('aria-pressed', selected ? 'true' : 'false');
    });

    document.querySelectorAll('[data-event-mode-choice]').forEach((card) => {
      const selected = card.dataset.eventModeChoice === selectedEventMode;
      card.classList.toggle('is-selected', selected);
      card.setAttribute('aria-pressed', selected ? 'true' : 'false');
    });

    if (this.el.showcaseDiceArena) {
      this.el.showcaseDiceArena.dataset.diceSkin = activeDice;
    }
    if (this.el.diceShowcaseTitle) {
      this.el.diceShowcaseTitle.textContent = t(meta.titleKey);
    }
    if (this.el.diceShowcaseDesc) {
      this.el.diceShowcaseDesc.textContent = t(meta.descKey);
    }
    if (this.el.diceShowcaseCounter) {
      this.el.diceShowcaseCounter.textContent = `${meta.index} / 3`;
    }
  }

  triggerDiceLandingVfx(skin = 'classic', { vfxLayer = this.el.diceVfxLayer, triggerBoardQuake = true } = {}) {
    if (!vfxLayer || typeof document === 'undefined') return;

    if (skin === 'skull') {
      soundFX.playDiceImpact('skull');
      if (triggerBoardQuake && this.el.monopolyBoard) {
        this.el.monopolyBoard.classList.remove('dice-quake');
        void this.el.monopolyBoard.offsetWidth;
        this.el.monopolyBoard.classList.add('dice-quake');
        setTimeout(() => this.el.monopolyBoard?.classList.remove('dice-quake'), 560);
      }

      const ring = document.createElement('span');
      ring.className = 'dice-shockwave-ring';
      ring.style.left = '50%';
      ring.style.top = '52%';
      vfxLayer.appendChild(ring);
      setTimeout(() => ring.remove(), 660);

      const smokeOffsets = [
        { x: -34, y: -12 }, { x: -18, y: -22 }, { x: 0, y: -26 },
        { x: 20, y: -20 }, { x: 34, y: -10 }, { x: -8, y: 12 },
      ];
      smokeOffsets.forEach(({ x, y }) => {
        const puff = document.createElement('span');
        puff.className = 'dice-smoke-puff';
        puff.style.left = '50%';
        puff.style.top = '52%';
        puff.style.setProperty('--vx', `${x}px`);
        puff.style.setProperty('--vy', `${y}px`);
        vfxLayer.appendChild(puff);
        setTimeout(() => puff.remove(), 820);
      });
      return;
    }

    if (skin === 'angel_demon') {
      soundFX.playDiceImpact('angel_demon');
      const angelOffsets = [
        { left: '28%', dx: -24, dy: -26 },
        { left: '32%', dx: -10, dy: -34 },
        { left: '36%', dx: 8, dy: -30 },
        { left: '26%', dx: -28, dy: -14 },
        { left: '34%', dx: -16, dy: -20 },
        { left: '38%', dx: 12, dy: -16 },
      ];
      angelOffsets.forEach(({ left, dx, dy }) => {
        const feather = document.createElement('span');
        feather.className = 'dice-feather-particle';
        feather.style.left = left;
        feather.style.top = '48%';
        feather.style.setProperty('--vx', `${dx}px`);
        feather.style.setProperty('--vy', `${dy}px`);
        vfxLayer.appendChild(feather);
        setTimeout(() => feather.remove(), 920);
      });

      const demonOffsets = [
        { left: '64%', dx: -8, dy: -28 },
        { left: '68%', dx: 14, dy: -34 },
        { left: '72%', dx: 26, dy: -24 },
        { left: '62%', dx: -14, dy: -16 },
        { left: '70%', dx: 18, dy: -18 },
        { left: '74%', dx: 28, dy: -10 },
      ];
      demonOffsets.forEach(({ left, dx, dy }) => {
        const ember = document.createElement('span');
        ember.className = 'dice-ember-particle';
        ember.style.left = left;
        ember.style.top = '52%';
        ember.style.setProperty('--vx', `${dx}px`);
        ember.style.setProperty('--vy', `${dy}px`);
        vfxLayer.appendChild(ember);
        setTimeout(() => ember.remove(), 820);
      });
    }
  }

  animateShowcaseDiceRoll(diceSkin = 'classic') {
    const { showcaseDiceUnit1, showcaseDiceUnit2, showcaseDice1, showcaseDice2, showcaseDiceArena, showcaseDiceVfxLayer } = this.el;
    if (showcaseDiceArena) {
      showcaseDiceArena.dataset.diceSkin = diceSkin;
    }
    const units = [showcaseDiceUnit1, showcaseDiceUnit2].filter(Boolean);
    const d1 = Math.floor(Math.random() * 6) + 1;
    const d2 = Math.floor(Math.random() * 6) + 1;

    units.forEach((u) => {
      u.classList.remove('is-floating', 'is-bouncing', 'is-settling');
      void u.offsetWidth;
      u.classList.add('is-tumbling');
    });

    setTimeout(() => {
      if (showcaseDice1) showcaseDice1.dataset.face = String(d1);
      if (showcaseDice2) showcaseDice2.dataset.face = String(d2);
      units.forEach((u) => {
        u.classList.remove('is-tumbling');
        u.classList.add('is-bouncing');
      });
    }, 280);

    setTimeout(() => {
      units.forEach((u) => {
        u.classList.remove('is-bouncing');
        u.classList.add('is-settling');
      });
      this.triggerDiceLandingVfx(diceSkin, { vfxLayer: showcaseDiceVfxLayer, triggerBoardQuake: false });
    }, 560);

    setTimeout(() => {
      units.forEach((u) => {
        u.classList.remove('is-settling');
        u.classList.add('is-floating');
      });
    }, 840);
  }

  _renderGuideVisualSvg(idx) {
    switch (idx) {
      case 0:
        return `<svg viewBox="0 0 180 150" width="170" height="142" aria-hidden="true">
          <rect x="16" y="42" width="54" height="54" rx="12" fill="#FFFFFF" stroke="#1E293B" stroke-width="3"/>
          <circle cx="33" cy="59" r="5" fill="#0F172A"/><circle cx="53" cy="79" r="5" fill="#0F172A"/>
          <rect x="52" y="22" width="54" height="54" rx="12" fill="#FEF08A" stroke="#1E293B" stroke-width="3"/>
          <circle cx="79" cy="49" r="6" fill="#E11D48"/>
          <rect x="18" y="106" width="144" height="30" rx="10" fill="#22C55E" stroke="#BBF7D0" stroke-width="2"/>
          <text x="90" y="126" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="14" fill="#FFFFFF">KICK-OFF +€200M</text>
          <path d="M126 24 h34 v18 c0 12 -8 20 -17 20 s-17 -8 -17 -20 z" fill="#FACC15" stroke="#1E293B" stroke-width="2.5"/>
          <rect x="135" y="62" width="16" height="14" fill="#B45309"/>
          <rect x="128" y="74" width="30" height="7" rx="3" fill="#78350F"/>
        </svg>`;
      case 1:
        return `<svg viewBox="0 0 180 150" width="170" height="142" aria-hidden="true">
          <rect x="14" y="24" width="46" height="70" rx="8" fill="#FFFFFF" stroke="#0F172A" stroke-width="2.5"/>
          <rect x="14" y="24" width="46" height="16" rx="5" fill="#3B82F6"/>
          <rect x="67" y="24" width="46" height="70" rx="8" fill="#FFFFFF" stroke="#0F172A" stroke-width="2.5"/>
          <rect x="67" y="24" width="46" height="16" rx="5" fill="#3B82F6"/>
          <rect x="120" y="24" width="46" height="70" rx="8" fill="#FFFFFF" stroke="#0F172A" stroke-width="2.5"/>
          <rect x="120" y="24" width="46" height="16" rx="5" fill="#3B82F6"/>
          <polygon points="90,50 100,66 80,66" fill="#22C55E" stroke="#0F172A" stroke-width="2"/>
          <rect x="32" y="106" width="116" height="28" rx="9" fill="#FACC15" stroke="#854D0E" stroke-width="2"/>
          <text x="90" y="125" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="13" fill="#0F172A">DERBY +25% • ★5</text>
        </svg>`;
      case 2:
        return `<svg viewBox="0 0 180 150" width="170" height="142" aria-hidden="true">
          <rect x="16" y="24" width="66" height="52" rx="10" fill="#38BDF8" stroke="#E0F2FE" stroke-width="2.5"/>
          <text x="49" y="57" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="24" fill="#FFFFFF">⇄</text>
          <rect x="98" y="24" width="66" height="52" rx="10" fill="#F59E0B" stroke="#FEF08A" stroke-width="2.5"/>
          <text x="131" y="55" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="15" fill="#0F172A">AUCTION</text>
          <rect x="20" y="92" width="140" height="38" rx="10" fill="#1E3A8A" stroke="#60A5FA" stroke-width="2.5"/>
          <text x="90" y="116" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="14" fill="#FEF08A">🏦 LOAN €500M</text>
        </svg>`;
      case 3:
        return `<svg viewBox="0 0 180 150" width="170" height="142" aria-hidden="true">
          <rect x="20" y="16" width="140" height="58" rx="8" fill="#065F46" stroke="#FFFFFF" stroke-width="3"/>
          <circle cx="90" cy="45" r="14" fill="#FFFFFF" stroke="#0F172A" stroke-width="2.5"/>
          <text x="90" y="50" text-anchor="middle" font-size="14">⚽</text>
          <rect x="18" y="88" width="68" height="44" rx="10" fill="#E11D48" stroke="#FECDD3" stroke-width="2"/>
          <text x="52" y="115" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="12" fill="#FFFFFF">SCOUT</text>
          <rect x="94" y="88" width="68" height="44" rx="10" fill="#FACC15" stroke="#FEF9C3" stroke-width="2"/>
          <text x="128" y="115" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="12" fill="#0F172A">VAR 50:50</text>
        </svg>`;
      default:
        return `<svg viewBox="0 0 180 150" width="170" height="142" aria-hidden="true">
          <rect x="22" y="22" width="54" height="74" rx="8" fill="#E11D48" stroke="#FFFFFF" stroke-width="2.5" transform="rotate(-8 49 59)"/>
          <rect x="98" y="22" width="58" height="74" rx="8" fill="#0EA5E9" stroke="#E0F2FE" stroke-width="2.5"/>
          <text x="127" y="65" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="15" fill="#FFFFFF">VAR</text>
          <rect x="24" y="108" width="132" height="28" rx="9" fill="#22C55E" stroke="#BBF7D0" stroke-width="2"/>
          <text x="90" y="127" text-anchor="middle" font-family="Fredoka,sans-serif" font-weight="700" font-size="12" fill="#FFFFFF">BAIL • APPEAL • DOUBLES</text>
        </svg>`;
    }
  }

  openHowToPlayModal(initialSlide = 0) {
    this.guideSlideIndex = Math.max(0, Math.min(4, Number(initialSlide) || 0));
    this.renderGuideSlide(this.guideSlideIndex);
    this.el.howToPlayModal?.classList.remove('hidden');
  }

  closeHowToPlayModal() {
    this.el.howToPlayModal?.classList.add('hidden');
  }

  renderGuideSlide(slideIdx) {
    const idx = Math.max(0, Math.min(4, Number(slideIdx) || 0));
    this.guideSlideIndex = idx;
    const key = `s${idx + 1}`;

    document.querySelectorAll('#guideStepTabs .guide-tab-btn').forEach((btn) => {
      btn.classList.toggle('active', Number(btn.dataset.guideSlide) === idx);
    });

    if (this.el.guideVisualStage) {
      this.el.guideVisualStage.innerHTML = this._renderGuideVisualSvg(idx);
    }

    if (this.el.guideSlideContent) {
      this.el.guideSlideContent.innerHTML = `
        <h3>${escapeHtml(t(`guide.${key}.title`))}</h3>
        <p class="guide-slide-sub">${escapeHtml(t(`guide.${key}.sub`))}</p>
        <ul class="guide-bullets">
          <li>${escapeHtml(t(`guide.${key}.b1`))}</li>
          <li>${escapeHtml(t(`guide.${key}.b2`))}</li>
          <li>${escapeHtml(t(`guide.${key}.b3`))}</li>
        </ul>
      `;
    }

    if (this.el.guideStepCounter) {
      this.el.guideStepCounter.textContent = t('guide.stepCounter', { cur: idx + 1, total: 5 });
    }
    if (this.el.btnGuidePrev) {
      this.el.btnGuidePrev.disabled = idx === 0;
    }
    if (this.el.btnGuideNext) {
      this.el.btnGuideNext.textContent = idx === 4 ? t('guide.doneBtn') : t('guide.nextBtn');
    }
  }

  openOptionsModal(initialTab = 'general') {
    if (!this.el.gameOptionsModal) return;
    this.el.gameOptionsModal.classList.remove('hidden');
    this.setOptionsTab(initialTab);
  }

  closeOptionsModal() {
    this.el.gameOptionsModal?.classList.add('hidden');
    document.getElementById('optionsExitConfirmBox')?.classList.add('hidden');
  }

  isOptionsModalOpen() {
    return Boolean(this.el.gameOptionsModal && !this.el.gameOptionsModal.classList.contains('hidden'));
  }

  setOptionsTab(tabName) {
    if (!this.el.gameOptionsModal) return;
    this.el.gameOptionsModal.querySelectorAll('.options-tab-btn').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.optionsTab === tabName);
    });
    this.el.gameOptionsModal.querySelectorAll('.options-tab-panel').forEach((panel) => {
      panel.classList.toggle('hidden', panel.dataset.optionsPanel !== tabName);
    });
    if (tabName !== 'exit') {
      document.getElementById('optionsExitConfirmBox')?.classList.add('hidden');
    }
  }

  updateSoundButton(enabled) {
    if (this.el.btnToggleSound) {
      this.el.btnToggleSound.innerHTML = renderGlossyIconSvg(enabled ? 'soundOn' : 'soundOff', 18);
      this.el.btnToggleSound.title = enabled ? t('hud.sfxOn') : t('hud.sfxOff');
      this.el.btnToggleSound.classList.toggle('is-muted', !enabled);
    }
    if (this.el.btnTitleToggleSound) {
      this.el.btnTitleToggleSound.classList.toggle('is-muted', !enabled);
      this.el.btnTitleToggleSound.title = enabled ? t('hud.sfxOn') : t('hud.sfxOff');
    }
    if (this.el.titleSfxIcon) {
      this.el.titleSfxIcon.textContent = enabled ? '🔊' : '🔇';
    }
  }

  showToast(message, kind = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast-msg ${kind === 'error' ? 'toast-msg--error' : kind === 'warn' ? 'toast-msg--warn' : ''}`;
    toast.textContent = message;
    this.el.toastContainer.appendChild(toast);
    setTimeout(() => toast.remove(), 3600);
  }

  launchGoldConfetti(durationMs = 2700) {
    const canvas = this.el.confettiCanvas;
    if (!canvas) return;
    if (this._confettiRaf) {
      cancelAnimationFrame(this._confettiRaf);
    }

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;
    canvas.classList.remove('hidden');

    const ctx = canvas.getContext('2d');
    const palette = ['#fbbf24', '#f59e0b', '#fef08a', '#10b981', '#ffffff'];
    const particles = Array.from({ length: 95 }, () => ({
      x: Math.random() * canvas.width,
      y: -20 - Math.random() * 140,
      w: 6 + Math.random() * 6,
      h: 9 + Math.random() * 7,
      vx: (Math.random() - 0.5) * 4.5,
      vy: 3.2 + Math.random() * 4.5,
      rot: Math.random() * Math.PI * 2,
      vr: (Math.random() - 0.5) * 0.2,
      color: palette[Math.floor(Math.random() * palette.length)],
    }));

    const start = performance.now();
    const tick = (now) => {
      const elapsed = now - start;
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.06;
        p.rot += p.vr;

        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.rot);
        ctx.fillStyle = p.color;
        ctx.fillRect(-p.w / 2, -p.h / 2, p.w, p.h);
        ctx.restore();
      }

      if (elapsed < durationMs) {
        this._confettiRaf = requestAnimationFrame(tick);
      } else {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        canvas.classList.add('hidden');
        this._confettiRaf = null;
      }
    };

    this._confettiRaf = requestAnimationFrame(tick);
  }

  renderLobbySlots(slots, activeSlotIdx = 0, onChange, onSelectSlot) {
    if (typeof activeSlotIdx === 'function') {
      onSelectSlot = onChange;
      onChange = activeSlotIdx;
      activeSlotIdx = 0;
    }
    if (!this.el.lobbyPlayerSlots || !Array.isArray(slots) || slots.length === 0) return;

    const activeIdx = Math.max(0, Math.min(slots.length - 1, Number(activeSlotIdx) || 0));
    const slot = slots[activeIdx];
    const isEn = getLang() === 'en';
    const activeCharId = normalizePawnId(slot.token);
    let activeCharIdx = PAWN_CATALOG.findIndex((c) => c.id === activeCharId);
    if (activeCharIdx < 0) activeCharIdx = 0;
    const totalChars = PAWN_CATALOG.length;
    const prevCharIdx = (activeCharIdx - 1 + totalChars) % totalChars;
    const nextCharIdx = (activeCharIdx + 1) % totalChars;
    const activeCharObj = PAWN_CATALOG[activeCharIdx];

    const roleTierBadge = slot.type === 'bot'
      ? (slot.difficulty === 'Agak Jago' ? t('lobby.diffJago') : t('lobby.diffNormal'))
      : t('lobby.typeHuman');

    const slotTabsHtml = slots
      .map((s, idx) => {
        const isCurrent = idx === activeIdx;
        const sRole = s.type === 'bot'
          ? (s.difficulty === 'Agak Jago' ? t('lobby.diffJago') : t('lobby.diffNormal'))
          : t('lobby.typeHuman');
        const charLabel = PAWN_CATALOG.find((c) => c.id === normalizePawnId(s.token))?.label || 'TELLER';
        return `
          <button
            type="button"
            class="lobby-slot-tab ${isCurrent ? 'is-active' : ''}"
            data-select-slot="${idx}"
            aria-pressed="${isCurrent ? 'true' : 'false'}"
          >
            <span class="lobby-slot-tab-avatar" style="background:${escapeHtml(s.color)};">
              ${renderChibiPawnSvg(s.token, s.color, 26)}
            </span>
            <span class="lobby-slot-tab-meta">
              <span class="lobby-slot-tab-title">
                <span class="lobby-slot-color-dot" style="background:${escapeHtml(s.color)};"></span>
                <span>${escapeHtml(s.name || t('lobby.slotLabel', { n: idx + 1 }))}</span>
              </span>
              <span class="lobby-slot-tab-sub">${escapeHtml(charLabel)} &bull; ${escapeHtml(sRole)}</span>
            </span>
          </button>
        `;
      })
      .join('');

    const carouselCardsHtml = PAWN_CATALOG.map((tok, cIdx) => {
      const slideClass = cIdx === activeCharIdx
        ? 'is-active'
        : cIdx === prevCharIdx
          ? 'is-prev'
          : cIdx === nextCharIdx
            ? 'is-next'
            : 'is-hidden-slide';
      const subtitle = isEn ? tok.titleEn : tok.titleId;
      const badgeTag = cIdx === activeCharIdx ? roleTierBadge : `#${cIdx + 1}`;
      const pawnSize = cIdx === activeCharIdx ? 76 : 58;
      return `
        <button
          type="button"
          class="ef-carousel-card lobby-char-card ${slideClass} player-slot-card--${activeIdx}"
          data-pick-char="${tok.id}"
          data-char-index="${cIdx}"
          style="--slot-jersey:${escapeHtml(slot.color)}; --slot-jersey-soft:${hexToRgba(slot.color, 0.30)};"
          aria-pressed="${cIdx === activeCharIdx ? 'true' : 'false'}"
          title="${escapeHtml(tok.label)} — ${escapeHtml(subtitle)}"
        >
          <div class="slot-fut-header">
            <span class="slot-badge-label">${escapeHtml(tok.label)}</span>
            <span class="slot-tier-tag">${escapeHtml(badgeTag)}</span>
          </div>
          <div class="slot-avatar-frame">
            <div class="slot-avatar-pop" style="background:${escapeHtml(slot.color)};">
              ${renderChibiPawnSvg(tok.id, slot.color, pawnSize)}
            </div>
          </div>
          <span class="lobby-char-role-sub">${escapeHtml(subtitle)}</span>
        </button>
      `;
    }).join('');

    const modeValue = slot.type === 'bot'
      ? (slot.difficulty === 'Agak Jago' ? 'bot_smart' : 'bot_normal')
      : 'human';

    const swatchesHtml = TEAM_COLORS.map(
      (color) => `
        <button
          type="button"
          class="color-swatch ${slot.color === color ? 'active' : ''}"
          style="background:${color}"
          data-slot="${activeIdx}"
          data-color="${color}"
          aria-label="Color ${color}"
        ></button>
      `
    ).join('');

    this.el.lobbyPlayerSlots.innerHTML = `
      <div class="lobby-configurator-shell" data-active-slot="${activeIdx}" style="--slot-jersey:${escapeHtml(slot.color)}; --slot-jersey-soft:${hexToRgba(slot.color, 0.30)};">
        <div class="lobby-slot-tabs" role="tablist" aria-label="Manager Slots">
          ${slotTabsHtml}
        </div>

        <div class="lobby-char-carousel-head">
          <div class="lobby-char-carousel-title">
            <span class="slot-tier-tag">${escapeHtml(t('lobby.slotLabel', { n: activeIdx + 1 }))}</span>
            <span>${escapeHtml(activeCharObj.label)} &bull; ${escapeHtml(isEn ? activeCharObj.titleEn : activeCharObj.titleId)}</span>
          </div>
          <span id="lobbyCharCounter" class="ef-carousel-counter">${activeCharIdx + 1} / ${totalChars}</span>
        </div>

        <div class="ef-carousel-stage ef-carousel-stage--lobby">
          <button id="btnCharPrev" type="button" class="ef-carousel-arrow" aria-label="Previous Character">&#9664;</button>
          <div id="lobbyCharViewport" class="ef-carousel-viewport">
            <div class="ef-carousel-track ef-carousel-track--3up">
              ${carouselCardsHtml}
            </div>
          </div>
          <button id="btnCharNext" type="button" class="ef-carousel-arrow" aria-label="Next Character">&#9654;</button>
        </div>

        <div class="lobby-slot-controls-panel">
          <div class="lobby-control-block">
            <span class="lobby-control-label">${escapeHtml(t('lobby.managerPlaceholder'))}</span>
            <input
              type="text"
              class="text-input slot-name-input"
              maxlength="24"
              data-slot="${activeIdx}"
              value="${escapeHtml(slot.name)}"
              placeholder="${escapeHtml(t('lobby.managerPlaceholder'))}"
            />
          </div>

          <div class="lobby-control-block">
            <span class="lobby-control-label">${escapeHtml(t('lobby.botModeLabel'))}</span>
            <select class="select-input slot-mode-select" data-slot="${activeIdx}">
              <option value="human" ${modeValue === 'human' ? 'selected' : ''}>${escapeHtml(t('lobby.typeHuman'))}</option>
              <option value="bot_normal" ${modeValue === 'bot_normal' ? 'selected' : ''}>${escapeHtml(t('lobby.botNormalOpt'))}</option>
              <option value="bot_smart" ${modeValue === 'bot_smart' ? 'selected' : ''}>${escapeHtml(t('lobby.botJagoOpt'))}</option>
            </select>
          </div>

          <div class="lobby-control-block">
            <span class="lobby-control-label">${escapeHtml(t('lobby.teamColorLabel'))}</span>
            <div class="slot-swatches">${swatchesHtml}</div>
          </div>
        </div>
      </div>
    `;

    const stepCharacter = (delta) => {
      const nextIdx = (activeCharIdx + delta + totalChars) % totalChars;
      onChange?.(activeIdx, { token: PAWN_CATALOG[nextIdx].id }, true);
    };

    this.el.lobbyPlayerSlots.querySelectorAll('[data-select-slot]').forEach((tabBtn) => {
      tabBtn.addEventListener('click', () => {
        soundFX.playClick?.();
        onSelectSlot?.(Number(tabBtn.dataset.selectSlot));
      });
    });

    this.el.lobbyPlayerSlots.querySelector('#btnCharPrev')?.addEventListener('click', () => {
      soundFX.playClick?.();
      stepCharacter(-1);
    });

    this.el.lobbyPlayerSlots.querySelector('#btnCharNext')?.addEventListener('click', () => {
      soundFX.playClick?.();
      stepCharacter(1);
    });

    this.el.lobbyPlayerSlots.querySelectorAll('.lobby-char-card[data-pick-char]').forEach((cardBtn) => {
      cardBtn.addEventListener('click', () => {
        const picked = cardBtn.dataset.pickChar;
        if (!picked || picked === activeCharId) return;
        soundFX.playClick?.();
        onChange?.(activeIdx, { token: picked }, true);
      });
    });

    const viewportEl = this.el.lobbyPlayerSlots.querySelector('#lobbyCharViewport');
    if (viewportEl) {
      let touchStartX = null;
      viewportEl.addEventListener('touchstart', (e) => {
        touchStartX = e.changedTouches?.[0]?.clientX ?? null;
      }, { passive: true });
      viewportEl.addEventListener('touchend', (e) => {
        if (touchStartX === null) return;
        const endX = e.changedTouches?.[0]?.clientX ?? touchStartX;
        const dx = endX - touchStartX;
        touchStartX = null;
        if (Math.abs(dx) >= 36) {
          soundFX.playClick?.();
          stepCharacter(dx < 0 ? 1 : -1);
        }
      }, { passive: true });
    }

    this.el.lobbyPlayerSlots.querySelector('.slot-name-input')?.addEventListener('input', (e) => {
      const val = e.target.value;
      onChange?.(activeIdx, { name: val });
      const tabTitle = this.el.lobbyPlayerSlots.querySelector(`.lobby-slot-tab[data-select-slot="${activeIdx}"] .lobby-slot-tab-title span:last-child`);
      if (tabTitle) {
        tabTitle.textContent = val || t('lobby.slotLabel', { n: activeIdx + 1 });
      }
    });

    this.el.lobbyPlayerSlots.querySelector('.slot-mode-select')?.addEventListener('change', (e) => {
      const val = e.target.value;
      const isBotMode = val !== 'human';
      const nextDiff = val === 'bot_smart' ? 'Agak Jago' : 'Normal';
      const prevType = slot.type;
      const patch = {
        type: isBotMode ? 'bot' : 'human',
        difficulty: nextDiff,
      };
      if (prevType !== patch.type) {
        patch.name = isBotMode
          ? `Bot ${nextDiff === 'Agak Jago' ? 'Jago' : 'Coach'} ${activeIdx + 1}`
          : `Manajer ${activeIdx + 1}`;
      }
      soundFX.playClick?.();
      onChange?.(activeIdx, patch, true);
    });

    this.el.lobbyPlayerSlots.querySelectorAll('.color-swatch').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        soundFX.playClick?.();
        onChange?.(activeIdx, { color: e.currentTarget.dataset.color }, true);
      });
    });
  }

  renderSavedMatches(matches, onLoadMatch, onDeleteMatch) {
    const count = Array.isArray(matches) ? matches.length : 0;
    this._savedMatchesCount = count;

    if (this.el.titleSavedBadge) {
      this.el.titleSavedBadge.textContent = String(count);
      this.el.titleSavedBadge.classList.toggle('hidden', count === 0);
    }

    if (this.el.btnClearAllMatches) {
      this.el.btnClearAllMatches.classList.toggle('hidden', count === 0);
    }
    this.el.savedModalClearConfirm?.classList.add('hidden');

    const html = !matches || matches.length === 0
      ? `<p class="muted-empty">${escapeHtml(t('lobby.noSaved'))}</p>`
      : matches
          .map(
            (m) => `
            <div class="saved-match-item" data-code="${escapeHtml(m.match_code)}">
              <div class="saved-match-meta">
                <strong>${escapeHtml(m.match_name)}</strong>
                <span>${escapeHtml(t('hud.code'))} <code>${escapeHtml(m.match_code)}</code> &bull; ${escapeHtml(t('lobby.turnLabel', { n: m.turn_number }))} &bull; ${escapeHtml(m.status)}</span>
              </div>
              <div class="saved-match-actions">
                <button type="button" class="btn btn-outline btn-sm btn-resume-match" data-code="${escapeHtml(m.match_code)}">
                  ${escapeHtml(t('lobby.resumeBtn'))}
                </button>
                <button type="button" class="btn btn-danger btn-sm btn-delete-match" data-code="${escapeHtml(m.match_code)}" aria-label="${escapeHtml(t('lobby.deleteBtn'))}">
                  ${escapeHtml(t('lobby.deleteBtn'))}
                </button>
              </div>
              <div class="saved-match-confirm hidden">
                <span>${escapeHtml(t('lobby.confirmDeleteMatch', { code: m.match_code }))}</span>
                <div class="saved-match-confirm-btns">
                  <button type="button" class="btn btn-danger btn-sm btn-confirm-delete" data-code="${escapeHtml(m.match_code)}">
                    ${escapeHtml(t('lobby.confirmYes'))}
                  </button>
                  <button type="button" class="btn btn-outline btn-sm btn-cancel-delete">
                    ${escapeHtml(t('lobby.confirmCancel'))}
                  </button>
                </div>
              </div>
            </div>
          `
          )
          .join('');

    [this.el.savedMatchesList, this.el.titleSavedMatchesList].forEach((container) => {
      if (!container) return;
      container.innerHTML = html;
      container.querySelectorAll('.btn-resume-match').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.el.savedMatchesModal?.classList.add('hidden');
          onLoadMatch(btn.dataset.code);
        });
      });
      container.querySelectorAll('.btn-delete-match').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.el.savedModalClearConfirm?.classList.add('hidden');
          container.querySelectorAll('.saved-match-confirm').forEach((box) => box.classList.add('hidden'));
          container.querySelectorAll('.saved-match-actions').forEach((act) => act.classList.remove('hidden'));
          const item = btn.closest('.saved-match-item');
          item?.querySelector('.saved-match-actions')?.classList.add('hidden');
          item?.querySelector('.saved-match-confirm')?.classList.remove('hidden');
        });
      });
      container.querySelectorAll('.btn-cancel-delete').forEach((btn) => {
        btn.addEventListener('click', () => {
          const item = btn.closest('.saved-match-item');
          item?.querySelector('.saved-match-confirm')?.classList.add('hidden');
          item?.querySelector('.saved-match-actions')?.classList.remove('hidden');
        });
      });
      container.querySelectorAll('.btn-confirm-delete').forEach((btn) => {
        btn.addEventListener('click', () => {
          if (typeof onDeleteMatch === 'function') {
            onDeleteMatch(btn.dataset.code);
          }
        });
      });
    });
  }

  openClearAllConfirm() {
    if (!this.el.savedModalClearConfirm || !this.el.savedModalClearConfirmText) return;
    this.el.titleSavedMatchesList?.querySelectorAll('.saved-match-confirm').forEach((box) => box.classList.add('hidden'));
    this.el.titleSavedMatchesList?.querySelectorAll('.saved-match-actions').forEach((act) => act.classList.remove('hidden'));
    this.el.savedModalClearConfirmText.textContent = t('lobby.confirmClearAll', { n: this._savedMatchesCount || 0 });
    this.el.savedModalClearConfirm.classList.remove('hidden');
  }

  closeClearAllConfirm() {
    this.el.savedModalClearConfirm?.classList.add('hidden');
  }

  buildBoardTiles(tiles, onSelectTile) {
    this.el.monopolyBoard.querySelectorAll('.board-tile').forEach((el) => el.remove());
    this.tileElements.clear();

    for (const rawTile of tiles) {
      const tile = getLocalizedTile(rawTile);
      const grid = getTileGridPosition(tile.position);
      const tileEl = document.createElement('div');
      tileEl.className = `board-tile ${grid.isCorner ? 'corner-tile' : `edge-${grid.edge}`}`;
      tileEl.dataset.pos = String(tile.position);
      tileEl.style.gridRow = String(grid.row);
      tileEl.style.gridColumn = String(grid.col);
      tileEl.title = `${tile.name} (#${tile.position})`;

      const isOwnable = ['club', 'transport', 'stadium_utility'].includes(tile.tile_type);
      const crestSvg = renderClubCrestSvg(tile.position, 40);
      const fallbackIcon = getSpecialTileIcon(tile);
      const visualHtml = crestSvg
        ? `<div class="tile-crest-wrap">${crestSvg}</div>`
        : fallbackIcon
          ? `<span class="tile-icon">${fallbackIcon}</span>`
          : '';

      const priceText = tile.purchase_price > 0
        ? `€${tile.purchase_price}M`
        : tile.tile_type === 'tax'
          ? `-€${tile.rent_base}M`
          : '';

      const abbr = getTileAbbreviation(tile, getLang());
      tileEl.innerHTML = `
        ${isOwnable ? `<div class="tile-band" style="background:${tile.badge_color};"><span class="tile-band-label">${escapeHtml(priceText)}</span></div>` : ''}
        <div class="tile-content">
          <div class="tile-top-badges"></div>
          ${visualHtml}
          <span class="tile-name"><span class="tile-name-full">${escapeHtml(tile.short_name)}</span><span class="tile-name-abbr">${escapeHtml(abbr)}</span></span>
          <div class="tile-bottom-meta">
            ${!isOwnable && priceText ? `<span class="tile-facility-stars">${escapeHtml(priceText)}</span>` : ''}
          </div>
        </div>
        <div class="tile-tokens-tray"></div>
      `;

      tileEl.addEventListener('click', () => onSelectTile(tile.position));
      this.el.monopolyBoard.appendChild(tileEl);
      this.tileElements.set(tile.position, tileEl);
    }
  }

  animateDice({ d1, d2, total, isDoubles, diceSkin }) {
    const { diceUnit1, diceUnit2, dice1, dice2, diceResultBadge, diceArena } = this.el;
    const units = [diceUnit1, diceUnit2].filter(Boolean);
    const activeSkin = diceSkin || diceArena?.dataset.diceSkin || 'classic';
    if (diceArena) {
      diceArena.dataset.diceSkin = activeSkin;
    }

    diceResultBadge.textContent = t('center.rollingDice');
    units.forEach((u) => {
      u.classList.remove('is-bouncing', 'is-settling');
      void u.offsetWidth;
      u.classList.add('is-tumbling');
    });

    // Stage 2: High bounce with squash-and-stretch + reveal target orthographic face
    setTimeout(() => {
      dice1.dataset.face = String(d1);
      dice2.dataset.face = String(d2);
      units.forEach((u) => {
        u.classList.remove('is-tumbling');
        u.classList.add('is-bouncing');
      });
    }, 320);

    // Stage 3: Crisp 2.5D orthographic settle + Skin Impact VFX
    setTimeout(() => {
      units.forEach((u) => {
        u.classList.remove('is-bouncing');
        u.classList.add('is-settling');
      });
      diceResultBadge.textContent = `${d1} + ${d2} = ${total}${isDoubles ? ` • ${t('center.doubles')}` : ''}`;
      this.triggerDiceLandingVfx(activeSkin, { vfxLayer: this.el.diceVfxLayer, triggerBoardQuake: true });
    }, 620);

    setTimeout(() => {
      units.forEach((u) => u.classList.remove('is-settling'));
    }, 860);
  }

  pulseTileHop(position) {
    const tileEl = this.tileElements.get(position);
    if (!tileEl) return;
    tileEl.classList.remove('tile-landing-flash');
    void tileEl.offsetWidth;
    tileEl.classList.add('tile-landing-flash');
    tileEl.querySelectorAll('.board-token').forEach((tok) => {
      tok.classList.add('token-hop');
      setTimeout(() => tok.classList.remove('token-hop'), 270);
    });

    if (typeof document !== 'undefined') {
      const tray = tileEl.querySelector('.tile-tokens-tray');
      if (tray) {
        const dust = document.createElement('span');
        dust.className = 'pawn-turf-dust';
        tray.appendChild(dust);
        setTimeout(() => dust.remove(), 380);
      }
    }
  }

  triggerBigPayoutJuice({ amount = 0, source = 'payout' } = {}) {
    soundFX.playCrowdCheer();

    if (this.el.monopolyBoard) {
      this.el.monopolyBoard.classList.remove('board-payout-shake');
      void this.el.monopolyBoard.offsetWidth;
      this.el.monopolyBoard.classList.add('board-payout-shake');
      setTimeout(() => this.el.monopolyBoard?.classList.remove('board-payout-shake'), 270);
    }

    const layer = this.el.boardPayoutLayer;
    if (!layer || typeof document === 'undefined') return;
    const coinTrajectories = [
      { cx: -110, cy: -135, cr: -140, delay: 0 },
      { cx: -78, cy: -165, cr: -90, delay: 30 },
      { cx: -46, cy: -185, cr: 110, delay: 60 },
      { cx: -16, cy: -195, cr: -60, delay: 20 },
      { cx: 18, cy: -190, cr: 85, delay: 50 },
      { cx: 52, cy: -172, cr: 135, delay: 15 },
      { cx: 88, cy: -150, cr: -120, delay: 45 },
      { cx: 115, cy: -125, cr: 160, delay: 75 },
      { cx: -92, cy: -95, cr: 70, delay: 90 },
      { cx: -32, cy: -125, cr: -110, delay: 110 },
      { cx: 34, cy: -122, cr: 95, delay: 80 },
      { cx: 96, cy: -92, cr: -80, delay: 105 },
      { cx: -6, cy: -148, cr: 180, delay: 40 },
      { cx: 64, cy: -132, cr: -155, delay: 65 },
    ];
    for (const traj of coinTrajectories) {
      const coin = document.createElement('span');
      coin.className = 'payout-coin-particle';
      coin.textContent = '🪙';
      coin.style.setProperty('--cx', `${traj.cx}px`);
      coin.style.setProperty('--cy', `${traj.cy}px`);
      coin.style.setProperty('--cr', `${traj.cr}deg`);
      coin.style.animationDelay = `${traj.delay}ms`;
      layer.appendChild(coin);
      setTimeout(() => coin.remove(), 1150 + traj.delay);
    }
  }

  renderGameState(engine, handlers) {
    const state = engine.state;
    if (!state) return;

    this.applyBoardAndDiceAppearance({
      boardTheme: state.settings?.selectedBoardTheme || state.selectedBoardTheme || 'standard',
      diceSkin: state.settings?.selectedDiceSkin || state.selectedDiceSkin || 'classic',
    });

    const currentPlayer = engine.getCurrentPlayer();

    // Header HUD
    this.el.hudMatchTitle.textContent = state.matchName;
    this.el.hudMatchCode.textContent = state.matchCode;
    this.el.hudTurnNumber.textContent = String(state.turnNumber);
    if (this.el.hudHeaderCash && currentPlayer) {
      this.el.hudHeaderCash.textContent = `€${currentPlayer.cash}M`;
    }
    this.el.jackpotAmount.textContent = state.settings.jackpotEnabled ? `€${state.jackpotPot}M` : t('center.off');
    this.el.activeTurnPill.textContent = `${t('hud.turn')} ${state.turnNumber}`;
    if (this.el.centerRoundLabel) {
      const roundLimit = Number(state.settings?.roundLimit || 0);
      this.el.centerRoundLabel.textContent = roundLimit > 0
        ? t('center.roundLimitLabel', { n: state.turnNumber, max: roundLimit })
        : t('center.roundLabel', { n: state.turnNumber });
    }

    this.el.phaseBadge.textContent = t(`phase.${state.phase}`);
    const isFergie = typeof engine.isFergieTime === 'function' ? engine.isFergieTime() : false;
    if (this.el.fergieTimeBanner) {
      this.el.fergieTimeBanner.classList.toggle('hidden', !isFergie);
    }

    // Render Players Sidebar Cards with Buffs, ON FIRE, RIVAL & Loan Installment Pills
    const nowMs = Date.now();
    this.el.playersPanel.innerHTML = state.players
      .map((p, idx) => {
        const ownedCount = engine.getOwnedPositions(p.id).length;
        const netWorth = engine.calculateNetWorth(p);
        const isCurrent = currentPlayer && currentPlayer.id === p.id && !p.bankrupt;
        const roleLabel = p.type === 'bot' ? t('player.roleBot', { diff: p.difficulty }) : t('player.roleHuman');
        const roleClass = p.type === 'bot' && p.difficulty === 'Agak Jago' ? 'bot-smart' : '';
        const tierClass = `player-tier-${idx % 4}`;

        const buffPillsHtml = [];
        if (Array.isArray(p.buffCards)) {
          for (const b of p.buffCards) {
            const cls = b === 'rent_shield' ? 'buff-pill--shield' : b === 'upgrade_discount' ? 'buff-pill--discount' : '';
            const tipKey = b === 'rent_shield'
              ? 'buff.rent_shield_tip'
              : b === 'upgrade_discount'
                ? 'buff.upgrade_discount_tip'
                : 'buff.marquee_boost_tip';
            buffPillsHtml.push(
              `<span class="buff-pill ${cls}" title="${escapeHtml(t(tipKey))}">${escapeHtml(t(`buff.${b}`))}</span>`
            );
          }
        }
        if (p.onFire) {
          buffPillsHtml.push(
            `<span class="buff-pill buff-pill--fire" title="${escapeHtml(t('buff.onFireTip'))}">${escapeHtml(t('buff.onFire'))}</span>`
          );
        }
        if (p.rivalId !== null && p.rivalId !== undefined && (p.rivalTurnsLeft || 0) > 0 && state.players[p.rivalId]) {
          const rivalName = state.players[p.rivalId].name;
          buffPillsHtml.push(
            `<span class="buff-pill buff-pill--rival" title="${escapeHtml(t('buff.rivalTip', { name: rivalName, left: p.rivalTurnsLeft }))}">${escapeHtml(t('buff.rival', { name: rivalName, left: p.rivalTurnsLeft }))}</span>`
          );
        }
        if (p.loanLapsRemaining > 0) {
          const debtTotal = p.loanLapsRemaining * 120;
          buffPillsHtml.push(
            `<span class="buff-pill buff-pill--loan" title="${escapeHtml(t('loan.sidebarBadgeTip', { left: p.loanLapsRemaining, debt: debtTotal }))}">${escapeHtml(t('loan.sidebarBadge', { left: p.loanLapsRemaining }))}</span>`
          );
        }

        return `
          <div class="player-card ${tierClass} ${isCurrent ? 'active-turn' : ''} ${p.bankrupt ? 'bankrupt' : ''}" data-player-id="${p.id}" style="--player-color:${p.color};">
            <div class="player-card-top">
              <div class="player-ident">
                <span class="player-mini-token" style="background:${p.color}; color:#fff;">
                  ${renderTokenSvg(p.token, 19, p.color)}
                </span>
                <span class="player-name">${escapeHtml(p.name)}</span>
              </div>
              <span class="player-role-tag ${roleClass}">${escapeHtml(roleLabel)}</span>
            </div>
            <div class="player-stats-row">
              <span class="player-cash">${renderGlossyIconSvg('coin', 14)} €${p.cash}M</span>
              <span class="player-net-pill">${escapeHtml(t('player.net', { n: netWorth }))}</span>
              <span class="player-clubs-pill">${escapeHtml(t('player.clubs', { n: ownedCount }))}</span>
            </div>
            <div class="player-meta-chips">
              <span class="meta-chip">${escapeHtml(t('player.tile', { n: p.position }))}</span>
              ${p.jailed ? `<span class="meta-chip meta-chip--jail">${escapeHtml(t('player.redCard', { n: p.jailTurns }))}</span>` : ''}
              ${p.appealCards > 0 ? `<span class="meta-chip meta-chip--appeal">${renderGlossyIconSvg('shield', 11)} ${escapeHtml(t('player.appeal', { n: p.appealCards }))}</span>` : ''}
              ${p.bankrupt ? `<span class="meta-chip meta-chip--jail">${escapeHtml(t('player.bankrupt'))}</span>` : ''}
            </div>
            ${buffPillsHtml.length > 0 ? `<div class="buff-strip">${buffPillsHtml.join('')}</div>` : ''}
          </div>
        `;
      })
      .join('');

    if (this._pendingCashDeltas.length > 0) {
      const queued = this._pendingCashDeltas.splice(0, this._pendingCashDeltas.length);
      queued.forEach((item) => this.showCashDelta(item.playerId, item.amount));
    }

    // Portfolio Hover Highlight & Click-to-Inspect Modal on Left Player Cards
    this.el.playersPanel.querySelectorAll('.player-card[data-player-id]').forEach((card) => {
      const pid = Number(card.dataset.playerId);
      card.addEventListener('mouseenter', () => this.highlightOwnerTiles(pid));
      card.addEventListener('mouseleave', () => this.clearOwnerTileHighlight());
      card.addEventListener('click', () => {
        this.clearOwnerTileHighlight();
        this.openPortfolioModal(engine, handlers, pid);
      });
    });

    // Center Contextual Touchline & Management Controls (Self-healing fail-safe)
    const isHumanTurn = Boolean(currentPlayer && currentPlayer.type === 'human' && state.status === 'active');
    const hasBlockingModal = typeof document !== 'undefined' && ['auctionModal', 'eventCardModal', 'penaltyModal', 'miniGameModal', 'post-match-modal', 'passDeviceCurtain']
      .some((id) => {
        const modalEl = document.getElementById(id);
        return modalEl && !modalEl.classList.contains('hidden');
      });
    const isActivelyAnimating = Boolean(
      state.isMoving ||
      state.isResolvingCard ||
      ['rolling', 'in_auction', 'in_penalty'].includes(state.phase)
    );
    const isBusy = isActivelyAnimating;
    const awaitingDecision = isHumanTurn && state.phase === 'awaiting_buy_decision';

    let canRoll = false;
    let canEnd = false;
    if (isHumanTurn && !hasBlockingModal && !isActivelyAnimating && !awaitingDecision) {
      if (state.phase === 'awaiting_roll' || (!state.hasRolled && state.phase !== 'awaiting_end_turn')) {
        canRoll = true;
      } else {
        canEnd = true;
      }
    }

    this.el.btnRollDice.disabled = !canRoll;
    this.el.btnRollDice.classList.toggle('hidden', !canRoll);
    this.el.btnEndTurn.disabled = !canEnd;
    this.el.btnEndTurn.classList.toggle('hidden', !canEnd);

    this.el.btnManageClubs.disabled = !isHumanTurn || isBusy;
    this.el.btnProposeTrade.disabled = !isHumanTurn || isBusy;
    if (this.el.btnOpenBarter) {
      this.el.btnOpenBarter.disabled = !isHumanTurn || isBusy;
    }

    // Federation Bailout Loan Panel
    const lapsLeft = currentPlayer?.loanLapsRemaining || 0;
    const loanTaken = Boolean(currentPlayer?.loanTaken);
    if (this.el.loanStatusBadge && this.el.btnBorrowLoan) {
      if (lapsLeft > 0) {
        const payoffCost = lapsLeft * 120;
        this.el.loanStatusBadge.textContent = t('loan.statusActive', { left: lapsLeft });
        this.el.btnBorrowLoan.disabled = true;
        if (this.el.btnRepayLoan) {
          this.el.btnRepayLoan.classList.toggle('hidden', !(isHumanTurn && !isBusy));
          this.el.btnRepayLoan.disabled = (currentPlayer?.cash || 0) < payoffCost;
          this.el.btnRepayLoan.textContent = t('loan.repayBtn', { amt: payoffCost });
        }
      } else if (loanTaken) {
        this.el.loanStatusBadge.textContent = t('loan.statusCleared');
        this.el.btnBorrowLoan.disabled = true;
        this.el.btnRepayLoan?.classList.add('hidden');
      } else {
        this.el.loanStatusBadge.textContent = t('loan.statusAvailable');
        this.el.btnBorrowLoan.disabled = !(isHumanTurn && !isBusy);
        this.el.btnRepayLoan?.classList.add('hidden');
      }
    }

    const showJailRow = Boolean(isHumanTurn && currentPlayer?.jailed && state.phase === 'awaiting_roll');
    this.el.jailActionsRow.classList.toggle('hidden', !showJailRow);
    this.el.btnPayBail.disabled = !(showJailRow && currentPlayer.cash >= 50);
    this.el.btnUseAppeal.classList.toggle('hidden', !(showJailRow && currentPlayer.appealCards > 0));

    // Scan 1..6 tiles ahead for Danger Zone highlight during human player's roll_ready phase
    const dangerPositions = new Set();
    if (isHumanTurn && !state.isMoving && (state.phase === 'awaiting_roll' || state.turnPhase === 'roll_ready')) {
      for (let step = 1; step <= 6; step += 1) {
        const aheadPos = (currentPlayer.position + step) % 40;
        const aheadTile = engine.tiles[aheadPos];
        const aheadAsset = state.boardState[aheadPos];
        const aheadOwner = aheadAsset && aheadAsset.ownerId !== null ? state.players[aheadAsset.ownerId] : null;
        if (
          aheadTile?.tile_type === 'club' &&
          aheadOwner &&
          aheadOwner.id !== currentPlayer.id &&
          !aheadOwner.bankrupt &&
          !aheadAsset.mortgaged &&
          (aheadAsset.upgrades || 0) >= 2
        ) {
          dangerPositions.add(aheadPos);
        }
      }
    }

    // Sync Board Tiles (3.5px Owner border & 22% tint, circular initial badge, Derby +25%, gold ★ stars, Danger Zone)
    for (const tile of engine.tiles) {
      const tileEl = this.tileElements.get(tile.position);
      if (!tileEl) continue;

      const asset = state.boardState[tile.position];
      const isDangerTile = dangerPositions.has(tile.position);
      tileEl.classList.toggle('tile-selected', state.selectedTilePos === tile.position);
      tileEl.classList.toggle(
        'tile-current-turn',
        Boolean(currentPlayer && !currentPlayer.bankrupt && tile.position === currentPlayer.position)
      );
      tileEl.classList.toggle('tile-danger-zone', isDangerTile);
      tileEl.classList.toggle('tile-mortgaged', Boolean(asset?.mortgaged));
      tileEl.dataset.mortgagedLabel = t('board.mortgaged');

      const topBadges = tileEl.querySelector('.tile-top-badges');
      const bottomMeta = tileEl.querySelector('.tile-bottom-meta');
      tileEl.querySelectorAll('.tile-owner-jersey-bar').forEach((n) => n.remove());
      if (topBadges) topBadges.innerHTML = '';

      const isOwnable = ['club', 'transport', 'stadium_utility'].includes(tile.tile_type);
      const owner = asset && asset.ownerId !== null ? state.players[asset.ownerId] : null;
      const bandLabelEl = tileEl.querySelector('.tile-band-label');

      if (isOwnable && owner) {
        tileEl.classList.add('tile-owned');
        tileEl.dataset.ownerId = String(owner.id);
        tileEl.style.setProperty('--owner-color', owner.color);
        tileEl.style.setProperty('--owner-tint-soft', hexToRgba(owner.color, 0.22));

        if (topBadges) {
          if (isDangerTile) {
            const dangerBadge = document.createElement('span');
            dangerBadge.className = 'tile-danger-badge';
            dangerBadge.textContent = t('board.dangerZone');
            dangerBadge.title = t('board.dangerZoneTip');
            topBadges.appendChild(dangerBadge);
          }

          if (tile.tile_type === 'club' && engine.isDerbyActive(owner.id, tile.league_group)) {
            const derbyBadge = document.createElement('span');
            derbyBadge.className = 'tile-derby-badge';
            derbyBadge.textContent = t('board.derbyBadge');
            topBadges.appendChild(derbyBadge);
          }

          if (tile.tile_type === 'club' && asset.marqueeSigned) {
            const marqueeBadge = document.createElement('span');
            marqueeBadge.className = 'tile-marquee-badge';
            marqueeBadge.textContent = t('board.marqueeTag');
            topBadges.appendChild(marqueeBadge);
          }

          const initBadge = document.createElement('span');
          initBadge.className = 'tile-owner-initial-badge';
          initBadge.style.background = owner.color;
          initBadge.textContent = getManagerInitials(owner.name);
          initBadge.title = owner.name;
          topBadges.appendChild(initBadge);
        }

        const rentMeta = engine.getTileDisplayRent(tile, asset);
        if (bandLabelEl) {
          bandLabelEl.textContent = rentMeta
            ? (rentMeta.kind === 'fixed'
              ? t('board.rentBadge', { amt: rentMeta.amount })
              : t('board.rentUtilBadge', { mult: rentMeta.multiplier }))
            : `€${tile.purchase_price}M`;
        }

        if (bottomMeta) {
          const upg = asset.upgrades || 0;
          if (upg > 0) {
            const stars = upg === 5 ? '★ MEGA' : '★'.repeat(upg);
            bottomMeta.innerHTML = `<span class="tile-building-wrap" title="${escapeHtml(getLocalizedUpgradeLabel(upg))}">${renderCartoonBuildingSvg(upg, 16)}</span><span class="tile-facility-stars">${stars}</span>`;
          } else {
            bottomMeta.innerHTML = '';
          }
        }
      } else {
        tileEl.classList.remove('tile-owned', 'tile-owner-highlight');
        delete tileEl.dataset.ownerId;
        tileEl.style.removeProperty('--owner-color');
        tileEl.style.removeProperty('--owner-tint-soft');

        if (bandLabelEl && isOwnable) {
          bandLabelEl.textContent = `€${tile.purchase_price}M`;
        }
        if (bottomMeta && isOwnable) {
          bottomMeta.innerHTML = '';
        }
      }

      // 2.5D Standing Chibi Figurines + Comic Speech Bubbles
      const tray = tileEl.querySelector('.tile-tokens-tray');
      const herePlayers = state.players.filter((p) => !p.bankrupt && p.position === tile.position);
      tray.dataset.count = String(herePlayers.length);
      tray.innerHTML = herePlayers
        .map((p) => {
          const isCurrent = Boolean(currentPlayer && currentPlayer.id === p.id && !p.bankrupt);
          const bubble = this._activeSpeechBubbles.get(p.id);
          let bubbleHtml = '';
          if (bubble && bubble.expiresAt > nowMs) {
            bubbleHtml = `<span class="token-speech-bubble">${escapeHtml(t(bubble.key))}</span>`;
          } else if (bubble) {
            this._activeSpeechBubbles.delete(p.id);
          }
          const activeMarkerHtml = isCurrent && !bubbleHtml
            ? `<span class="pawn-active-marker">${escapeHtml(t('board.activePawn'))}</span>`
            : '';
          return `
            <span class="pawn-figurine board-token ${isCurrent ? 'is-active' : ''} ${p.onFire ? 'is-on-fire' : ''}" style="--pawn-color:${p.color};" title="${escapeHtml(p.name)}">
              ${bubbleHtml || activeMarkerHtml}
              ${p.onFire ? '<span class="pawn-fire-tag" aria-hidden="true">🔥</span>' : ''}
              <span class="pawn-body-stand">${renderChibiPawnSvg(p.token, p.color, 44)}</span>
              <span class="pawn-base-disc"></span>
              <span class="pawn-base-shadow"></span>
            </span>
          `;
        })
        .join('');
    }

    this._renderCenterPrompt(engine, handlers);

    if (this.el.matchLogFeed) {
      this.el.matchLogFeed.innerHTML = state.gameLog
        .map((entry) => {
          const msg = formatLogEntry(entry, engine.tiles) || entry.text || '';
          if (!msg) return '';
          return `
            <div class="log-entry log-entry--${escapeHtml(entry.type)}">
              <time>${escapeHtml(entry.time)}</time>
              <div>${escapeHtml(msg)}</div>
            </div>
          `;
        })
        .filter(Boolean)
        .join('');
    }
  }

  highlightOwnerTiles(ownerId) {
    if (!this.el.monopolyBoard) return;
    this.el.monopolyBoard.classList.add('board-hover-dim');
    this.tileElements.forEach((tileEl) => {
      tileEl.classList.toggle('tile-owner-highlight', tileEl.dataset.ownerId === String(ownerId));
    });
  }

  clearOwnerTileHighlight() {
    if (!this.el.monopolyBoard) return;
    this.el.monopolyBoard.classList.remove('board-hover-dim');
    this.tileElements.forEach((tileEl) => tileEl.classList.remove('tile-owner-highlight'));
  }

  _renderCenterPrompt(engine, handlers) {
    const state = engine.state;
    const player = engine.getCurrentPlayer();
    const btns = this.el.centerDecisionButtons;

    if (state.status === 'finished') {
      this.el.centerPromptText.textContent = t('center.fullTime', { winner: state.winnerName });
      btns.classList.add('hidden');
      btns.innerHTML = '';
      return;
    }

    if (state.phase === 'awaiting_buy_decision' && player?.type === 'human') {
      const tile = getLocalizedTile(engine.tiles[player.position]);
      const canAfford = player.cash >= tile.purchase_price;
      this.el.centerPromptText.textContent = t('center.buyPrompt', {
        player: player.name,
        tile: tile.name,
        price: tile.purchase_price,
      });
      btns.classList.remove('hidden');
      btns.innerHTML = `
        <button id="btnCenterBuy" type="button" class="btn btn-primary btn-sm" ${!canAfford ? 'disabled' : ''}>
          ${escapeHtml(t('center.btnBuy', { price: tile.purchase_price }))}
        </button>
        <button id="btnCenterAuction" type="button" class="btn btn-warning btn-sm">
          ${escapeHtml(t('center.btnAuction'))}
        </button>
      `;
      btns.querySelector('#btnCenterBuy')?.addEventListener('click', handlers.onBuyTile);
      btns.querySelector('#btnCenterAuction')?.addEventListener('click', handlers.onAuctionTile);
      return;
    }

    btns.classList.add('hidden');
    btns.innerHTML = '';

    if (player?.type === 'bot') {
      this.el.centerPromptText.textContent = t('center.botThinking', {
        player: player.name,
        diff: player.difficulty,
      });
    } else if (state.phase === 'awaiting_roll' || (!state.hasRolled && state.phase !== 'awaiting_end_turn' && !state.isMoving && !state.isResolvingCard)) {
      this.el.centerPromptText.textContent = player?.jailed
        ? t('center.jailedPrompt', { player: player.name })
        : t('center.rollPrompt', { player: player?.name });
    } else if (state.phase === 'awaiting_end_turn' || state.hasRolled) {
      this.el.centerPromptText.textContent = t('center.managePrompt', { player: player?.name });
    } else {
      this.el.centerPromptText.textContent = t('center.defaultPrompt');
    }
  }

  renderCertificateHtml(engine, rawTile, compact = false) {
    if (!rawTile) return `<p class="muted-empty">${escapeHtml(t('hud.scoutEmpty'))}</p>`;
    const tile = getLocalizedTile(rawTile);
    const state = engine.state;
    const asset = state.boardState[tile.position];
    const owner = asset && asset.ownerId !== null ? state.players[asset.ownerId] : null;
    const current = engine.getCurrentPlayer();
    const isOwnerTurn = Boolean(
      current &&
      current.type === 'human' &&
      owner &&
      owner.id === current.id &&
      !['rolling', 'moving', 'in_auction', 'in_penalty'].includes(state.phase)
    );
    const crestHtml = renderClubCrestSvg(tile.position, compact ? 36 : 44);

    if (!['club', 'transport', 'stadium_utility'].includes(tile.tile_type)) {
      return `
        <div class="certificate-card certificate-card--collectible">
          <div class="certificate-notch-tab">
            ${renderGlossyIconSvg('crown', 14)}
            <span>${escapeHtml(tile.league_label || tile.tile_type)}</span>
          </div>
          <div class="certificate-banner" style="background:${tile.badge_color};">
            <div>
              <div class="certificate-league">${escapeHtml(tile.league_label || tile.tile_type)}</div>
              <h3>${escapeHtml(tile.name)}</h3>
            </div>
            <span style="font-size:1.5rem;">${getSpecialTileIcon(tile)}</span>
          </div>
          <div class="certificate-body">
            <p class="certificate-flavor">${escapeHtml(tile.flavor_text)}</p>
          </div>
        </div>
      `;
    }

    const derbyActive = Boolean(owner && tile.tile_type === 'club' && engine.isDerbyActive(owner.id, tile.league_group));
    const marqueeActive = Boolean(owner && tile.tile_type === 'club' && asset.marqueeSigned);

    let rentRows = '';
    if (tile.tile_type === 'club') {
      const currentTier = asset?.upgrades || 0;
      rentRows = tile.rent_tiers
        .map((baseRent, idx) => {
          const effRent = (derbyActive || marqueeActive) ? engine.getEffectiveClubTierRent(tile, asset, idx) : baseRent;
          const active = owner && !asset.mortgaged && currentTier === idx ? 'rent-row-active' : '';
          return `
            <span class="${active}">${escapeHtml(getLocalizedUpgradeLabel(idx))}</span>
            <span class="rent-val ${active}">€${effRent}M</span>
          `;
        })
        .join('');
    } else if (tile.tile_type === 'transport') {
      rentRows = [1, 2, 3, 4]
        .map(
          (count, idx) => `
          <span>${escapeHtml(t('cert.stadiumRentRow', { n: count }))}</span>
          <span class="rent-val">€${tile.rent_tiers[idx]}M</span>
        `
        )
        .join('');
    } else {
      rentRows = `
        <span>${escapeHtml(t('cert.util1Row'))}</span><span class="rent-val">${escapeHtml(t('cert.util4x'))}</span>
        <span>${escapeHtml(t('cert.util2Row'))}</span><span class="rent-val">${escapeHtml(t('cert.util10x'))}</span>
      `;
    }

    let actionsHtml = '';
    if (isOwnerTurn) {
      const upgCheck = engine.canUpgradeTile(current.id, tile.position);
      const downCheck = engine.canDowngradeTile(current.id, tile.position);
      const mortCheck = engine.canMortgageTile(current.id, tile.position);
      const unmortCheck = engine.canUnmortgageTile(current.id, tile.position);

      const hasDiscount = current.buffCards?.includes('upgrade_discount');
      const effUpgradeCost = engine.getEffectiveUpgradeCost(current.id, tile);
      const canApplyMarquee = Boolean(
        tile.tile_type === 'club' && !asset.marqueeSigned && current.buffCards?.includes('marquee_boost')
      );

      actionsHtml = `
        <div class="certificate-actions">
          ${tile.tile_type === 'club' ? `
            <button type="button" class="btn btn-primary btn-sm cert-btn-upgrade" ${!upgCheck.ok ? 'disabled' : ''} title="${escapeHtml(upgCheck.reason || '')}">
              ${escapeHtml(hasDiscount ? t('cert.btnUpgradeDiscount', { cost: effUpgradeCost }) : t('cert.btnUpgrade', { cost: effUpgradeCost }))}
            </button>
            <button type="button" class="btn btn-ghost btn-sm cert-btn-downgrade" ${!downCheck.ok ? 'disabled' : ''}>
              ${escapeHtml(t('cert.btnSellUpgrade'))}
            </button>
          ` : ''}
          ${canApplyMarquee ? `
            <button type="button" class="btn btn-accent btn-sm cert-btn-marquee">
              ${escapeHtml(t('cert.applyMarquee'))}
            </button>
          ` : ''}
          ${asset.mortgaged ? `
            <button type="button" class="btn btn-accent btn-sm cert-btn-unmortgage" ${!unmortCheck.ok ? 'disabled' : ''}>
              ${escapeHtml(t('cert.btnUnmortgage', { cost: Math.ceil(tile.mortgage_value * 1.1) }))}
            </button>
          ` : `
            <button type="button" class="btn btn-danger btn-sm cert-btn-mortgage" ${!mortCheck.ok ? 'disabled' : ''} title="${escapeHtml(mortCheck.reason || '')}">
              ${escapeHtml(t('cert.btnMortgage', { val: tile.mortgage_value }))}
            </button>
          `}
        </div>
      `;
    }

    return `
      <div class="certificate-card certificate-card--collectible">
        <div class="certificate-notch-tab" style="border-color:${tile.badge_color};">
          ${renderGlossyIconSvg(tile.tile_type === 'club' ? 'trophy' : 'crown', 13)}
          <span>${escapeHtml(tile.league_label)} &bull; ${escapeHtml(tile.country_code || '')}</span>
        </div>
        <div class="certificate-banner" style="background:${tile.badge_color};">
          <div style="display:flex; align-items:center; gap:10px;">
            ${crestHtml}
            <div>
              <div class="certificate-league">${escapeHtml(tile.league_label)} &bull; ${escapeHtml(tile.country_code || '')}</div>
              <h3>${escapeHtml(tile.name)}</h3>
            </div>
          </div>
          ${owner
            ? `<span class="status-pill cert-owner-pill" style="border-color:${owner.color}; color:#fff;">${escapeHtml(t('cert.ownedBy', { name: owner.name }))}</span>`
            : `<span class="status-pill cert-owner-pill">${escapeHtml(t('cert.unowned'))}</span>`
          }
        </div>
        <div class="certificate-body">
          ${derbyActive ? `<div class="status-pill" style="border-color:#f59e0b; color:#fde047; justify-content:center;">${escapeHtml(t('cert.derbyActive'))}</div>` : ''}
          ${marqueeActive ? `<div class="status-pill" style="border-color:#c084fc; color:#f3e8ff; justify-content:center;">${escapeHtml(t('cert.marqueeActive'))}</div>` : ''}
          ${!compact ? `<p class="certificate-flavor">${escapeHtml(tile.flavor_text)}</p>` : ''}
          <div class="certificate-meta-grid">
            <div class="cert-stat"><span>${escapeHtml(t('cert.price'))}</span><strong>€${tile.purchase_price}M</strong></div>
            <div class="cert-stat"><span>${escapeHtml(t('cert.mortgage'))}</span><strong>€${tile.mortgage_value}M</strong></div>
            <div class="cert-stat"><span>${escapeHtml(t('cert.upgrade'))}</span><strong>${tile.upgrade_cost > 0 ? `€${tile.upgrade_cost}M` : 'N/A'}</strong></div>
          </div>
          <div class="rent-ladder">${rentRows}</div>
          ${actionsHtml}
        </div>
      </div>
    `;
  }

  _bindCertificateButtons(container, engine, tile, handlers) {
    if (!container || !tile) return;
    container.querySelector('.cert-btn-upgrade')?.addEventListener('click', () => handlers.onUpgradeTile(tile.position));
    container.querySelector('.cert-btn-downgrade')?.addEventListener('click', () => handlers.onDowngradeTile(tile.position));
    container.querySelector('.cert-btn-mortgage')?.addEventListener('click', () => handlers.onMortgageTile(tile.position));
    container.querySelector('.cert-btn-unmortgage')?.addEventListener('click', () => handlers.onUnmortgageTile(tile.position));
    container.querySelector('.cert-btn-marquee')?.addEventListener('click', () => {
      const current = engine.getCurrentPlayer();
      if (current) engine.applyMarqueeSigning(current.id, tile.position);
    });
  }

  openTileCertificateModal(engine, pos, handlers) {
    const tile = engine.tiles[pos];
    if (!tile) return;
    this.el.certificateModalBody.innerHTML = `
      <div class="modal-header-bar">
        <h2>${escapeHtml(t('cert.modalTitle'))}</h2>
      </div>
      ${this.renderCertificateHtml(engine, tile, false)}
    `;
    this._bindCertificateButtons(this.el.certificateModalBody, engine, tile, {
      onUpgradeTile: (p) => { handlers.onUpgradeTile(p); this.openTileCertificateModal(engine, p, handlers); },
      onDowngradeTile: (p) => { handlers.onDowngradeTile(p); this.openTileCertificateModal(engine, p, handlers); },
      onMortgageTile: (p) => { handlers.onMortgageTile(p); this.openTileCertificateModal(engine, p, handlers); },
      onUnmortgageTile: (p) => { handlers.onUnmortgageTile(p); this.openTileCertificateModal(engine, p, handlers); },
    });
    this.el.certificateModal.classList.remove('hidden');
  }

  openPortfolioModal(engine, handlers, targetPlayerId = null) {
    const player = targetPlayerId !== null && engine.state?.players?.[targetPlayerId]
      ? engine.state.players[targetPlayerId]
      : engine.getCurrentPlayer();
    if (!player) return;
    const owned = engine.getOwnedPositions(player.id);
    const netWorth = engine.calculateNetWorth(player);

    const itemsHtml = owned.length === 0
      ? `<p class="muted-empty">${escapeHtml(t('cert.noAssets'))}</p>`
      : owned
          .map((pos) => {
            const tile = getLocalizedTile(engine.tiles[pos]);
            const asset = engine.state.boardState[pos];
            const tierLabel = tile.tile_type === 'club' ? getLocalizedUpgradeLabel(asset.upgrades || 0) : tile.league_label;
            return `
              <div class="portfolio-item">
                <div class="portfolio-bar" style="background:${tile.badge_color};"></div>
                <div style="display:flex; align-items:center; gap:8px;">
                  ${renderClubCrestSvg(pos, 26)}
                  <strong>${escapeHtml(tile.name)}</strong>
                </div>
                <span class="muted-hint">${escapeHtml(tierLabel)}${asset.mortgaged ? ` • ${t('board.mortgaged')}` : ''}</span>
                <button type="button" class="btn btn-outline btn-sm btn-inspect-cert" data-pos="${pos}">
                  ${escapeHtml(t('cert.manageDeed'))}
                </button>
              </div>
            `;
          })
          .join('');

    this.el.certificateModalBody.innerHTML = `
      <div class="modal-header-bar">
        <div style="display:flex; align-items:center; gap:10px;">
          <span class="player-mini-token" style="width:32px; height:32px; background:${player.color}; color:#fff;">
            ${renderTokenSvg(player.token, 22, player.color)}
          </span>
          <h2>${escapeHtml(t('cert.portfolioTitle', { name: player.name }))}</h2>
        </div>
        <div style="display:flex; gap:6px; flex-wrap:wrap;">
          <span class="status-pill">${escapeHtml(t('cert.liquidCash', { cash: player.cash }))}</span>
          <span class="status-pill">${escapeHtml(t('player.net', { n: netWorth }))}</span>
        </div>
      </div>
      <div class="portfolio-grid">${itemsHtml}</div>
    `;

    this.el.certificateModalBody.querySelectorAll('.btn-inspect-cert').forEach((btn) => {
      btn.addEventListener('click', () => {
        const pos = Number(btn.dataset.pos);
        engine.selectTile(pos);
        const tile = engine.tiles[pos];
        this.el.certificateModalBody.innerHTML = `
          <div class="modal-header-bar">
            <h2>${escapeHtml(t('cert.modalTitle'))}</h2>
            <button type="button" class="btn btn-ghost btn-sm" id="btnBackPortfolio">${escapeHtml(t('cert.backPortfolio'))}</button>
          </div>
          ${this.renderCertificateHtml(engine, tile, false)}
        `;
        this.el.certificateModalBody.querySelector('#btnBackPortfolio')?.addEventListener('click', () => {
          this.openPortfolioModal(engine, handlers, player.id);
        });
        this._bindCertificateButtons(this.el.certificateModalBody, engine, tile, {
          onUpgradeTile: (p) => { handlers.onUpgradeTile(p); this.openPortfolioModal(engine, handlers, player.id); },
          onDowngradeTile: (p) => { handlers.onDowngradeTile(p); this.openPortfolioModal(engine, handlers, player.id); },
          onMortgageTile: (p) => { handlers.onMortgageTile(p); this.openPortfolioModal(engine, handlers, player.id); },
          onUnmortgageTile: (p) => { handlers.onUnmortgageTile(p); this.openPortfolioModal(engine, handlers, player.id); },
        });
      });
    });

    this.el.certificateModal.classList.remove('hidden');
  }

  renderAuctionModal(engine, auction, handlers) {
    const tile = getLocalizedTile(engine.tiles[auction.tilePos]);
    const activeParticipant = auction.participants[auction.turnIdx];
    const currentBidder = engine.state.players[activeParticipant.playerId];
    const highBidder = auction.highestBidderId !== null ? engine.state.players[auction.highestBidderId] : null;
    const isHuman = currentBidder.type === 'human';
    const minNext = auction.highestBidderId === null ? auction.currentBid : auction.currentBid + 10;

    this.el.auctionModalBody.innerHTML = `
      <div class="auction-stage">
        <div class="certificate-banner" style="background:${tile.badge_color}; border-radius:12px;">
          <div style="display:flex; align-items:center; gap:10px;">
            ${renderClubCrestSvg(tile.position, 38)}
            <div>
              <div class="certificate-league">${escapeHtml(t('auction.kicker'))}</div>
              <h3>${escapeHtml(tile.name)}</h3>
            </div>
          </div>
          <span class="status-pill">${escapeHtml(t('auction.listPrice', { price: tile.purchase_price }))}</span>
        </div>

        <div class="auction-bid-box">
          <div class="field-label">${highBidder ? escapeHtml(t('auction.highBid', { name: highBidder.name })) : escapeHtml(t('auction.openingBid'))}</div>
          <div class="auction-price">€${auction.currentBid}M</div>
          <div class="muted-hint">${escapeHtml(t('auction.turnToAct', { name: currentBidder.name, cash: currentBidder.cash }))}</div>
        </div>

        <div class="auction-bidders-list">
          ${auction.participants
            .map((part, idx) => {
              const p = engine.state.players[part.playerId];
              return `<span class="bidder-pill ${idx === auction.turnIdx ? 'active-bidder' : ''} ${part.folded ? 'folded' : ''}">${escapeHtml(p.name)}</span>`;
            })
            .join('')}
        </div>

        ${isHuman ? `
          <div class="center-decision-buttons">
            <button type="button" class="btn btn-primary btn-bid" data-amt="${minNext}" ${currentBidder.cash < minNext ? 'disabled' : ''}>
              ${escapeHtml(t('auction.bidBtn', { amt: minNext }))}
            </button>
            <button type="button" class="btn btn-primary btn-bid" data-amt="${minNext + 15}" ${currentBidder.cash < minNext + 15 ? 'disabled' : ''}>
              ${escapeHtml(t('auction.bidBtn', { amt: minNext + 15 }))}
            </button>
            <button type="button" class="btn btn-primary btn-bid" data-amt="${minNext + 40}" ${currentBidder.cash < minNext + 40 ? 'disabled' : ''}>
              ${escapeHtml(t('auction.bidBtn', { amt: minNext + 40 }))}
            </button>
            <button type="button" class="btn btn-danger" id="btnAuctionFold">${escapeHtml(t('auction.foldBtn'))}</button>
          </div>
        ` : `<p class="muted-hint">${escapeHtml(t('auction.botEval', { name: currentBidder.name, diff: currentBidder.difficulty }))}</p>`}
      </div>
    `;

    this.el.auctionModalBody.querySelectorAll('.btn-bid').forEach((btn) => {
      btn.addEventListener('click', () => handlers.onPlaceBid(Number(btn.dataset.amt)));
    });
    this.el.auctionModalBody.querySelector('#btnAuctionFold')?.addEventListener('click', handlers.onFoldAuction);
    this.el.auctionModal.classList.remove('hidden');
  }

  closeAuctionModal() {
    this.el.auctionModal.classList.add('hidden');
  }

  openTradeModal(engine, onSubmitTrade, initialTab = 'scout') {
    const proposer = engine.getCurrentPlayer();
    const partners = engine.getActivePlayers().filter((p) => p.id !== proposer.id);
    if (!proposer) return;

    let activeTab = initialTab === 'deals' && partners.length > 0 ? 'deals' : 'scout';
    let selectedPartnerId = partners.length > 0 ? partners[0].id : null;

    const renderBody = () => {
      const headerHtml = `
        <div class="modal-header-bar">
          <h2>${escapeHtml(t('trade.title'))}</h2>
          <span class="status-pill">${escapeHtml(t('cert.liquidCash', { cash: proposer.cash }))}</span>
        </div>
        <div class="transfer-hub-tabs">
          <button type="button" class="hub-tab-btn ${activeTab === 'scout' ? 'active' : ''}" data-hub-tab="scout">
            ${escapeHtml(t('trade.tabScout'))}
          </button>
          <button type="button" class="hub-tab-btn ${activeTab === 'deals' ? 'active' : ''}" data-hub-tab="deals" ${partners.length === 0 ? 'disabled' : ''}>
            ${escapeHtml(t('trade.tabDeals'))}
          </button>
        </div>
        <div id="transferHubContent"></div>
      `;

      this.el.tradeModalBody.innerHTML = headerHtml;
      this.el.tradeModalBody.querySelectorAll('.hub-tab-btn').forEach((tabBtn) => {
        tabBtn.addEventListener('click', () => {
          activeTab = tabBtn.dataset.hubTab;
          renderBody();
        });
      });

      const content = this.el.tradeModalBody.querySelector('#transferHubContent');

      if (activeTab === 'scout') {
        renderMysteryScoutTab({
          container: content,
          engine,
          player: proposer,
          onComplete: () => {
            this.el.tradeModal.classList.add('hidden');
          },
        });
        return;
      }

      const partner = engine.state.players[selectedPartnerId];
      const myAssets = engine.getOwnedPositions(proposer.id).filter((pos) => (engine.state.boardState[pos]?.upgrades || 0) === 0);
      const theirAssets = engine.getOwnedPositions(partner.id).filter((pos) => (engine.state.boardState[pos]?.upgrades || 0) === 0);

      const maxOfferCash = Math.min(1000, Math.max(0, proposer.cash));
      const maxReqCash = Math.min(1000, Math.max(0, partner.cash));

      content.innerHTML = `
        <div style="display:flex; justify-content:flex-end; margin-bottom:8px;">
          <select id="selectTradePartner" class="select-input" style="max-width:240px;">
            ${partners.map((p) => `<option value="${p.id}" ${p.id === partner.id ? 'selected' : ''}>${escapeHtml(p.name)} (€${p.cash}M)</option>`).join('')}
          </select>
        </div>

        <div class="trade-columns">
          <div class="trade-box">
            <strong>${escapeHtml(t('trade.offers', { name: proposer.name, cash: proposer.cash }))}</strong>
            <label class="field-group" style="margin-top:8px;">
              <span class="field-label">${escapeHtml(t('trade.cashLabel'))} (€0M–€${maxOfferCash}M)</span>
              <input id="rangeOfferCash" type="range" min="0" max="${maxOfferCash}" step="10" value="0" />
              <input id="inputOfferCash" type="number" class="text-input" min="0" max="${maxOfferCash}" value="0" />
            </label>
            <div class="trade-asset-list">
              ${myAssets.length === 0 ? `<span class="muted-empty">${escapeHtml(t('trade.noAssets'))}</span>` : myAssets.map((pos) => {
                const tile = getLocalizedTile(engine.tiles[pos]);
                return `
                  <label class="trade-asset-row">
                    <input type="checkbox" class="chk-offer-pos" value="${pos}" />
                    <span>${escapeHtml(tile.name)} (€${tile.purchase_price}M)</span>
                  </label>
                `;
              }).join('')}
            </div>
          </div>

          <div class="trade-box">
            <strong>${escapeHtml(t('trade.sends', { name: partner.name, cash: partner.cash }))}</strong>
            <label class="field-group" style="margin-top:8px;">
              <span class="field-label">${escapeHtml(t('trade.cashLabel'))} (€0M–€${maxReqCash}M)</span>
              <input id="rangeRequestCash" type="range" min="0" max="${maxReqCash}" step="10" value="0" />
              <input id="inputRequestCash" type="number" class="text-input" min="0" max="${maxReqCash}" value="0" />
            </label>
            <div class="trade-asset-list">
              ${theirAssets.length === 0 ? `<span class="muted-empty">${escapeHtml(t('trade.noAssets'))}</span>` : theirAssets.map((pos) => {
                const tile = getLocalizedTile(engine.tiles[pos]);
                return `
                  <label class="trade-asset-row">
                    <input type="checkbox" class="chk-req-pos" value="${pos}" />
                    <span>${escapeHtml(tile.name)} (€${tile.purchase_price}M)</span>
                  </label>
                `;
              }).join('')}
            </div>
          </div>
        </div>

        <div style="display:flex; justify-content:flex-end; gap:10px;">
          <button type="button" class="btn btn-primary" id="btnSubmitTrade">${escapeHtml(t('trade.submitBtn'))}</button>
        </div>
      `;

      const offerNumEl = content.querySelector('#inputOfferCash');
      const offerRangeEl = content.querySelector('#rangeOfferCash');
      const reqNumEl = content.querySelector('#inputRequestCash');
      const reqRangeEl = content.querySelector('#rangeRequestCash');
      offerRangeEl?.addEventListener('input', () => { if (offerNumEl) offerNumEl.value = offerRangeEl.value; });
      offerNumEl?.addEventListener('input', () => { if (offerRangeEl) offerRangeEl.value = String(Math.min(maxOfferCash, Math.max(0, Number(offerNumEl.value || 0)))); });
      reqRangeEl?.addEventListener('input', () => { if (reqNumEl) reqNumEl.value = reqRangeEl.value; });
      reqNumEl?.addEventListener('input', () => { if (reqRangeEl) reqRangeEl.value = String(Math.min(maxReqCash, Math.max(0, Number(reqNumEl.value || 0)))); });

      content.querySelector('#selectTradePartner')?.addEventListener('change', (e) => {
        selectedPartnerId = Number(e.target.value);
        renderBody();
      });

      content.querySelector('#btnSubmitTrade')?.addEventListener('click', () => {
        const offerPositions = Array.from(content.querySelectorAll('.chk-offer-pos:checked')).map((c) => Number(c.value));
        const requestPositions = Array.from(content.querySelectorAll('.chk-req-pos:checked')).map((c) => Number(c.value));
        const offerCash = Math.min(maxOfferCash, Math.max(0, Number(offerNumEl?.value || 0)));
        const requestCash = Math.min(maxReqCash, Math.max(0, Number(reqNumEl?.value || 0)));

        if (offerPositions.length === 0 && requestPositions.length === 0 && offerCash === 0 && requestCash === 0) {
          this.showToast(t('trade.emptyOffer'), 'warn');
          return;
        }

        const offer = {
          fromPlayerId: proposer.id,
          toPlayerId: partner.id,
          offerPositions,
          offerCash,
          requestPositions,
          requestCash,
        };

        // Pass-and-Play Human opponent review step
        if (partner.type === 'human') {
          const offerNames = offerPositions.map((p) => getLocalizedTile(engine.tiles[p]).name).join(', ') || '—';
          const reqNames = requestPositions.map((p) => getLocalizedTile(engine.tiles[p]).name).join(', ') || '—';
          content.innerHTML = `
            <div class="trade-box" style="text-align:center; padding:18px;">
              <h3 style="margin:0 0 8px; font-family:var(--font-display);">${escapeHtml(t('trade.reviewTitle'))}</h3>
              <p class="muted-empty" style="margin-bottom:14px;">${escapeHtml(t('trade.reviewHandoff', { name: partner.name, from: proposer.name }))}</p>
              <div class="trade-columns" style="text-align:left;">
                <div class="trade-box">
                  <strong>${escapeHtml(proposer.name)} &rarr;</strong>
                  <div>💶 €${offerCash}M</div>
                  <div class="muted-hint">${escapeHtml(offerNames)}</div>
                </div>
                <div class="trade-box">
                  <strong>${escapeHtml(partner.name)} &rarr;</strong>
                  <div>💶 €${requestCash}M</div>
                  <div class="muted-hint">${escapeHtml(reqNames)}</div>
                </div>
              </div>
              <div style="display:flex; justify-content:center; gap:10px; margin-top:14px;">
                <button type="button" class="btn btn-primary" id="btnAcceptHumanTrade">${escapeHtml(t('trade.acceptBtn'))}</button>
                <button type="button" class="btn btn-danger" id="btnRejectHumanTrade">${escapeHtml(t('trade.rejectBtn'))}</button>
              </div>
            </div>
          `;
          content.querySelector('#btnAcceptHumanTrade')?.addEventListener('click', () => {
            const res = onSubmitTrade(offer);
            this.showToast(res.message, res.ok ? 'info' : 'warn');
            if (res.ok) this.el.tradeModal.classList.add('hidden');
          });
          content.querySelector('#btnRejectHumanTrade')?.addEventListener('click', () => {
            this.showToast(t('trade.rejectedHuman', { name: partner.name }), 'warn');
            this.el.tradeModal.classList.add('hidden');
          });
          return;
        }

        const res = onSubmitTrade(offer);
        this.showToast(res.message, res.ok ? 'info' : 'warn');
        if (res.ok) {
          this.el.tradeModal.classList.add('hidden');
        }
      });
    };

    renderBody();
    this.el.tradeModal.classList.remove('hidden');
  }

  closeTransientModals() {
    for (const closeFn of Array.from(this._activeModalClosers)) {
      try {
        closeFn();
      } catch (err) {
        console.error('[closeTransientModals]', err);
      }
    }
    this._activeModalClosers.clear();
    this.el.eventCardModal?.classList.add('hidden');
    this.el.penaltyModal?.classList.add('hidden');
    this.el.auctionModal?.classList.add('hidden');
    if (typeof document !== 'undefined') {
      document.getElementById('miniGameModal')?.classList.add('hidden');
    }
  }

  showEventCardModal({ card, player }) {
    return new Promise((resolve) => {
      if (!card || !player || !this.el.eventCardModal || !this.el.eventCardModalBody) {
        resolve();
        return;
      }

      const locCard = getLocalizedCard(card) || {};
      const isCommunity = ['community', 'federation', 'ruang_ganti', 'dressing_room'].includes(
        String(card.deck || '').toLowerCase()
      );
      const isVarDeck = !isCommunity;
      const isBot = player.type === 'bot';
      const cardTitle = locCard.title || card.title || (isVarDeck ? t('center.deckChance') : t('center.deckCommunity'));
      const cardDesc = locCard.description || card.description || cardTitle;

      const dialog = this.el.eventCardModal.querySelector('.modal-dialog');
      let settled = false;
      const timers = [];
      const close = () => {
        if (settled) return;
        settled = true;
        timers.forEach((id) => clearTimeout(id));
        this._activeModalClosers.delete(close);
        dialog?.classList.remove('modal-dialog--3d-card');
        this.el.eventCardModal?.classList.add('hidden');
        resolve();
      };
      this._activeModalClosers.add(close);

      try {
        dialog?.classList.add('modal-dialog--3d-card');

        this.el.eventCardModalBody.innerHTML = `
          <div class="card-draw-stage">
            <div id="cardFlyWrapper" class="card-fly-wrapper" style="--fly-x:0px; --fly-y:0px; --fly-scale:0.72;">
              <div id="card3dInner" class="card-3d-inner">
                <!-- Card Back -->
                <div class="card-face card-face--back ${isVarDeck ? 'card-back--chance' : ''}">
                  <div class="card-back-emblem">${isVarDeck ? '📺' : '💼'}</div>
                  <div class="card-back-title">${escapeHtml(isVarDeck ? t('center.deckChance') : t('center.deckCommunity'))}</div>
                  <div class="muted-hint">${escapeHtml(player.name)}</div>
                  <div id="varScanOverlay" class="var-scan-overlay hidden">
                    <div class="var-scanline"></div>
                    <div class="var-scan-text">${escapeHtml(t('event.checkingVar'))}</div>
                  </div>
                </div>

                <!-- Card Front (20 Unique Comic-Illustrated Event Cards) -->
                <div class="card-face card-face--front card-face--comic comic-theme--${getEventCardMeta(card).theme}">
                  <div class="comic-card-inner-frame">
                    <div class="comic-art-window">
                      ${renderEventCardArtSvg(card)}
                      <span class="comic-deck-chip">${escapeHtml(isCommunity ? t('event.communityKicker') : t('event.chanceKicker'))}</span>
                    </div>
                    <div class="comic-title-banner">
                      <h2>${escapeHtml(cardTitle)}</h2>
                    </div>
                    <div class="comic-rule-box">
                      <p>${escapeHtml(cardDesc)}</p>
                      <button type="button" class="btn btn-primary btn-block" id="btnConfirmEventCard">
                        ${escapeHtml(t('event.confirmBtn', { name: player.name }))}
                      </button>
                      ${isBot ? `
                        <div class="bot-countdown-wrap">
                          <span style="color:#475569; font-size:0.78rem; font-weight:800;">${escapeHtml(t('event.botTimer'))}</span>
                          <div class="bot-countdown-track">
                            <div id="botCountdownFill" class="bot-countdown-fill"></div>
                          </div>
                        </div>
                      ` : ''}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        `;

        this.el.eventCardModal.classList.remove('hidden');
        this.el.eventCardModalBody.querySelector('#btnConfirmEventCard')?.addEventListener('click', close);

        // Step 1: Smooth centered scale-in entrance (zero deck DOM dependencies)
        soundFX.playCardDraw();
        requestAnimationFrame(() => {
          requestAnimationFrame(() => {
            this.el.eventCardModalBody.querySelector('#cardFlyWrapper')?.classList.add('is-landed');
          });
        });

        const flyDuration = isBot ? 260 : 360;
        const varScanDuration = isVarDeck ? (isBot ? 360 : 520) : 0;

        // Step 2: Optional VAR scanline before flip
        if (isVarDeck) {
          timers.push(setTimeout(() => {
            this.el.eventCardModalBody.querySelector('#varScanOverlay')?.classList.remove('hidden');
            soundFX.playVarBeep();
          }, flyDuration));
        }

        // Step 3: 3D Flip rotateY(180deg)
        timers.push(setTimeout(() => {
          this.el.eventCardModalBody.querySelector('#varScanOverlay')?.classList.add('hidden');
          this.el.eventCardModalBody.querySelector('#card3dInner')?.classList.add('is-flipped');
          soundFX.playCardFlip();
        }, flyDuration + varScanDuration));

        // Step 4: Bot 4.2s auto-close countdown after flip completes (Humans stay open until clicked)
        if (isBot) {
          const flipFinishDelay = flyDuration + varScanDuration + 420;
          timers.push(setTimeout(() => {
            this.el.eventCardModalBody.querySelector('#botCountdownFill')?.classList.add('is-running');
          }, flipFinishDelay));

          timers.push(setTimeout(close, flipFinishDelay + 4200));
        }
      } catch (err) {
        console.error('[showEventCardModal]', err);
        close();
      }
    });
  }

  openPenaltyModal({ player, prizeAmount, contextTitle }) {
    return new Promise((resolve) => {
      const zones = [
        { id: 'top-left', label: t('penalty.zone.top-left'), left: '16%', bottom: '86px' },
        { id: 'top-center', label: t('penalty.zone.top-center'), left: '50%', bottom: '86px' },
        { id: 'top-right', label: t('penalty.zone.top-right'), left: '84%', bottom: '86px' },
        { id: 'bottom-left', label: t('penalty.zone.bottom-left'), left: '16%', bottom: '20px' },
        { id: 'bottom-right', label: t('penalty.zone.bottom-right'), left: '84%', bottom: '20px' },
      ];

      this.el.penaltyModalBody.innerHTML = `
        <div class="modal-header-bar">
          <h2>⚽ ${escapeHtml(contextTitle || t('penalty.title'))}</h2>
          <span class="status-pill">${escapeHtml(t('penalty.prize', { amt: prizeAmount }))}</span>
        </div>
        <p style="margin:0; color:var(--text-secondary);">
          ${escapeHtml(t('penalty.subtitle', { name: player.name }))}
        </p>
        <div class="penalty-pitch">
          <div class="goal-frame">
            ${zones
              .map(
                (z) => `<button type="button" class="penalty-zone-btn" data-zone="${z.id}">${escapeHtml(z.label)}</button>`
              )
              .join('')}
          </div>
          <div id="penaltyKeeper" class="penalty-keeper">${renderCartoonKeeperSvg(52)}</div>
        </div>
        <div id="penaltyOutcomeMsg" class="dice-result-badge" style="text-align:center;">${escapeHtml(t('penalty.prompt'))}</div>
      `;

      this.el.penaltyModal.classList.remove('hidden');

      this.el.penaltyModalBody.querySelectorAll('.penalty-zone-btn').forEach((btn) => {
        btn.addEventListener('click', () => {
          this.el.penaltyModalBody.querySelectorAll('.penalty-zone-btn').forEach((b) => {
            b.disabled = true;
          });

          const shotZone = btn.dataset.zone;
          const keeperChoice = zones[Math.floor(Math.random() * zones.length)];
          const keeperEl = this.el.penaltyModalBody.querySelector('#penaltyKeeper');
          keeperEl.style.left = keeperChoice.left;
          keeperEl.style.bottom = keeperChoice.bottom;

          const scored = shotZone !== keeperChoice.id;
          soundFX.playPenaltyOutcome(scored);
          if (scored) {
            this.launchGoldConfetti(2200);
          }

          const outMsg = this.el.penaltyModalBody.querySelector('#penaltyOutcomeMsg');
          outMsg.textContent = scored
            ? t('penalty.goal', { amt: prizeAmount })
            : t('penalty.saved', { zone: keeperChoice.label });

          setTimeout(() => {
            this.el.penaltyModal.classList.add('hidden');
            resolve({ scored, shotZone });
          }, 1350);
        });
      });
    });
  }

  showPassCurtain(player, onReady) {
    this.el.curtainTokenBadge.style.background = player.color;
    this.el.curtainTokenBadge.style.color = '#ffffff';
    this.el.curtainTokenBadge.innerHTML = renderTokenSvg(player.token, 44, player.color);
    document.querySelector('.curtain-kicker').textContent = t('curtain.kicker');
    this.el.curtainManagerName.textContent = t('curtain.turn', { name: player.name });
    this.el.curtainSubtitle.textContent = t('curtain.subtitle', { name: player.name, cash: player.cash });
    const btn = document.getElementById('btnCurtainReady');
    btn.textContent = t('curtain.ready');

    this.el.passDeviceCurtain.classList.remove('hidden');

    const handler = () => {
      btn.removeEventListener('click', handler);
      this.el.passDeviceCurtain.classList.add('hidden');
      onReady();
    };
    btn.addEventListener('click', handler);
  }

  renderLeaderboard(entries, source) {
    document.querySelector('#leaderboardModal h2').textContent = t('hof.title');
    this.el.hofSourceBadge.textContent = source === 'mysql' ? t('hof.mysql') : t('hof.local');
    if (!entries || entries.length === 0) {
      this.el.leaderboardModalBody.innerHTML = `<p class="muted-empty">${escapeHtml(t('hof.empty'))}</p>`;
    } else {
      const getTierMeta = (rankIdx) => {
        if (rankIdx === 0) return { label: t('hof.tierTop100'), cls: 'hof-tier-shield--top100', shield: './assets/svg/shield-gold.svg' };
        if (rankIdx === 1) return { label: t('hof.tierElite1'), cls: 'hof-tier-shield--elite1', shield: './assets/svg/shield-elite.svg' };
        if (rankIdx === 2) return { label: t('hof.tierGold1'), cls: 'hof-tier-shield--gold1', shield: './assets/svg/shield-gold.svg' };
        return { label: t('hof.tierSilver1'), cls: 'hof-tier-shield--silver1', shield: './assets/svg/shield-elite.svg' };
      };

      const renderShowcase = (idx) => {
        const entry = entries[idx] || entries[0];
        const tier = getTierMeta(idx);
        const wealth = Number(entry.total_wealth || 0);
        const pct = Math.max(8, Math.min(100, Math.round((wealth / 10000) * 100)));
        return `
          <div class="hof-showcase-panel">
            <span class="curtain-kicker">${escapeHtml(t('hof.showcaseKicker'))}</span>
            <div class="hof-showcase-crest">
              <img src="${tier.shield}" alt="" class="hof-showcase-shield-bg" width="108" height="118" />
              <div class="hof-showcase-avatar">
                <span class="player-mini-token" style="width:44px; height:44px; background:${escapeHtml(entry.team_color || '#10b981')}; color:#fff;">
                  ${renderTokenSvg(entry.club_badge, 32, entry.team_color || '#10b981')}
                </span>
              </div>
            </div>
            <span class="hof-tier-shield ${tier.cls}">#${idx + 1} &bull; ${escapeHtml(tier.label)}</span>
            <h3 style="margin:0; font-family:var(--font-display); font-size:1.55rem; letter-spacing:0.04em; text-transform:uppercase;">
              ${escapeHtml(entry.manager_name)}
            </h3>
            <div class="hof-wealth" style="font-size:1.45rem;">€${wealth}M</div>
            <div class="hof-progress-wrap">
              <div class="hof-progress-label">
                <span>${escapeHtml(t('hof.empireProgress'))}</span>
                <span>${pct}%</span>
              </div>
              <div class="hof-progress-track">
                <div class="hof-progress-fill" style="width:${pct}%;"></div>
              </div>
            </div>
            <div class="hof-showcase-stats">
              <div class="hof-stat-tile">
                <span>${escapeHtml(t('hof.colClubs'))}</span>
                <strong>${Number(entry.clubs_owned || 0)}</strong>
              </div>
              <div class="hof-stat-tile">
                <span>${escapeHtml(t('hof.colTurns'))}</span>
                <strong>${Number(entry.turns_played || 0)}</strong>
              </div>
              <div class="hof-stat-tile">
                <span>${escapeHtml(t('hof.colDiff'))}</span>
                <strong>${escapeHtml(entry.difficulty_mode || 'Normal')}</strong>
              </div>
              <div class="hof-stat-tile">
                <span>${escapeHtml(t('hof.matchCodeLabel'))}</span>
                <strong>${escapeHtml(entry.match_code || 'LOCAL')}</strong>
              </div>
            </div>
          </div>
        `;
      };

      this.el.leaderboardModalBody.innerHTML = `
        <div class="fut-hof-grid">
          <div class="hof-division-list" id="hofDivisionList">
            ${entries
              .map((e, i) => {
                const tier = getTierMeta(i);
                return `
                  <div class="hof-division-row ${i === 0 ? 'is-selected' : ''}" data-hof-idx="${i}">
                    <span class="hof-tier-shield ${tier.cls}">#${i + 1} ${escapeHtml(tier.label)}</span>
                    <div class="hof-row-main">
                      <div class="hof-row-name">
                        <span class="player-mini-token" style="width:22px; height:22px; background:${escapeHtml(e.team_color || '#10b981')}; color:#fff;">
                          ${renderTokenSvg(e.club_badge, 16, e.team_color || '#10b981')}
                        </span>
                        <span>${escapeHtml(e.manager_name)}</span>
                      </div>
                      <div class="hof-row-meta">
                        ${escapeHtml(e.difficulty_mode)} &bull; ${escapeHtml(t('hof.colClubs'))}: ${e.clubs_owned} &bull; ${escapeHtml(t('hof.colTurns'))}: ${e.turns_played}
                      </div>
                    </div>
                    <div class="hof-wealth">€${e.total_wealth}M</div>
                  </div>
                `;
              })
              .join('')}
          </div>
          <div id="hofShowcaseMount">${renderShowcase(0)}</div>
        </div>
      `;

      const listEl = this.el.leaderboardModalBody.querySelector('#hofDivisionList');
      const mountEl = this.el.leaderboardModalBody.querySelector('#hofShowcaseMount');
      listEl?.querySelectorAll('.hof-division-row').forEach((row) => {
        row.addEventListener('click', () => {
          const idx = Number(row.dataset.hofIdx || 0);
          listEl.querySelectorAll('.hof-division-row').forEach((r) => r.classList.remove('is-selected'));
          row.classList.add('is-selected');
          if (mountEl) mountEl.innerHTML = renderShowcase(idx);
        });
      });
    }
    this.el.leaderboardModal.classList.remove('hidden');
  }

  showPostMatchModal(summary, { onSaveAndLobby, onRematch } = {}) {
    this.launchGoldConfetti(4200);
    const standings = Array.isArray(summary.standings) && summary.standings.length > 0
      ? summary.standings
      : [{
          player: summary.winner,
          clubsOwned: summary.clubsOwned,
          cash: summary.winner.cash,
          propertyValue: Math.max(0, summary.totalWealth - summary.winner.cash),
          loanDebt: 0,
          netWorth: summary.totalWealth,
        }];
    const highlights = summary.highlights || {};
    const propKing = highlights.propertyKing;
    const penKing = highlights.penaltyKing;
    const collector = highlights.topCollector;
    const rankLabels = ['1st', '2nd', '3rd', '4th'];

    this.el.postMatchModalBody.innerHTML = `
      <div class="post-match-wrap">
        <div class="post-match-header">
          <h2 id="postMatchTitle">${escapeHtml(t('victory.headerTitle'))}</h2>
          <span class="status-pill">${escapeHtml(t('victory.subtitle', { reason: summary.winReason, turns: summary.turnsPlayed }))}</span>
        </div>

        <div class="champion-banner" style="--champ-color:${escapeHtml(summary.winner.color)};">
          <div class="champion-avatar-wrap" style="background:${escapeHtml(summary.winner.color)};">
            ${renderTokenSvg(summary.winner.token, 46, summary.winner.color)}
          </div>
          <div class="champion-info">
            <span class="curtain-kicker">${escapeHtml(t('victory.kicker'))}</span>
            <h3>${escapeHtml(summary.winner.name)}</h3>
            <span class="champion-ribbon" style="background:${escapeHtml(summary.winner.color)};">${escapeHtml(t('victory.clubsOwned'))}: ${summary.clubsOwned}</span>
          </div>
          <div class="champion-worth">
            <span>${escapeHtml(t('victory.netWorth'))}</span>
            <strong>€${summary.totalWealth}M</strong>
          </div>
        </div>

        <div class="highlights-grid">
          <div class="highlight-award-card">
            <span class="award-title">${escapeHtml(t('victory.awardPropertyKing'))}</span>
            <strong class="award-value">${escapeHtml(
              propKing
                ? t('victory.awardPropertySub', { club: propKing.clubName, rent: propKing.rent, owner: propKing.ownerName })
                : t('victory.awardNoProperty')
            )}</strong>
          </div>
          <div class="highlight-award-card">
            <span class="award-title">${escapeHtml(t('victory.awardPenaltyKing'))}</span>
            <strong class="award-value">${escapeHtml(
              penKing
                ? t('victory.awardPenaltySub', { name: penKing.name, goals: penKing.goals })
                : '—'
            )}</strong>
          </div>
          <div class="highlight-award-card">
            <span class="award-title">${escapeHtml(t('victory.awardCollector'))}</span>
            <strong class="award-value">${escapeHtml(
              collector
                ? t('victory.awardCollectorSub', { name: collector.name, clubs: collector.clubs, packs: collector.packs })
                : '—'
            )}</strong>
          </div>
        </div>

        <div class="standings-section">
          <h4>${escapeHtml(t('victory.tableTitle'))}</h4>
          <div class="standings-table-scroll">
            <table class="leaderboard-table standings-table">
              <thead>
                <tr>
                  <th>${escapeHtml(t('victory.colRank'))}</th>
                  <th>${escapeHtml(t('victory.colManager'))}</th>
                  <th>${escapeHtml(t('victory.colCash'))}</th>
                  <th>${escapeHtml(t('victory.colProperty'))}</th>
                  <th>${escapeHtml(t('victory.colDebt'))}</th>
                  <th>${escapeHtml(t('victory.colNetWorth'))}</th>
                </tr>
              </thead>
              <tbody>
                ${standings.map((row, idx) => `
                  <tr class="${idx === 0 ? 'standings-row--first' : ''}">
                    <td><span class="rank-pill rank-pill--${idx + 1}">${rankLabels[idx] || `${idx + 1}th`}</span></td>
                    <td>
                      <span class="standings-manager-cell">
                        <span class="player-mini-token" style="width:20px; height:20px; background:${escapeHtml(row.player.color)}; color:#fff;">
                          ${renderTokenSvg(row.player.token, 15, row.player.color)}
                        </span>
                        <strong>${escapeHtml(row.player.name)}</strong>
                        ${row.player.bankrupt ? `<span class="meta-chip meta-chip--jail">${escapeHtml(t('player.bankrupt'))}</span>` : ''}
                      </span>
                    </td>
                    <td>€${row.cash}M</td>
                    <td>€${row.propertyValue}M</td>
                    <td class="${row.loanDebt > 0 ? 'debt-neg' : ''}">${row.loanDebt > 0 ? `-€${row.loanDebt}M` : '€0M'}</td>
                    <td class="hof-wealth">€${row.netWorth}M</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </div>

        <div class="post-match-footer">
          <button type="button" id="btnPostMatchSaveLobby" class="btn btn-primary btn-lg">
            ${escapeHtml(t('victory.saveAndLobby'))}
          </button>
          <button type="button" id="btnPostMatchRematch" class="btn btn-warning btn-lg">
            ${escapeHtml(t('victory.rematchBtn'))}
          </button>
        </div>
      </div>
    `;

    this.el.postMatchModal.classList.remove('hidden');

    this.el.postMatchModalBody.querySelector('#btnPostMatchSaveLobby')?.addEventListener('click', async (e) => {
      e.currentTarget.disabled = true;
      this.el.postMatchModal.classList.add('hidden');
      if (typeof onSaveAndLobby === 'function') {
        await onSaveAndLobby();
      }
    });

    this.el.postMatchModalBody.querySelector('#btnPostMatchRematch')?.addEventListener('click', () => {
      this.el.postMatchModal.classList.add('hidden');
      if (typeof onRematch === 'function') {
        onRematch();
      }
    });
  }
}
