import { SCENE_LEVELS, SENSE_META } from '../data/scenes';
import type { SceneLevelData, SenseType, WordChip } from '../types';

export interface StudioUICallbacks {
  onStartGame: () => void;
  onAttemptPlace: (chipId: string, slotId: string) => {
    ok: boolean;
    reason?: string;
  };
  onPickupChip: () => void;
  onNextScene: () => void;
  onReplayAll: () => void;
  onToggleMute: () => void;
  onSelectionChange: (selectedChipId: string | null, draggingChipId: string | null) => void;
}

const SENSE_ICONS: Record<SenseType, string> = {
  sight:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M1 12s4-7 11-7 11 7 11 7-4 7-11 7S1 12 1 12z"/><circle cx="12" cy="12" r="3"/></svg>',
  sound:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/><path d="M15.5 8.5a5 5 0 0 1 0 7"/></svg>',
  smell:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 19c0-3 2-3 2-6s-2-3-2-6"/><path d="M14 19c0-3 2-3 2-6s-2-3-2-6"/></svg>',
  taste:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 2l2.4 7.2H22l-6 4.4 2.3 7.2L12 16.5l-6.3 4.3 2.3-7.2-6-4.4h7.6z"/></svg>',
  touch:
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M18 11V6a2 2 0 0 0-4 0v4"/><path d="M14 10V4a2 2 0 0 0-4 0v6"/><path d="M10 10V5a2 2 0 0 0-4 0v9"/><path d="M6 14a6 6 0 0 0 12 0v-3"/></svg>',
};

const ALL_SENSES: SenseType[] = ['sight', 'sound', 'smell', 'taste', 'touch'];

export class StudioUI {
  private callbacks: StudioUICallbacks;
  private currentLevel: SceneLevelData = SCENE_LEVELS[0];
  private filledSlots = new Map<string, WordChip>();
  private selectedChipId: string | null = null;

  // Drag state
  private draggingChip: WordChip | null = null;
  private dragPointerId: number | null = null;
  private dragStartX = 0;
  private dragStartY = 0;
  private dragMoved = false;
  private hoveredSlotEl: HTMLElement | null = null;

  // DOM refs
  private titleOverlay = document.getElementById('title-overlay')!;
  private titleSenses = document.getElementById('title-senses')!;
  private startBtn = document.getElementById('start-btn') as HTMLButtonElement;
  private studioUi = document.getElementById('studio-ui')!;
  private victoryOverlay = document.getElementById('victory-overlay')!;
  private hudSceneStep = document.getElementById('hud-scene-step')!;
  private hudSceneTitle = document.getElementById('hud-scene-title')!;
  private hudSenses = document.getElementById('hud-senses')!;
  private hudScore = document.getElementById('hud-score')!;
  private muteBtn = document.getElementById('mute-btn')!;
  private muteIconOn = document.getElementById('mute-icon-on')!;
  private muteIconOff = document.getElementById('mute-icon-off')!;
  private draftParagraph = document.getElementById('draft-paragraph')!;
  private draftHelper = document.getElementById('draft-helper')!;
  private wordPalette = document.getElementById('word-palette')!;
  private hintToast = document.getElementById('hint-toast')!;
  private celebrationBar = document.getElementById('celebration-bar')!;
  private celebrationTitle = document.getElementById('celebration-title')!;
  private celebrationSub = document.getElementById('celebration-sub')!;
  private nextSceneBtn = document.getElementById('next-scene-btn') as HTMLButtonElement;
  private replayBtn = document.getElementById('replay-btn') as HTMLButtonElement;
  private vicScore = document.getElementById('vic-score')!;
  private vicScenes = document.getElementById('vic-scenes')!;
  private vicBest = document.getElementById('vic-best')!;
  private dragGhost = document.getElementById('drag-ghost')!;

  private hintTimer: number | null = null;

  constructor(callbacks: StudioUICallbacks) {
    this.callbacks = callbacks;
    this.renderTitleSenses();
    this.updateHelperCopy();
    this.bindGlobalEvents();
  }

  public setReady(): void {
    this.startBtn.disabled = false;
    this.startBtn.textContent = 'Start Painting';
  }

  public showTitle(): void {
    this.titleOverlay.classList.remove('hidden');
    this.studioUi.classList.add('hidden');
    this.victoryOverlay.classList.add('hidden');
  }

  public showStudio(): void {
    this.titleOverlay.classList.add('hidden');
    this.victoryOverlay.classList.add('hidden');
    this.studioUi.classList.remove('hidden');
  }

  public showVictory(score: number, completedCount: number, totalCount: number, bestScore: number): void {
    this.celebrationBar.classList.remove('visible');
    this.vicScore.textContent = String(score);
    this.vicScenes.textContent = `${completedCount}/${totalCount}`;
    this.vicBest.textContent = String(bestScore);
    this.victoryOverlay.classList.remove('hidden');
  }

  public setScore(score: number): void {
    this.hudScore.textContent = `★ ${score}`;
  }

  public setMuted(muted: boolean): void {
    this.muteIconOn.style.display = muted ? 'none' : 'block';
    this.muteIconOff.style.display = muted ? 'block' : 'none';
    this.muteBtn.setAttribute('aria-pressed', muted ? 'true' : 'false');
  }

  public renderScene(level: SceneLevelData, index: number, total: number): void {
    this.currentLevel = level;
    this.filledSlots.clear();
    this.selectedChipId = null;
    this.draggingChip = null;
    this.hideDragGhost();
    this.celebrationBar.classList.remove('visible');
    this.hideHint();

    this.hudSceneStep.textContent = `Scene ${index + 1}/${total}`;
    this.hudSceneTitle.textContent = level.title;

    // Render 5 HUD sense pips
    this.hudSenses.innerHTML = '';
    for (const sense of ALL_SENSES) {
      const meta = SENSE_META[sense];
      const pip = document.createElement('span');
      pip.className = 'hud-sense-pip';
      pip.dataset.sense = sense;
      pip.style.setProperty('--sense-color', meta.color);
      pip.style.setProperty('--sense-bg', meta.bgSoft);
      pip.style.setProperty('--sense-border', meta.border);
      pip.innerHTML = `<span style="display:inline-flex;width:13px;height:13px">${SENSE_ICONS[sense]}</span><span class="pip-label">${meta.label}</span>`;
      this.hudSenses.appendChild(pip);
    }

    // Render draft paragraph with highlighted vague slots
    this.draftParagraph.innerHTML = '';
    for (const seg of level.segments) {
      if (seg.type === 'text' && seg.text) {
        this.draftParagraph.appendChild(document.createTextNode(seg.text));
      } else if (seg.type === 'slot' && seg.slotId) {
        const slot = level.slots.find((s) => s.id === seg.slotId);
        if (!slot) continue;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'word-slot';
        btn.dataset.slotId = slot.id;
        btn.dataset.sense = slot.sense;
        btn.textContent = slot.vagueWord;
        btn.setAttribute('aria-label', `Replace vague word ${slot.vagueWord}`);
        btn.addEventListener('click', () => this.handleSlotClick(slot.id));
        this.draftParagraph.appendChild(btn);
      }
    }

    // Render sensory word palette chips
    this.wordPalette.innerHTML = '';
    for (const chip of level.chips) {
      const meta = SENSE_META[chip.sense];
      const el = document.createElement('div');
      el.className = 'word-chip';
      el.role = 'listitem';
      el.tabIndex = 0;
      el.dataset.chipId = chip.id;
      el.style.setProperty('--sense-color', meta.color);
      el.style.setProperty('--sense-bg', meta.bgSoft);
      el.style.setProperty('--sense-border', meta.border);
      el.innerHTML = `
        <span class="chip-badge">${SENSE_ICONS[chip.sense]}<span>${meta.label}</span></span>
        <span class="chip-text">${chip.label}</span>
      `;
      el.addEventListener('pointerdown', (e) => this.handleChipPointerDown(e, chip, el));
      el.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this.toggleSelectChip(chip.id);
        }
      });
      this.wordPalette.appendChild(el);
    }

    this.callbacks.onSelectionChange(null, null);
  }

  public markSlotFilled(slotId: string, chip: WordChip): void {
    this.filledSlots.set(slotId, chip);
    const meta = SENSE_META[chip.sense];

    const slotEl = this.draftParagraph.querySelector<HTMLElement>(`[data-slot-id="${slotId}"]`);
    if (slotEl) {
      slotEl.classList.remove('ready-target', 'drop-hover', 'wobble');
      slotEl.classList.add('filled');
      slotEl.style.setProperty('--sense-color', meta.color);
      slotEl.style.setProperty('--sense-bg', meta.bgSoft);
      slotEl.style.setProperty('--sense-border', meta.border);
      slotEl.textContent = chip.label;
    }

    const chipEl = this.wordPalette.querySelector<HTMLElement>(`[data-chip-id="${chip.id}"]`);
    if (chipEl) {
      chipEl.classList.remove('selected', 'dragging-source');
      chipEl.classList.add('used');
    }

    const pip = this.hudSenses.querySelector<HTMLElement>(`[data-sense="${chip.sense}"]`);
    if (pip) {
      pip.classList.add('unlocked');
    }

    if (this.selectedChipId === chip.id) {
      this.selectedChipId = null;
    }
    this.refreshSlotReadyPulse();
    this.callbacks.onSelectionChange(this.selectedChipId, null);
  }

  public showMismatchFeedback(chipId: string, slotId: string, hintText: string): void {
    const slotEl = this.draftParagraph.querySelector<HTMLElement>(`[data-slot-id="${slotId}"]`);
    if (slotEl) {
      slotEl.classList.remove('wobble');
      void slotEl.offsetWidth;
      slotEl.classList.add('wobble');
      window.setTimeout(() => slotEl.classList.remove('wobble'), 460);
    }

    const chipEl = this.wordPalette.querySelector<HTMLElement>(`[data-chip-id="${chipId}"]`);
    if (chipEl) {
      chipEl.classList.remove('bounce-back');
      void chipEl.offsetWidth;
      chipEl.classList.add('bounce-back');
      window.setTimeout(() => chipEl.classList.remove('bounce-back'), 480);
    }

    this.showHint(hintText);
  }

  public showCelebration(isLastScene: boolean): void {
    this.hideHint();
    this.celebrationTitle.textContent = isLastScene
      ? 'Final Masterpiece Complete!'
      : 'Watercolor Masterpiece!';
    this.celebrationSub.textContent = 'Every sense is glowing across your painting.';
    this.nextSceneBtn.textContent = isLastScene ? 'View Gallery →' : 'Next Scene →';
    this.celebrationBar.classList.add('visible');
  }

  public showHint(message: string): void {
    this.hintToast.textContent = message;
    this.hintToast.classList.add('visible');
    if (this.hintTimer !== null) {
      window.clearTimeout(this.hintTimer);
    }
    this.hintTimer = window.setTimeout(() => {
      this.hideHint();
    }, 3800);
  }

  public hideHint(): void {
    this.hintToast.classList.remove('visible');
    if (this.hintTimer !== null) {
      window.clearTimeout(this.hintTimer);
      this.hintTimer = null;
    }
  }

  private renderTitleSenses(): void {
    this.titleSenses.innerHTML = '';
    for (const sense of ALL_SENSES) {
      const meta = SENSE_META[sense];
      const pill = document.createElement('span');
      pill.className = 'sense-tag-pill';
      pill.style.color = meta.color;
      pill.style.background = meta.bgSoft;
      pill.style.borderColor = meta.border;
      pill.innerHTML = `<span style="display:inline-flex;width:13px;height:13px">${SENSE_ICONS[sense]}</span><span>${meta.label}</span>`;
      this.titleSenses.appendChild(pill);
    }
  }

  private updateHelperCopy(): void {
    const coarse = window.matchMedia?.('(pointer: coarse)').matches;
    this.draftHelper.textContent = coarse
      ? 'Drag or tap a sensory phrase into a glowing blank'
      : 'Drag or click a sensory phrase to upgrade each glowing blank';
  }

  private bindGlobalEvents(): void {
    this.startBtn.addEventListener('click', () => this.callbacks.onStartGame());
    this.nextSceneBtn.addEventListener('click', () => this.callbacks.onNextScene());
    this.replayBtn.addEventListener('click', () => this.callbacks.onReplayAll());
    this.muteBtn.addEventListener('click', () => this.callbacks.onToggleMute());

    window.addEventListener('pointermove', (e) => this.handlePointerMove(e));
    window.addEventListener('pointerup', (e) => this.handlePointerUp(e));
    window.addEventListener('pointercancel', (e) => this.handlePointerUp(e));

    window.addEventListener('keydown', (e) => {
      if (e.key === 'm' || e.key === 'M') {
        this.callbacks.onToggleMute();
      } else if (e.key === 'Escape' && this.selectedChipId) {
        this.selectedChipId = null;
        this.refreshChipSelectionClasses();
        this.refreshSlotReadyPulse();
        this.callbacks.onSelectionChange(null, null);
      }
    });
  }

  private handleChipPointerDown(e: PointerEvent, chip: WordChip, el: HTMLElement): void {
    if (el.classList.contains('used')) return;
    e.preventDefault();
    this.callbacks.onPickupChip();

    this.draggingChip = chip;
    this.dragPointerId = e.pointerId;
    this.dragStartX = e.clientX;
    this.dragStartY = e.clientY;
    this.dragMoved = false;
  }

  private handlePointerMove(e: PointerEvent): void {
    if (!this.draggingChip || e.pointerId !== this.dragPointerId) return;

    const dx = e.clientX - this.dragStartX;
    const dy = e.clientY - this.dragStartY;
    if (!this.dragMoved && Math.hypot(dx, dy) > 8) {
      this.dragMoved = true;
      this.showDragGhost(this.draggingChip, e.clientX, e.clientY);
      const srcEl = this.wordPalette.querySelector<HTMLElement>(`[data-chip-id="${this.draggingChip.id}"]`);
      srcEl?.classList.add('dragging-source');
      this.refreshSlotReadyPulse(true);
      this.callbacks.onSelectionChange(this.selectedChipId, this.draggingChip.id);
    }

    if (this.dragMoved) {
      this.moveDragGhost(e.clientX, e.clientY);
      this.updateHoveredSlot(e.clientX, e.clientY);
    }
  }

  private handlePointerUp(e: PointerEvent): void {
    if (!this.draggingChip || e.pointerId !== this.dragPointerId) return;

    const chip = this.draggingChip;
    const wasDrag = this.dragMoved;
    this.draggingChip = null;
    this.dragPointerId = null;
    this.dragMoved = false;

    const srcEl = this.wordPalette.querySelector<HTMLElement>(`[data-chip-id="${chip.id}"]`);
    srcEl?.classList.remove('dragging-source');
    this.hideDragGhost();

    const targetSlotId = this.hoveredSlotEl?.dataset.slotId ?? null;
    this.clearHoveredSlot();

    if (wasDrag) {
      if (targetSlotId && !this.filledSlots.has(targetSlotId)) {
        this.attemptPlace(chip.id, targetSlotId);
      }
      this.refreshSlotReadyPulse();
      this.callbacks.onSelectionChange(this.selectedChipId, null);
    } else {
      // Tap/click fallback: toggle chip selection
      this.toggleSelectChip(chip.id);
    }
  }

  private toggleSelectChip(chipId: string): void {
    const chipEl = this.wordPalette.querySelector<HTMLElement>(`[data-chip-id="${chipId}"]`);
    if (!chipEl || chipEl.classList.contains('used')) return;

    this.selectedChipId = this.selectedChipId === chipId ? null : chipId;
    this.refreshChipSelectionClasses();
    this.refreshSlotReadyPulse();
    this.callbacks.onSelectionChange(this.selectedChipId, null);
  }

  private handleSlotClick(slotId: string): void {
    if (this.filledSlots.has(slotId)) return;
    if (!this.selectedChipId) {
      this.showHint('Pick a sensory phrase below, then drag or tap it into this blank!');
      return;
    }
    this.attemptPlace(this.selectedChipId, slotId);
  }

  private attemptPlace(chipId: string, slotId: string): void {
    const res = this.callbacks.onAttemptPlace(chipId, slotId);
    if (!res.ok) {
      this.selectedChipId = null;
      this.refreshChipSelectionClasses();
      this.refreshSlotReadyPulse();
      if (res.reason) {
        this.showMismatchFeedback(chipId, slotId, res.reason);
      }
    }
  }

  private showDragGhost(chip: WordChip, x: number, y: number): void {
    const meta = SENSE_META[chip.sense];
    this.dragGhost.style.setProperty('--sense-color', meta.color);
    this.dragGhost.style.setProperty('--sense-bg', meta.bgSoft);
    this.dragGhost.style.setProperty('--sense-border', meta.border);
    this.dragGhost.innerHTML = `
      <span class="chip-badge">${SENSE_ICONS[chip.sense]}<span>${meta.label}</span></span>
      <span class="chip-text">${chip.label}</span>
    `;
    this.dragGhost.classList.add('active');
    this.moveDragGhost(x, y);
  }

  private moveDragGhost(x: number, y: number): void {
    this.dragGhost.style.transform = `translate(${Math.round(x - 65)}px, ${Math.round(y - 26)}px) rotate(-2deg)`;
  }

  private hideDragGhost(): void {
    this.dragGhost.classList.remove('active');
    this.dragGhost.style.transform = 'translate(-9999px, -9999px)';
  }

  private updateHoveredSlot(clientX: number, clientY: number): void {
    let found: HTMLElement | null = null;
    const slots = this.draftParagraph.querySelectorAll<HTMLElement>('.word-slot:not(.filled)');
    for (const el of slots) {
      const r = el.getBoundingClientRect();
      // Generous 14px drop margin for forgiving kid-friendly drag-and-drop
      if (
        clientX >= r.left - 14 &&
        clientX <= r.right + 14 &&
        clientY >= r.top - 14 &&
        clientY <= r.bottom + 14
      ) {
        found = el;
        break;
      }
    }
    if (found !== this.hoveredSlotEl) {
      this.clearHoveredSlot();
      this.hoveredSlotEl = found;
      this.hoveredSlotEl?.classList.add('drop-hover');
    }
  }

  private clearHoveredSlot(): void {
    this.hoveredSlotEl?.classList.remove('drop-hover');
    this.hoveredSlotEl = null;
  }

  private refreshChipSelectionClasses(): void {
    const chips = this.wordPalette.querySelectorAll<HTMLElement>('.word-chip');
    for (const el of chips) {
      el.classList.toggle('selected', el.dataset.chipId === this.selectedChipId);
    }
  }

  private refreshSlotReadyPulse(forceActive = false): void {
    const active = forceActive || this.selectedChipId !== null;
    const slots = this.draftParagraph.querySelectorAll<HTMLElement>('.word-slot:not(.filled)');
    for (const el of slots) {
      el.classList.toggle('ready-target', active);
    }
  }
}
