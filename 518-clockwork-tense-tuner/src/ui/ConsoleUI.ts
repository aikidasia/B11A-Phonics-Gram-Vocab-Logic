import { eraLabel, UPGRADE_COSTS, type GameController } from '../engine/GameController';
import type { SoundBank } from '../audio';
import type { Era, GameStateSnapshot } from '../types';

export class ConsoleUI {
  private hudBar = document.getElementById('hud-bar')!;
  private consoleMain = document.getElementById('console-main')!;
  private titleOverlay = document.getElementById('title-overlay')!;
  private gameoverOverlay = document.getElementById('gameover-overlay')!;
  private upgradeDrawer = document.getElementById('upgrade-drawer')!;
  private upgradeList = document.getElementById('upgrade-list')!;

  private hudScore = document.getElementById('hud-score')!;
  private hudCombo = document.getElementById('hud-combo')!;
  private hudComboPill = document.getElementById('hud-combo-pill')!;
  private hudShards = document.getElementById('hud-shards')!;
  private hudHearts = document.getElementById('hud-hearts')!;
  private hudEpoch = document.getElementById('hud-epoch')!;

  private eraBadge = document.getElementById('era-badge')!;
  private statusBanner = document.getElementById('status-banner')!;
  private graceBarWrap = document.getElementById('grace-bar-wrap')!;
  private graceBarFill = document.getElementById('grace-bar-fill')!;

  private captionBar = document.getElementById('caption-bar')!;
  private captionBefore = document.getElementById('caption-before')!;
  private verbSlot = document.getElementById('verb-slot')!;
  private captionAfter = document.getElementById('caption-after')!;
  private verbCardsContainer = document.getElementById('verb-cards')!;

  private timelineConsole = document.getElementById('timeline-console')!;
  private leverTrack = document.getElementById('lever-track')!;
  private leverKnob = document.getElementById('lever-knob')!;
  private eraTabs = Array.from(document.querySelectorAll<HTMLButtonElement>('.era-tab'));
  private controlsHint = document.getElementById('controls-hint')!;

  private btnStart = document.getElementById('btn-start')!;
  private btnRestart = document.getElementById('btn-restart')!;
  private btnUpgrades = document.getElementById('btn-upgrades')!;
  private btnCloseUpgrades = document.getElementById('btn-close-upgrades')!;
  private btnMute = document.getElementById('btn-mute')!;

  private goScore = document.getElementById('go-score')!;
  private goBest = document.getElementById('go-best')!;
  private goStreak = document.getElementById('go-streak')!;

  private renderedRoundKey = '';
  private draggingLeverPointerId: number | null = null;
  private onLayoutSync: () => void;

  constructor(
    private controller: GameController,
    private sound: SoundBank,
    onLayoutSync: () => void
  ) {
    this.onLayoutSync = onLayoutSync;
    this.updateDeviceHint();
    this.bindEvents();
    this.controller.on('state', (snap) => this.render(snap));
    this.render(this.controller.getState());
  }

  private updateDeviceHint(): void {
    const isCoarse = window.matchMedia?.('(pointer: coarse)').matches;
    this.controlsHint.textContent = isCoarse
      ? 'Slide the brass lever to match the era, then tap or drag the matching verb card!'
      : 'Slide the brass lever (or ←/→ keys) to match the era, then click or drag the matching verb card!';
  }

  private bindEvents(): void {
    // Start & Restart CTAs
    this.btnStart.addEventListener('click', () => {
      this.controller.startGame();
      requestAnimationFrame(() => this.onLayoutSync());
    });
    this.btnRestart.addEventListener('click', () => {
      this.controller.startGame();
      requestAnimationFrame(() => this.onLayoutSync());
    });

    // Upgrades drawer
    this.btnUpgrades.addEventListener('click', () => {
      this.sound.unlockAndStartBgm();
      this.sound.playLever(1.05);
      this.upgradeDrawer.classList.toggle('hidden');
      this.renderUpgrades(this.controller.getState());
    });
    this.btnCloseUpgrades.addEventListener('click', () => {
      this.sound.playLever(0.92);
      this.upgradeDrawer.classList.add('hidden');
    });

    // Mute toggle
    this.btnMute.addEventListener('click', () => {
      this.sound.unlockAndStartBgm();
      const muted = this.sound.toggleMute();
      this.btnMute.textContent = muted ? 'Muted' : 'SFX On';
    });

    // Era tabs click
    for (const tab of this.eraTabs) {
      tab.addEventListener('click', () => {
        const era = tab.dataset.era as Era | undefined;
        if (era) this.controller.setEra(era, true);
      });
    }

    // Timeline Lever Slider Drag
    const updateLeverFromClientX = (clientX: number) => {
      const rect = this.leverTrack.getBoundingClientRect();
      const pad = 18;
      const usable = Math.max(1, rect.width - pad * 2);
      const ratio = (clientX - (rect.left + pad)) / usable;
      this.controller.setLeverValue(ratio, true);
    };

    this.leverTrack.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      this.draggingLeverPointerId = e.pointerId;
      this.leverTrack.setPointerCapture(e.pointerId);
      this.controller.setLeverDragging(true);
      updateLeverFromClientX(e.clientX);
    });

    this.leverTrack.addEventListener('pointermove', (e) => {
      if (this.draggingLeverPointerId !== e.pointerId) return;
      e.preventDefault();
      updateLeverFromClientX(e.clientX);
    });

    const endLeverDrag = (e: PointerEvent) => {
      if (this.draggingLeverPointerId !== e.pointerId) return;
      this.draggingLeverPointerId = null;
      this.controller.setLeverDragging(false);
    };
    this.leverTrack.addEventListener('pointerup', endLeverDrag);
    this.leverTrack.addEventListener('pointercancel', endLeverDrag);

    // Keyboard controls
    window.addEventListener('keydown', (e) => {
      const snap = this.controller.getState();
      if (snap.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.controller.startGame();
        requestAnimationFrame(() => this.onLayoutSync());
        return;
      }
      if (snap.screen === 'gameover' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.controller.startGame();
        return;
      }
      if (snap.screen !== 'playing') return;

      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
        e.preventDefault();
        this.controller.stepEra(-1);
      } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
        e.preventDefault();
        this.controller.stepEra(1);
      } else if (e.key === '1') {
        this.controller.setEra('past', true);
      } else if (e.key === '2') {
        this.controller.setEra('present', true);
      } else if (e.key === '3') {
        this.controller.setEra('future', true);
      } else if (e.key === 'Escape') {
        this.upgradeDrawer.classList.add('hidden');
      }
    });

    window.addEventListener('resize', () => {
      requestAnimationFrame(() => this.onLayoutSync());
    });
  }

  private render(snap: GameStateSnapshot): void {
    // Screen visibility
    const isTitle = snap.screen === 'title';
    const isPlaying = snap.screen === 'playing';
    const isGameOver = snap.screen === 'gameover';

    this.titleOverlay.classList.toggle('hidden', !isTitle);
    this.gameoverOverlay.classList.toggle('hidden', !isGameOver);
    this.hudBar.classList.toggle('hidden', isTitle);
    this.consoleMain.classList.toggle('hidden', isTitle);

    if (isGameOver) {
      this.upgradeDrawer.classList.add('hidden');
      this.goScore.textContent = String(snap.score);
      this.goBest.textContent = String(snap.bestScore);
      this.goStreak.textContent = String(snap.bestStreak);
    }

    if (!isPlaying && !isGameOver) return;

    // Sync Phaser vignette viewport after showing console
    if (isPlaying) {
      requestAnimationFrame(() => this.onLayoutSync());
    }

    // HUD Stats
    this.hudScore.textContent = String(snap.score);
    this.hudCombo.textContent = `x${snap.multiplier}`;
    this.hudComboPill.classList.toggle('hot', snap.multiplier >= 3);
    this.hudShards.textContent = String(snap.shards);
    this.hudEpoch.textContent = `${snap.epoch} · ${snap.roundInEpoch}/${snap.roundsPerEpoch}`;

    // Stability hearts
    if (this.hudHearts.childElementCount !== snap.maxLives) {
      this.hudHearts.innerHTML = '';
      for (let i = 0; i < snap.maxLives; i++) {
        const pip = document.createElement('span');
        pip.className = 'heart-pip';
        this.hudHearts.appendChild(pip);
      }
    }
    Array.from(this.hudHearts.children).forEach((el, idx) => {
      el.classList.toggle('lost', idx >= snap.lives);
    });

    // Upgrade affordability glow
    this.btnUpgrades.classList.toggle('pulse-ready', this.controller.canAffordAnyUpgrade());

    // Era Badge & Lever Visuals
    const eraClass = `era-${snap.selectedEra}`;
    this.eraBadge.className = eraClass;
    this.eraBadge.textContent = `${eraLabel(snap.selectedEra)} · ${snap.selectedEra.toUpperCase()}`;

    this.leverKnob.style.left = `${(snap.leverValue * 100).toFixed(1)}%`;
    this.leverKnob.className = eraClass;
    this.leverTrack.setAttribute(
      'aria-valuenow',
      snap.selectedEra === 'past' ? '0' : snap.selectedEra === 'present' ? '1' : '2'
    );

    for (const tab of this.eraTabs) {
      tab.classList.toggle('active', tab.dataset.era === snap.selectedEra);
    }

    // Storm shake on timeline console
    this.timelineConsole.classList.toggle('storm-shake', snap.stormActive);

    // Status Banner
    if (snap.banner) {
      this.statusBanner.classList.remove('hidden', 'tone-good', 'tone-warn', 'tone-storm');
      if (snap.banner.tone === 'good') this.statusBanner.classList.add('tone-good');
      else if (snap.banner.tone === 'warn') this.statusBanner.classList.add('tone-warn');
      else if (snap.banner.tone === 'storm') this.statusBanner.classList.add('tone-storm');
      this.statusBanner.textContent = snap.banner.text;
    } else {
      this.statusBanner.classList.add('hidden');
    }

    // Grace Bar during Temporal Static
    if (snap.staticActive && snap.graceMax > 0) {
      this.graceBarWrap.classList.remove('hidden');
      const pct = Math.max(0, Math.min(100, (snap.graceRemaining / snap.graceMax) * 100));
      this.graceBarFill.style.width = `${pct.toFixed(1)}%`;
    } else {
      this.graceBarWrap.classList.add('hidden');
    }

    // Caption Bar & Verb Cards
    if (snap.round) {
      const tpl = snap.round.prompt.templates[snap.round.targetEra];
      const magnetLv = snap.upgrades.temporalMagnet;
      const cueHighlighted = magnetLv >= 3;

      // Highlight the era cue word inside `before`
      const beforeText = tpl.before;
      const cue = tpl.cue;
      const cueIdx = beforeText.indexOf(cue);
      if (cueIdx >= 0) {
        const pre = beforeText.slice(0, cueIdx);
        const post = beforeText.slice(cueIdx + cue.length);
        this.captionBefore.innerHTML = `${pre}<span class="era-cue-word${cueHighlighted ? ' magnet-cue' : ''}">${cue}</span>${post}`;
      } else {
        this.captionBefore.textContent = beforeText;
      }
      this.captionAfter.textContent = tpl.after;

      this.verbSlot.textContent = snap.round.slottedText ?? '___';
      this.verbSlot.classList.toggle('filled-ok', snap.round.slottedStatus === 'ok');
      this.verbSlot.classList.toggle('filled-bad', snap.round.slottedStatus === 'bad');

      this.captionBar.classList.toggle('static-active', snap.staticActive);
      this.captionBar.classList.toggle('success-flash', snap.round.resolved);

      const roundKey = `${snap.epoch}_${snap.roundInEpoch}_${snap.totalSolved}_${snap.round.prompt.id}`;
      if (roundKey !== this.renderedRoundKey) {
        this.renderedRoundKey = roundKey;
        this.buildVerbCards(snap);
      } else {
        this.updateVerbCards(snap);
      }
    }

    if (!this.upgradeDrawer.classList.contains('hidden')) {
      this.renderUpgrades(snap);
    }
  }

  private buildVerbCards(snap: GameStateSnapshot): void {
    if (!snap.round) return;
    this.verbCardsContainer.innerHTML = '';

    for (const card of snap.round.cards) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'verb-card';
      btn.dataset.cardId = card.id;

      const labelSpan = document.createElement('span');
      labelSpan.className = 'verb-card-label';
      labelSpan.textContent = card.glitched ? card.scrambledText : card.text;

      const tagSpan = document.createElement('span');
      tagSpan.className = 'verb-card-tag';
      tagSpan.textContent = card.glitched ? 'TAP TO STABILIZE' : '';

      btn.appendChild(labelSpan);
      btn.appendChild(tagSpan);

      this.attachCardDragAndTap(btn, card.id);
      this.verbCardsContainer.appendChild(btn);
    }

    this.updateVerbCards(snap);
  }

  private updateVerbCards(snap: GameStateSnapshot): void {
    if (!snap.round) return;
    const magnetLv = snap.upgrades.temporalMagnet;
    const eraAligned = snap.selectedEra === snap.round.targetEra;

    for (const card of snap.round.cards) {
      const el = this.verbCardsContainer.querySelector<HTMLElement>(`[data-card-id="${card.id}"]`);
      if (!el) continue;

      const labelSpan = el.querySelector('.verb-card-label');
      const tagSpan = el.querySelector('.verb-card-tag');
      if (labelSpan) {
        labelSpan.textContent = card.glitched ? card.scrambledText : card.text;
      }
      if (tagSpan) {
        tagSpan.textContent = card.glitched ? 'TAP TO STABILIZE' : '';
      }

      el.classList.toggle('glitched', card.glitched);

      // Temporal Magnet pulls the correct card closer to the caption slot when era is aligned!
      el.classList.remove('magnet-pull-1', 'magnet-pull-2', 'magnet-pull-3');
      if (!card.glitched && card.isCorrect && magnetLv > 0 && eraAligned && !snap.round.resolved) {
        el.classList.add(`magnet-pull-${magnetLv}`);
      }
    }
  }

  private attachCardDragAndTap(el: HTMLElement, cardId: string): void {
    let startX = 0;
    let startY = 0;
    let dragged = false;
    let pointerId: number | null = null;

    el.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      pointerId = e.pointerId;
      startX = e.clientX;
      startY = e.clientY;
      dragged = false;
      el.setPointerCapture(e.pointerId);
    });

    el.addEventListener('pointermove', (e) => {
      if (pointerId !== e.pointerId) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;
      if (!dragged && Math.hypot(dx, dy) > 10) {
        dragged = true;
        el.classList.add('dragging');
      }
      if (dragged) {
        el.style.transform = `translate(${dx}px, ${dy}px) scale(1.06)`;
        const slotRect = this.verbSlot.getBoundingClientRect();
        const pad = 42;
        const over =
          e.clientX >= slotRect.left - pad &&
          e.clientX <= slotRect.right + pad &&
          e.clientY >= slotRect.top - pad &&
          e.clientY <= slotRect.bottom + pad;
        this.verbSlot.classList.toggle('drop-hover', over);
      }
    });

    const finish = (e: PointerEvent) => {
      if (pointerId !== e.pointerId) return;
      pointerId = null;
      el.classList.remove('dragging');
      el.style.transform = '';
      this.verbSlot.classList.remove('drop-hover');

      if (!dragged) {
        // Direct tap/click slots the card (or stabilizes if glitched)
        this.controller.selectCard(cardId);
      } else {
        // Check drop on caption bar / slot
        const capRect = this.captionBar.getBoundingClientRect();
        const overCaption =
          e.clientX >= capRect.left - 24 &&
          e.clientX <= capRect.right + 24 &&
          e.clientY >= capRect.top - 36 &&
          e.clientY <= capRect.bottom + 36;
        if (overCaption) {
          this.controller.selectCard(cardId);
        }
      }
    };

    el.addEventListener('pointerup', finish);
    el.addEventListener('pointercancel', finish);
  }

  private renderUpgrades(snap: GameStateSnapshot): void {
    const gLv = snap.upgrades.stabilizingGears;
    const mLv = snap.upgrades.temporalMagnet;
    const gMax = UPGRADE_COSTS.gears.length;
    const mMax = UPGRADE_COSTS.magnet.length;

    const gCost = gLv < gMax ? UPGRADE_COSTS.gears[gLv] : null;
    const mCost = mLv < mMax ? UPGRADE_COSTS.magnet[mLv] : null;
    const rCost = UPGRADE_COSTS.repair;

    this.upgradeList.innerHTML = `
      <div class="upgrade-item">
        <div class="upgrade-info">
          <p class="upgrade-title">Stabilizing Gears (Lv.${gLv}/${gMax})</p>
          <p class="upgrade-desc">Adds +1.5s grace window before static overload &amp; steadies temporal storms.</p>
        </div>
        <button class="brass-btn upgrade-buy" data-buy="gears" ${gCost === null || snap.shards < gCost ? 'disabled' : ''}>
          ${gCost === null ? 'MAX' : `${gCost} Shards`}
        </button>
      </div>
      <div class="upgrade-item">
        <div class="upgrade-info">
          <p class="upgrade-title">Temporal Magnet (Lv.${mLv}/${mMax})</p>
          <p class="upgrade-desc">Pulls the matching verb card toward the caption slot once the era lever is aligned.</p>
        </div>
        <button class="brass-btn upgrade-buy" data-buy="magnet" ${mCost === null || snap.shards < mCost ? 'disabled' : ''}>
          ${mCost === null ? 'MAX' : `${mCost} Shards`}
        </button>
      </div>
      <div class="upgrade-item">
        <div class="upgrade-info">
          <p class="upgrade-title">Chronometer Repair</p>
          <p class="upgrade-desc">Restores +1 Stability Heart (${snap.lives}/${snap.maxLives}).</p>
        </div>
        <button class="brass-btn upgrade-buy" data-buy="repair" ${snap.lives >= snap.maxLives || snap.shards < rCost ? 'disabled' : ''}>
          ${snap.lives >= snap.maxLives ? 'FULL' : `${rCost} Shards`}
        </button>
      </div>
    `;

    this.upgradeList.querySelectorAll<HTMLButtonElement>('[data-buy]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const kind = btn.dataset.buy as 'gears' | 'magnet' | 'repair';
        this.controller.buyUpgrade(kind);
      });
    });
  }
}
