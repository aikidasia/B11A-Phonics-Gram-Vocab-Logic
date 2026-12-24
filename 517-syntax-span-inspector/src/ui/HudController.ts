import type { BridgeScene } from '../game/BridgeScene';
import type { SoundManager } from '../audio/soundManager';
import type { ActiveBeam, GameStateSnapshot, RepairPlate, TruckWave } from '../types';

export class HudController {
  private scene: BridgeScene;
  private soundMgr: SoundManager;

  // DOM elements
  private hudTop = document.getElementById('hud-top')!;
  private hudScore = document.getElementById('hud-score')!;
  private hudIntegrity = document.getElementById('hud-integrity')!;
  private hudGaugePill = document.getElementById('load-gauge-pill')!;
  private hudGaugeText = document.getElementById('hud-gauge-text')!;
  private hudTruck = document.getElementById('hud-truck')!;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

  private bannerZone = document.getElementById('banner-zone')!;
  private heavyAlertBanner = document.getElementById('heavy-alert-banner')!;
  private hintBanner = document.getElementById('hint-banner')!;

  private beamStage = document.getElementById('beam-stage')!;
  private trayDock = document.getElementById('tray-dock')!;
  private trayTitle = document.getElementById('tray-title')!;
  private trayInstruction = document.getElementById('tray-instruction')!;
  private trayPlates = document.getElementById('tray-plates')!;
  private dragGhost = document.getElementById('drag-ghost')!;

  private titleModal = document.getElementById('title-modal')!;
  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;
  private summaryModal = document.getElementById('summary-modal')!;
  private summaryKicker = document.getElementById('summary-kicker')!;
  private summaryTitle = document.getElementById('summary-title')!;
  private summarySubtitle = document.getElementById('summary-subtitle')!;
  private statScore = document.getElementById('stat-score')!;
  private statFixed = document.getElementById('stat-fixed')!;
  private statAccuracy = document.getElementById('stat-accuracy')!;
  private btnRestart = document.getElementById('btn-restart') as HTMLButtonElement;

  // Interactive drag / tap-select state
  private selectedPlate: { beamIndex: number; plate: RepairPlate } | null = null;
  private dragging: {
    beamIndex: number;
    plate: RepairPlate;
    pointerId: number;
    startX: number;
    startY: number;
    moved: boolean;
  } | null = null;

  private lastWaveKey = '';
  private lastScreen = '';
  private hintTimer: number | null = null;

  constructor(scene: BridgeScene, soundMgr: SoundManager) {
    this.scene = scene;
    this.soundMgr = soundMgr;
    this.bindEvents();
  }

  private bindEvents(): void {
    this.btnStart.addEventListener('click', () => {
      this.scene.startNewGame();
    });

    this.btnRestart.addEventListener('click', () => {
      this.scene.startNewGame();
    });

    this.btnMute.addEventListener('click', () => {
      const muted = this.soundMgr.toggleMute();
      this.btnMute.textContent = muted ? 'MUTED' : 'AUDIO ON';
    });

    // Global pointer move/up for smooth mouse + touch drag-and-drop
    window.addEventListener('pointermove', (e) => this.onPointerMove(e));
    window.addEventListener('pointerup', (e) => this.onPointerUp(e));
    window.addEventListener('pointercancel', (e) => this.onPointerUp(e));

    // Scene events
    this.scene.bus.on('stateChanged', (snapshot, wave) => {
      this.renderState(snapshot, wave);
    });

    this.scene.bus.on('hint', (message, tone) => {
      this.showHint(message, tone);
    });

    this.scene.bus.on('beamFailed', () => {
      this.shakeBeams();
    });
  }

  public showHint(message: string, tone: 'info' | 'success' | 'error'): void {
    this.hintBanner.textContent = message;
    this.hintBanner.classList.remove('hidden');
    if (tone === 'success') {
      this.hintBanner.style.borderColor = '#2ee88a';
      this.hintBanner.style.color = '#d9ffec';
    } else if (tone === 'error') {
      this.hintBanner.style.borderColor = '#ff5252';
      this.hintBanner.style.color = '#ffd6d6';
    } else {
      this.hintBanner.style.borderColor = '#5ce1e6';
      this.hintBanner.style.color = '#e6fbff';
    }

    if (this.hintTimer !== null) {
      window.clearTimeout(this.hintTimer);
    }
    this.hintTimer = window.setTimeout(() => {
      this.hintBanner.classList.add('hidden');
      this.hintTimer = null;
    }, 4500);
  }

  private shakeBeams(): void {
    const cards = this.beamStage.querySelectorAll('.beam-card');
    cards.forEach((c) => {
      c.classList.remove('shake');
      void (c as HTMLElement).offsetWidth;
      c.classList.add('shake');
    });
  }

  private renderState(snap: GameStateSnapshot, wave: TruckWave | null): void {
    // Update mute icon
    this.btnMute.textContent = this.soundMgr.isMuted() ? 'MUTED' : 'AUDIO ON';

    // Screen transitions
    if (snap.screen !== this.lastScreen) {
      this.lastScreen = snap.screen;
      this.selectedPlate = null;
      this.cancelDrag();

      const isTitle = snap.screen === 'title';
      const isPlaying = snap.screen === 'playing';
      const isOver = snap.screen === 'gameover';

      this.titleModal.classList.toggle('hidden', !isTitle);
      this.summaryModal.classList.toggle('hidden', !isOver);
      this.hudTop.classList.toggle('hidden', !isPlaying);
      this.bannerZone.classList.toggle('hidden', !isPlaying);
      this.beamStage.classList.toggle('hidden', !isPlaying);
      this.trayDock.classList.toggle('hidden', !isPlaying);

      if (isOver) {
        this.renderSummary(snap);
      }
    }

    if (snap.screen !== 'playing' || !wave) return;

    // Top HUD values
    this.hudScore.textContent = String(snap.score);
    this.hudTruck.textContent = `${snap.wave}/${snap.totalWaves}`;

    // Integrity bolts
    this.hudIntegrity.innerHTML = '';
    for (let i = 0; i < snap.maxLives; i++) {
      const bolt = document.createElement('span');
      bolt.className = i < snap.lives ? 'bolt-icon' : 'bolt-icon lost';
      this.hudIntegrity.appendChild(bolt);
    }

    // Load Gauge Pill
    this.hudGaugePill.className = `hud-pill ${snap.gauge}`;
    if (snap.gauge === 'safe') {
      this.hudGaugeText.textContent = 'LOAD: BALANCED';
    } else if (snap.gauge === 'caution') {
      this.hudGaugeText.textContent = 'LOAD: UNBALANCED';
    } else {
      this.hudGaugeText.textContent = 'LOAD: CRITICAL!';
    }

    // Oversized Heavy Alert Banner
    const allRepaired = wave.beams.every((b) => b.repaired);
    this.heavyAlertBanner.classList.toggle('hidden', !(wave.isHeavy && !allRepaired));

    // Re-render beam cards & tray whenever wave, repair states, or active beam changes
    const waveKey = `${wave.waveNumber}-${snap.player.activeBeamIndex}-${wave.beams
      .map((b) => `${b.repaired ? 1 : 0}${b.approved ? 1 : 0}${b.failed ? 1 : 0}`)
      .join('_')}`;

    if (waveKey !== this.lastWaveKey) {
      this.lastWaveKey = waveKey;
      this.selectedPlate = null;
      this.renderBeams(wave, snap.player.activeBeamIndex);
      this.renderTray(wave, snap.player.activeBeamIndex);
    }
  }

  private renderBeams(wave: TruckWave, activeIdx: number): void {
    this.beamStage.innerHTML = '';
    this.beamStage.classList.toggle('dual-beams', wave.beams.length > 1);

    wave.beams.forEach((beam, idx) => {
      const card = document.createElement('div');
      card.className = 'beam-card';
      card.dataset.beamIndex = String(idx);

      if (beam.repaired) {
        card.classList.add('state-complete');
      } else if (beam.prompt.kind === 'fragment_subject') {
        card.classList.add('state-fragment-subject');
      } else if (beam.prompt.kind === 'fragment_predicate') {
        card.classList.add('state-fragment-predicate');
      } else if (beam.prompt.kind === 'runon') {
        card.classList.add('state-runon');
      }

      if (wave.beams.length > 1 && idx === activeIdx && !beam.repaired) {
        card.classList.add('active-target');
      }

      card.addEventListener('click', () => {
        if (wave.beams.length > 1 && !beam.repaired && idx !== activeIdx) {
          this.soundMgr.playUiClick();
          this.scene.setActiveBeamIndex(idx);
        }
      });

      // Header row
      const header = document.createElement('div');
      header.className = 'beam-header';

      const tag = document.createElement('span');
      tag.className = 'beam-tag';
      tag.textContent = wave.beams.length > 1 ? `SPAN ${idx === 0 ? 'A' : 'B'}` : 'INSPECTION BEAM';

      const status = document.createElement('span');
      status.className = 'beam-status';
      if (beam.repaired) {
        status.classList.add('ok');
        status.textContent = beam.prompt.kind === 'complete' ? 'COMPLETE SENTENCE' : 'WELDED & BALANCED';
      } else if (beam.prompt.kind === 'runon') {
        status.classList.add('err');
        status.textContent = 'RUN-ON OVERLOAD';
      } else if (beam.prompt.kind === 'fragment_subject') {
        status.classList.add('warn');
        status.textContent = 'FRAGMENT: NO SUBJECT';
      } else {
        status.classList.add('warn');
        status.textContent = 'FRAGMENT: NO PREDICATE';
      }

      header.appendChild(tag);
      header.appendChild(status);
      card.appendChild(header);

      // Sentence row
      const row = document.createElement('div');
      row.className = 'beam-sentence-row';
      this.populateSentenceRow(row, beam, idx);
      card.appendChild(row);

      // Optional CLEAR button for already-complete sentences
      if (beam.prompt.kind === 'complete' && !beam.approved && !wave.failed) {
        const approveBtn = document.createElement('button');
        approveBtn.type = 'button';
        approveBtn.className = 'approve-btn';
        approveBtn.textContent = '✓ BALANCED — CLEAR FOR EXPRESS CROSSING (+50)';
        approveBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          this.scene.approveCompleteBeam(idx);
        });
        card.appendChild(approveBtn);
      }

      this.beamStage.appendChild(card);
    });
  }

  private populateSentenceRow(row: HTMLElement, beam: ActiveBeam, beamIdx: number): void {
    const p = beam.prompt;

    if (p.kind === 'complete') {
      row.appendChild(this.makeChunk(p.leftText, 'subject-chunk repaired-chunk'));
      row.appendChild(this.makeChunk(p.rightText, 'predicate-chunk repaired-chunk'));
      return;
    }

    if (p.kind === 'fragment_subject') {
      if (beam.repaired && beam.appliedText) {
        row.appendChild(this.makeChunk(beam.appliedText, 'subject-chunk repaired-chunk'));
      } else {
        const slot = document.createElement('button');
        slot.type = 'button';
        slot.className = 'drop-slot';
        slot.dataset.dropBeam = String(beamIdx);
        slot.textContent = '? DROP SUBJECT';
        slot.addEventListener('click', (e) => {
          e.stopPropagation();
          this.handleSlotTap(beamIdx);
        });
        row.appendChild(slot);
      }
      row.appendChild(this.makeChunk(p.rightText, 'predicate-chunk'));
      return;
    }

    if (p.kind === 'fragment_predicate') {
      row.appendChild(this.makeChunk(p.leftText, 'subject-chunk'));
      if (beam.repaired && beam.appliedText) {
        row.appendChild(this.makeChunk(beam.appliedText, 'predicate-chunk repaired-chunk'));
      } else {
        const slot = document.createElement('button');
        slot.type = 'button';
        slot.className = 'drop-slot';
        slot.dataset.dropBeam = String(beamIdx);
        slot.textContent = '? DROP PREDICATE';
        slot.addEventListener('click', (e) => {
          e.stopPropagation();
          this.handleSlotTap(beamIdx);
        });
        row.appendChild(slot);
      }
      return;
    }

    // Run-on sentence
    row.appendChild(this.makeChunk(p.leftText, 'subject-chunk'));
    if (beam.repaired && beam.appliedText) {
      const badge = document.createElement('span');
      badge.className = 'split-badge-fixed';
      badge.textContent = beam.appliedText;
      row.appendChild(badge);
      const secondText =
        beam.appliedText === '.'
          ? p.rightText.charAt(0).toUpperCase() + p.rightText.slice(1)
          : p.rightText;
      row.appendChild(this.makeChunk(secondText, 'predicate-chunk repaired-chunk'));
    } else {
      const seam = document.createElement('button');
      seam.type = 'button';
      seam.className = 'split-seam';
      seam.dataset.dropBeam = String(beamIdx);
      seam.textContent = '⚡ SPLIT';
      seam.title = 'Click to split with a Period (.) or drag a conjunction here';
      seam.addEventListener('click', (e) => {
        e.stopPropagation();
        this.handleRunOnSeamTap(beamIdx);
      });
      row.appendChild(seam);
      row.appendChild(this.makeChunk(p.rightText, 'predicate-chunk'));
    }
  }

  private makeChunk(text: string, extraClass: string): HTMLElement {
    const span = document.createElement('span');
    span.className = `clause-chunk ${extraClass}`;
    span.textContent = text;
    return span;
  }

  private renderTray(wave: TruckWave, activeIdx: number): void {
    this.trayPlates.innerHTML = '';

    const beam = wave.beams[activeIdx] ?? wave.beams[0];
    const allRepaired = wave.beams.every((b) => b.repaired);

    if (allRepaired || !beam || beam.repaired) {
      this.trayTitle.textContent = 'SPAN STATUS: READY';
      this.trayInstruction.textContent = 'All girders locked & balanced';
      const msg = document.createElement('div');
      msg.className = 'tray-complete-msg';
      msg.textContent = '✓ GREEN LIGHT — CARGO TRUCK CROSSING SAFELY';
      this.trayPlates.appendChild(msg);
      return;
    }

    const isCoarse = window.matchMedia('(pointer: coarse)').matches;
    const spanPrefix = wave.beams.length > 1 ? `SPAN ${activeIdx === 0 ? 'A' : 'B'} · ` : '';

    if (beam.prompt.kind === 'runon') {
      this.trayTitle.textContent = `${spanPrefix}SPLIT TOOLS (RUN-ON)`;
      this.trayInstruction.textContent = isCoarse
        ? 'Drag onto ⚡ SPLIT or tap a tool to split'
        : 'Drag onto ⚡ SPLIT, or click a tool / ⚡ SPLIT directly';
    } else if (beam.prompt.kind === 'fragment_subject') {
      this.trayTitle.textContent = `${spanPrefix}REPAIR PLATES — NEED SUBJECT`;
      this.trayInstruction.textContent = isCoarse
        ? 'Drag a plate onto the slot (or tap to place)'
        : 'Drag a Subject plate onto the slot (or click to place)';
    } else {
      this.trayTitle.textContent = `${spanPrefix}REPAIR PLATES — NEED PREDICATE`;
      this.trayInstruction.textContent = isCoarse
        ? 'Drag a plate onto the slot (or tap to place)'
        : 'Drag a Predicate plate onto the slot (or click to place)';
    }

    beam.prompt.plates.forEach((plate, pIdx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'tray-plate';
      if (plate.role === 'split') {
        btn.classList.add('split-tool');
      }

      const main = document.createElement('span');
      main.textContent = plate.text === '.' ? '.  (Period)' : plate.text;
      btn.appendChild(main);

      const sub = document.createElement('span');
      sub.className = 'plate-sub';
      if (plate.role === 'split') {
        sub.textContent = plate.text === '.' ? 'End & Start New' : 'Join Clauses';
      } else {
        sub.textContent = `Key ${pIdx + 1} · Drag or Tap`;
      }
      btn.appendChild(sub);

      btn.addEventListener('pointerdown', (e) => {
        if (e.button !== 0 && e.pointerType === 'mouse') return;
        e.preventDefault();
        this.soundMgr.unlockAndStartBgm();
        this.dragging = {
          beamIndex: activeIdx,
          plate,
          pointerId: e.pointerId,
          startX: e.clientX,
          startY: e.clientY,
          moved: false,
        };
      });

      this.trayPlates.appendChild(btn);
    });
  }

  private onPointerMove(e: PointerEvent): void {
    if (!this.dragging || e.pointerId !== this.dragging.pointerId) return;

    const dx = e.clientX - this.dragging.startX;
    const dy = e.clientY - this.dragging.startY;
    if (!this.dragging.moved && Math.hypot(dx, dy) > 8) {
      this.dragging.moved = true;
      this.dragGhost.textContent =
        this.dragging.plate.text === '.' ? '. (Period)' : this.dragging.plate.text;
      this.dragGhost.classList.remove('hidden');
    }

    if (this.dragging.moved) {
      this.dragGhost.style.left = `${e.clientX}px`;
      this.dragGhost.style.top = `${e.clientY}px`;
      this.highlightDropTarget(e.clientX, e.clientY);
    }
  }

  private onPointerUp(e: PointerEvent): void {
    if (!this.dragging || e.pointerId !== this.dragging.pointerId) return;
    const drag = this.dragging;
    this.dragging = null;
    this.dragGhost.classList.add('hidden');
    this.clearDropHighlights();

    if (drag.moved) {
      const targetBeamIdx = this.findDropTargetBeam(e.clientX, e.clientY);
      if (targetBeamIdx !== null) {
        const ok = this.scene.applyPlateToBeam(targetBeamIdx, drag.plate);
        if (!ok) this.shakeBeams();
      }
    } else {
      // Quick tap / click on a tray plate applies it directly to the active beam!
      const ok = this.scene.applyPlateToBeam(drag.beamIndex, drag.plate);
      if (!ok) this.shakeBeams();
    }
  }

  private handleSlotTap(beamIdx: number): void {
    if (this.selectedPlate) {
      const ok = this.scene.applyPlateToBeam(beamIdx, this.selectedPlate.plate);
      if (!ok) this.shakeBeams();
      this.selectedPlate = null;
      return;
    }
    this.scene.setActiveBeamIndex(beamIdx);
    this.soundMgr.playUiClick();
  }

  private handleRunOnSeamTap(beamIdx: number): void {
    const wave = this.scene.getCurrentWave();
    if (!wave) return;
    const beam = wave.beams[beamIdx];
    if (!beam || beam.repaired) return;

    // If player selected a split tool, use it; otherwise tapping ⚡ SPLIT directly applies Period (.)
    const plate =
      this.selectedPlate?.plate ??
      beam.prompt.plates.find((p) => p.text === '.') ??
      beam.prompt.plates.find((p) => p.isCorrect);

    if (plate) {
      const ok = this.scene.applyPlateToBeam(beamIdx, plate);
      if (!ok) this.shakeBeams();
    }
    this.selectedPlate = null;
  }

  private findDropTargetBeam(x: number, y: number): number | null {
    const targets = this.beamStage.querySelectorAll<HTMLElement>('[data-drop-beam], .beam-card');
    // First check exact drop slot / split seam with generous hit padding
    for (const el of targets) {
      if (!el.dataset.dropBeam) continue;
      const r = el.getBoundingClientRect();
      const pad = 28;
      if (x >= r.left - pad && x <= r.right + pad && y >= r.top - pad && y <= r.bottom + pad) {
        return Number(el.dataset.dropBeam);
      }
    }
    // Fallback: anywhere on an unrepaired beam card
    for (const el of targets) {
      if (!el.dataset.beamIndex) continue;
      const r = el.getBoundingClientRect();
      if (x >= r.left && x <= r.right && y >= r.top && y <= r.bottom) {
        return Number(el.dataset.beamIndex);
      }
    }
    return null;
  }

  private highlightDropTarget(x: number, y: number): void {
    this.clearDropHighlights();
    const beamIdx = this.findDropTargetBeam(x, y);
    if (beamIdx === null) return;
    const slot = this.beamStage.querySelector<HTMLElement>(`[data-drop-beam="${beamIdx}"]`);
    if (slot) slot.classList.add('drag-over');
  }

  private clearDropHighlights(): void {
    this.beamStage.querySelectorAll('.drag-over').forEach((el) => el.classList.remove('drag-over'));
  }

  private cancelDrag(): void {
    this.dragging = null;
    this.dragGhost.classList.add('hidden');
    this.clearDropHighlights();
  }

  private renderSummary(snap: GameStateSnapshot): void {
    const acc = snap.attempts > 0 ? Math.round((snap.correctActions / snap.attempts) * 100) : 100;
    this.statScore.textContent = String(snap.score);
    this.statFixed.textContent = String(snap.beamsFixed);
    this.statAccuracy.textContent = `${acc}%`;

    if (snap.victory) {
      const rank = acc >= 90 && snap.lives === snap.maxLives ? 'MASTER ENGINEER (S-RANK)' : acc >= 75 ? 'SENIOR INSPECTOR (A-RANK)' : 'CERTIFIED INSPECTOR (B-RANK)';
      this.summaryKicker.textContent = `SHIFT COMPLETE // ${rank}`;
      this.summaryTitle.textContent = 'BRIDGE CERTIFIED SAFE!';
      this.summarySubtitle.textContent = 'Every cargo truck and oversized load crossed the canyon safely.';
    } else {
      this.summaryKicker.textContent = 'STRUCTURAL CLOSURE';
      this.summaryTitle.textContent = 'BRIDGE INTEGRITY LOST';
      this.summarySubtitle.textContent = 'Watch for missing Subjects, missing Predicates, and Run-On overloads!';
    }
  }

  /** Keyboard quick-apply (keys 1-3) and Space/Enter convenience */
  public handleKeyDown(e: KeyboardEvent): void {
    const snap = this.scene.getSnapshot();
    if (snap.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      this.scene.startNewGame();
      return;
    }
    if (snap.screen === 'gameover' && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      this.scene.startNewGame();
      return;
    }
    if (e.key.toLowerCase() === 'm') {
      const muted = this.soundMgr.toggleMute();
      this.btnMute.textContent = muted ? '🔇' : '🔊';
      return;
    }
    if (snap.screen !== 'playing') return;

    const wave = this.scene.getCurrentWave();
    if (!wave) return;
    const activeIdx = this.scene.getActiveBeamIndex();
    const beam = wave.beams[activeIdx];
    if (!beam) return;

    if (beam.prompt.kind === 'complete' && !beam.approved && (e.key === 'Enter' || e.key === ' ')) {
      e.preventDefault();
      this.scene.approveCompleteBeam(activeIdx);
      return;
    }

    const num = Number(e.key);
    if (num >= 1 && num <= beam.prompt.plates.length && !beam.repaired) {
      e.preventDefault();
      const plate = beam.prompt.plates[num - 1];
      const ok = this.scene.applyPlateToBeam(activeIdx, plate);
      if (!ok) this.shakeBeams();
    }
  }
}
