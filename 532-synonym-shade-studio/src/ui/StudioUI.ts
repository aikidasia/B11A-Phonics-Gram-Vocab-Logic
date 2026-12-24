import { STORY_ROUNDS } from '../data/rounds';
import type { GameScreen, GameStateSnapshot, RoundPhase, StoryRound, SynonymSwatch } from '../types';
import type { StudioAudio } from '../audio';
import type { StudioScene } from '../scenes/StudioScene';

interface DragSession {
  source: 'tray' | 'slot' | 'phase2';
  word: string;
  fromSlotIndex: number;
  startX: number;
  startY: number;
  moved: boolean;
  ghost: HTMLElement | null;
}

export class StudioUI {
  private audio: StudioAudio;
  private scene: StudioScene;

  private screen: GameScreen = 'title';
  private phase: RoundPhase = 'order';
  private roundIndex = 0;
  private score = 0;
  private stars = 0;
  private roundMistakes = 0;
  private paintedWords: string[] = [];
  private activeWord: string | null = null;

  // Phase 1 state
  private slotWords: (string | null)[] = [];
  private lockedSlots: boolean[] = [];
  private trayOrder: string[] = [];
  private selectedWord: string | null = null;
  private dragSession: DragSession | null = null;
  private feedbackTimer: number | null = null;
  private checkTimer: number | null = null;

  // DOM elements
  private topHud!: HTMLElement;
  private storyRegion!: HTMLElement;
  private paletteDock!: HTMLElement;
  private titleOverlay!: HTMLElement;
  private completeOverlay!: HTMLElement;
  private startBtn!: HTMLButtonElement;
  private playAgainBtn!: HTMLButtonElement;
  private muteBtn!: HTMLButtonElement;

  private roundPill!: HTMLElement;
  private phasePill!: HTMLElement;
  private scorePill!: HTMLElement;
  private storyCard!: HTMLElement;
  private storyCaption!: HTMLElement;
  private targetMeter!: HTMLElement;
  private feedbackBanner!: HTMLElement;
  private stripLeftLabel!: HTMLElement;
  private stripRightLabel!: HTMLElement;
  private stripInstruction!: HTMLElement;
  private gradientStrip!: HTMLElement;
  private swatchTray!: HTMLElement;
  private finalScoreEl!: HTMLElement;
  private finalStarsEl!: HTMLElement;
  private finalScenesEl!: HTMLElement;
  private galleryGridEl!: HTMLElement;

  constructor(audio: StudioAudio, scene: StudioScene) {
    this.audio = audio;
    this.scene = scene;
    this.bindElements();
    this.bindGlobalEvents();
    this.updateMuteButton();
  }

  private bindElements(): void {
    this.topHud = document.getElementById('top-hud')!;
    this.storyRegion = document.getElementById('story-region')!;
    this.paletteDock = document.getElementById('palette-dock')!;
    this.titleOverlay = document.getElementById('title-overlay')!;
    this.completeOverlay = document.getElementById('complete-overlay')!;
    this.startBtn = document.getElementById('start-btn') as HTMLButtonElement;
    this.playAgainBtn = document.getElementById('play-again-btn') as HTMLButtonElement;
    this.muteBtn = document.getElementById('mute-btn') as HTMLButtonElement;

    this.roundPill = document.getElementById('round-pill')!;
    this.phasePill = document.getElementById('phase-pill')!;
    this.scorePill = document.getElementById('score-pill')!;
    this.storyCard = document.getElementById('story-card')!;
    this.storyCaption = document.getElementById('story-caption')!;
    this.targetMeter = document.getElementById('target-meter')!;
    this.feedbackBanner = document.getElementById('feedback-banner')!;
    this.stripLeftLabel = document.getElementById('strip-left-label')!;
    this.stripRightLabel = document.getElementById('strip-right-label')!;
    this.stripInstruction = document.getElementById('strip-instruction')!;
    this.gradientStrip = document.getElementById('gradient-strip')!;
    this.swatchTray = document.getElementById('swatch-tray')!;
    this.finalScoreEl = document.getElementById('final-score')!;
    this.finalStarsEl = document.getElementById('final-stars')!;
    this.finalScenesEl = document.getElementById('final-scenes')!;
    this.galleryGridEl = document.getElementById('gallery-grid')!;
  }

  private bindGlobalEvents(): void {
    this.startBtn.addEventListener('click', () => this.startGame());
    this.playAgainBtn.addEventListener('click', () => this.startGame());
    this.muteBtn.addEventListener('click', () => {
      this.audio.toggleMute();
      this.updateMuteButton();
    });

    // Tap anywhere on title overlay to start once ready
    this.titleOverlay.addEventListener('click', (e) => {
      if (e.target === this.titleOverlay && !this.startBtn.disabled) {
        this.startGame();
      }
    });

    window.addEventListener('keydown', (e) => {
      if (this.screen === 'title' && !this.startBtn.disabled && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.startGame();
      } else if (this.screen === 'playing' && this.phase === 'painted' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.advanceRound();
      } else if (this.screen === 'gameover' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.startGame();
      }
    });

    window.addEventListener('pointermove', (e) => this.onPointerMove(e));
    window.addEventListener('pointerup', (e) => this.onPointerUp(e));
    window.addEventListener('pointercancel', () => this.cancelDrag());
  }

  public markSceneReady(): void {
    this.startBtn.disabled = false;
    this.startBtn.textContent = 'Start Painting';
  }

  private updateMuteButton(): void {
    const muted = this.audio.isMuted();
    this.muteBtn.textContent = muted ? '🔇' : '🔊';
    this.muteBtn.setAttribute('aria-label', muted ? 'Unmute Audio' : 'Mute Audio');
  }

  public startGame(): void {
    if (this.startBtn.disabled) return;
    this.audio.unlockAndStartBgm();
    this.audio.playChime();

    this.screen = 'playing';
    this.roundIndex = 0;
    this.score = 0;
    this.stars = 0;
    this.paintedWords = [];
    this.activeWord = null;

    this.titleOverlay.classList.add('hud-hidden');
    this.completeOverlay.classList.add('hud-hidden');
    this.topHud.classList.remove('hud-hidden');
    this.storyRegion.classList.remove('hud-hidden');
    this.paletteDock.classList.remove('hud-hidden');

    this.loadRound(0);
  }

  private getCurrentRound(): StoryRound {
    return STORY_ROUNDS[Math.min(this.roundIndex, STORY_ROUNDS.length - 1)];
  }

  private getSwatchByWord(round: StoryRound, word: string): SynonymSwatch | undefined {
    return round.swatches.find((s) => s.word === word);
  }

  private loadRound(index: number): void {
    if (this.checkTimer !== null) {
      window.clearTimeout(this.checkTimer);
      this.checkTimer = null;
    }

    this.roundIndex = index;
    this.phase = 'order';
    this.roundMistakes = 0;
    this.selectedWord = null;
    this.activeWord = null;

    const round = this.getCurrentRound();
    this.slotWords = new Array(round.swatches.length).fill(null);
    this.lockedSlots = new Array(round.swatches.length).fill(false);
    this.trayOrder = this.shuffleSwatches(round.swatches.map((s) => s.word));

    this.scene.resetToCalmTwilight();
    this.hideFeedback();
    this.renderAll();
  }

  private shuffleSwatches(words: string[]): string[] {
    const arr = [...words];
    // Deterministic-safe Fisher-Yates ensuring it does not start already sorted
    for (let attempt = 0; attempt < 6; attempt++) {
      for (let i = arr.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [arr[i], arr[j]] = [arr[j], arr[i]];
      }
      if (arr.some((w, idx) => w !== words[idx])) {
        return arr;
      }
    }
    // Fallback swap if still identical
    [arr[0], arr[arr.length - 1]] = [arr[arr.length - 1], arr[0]];
    return arr;
  }

  private renderAll(): void {
    const round = this.getCurrentRound();
    this.roundPill.textContent = `Scene ${this.roundIndex + 1} / ${STORY_ROUNDS.length}`;
    this.scorePill.textContent = `★ ${this.stars}  •  ${this.score}`;

    if (this.phase === 'order') {
      this.phasePill.textContent = 'Step 1: Order Swatches';
      this.stripInstruction.textContent = 'Drag or tap swatches to order them from mild to intense';
    } else if (this.phase === 'brush') {
      this.phasePill.textContent = 'Step 2: Brush the Shade';
      this.stripInstruction.textContent = 'Tap or drag the matching shade into the story!';
    } else {
      this.phasePill.textContent = 'Scene Painted!';
      this.stripInstruction.textContent = 'Beautiful brushwork! Admire the twilight transformation.';
    }

    this.stripLeftLabel.textContent = `← ${round.leftLabel}`;
    this.stripRightLabel.textContent = `${round.rightLabel} →`;

    this.renderStoryCaption(round);
    this.renderGradientStrip(round);
    this.renderSwatchTray(round);
  }

  private renderStoryCaption(round: StoryRound): void {
    const targetSwatch = round.swatches[round.targetIndex];
    const isPainted = this.phase === 'painted';

    this.storyCard.classList.toggle('drop-ready', this.phase === 'brush');

    this.storyCaption.innerHTML = '';
    this.storyCaption.appendChild(document.createTextNode(round.captionBefore));

    const blank = document.createElement('span');
    blank.id = 'caption-blank';
    blank.className = 'caption-blank';
    if (isPainted) {
      blank.classList.add('filled');
      blank.style.background = targetSwatch.color;
      blank.textContent = targetSwatch.word;
    } else {
      blank.textContent = this.phase === 'brush' ? 'paint shade' : '___';
      if (this.phase === 'brush') {
        blank.classList.add('phase2-pulse');
      }
    }
    this.storyCaption.appendChild(blank);
    this.storyCaption.appendChild(document.createTextNode(round.captionAfter));

    // Target Intensity Meter
    this.targetMeter.innerHTML = '';
    const label = document.createElement('span');
    label.textContent = `Target Intensity: ${round.targetLabel} (${round.targetIndex + 1}/${round.swatches.length})`;
    this.targetMeter.appendChild(label);

    const pips = document.createElement('span');
    pips.className = 'intensity-pips';
    round.swatches.forEach((sw, idx) => {
      const pip = document.createElement('span');
      pip.className = 'intensity-pip';
      if (idx <= round.targetIndex) {
        pip.classList.add('active');
        pip.style.background = sw.color;
      }
      pips.appendChild(pip);
    });
    this.targetMeter.appendChild(pips);
  }

  private renderGradientStrip(round: StoryRound): void {
    const count = round.swatches.length;
    this.gradientStrip.style.background = round.gradientCss;
    this.gradientStrip.style.gridTemplateColumns = `repeat(${count}, minmax(0, 1fr))`;
    this.gradientStrip.classList.toggle('ordered-glow', this.phase !== 'order');
    this.gradientStrip.innerHTML = '';

    for (let i = 0; i < count; i++) {
      const slot = document.createElement('div');
      slot.className = 'strip-slot';
      slot.dataset.slotIndex = String(i);

      const word = this.slotWords[i];
      if (word) {
        slot.classList.add('slot-filled');
        if (this.lockedSlots[i]) {
          slot.classList.add('slot-locked');
        }
        const sw = this.getSwatchByWord(round, word)!;
        const chip = this.createSwatchChip(sw, true, i);
        slot.appendChild(chip);
      } else {
        const ph = document.createElement('span');
        ph.className = 'slot-placeholder';
        ph.textContent = `${i + 1}`;
        slot.appendChild(ph);
      }

      slot.addEventListener('click', () => {
        if (this.phase === 'order' && this.selectedWord && !this.lockedSlots[i]) {
          this.placeWordInSlot(this.selectedWord, i);
        }
      });

      this.gradientStrip.appendChild(slot);
    }
  }

  private renderSwatchTray(round: StoryRound): void {
    this.swatchTray.innerHTML = '';

    if (this.phase === 'order') {
      const placedSet = new Set(this.slotWords.filter((w): w is string => w !== null));
      for (const word of this.trayOrder) {
        if (placedSet.has(word)) continue;
        const sw = this.getSwatchByWord(round, word)!;
        const chip = this.createSwatchChip(sw, false, -1);
        this.swatchTray.appendChild(chip);
      }
    } else if (this.phase === 'brush') {
      const hint = document.createElement('div');
      hint.style.fontSize = '14px';
      hint.style.fontWeight = '700';
      hint.style.color = '#4a3566';
      hint.textContent = `Brush the "${round.targetLabel}" word from the color strip above into the story!`;
      this.swatchTray.appendChild(hint);
    } else {
      const nextBtn = document.createElement('button');
      nextBtn.type = 'button';
      nextBtn.id = 'next-scene-btn';
      nextBtn.className = 'primary-btn';
      const isLast = this.roundIndex >= STORY_ROUNDS.length - 1;
      nextBtn.textContent = isLast ? 'See Studio Gallery →' : 'Next Scene →';
      nextBtn.addEventListener('click', () => this.advanceRound());
      this.swatchTray.appendChild(nextBtn);
    }
  }

  private createSwatchChip(swatch: SynonymSwatch, inSlot: boolean, slotIndex: number): HTMLElement {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'swatch-chip';
    chip.dataset.word = swatch.word;

    if (inSlot) {
      chip.classList.add('in-slot');
    }
    if (this.phase === 'order' && this.selectedWord === swatch.word) {
      chip.classList.add('selected');
    }
    if (this.phase === 'brush') {
      chip.classList.add('phase2-selectable');
    }
    if (this.phase === 'painted' && swatch.word === this.getCurrentRound().swatches[this.getCurrentRound().targetIndex].word) {
      chip.classList.add('target-painted');
    }

    const dab = document.createElement('span');
    dab.className = 'swatch-dab';
    dab.style.background = swatch.color;
    chip.appendChild(dab);

    const text = document.createElement('span');
    text.textContent = swatch.word;
    chip.appendChild(text);

    chip.addEventListener('pointerdown', (e) => {
      if (this.phase === 'painted') return;
      if (this.phase === 'order' && inSlot && this.lockedSlots[slotIndex]) return;

      e.preventDefault();
      this.audio.unlockAndStartBgm();

      this.dragSession = {
        source: this.phase === 'brush' ? 'phase2' : inSlot ? 'slot' : 'tray',
        word: swatch.word,
        fromSlotIndex: slotIndex,
        startX: e.clientX,
        startY: e.clientY,
        moved: false,
        ghost: null,
      };
    });

    return chip;
  }

  private onPointerMove(e: PointerEvent): void {
    if (!this.dragSession) return;
    const dx = e.clientX - this.dragSession.startX;
    const dy = e.clientY - this.dragSession.startY;
    if (!this.dragSession.moved && Math.hypot(dx, dy) > 8) {
      this.dragSession.moved = true;
      this.createDragGhost(this.dragSession.word, e.clientX, e.clientY);
    }
    if (this.dragSession.ghost) {
      this.dragSession.ghost.style.left = `${e.clientX}px`;
      this.dragSession.ghost.style.top = `${e.clientY}px`;
      this.highlightDropTarget(e.clientX, e.clientY);
    }
  }

  private onPointerUp(e: PointerEvent): void {
    if (!this.dragSession) return;
    const session = this.dragSession;
    this.dragSession = null;

    if (session.ghost) {
      session.ghost.remove();
    }
    this.clearDropHighlights();

    if (!session.moved) {
      // Treat as a click / tap!
      this.handleChipTap(session.word, session.source, session.fromSlotIndex);
      return;
    }

    // Handle drop
    if (session.source === 'phase2') {
      const storyRect = this.storyCard.getBoundingClientRect();
      // Generous drop zone: story card OR anywhere above the palette dock
      const dockRect = this.paletteDock.getBoundingClientRect();
      if (
        (e.clientX >= storyRect.left - 30 &&
          e.clientX <= storyRect.right + 30 &&
          e.clientY >= storyRect.top - 30 &&
          e.clientY <= storyRect.bottom + 40) ||
        e.clientY < dockRect.top - 10
      ) {
        this.attemptBrushWord(session.word);
      }
      return;
    }

    // Phase 1 drop onto a strip slot
    const slots = this.gradientStrip.querySelectorAll<HTMLElement>('.strip-slot');
    let droppedSlot = -1;
    slots.forEach((slotEl) => {
      const rect = slotEl.getBoundingClientRect();
      if (e.clientX >= rect.left - 8 && e.clientX <= rect.right + 8 && e.clientY >= rect.top - 14 && e.clientY <= rect.bottom + 14) {
        droppedSlot = Number(slotEl.dataset.slotIndex);
      }
    });

    if (droppedSlot >= 0 && !this.lockedSlots[droppedSlot]) {
      this.placeWordInSlot(session.word, droppedSlot);
    } else if (session.source === 'slot' && session.fromSlotIndex >= 0) {
      // Dropped outside strip: return to tray
      this.slotWords[session.fromSlotIndex] = null;
      this.audio.playPlace();
      this.renderAll();
    }
  }

  private cancelDrag(): void {
    if (this.dragSession?.ghost) {
      this.dragSession.ghost.remove();
    }
    this.dragSession = null;
    this.clearDropHighlights();
  }

  private createDragGhost(word: string, x: number, y: number): void {
    const round = this.getCurrentRound();
    const sw = this.getSwatchByWord(round, word);
    if (!sw || !this.dragSession) return;

    const ghost = document.createElement('div');
    ghost.className = 'swatch-chip drag-ghost';
    ghost.style.left = `${x}px`;
    ghost.style.top = `${y}px`;

    const dab = document.createElement('span');
    dab.className = 'swatch-dab';
    dab.style.background = sw.color;
    ghost.appendChild(dab);

    const txt = document.createElement('span');
    txt.textContent = sw.word;
    ghost.appendChild(txt);

    document.body.appendChild(ghost);
    this.dragSession.ghost = ghost;
  }

  private highlightDropTarget(x: number, y: number): void {
    this.clearDropHighlights();
    if (!this.dragSession) return;
    if (this.dragSession.source === 'phase2') {
      return;
    }
    const slots = this.gradientStrip.querySelectorAll<HTMLElement>('.strip-slot');
    slots.forEach((slotEl) => {
      const idx = Number(slotEl.dataset.slotIndex);
      if (this.lockedSlots[idx]) return;
      const rect = slotEl.getBoundingClientRect();
      if (x >= rect.left - 8 && x <= rect.right + 8 && y >= rect.top - 14 && y <= rect.bottom + 14) {
        slotEl.classList.add('slot-hover');
      }
    });
  }

  private clearDropHighlights(): void {
    this.gradientStrip.querySelectorAll('.slot-hover').forEach((el) => el.classList.remove('slot-hover'));
  }

  private handleChipTap(word: string, source: 'tray' | 'slot' | 'phase2', fromSlotIndex: number): void {
    if (this.phase === 'brush' || source === 'phase2') {
      this.attemptBrushWord(word);
      return;
    }

    if (source === 'tray') {
      if (this.selectedWord === word) {
        // Convenience: second tap auto-places into first empty slot
        const firstEmpty = this.slotWords.findIndex((w) => w === null);
        if (firstEmpty >= 0) {
          this.placeWordInSlot(word, firstEmpty);
          return;
        }
        this.selectedWord = null;
      } else {
        this.selectedWord = word;
        this.audio.playPlace();
      }
      this.renderAll();
    } else if (source === 'slot' && fromSlotIndex >= 0 && !this.lockedSlots[fromSlotIndex]) {
      if (this.selectedWord && this.selectedWord !== word) {
        this.placeWordInSlot(this.selectedWord, fromSlotIndex);
      } else {
        // Return unlocked chip to tray
        this.slotWords[fromSlotIndex] = null;
        this.selectedWord = null;
        this.audio.playPlace();
        this.renderAll();
      }
    }
  }

  private placeWordInSlot(word: string, targetSlot: number): void {
    if (this.phase !== 'order' || this.lockedSlots[targetSlot]) return;

    // Remove from any previous unlocked slot
    const prevIdx = this.slotWords.indexOf(word);
    const existingInTarget = this.slotWords[targetSlot];
    if (prevIdx >= 0) {
      this.slotWords[prevIdx] = existingInTarget;
    }

    this.slotWords[targetSlot] = word;
    this.selectedWord = null;
    this.audio.playPlace();

    const round = this.getCurrentRound();
    const sw = this.getSwatchByWord(round, word);
    if (sw) {
      this.scene.previewSwatch(sw);
    }

    this.renderAll();

    // Auto-check order once every slot is filled
    if (this.slotWords.every((w) => w !== null)) {
      if (this.checkTimer !== null) window.clearTimeout(this.checkTimer);
      this.checkTimer = window.setTimeout(() => {
        this.checkTimer = null;
        this.validateOrder();
      }, 300);
    }
  }

  private validateOrder(): void {
    if (this.phase !== 'order') return;
    const round = this.getCurrentRound();
    let allCorrect = true;
    const wrongWords: string[] = [];

    for (let i = 0; i < round.swatches.length; i++) {
      if (this.slotWords[i] === round.swatches[i].word) {
        this.lockedSlots[i] = true;
      } else {
        allCorrect = false;
        if (this.slotWords[i]) wrongWords.push(this.slotWords[i]!);
        this.slotWords[i] = null;
      }
    }

    if (allCorrect) {
      this.phase = 'brush';
      this.stars += 1;
      this.score += this.roundMistakes === 0 ? 100 : 70;
      this.audio.playChime();
      this.showFeedback('Lovely gradient! Now brush the matching shade into the story.', 'success');
      this.renderAll();
    } else {
      this.roundMistakes += 1;
      this.audio.playNudge();
      this.showFeedback(
        `Almost! ${wrongWords.length === 1 ? 'One swatch shifted' : 'Some swatches shifted'} — order from mildest to strongest.`,
        'nudge'
      );
      this.renderAll();
      // Gently wiggle returned tray chips
      this.swatchTray.querySelectorAll('.swatch-chip').forEach((el) => {
        el.classList.add('wiggle');
      });
    }
  }

  private attemptBrushWord(word: string): void {
    if (this.phase !== 'brush') return;
    const round = this.getCurrentRound();
    const chosenIdx = round.swatches.findIndex((s) => s.word === word);
    if (chosenIdx < 0) return;

    const chosen = round.swatches[chosenIdx];
    this.activeWord = chosen.word;

    if (chosenIdx === round.targetIndex) {
      this.phase = 'painted';
      const roundBonus = this.roundMistakes === 0 ? 2 : 1;
      this.stars += roundBonus;
      this.score += this.roundMistakes === 0 ? 150 : 100;
      this.paintedWords.push(chosen.word);

      this.audio.playBrush();
      window.setTimeout(() => this.audio.playComplete(), 160);
      this.scene.paintShade(chosen, true);
      this.showFeedback(`"${chosen.word}" — ${chosen.moodNote}`, 'success');
      this.renderAll();
    } else {
      this.roundMistakes += 1;
      this.audio.playBrush();
      window.setTimeout(() => this.audio.playNudge(), 140);
      this.scene.paintShade(chosen, false);

      const directionHint =
        chosenIdx < round.targetIndex
          ? `"${chosen.word}" is a bit too mild! Try a stronger shade to the right →`
          : `"${chosen.word}" is a bit too intense! Try a softer shade to the left ←`;
      this.showFeedback(directionHint, 'nudge');

      const chipEl = this.gradientStrip.querySelector(`[data-word="${word}"]`);
      if (chipEl) {
        chipEl.classList.remove('wiggle');
        void (chipEl as HTMLElement).offsetWidth;
        chipEl.classList.add('wiggle');
      }
    }
  }

  private advanceRound(): void {
    this.audio.playPlace();
    if (this.roundIndex + 1 < STORY_ROUNDS.length) {
      this.loadRound(this.roundIndex + 1);
    } else {
      this.showCompletionScreen();
    }
  }

  private showCompletionScreen(): void {
    this.screen = 'gameover';
    this.audio.playFanfare();

    this.topHud.classList.add('hud-hidden');
    this.storyRegion.classList.add('hud-hidden');
    this.paletteDock.classList.add('hud-hidden');
    this.completeOverlay.classList.remove('hud-hidden');

    this.finalScoreEl.textContent = String(this.score);
    this.finalStarsEl.textContent = `${this.stars} / ${STORY_ROUNDS.length * 3}`;
    this.finalScenesEl.textContent = `${STORY_ROUNDS.length} / ${STORY_ROUNDS.length}`;

    this.galleryGridEl.innerHTML = '';
    STORY_ROUNDS.forEach((r) => {
      const sw = r.swatches[r.targetIndex];
      const tag = document.createElement('span');
      tag.className = 'gallery-tag';
      tag.style.background = sw.color;
      tag.textContent = sw.word;
      this.galleryGridEl.appendChild(tag);
    });
  }

  private showFeedback(message: string, kind: 'success' | 'nudge'): void {
    if (this.feedbackTimer !== null) {
      window.clearTimeout(this.feedbackTimer);
      this.feedbackTimer = null;
    }
    this.feedbackBanner.textContent = message;
    this.feedbackBanner.className = `feedback-banner visible ${kind}`;
  }

  private hideFeedback(): void {
    if (this.feedbackTimer !== null) {
      window.clearTimeout(this.feedbackTimer);
      this.feedbackTimer = null;
    }
    this.feedbackBanner.textContent = '';
    this.feedbackBanner.className = 'feedback-banner';
  }

  public getStateSnapshot(): GameStateSnapshot {
    return {
      screen: this.screen,
      phase: this.phase,
      roundIndex: this.roundIndex,
      totalRounds: STORY_ROUNDS.length,
      score: this.score,
      stars: this.stars,
      lives: 3,
      paintedWords: [...this.paintedWords],
      player: {
        foxFrame: this.scene.getFoxFrame(),
        activeWord: this.activeWord,
      },
    };
  }
}
