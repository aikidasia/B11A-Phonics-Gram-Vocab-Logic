import gsap from 'gsap';
import { CHARACTER_FILES } from './data/files';
import { BackstageAudio } from './audio';
import { DeskCanvasFx } from './canvasFx';
import { bindAutoSave, DEFAULT_SAVE, loadProgress, saveProgress } from './storage';
import type {
  ActiveRoundResult,
  CharacterFileDef,
  EvidenceCardDef,
  GameHandle,
  LetterGrade,
  PublicGameState,
  SaveData,
  ScreenState,
} from './types';

const WRONG_TIME_PENALTY = 8;
const LOW_TIME_THRESHOLD = 15;
const MAX_LIVES_DISPLAY = 3;

function shuffleCards(cards: EvidenceCardDef[], seed: number): EvidenceCardDef[] {
  const arr = [...cards];
  let s = seed || 1;
  for (let i = arr.length - 1; i > 0; i--) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const j = s % (i + 1);
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

function formatClock(sec: number): string {
  const clamped = Math.max(0, Math.ceil(sec));
  const m = Math.floor(clamped / 60);
  const s = clamped % 60;
  return `${m}:${s < 10 ? '0' : ''}${s}`;
}

export class BackstageTraitGame {
  private uiRoot: HTMLElement;
  private fx: DeskCanvasFx;
  private audio: BackstageAudio;
  private save: SaveData = structuredClone(DEFAULT_SAVE);

  private screen: ScreenState = 'title';
  private activeFileIndex = 0;
  private shuffledCards: EvidenceCardDef[] = [];
  private pinnedByTrait: Record<string, EvidenceCardDef> = {};
  private usedCardIds = new Set<string>();
  private selectedCardId: string | null = null;

  private timeRemaining = 75;
  private lastTickSecond = -1;
  private mistakes = 0;
  private score = 0;
  private totalScore = 0;
  private paused = false;
  private roundLocked = false;
  private lastResult: ActiveRoundResult | null = null;
  private feedbackText = '';
  private feedbackKind: 'neutral' | 'good' | 'bad' = 'neutral';
  private showApprovedModal = false;
  private approvedTimerId: number | null = null;

  // Pointer drag state
  private dragCardId: string | null = null;
  private dragGhostEl: HTMLElement | null = null;
  private dragOriginEl: HTMLElement | null = null;
  private dragStartX = 0;
  private dragStartY = 0;
  private dragOffsetX = 0;
  private dragOffsetY = 0;
  private dragMoved = false;
  private hoveredTraitId: string | null = null;

  private rafId = 0;
  private lastFrameMs = 0;
  private unsubscribeAutoSave: (() => void) | null = null;
  private isCoarsePointer = false;

  constructor(canvas: HTMLCanvasElement, fxCanvas: HTMLCanvasElement, uiRoot: HTMLElement) {
    this.uiRoot = uiRoot;
    this.fx = new DeskCanvasFx(canvas, fxCanvas);
    this.audio = new BackstageAudio(false);
    this.isCoarsePointer = window.matchMedia?.('(pointer: coarse)')?.matches ?? false;

    this.bindGlobalInputs();
    this.renderUI();
    this.startLoop();

    void this.hydrateSave();
  }

  private async hydrateSave(): Promise<void> {
    this.save = await loadProgress();
    this.audio.setMuted(this.save.muted);
    this.recomputeTotalScore();
    this.unsubscribeAutoSave = bindAutoSave(() => ({
      ...this.save,
      muted: this.audio.isMuted(),
    }));
    this.renderUI();
  }

  private recomputeTotalScore(): void {
    let sum = 0;
    for (const rec of Object.values(this.save.records)) {
      sum += rec.bestScore || 0;
    }
    this.totalScore = sum;
  }

  private persistSave(): void {
    this.save.muted = this.audio.isMuted();
    this.recomputeTotalScore();
    void saveProgress(this.save);
  }

  private getActiveFile(): CharacterFileDef {
    return CHARACTER_FILES[this.activeFileIndex] ?? CHARACTER_FILES[0];
  }

  private bindGlobalInputs(): void {
    window.addEventListener('pointerdown', () => {
      this.audio.unlockAndStartBgm();
    }, { once: true });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'm' || e.key === 'M') {
        this.toggleMute();
        return;
      }
      if (e.key === 'Escape') {
        if (this.selectedCardId) {
          this.selectedCardId = null;
          this.renderUI();
        } else if (this.screen === 'playing' || this.screen === 'approved' || this.screen === 'timeout') {
          this.openFileSelect();
        } else if (this.screen === 'select') {
          this.goTitle();
        }
        return;
      }
      if (this.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.audio.unlockAndStartBgm();
        this.startNextPlayableFile();
        return;
      }
      if (this.screen === 'playing' && !this.roundLocked) {
        const num = Number(e.key);
        if (num >= 1 && num <= 9) {
          const remaining = this.shuffledCards.filter((c) => !this.usedCardIds.has(c.id));
          const card = remaining[num - 1];
          if (card) {
            this.selectCard(card.id);
          }
        }
        const traitHotkeys = ['q', 'w', 'e'];
        const tIdx = traitHotkeys.indexOf(e.key.toLowerCase());
        if (tIdx >= 0 && this.selectedCardId) {
          const trait = this.getActiveFile().traits[tIdx];
          if (trait && !this.pinnedByTrait[trait.id]) {
            this.attemptPin(this.selectedCardId, trait.id);
          }
        }
      }
    });

    window.addEventListener('pointermove', (e) => this.onPointerMove(e));
    window.addEventListener('pointerup', (e) => this.onPointerUp(e));
    window.addEventListener('pointercancel', () => this.cancelDrag());
  }

  private startLoop(): void {
    this.lastFrameMs = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.1, Math.max(0, (now - this.lastFrameMs) / 1000));
      this.lastFrameMs = now;
      this.step(dt);
      this.fx.render();
      this.rafId = window.requestAnimationFrame(tick);
    };
    this.rafId = window.requestAnimationFrame(tick);
  }

  public step(dt: number): void {
    this.fx.step(dt);

    if (this.paused || this.screen !== 'playing' || this.roundLocked) {
      return;
    }

    this.timeRemaining = Math.max(0, this.timeRemaining - dt);
    const wholeSec = Math.ceil(this.timeRemaining);
    if (wholeSec !== this.lastTickSecond) {
      this.lastTickSecond = wholeSec;
      this.updateClockDom();
      if (wholeSec > 0 && wholeSec <= LOW_TIME_THRESHOLD) {
        this.audio.playSfx('clock_tick', 0.6, 0.02);
      }
    }

    if (this.timeRemaining <= 0) {
      this.handleTimeout();
    }
  }

  private updateClockDom(): void {
    const clockEl = this.uiRoot.querySelector<HTMLElement>('[data-clock]');
    const clockWrap = this.uiRoot.querySelector<HTMLElement>('[data-clock-wrap]');
    if (clockEl) {
      clockEl.textContent = formatClock(this.timeRemaining);
    }
    if (clockWrap) {
      const isLow = this.timeRemaining <= LOW_TIME_THRESHOLD;
      clockWrap.classList.toggle('is-low', isLow);
    }
  }

  public goTitle(): void {
    this.clearPendingTimers();
    this.cancelDrag();
    this.screen = 'title';
    this.renderUI();
  }

  public openFileSelect(): void {
    this.clearPendingTimers();
    this.cancelDrag();
    this.audio.unlockAndStartBgm();
    this.audio.playSfx('paper_rustle', 0.65);
    this.screen = 'select';
    this.renderUI();
  }

  public startNextPlayableFile(): void {
    // Open the highest unlocked uncompleted file, or File 0 if all completed
    let targetIdx = 0;
    for (let i = 0; i < Math.min(this.save.unlockedCount, CHARACTER_FILES.length); i++) {
      const rec = this.save.records[CHARACTER_FILES[i].id];
      if (!rec?.completed) {
        targetIdx = i;
        break;
      }
      targetIdx = i;
    }
    this.startFile(targetIdx);
  }

  public startFile(index: number): void {
    this.clearPendingTimers();
    this.cancelDrag();
    this.audio.unlockAndStartBgm();
    this.audio.playSfx('paper_rustle', 0.75);

    const safeIdx = Math.max(0, Math.min(CHARACTER_FILES.length - 1, index));
    this.activeFileIndex = safeIdx;
    const file = this.getActiveFile();

    this.shuffledCards = shuffleCards(file.evidence, (safeIdx + 1) * 7919 + Date.now() % 997);
    this.pinnedByTrait = {};
    this.usedCardIds.clear();
    this.selectedCardId = null;
    this.timeRemaining = file.timeLimitSec;
    this.lastTickSecond = Math.ceil(this.timeRemaining);
    this.mistakes = 0;
    this.score = 0;
    this.roundLocked = false;
    this.lastResult = null;
    this.showApprovedModal = false;
    this.feedbackKind = 'neutral';
    this.feedbackText = this.isCoarsePointer
      ? 'Tap or drag a script card onto its matching Trait Badge.'
      : 'Drag a script card onto its matching Trait Badge, or click to select & pin.';
    this.screen = 'playing';

    this.renderUI();

    const portfolio = this.uiRoot.querySelector('.portfolio-sheet');
    if (portfolio) {
      gsap.fromTo(
        portfolio,
        { y: 18, opacity: 0.7, rotate: -1.5 },
        { y: 0, opacity: 1, rotate: -0.6, duration: 0.36, ease: 'power2.out' },
      );
    }
  }

  private clearPendingTimers(): void {
    if (this.approvedTimerId !== null) {
      window.clearTimeout(this.approvedTimerId);
      this.approvedTimerId = null;
    }
  }

  public toggleMute(): void {
    this.audio.toggleMute();
    this.persistSave();
    this.renderUI();
  }

  private selectCard(cardId: string): void {
    if (this.roundLocked || this.usedCardIds.has(cardId)) return;
    this.audio.playSfx('paper_rustle', 0.55, 0.06);
    if (this.selectedCardId === cardId) {
      this.selectedCardId = null;
      this.feedbackKind = 'neutral';
      this.feedbackText = 'Card deselected. Pick an evidence card to pin.';
    } else {
      this.selectedCardId = cardId;
      this.feedbackKind = 'neutral';
      this.feedbackText = 'Now tap a matching Trait Badge on the portfolio to pin it!';
    }
    this.renderUI();
  }

  public attemptPin(cardId: string, traitId: string, dropClientX?: number, dropClientY?: number): boolean {
    if (this.screen !== 'playing' || this.roundLocked) return false;
    const file = this.getActiveFile();
    const card = file.evidence.find((c) => c.id === cardId);
    const trait = file.traits.find((t) => t.id === traitId);
    if (!card || !trait) return false;
    if (this.usedCardIds.has(card.id) || this.pinnedByTrait[trait.id]) return false;

    const slotEl = this.uiRoot.querySelector<HTMLElement>(`[data-trait-slot="${trait.id}"]`);
    const slotRect = slotEl?.getBoundingClientRect();
    const fxX = dropClientX ?? (slotRect ? slotRect.left + slotRect.width * 0.5 : window.innerWidth * 0.35);
    const fxY = dropClientY ?? (slotRect ? slotRect.top + slotRect.height * 0.5 : window.innerHeight * 0.5);

    if (card.matchesTraitId === trait.id) {
      // Correct match!
      this.pinnedByTrait[trait.id] = card;
      this.usedCardIds.add(card.id);
      this.selectedCardId = null;
      this.score += 250;
      this.feedbackKind = 'good';
      this.feedbackText = `Pinned! ${card.hint}`;

      this.audio.playSfx('pushpin_snap', 0.9);
      this.audio.playSfx('bell_chime', 0.55, 0.02);
      this.fx.burstSparkles(fxX, fxY, '#f5cc58', 22);
      navigator.vibrate?.(15);

      const allPinned = file.traits.every((t) => Boolean(this.pinnedByTrait[t.id]));
      this.renderUI();

      const updatedSlot = this.uiRoot.querySelector<HTMLElement>(`[data-trait-slot="${trait.id}"]`);
      if (updatedSlot) {
        gsap.fromTo(
          updatedSlot,
          { scale: 1.05 },
          { scale: 1, duration: 0.28, ease: 'back.out(2.2)' },
        );
      }

      if (allPinned) {
        this.completeFile();
      }
      return true;
    }

    // Wrong match — bounce off, time penalty, gentle coaching
    this.mistakes += 1;
    this.timeRemaining = Math.max(0, this.timeRemaining - WRONG_TIME_PENALTY);
    this.lastTickSecond = Math.ceil(this.timeRemaining);
    this.score = Math.max(0, this.score - 50);
    this.selectedCardId = null;
    this.feedbackKind = 'bad';

    if (card.matchesTraitId === null) {
      this.feedbackText = `−${WRONG_TIME_PENALTY}s · Not quite! ${card.hint}`;
    } else {
      this.feedbackText = `−${WRONG_TIME_PENALTY}s · That line doesn’t prove "${trait.label}". Re-read what ${file.name.split(' ')[0]} does or says!`;
    }

    this.audio.playSfx('wrong_buzz', 0.85, 0.03);
    this.fx.triggerShake(0.18, 4);
    navigator.vibrate?.(30);

    this.renderUI();

    const badSlot = this.uiRoot.querySelector<HTMLElement>(`[data-trait-slot="${trait.id}"]`);
    if (badSlot) {
      badSlot.classList.add('is-wrong');
      gsap.fromTo(
        badSlot,
        { x: -7 },
        {
          x: 0,
          duration: 0.36,
          ease: 'elastic.out(1.2, 0.3)',
          onComplete: () => badSlot.classList.remove('is-wrong'),
        },
      );
    }

    if (this.timeRemaining <= 0) {
      this.handleTimeout();
    }
    return false;
  }

  private completeFile(): void {
    this.roundLocked = true;
    this.screen = 'approved';

    const file = this.getActiveFile();
    const timeRatio = this.timeRemaining / file.timeLimitSec;
    const timeBonus = Math.round(this.timeRemaining * 8);
    const accuracyBonus = this.mistakes === 0 ? 300 : this.mistakes === 1 ? 150 : 0;
    const finalScore = Math.max(100, this.score + timeBonus + accuracyBonus);
    this.score = finalScore;

    let stars = 1;
    let grade: LetterGrade = 'B';
    if (this.mistakes === 0 && timeRatio >= 0.35) {
      stars = 3;
      grade = 'S';
    } else if (this.mistakes <= 1 && timeRatio >= 0.18) {
      stars = 2;
      grade = 'A';
    }

    const prev = this.save.records[file.id];
    const gradeRank = (g: LetterGrade | null) => (g === 'S' ? 3 : g === 'A' ? 2 : g === 'B' ? 1 : 0);
    this.save.records[file.id] = {
      completed: true,
      bestStars: Math.max(prev?.bestStars ?? 0, stars),
      bestGrade: gradeRank(grade) >= gradeRank(prev?.bestGrade ?? null) ? grade : (prev?.bestGrade ?? grade),
      bestScore: Math.max(prev?.bestScore ?? 0, finalScore),
    };

    const prevUnlocked = this.save.unlockedCount;
    const nextUnlock = Math.min(CHARACTER_FILES.length, Math.max(this.save.unlockedCount, this.activeFileIndex + 2));
    this.save.unlockedCount = nextUnlock;
    const unlockedNext = nextUnlock > prevUnlocked;

    this.lastResult = {
      fileId: file.id,
      score: finalScore,
      stars,
      grade,
      mistakes: this.mistakes,
      timeRemaining: this.timeRemaining,
      unlockedNext,
    };

    this.persistSave();
    this.renderUI();

    // Big green APPROVED stamp slam + confetti + applause!
    const stampEl = this.uiRoot.querySelector<HTMLElement>('.approved-stamp');
    const portfolioEl = this.uiRoot.querySelector<HTMLElement>('.portfolio-sheet');
    const rect = portfolioEl?.getBoundingClientRect();
    const cx = rect ? rect.left + rect.width * 0.55 : window.innerWidth * 0.45;
    const cy = rect ? rect.top + rect.height * 0.45 : window.innerHeight * 0.45;

    if (stampEl) {
      this.audio.playSfx('stamp_thud', 0.95, 0.02);
      this.audio.playSfx('applause', 0.78, 0.01);
      this.fx.burstConfetti(cx, cy);
      navigator.vibrate?.(25);
      gsap.fromTo(
        stampEl,
        { scale: 2.3, opacity: 0.7, rotate: -22 },
        {
          scale: 1,
          opacity: 1,
          rotate: -12,
          duration: 0.24,
          ease: 'back.out(1.6)',
        },
      );
    } else {
      this.audio.playSfx('stamp_thud', 0.95);
      this.audio.playSfx('applause', 0.78);
      this.fx.burstConfetti(cx, cy);
    }

    this.approvedTimerId = window.setTimeout(() => {
      this.showApprovedModal = true;
      this.renderUI();
    }, 1050);
  }

  private handleTimeout(): void {
    if (this.roundLocked) return;
    this.roundLocked = true;
    this.cancelDrag();
    this.screen = 'timeout';
    this.audio.playSfx('wrong_buzz', 0.9);
    this.renderUI();
  }

  // ---- Pointer Drag-and-Drop ----

  private onCardPointerDown(e: PointerEvent, cardId: string, cardEl: HTMLElement): void {
    if (this.screen !== 'playing' || this.roundLocked || this.usedCardIds.has(cardId)) return;
    if (e.button !== 0 && e.pointerType === 'mouse') return;

    this.audio.unlockAndStartBgm();
    this.dragCardId = cardId;
    this.dragOriginEl = cardEl;
    this.dragStartX = e.clientX;
    this.dragStartY = e.clientY;
    this.dragMoved = false;

    const rect = cardEl.getBoundingClientRect();
    this.dragOffsetX = e.clientX - rect.left;
    this.dragOffsetY = e.clientY - rect.top;
  }

  private onPointerMove(e: PointerEvent): void {
    if (!this.dragCardId || !this.dragOriginEl) return;

    const dx = e.clientX - this.dragStartX;
    const dy = e.clientY - this.dragStartY;

    if (!this.dragMoved && Math.hypot(dx, dy) > 7) {
      this.dragMoved = true;
      this.audio.playSfx('paper_rustle', 0.6, 0.05);
      this.spawnDragGhost(this.dragOriginEl, e.clientX, e.clientY);
      this.dragOriginEl.classList.add('is-dragging-origin');
      this.selectedCardId = this.dragCardId;
      this.highlightDropZones(true);
    }

    if (this.dragMoved && this.dragGhostEl) {
      this.dragGhostEl.style.left = `${e.clientX - this.dragOffsetX}px`;
      this.dragGhostEl.style.top = `${e.clientY - this.dragOffsetY}px`;
      this.updateHoveredTrait(e.clientX, e.clientY);
    }
  }

  private onPointerUp(e: PointerEvent): void {
    if (!this.dragCardId) return;

    const cardId = this.dragCardId;
    const moved = this.dragMoved;
    const dropTraitId = moved ? this.findTraitAtPoint(e.clientX, e.clientY) : null;

    this.cleanupDragVisuals();

    if (moved) {
      if (dropTraitId) {
        this.attemptPin(cardId, dropTraitId, e.clientX, e.clientY);
      } else {
        this.selectedCardId = null;
        this.renderUI();
      }
    } else {
      // Treat as clean tap/click to select
      this.selectCard(cardId);
    }
  }

  private cancelDrag(): void {
    this.cleanupDragVisuals();
  }

  private spawnDragGhost(originEl: HTMLElement, clientX: number, clientY: number): void {
    const rect = originEl.getBoundingClientRect();
    const ghost = originEl.cloneNode(true) as HTMLElement;
    ghost.classList.add('drag-ghost');
    ghost.style.width = `${rect.width}px`;
    ghost.style.left = `${clientX - this.dragOffsetX}px`;
    ghost.style.top = `${clientY - this.dragOffsetY}px`;
    document.body.appendChild(ghost);
    this.dragGhostEl = ghost;
  }

  private highlightDropZones(active: boolean): void {
    const slots = this.uiRoot.querySelectorAll<HTMLElement>('[data-trait-slot]');
    slots.forEach((el) => {
      if (!el.classList.contains('is-pinned')) {
        el.classList.toggle('is-drop-ready', active);
      }
    });
  }

  private findTraitAtPoint(clientX: number, clientY: number): string | null {
    const slots = this.uiRoot.querySelectorAll<HTMLElement>('[data-trait-slot]');
    for (const el of Array.from(slots)) {
      if (el.classList.contains('is-pinned')) continue;
      const r = el.getBoundingClientRect();
      if (clientX >= r.left - 8 && clientX <= r.right + 8 && clientY >= r.top - 8 && clientY <= r.bottom + 8) {
        return el.dataset.traitSlot ?? null;
      }
    }
    return null;
  }

  private updateHoveredTrait(clientX: number, clientY: number): void {
    const hit = this.findTraitAtPoint(clientX, clientY);
    if (hit === this.hoveredTraitId) return;
    this.hoveredTraitId = hit;
    const slots = this.uiRoot.querySelectorAll<HTMLElement>('[data-trait-slot]');
    slots.forEach((el) => {
      el.classList.toggle('is-drag-over', Boolean(hit && el.dataset.traitSlot === hit));
    });
  }

  private cleanupDragVisuals(): void {
    if (this.dragGhostEl) {
      this.dragGhostEl.remove();
      this.dragGhostEl = null;
    }
    if (this.dragOriginEl) {
      this.dragOriginEl.classList.remove('is-dragging-origin');
      this.dragOriginEl = null;
    }
    this.highlightDropZones(false);
    const slots = this.uiRoot.querySelectorAll<HTMLElement>('[data-trait-slot]');
    slots.forEach((el) => el.classList.remove('is-drag-over'));
    this.dragCardId = null;
    this.dragMoved = false;
    this.hoveredTraitId = null;
  }

  // ---- Rendering ----

  private renderUI(): void {
    if (this.screen === 'title') {
      this.renderTitleScreen();
    } else if (this.screen === 'select') {
      this.renderFileSelect();
    } else {
      this.renderDeskScreen();
    }
  }

  private renderStars(count: number, max = 3): string {
    let out = '';
    for (let i = 0; i < max; i++) {
      out += `<span class="star ${i < count ? 'is-lit' : ''}" aria-hidden="true">★</span>`;
    }
    return out;
  }

  private renderTitleScreen(): void {
    const totalStars = Object.values(this.save.records).reduce((acc, r) => acc + (r.bestStars || 0), 0);
    const maxStars = CHARACTER_FILES.length * 3;
    const completedCount = Object.values(this.save.records).filter((r) => r.completed).length;

    this.uiRoot.innerHTML = `
      <div class="screen-overlay title-screen">
        <div class="top-utility-row">
          <div class="agency-pill">
            <span class="pill-dot"></span>
            <span>${completedCount}/${CHARACTER_FILES.length} Files Approved · ${totalStars}/${maxStars} ★</span>
          </div>
          <button class="icon-btn" data-action="mute" aria-label="Toggle sound">
            ${this.audio.isMuted() ? '🔇 Muted' : '🔊 Sound'}
          </button>
        </div>

        <div class="title-center">
          <div class="polaroid-fan" aria-hidden="true">
            <div class="mini-polaroid tilt-left">
              <div class="mini-photo"><img src="assets/portraits/pippa.png" alt="" /></div>
              <div class="mini-caption">Pippa Quill</div>
            </div>
            <div class="mini-polaroid tilt-center">
              <div class="mini-photo"><img src="assets/portraits/mira.png" alt="" /></div>
              <div class="mini-caption">Mira Tidecaller</div>
            </div>
            <div class="mini-polaroid tilt-right">
              <div class="mini-photo"><img src="assets/portraits/otto.png" alt="" /></div>
              <div class="mini-caption">Otto Gearhart</div>
            </div>
          </div>

          <div class="playbill-card">
            <div class="playbill-eyebrow">LITERARY CASTING AGENCY</div>
            <h1 class="playbill-title">Backstage Trait Desk</h1>
            <p class="playbill-hint">
              Pin direct quote &amp; action script cards onto each hero’s Trait Badges to approve their casting portfolio!
            </p>
            <div class="title-actions">
              <button class="btn-primary" data-action="play-start">Play</button>
              <button class="btn-secondary" data-action="open-files">Casting Files</button>
            </div>
          </div>
        </div>
      </div>
    `;

    this.uiRoot.querySelector('[data-action="play-start"]')?.addEventListener('click', () => {
      this.startNextPlayableFile();
    });
    this.uiRoot.querySelector('[data-action="open-files"]')?.addEventListener('click', () => {
      this.openFileSelect();
    });
    this.uiRoot.querySelector('[data-action="mute"]')?.addEventListener('click', () => {
      this.toggleMute();
    });
  }

  private renderFileSelect(): void {
    const totalStars = Object.values(this.save.records).reduce((acc, r) => acc + (r.bestStars || 0), 0);
    const maxStars = CHARACTER_FILES.length * 3;

    const cardsHtml = CHARACTER_FILES.map((file, idx) => {
      const unlocked = idx < this.save.unlockedCount;
      const rec = this.save.records[file.id];
      const stars = rec?.bestStars ?? 0;
      const grade = rec?.bestGrade;

      return `
        <button
          class="file-card ${unlocked ? 'is-unlocked' : 'is-locked'} ${rec?.completed ? 'is-complete' : ''}"
          data-open-file="${idx}"
          ${unlocked ? '' : 'disabled'}
        >
          <div class="file-tab-row">
            <span class="file-num">FILE #${file.fileNumber}</span>
            ${grade ? `<span class="grade-chip grade-${grade}">${grade}</span>` : `<span class="diff-chip">${file.traits.length} Traits</span>`}
          </div>
          <div class="file-polaroid">
            <img src="${file.portraitPath}" alt="${file.name}" />
            ${unlocked ? '' : '<div class="lock-veil">🔒 Locked</div>'}
          </div>
          <div class="file-name">${file.name}</div>
          <div class="file-role">${file.roleTitle}</div>
          <div class="file-stars">${this.renderStars(stars)}</div>
        </button>
      `;
    }).join('');

    this.uiRoot.innerHTML = `
      <div class="screen-overlay select-screen">
        <div class="hud-bar">
          <div class="hud-left">
            <button class="btn-ghost" data-action="go-title">← Title</button>
            <div class="hud-title">Casting Portfolio Board</div>
          </div>
          <div class="hud-right">
            <div class="agency-pill">★ ${totalStars} / ${maxStars} · Score ${this.totalScore}</div>
            <button class="icon-btn" data-action="mute">${this.audio.isMuted() ? '🔇' : '🔊'}</button>
          </div>
        </div>

        <div class="file-grid-wrap">
          <div class="file-grid">${cardsHtml}</div>
          <p class="select-subnote">Approve each hero’s portfolio with evidence to unlock the next casting file!</p>
        </div>
      </div>
    `;

    this.uiRoot.querySelector('[data-action="go-title"]')?.addEventListener('click', () => this.goTitle());
    this.uiRoot.querySelector('[data-action="mute"]')?.addEventListener('click', () => this.toggleMute());
    this.uiRoot.querySelectorAll<HTMLElement>('[data-open-file]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.openFile);
        if (Number.isFinite(idx) && idx < this.save.unlockedCount) {
          this.startFile(idx);
        }
      });
    });
  }

  private renderDeskScreen(): void {
    const file = this.getActiveFile();
    const pinnedCount = Object.keys(this.pinnedByTrait).length;
    const isLowClock = this.timeRemaining <= LOW_TIME_THRESHOLD;
    const remainingCards = this.shuffledCards.filter((c) => !this.usedCardIds.has(c.id));

    const traitsHtml = file.traits
      .map((trait, idx) => {
        const pinnedCard = this.pinnedByTrait[trait.id];
        const isReady = Boolean(this.selectedCardId && !pinnedCard && this.screen === 'playing');
        const hotkey = ['Q', 'W', 'E'][idx] ?? '';
        return `
          <div
            class="trait-slot ${pinnedCard ? 'is-pinned' : ''} ${isReady ? 'is-drop-ready' : ''}"
            data-trait-slot="${trait.id}"
            style="--trait-accent: ${trait.color}"
            role="button"
            tabindex="0"
            aria-label="Trait badge ${trait.label}"
          >
            <div class="trait-header">
              <span class="trait-badge-pill">${trait.label}</span>
              <span class="trait-tagline">${trait.tagline}</span>
              ${!pinnedCard && !this.isCoarsePointer ? `<span class="key-hint">${hotkey}</span>` : ''}
            </div>
            ${
              pinnedCard
                ? `
                  <div class="pinned-evidence">
                    <span class="pushpin" aria-hidden="true"></span>
                    <div class="pinned-meta">
                      <span class="kind-tag kind-${pinnedCard.kind}">${pinnedCard.kind === 'dialogue' ? 'QUOTE' : 'ACTION'}</span>
                      <span class="verified-tag">✓ Verified</span>
                    </div>
                    <p class="pinned-text">${pinnedCard.text}</p>
                  </div>
                `
                : `
                  <div class="slot-placeholder">
                    ${isReady ? 'Tap here to pin selected card!' : 'Drop or tap evidence card here'}
                  </div>
                `
            }
          </div>
        `;
      })
      .join('');

    const cardsHtml = remainingCards
      .map((card, idx) => {
        const isSelected = this.selectedCardId === card.id;
        return `
          <div
            class="evidence-card ${isSelected ? 'is-selected' : ''}"
            data-evidence-card="${card.id}"
            role="button"
            tabindex="0"
          >
            <div class="card-top-row">
              <span class="kind-tag kind-${card.kind}">${card.kind === 'dialogue' ? 'DIALOGUE QUOTE' : 'STAGE ACTION'}</span>
              ${!this.isCoarsePointer ? `<span class="key-hint">${idx + 1}</span>` : ''}
            </div>
            <p class="card-text">${card.text}</p>
          </div>
        `;
      })
      .join('');

    const showStamp = this.screen === 'approved';
    const approvedModalHtml =
      this.screen === 'approved' && this.showApprovedModal && this.lastResult
        ? this.buildApprovedModalHtml(file, this.lastResult)
        : '';
    const timeoutModalHtml = this.screen === 'timeout' ? this.buildTimeoutModalHtml(file) : '';

    this.uiRoot.innerHTML = `
      <div class="screen-overlay desk-screen">
        <header class="hud-bar">
          <div class="hud-left">
            <button class="btn-ghost" data-action="open-files">← Files</button>
            <div class="hud-file-tag">File #${file.fileNumber}/${CHARACTER_FILES.length} · ${file.difficultyLabel}</div>
          </div>

          <div class="hud-center">
            <div class="hud-stat clock-stat ${isLowClock ? 'is-low' : ''}" data-clock-wrap>
              <span class="stat-label">STUDIO CLOCK</span>
              <span class="stat-val" data-clock>${formatClock(this.timeRemaining)}</span>
            </div>
            <div class="hud-stat">
              <span class="stat-label">BADGES</span>
              <span class="stat-val">${pinnedCount} / ${file.traits.length}</span>
            </div>
            <div class="hud-stat">
              <span class="stat-label">SCORE</span>
              <span class="stat-val">${this.score}</span>
            </div>
          </div>

          <div class="hud-right">
            <button class="icon-btn" data-action="mute" aria-label="Toggle audio">
              ${this.audio.isMuted() ? '🔇' : '🔊'}
            </button>
          </div>
        </header>

        <main class="desk-workspace">
          <section class="portfolio-column">
            <div class="portfolio-sheet">
              <div class="portfolio-header">
                <div class="polaroid-frame">
                  <div class="polaroid-well">
                    <img src="${file.portraitPath}" alt="${file.name}" />
                  </div>
                  <div class="polaroid-name">${file.name}</div>
                </div>
                <div class="portfolio-bio">
                  <div class="portfolio-kicker">CASTING PORTFOLIO · #0${file.fileNumber}</div>
                  <h2 class="portfolio-name">${file.name}</h2>
                  <div class="portfolio-story">“${file.storyTitle}” · ${file.roleTitle}</div>
                  <p class="portfolio-synopsis">${file.synopsis}</p>
                </div>
              </div>

              <div class="traits-list">
                ${traitsHtml}
              </div>

              <div class="portfolio-footer">
                <span>BACKSTAGE LITERARY CASTING AGENCY</span>
                <span class="status-pill ${showStamp ? 'is-approved' : ''}">
                  ${showStamp ? '✓ SEALED & APPROVED' : `PENDING · ${pinnedCount}/${file.traits.length} VERIFIED`}
                </span>
              </div>

              ${showStamp ? '<div class="approved-stamp" aria-label="Approved">APPROVED</div>' : ''}
            </div>
          </section>

          <section class="tray-column">
            <div class="script-tray">
              <div class="tray-header">
                <div>
                  <h3 class="tray-title">Script Evidence Cards</h3>
                  <div class="tray-subtitle">Match quotes &amp; actions to prove each trait</div>
                </div>
                <span class="tray-count">${remainingCards.length} left</span>
              </div>

              <div class="feedback-bar feedback-${this.feedbackKind}" role="status">
                ${this.feedbackText}
              </div>

              <div class="cards-stack">
                ${
                  remainingCards.length > 0
                    ? cardsHtml
                    : '<div class="tray-empty">All needed evidence has been pinned!</div>'
                }
              </div>
            </div>
          </section>
        </main>

        ${approvedModalHtml}
        ${timeoutModalHtml}
      </div>
    `;

    // Bind controls
    this.uiRoot.querySelector('[data-action="open-files"]')?.addEventListener('click', () => this.openFileSelect());
    this.uiRoot.querySelector('[data-action="mute"]')?.addEventListener('click', () => this.toggleMute());

    // Bind Trait Slot tap/click (for click-to-pin)
    this.uiRoot.querySelectorAll<HTMLElement>('[data-trait-slot]').forEach((slotEl) => {
      const traitId = slotEl.dataset.traitSlot;
      if (!traitId) return;
      slotEl.addEventListener('click', () => {
        if (this.selectedCardId && !this.pinnedByTrait[traitId]) {
          this.attemptPin(this.selectedCardId, traitId);
        }
      });
    });

    // Bind Evidence Cards (pointer drag + tap select)
    this.uiRoot.querySelectorAll<HTMLElement>('[data-evidence-card]').forEach((cardEl) => {
      const cardId = cardEl.dataset.evidenceCard;
      if (!cardId) return;
      cardEl.addEventListener('pointerdown', (e) => this.onCardPointerDown(e, cardId, cardEl));
    });

    // Bind Modal buttons
    this.uiRoot.querySelector('[data-action="next-file"]')?.addEventListener('click', () => {
      const nextIdx = (this.activeFileIndex + 1) % CHARACTER_FILES.length;
      this.startFile(nextIdx);
    });
    this.uiRoot.querySelector('[data-action="retry-file"]')?.addEventListener('click', () => {
      this.startFile(this.activeFileIndex);
    });
    this.uiRoot.querySelector('[data-action="modal-files"]')?.addEventListener('click', () => {
      this.openFileSelect();
    });
  }

  private buildApprovedModalHtml(file: CharacterFileDef, result: ActiveRoundResult): string {
    const hasNext = this.activeFileIndex < CHARACTER_FILES.length - 1;
    const nextFile = hasNext ? CHARACTER_FILES[this.activeFileIndex + 1] : null;
    const praise =
      result.grade === 'S'
        ? 'Casting Gem! Flawless literary eye!'
        : result.grade === 'A'
          ? 'Stellar Casting Call!'
          : 'Portfolio Approved!';

    return `
      <div class="modal-backdrop">
        <div class="result-modal">
          <div class="result-seal grade-${result.grade}">${result.grade}</div>
          <h2 class="result-title">${praise}</h2>
          <p class="result-sub">${file.name}’s portfolio is officially approved for the stage.</p>
          <div class="result-stars">${this.renderStars(result.stars)}</div>

          <div class="result-stats">
            <div><span>Score</span><strong>${result.score}</strong></div>
            <div><span>Time Left</span><strong>${formatClock(result.timeRemaining)}</strong></div>
            <div><span>Mistakes</span><strong>${result.mistakes}</strong></div>
          </div>

          ${
            result.unlockedNext && nextFile
              ? `<div class="unlock-banner">★ Unlocked File #${nextFile.fileNumber}: ${nextFile.name}!</div>`
              : !hasNext
                ? `<div class="unlock-banner">🎭 All 5 Storybook Heroes Approved! Bravo, Director!</div>`
                : ''
          }

          <div class="modal-actions">
            ${
              hasNext
                ? `<button class="btn-primary" data-action="next-file">Next File →</button>`
                : `<button class="btn-primary" data-action="modal-files">Casting Board</button>`
            }
            <button class="btn-secondary" data-action="retry-file">Replay</button>
            ${hasNext ? `<button class="btn-ghost-dark" data-action="modal-files">All Files</button>` : ''}
          </div>
        </div>
      </div>
    `;
  }

  private buildTimeoutModalHtml(file: CharacterFileDef): string {
    return `
      <div class="modal-backdrop">
        <div class="result-modal is-timeout">
          <div class="timeout-icon">⏰</div>
          <h2 class="result-title">Curtain Call — Time’s Up!</h2>
          <p class="result-sub">
            The studio clock ran out before ${file.name}’s traits were all backed by evidence. Give it another take!
          </p>
          <div class="modal-actions">
            <button class="btn-primary" data-action="retry-file">Try Again</button>
            <button class="btn-secondary" data-action="modal-files">All Files</button>
          </div>
        </div>
      </div>
    `;
  }

  // ---- Public GameHandle for pf-playtest & debugging ----

  public getHandle(): GameHandle {
    const self = this;
    return {
      get state(): PublicGameState {
        const file = self.getActiveFile();
        const mappedScreen: 'title' | 'playing' | 'gameover' =
          self.screen === 'title' || self.screen === 'select'
            ? 'title'
            : self.screen === 'timeout'
              ? 'gameover'
              : 'playing';
        return {
          screen: mappedScreen,
          uiScreen: self.screen,
          score: self.screen === 'playing' || self.screen === 'approved' ? self.score : self.totalScore,
          lives: Math.max(0, MAX_LIVES_DISPLAY - self.mistakes),
          player: {
            fileIndex: self.activeFileIndex,
            fileName: file.name,
            pinnedCount: Object.keys(self.pinnedByTrait).length,
            totalTraits: file.traits.length,
            timeRemaining: Math.round(self.timeRemaining * 100) / 100,
            mistakes: self.mistakes,
          },
          unlockedCount: self.save.unlockedCount,
          muted: self.audio.isMuted(),
        };
      },
      sim(seconds: number): void {
        const total = Math.max(0, seconds);
        const dt = 1 / 60;
        let elapsed = 0;
        while (elapsed < total) {
          const stepDt = Math.min(dt, total - elapsed);
          self.step(stepDt);
          elapsed += stepDt;
        }
        self.fx.render();
      },
      pause(): void {
        self.paused = true;
      },
      resume(): void {
        self.paused = false;
      },
      startGame(fileIndex?: number): void {
        if (typeof fileIndex === 'number') {
          self.startFile(fileIndex);
        } else {
          self.startNextPlayableFile();
        }
      },
      openFileSelect(): void {
        self.openFileSelect();
      },
      pinEvidence(cardId: string, traitId: string): boolean {
        return self.attemptPin(cardId, traitId);
      },
    };
  }

  public dispose(): void {
    this.clearPendingTimers();
    if (this.rafId) window.cancelAnimationFrame(this.rafId);
    this.unsubscribeAutoSave?.();
    this.fx.dispose();
  }
}
