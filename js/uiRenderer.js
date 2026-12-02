/**
 * Football Tycoon Monopoly — UI Renderer & Interactive Modals
 * Renders SVG tokens, 11x11 board tiles, Club Ownership Certificates,
 * live news ticker, 3D dice, Penalty Shootout mini-game, auctions, and trades.
 */

import {
  getTileGridPosition,
  LEAGUE_GROUPS,
  TEAM_COLORS,
  TOKEN_CATALOG,
  UPGRADE_TIER_LABELS,
} from './boardData.js';
import { soundFX } from './soundFX.js';

export function escapeHtml(str) {
  return String(str ?? '')
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#39;');
}

export function renderTokenSvg(tokenId, size = 16) {
  const s = Number(size);
  const paths = {
    trophy: '<path fill="currentColor" d="M7 4h10v3a5 5 0 0 1-4 4.9V15h3v2H8v-2h3v-3.1A5 5 0 0 1 7 7V4Zm-3 1h2v3a3 3 0 0 1-2-2.8V5Zm14 0h2v.2A3 3 0 0 1 18 8V5ZM6 19h12v2H6v-2Z"/>',
    boot: '<path fill="currentColor" d="M4 13c0-1.5 1-2.6 2.4-2.8L9 9.8V5h4l1.5 4.2 3.8 1.5c1 .4 1.7 1.3 1.7 2.4V16H4v-3Zm2 4h2v2H6v-2Zm5 0h2v2h-2v-2Zm5 0h2v2h-2v-2Z"/>',
    ball: '<path fill="currentColor" d="M12 2a10 10 0 1 0 10 10A10 10 0 0 0 12 2Zm0 3.2 3.1 2.2-1.2 3.6h-3.8L8.9 7.4 12 5.2Zm-6.6 5 2.1 1.6-1 3.3-2.5-.6a7.9 7.9 0 0 1 1.4-4.3Zm2.3 7.5 1.8-2.2h5l1.8 2.2a8 8 0 0 1-8.6 0Zm9.9-3.2-2.5.6-1-3.3 2.1-1.6a7.9 7.9 0 0 1 1.4 4.3Z"/>',
    board: '<path fill="currentColor" d="M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Zm2 4v10h10V7H7Zm2 2h3v2H9V9Zm4 4h2v2h-2v-2Z"/>',
    whistle: '<path fill="currentColor" d="M14 6a6 6 0 1 0 5.6 8.1H22V10h-4.4A6 6 0 0 0 14 6Zm0 3a3 3 0 1 1-3 3 3 3 0 0 1 3-3Z"/>',
    crown: '<path fill="currentColor" d="M3 18h18v2H3v-2Zm0-2L5 7l4.5 4L12 5l2.5 6L19 7l2 9H3Z"/>',
  };
  const body = paths[tokenId] || paths.trophy;
  return `<svg width="${s}" height="${s}" viewBox="0 0 24 24" aria-hidden="true">${body}</svg>`;
}

function getTileIcon(tile) {
  switch (tile.tile_type) {
    case 'start': return '&#9917;';
    case 'transport': return '&#128646;';
    case 'stadium_utility': return tile.position === 12 ? '&#128225;' : '&#128085;';
    case 'chance': return '&#128250;';
    case 'community': return '&#128188;';
    case 'tax': return '&#128184;';
    case 'jail': return '&#128997;';
    case 'free_parking': return '&#9971;';
    case 'go_to_jail': return '&#128680;';
    default: return '';
  }
}

export class UIRenderer {
  constructor() {
    this.el = {
      lobbyView: document.getElementById('lobbyView'),
      gameView: document.getElementById('gameView'),
      dataSourcePill: document.getElementById('dataSourcePill'),
      lobbyPlayerSlots: document.getElementById('lobbyPlayerSlots'),
      savedMatchesList: document.getElementById('savedMatchesList'),
      hudMatchTitle: document.getElementById('hudMatchTitle'),
      hudMatchCode: document.getElementById('hudMatchCode'),
      hudTurnNumber: document.getElementById('hudTurnNumber'),
      newsTickerTrack: document.getElementById('newsTickerTrack'),
      playersPanel: document.getElementById('playersPanel'),
      activeTurnPill: document.getElementById('activeTurnPill'),
      phaseBadge: document.getElementById('phaseBadge'),
      btnRollDice: document.getElementById('btnRollDice'),
      btnEndTurn: document.getElementById('btnEndTurn'),
      btnPayBail: document.getElementById('btnPayBail'),
      btnUseAppeal: document.getElementById('btnUseAppeal'),
      jailActionsRow: document.getElementById('jailActionsRow'),
      btnManageClubs: document.getElementById('btnManageClubs'),
      btnProposeTrade: document.getElementById('btnProposeTrade'),
      monopolyBoard: document.getElementById('monopolyBoard'),
      jackpotAmount: document.getElementById('jackpotAmount'),
      dice1: document.getElementById('dice1'),
      dice2: document.getElementById('dice2'),
      diceResultBadge: document.getElementById('diceResultBadge'),
      centerPromptText: document.getElementById('centerPromptText'),
      centerDecisionButtons: document.getElementById('centerDecisionButtons'),
      tileInspector: document.getElementById('tileInspector'),
      matchLogFeed: document.getElementById('matchLogFeed'),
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
      victoryModal: document.getElementById('victoryModal'),
      victoryModalBody: document.getElementById('victoryModalBody'),
      toastContainer: document.getElementById('toastContainer'),
      btnToggleSound: document.getElementById('btnToggleSound'),
    };
    this.tileElements = new Map();
  }

  setDataSourceStatus(source) {
    const pill = this.el.dataSourcePill;
    if (!pill) return;
    if (source === 'mysql') {
      pill.className = 'status-pill status-pill--mysql';
      pill.textContent = 'MySQL PDO Connected';
    } else {
      pill.className = 'status-pill status-pill--local';
      pill.textContent = 'Offline Local Mode';
    }
  }

  showView(viewName) {
    this.el.lobbyView.classList.toggle('hidden', viewName !== 'lobby');
    this.el.gameView.classList.toggle('hidden', viewName !== 'game');
  }

  updateSoundButton(enabled) {
    if (!this.el.btnToggleSound) return;
    this.el.btnToggleSound.innerHTML = enabled ? '&#128266; SFX On' : '&#128263; SFX Off';
  }

  showToast(message, kind = 'info') {
    const toast = document.createElement('div');
    toast.className = `toast-msg ${kind === 'error' ? 'toast-msg--error' : kind === 'warn' ? 'toast-msg--warn' : ''}`;
    toast.textContent = message;
    this.el.toastContainer.appendChild(toast);
    setTimeout(() => toast.remove(), 3600);
  }

  renderLobbySlots(slots, onChange) {
    this.el.lobbyPlayerSlots.innerHTML = slots
      .map((slot, idx) => {
        const tokenOptions = TOKEN_CATALOG.map(
          (tok) => `<option value="${tok.id}" ${slot.token === tok.id ? 'selected' : ''}>${tok.label}</option>`
        ).join('');

        const swatches = TEAM_COLORS.map(
          (color) => `
            <button
              type="button"
              class="color-swatch ${slot.color === color ? 'active' : ''}"
              style="background:${color}"
              data-slot="${idx}"
              data-color="${color}"
              aria-label="Color ${color}"
            ></button>
          `
        ).join('');

        return `
          <div class="player-slot-card">
            <div class="slot-top-row">
              <span class="slot-badge-label">Manager #${idx + 1}</span>
              <span class="slot-token-preview" style="background:${slot.color}; color:#ffffff;">
                ${renderTokenSvg(slot.token, 18)}
              </span>
            </div>

            <input
              type="text"
              class="text-input slot-name-input"
              maxlength="24"
              data-slot="${idx}"
              value="${escapeHtml(slot.name)}"
              placeholder="Manager Name"
            />

            <div class="slot-controls-grid">
              <select class="select-input slot-type-select" data-slot="${idx}">
                <option value="human" ${slot.type === 'human' ? 'selected' : ''}>Human (Local)</option>
                <option value="bot" ${slot.type === 'bot' ? 'selected' : ''}>AI Bot</option>
              </select>

              <select class="select-input slot-diff-select" data-slot="${idx}" ${slot.type !== 'bot' ? 'disabled' : ''}>
                <option value="Normal" ${slot.difficulty === 'Normal' ? 'selected' : ''}>Normal AI</option>
                <option value="Agak Jago" ${slot.difficulty === 'Agak Jago' ? 'selected' : ''}>Agak Jago AI</option>
              </select>
            </div>

            <select class="select-input slot-token-select" data-slot="${idx}">
              ${tokenOptions}
            </select>

            <div class="slot-swatches">${swatches}</div>
          </div>
        `;
      })
      .join('');

    this.el.lobbyPlayerSlots.querySelectorAll('.slot-name-input').forEach((inp) => {
      inp.addEventListener('input', (e) => {
        onChange(Number(e.target.dataset.slot), { name: e.target.value });
      });
    });

    this.el.lobbyPlayerSlots.querySelectorAll('.slot-type-select').forEach((sel) => {
      sel.addEventListener('change', (e) => {
        const idx = Number(e.target.dataset.slot);
        const type = e.target.value;
        const defaultName = type === 'bot' ? `Bot ${slots[idx].difficulty === 'Agak Jago' ? 'Jago' : 'Coach'} ${idx + 1}` : `Manager ${idx + 1}`;
        onChange(idx, { type, name: defaultName }, true);
      });
    });

    this.el.lobbyPlayerSlots.querySelectorAll('.slot-diff-select').forEach((sel) => {
      sel.addEventListener('change', (e) => {
        onChange(Number(e.target.dataset.slot), { difficulty: e.target.value });
      });
    });

    this.el.lobbyPlayerSlots.querySelectorAll('.slot-token-select').forEach((sel) => {
      sel.addEventListener('change', (e) => {
        onChange(Number(e.target.dataset.slot), { token: e.target.value }, true);
      });
    });

    this.el.lobbyPlayerSlots.querySelectorAll('.color-swatch').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        onChange(Number(e.currentTarget.dataset.slot), { color: e.currentTarget.dataset.color }, true);
      });
    });
  }

  renderSavedMatches(matches, onLoadMatch) {
    if (!matches || matches.length === 0) {
      this.el.savedMatchesList.innerHTML = '<p class="muted-empty">No saved fixtures found yet. Start a new match!</p>';
      return;
    }

    this.el.savedMatchesList.innerHTML = matches
      .map(
        (m) => `
        <div class="saved-match-item">
          <div class="saved-match-meta">
            <strong>${escapeHtml(m.match_name)}</strong>
            <span>Code: <code>${escapeHtml(m.match_code)}</code> &bull; Turn ${m.turn_number} &bull; ${escapeHtml(m.status)}</span>
          </div>
          <button type="button" class="btn btn-outline btn-sm btn-resume-match" data-code="${escapeHtml(m.match_code)}">
            Resume
          </button>
        </div>
      `
      )
      .join('');

    this.el.savedMatchesList.querySelectorAll('.btn-resume-match').forEach((btn) => {
      btn.addEventListener('click', () => onLoadMatch(btn.dataset.code));
    });
  }

  buildBoardTiles(tiles, onSelectTile) {
    // Remove previously generated tiles while preserving .board-center
    this.el.monopolyBoard.querySelectorAll('.board-tile').forEach((el) => el.remove());
    this.tileElements.clear();

    for (const tile of tiles) {
      const grid = getTileGridPosition(tile.position);
      const tileEl = document.createElement('div');
      tileEl.className = `board-tile ${grid.isCorner ? 'corner-tile' : `edge-${grid.edge}`}`;
      tileEl.dataset.pos = String(tile.position);
      tileEl.style.gridRow = String(grid.row);
      tileEl.style.gridColumn = String(grid.col);
      tileEl.title = `${tile.name} (Tile ${tile.position})`;

      const hasBand = tile.tile_type === 'club';
      const iconHtml = getTileIcon(tile);
      const priceText = tile.purchase_price > 0
        ? `€${tile.purchase_price}M`
        : tile.tile_type === 'tax'
          ? `Pay €${tile.rent_base}M`
          : '';

      tileEl.innerHTML = `
        ${hasBand ? `<div class="tile-band" style="background:${tile.badge_color};"></div>` : ''}
        <div class="tile-content">
          <span class="tile-name">${escapeHtml(tile.short_name)}</span>
          ${iconHtml ? `<span class="tile-icon">${iconHtml}</span>` : ''}
          ${priceText ? `<span class="tile-price">${priceText}</span>` : ''}
        </div>
        <div class="tile-tokens-tray"></div>
      `;

      tileEl.addEventListener('click', () => onSelectTile(tile.position));
      this.el.monopolyBoard.appendChild(tileEl);
      this.tileElements.set(tile.position, tileEl);
    }
  }

  animateDice({ d1, d2, total, isDoubles }) {
    const { dice1, dice2, diceResultBadge } = this.el;
    dice1.classList.add('rolling');
    dice2.classList.add('rolling');
    diceResultBadge.textContent = 'Rolling...';

    setTimeout(() => {
      dice1.classList.remove('rolling');
      dice2.classList.remove('rolling');
      dice1.dataset.face = String(d1);
      dice2.dataset.face = String(d2);
      diceResultBadge.textContent = `${d1} + ${d2} = ${total}${isDoubles ? ' • DOUBLES!' : ''}`;
    }, 640);
  }

  pulseTileHop(position) {
    const tileEl = this.tileElements.get(position);
    if (!tileEl) return;
    tileEl.classList.remove('tile-landing-flash');
    void tileEl.offsetWidth;
    tileEl.classList.add('tile-landing-flash');
    tileEl.querySelectorAll('.board-token').forEach((tok) => {
      tok.classList.add('token-hop');
      setTimeout(() => tok.classList.remove('token-hop'), 240);
    });
  }

  renderGameState(engine, handlers) {
    const state = engine.state;
    if (!state) return;

    const currentPlayer = engine.getCurrentPlayer();

    // Header HUD
    this.el.hudMatchTitle.textContent = state.matchName;
    this.el.hudMatchCode.textContent = state.matchCode;
    this.el.hudTurnNumber.textContent = String(state.turnNumber);
    this.el.jackpotAmount.textContent = state.settings.jackpotEnabled ? `€${state.jackpotPot}M` : 'OFF';
    this.el.activeTurnPill.textContent = `Turn ${state.turnNumber}`;

    if (this.el.newsTickerTrack.dataset.lastHeadline !== state.latestTicker) {
      this.el.newsTickerTrack.dataset.lastHeadline = state.latestTicker;
      const headlines = state.gameLog.slice(0, 5).map((g) => g.text).join('  ★  ') || state.latestTicker;
      this.el.newsTickerTrack.textContent = `BREAKING: ${headlines}`;
    }

    const phaseMap = {
      awaiting_roll: 'Ready to Roll',
      rolling: 'Rolling Dice...',
      moving: 'Moving Squad...',
      awaiting_buy_decision: 'Transfer Decision',
      in_auction: 'Live Auction',
      in_penalty: 'Penalty Shootout',
      awaiting_end_turn: 'Management Phase',
      finished: 'Full Time!',
    };
    this.el.phaseBadge.textContent = phaseMap[state.phase] || state.phase;

    // Players Sidebar
    this.el.playersPanel.innerHTML = state.players
      .map((p) => {
        const ownedCount = engine.getOwnedPositions(p.id).length;
        const netWorth = engine.calculateNetWorth(p);
        const isCurrent = currentPlayer && currentPlayer.id === p.id && !p.bankrupt;
        const roleLabel = p.type === 'bot' ? `BOT • ${p.difficulty}` : 'HUMAN';
        const roleClass = p.type === 'bot' && p.difficulty === 'Agak Jago' ? 'bot-smart' : '';

        return `
          <div class="player-card ${isCurrent ? 'active-turn' : ''} ${p.bankrupt ? 'bankrupt' : ''}">
            <div class="player-card-top">
              <div class="player-ident">
                <span class="player-mini-token" style="background:${p.color}; color:#fff;">
                  ${renderTokenSvg(p.token, 14)}
                </span>
                <span class="player-name">${escapeHtml(p.name)}</span>
              </div>
              <span class="player-role-tag ${roleClass}">${escapeHtml(roleLabel)}</span>
            </div>
            <div class="player-stats-row">
              <span class="player-cash">€${p.cash}M</span>
              <span>Net: €${netWorth}M</span>
              <span>Clubs: ${ownedCount}</span>
            </div>
            <div class="player-meta-chips">
              <span class="meta-chip">Tile #${p.position}</span>
              ${p.jailed ? `<span class="meta-chip meta-chip--jail">RED CARD (${p.jailTurns}/3)</span>` : ''}
              ${p.appealCards > 0 ? `<span class="meta-chip meta-chip--appeal">Appeal x${p.appealCards}</span>` : ''}
              ${p.bankrupt ? '<span class="meta-chip meta-chip--jail">BANKRUPT</span>' : ''}
            </div>
          </div>
        `;
      })
      .join('');

    // Touchline Controls
    const isHumanTurn = Boolean(currentPlayer && currentPlayer.type === 'human' && state.status === 'active');
    this.el.btnRollDice.disabled = !(isHumanTurn && state.phase === 'awaiting_roll');
    this.el.btnEndTurn.disabled = !(isHumanTurn && state.phase === 'awaiting_end_turn');
    this.el.btnManageClubs.disabled = !isHumanTurn || ['rolling', 'moving', 'in_auction', 'in_penalty'].includes(state.phase);
    this.el.btnProposeTrade.disabled = !isHumanTurn || ['rolling', 'moving', 'in_auction', 'in_penalty'].includes(state.phase);

    const showJailRow = Boolean(isHumanTurn && currentPlayer?.jailed && state.phase === 'awaiting_roll');
    this.el.jailActionsRow.classList.toggle('hidden', !showJailRow);
    this.el.btnPayBail.disabled = !(showJailRow && currentPlayer.cash >= 50);
    this.el.btnUseAppeal.classList.toggle('hidden', !(showJailRow && currentPlayer.appealCards > 0));

    // Sync Board Tiles (Ownership, Upgrades, Mortgages, Tokens)
    for (const tile of engine.tiles) {
      const tileEl = this.tileElements.get(tile.position);
      if (!tileEl) continue;

      const asset = state.boardState[tile.position];
      tileEl.classList.toggle('tile-selected', state.selectedTilePos === tile.position);
      tileEl.classList.toggle('tile-mortgaged', Boolean(asset?.mortgaged));

      // Ownership color dot
      const oldDot = tileEl.querySelector('.tile-owner-bar');
      if (oldDot) oldDot.remove();
      if (asset && asset.ownerId !== null && state.players[asset.ownerId]) {
        const dot = document.createElement('span');
        dot.className = 'tile-owner-bar';
        dot.style.background = state.players[asset.ownerId].color;
        tileEl.appendChild(dot);
      }

      // Upgrade pips inside band
      const band = tileEl.querySelector('.tile-band');
      if (band && asset) {
        const upg = asset.upgrades || 0;
        if (upg === 5) {
          band.innerHTML = '<span class="upgrade-pip upgrade-pip--mega" title="Mega Stadium"></span>';
        } else {
          band.innerHTML = Array.from({ length: upg })
            .map(() => '<span class="upgrade-pip"></span>')
            .join('');
        }
      }

      // Tokens on this tile
      const tray = tileEl.querySelector('.tile-tokens-tray');
      const herePlayers = state.players.filter((p) => !p.bankrupt && p.position === tile.position);
      tray.innerHTML = herePlayers
        .map(
          (p) => `
          <span class="board-token" style="background:${p.color}; color:#fff;" title="${escapeHtml(p.name)}">
            ${renderTokenSvg(p.token, 13)}
          </span>
        `
        )
        .join('');
    }

    // Center Action Banner
    this._renderCenterPrompt(engine, handlers);

    // Tile Inspector (Right sidebar)
    const inspectedPos = state.selectedTilePos ?? currentPlayer?.position ?? 0;
    const inspectedTile = engine.tiles[inspectedPos];
    this.el.tileInspector.innerHTML = this.renderCertificateHtml(engine, inspectedTile, true);
    this._bindCertificateButtons(this.el.tileInspector, engine, inspectedTile, handlers);

    // Match Commentary Feed
    this.el.matchLogFeed.innerHTML = state.gameLog
      .map(
        (entry) => `
        <div class="log-entry log-entry--${escapeHtml(entry.type)}">
          <time>${escapeHtml(entry.time)}</time>
          <div>${escapeHtml(entry.text)}</div>
        </div>
      `
      )
      .join('');
  }

  _renderCenterPrompt(engine, handlers) {
    const state = engine.state;
    const player = engine.getCurrentPlayer();
    const btns = this.el.centerDecisionButtons;

    if (state.status === 'finished') {
      this.el.centerPromptText.textContent = `FULL TIME! ${state.winnerName} is crowned Football Tycoon Champion!`;
      btns.classList.add('hidden');
      btns.innerHTML = '';
      return;
    }

    if (state.phase === 'awaiting_buy_decision' && player?.type === 'human') {
      const tile = engine.tiles[player.position];
      const canAfford = player.cash >= tile.purchase_price;
      this.el.centerPromptText.textContent = `${player.name} landed on unowned ${tile.name} (€${tile.purchase_price}M). Acquire this club or send it to auction?`;
      btns.classList.remove('hidden');
      btns.innerHTML = `
        <button id="btnCenterBuy" type="button" class="btn btn-primary btn-sm" ${!canAfford ? 'disabled' : ''}>
          Buy for €${tile.purchase_price}M
        </button>
        <button id="btnCenterAuction" type="button" class="btn btn-warning btn-sm">
          Decline &amp; Auction
        </button>
      `;
      btns.querySelector('#btnCenterBuy')?.addEventListener('click', handlers.onBuyTile);
      btns.querySelector('#btnCenterAuction')?.addEventListener('click', handlers.onAuctionTile);
      return;
    }

    btns.classList.add('hidden');
    btns.innerHTML = '';

    if (player?.type === 'bot') {
      this.el.centerPromptText.textContent = `${player.name} (${player.difficulty} AI) is analyzing the transfer market...`;
    } else if (state.phase === 'awaiting_roll') {
      this.el.centerPromptText.textContent = player?.jailed
        ? `${player.name} is suspended in the Red Card Box! Pay €50M fine, use Appeal, or roll doubles.`
        : `${player?.name}'s turn — Roll Match Dice to advance!`;
    } else if (state.phase === 'awaiting_end_turn') {
      this.el.centerPromptText.textContent = `${player?.name}: Upgrade clubs, propose trades, or click End Turn.`;
    } else {
      this.el.centerPromptText.textContent = 'Click any board tile to inspect its official Club Ownership Certificate.';
    }
  }

  renderCertificateHtml(engine, tile, compact = false) {
    if (!tile) return '<p class="muted-empty">Select a board tile.</p>';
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

    if (!['club', 'transport', 'stadium_utility'].includes(tile.tile_type)) {
      return `
        <div class="certificate-card">
          <div class="certificate-banner" style="background:${tile.badge_color};">
            <div>
              <div class="certificate-league">${escapeHtml(tile.league_label || tile.tile_type)}</div>
              <h3>${escapeHtml(tile.name)}</h3>
            </div>
            <span style="font-size:1.5rem;">${getTileIcon(tile)}</span>
          </div>
          <div class="certificate-body">
            <p class="certificate-flavor">${escapeHtml(tile.flavor_text)}</p>
          </div>
        </div>
      `;
    }

    let rentRows = '';
    if (tile.tile_type === 'club') {
      const currentTier = asset?.upgrades || 0;
      rentRows = tile.rent_tiers
        .map((rent, idx) => {
          const active = owner && !asset.mortgaged && currentTier === idx ? 'rent-row-active' : '';
          return `
            <span class="${active}">${escapeHtml(UPGRADE_TIER_LABELS[idx])}</span>
            <span class="rent-val ${active}">€${rent}M</span>
          `;
        })
        .join('');
    } else if (tile.tile_type === 'transport') {
      rentRows = [1, 2, 3, 4]
        .map(
          (count, idx) => `
          <span>If ${count} Transit Hub${count > 1 ? 's' : ''} owned</span>
          <span class="rent-val">€${tile.rent_tiers[idx]}M</span>
        `
        )
        .join('');
    } else {
      rentRows = `
        <span>1 Commercial Asset Owned</span><span class="rent-val">4x Dice Roll</span>
        <span>Both Commercial Assets Owned</span><span class="rent-val">10x Dice Roll</span>
      `;
    }

    let actionsHtml = '';
    if (isOwnerTurn) {
      const upgCheck = engine.canUpgradeTile(current.id, tile.position);
      const downCheck = engine.canDowngradeTile(current.id, tile.position);
      const mortCheck = engine.canMortgageTile(current.id, tile.position);
      const unmortCheck = engine.canUnmortgageTile(current.id, tile.position);

      actionsHtml = `
        <div class="certificate-actions">
          ${tile.tile_type === 'club' ? `
            <button type="button" class="btn btn-primary btn-sm cert-btn-upgrade" ${!upgCheck.ok ? 'disabled' : ''} title="${escapeHtml(upgCheck.reason || '')}">
              + Upgrade (€${tile.upgrade_cost}M)
            </button>
            <button type="button" class="btn btn-ghost btn-sm cert-btn-downgrade" ${!downCheck.ok ? 'disabled' : ''}>
              Sell Upgrade
            </button>
          ` : ''}
          ${asset.mortgaged ? `
            <button type="button" class="btn btn-accent btn-sm cert-btn-unmortgage" ${!unmortCheck.ok ? 'disabled' : ''}>
              Unmortgage (€${Math.ceil(tile.mortgage_value * 1.1)}M)
            </button>
          ` : `
            <button type="button" class="btn btn-warning btn-sm cert-btn-mortgage" ${!mortCheck.ok ? 'disabled' : ''} title="${escapeHtml(mortCheck.reason || '')}">
              Mortgage (+€${tile.mortgage_value}M)
            </button>
          `}
        </div>
      `;
    }

    return `
      <div class="certificate-card">
        <div class="certificate-banner" style="background:${tile.badge_color};">
          <div>
            <div class="certificate-league">${escapeHtml(tile.league_label)} &bull; ${escapeHtml(tile.country_code || '')}</div>
            <h3>${escapeHtml(tile.name)}</h3>
          </div>
          ${owner
            ? `<span class="status-pill" style="border-color:${owner.color}; color:#fff;">Owned: ${escapeHtml(owner.name)}</span>`
            : '<span class="status-pill">Unowned</span>'
          }
        </div>
        <div class="certificate-body">
          ${!compact ? `<p class="certificate-flavor">${escapeHtml(tile.flavor_text)}</p>` : ''}
          <div class="certificate-meta-grid">
            <div class="cert-stat"><span>Price</span><strong>€${tile.purchase_price}M</strong></div>
            <div class="cert-stat"><span>Mortgage</span><strong>€${tile.mortgage_value}M</strong></div>
            <div class="cert-stat"><span>Upgrade</span><strong>${tile.upgrade_cost > 0 ? `€${tile.upgrade_cost}M` : 'N/A'}</strong></div>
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
  }

  openPortfolioModal(engine, handlers) {
    const player = engine.getCurrentPlayer();
    if (!player) return;
    const owned = engine.getOwnedPositions(player.id);

    const itemsHtml = owned.length === 0
      ? '<p class="muted-empty">You do not own any clubs or stadium assets yet.</p>'
      : owned
          .map((pos) => {
            const tile = engine.tiles[pos];
            const asset = engine.state.boardState[pos];
            const tierLabel = tile.tile_type === 'club' ? UPGRADE_TIER_LABELS[asset.upgrades || 0] : tile.league_label;
            return `
              <div class="portfolio-item">
                <div class="portfolio-bar" style="background:${tile.badge_color};"></div>
                <strong>${escapeHtml(tile.name)}</strong>
                <span class="muted-hint">${escapeHtml(tierLabel)}${asset.mortgaged ? ' • MORTGAGED' : ''}</span>
                <button type="button" class="btn btn-outline btn-sm btn-inspect-cert" data-pos="${pos}">
                  Manage Deed
                </button>
              </div>
            `;
          })
          .join('');

    this.el.certificateModalBody.innerHTML = `
      <div class="modal-header-bar">
        <h2>${escapeHtml(player.name)}'s Club Portfolio</h2>
        <span class="status-pill">Liquid Cash: €${player.cash}M</span>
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
            <h2>Club Ownership Certificate</h2>
            <button type="button" class="btn btn-ghost btn-sm" id="btnBackPortfolio">&larr; Portfolio</button>
          </div>
          ${this.renderCertificateHtml(engine, tile, false)}
        `;
        this.el.certificateModalBody.querySelector('#btnBackPortfolio')?.addEventListener('click', () => {
          this.openPortfolioModal(engine, handlers);
        });
        this._bindCertificateButtons(this.el.certificateModalBody, engine, tile, {
          onUpgradeTile: (p) => { handlers.onUpgradeTile(p); this.openPortfolioModal(engine, handlers); },
          onDowngradeTile: (p) => { handlers.onDowngradeTile(p); this.openPortfolioModal(engine, handlers); },
          onMortgageTile: (p) => { handlers.onMortgageTile(p); this.openPortfolioModal(engine, handlers); },
          onUnmortgageTile: (p) => { handlers.onUnmortgageTile(p); this.openPortfolioModal(engine, handlers); },
        });
      });
    });

    this.el.certificateModal.classList.remove('hidden');
  }

  renderAuctionModal(engine, auction, handlers) {
    const tile = engine.tiles[auction.tilePos];
    const activeParticipant = auction.participants[auction.turnIdx];
    const currentBidder = engine.state.players[activeParticipant.playerId];
    const highBidder = auction.highestBidderId !== null ? engine.state.players[auction.highestBidderId] : null;
    const isHuman = currentBidder.type === 'human';
    const minNext = auction.highestBidderId === null ? auction.currentBid : auction.currentBid + 10;

    this.el.auctionModalBody.innerHTML = `
      <div class="auction-stage">
        <div class="certificate-banner" style="background:${tile.badge_color}; border-radius:12px;">
          <div>
            <div class="certificate-league">LIVE TRANSFER AUCTION</div>
            <h3>${escapeHtml(tile.name)}</h3>
          </div>
          <span class="status-pill">List €${tile.purchase_price}M</span>
        </div>

        <div class="auction-bid-box">
          <div class="field-label">${highBidder ? `Highest Bid by ${escapeHtml(highBidder.name)}` : 'Opening Bid'}</div>
          <div class="auction-price">€${auction.currentBid}M</div>
          <div class="muted-hint">Turn to act: <strong>${escapeHtml(currentBidder.name)}</strong> (€${currentBidder.cash}M)</div>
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
              Bid €${minNext}M
            </button>
            <button type="button" class="btn btn-primary btn-bid" data-amt="${minNext + 15}" ${currentBidder.cash < minNext + 15 ? 'disabled' : ''}>
              Bid €${minNext + 15}M
            </button>
            <button type="button" class="btn btn-primary btn-bid" data-amt="${minNext + 40}" ${currentBidder.cash < minNext + 40 ? 'disabled' : ''}>
              Bid €${minNext + 40}M
            </button>
            <button type="button" class="btn btn-danger" id="btnAuctionFold">Fold</button>
          </div>
        ` : `<p class="muted-hint">${escapeHtml(currentBidder.name)} (${currentBidder.difficulty} AI) is evaluating the bid...</p>`}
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

  openTradeModal(engine, onSubmitTrade) {
    const proposer = engine.getCurrentPlayer();
    const partners = engine.getActivePlayers().filter((p) => p.id !== proposer.id);
    if (partners.length === 0) return;

    let selectedPartnerId = partners[0].id;

    const renderBody = () => {
      const partner = engine.state.players[selectedPartnerId];
      const myAssets = engine.getOwnedPositions(proposer.id).filter((pos) => (engine.state.boardState[pos]?.upgrades || 0) === 0);
      const theirAssets = engine.getOwnedPositions(partner.id).filter((pos) => (engine.state.boardState[pos]?.upgrades || 0) === 0);

      this.el.tradeModalBody.innerHTML = `
        <div class="modal-header-bar">
          <h2>&#129309; Transfer Window Deal</h2>
          <select id="selectTradePartner" class="select-input" style="max-width:220px;">
            ${partners.map((p) => `<option value="${p.id}" ${p.id === partner.id ? 'selected' : ''}>${escapeHtml(p.name)} (€${p.cash}M)</option>`).join('')}
          </select>
        </div>

        <div class="trade-columns">
          <div class="trade-box">
            <strong>${escapeHtml(proposer.name)} Offers (€${proposer.cash}M max)</strong>
            <label class="field-group" style="margin-top:8px;">
              <span class="field-label">Cash (€M)</span>
              <input id="inputOfferCash" type="number" class="text-input" min="0" max="${proposer.cash}" value="0" />
            </label>
            <div class="trade-asset-list">
              ${myAssets.length === 0 ? '<span class="muted-empty">No tradeable clubs (sell upgrades first).</span>' : myAssets.map((pos) => `
                <label class="trade-asset-row">
                  <input type="checkbox" class="chk-offer-pos" value="${pos}" />
                  <span>${escapeHtml(engine.tiles[pos].name)} (€${engine.tiles[pos].purchase_price}M)</span>
                </label>
              `).join('')}
            </div>
          </div>

          <div class="trade-box">
            <strong>${escapeHtml(partner.name)} Sends (€${partner.cash}M max)</strong>
            <label class="field-group" style="margin-top:8px;">
              <span class="field-label">Cash (€M)</span>
              <input id="inputRequestCash" type="number" class="text-input" min="0" max="${partner.cash}" value="0" />
            </label>
            <div class="trade-asset-list">
              ${theirAssets.length === 0 ? '<span class="muted-empty">No tradeable clubs.</span>' : theirAssets.map((pos) => `
                <label class="trade-asset-row">
                  <input type="checkbox" class="chk-req-pos" value="${pos}" />
                  <span>${escapeHtml(engine.tiles[pos].name)} (€${engine.tiles[pos].purchase_price}M)</span>
                </label>
              `).join('')}
            </div>
          </div>
        </div>

        <div style="display:flex; justify-content:flex-end; gap:10px;">
          <button type="button" class="btn btn-primary" id="btnSubmitTrade">Propose Transfer Deal</button>
        </div>
      `;

      this.el.tradeModalBody.querySelector('#selectTradePartner')?.addEventListener('change', (e) => {
        selectedPartnerId = Number(e.target.value);
        renderBody();
      });

      this.el.tradeModalBody.querySelector('#btnSubmitTrade')?.addEventListener('click', () => {
        const offerPositions = Array.from(this.el.tradeModalBody.querySelectorAll('.chk-offer-pos:checked')).map((c) => Number(c.value));
        const requestPositions = Array.from(this.el.tradeModalBody.querySelectorAll('.chk-req-pos:checked')).map((c) => Number(c.value));
        const offerCash = Math.max(0, Number(this.el.tradeModalBody.querySelector('#inputOfferCash').value || 0));
        const requestCash = Math.max(0, Number(this.el.tradeModalBody.querySelector('#inputRequestCash').value || 0));

        const res = onSubmitTrade({
          fromPlayerId: proposer.id,
          toPlayerId: partner.id,
          offerPositions,
          offerCash,
          requestPositions,
          requestCash,
        });

        this.showToast(res.message, res.ok ? 'info' : 'warn');
        if (res.ok) {
          this.el.tradeModal.classList.add('hidden');
        }
      });
    };

    renderBody();
    this.el.tradeModal.classList.remove('hidden');
  }

  showEventCardModal({ card, player }) {
    return new Promise((resolve) => {
      const isCommunity = card.deck === 'community';
      this.el.eventCardModalBody.innerHTML = `
        <div class="event-card-sheet ${isCommunity ? 'event-card-sheet--community' : ''}">
          <span class="event-card-kicker">${isCommunity ? 'DRESSING ROOM & SPONSORS' : 'VAR & FIFA BULLETIN'}</span>
          <h2 style="margin:6px 0 8px; font-family:var(--font-display);">${escapeHtml(card.title)}</h2>
          <p style="color:#cbd5e1; margin:0 0 16px;">${escapeHtml(card.description)}</p>
          <button type="button" class="btn btn-primary btn-block" id="btnConfirmEventCard">
            Confirm Ruling (${escapeHtml(player.name)})
          </button>
        </div>
      `;
      this.el.eventCardModal.classList.remove('hidden');

      const close = () => {
        this.el.eventCardModal.classList.add('hidden');
        resolve();
      };

      this.el.eventCardModalBody.querySelector('#btnConfirmEventCard')?.addEventListener('click', close);
      if (player.type === 'bot') {
        setTimeout(close, 1300);
      }
    });
  }

  openPenaltyModal({ player, prizeAmount, contextTitle }) {
    return new Promise((resolve) => {
      const zones = [
        { id: 'top-left', label: 'Top Left', left: '16%', bottom: '86px' },
        { id: 'top-center', label: 'Top Center', left: '50%', bottom: '86px' },
        { id: 'top-right', label: 'Top Right', left: '84%', bottom: '86px' },
        { id: 'bottom-left', label: 'Low Left', left: '16%', bottom: '20px' },
        { id: 'bottom-right', label: 'Low Right', left: '84%', bottom: '20px' },
      ];

      this.el.penaltyModalBody.innerHTML = `
        <div class="modal-header-bar">
          <h2>&#9917; ${escapeHtml(contextTitle)}</h2>
          <span class="status-pill">Prize: €${prizeAmount}M</span>
        </div>
        <p style="margin:0; color:var(--text-secondary);">
          <strong>${escapeHtml(player.name)}</strong> steps up to the penalty spot! Pick a target corner to beat the keeper.
        </p>
        <div class="penalty-pitch">
          <div class="goal-frame">
            ${zones
              .map(
                (z) => `<button type="button" class="penalty-zone-btn" data-zone="${z.id}">${z.label}</button>`
              )
              .join('')}
          </div>
          <div id="penaltyKeeper" class="penalty-keeper">&#129508;</div>
        </div>
        <div id="penaltyOutcomeMsg" class="dice-result-badge" style="text-align:center;">Choose your shot placement</div>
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

          const outMsg = this.el.penaltyModalBody.querySelector('#penaltyOutcomeMsg');
          outMsg.textContent = scored
            ? `GOAL! Top-class finish past the keeper (+€${prizeAmount}M)!`
            : `SAVED! Keeper guessed ${keeperChoice.label}!`;

          setTimeout(() => {
            this.el.penaltyModal.classList.add('hidden');
            resolve({ scored, shotZone });
          }, 1250);
        });
      });
    });
  }

  showPassCurtain(player, onReady) {
    this.el.curtainTokenBadge.style.background = player.color;
    this.el.curtainTokenBadge.style.color = '#ffffff';
    this.el.curtainTokenBadge.innerHTML = renderTokenSvg(player.token, 34);
    this.el.curtainManagerName.textContent = `${player.name}'s Turn`;
    this.el.curtainSubtitle.textContent = `Hand the device to ${player.name} (€${player.cash}M) before pressing Ready.`;
    this.el.passDeviceCurtain.classList.remove('hidden');

    const btn = document.getElementById('btnCurtainReady');
    const handler = () => {
      btn.removeEventListener('click', handler);
      this.el.passDeviceCurtain.classList.add('hidden');
      onReady();
    };
    btn.addEventListener('click', handler);
  }

  renderLeaderboard(entries, source) {
    this.el.hofSourceBadge.textContent = source === 'mysql' ? 'MySQL Live Rankings' : 'Local Rankings';
    if (!entries || entries.length === 0) {
      this.el.leaderboardModalBody.innerHTML = '<p class="muted-empty">No champions recorded yet. Complete a match to claim #1!</p>';
    } else {
      this.el.leaderboardModalBody.innerHTML = `
        <table class="hof-table">
          <thead>
            <tr>
              <th>#</th>
              <th>Manager</th>
              <th>Difficulty</th>
              <th>Clubs</th>
              <th>Turns</th>
              <th>Total Wealth</th>
            </tr>
          </thead>
          <tbody>
            ${entries
              .map(
                (e, i) => `
                <tr>
                  <td>${i + 1}</td>
                  <td>
                    <span style="display:inline-flex; align-items:center; gap:6px;">
                      <span class="player-mini-token" style="width:20px; height:20px; background:${escapeHtml(e.team_color || '#10b981')}; color:#fff;">
                        ${renderTokenSvg(e.club_badge, 11)}
                      </span>
                      <strong>${escapeHtml(e.manager_name)}</strong>
                    </span>
                  </td>
                  <td>${escapeHtml(e.difficulty_mode)}</td>
                  <td>${e.clubs_owned}</td>
                  <td>${e.turns_played}</td>
                  <td class="hof-wealth">€${e.total_wealth}M</td>
                </tr>
              `
              )
              .join('')}
          </tbody>
        </table>
      `;
    }
    this.el.leaderboardModal.classList.remove('hidden');
  }

  showVictoryModal(summary, onNewMatch) {
    this.el.victoryModalBody.innerHTML = `
      <div style="text-align:center; display:flex; flex-direction:column; align-items:center; gap:12px;">
        <div class="curtain-token-badge" style="background:${summary.winner.color}; color:#fff;">
          ${renderTokenSvg(summary.winner.token, 36)}
        </div>
        <span class="curtain-kicker">CHAMPION OF EUROPE</span>
        <h2 style="margin:0; font-family:var(--font-display); font-size:2.1rem;">${escapeHtml(summary.winner.name)}</h2>
        <p style="margin:0; color:var(--text-secondary);">${escapeHtml(summary.winReason)} in ${summary.turnsPlayed} turns</p>
        <div class="certificate-meta-grid" style="width:100%;">
          <div class="cert-stat"><span>Net Worth</span><strong>€${summary.totalWealth}M</strong></div>
          <div class="cert-stat"><span>Clubs Owned</span><strong>${summary.clubsOwned}</strong></div>
          <div class="cert-stat"><span>Penalties Won</span><strong>${summary.winner.stats.penaltiesWon}</strong></div>
        </div>
        <button type="button" id="btnVictoryLobby" class="btn btn-primary btn-lg btn-block">Return to Locker Room</button>
      </div>
    `;
    this.el.victoryModal.classList.remove('hidden');
    this.el.victoryModalBody.querySelector('#btnVictoryLobby')?.addEventListener('click', () => {
      this.el.victoryModal.classList.add('hidden');
      onNewMatch();
    });
  }
}
