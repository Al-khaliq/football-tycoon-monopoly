/**
 * Football Tycoon Monopoly — Six Interactive Mini-Games & Gacha Engine
 * A. Mystery Scout Pack (Gacha Walkout)
 * B. Rulet Banding VAR (50:50 Tax & Suspension Gamble)
 * C. Taruhan Big Match (Every 5 Full Turns Matchweek Betting)
 * D. Adu Penalti Sudden Death (Rent >= €100M Challenge)
 * E. Free-Kick Timing Bar (POT PRA-MUSIM & Iconic Stadiums)
 * F. Blind Auction / Lelang Gelap (Sealed-Bid Transfer Auction)
 */

import {
  decideBotBigMatchBet,
  decideBotBlindAuctionBid,
  decideBotFreeKickMarker,
} from './botAI.js';
import {
  renderCartoonKeeperSvg,
  renderCartoonPackSvg,
  renderCartoonRefereeSvg,
} from './cartoonArt.js';
import { renderClubCrestSvg } from './clubCrests.js';
import { getLocalizedTile, t } from './i18n.js';
import { soundFX } from './soundFX.js';
import { escapeHtml } from './uiRenderer.js';

export const SCOUT_PACK_TIERS = {
  silver: {
    price: 100,
    odds: [
      { rarity: 'common', threshold: 0.45 },
      { rarity: 'rare', threshold: 0.75 },
      { rarity: 'epic', threshold: 0.93 },
      { rarity: 'legendary', threshold: 1.0 },
    ],
  },
  gold: {
    price: 250,
    odds: [
      { rarity: 'common', threshold: 0.2 },
      { rarity: 'rare', threshold: 0.55 },
      { rarity: 'epic', threshold: 0.85 },
      { rarity: 'legendary', threshold: 1.0 },
    ],
  },
};

export function rollScoutPackRarity(tier, rand = Math.random()) {
  const cfg = SCOUT_PACK_TIERS[tier] || SCOUT_PACK_TIERS.silver;
  for (const entry of cfg.odds) {
    if (rand < entry.threshold) return entry.rarity;
  }
  return 'common';
}

/**
 * Evaluate Free-Kick Timing Bar marker position (0..100).
 * Gold center: 40..60 (100% pot), Green inner: 24..76 (50% pot), Red outer: miss (-€50M).
 */
export function evaluateFreeKickZone(markerPos) {
  const dist = Math.abs(Number(markerPos) - 50);
  if (dist <= 10) return 'gold';
  if (dist <= 26) return 'green';
  return 'red';
}

export function simulateBigMatchFixture() {
  const r = Math.random();
  if (r < 0.46) {
    const hg = 2 + Math.floor(Math.random() * 2);
    const ag = Math.floor(Math.random() * hg);
    return { outcome: 'home', hg, ag };
  }
  if (r < 0.72) {
    const g = Math.floor(Math.random() * 3);
    return { outcome: 'draw', hg: g, ag: g };
  }
  const ag = 1 + Math.floor(Math.random() * 3);
  const hg = Math.floor(Math.random() * ag);
  return { outcome: 'away', hg, ag };
}

export function resolveBlindAuctionBids(bids, rollFn = () => Math.floor(Math.random() * 6) + 1) {
  const valid = bids.filter((b) => b.amount > 0);
  if (valid.length === 0) {
    return { winner: null, tied: false, rollOffs: [] };
  }
  const maxBid = Math.max(...valid.map((b) => b.amount));
  const top = valid.filter((b) => b.amount === maxBid);
  if (top.length === 1) {
    return { winner: top[0], tied: false, rollOffs: [] };
  }
  const rollOffs = top.map((b) => ({ ...b, roll: rollFn() }));
  rollOffs.sort((a, b) => b.roll - a.roll);
  return { winner: rollOffs[0], tied: true, rollOffs };
}

function getModalNodes() {
  const backdrop = document.getElementById('miniGameModal');
  const body = document.getElementById('miniGameModalBody');
  return { backdrop, body };
}

// ============================================================================
// A. GACHA MYSTERY SCOUT PACK (Inside Transfer Hub / Trade Modal)
// ============================================================================
export function renderMysteryScoutTab({ container, engine, player, onComplete }) {
  const ownedClubs = engine.getOwnedPositions(player.id)
    .map((pos) => engine.tiles[pos])
    .filter((tile) => tile.tile_type === 'club' && !engine.state.boardState[tile.position]?.marqueeSigned);

  if (player.scoutPackUsedThisTurn) {
    container.innerHTML = `
      <div class="walkout-stage">
        <h3>${escapeHtml(t('scout.title'))}</h3>
        <p class="muted-empty" style="margin-top:8px;">${escapeHtml(t('scout.usedThisTurn'))}</p>
      </div>
    `;
    return;
  }

  container.innerHTML = `
    <p style="margin:0 0 8px; color:var(--text-secondary); font-size:0.86rem;">
      ${escapeHtml(t('scout.subtitle'))}
    </p>
    <div class="pack-grid">
      <div class="pack-card pack-card--silver">
        <div class="pack-emblem">${renderCartoonPackSvg('silver', 58)}</div>
        <h3 style="margin:0; font-family:var(--font-display);">${escapeHtml(t('scout.silverTitle'))}</h3>
        <small style="color:#cbd5e1;">${escapeHtml(t('scout.silverDesc'))}</small>
        <button type="button" class="btn btn-outline btn-block btn-open-pack" data-tier="silver" ${player.cash < 100 ? 'disabled' : ''}>
          ${escapeHtml(t('scout.openBtn', { price: 100 }))}
        </button>
      </div>

      <div class="pack-card pack-card--gold">
        <div class="pack-emblem">${renderCartoonPackSvg('gold', 58)}</div>
        <h3 style="margin:0; font-family:var(--font-display); color:#fde047;">${escapeHtml(t('scout.goldTitle'))}</h3>
        <small style="color:#fef3c7;">${escapeHtml(t('scout.goldDesc'))}</small>
        <button type="button" class="btn btn-warning btn-block btn-open-pack" data-tier="gold" ${player.cash < 250 ? 'disabled' : ''}>
          ${escapeHtml(t('scout.openBtn', { price: 250 }))}
        </button>
      </div>
    </div>
  `;

  container.querySelectorAll('.btn-open-pack').forEach((btn) => {
    btn.addEventListener('click', () => {
      const tier = btn.dataset.tier;
      const result = engine.purchaseScoutPack(player.id, tier);
      if (!result.ok) return;

      soundFX.playCardDraw();
      container.innerHTML = `
        <div class="walkout-stage walkout--${result.rarity}">
          <div class="walkout-flare"></div>
          <div style="position:relative; z-index:2;">
            <span class="status-pill">${escapeHtml(t(`scout.rarity.${result.rarity}`))}</span>
            <h2 style="margin:12px 0 8px; font-family:var(--font-display); font-size:1.7rem;">
              ${result.rarity === 'legendary' ? '🌟' : result.rarity === 'epic' ? '⭐' : result.rarity === 'rare' ? '🎟️' : '🎫'}
              ${escapeHtml(t(`scout.rarity.${result.rarity}`))}
            </h2>
            <p style="color:#e2e8f0; margin:0 0 14px;">
              ${escapeHtml(
                result.rarity === 'epic' && ownedClubs.length === 0
                  ? t('scout.reward.epicStored')
                  : t(`scout.reward.${result.rarity}`)
              )}
            </p>
            ${result.rarity === 'epic' && ownedClubs.length > 0 ? `
              <div style="text-align:left;">
                <span class="field-label">${escapeHtml(t('scout.pickClubPrompt'))}</span>
                <div class="marquee-club-picker">
                  ${ownedClubs.map((club) => `
                    <button type="button" class="btn btn-outline btn-sm btn-pick-marquee" data-pos="${club.position}">
                      ${renderClubCrestSvg(club.position, 20)}
                      <span>${escapeHtml(getLocalizedTile(club).short_name)}</span>
                    </button>
                  `).join('')}
                </div>
              </div>
            ` : `
              <button type="button" class="btn btn-primary" id="btnScoutDone">${escapeHtml(t('scout.claimBtn'))}</button>
            `}
          </div>
        </div>
      `;

      soundFX.playPackWalkout(result.rarity);

      container.querySelectorAll('.btn-pick-marquee').forEach((clubBtn) => {
        clubBtn.addEventListener('click', () => {
          engine.applyMarqueeSigning(player.id, Number(clubBtn.dataset.pos));
          onComplete();
        });
      });

      container.querySelector('#btnScoutDone')?.addEventListener('click', onComplete);
    });
  });
}

// ============================================================================
// B. RULET BANDING VAR (50:50 Tax & Suspension Gamble)
// ============================================================================
export function openVarRouletteModal({ player, mode, amount, title }) {
  return new Promise((resolve) => {
    const { backdrop, body } = getModalNodes();
    const isTax = mode === 'tax';

    body.innerHTML = `
      <div class="roulette-stage">
        <div class="cartoon-sprite-row">
          ${renderCartoonRefereeSvg(isTax ? 'var' : 'red_card', 58)}
          <h2 style="margin:0; font-family:var(--font-display); font-size:1.6rem;">${escapeHtml(t('varGamble.title'))}</h2>
        </div>
        <p style="margin:0; color:var(--text-secondary); font-size:0.9rem;">
          ${escapeHtml(isTax ? t('varGamble.taxDesc', { title, amt: amount }) : t('varGamble.jailDesc', { title }))}
        </p>

        <div class="roulette-wheel-wrap">
          <div class="roulette-pointer"></div>
          <div id="varRouletteWheel" class="roulette-wheel"></div>
          <div class="roulette-hub">VAR</div>
        </div>

        <div id="varRouletteResult" class="dice-result-badge hidden"></div>

        <div id="varRouletteActions" class="center-decision-buttons">
          <button type="button" class="btn btn-outline" id="btnVarSafe">
            ${escapeHtml(isTax ? t('varGamble.safeTaxBtn', { amt: amount }) : t('varGamble.safeJailBtn'))}
          </button>
          <button type="button" class="btn btn-warning" id="btnVarSpin">
            ${escapeHtml(t('varGamble.spinBtn'))}
          </button>
        </div>
      </div>
    `;

    backdrop.classList.remove('hidden');

    body.querySelector('#btnVarSafe').addEventListener('click', () => {
      backdrop.classList.add('hidden');
      resolve({ gambled: false, won: false });
    });

    body.querySelector('#btnVarSpin').addEventListener('click', () => {
      body.querySelector('#btnVarSafe').disabled = true;
      body.querySelector('#btnVarSpin').disabled = true;

      const won = Math.random() < 0.5;
      // 8 segments of 45deg: 0..45 green, 45..90 red, etc. Pointer is at top (0deg).
      // Rotating clockwise by `deg` puts `360 - (deg % 360)` under the top pointer.
      const segmentCenter = won ? 22.5 : 67.5;
      const targetAngle = 360 * 4 + (360 - segmentCenter) + (Math.random() * 18 - 9);

      const wheel = body.querySelector('#varRouletteWheel');
      soundFX.playRouletteSpin();
      requestAnimationFrame(() => {
        wheel.style.transform = `rotate(${targetAngle}deg)`;
      });

      setTimeout(() => {
        const resEl = body.querySelector('#varRouletteResult');
        resEl.classList.remove('hidden');
        resEl.textContent = won
          ? `${t('varGamble.accepted')} — ${isTax ? t('varGamble.winTax') : t('varGamble.winJail')}`
          : `${t('varGamble.rejected')} — ${isTax ? t('varGamble.loseTax', { amt: amount * 2 }) : t('varGamble.loseJail')}`;

        if (won) soundFX.playCrowdCheer();
        else soundFX.playRefereeWhistle();

        setTimeout(() => {
          backdrop.classList.add('hidden');
          resolve({ gambled: true, won });
        }, 1450);
      }, 2450);
    });
  });
}

// ============================================================================
// C. TARUHAN BIG MATCH (Every 5 Full Turns — All Active Players)
// ============================================================================
export function openBigMatchBettingModal({ engine, weekNumber, homeClub, awayClub, passCurtainEnabled }) {
  return new Promise((resolve) => {
    const { backdrop, body } = getModalNodes();
    const activePlayers = engine.getActivePlayers();
    const homeName = getLocalizedTile(homeClub).name;
    const awayName = getLocalizedTile(awayClub).name;

    const bets = new Map();
    const humanQueue = activePlayers.filter((p) => p.type === 'human');
    for (const p of activePlayers) {
      if (p.type === 'bot') {
        bets.set(p.id, decideBotBigMatchBet(p));
      }
    }

    let humanIdx = 0;

    const runSimulation = () => {
      const result = simulateBigMatchFixture();
      let minute = 0;
      let curHome = 0;
      let curAway = 0;

      body.innerHTML = `
        <h2 style="margin:0 0 10px; font-family:var(--font-display); text-align:center;">
          ${escapeHtml(t('bigMatch.title', { week: weekNumber }))}
        </h2>
        <div class="big-match-banner">
          <div class="big-match-team">
            ${renderClubCrestSvg(homeClub.position, 42)}
            <strong>${escapeHtml(homeName)}</strong>
          </div>
          <div>
            <div id="bmScore" class="big-match-score">0 - 0</div>
            <div id="bmMinute" class="dice-result-badge">0' ${escapeHtml(t('bigMatch.simulating'))}</div>
          </div>
          <div class="big-match-team">
            ${renderClubCrestSvg(awayClub.position, 42)}
            <strong>${escapeHtml(awayName)}</strong>
          </div>
        </div>
        <div id="bmFeed" class="match-sim-feed"></div>
        <div id="bmFooter" style="margin-top:12px;"></div>
      `;

      const scoreEl = body.querySelector('#bmScore');
      const minEl = body.querySelector('#bmMinute');
      const feedEl = body.querySelector('#bmFeed');
      const footerEl = body.querySelector('#bmFooter');

      const steps = [
        { min: 18, tick: 1 },
        { min: 45, tick: 2 },
        { min: 64, tick: 3 },
        { min: 82, tick: 4 },
        { min: 90, tick: 5 },
      ];

      steps.forEach(({ min, tick }) => {
        setTimeout(() => {
          minute = min;
          if (tick === 1 && result.hg > 0) {
            curHome += 1;
            soundFX.playCrowdCheer();
            feedEl.innerHTML += `<div>${min}' ⚽ <strong>GOL!</strong> ${escapeHtml(homeName)} (${curHome}-${curAway})</div>`;
          } else if (tick === 2) {
            feedEl.innerHTML += `<div>45' ⏱️ Half Time: ${curHome}-${curAway}</div>`;
          } else if (tick === 3 && result.ag > 0) {
            curAway += 1;
            soundFX.playVarBeep();
            feedEl.innerHTML += `<div>${min}' ⚽ <strong>PENALTI!</strong> ${escapeHtml(awayName)} (${curHome}-${curAway})</div>`;
          } else if (tick === 4 && (curHome < result.hg || curAway < result.ag)) {
            curHome = result.hg;
            curAway = result.ag;
            soundFX.playCrowdCheer();
            feedEl.innerHTML += `<div>${min}' 🔥 Late goal drama! (${curHome}-${curAway})</div>`;
          } else if (tick === 5) {
            curHome = result.hg;
            curAway = result.ag;
            soundFX.playRefereeWhistle();
            minEl.textContent = `90' ${t('bigMatch.fullTime')}`;

            const payouts = [];
            const multMap = { home: 1.8, draw: 3.2, away: 2.5 };
            for (const p of activePlayers) {
              const b = bets.get(p.id);
              if (!b || !b.stake || !b.outcome) continue;
              if (b.outcome === result.outcome) {
                const winAmt = Math.round(b.stake * multMap[b.outcome]);
                payouts.push({ playerId: p.id, stake: b.stake, payout: winAmt, won: true });
                feedEl.innerHTML += `<div style="color:#6ee7b7;">✔ ${escapeHtml(t('bigMatch.wonLine', { name: p.name, amt: winAmt }))}</div>`;
              } else {
                payouts.push({ playerId: p.id, stake: b.stake, payout: 0, won: false });
                feedEl.innerHTML += `<div style="color:#fca5a5;">✖ ${escapeHtml(t('bigMatch.lostLine', { name: p.name, amt: b.stake }))}</div>`;
              }
            }

            footerEl.innerHTML = `<button type="button" id="btnBmDone" class="btn btn-primary btn-block">${escapeHtml(t('bigMatch.continueBtn'))}</button>`;
            footerEl.querySelector('#btnBmDone').addEventListener('click', () => {
              backdrop.classList.add('hidden');
              resolve({ result, payouts });
            });
          }

          scoreEl.textContent = `${curHome} - ${curAway}`;
          if (minute < 90) minEl.textContent = `${minute}' LIVE`;
        }, tick * 950);
      });
    };

    const promptNextHuman = () => {
      if (humanIdx >= humanQueue.length) {
        runSimulation();
        return;
      }

      const player = humanQueue[humanIdx];
      const needPrivacy = humanQueue.length >= 2 && passCurtainEnabled;

      const showBetForm = () => {
        let selectedStake = player.cash >= 50 ? 50 : 0;
        let selectedOutcome = 'home';

        body.innerHTML = `
          <h2 style="margin:0 0 6px; font-family:var(--font-display); text-align:center;">
            ${escapeHtml(t('bigMatch.title', { week: weekNumber }))}
          </h2>
          <p style="margin:0 0 10px; color:var(--text-secondary); text-align:center; font-size:0.84rem;">
            ${escapeHtml(t('bigMatch.subtitle'))}
          </p>
          <div class="big-match-banner">
            <div class="big-match-team">${renderClubCrestSvg(homeClub.position, 36)}<strong>${escapeHtml(homeName)}</strong></div>
            <div class="big-match-score">VS</div>
            <div class="big-match-team">${renderClubCrestSvg(awayClub.position, 36)}<strong>${escapeHtml(awayName)}</strong></div>
          </div>

          <div style="text-align:center; margin-bottom:8px;">
            <strong style="color:${player.color};">${escapeHtml(player.name)}</strong> (€${player.cash}M)
          </div>

          <div class="field-label" style="text-align:center;">${escapeHtml(t('bigMatch.stakeLabel'))}</div>
          <div class="stake-pills" style="margin:6px 0 10px;">
            ${[50, 100, 200].map((amt) => `
              <button type="button" class="btn btn-sm ${selectedStake === amt ? 'btn-primary' : 'btn-outline'} btn-bm-stake" data-amt="${amt}" ${player.cash < amt ? 'disabled' : ''}>€${amt}M</button>
            `).join('')}
          </div>

          <div class="odds-grid">
            <button type="button" class="odds-btn selected" data-out="home">${escapeHtml(t('bigMatch.homeWin'))}</button>
            <button type="button" class="odds-btn" data-out="draw">${escapeHtml(t('bigMatch.draw'))}</button>
            <button type="button" class="odds-btn" data-out="away">${escapeHtml(t('bigMatch.awayWin'))}</button>
          </div>

          <div class="center-decision-buttons">
            <button type="button" class="btn btn-ghost" id="btnBmSkip">${escapeHtml(t('bigMatch.skip'))}</button>
            <button type="button" class="btn btn-primary" id="btnBmLock" ${selectedStake === 0 ? 'disabled' : ''}>${escapeHtml(t('bigMatch.lockBet'))}</button>
          </div>
        `;

        body.querySelectorAll('.btn-bm-stake').forEach((b) => {
          b.addEventListener('click', () => {
            selectedStake = Number(b.dataset.amt);
            body.querySelectorAll('.btn-bm-stake').forEach((x) => {
              x.classList.toggle('btn-primary', Number(x.dataset.amt) === selectedStake);
              x.classList.toggle('btn-outline', Number(x.dataset.amt) !== selectedStake);
            });
            body.querySelector('#btnBmLock').disabled = false;
          });
        });

        body.querySelectorAll('.odds-btn').forEach((b) => {
          b.addEventListener('click', () => {
            selectedOutcome = b.dataset.out;
            body.querySelectorAll('.odds-btn').forEach((x) => x.classList.toggle('selected', x.dataset.out === selectedOutcome));
          });
        });

        body.querySelector('#btnBmSkip').addEventListener('click', () => {
          bets.set(player.id, { stake: 0, outcome: null });
          humanIdx += 1;
          promptNextHuman();
        });

        body.querySelector('#btnBmLock').addEventListener('click', () => {
          bets.set(player.id, { stake: selectedStake, outcome: selectedOutcome });
          humanIdx += 1;
          promptNextHuman();
        });
      };

      if (needPrivacy) {
        body.innerHTML = `
          <div style="text-align:center; padding:18px 8px;">
            <span class="curtain-kicker">${escapeHtml(t('bigMatch.title', { week: weekNumber }))}</span>
            <h3 style="margin:10px 0 8px;">${escapeHtml(t('bigMatch.handoff', { name: player.name, cash: player.cash }))}</h3>
            <button type="button" class="btn btn-primary btn-lg" id="btnBmHandoffReady">${escapeHtml(t('bigMatch.readyBet'))}</button>
          </div>
        `;
        body.querySelector('#btnBmHandoffReady').addEventListener('click', showBetForm);
      } else {
        showBetForm();
      }
    };

    backdrop.classList.remove('hidden');
    promptNextHuman();
  });
}

// ============================================================================
// D. ADU PENALTI SUDDEN DEATH (Rent >= €100M)
// ============================================================================
export function openSuddenDeathPenaltyModal({
  shooter,
  owner,
  tile,
  rent,
  isRevenge = false,
  revengeBonus = 0,
  passCurtainEnabled,
}) {
  return new Promise((resolve) => {
    const { backdrop, body } = getModalNodes();
    const penaltyAmt = Math.round(rent * 1.5);
    const tileName = getLocalizedTile(tile).name;
    const modalHeading = isRevenge ? t('sdPenalty.revengeTitle') : t('sdPenalty.title');
    const dirs = [
      { id: 'left', label: t('sdPenalty.dir.left'), pos: '18%' },
      { id: 'center', label: t('sdPenalty.dir.center'), pos: '50%' },
      { id: 'right', label: t('sdPenalty.dir.right'), pos: '82%' },
    ];

    const showOutcome = (shotDir, keeperDir) => {
      const scored = shotDir !== keeperDir;
      const keeperLeft = dirs.find((d) => d.id === keeperDir)?.pos || '50%';
      const ballLeft = dirs.find((d) => d.id === shotDir)?.pos || '50%';

      body.innerHTML = `
        <h2 style="margin:0 0 8px; font-family:var(--font-display); text-align:center;">${escapeHtml(modalHeading)}</h2>
        <div class="penalty-pitch">
          <div class="sd-goal-lanes">
            <div style="grid-column:1 / -1; position:relative; display:flex; align-items:center; justify-content:center;">
              <span style="position:absolute; left:${ballLeft}; top:18px; transform:translateX(-50%); font-size:1.9rem;">⚽</span>
            </div>
          </div>
          <div class="penalty-keeper" style="left:${keeperLeft}; bottom:18px;">${renderCartoonKeeperSvg(52)}</div>
        </div>
        <div class="dice-result-badge" style="text-align:center;">
          ${escapeHtml(
            scored
              ? (isRevenge ? t('sdPenalty.revengeGoalResult', { bonus: revengeBonus }) : t('sdPenalty.goalResult'))
              : t('sdPenalty.savedResult', { amt: penaltyAmt, owner: owner.name })
          )}
        </div>
      `;

      soundFX.playPenaltyOutcome(scored);
      setTimeout(() => {
        backdrop.classList.add('hidden');
        resolve({ challenged: true, scored, amountOwed: scored ? 0 : penaltyAmt });
      }, 1600);
    };

    const pickKeeper = (shotDir) => {
      if (owner.type === 'bot') {
        const keeperDir = dirs[Math.floor(Math.random() * dirs.length)].id;
        showOutcome(shotDir, keeperDir);
        return;
      }

      const renderKeeperPicker = () => {
        body.innerHTML = `
          <h2 style="margin:0 0 8px; font-family:var(--font-display); text-align:center;">${escapeHtml(t('sdPenalty.title'))}</h2>
          <p style="margin:0 0 10px; color:var(--text-secondary); text-align:center;">
            ${escapeHtml(t('sdPenalty.pickKeeper', { name: owner.name }))}
          </p>
          <div class="penalty-pitch">
            <div class="sd-goal-lanes">
              ${dirs.map((d) => `<button type="button" class="sd-lane-btn" data-dir="${d.id}">${escapeHtml(d.label)}</button>`).join('')}
            </div>
          </div>
        `;
        body.querySelectorAll('.sd-lane-btn').forEach((b) => {
          b.addEventListener('click', () => showOutcome(shotDir, b.dataset.dir));
        });
      };

      if (passCurtainEnabled) {
        body.innerHTML = `
          <div style="text-align:center; padding:18px 8px;">
            <span class="curtain-kicker">${escapeHtml(t('sdPenalty.title'))}</span>
            <h3 style="margin:10px 0 12px;">${escapeHtml(t('sdPenalty.handoffKeeper', { name: owner.name }))}</h3>
            <button type="button" class="btn btn-primary btn-lg" id="btnSdKeeperReady">${escapeHtml(t('sdPenalty.readyKeeper'))}</button>
          </div>
        `;
        body.querySelector('#btnSdKeeperReady').addEventListener('click', renderKeeperPicker);
      } else {
        renderKeeperPicker();
      }
    };

    const pickShooter = () => {
      body.innerHTML = `
        <h2 style="margin:0 0 8px; font-family:var(--font-display); text-align:center;">${escapeHtml(t('sdPenalty.title'))}</h2>
        <p style="margin:0 0 10px; color:var(--text-secondary); text-align:center;">
          ${escapeHtml(t('sdPenalty.pickShooter', { name: shooter.name }))}
        </p>
        <div class="penalty-pitch">
          <div class="sd-goal-lanes">
            ${dirs.map((d) => `<button type="button" class="sd-lane-btn" data-dir="${d.id}">${escapeHtml(d.label)}</button>`).join('')}
          </div>
        </div>
      `;
      body.querySelectorAll('.sd-lane-btn').forEach((b) => {
        b.addEventListener('click', () => pickKeeper(b.dataset.dir));
      });
    };

    body.innerHTML = `
      <h2 style="margin:0 0 8px; font-family:var(--font-display); text-align:center;">${escapeHtml(modalHeading)}</h2>
      <p style="margin:0 0 16px; color:var(--text-secondary); text-align:center;">
        ${escapeHtml(
          isRevenge
            ? t('sdPenalty.revengePrompt', { tile: tileName, owner: owner.name, rent, bonus: revengeBonus })
            : t('sdPenalty.prompt', { tile: tileName, owner: owner.name, rent })
        )}
      </p>
      <div class="center-decision-buttons">
        <button type="button" class="btn btn-outline" id="btnSdPayNormal">${escapeHtml(t('sdPenalty.payNormal', { rent }))}</button>
        <button type="button" class="btn ${isRevenge ? 'btn-danger' : 'btn-warning'}" id="btnSdChallenge">${escapeHtml(
          isRevenge
            ? t('sdPenalty.revengeBtn', { bonus: revengeBonus, pen: penaltyAmt })
            : t('sdPenalty.challengeBtn', { pen: penaltyAmt })
        )}</button>
      </div>
    `;

    backdrop.classList.remove('hidden');

    body.querySelector('#btnSdPayNormal').addEventListener('click', () => {
      backdrop.classList.add('hidden');
      resolve({ challenged: false, scored: false, amountOwed: rent });
    });

    body.querySelector('#btnSdChallenge').addEventListener('click', pickShooter);
  });
}

// ============================================================================
// E. FREE-KICK TIMING BAR (POT PRA-MUSIM & Iconic Stadiums)
// ============================================================================
export function openFreeKickModal({ player, jackpotPot }) {
  return new Promise((resolve) => {
    const { backdrop, body } = getModalNodes();
    const effectivePot = Math.max(150, jackpotPot);
    const isBot = player.type === 'bot';

    body.innerHTML = `
      <h2 style="margin:0 0 6px; font-family:var(--font-display); text-align:center;">${escapeHtml(t('freekick.title'))}</h2>
      <p style="margin:0; color:var(--text-secondary); text-align:center; font-size:0.88rem;">
        ${escapeHtml(t('freekick.subtitle', { pot: effectivePot }))}
      </p>

      <div class="freekick-gauge-box">
        <div class="freekick-track">
          <div id="fkMarker" class="freekick-marker" style="left:50%;"></div>
        </div>
        <div class="freekick-legend">
          <span style="color:#fca5a5;">-€50M</span>
          <span style="color:#86efac;">50% (€${Math.round(effectivePot * 0.5)}M)</span>
          <span style="color:#fde047; font-weight:800;">100% (€${effectivePot}M)</span>
          <span style="color:#86efac;">50%</span>
          <span style="color:#fca5a5;">-€50M</span>
        </div>
      </div>

      <div id="fkOutcome" class="dice-result-badge" style="text-align:center; margin-bottom:10px;">
        ${escapeHtml(player.name)}
      </div>

      ${!isBot ? `<button type="button" id="btnFkShoot" class="btn btn-primary btn-xl btn-block">${escapeHtml(t('freekick.shootBtn'))}</button>` : ''}
    `;

    backdrop.classList.remove('hidden');

    const marker = body.querySelector('#fkMarker');
    const outEl = body.querySelector('#fkOutcome');
    let rafId = null;
    let stopped = false;
    let pos = 8;
    let dir = 1;
    let lastTs = performance.now();

    const finish = (finalPos) => {
      if (stopped) return;
      stopped = true;
      if (rafId) cancelAnimationFrame(rafId);
      window.removeEventListener('keydown', onKeyDown);

      marker.style.left = `${finalPos}%`;
      soundFX.playFreeKickStrike();

      const zone = evaluateFreeKickZone(finalPos);
      let delta = 0;
      if (zone === 'gold') {
        delta = effectivePot;
        outEl.textContent = t('freekick.goldHit', { amt: delta });
        soundFX.playCrowdCheer();
      } else if (zone === 'green') {
        delta = Math.round(effectivePot * 0.5);
        outEl.textContent = t('freekick.greenHit', { amt: delta });
        soundFX.playCashRegister();
      } else {
        delta = -50;
        outEl.textContent = t('freekick.redMiss');
        soundFX.playPenaltyOutcome(false);
      }

      setTimeout(() => {
        backdrop.classList.add('hidden');
        resolve({ zone, delta });
      }, 1350);
    };

    const onKeyDown = (e) => {
      if (e.code === 'Space') {
        e.preventDefault();
        finish(pos);
      }
    };

    const step = (now) => {
      if (stopped) return;
      const dt = (now - lastTs) / 1000;
      lastTs = now;
      pos += dir * dt * 155; // fast oscillating gauge
      if (pos >= 98) {
        pos = 98;
        dir = -1;
      } else if (pos <= 2) {
        pos = 2;
        dir = 1;
      }
      marker.style.left = `${pos}%`;
      rafId = requestAnimationFrame(step);
    };

    rafId = requestAnimationFrame(step);

    if (isBot) {
      setTimeout(() => {
        finish(decideBotFreeKickMarker(player));
      }, 1050);
    } else {
      window.addEventListener('keydown', onKeyDown);
      body.querySelector('#btnFkShoot')?.addEventListener('click', () => finish(pos));
    }
  });
}

// ============================================================================
// F. BLIND AUCTION / LELANG GELAP (Sealed-Bid Transfer Auction)
// ============================================================================
export function openBlindAuctionModal({ engine, tile }) {
  return new Promise((resolve) => {
    const { backdrop, body } = getModalNodes();
    const locTile = getLocalizedTile(tile);
    const minBid = Math.max(10, Math.round((tile.purchase_price * 0.5) / 10) * 10);
    const activePlayers = engine.getActivePlayers();
    const humanQueue = activePlayers.filter((p) => p.type === 'human');
    const passCurtain = engine.state.settings.passCurtainEnabled && humanQueue.length >= 2;

    const bids = [];
    for (const p of activePlayers) {
      if (p.type === 'bot') {
        const amt = decideBotBlindAuctionBid(engine._aiState(), p, tile);
        bids.push({ playerId: p.id, name: p.name, color: p.color, amount: amt });
      }
    }

    let humanIdx = 0;

    const revealAllBids = () => {
      let count = 3;
      const showCountdown = () => {
        body.innerHTML = `
          <div style="text-align:center; padding:24px 12px;">
            <h2 style="margin:0 0 10px; font-family:var(--font-display);">${escapeHtml(t('blindAuction.title'))}</h2>
            <div class="auction-price">${escapeHtml(t('blindAuction.countdown', { n: count }))}</div>
          </div>
        `;
      };
      showCountdown();

      const timer = setInterval(() => {
        count -= 1;
        if (count > 0) {
          showCountdown();
          soundFX.playVarBeep();
          return;
        }
        clearInterval(timer);

        const resolution = resolveBlindAuctionBids(bids);
        soundFX.playGavel();

        body.innerHTML = `
          <div class="certificate-banner" style="background:${tile.badge_color}; border-radius:12px; margin-bottom:12px;">
            <div style="display:flex; align-items:center; gap:10px;">
              ${renderClubCrestSvg(tile.position, 36)}
              <div>
                <div class="certificate-league">${escapeHtml(t('blindAuction.title'))}</div>
                <h3>${escapeHtml(locTile.name)}</h3>
              </div>
            </div>
          </div>

          <div class="sealed-bids-reveal">
            ${bids.map((b) => `
              <div class="sealed-bid-row ${resolution.winner && resolution.winner.playerId === b.playerId ? 'winner-row' : ''}">
                <strong style="color:${b.color};">${escapeHtml(b.name)}</strong>
                <span style="font-family:var(--font-mono); font-weight:700;">
                  ${b.amount > 0 ? `€${b.amount}M` : escapeHtml(t('blindAuction.passBid'))}
                </span>
              </div>
            `).join('')}
          </div>

          ${resolution.tied ? `
            <div class="dice-result-badge" style="text-align:center; margin-bottom:8px;">
              ${escapeHtml(t('blindAuction.tieRoll', {
                amt: resolution.winner.amount,
                names: resolution.rollOffs.map((r) => `${r.name}(🎲${r.roll})`).join(' vs '),
              }))}
            </div>
          ` : ''}

          <div class="dice-result-badge" style="text-align:center; margin-bottom:12px;">
            ${resolution.winner
              ? escapeHtml(t('blindAuction.winner', { name: resolution.winner.name, tile: locTile.name, amt: resolution.winner.amount }))
              : escapeHtml(t('blindAuction.noBids', { tile: locTile.name }))
            }
          </div>

          <button type="button" id="btnBlindDone" class="btn btn-primary btn-block">${escapeHtml(t('bigMatch.continueBtn'))}</button>
        `;

        body.querySelector('#btnBlindDone').addEventListener('click', () => {
          backdrop.classList.add('hidden');
          resolve(resolution.winner ? { winnerId: resolution.winner.playerId, amount: resolution.winner.amount } : null);
        });
      }, 620);
    };

    const promptNextHuman = () => {
      if (humanIdx >= humanQueue.length) {
        revealAllBids();
        return;
      }

      const player = humanQueue[humanIdx];
      const maxBid = Math.floor(player.cash / 10) * 10;

      const renderForm = () => {
        const defaultBid = maxBid >= minBid ? Math.min(maxBid, Math.max(minBid, Math.round(tile.purchase_price / 10) * 10)) : 0;
        body.innerHTML = `
          <div class="certificate-banner" style="background:${tile.badge_color}; border-radius:12px; margin-bottom:12px;">
            <div style="display:flex; align-items:center; gap:10px;">
              ${renderClubCrestSvg(tile.position, 36)}
              <div>
                <div class="certificate-league">${escapeHtml(t('blindAuction.title'))}</div>
                <h3>${escapeHtml(locTile.name)}</h3>
              </div>
            </div>
            <span class="status-pill">${escapeHtml(t('auction.listPrice', { price: tile.purchase_price }))}</span>
          </div>

          <p style="margin:0 0 8px; color:var(--text-secondary); font-size:0.86rem;">
            ${escapeHtml(t('blindAuction.subtitle'))} (${escapeHtml(t('blindAuction.minBid', { min: minBid }))})
          </p>

          <div style="margin-bottom:10px;">
            <strong style="color:${player.color};">${escapeHtml(player.name)}</strong> (€${player.cash}M)
          </div>

          <label class="field-group" style="margin-bottom:14px;">
            <span class="field-label">${escapeHtml(t('blindAuction.yourBid'))}</span>
            <input id="inputBlindBid" type="number" class="text-input" step="10" min="${minBid}" max="${maxBid}" value="${defaultBid}" ${maxBid < minBid ? 'disabled' : ''} />
          </label>

          <div class="center-decision-buttons">
            <button type="button" class="btn btn-ghost" id="btnBlindPass">${escapeHtml(t('blindAuction.passBid'))}</button>
            <button type="button" class="btn btn-primary" id="btnBlindSubmit" ${maxBid < minBid ? 'disabled' : ''}>${escapeHtml(t('blindAuction.submitBid'))}</button>
          </div>
        `;

        body.querySelector('#btnBlindPass').addEventListener('click', () => {
          bids.push({ playerId: player.id, name: player.name, color: player.color, amount: 0 });
          humanIdx += 1;
          promptNextHuman();
        });

        body.querySelector('#btnBlindSubmit').addEventListener('click', () => {
          let val = Number(body.querySelector('#inputBlindBid').value || 0);
          val = Math.round(val / 10) * 10;
          if (val < minBid || val > player.cash) return;
          bids.push({ playerId: player.id, name: player.name, color: player.color, amount: val });
          humanIdx += 1;
          promptNextHuman();
        });
      };

      if (passCurtain) {
        body.innerHTML = `
          <div style="text-align:center; padding:18px 8px;">
            <span class="curtain-kicker">${escapeHtml(t('blindAuction.title'))}</span>
            <h3 style="margin:10px 0 12px;">${escapeHtml(t('blindAuction.handoff', { name: player.name, cash: player.cash }))}</h3>
            <button type="button" class="btn btn-primary btn-lg" id="btnBlindHandoffReady">${escapeHtml(t('blindAuction.readyBtn'))}</button>
          </div>
        `;
        body.querySelector('#btnBlindHandoffReady').addEventListener('click', renderForm);
      } else {
        renderForm();
      }
    };

    backdrop.classList.remove('hidden');
    promptNextHuman();
  });
}
