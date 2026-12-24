import { LEVELS, ROLE_META, buildCompassSlotTip, buildWrongSlotHint } from '../data/levels';
import type {
  AdjectiveKey,
  AdverbKey,
  GameStateSnapshot,
  LevelConfig,
  NounKey,
  PlacedChip,
  SceneActorState,
  VerbKey,
  WordChip,
} from '../types';
import type { SoundEngine } from '../audio/soundEngine';

export interface GameUICallbacks {
  onStartGame: () => void;
  onActorStateChange: (state: SceneActorState, popActor: boolean) => void;
  onSentenceCompleted: (isGoldenHarvest: boolean, upgradeIndex: number) => void;
  onResetUpgrades: () => void;
}

export class GameUI {
  private sound: SoundEngine;
  private callbacks: GameUICallbacks;

  private screen: 'title' | 'playing' | 'gameover' = 'title';
  private levelIndex = 0;
  private score = 0;
  private streak = 0;
  private bestStreak = 0;
  private upgradesUnlocked = 0;
  private hadErrorThisLevel = false;
  private levelCompleted = false;

  private placed = new Map<string, PlacedChip>();
  private selectedChipId: string | null = null;
  private eraserActive = false;

  // Drag state
  private draggingChip: WordChip | null = null;
  private dragGhostEl: HTMLElement | null = null;
  private dragStartX = 0;
  private dragStartY = 0;
  private dragMoved = false;

  // DOM refs
  private hudTop = document.getElementById('hud-top')!;
  private dockContainer = document.getElementById('dock-container')!;
  private hudLevel = document.getElementById('hud-level')!;
  private hudSceneTitle = document.getElementById('hud-scene-title')!;
  private hudStreak = document.getElementById('hud-streak')!;
  private harvestBarFill = document.getElementById('harvest-bar-fill')!;
  private hudUpgrades = document.getElementById('hud-upgrades')!;
  private btnMute = document.getElementById('btn-mute')!;
  private btnReset = document.getElementById('btn-reset')!;
  private btnEraser = document.getElementById('btn-eraser')!;
  private btnCompass = document.getElementById('btn-compass')!;
  private sentenceRow = document.getElementById('sentence-row')!;
  private chipTray = document.getElementById('chip-tray')!;
  private feedbackBanner = document.getElementById('feedback-banner')!;
  private titleOverlay = document.getElementById('title-overlay')!;
  private victoryOverlay = document.getElementById('victory-overlay')!;
  private btnStart = document.getElementById('btn-start')!;
  private btnPlayAgain = document.getElementById('btn-play-again')!;
  private vicScore = document.getElementById('vic-score')!;
  private vicStreak = document.getElementById('vic-streak')!;
  private vicUpgrades = document.getElementById('vic-upgrades')!;

  private feedbackTimer: number | null = null;

  constructor(sound: SoundEngine, callbacks: GameUICallbacks) {
    this.sound = sound;
    this.callbacks = callbacks;
    this.bindStaticEvents();
    this.syncMuteLabel();
  }

  private bindStaticEvents(): void {
    this.btnStart.addEventListener('click', () => this.startGame());
    this.btnPlayAgain.addEventListener('click', () => this.startGame());

    this.btnMute.addEventListener('click', () => {
      this.sound.toggleMute();
      this.syncMuteLabel();
    });

    this.btnReset.addEventListener('click', () => {
      if (this.screen !== 'playing') return;
      this.clearAllSlots();
      this.sound.playEraserPop();
      this.showFeedback('Scene cleared! Place words into the blueprint slots.', 'hint', 2600);
    });

    this.btnEraser.addEventListener('click', () => {
      if (this.screen !== 'playing') return;
      this.useEraser();
    });

    this.btnCompass.addEventListener('click', () => {
      if (this.screen !== 'playing') return;
      this.useCompass();
    });

    window.addEventListener('keydown', (e) => {
      if (this.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.startGame();
      } else if (this.screen === 'gameover' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.startGame();
      } else if (this.screen === 'playing' && e.key === 'Escape') {
        this.selectedChipId = null;
        this.eraserActive = false;
        this.renderLevel();
      }
    });

    window.addEventListener('pointermove', (e) => this.onPointerMove(e));
    window.addEventListener('pointerup', (e) => this.onPointerUp(e));
    window.addEventListener('pointercancel', (e) => this.onPointerUp(e));
  }

  private syncMuteLabel(): void {
    const muted = this.sound.isMuted();
    this.btnMute.textContent = muted ? '🔇 Muted' : '🔊 Sound';
  }

  public startGame(): void {
    this.sound.unlockAndStartBgm();
    this.screen = 'playing';
    this.levelIndex = 0;
    this.score = 0;
    this.streak = 0;
    this.bestStreak = 0;
    this.upgradesUnlocked = 0;
    this.callbacks.onResetUpgrades();

    this.titleOverlay.classList.add('hidden');
    this.victoryOverlay.classList.add('hidden');
    this.hudTop.style.display = 'flex';
    this.dockContainer.style.display = 'block';

    this.callbacks.onStartGame();
    this.loadLevel(0);
  }

  public getCurrentLevel(): LevelConfig {
    return LEVELS[this.levelIndex] || LEVELS[0];
  }

  private loadLevel(idx: number): void {
    this.levelIndex = idx;
    this.placed.clear();
    this.selectedChipId = null;
    this.eraserActive = false;
    this.hadErrorThisLevel = false;
    this.levelCompleted = false;

    const lvl = this.getCurrentLevel();
    this.hudLevel.textContent = `Scene ${lvl.id}/${LEVELS.length}`;
    this.hudSceneTitle.textContent = lvl.title;
    this.updateStreakHud();
    this.renderLevel();
    this.emitActorState(false);
    this.showFeedback(lvl.prompt, 'hint', 4200);
  }

  private updateStreakHud(): void {
    this.hudStreak.textContent = `★ Streak: ${this.streak}`;
    const progressInPair = this.streak === 0 ? 0 : ((this.streak - 1) % 2) + 1;
    const pct = this.streak > 0 && this.streak % 2 === 0 ? 100 : (progressInPair / 2) * 100;
    this.harvestBarFill.style.width = `${pct}%`;
    this.hudUpgrades.textContent = `${this.upgradesUnlocked}/4`;
  }

  private isSceneFrozen(): boolean {
    for (const entry of this.placed.values()) {
      if (!entry.isValid) return true;
    }
    return false;
  }

  public placeChipById(chipId: string, slotId: string): boolean {
    if (this.screen !== 'playing') return false;
    const lvl = this.getCurrentLevel();
    const chip = lvl.chips.find((c) => c.id === chipId);
    const slot = lvl.slots.find((s) => s.id === slotId);
    if (!chip || !slot) return false;

    // Remove chip if already placed in another slot
    for (const [existingSlotId, placedEntry] of this.placed.entries()) {
      if (placedEntry.chip.id === chip.id) {
        this.placed.delete(existingSlotId);
      }
    }

    const isValid = chip.role === slot.role;
    this.placed.set(slotId, { slotId, chip, isValid });
    this.selectedChipId = null;
    this.eraserActive = false;

    if (isValid) {
      this.sound.playSnapValid();
      if (!this.isSceneFrozen()) {
        this.hideFeedback();
      }
      this.checkLevelCompletion();
    } else {
      this.hadErrorThisLevel = true;
      this.streak = 0;
      this.levelCompleted = false;
      this.updateStreakHud();
      this.sound.playFreezeWrong();
      this.showFeedback(buildWrongSlotHint(chip, slot.role), 'frost', 0);
    }

    this.renderLevel();
    this.emitActorState(isValid);
    return isValid;
  }

  public clearSlot(slotId: string): void {
    if (!this.placed.has(slotId)) return;
    this.placed.delete(slotId);
    this.levelCompleted = false;
    this.sound.playEraserPop();
    if (!this.isSceneFrozen()) {
      this.hideFeedback();
    }
    this.renderLevel();
    this.emitActorState(false);
  }

  private clearAllSlots(): void {
    this.placed.clear();
    this.selectedChipId = null;
    this.eraserActive = false;
    this.levelCompleted = false;
    this.renderLevel();
    this.emitActorState(false);
  }

  public useEraser(): number {
    // If there are misplaced chips, immediately pop all misplaced chips back to the tray!
    const wrongSlots: string[] = [];
    for (const [slotId, entry] of this.placed.entries()) {
      if (!entry.isValid) wrongSlots.push(slotId);
    }

    if (wrongSlots.length > 0) {
      wrongSlots.forEach((id) => this.placed.delete(id));
      this.eraserActive = false;
      this.sound.playEraserPop();
      this.showFeedback('🧹 Misplaced word popped back! Scene unfrozen!', 'success', 2600);
      this.renderLevel();
      this.emitActorState(false);
      return wrongSlots.length;
    }

    // Otherwise toggle eraser mode so the player can tap any placed chip to remove it
    this.eraserActive = !this.eraserActive;
    this.selectedChipId = null;
    this.sound.playPickup();
    if (this.eraserActive) {
      this.showFeedback('🧹 Eraser active — tap any placed word to pop it back!', 'hint', 2800);
    } else {
      this.hideFeedback();
    }
    this.renderLevel();
    return 0;
  }

  public useCompass(): string {
    this.sound.playCompassChime();
    this.clearHintPulses();
    const lvl = this.getCurrentLevel();

    // 1. Check if any slot has a misplaced chip
    for (const slot of lvl.slots) {
      const placed = this.placed.get(slot.id);
      if (placed && !placed.isValid) {
        const slotEl = this.sentenceRow.querySelector(`[data-slot-id="${slot.id}"]`);
        slotEl?.classList.add('hint-pulse');
        const msg = `${buildWrongSlotHint(placed.chip, slot.role)} Tap the Glowing Eraser!`;
        this.showFeedback(msg, 'frost', 4500);
        return msg;
      }
    }

    // 2. Find first empty slot and pulse it + one matching unused chip
    const usedChipIds = new Set(Array.from(this.placed.values()).map((p) => p.chip.id));
    for (const slot of lvl.slots) {
      if (!this.placed.has(slot.id)) {
        const slotEl = this.sentenceRow.querySelector(`[data-slot-id="${slot.id}"]`);
        slotEl?.classList.add('hint-pulse');
        const matchingChip = lvl.chips.find((c) => c.role === slot.role && !usedChipIds.has(c.id));
        if (matchingChip) {
          const chipEl = this.chipTray.querySelector(`[data-chip-id="${matchingChip.id}"]`);
          chipEl?.classList.add('hint-pulse');
        }
        const tip = buildCompassSlotTip(slot.role);
        this.showFeedback(tip, 'hint', 4000);
        return tip;
      }
    }

    const doneTip = '🧭 Your sentence is complete! Tap Next Scene to continue!';
    this.showFeedback(doneTip, 'success', 3000);
    return doneTip;
  }

  private clearHintPulses(): void {
    this.sentenceRow.querySelectorAll('.hint-pulse').forEach((el) => el.classList.remove('hint-pulse'));
    this.chipTray.querySelectorAll('.hint-pulse').forEach((el) => el.classList.remove('hint-pulse'));
  }

  private checkLevelCompletion(): void {
    if (this.levelCompleted) return;
    const lvl = this.getCurrentLevel();
    const allFilledValid = lvl.slots.every((s) => {
      const p = this.placed.get(s.id);
      return p && p.isValid;
    });
    if (!allFilledValid) return;

    this.levelCompleted = true;
    const basePoints = 100 * lvl.slots.length;
    let isGoldenHarvest = false;
    let upgradeIdx = this.upgradesUnlocked;

    if (!this.hadErrorThisLevel) {
      this.streak += 1;
      this.bestStreak = Math.max(this.bestStreak, this.streak);
      this.score += basePoints + 50;

      if (this.streak % 2 === 0 && this.upgradesUnlocked < 4) {
        isGoldenHarvest = true;
        upgradeIdx = this.upgradesUnlocked;
        this.upgradesUnlocked += 1;
        this.score += 200;
      }
    } else {
      this.score += basePoints;
    }

    this.updateStreakHud();

    if (isGoldenHarvest) {
      this.sound.playGoldenHarvest();
      this.showFeedback('🌟 GOLDEN HARVEST! Error-free streak upgraded a village cottage!', 'harvest', 0);
    } else {
      this.sound.playSentenceComplete();
      const bonusNote = !this.hadErrorThisLevel ? ' (Error-Free Streak +1!)' : '';
      this.showFeedback(`🎉 Living Sentence Complete!${bonusNote}`, 'success', 0);
    }

    this.callbacks.onSentenceCompleted(isGoldenHarvest, upgradeIdx);
  }

  public nextLevel(): void {
    if (this.screen !== 'playing') return;
    if (this.levelIndex + 1 >= LEVELS.length) {
      this.screen = 'gameover';
      this.hudTop.style.display = 'none';
      this.dockContainer.style.display = 'none';
      this.vicScore.textContent = String(this.score);
      this.vicStreak.textContent = String(this.bestStreak);
      this.vicUpgrades.textContent = `${this.upgradesUnlocked}/4`;
      this.victoryOverlay.classList.remove('hidden');
      this.sound.playGoldenHarvest();
      return;
    }
    this.loadLevel(this.levelIndex + 1);
  }

  private emitActorState(popActor: boolean): void {
    const lvl = this.getCurrentLevel();
    let noun: NounKey | null = null;
    let adjective: AdjectiveKey | null = null;
    let verb: VerbKey | null = null;
    let adverb: AdverbKey | null = null;

    const words: string[] = [lvl.leadWord];
    let hasAnyWord = false;

    for (const slot of lvl.slots) {
      const entry = this.placed.get(slot.id);
      if (entry && entry.isValid) {
        hasAnyWord = true;
        words.push(entry.chip.text);
        if (slot.role === 'noun') noun = entry.chip.effectKey as NounKey;
        if (slot.role === 'adjective') adjective = entry.chip.effectKey as AdjectiveKey;
        if (slot.role === 'verb') verb = entry.chip.effectKey as VerbKey;
        if (slot.role === 'adverb') adverb = entry.chip.effectKey as AdverbKey;
      } else if (entry && !entry.isValid) {
        words.push(`❄️${entry.chip.text}`);
        hasAnyWord = true;
      } else {
        words.push('____');
      }
    }

    const sentenceText = hasAnyWord ? `${words.join(' ')}.` : '';
    this.callbacks.onActorStateChange(
      {
        noun,
        adjective,
        verb,
        adverb,
        frozen: this.isSceneFrozen(),
        completed: this.levelCompleted,
        sentenceText,
      },
      popActor
    );
  }

  private renderLevel(): void {
    const lvl = this.getCurrentLevel();
    const frozen = this.isSceneFrozen();

    // Update Eraser button glow/active
    this.btnEraser.classList.toggle('eraser-glow', frozen);
    this.btnEraser.classList.toggle('eraser-active', this.eraserActive && !frozen);

    // Render sentence blueprint slots
    this.sentenceRow.innerHTML = '';
    const lead = document.createElement('span');
    lead.className = 'sentence-lead';
    lead.textContent = lvl.leadWord;
    this.sentenceRow.appendChild(lead);

    for (const slot of lvl.slots) {
      const meta = ROLE_META[slot.role];
      const placedEntry = this.placed.get(slot.id);

      const slotEl = document.createElement('div');
      slotEl.className = 'word-slot';
      slotEl.dataset.role = slot.role;
      slotEl.dataset.slotId = slot.id;

      if (placedEntry) {
        slotEl.classList.add(placedEntry.isValid ? 'filled-valid' : 'filled-wrong');
      }
      if (this.selectedChipId) {
        slotEl.classList.add('selectable-target');
      }

      const roleLabel = document.createElement('span');
      roleLabel.className = 'slot-role-label';
      roleLabel.textContent = `${meta.icon} ${meta.label}`;
      slotEl.appendChild(roleLabel);

      if (placedEntry) {
        const wordSpan = document.createElement('span');
        wordSpan.className = 'slot-placed-word';
        wordSpan.textContent = placedEntry.isValid ? placedEntry.chip.text : `❄️ ${placedEntry.chip.text}`;
        slotEl.appendChild(wordSpan);

        const removeBtn = document.createElement('button');
        removeBtn.type = 'button';
        removeBtn.className = 'slot-remove-x';
        removeBtn.textContent = '×';
        removeBtn.setAttribute('aria-label', `Remove ${placedEntry.chip.text}`);
        removeBtn.addEventListener('click', (e) => {
          e.stopPropagation();
          this.clearSlot(slot.id);
        });
        slotEl.appendChild(removeBtn);
      } else {
        const ph = document.createElement('span');
        ph.className = 'slot-placeholder';
        ph.textContent = meta.shortHelp;
        slotEl.appendChild(ph);
      }

      slotEl.addEventListener('click', () => {
        if (this.eraserActive && placedEntry) {
          this.clearSlot(slot.id);
          return;
        }
        if (this.selectedChipId) {
          this.placeChipById(this.selectedChipId, slot.id);
        } else if (placedEntry && !placedEntry.isValid) {
          this.clearSlot(slot.id);
        }
      });

      this.sentenceRow.appendChild(slotEl);
    }

    const period = document.createElement('span');
    period.className = 'sentence-lead';
    period.textContent = '.';
    this.sentenceRow.appendChild(period);

    // Next Scene CTA when completed
    const nextBtn = document.createElement('button');
    nextBtn.type = 'button';
    nextBtn.className = `next-scene-btn${this.levelCompleted ? ' visible' : ''}`;
    nextBtn.id = 'btn-next-scene';
    nextBtn.textContent = this.levelIndex + 1 >= LEVELS.length ? 'Finish Town →' : 'Next Scene →';
    nextBtn.addEventListener('click', () => this.nextLevel());
    this.sentenceRow.appendChild(nextBtn);

    // Render word chip tray
    const usedIds = new Set(Array.from(this.placed.values()).map((p) => p.chip.id));
    this.chipTray.innerHTML = '';

    for (const chip of lvl.chips) {
      const chipEl = document.createElement('button');
      chipEl.type = 'button';
      chipEl.className = 'word-chip';
      chipEl.dataset.role = chip.role;
      chipEl.dataset.chipId = chip.id;

      if (usedIds.has(chip.id)) chipEl.classList.add('used');
      if (this.selectedChipId === chip.id) chipEl.classList.add('selected');

      const dot = document.createElement('span');
      dot.className = 'chip-role-dot';
      chipEl.appendChild(dot);

      const label = document.createElement('span');
      label.textContent = chip.text;
      chipEl.appendChild(label);

      chipEl.addEventListener('pointerdown', (e) => this.onChipPointerDown(e, chip));
      this.chipTray.appendChild(chipEl);
    }
  }

  private onChipPointerDown(e: PointerEvent, chip: WordChip): void {
    if (this.screen !== 'playing') return;
    e.preventDefault();
    this.sound.playPickup();
    this.draggingChip = chip;
    this.dragStartX = e.clientX;
    this.dragStartY = e.clientY;
    this.dragMoved = false;
  }

  private onPointerMove(e: PointerEvent): void {
    if (!this.draggingChip) return;
    const dx = e.clientX - this.dragStartX;
    const dy = e.clientY - this.dragStartY;

    if (!this.dragMoved && Math.hypot(dx, dy) > 8) {
      this.dragMoved = true;
      this.createDragGhost(this.draggingChip, e.clientX, e.clientY);
    }

    if (this.dragMoved && this.dragGhostEl) {
      this.dragGhostEl.style.left = `${e.clientX}px`;
      this.dragGhostEl.style.top = `${e.clientY}px`;
      this.highlightHoveredSlot(e.clientX, e.clientY);
    }
  }

  private onPointerUp(e: PointerEvent): void {
    if (!this.draggingChip) return;
    const chip = this.draggingChip;
    this.draggingChip = null;

    if (this.dragMoved) {
      const slotId = this.findSlotUnderPoint(e.clientX, e.clientY);
      this.removeDragGhost();
      this.clearSlotHoverHighlights();
      if (slotId) {
        this.placeChipById(chip.id, slotId);
      }
    } else {
      // Treat as tap/click to select
      this.eraserActive = false;
      this.selectedChipId = this.selectedChipId === chip.id ? null : chip.id;
      this.renderLevel();
    }
  }

  private createDragGhost(chip: WordChip, x: number, y: number): void {
    this.removeDragGhost();
    const ghost = document.createElement('div');
    ghost.className = 'word-chip drag-ghost';
    ghost.dataset.role = chip.role;
    ghost.innerHTML = `<span class="chip-role-dot"></span><span>${chip.text}</span>`;
    ghost.style.left = `${x}px`;
    ghost.style.top = `${y}px`;
    document.body.appendChild(ghost);
    this.dragGhostEl = ghost;
  }

  private removeDragGhost(): void {
    if (this.dragGhostEl) {
      this.dragGhostEl.remove();
      this.dragGhostEl = null;
    }
  }

  private findSlotUnderPoint(x: number, y: number): string | null {
    const slots = this.sentenceRow.querySelectorAll<HTMLElement>('.word-slot');
    for (const el of slots) {
      const r = el.getBoundingClientRect();
      if (x >= r.left - 10 && x <= r.right + 10 && y >= r.top - 10 && y <= r.bottom + 10) {
        return el.dataset.slotId || null;
      }
    }
    return null;
  }

  private highlightHoveredSlot(x: number, y: number): void {
    const hoveredId = this.findSlotUnderPoint(x, y);
    this.sentenceRow.querySelectorAll<HTMLElement>('.word-slot').forEach((el) => {
      el.classList.toggle('drag-over', el.dataset.slotId === hoveredId);
    });
  }

  private clearSlotHoverHighlights(): void {
    this.sentenceRow.querySelectorAll('.word-slot.drag-over').forEach((el) => el.classList.remove('drag-over'));
  }

  private showFeedback(message: string, kind: 'frost' | 'hint' | 'success' | 'harvest', autoHideMs: number): void {
    if (this.feedbackTimer !== null) {
      window.clearTimeout(this.feedbackTimer);
      this.feedbackTimer = null;
    }
    this.feedbackBanner.textContent = message;
    this.feedbackBanner.className = `feedback-banner visible ${kind}`;

    if (autoHideMs > 0) {
      this.feedbackTimer = window.setTimeout(() => {
        if (!this.isSceneFrozen()) {
          this.hideFeedback();
        }
      }, autoHideMs);
    }
  }

  private hideFeedback(): void {
    if (this.feedbackTimer !== null) {
      window.clearTimeout(this.feedbackTimer);
      this.feedbackTimer = null;
    }
    this.feedbackBanner.classList.remove('visible');
  }

  public getStateSnapshot(): GameStateSnapshot {
    const lvl = this.getCurrentLevel();
    let noun: NounKey | null = null;
    let adjective: AdjectiveKey | null = null;
    let verb: VerbKey | null = null;
    let adverb: AdverbKey | null = null;

    for (const slot of lvl.slots) {
      const entry = this.placed.get(slot.id);
      if (entry && entry.isValid) {
        if (slot.role === 'noun') noun = entry.chip.effectKey as NounKey;
        if (slot.role === 'adjective') adjective = entry.chip.effectKey as AdjectiveKey;
        if (slot.role === 'verb') verb = entry.chip.effectKey as VerbKey;
        if (slot.role === 'adverb') adverb = entry.chip.effectKey as AdverbKey;
      }
    }

    return {
      screen: this.screen,
      score: this.score,
      lives: 3,
      levelIndex: this.levelIndex,
      levelCount: LEVELS.length,
      streak: this.streak,
      bestStreak: this.bestStreak,
      upgradesUnlocked: this.upgradesUnlocked,
      frozen: this.isSceneFrozen(),
      completed: this.levelCompleted,
      placedCount: this.placed.size,
      requiredSlots: lvl.slots.length,
      player: { noun, adjective, verb, adverb },
    };
  }
}
