import EventEmitter from 'eventemitter3';
import { PASSAGE_LEVELS } from '../data/passages';
import { evaluateSummaryGauge, formatOrderedSummary } from '../systems/evaluator';
import { PressAudio } from '../systems/audio';
import { GameScreen, GameStateSnapshot, GaugeEvaluation, PassageLevel, SmudgeEntity } from '../types';

export class DeskUI {
  private bus: EventEmitter;
  private audio: PressAudio;

  // Core game state
  private screen: GameScreen = 'title';
  private levelIndex = 0;
  private score = 0;
  private ink = 100;
  private inkRemainingSamples: number[] = [];
  private selectedClauseIds: string[] = [];
  private smudgesCleared = 0;
  private smudges: SmudgeEntity[] = [];
  private nextSmudgeId = 1;
  private smudgeSpawnTimer = 5.5;
  private biasWarningCooldown = 0;
  private lockModalTimer = -1;
  private paused = false;

  // Smooth dial animation state
  private currentNeedleDeg = -52;
  private targetNeedleDeg = -52;
  private currentBeamDeg = -12;
  private targetBeamDeg = -12;
  private lastEval: GaugeEvaluation;

  // DOM references
  private titleScreen = document.getElementById('title-screen') as HTMLDivElement;
  private startBtn = document.getElementById('start-btn') as HTMLButtonElement;
  private uiRoot = document.getElementById('ui-root') as HTMLDivElement;
  private smudgeLayer = document.getElementById('smudge-layer') as HTMLDivElement;

  private hudEdition = document.getElementById('hud-edition') as HTMLSpanElement;
  private hudScore = document.getElementById('hud-score') as HTMLSpanElement;
  private hudSmudges = document.getElementById('hud-smudges') as HTMLSpanElement;
  private inkMeterWrap = document.getElementById('ink-meter-wrap') as HTMLDivElement;
  private inkBarFill = document.getElementById('ink-bar-fill') as HTMLDivElement;
  private inkPct = document.getElementById('ink-pct') as HTMLSpanElement;
  private helpBtn = document.getElementById('help-btn') as HTMLButtonElement;
  private muteBtn = document.getElementById('mute-btn') as HTMLButtonElement;

  private passageEditionTag = document.getElementById('passage-edition-tag') as HTMLSpanElement;
  private passageTitle = document.getElementById('passage-title') as HTMLHeadingElement;
  private passageBody = document.getElementById('passage-body') as HTMLDivElement;

  private dialNeedle = document.getElementById('dial-needle') as unknown as SVGGElement;
  private fulcrumBeam = document.getElementById('fulcrum-beam') as unknown as SVGGElement;
  private gaugeStatusBadge = document.getElementById('gauge-status-badge') as HTMLSpanElement;
  private wordCountPill = document.getElementById('word-count-pill') as HTMLSpanElement;
  private gaugeHint = document.getElementById('gauge-hint') as HTMLDivElement;
  private completenessPct = document.getElementById('completeness-pct') as HTMLSpanElement;
  private completenessFill = document.getElementById('completeness-fill') as HTMLDivElement;
  private concisenessPct = document.getElementById('conciseness-pct') as HTMLSpanElement;
  private concisenessFill = document.getElementById('conciseness-fill') as HTMLDivElement;

  private slotsCount = document.getElementById('slots-count') as HTMLSpanElement;
  private slotsRow = document.getElementById('slots-row') as HTMLDivElement;
  private clausesGrid = document.getElementById('clauses-grid') as HTMLDivElement;

  private lockModal = document.getElementById('lock-modal') as HTMLDivElement;
  private lockModalTitle = document.getElementById('lock-modal-title') as HTMLHeadingElement;
  private lockSummaryText = document.getElementById('lock-summary-text') as HTMLDivElement;
  private lockBonus = document.getElementById('lock-bonus') as HTMLSpanElement;
  private lockWords = document.getElementById('lock-words') as HTMLSpanElement;
  private nextEditionBtn = document.getElementById('next-edition-btn') as HTMLButtonElement;

  private inkModal = document.getElementById('ink-modal') as HTMLDivElement;
  private retryEditionBtn = document.getElementById('retry-edition-btn') as HTMLButtonElement;

  private helpModal = document.getElementById('help-modal') as HTMLDivElement;
  private closeHelpBtn = document.getElementById('close-help-btn') as HTMLButtonElement;

  private victoryModal = document.getElementById('victory-modal') as HTMLDivElement;
  private victoryRank = document.getElementById('victory-rank') as HTMLHeadingElement;
  private vicScore = document.getElementById('vic-score') as HTMLSpanElement;
  private vicSmudges = document.getElementById('vic-smudges') as HTMLSpanElement;
  private vicInk = document.getElementById('vic-ink') as HTMLSpanElement;
  private playAgainBtn = document.getElementById('play-again-btn') as HTMLButtonElement;

  private gamepadPrevButtons: boolean[] = [];

  constructor(bus: EventEmitter, audio: PressAudio) {
    this.bus = bus;
    this.audio = audio;
    this.lastEval = evaluateSummaryGauge(PASSAGE_LEVELS[0], []);
    this.bindEvents();
    this.updateMuteLabel();
  }

  public setReady(): void {
    this.startBtn.disabled = false;
    this.startBtn.textContent = 'Start Press';
  }

  private bindEvents(): void {
    this.startBtn.addEventListener('click', () => this.startGame());
    this.nextEditionBtn.addEventListener('click', () => this.advanceEdition());
    this.retryEditionBtn.addEventListener('click', () => this.retryCurrentEdition());
    this.playAgainBtn.addEventListener('click', () => this.startGame());

    this.helpBtn.addEventListener('click', () => {
      this.audio.playSfx('toggle_in', { volume: 0.45 });
      this.helpModal.classList.remove('hidden');
      this.paused = true;
    });
    this.closeHelpBtn.addEventListener('click', () => {
      this.audio.playSfx('toggle_out', { volume: 0.45 });
      this.helpModal.classList.add('hidden');
      this.paused = false;
    });

    this.muteBtn.addEventListener('click', () => {
      this.audio.toggleMute();
      this.updateMuteLabel();
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'm' || e.key === 'M') {
        this.audio.toggleMute();
        this.updateMuteLabel();
        return;
      }
      if (e.key === 'Escape' && !this.helpModal.classList.contains('hidden')) {
        this.helpModal.classList.add('hidden');
        this.paused = false;
        return;
      }
      if (this.screen === 'title' && (e.key === 'Enter' || e.key === ' ') && !this.startBtn.disabled) {
        e.preventDefault();
        this.startGame();
        return;
      }
      if (this.screen === 'locked' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.advanceEdition();
        return;
      }
      if (this.screen === 'out_of_ink' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.retryCurrentEdition();
        return;
      }
      if (this.screen === 'gameover' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.startGame();
        return;
      }
      if (this.screen === 'playing' && !this.paused) {
        const num = parseInt(e.key, 10);
        if (num >= 1 && num <= 7) {
          const level = this.currentLevel();
          const clause = level.clauses[num - 1];
          if (clause) this.toggleClause(clause.id);
        }
      }
    });
  }

  private updateMuteLabel(): void {
    this.muteBtn.textContent = this.audio.isMuted() ? 'SFX OFF' : 'SFX ON';
  }

  public startGame(): void {
    this.audio.unlockAndStartBgm();
    this.audio.playSfx('gear_lock', { volume: 0.55 });

    this.screen = 'playing';
    this.levelIndex = 0;
    this.score = 0;
    this.ink = 100;
    this.inkRemainingSamples = [];
    this.smudgesCleared = 0;
    this.paused = false;

    this.titleScreen.classList.add('hidden');
    this.victoryModal.classList.add('hidden');
    this.lockModal.classList.add('hidden');
    this.inkModal.classList.add('hidden');
    this.helpModal.classList.add('hidden');
    this.uiRoot.classList.remove('hidden');

    this.loadEdition(0);
  }

  private currentLevel(): PassageLevel {
    return PASSAGE_LEVELS[this.levelIndex] ?? PASSAGE_LEVELS[0];
  }

  private loadEdition(index: number): void {
    this.levelIndex = index;
    this.selectedClauseIds = [];
    this.ink = Math.min(100, Math.max(70, this.ink + 20));
    if (index === 0) this.ink = 100;
    this.screen = 'playing';
    this.clearAllSmudges();
    this.smudgeSpawnTimer = 5.0;
    this.biasWarningCooldown = 0;

    const level = this.currentLevel();
    this.passageEditionTag.textContent = `Edition No. ${level.editionNumber}`;
    this.passageTitle.textContent = level.title;
    this.passageBody.textContent = level.passage;

    this.renderClauses();
    this.recomputeGauge(false);
    this.renderHud();
    this.bus.emit('gear-state', 'working');
  }

  public toggleClause(clauseId: string): void {
    if (this.screen !== 'playing' || this.paused) return;
    this.audio.unlockAndStartBgm();

    const idx = this.selectedClauseIds.indexOf(clauseId);
    if (idx >= 0) {
      this.selectedClauseIds.splice(idx, 1);
      this.audio.playSfx('toggle_out', { volume: 0.65, jitter: 0.04 });
    } else {
      if (this.selectedClauseIds.length >= 3) {
        // Swap out the oldest non-core slot, or slot 3 if all core
        const level = this.currentLevel();
        const nonCoreIdx = this.selectedClauseIds.findIndex((id) => {
          const c = level.clauses.find((item) => item.id === id);
          return c && c.category !== 'core';
        });
        if (nonCoreIdx >= 0) {
          this.selectedClauseIds.splice(nonCoreIdx, 1);
        } else {
          this.selectedClauseIds.pop();
        }
      }
      this.selectedClauseIds.push(clauseId);

      const clause = this.currentLevel().clauses.find((c) => c.id === clauseId);
      if (clause?.category === 'opinion') {
        this.audio.playSfx('ink_warning', { volume: 0.7 });
      } else {
        this.audio.playSfx('toggle_in', { volume: 0.7, jitter: 0.04 });
      }
    }

    this.renderClauses();
    this.recomputeGauge(true);
  }

  private recomputeGauge(checkLockIn: boolean): void {
    const level = this.currentLevel();
    const ev = evaluateSummaryGauge(level, this.selectedClauseIds);
    this.lastEval = ev;

    this.targetNeedleDeg = ev.needleAngleDeg;
    this.targetBeamDeg = ev.beamTiltDeg;

    this.gaugeStatusBadge.textContent = ev.statusLabel;
    this.gaugeStatusBadge.className = '';
    if (ev.statusTone === 'green') this.gaugeStatusBadge.classList.add('green');
    else if (ev.statusTone === 'amber') this.gaugeStatusBadge.classList.add('amber');
    else if (ev.statusTone === 'bias') this.gaugeStatusBadge.classList.add('bias');

    this.wordCountPill.textContent = `${ev.wordCount} / ${ev.targetMaxWords} words`;
    this.gaugeHint.textContent = ev.hintText;

    this.completenessPct.textContent = `${ev.completeness}%`;
    this.completenessFill.style.width = `${ev.completeness}%`;
    this.completenessFill.style.background = ev.completeness === 100 ? '#37a365' : '#d69738';

    this.concisenessPct.textContent = `${ev.conciseness}%`;
    this.concisenessFill.style.width = `${ev.conciseness}%`;
    this.concisenessFill.style.background =
      ev.opinionCount > 0 ? '#c94435' : ev.conciseness >= 80 ? '#37a365' : '#d69738';

    this.renderSlots();

    if (ev.opinionCount > 0) {
      this.bus.emit('gear-state', 'bias');
      this.inkMeterWrap.classList.add('draining');
    } else if (ev.inGreenZone) {
      this.bus.emit('gear-state', 'locked');
      this.inkMeterWrap.classList.remove('draining');
    } else {
      this.bus.emit('gear-state', 'working');
      this.inkMeterWrap.classList.remove('draining');
    }

    if (checkLockIn && ev.inGreenZone) {
      this.triggerEditionLockIn(ev);
    }
  }

  private renderSlots(): void {
    const level = this.currentLevel();
    this.slotsCount.textContent = `${this.selectedClauseIds.length} / 3 SLOTS`;
    this.slotsRow.innerHTML = '';

    for (let i = 0; i < 3; i++) {
      const id = this.selectedClauseIds[i];
      const clause = id ? level.clauses.find((c) => c.id === id) : undefined;

      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'summary-slot';

      if (clause) {
        btn.classList.add('filled', clause.category);
        const badgeText =
          clause.category === 'core'
            ? 'OBJECTIVE'
            : clause.category === 'opinion'
            ? 'OPINION -INK'
            : 'MINOR TRIVIA';

        btn.innerHTML = `
          <div class="slot-top">
            <span>SLOT ${i + 1}</span>
            <span class="slot-badge ${clause.category}">${badgeText} ×</span>
          </div>
          <div class="slot-text">${clause.text}</div>
        `;
        btn.addEventListener('click', () => this.toggleClause(clause.id));
      } else {
        btn.innerHTML = `
          <div class="slot-top"><span>SLOT ${i + 1}</span><span>EMPTY</span></div>
          <div class="slot-placeholder">Tap a clause below...</div>
        `;
      }

      this.slotsRow.appendChild(btn);
    }
  }

  private renderClauses(): void {
    const level = this.currentLevel();
    this.clausesGrid.innerHTML = '';

    level.clauses.forEach((clause, idx) => {
      const isSelected = this.selectedClauseIds.includes(clause.id);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'clause-card';
      btn.dataset.clauseId = clause.id;
      if (isSelected) {
        btn.classList.add('selected', clause.category);
      }

      btn.innerHTML = `
        <span class="clause-num">${idx + 1}</span>
        <span class="clause-text">${clause.text}</span>
      `;
      btn.addEventListener('click', () => this.toggleClause(clause.id));
      this.clausesGrid.appendChild(btn);
    });
  }

  private triggerEditionLockIn(ev: GaugeEvaluation): void {
    this.screen = 'locked';
    this.clearAllSmudges();

    // Heavy steel gears lock + hydraulic press + celebratory chime
    this.bus.emit('trigger-lock-in');
    this.audio.playSfx('gear_lock', { volume: 0.85 });
    setTimeout(() => this.audio.playSfx('hydraulic_press', { volume: 0.72 }), 140);
    setTimeout(() => this.audio.playSfx('chime_success', { volume: 0.8 }), 420);

    const inkBonus = Math.round(this.ink);
    const editionBonus = 100 + inkBonus;
    this.score += editionBonus;
    this.inkRemainingSamples.push(Math.round(this.ink));
    this.renderHud();

    const level = this.currentLevel();
    this.lockModalTitle.textContent = `${level.title} — Condensed!`;
    this.lockSummaryText.textContent = formatOrderedSummary(level, this.selectedClauseIds);
    this.lockBonus.textContent = `+${editionBonus}`;
    this.lockWords.textContent = `${ev.wordCount}`;

    const isLast = this.levelIndex >= PASSAGE_LEVELS.length - 1;
    this.nextEditionBtn.textContent = isLast ? 'Finish Shift' : 'Next Edition';

    setTimeout(() => {
      if (this.screen === 'locked') {
        this.lockModal.classList.remove('hidden');
      }
    }, 650);
  }

  private advanceEdition(): void {
    this.audio.playSfx('toggle_in', { volume: 0.55 });
    this.lockModal.classList.add('hidden');

    if (this.levelIndex + 1 < PASSAGE_LEVELS.length) {
      this.loadEdition(this.levelIndex + 1);
    } else {
      this.showVictory();
    }
  }

  private retryCurrentEdition(): void {
    this.audio.playSfx('gear_lock', { volume: 0.6 });
    this.inkModal.classList.add('hidden');
    this.ink = 100;
    this.loadEdition(this.levelIndex);
  }

  private showVictory(): void {
    this.screen = 'gameover';
    this.clearAllSmudges();
    this.audio.playSfx('chime_success', { volume: 0.9 });

    const avgInk =
      this.inkRemainingSamples.length > 0
        ? Math.round(
            this.inkRemainingSamples.reduce((a, b) => a + b, 0) /
              this.inkRemainingSamples.length
          )
        : Math.round(this.ink);

    let rank = 'Junior Copy Editor';
    if (this.score >= 1150 && avgInk >= 80) rank = 'Master Digest Editor!';
    else if (this.score >= 950) rank = 'Senior Press Editor!';

    this.victoryRank.textContent = rank;
    this.vicScore.textContent = `${this.score}`;
    this.vicSmudges.textContent = `${this.smudgesCleared}`;
    this.vicInk.textContent = `${avgInk}%`;
    this.victoryModal.classList.remove('hidden');
  }

  private renderHud(): void {
    this.hudEdition.textContent = `${this.levelIndex + 1} / ${PASSAGE_LEVELS.length}`;
    this.hudScore.textContent = `${this.score}`;
    this.hudSmudges.textContent = `${this.smudgesCleared}`;

    const clampedInk = Math.max(0, Math.min(100, Math.round(this.ink)));
    this.inkBarFill.style.width = `${clampedInk}%`;
    this.inkPct.textContent = `${clampedInk}%`;
    if (clampedInk <= 30) this.inkBarFill.classList.add('low');
    else this.inkBarFill.classList.remove('low');
  }

  // Floating Ink Smudge system
  private spawnSmudge(): void {
    if (this.smudges.length >= 3) return;
    const fromLeft = Math.random() < 0.5;
    const x = fromLeft ? 10 : 90;
    const y = 24 + Math.random() * 54;
    const vx = (fromLeft ? 1 : -1) * (4.2 + Math.random() * 3.8);
    const vy = (Math.random() - 0.5) * 3.2;

    const el = document.createElement('div');
    el.className = 'ink-smudge-node';
    el.title = 'Click or flick away ink smudge!';
    el.innerHTML = `
      <img src="assets/sprites/ink_smudge.png" alt="Ink Smudge" draggable="false" />
      <span class="ink-smudge-tag">FLICK!</span>
    `;

    const entity: SmudgeEntity = {
      id: this.nextSmudgeId++,
      x,
      y,
      vx,
      vy,
      rot: Math.random() * 360,
      vrot: (Math.random() - 0.5) * 35,
      el,
    };

    const flickHandler = (ev: PointerEvent) => {
      ev.stopPropagation();
      ev.preventDefault();
      this.flickSmudge(entity.id);
    };

    el.addEventListener('pointerdown', flickHandler);
    this.smudgeLayer.appendChild(el);
    this.smudges.push(entity);
    this.syncSmudgeElement(entity);
  }

  private flickSmudge(id: number): void {
    const idx = this.smudges.findIndex((s) => s.id === id);
    if (idx < 0) return;
    const s = this.smudges[idx];
    this.smudges.splice(idx, 1);

    this.audio.playSfx('smudge_flick', { volume: 0.72, jitter: 0.08 });
    this.bus.emit('smudge-burst', s.x / 100, s.y / 100);

    // Fling animation out
    s.el.style.pointerEvents = 'none';
    s.el.style.transform = `translate(-50%, -50%) translate(${s.vx >= 0 ? 110 : -110}px, -90px) rotate(${s.rot + 140}deg) scale(0.35)`;
    s.el.style.opacity = '0';
    setTimeout(() => s.el.remove(), 220);

    this.smudgesCleared += 1;
    this.score += 15;
    this.ink = Math.min(100, this.ink + 6);
    this.renderHud();
  }

  public flickAllSmudges(): number {
    const ids = this.smudges.map((s) => s.id);
    ids.forEach((id) => this.flickSmudge(id));
    return ids.length;
  }

  private clearAllSmudges(): void {
    for (const s of this.smudges) {
      s.el.remove();
    }
    this.smudges = [];
  }

  private syncSmudgeElement(s: SmudgeEntity): void {
    s.el.style.left = `${s.x}%`;
    s.el.style.top = `${s.y}%`;
    s.el.style.transform = `translate(-50%, -50%) rotate(${s.rot.toFixed(1)}deg)`;
  }

  public step(dt: number): void {
    // Smooth spring for needle and balance fulcrum beam
    const lerp = Math.min(1, dt * 10);
    this.currentNeedleDeg += (this.targetNeedleDeg - this.currentNeedleDeg) * lerp;
    this.currentBeamDeg += (this.targetBeamDeg - this.currentBeamDeg) * lerp;

    this.dialNeedle.setAttribute('transform', `rotate(${this.currentNeedleDeg.toFixed(2)} 105 84)`);
    this.fulcrumBeam.setAttribute('transform', `rotate(${this.currentBeamDeg.toFixed(2)} 105 84)`);

    this.pollGamepad();

    if (this.screen === 'locked' && this.lockModalTimer >= 0) {
      this.lockModalTimer -= dt;
      if (this.lockModalTimer <= 0) {
        this.lockModalTimer = -1;
        this.lockModal.classList.remove('hidden');
      }
      return;
    }

    if (this.screen !== 'playing' || this.paused) return;

    // Opinion / Bias clause drains Editorial Ink
    if (this.lastEval.opinionCount > 0) {
      const drainRate = 6.5 * this.lastEval.opinionCount;
      this.ink = Math.max(0, this.ink - drainRate * dt);
      this.biasWarningCooldown -= dt;
      if (this.biasWarningCooldown <= 0) {
        this.biasWarningCooldown = 2.4;
        this.audio.playSfx('ink_warning', { volume: 0.38 });
      }
      this.renderHud();

      if (this.ink <= 0) {
        this.screen = 'out_of_ink';
        this.clearAllSmudges();
        this.audio.playSfx('out_of_ink', { volume: 0.78 });
        this.inkMeterWrap.classList.remove('draining');
        this.inkModal.classList.remove('hidden');
        return;
      }
    }

    // Floating Ink Smudge spawning & drift
    this.smudgeSpawnTimer -= dt;
    if (this.smudgeSpawnTimer <= 0) {
      this.spawnSmudge();
      this.smudgeSpawnTimer = 6.5 + Math.random() * 3.0;
    }

    for (let i = this.smudges.length - 1; i >= 0; i--) {
      const s = this.smudges[i];
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.rot += s.vrot * dt;

      if (s.y < 18 || s.y > 84) s.vy *= -1;
      if (s.x < -8 || s.x > 108) {
        s.el.remove();
        this.smudges.splice(i, 1);
      } else {
        this.syncSmudgeElement(s);
      }
    }
  }

  private pollGamepad(): void {
    const pads = navigator.getGamepads?.();
    if (!pads) return;
    const pad = pads[0];
    if (!pad) return;

    const pressed = (idx: number) => Boolean(pad.buttons[idx]?.pressed);
    const justPressed = (idx: number) => pressed(idx) && !this.gamepadPrevButtons[idx];

    if (justPressed(0) || justPressed(9)) {
      if (this.screen === 'title' && !this.startBtn.disabled) this.startGame();
      else if (this.screen === 'locked') this.advanceEdition();
      else if (this.screen === 'out_of_ink') this.retryCurrentEdition();
      else if (this.screen === 'gameover') this.startGame();
    }
    if (this.screen === 'playing' && justPressed(2)) {
      // X button flicks smudges
      this.flickAllSmudges();
    }

    this.gamepadPrevButtons = pad.buttons.map((b) => Boolean(b?.pressed));
  }

  public setPaused(p: boolean): void {
    this.paused = p;
  }

  public getSnapshot(): GameStateSnapshot {
    return {
      screen: this.screen,
      score: this.score,
      lives: this.ink > 0 ? 1 : 0,
      ink: Math.round(this.ink),
      levelIndex: this.levelIndex,
      totalLevels: PASSAGE_LEVELS.length,
      selectedClauseIds: [...this.selectedClauseIds],
      smudgesCleared: this.smudgesCleared,
      activeSmudges: this.smudges.length,
      inGreenZone: this.lastEval.inGreenZone,
      player: { x: 0, y: 0 },
    };
  }
}
