import { loadState, saveState, registerAutoSave } from '@pillowfort/web-kit/platform';
import { STORIES } from './stories';
import { studioAudio } from './audio';
import { FxCanvas } from './fxCanvas';
import type {
  BridgeSpec,
  ComicPanel,
  GameDebugState,
  SaveData,
  StoryDefinition,
  TransitionOption,
} from './types';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  highScore: 0,
  completedStories: [],
  completedTwists: [],
  lastStoryIndex: 0,
};

interface BridgeState {
  selectedWord: string | null;
  welded: boolean;
  clashed: boolean;
}

class ComicFlowGame {
  private fx: FxCanvas;
  private save: SaveData = structuredClone(DEFAULT_SAVE);
  private screen: 'title' | 'playing' | 'playback' | 'gameover' = 'title';
  private paused = false;

  private storyIndex = 0;
  private twistActive = false;
  private score = 0;
  private lives = 3;

  // Current story working state
  private slots: (ComicPanel | null)[] = [];
  private tray: ComicPanel[] = [];
  private bridges: BridgeState[] = [];
  private storySolvedOnce = false;
  private twistSolvedOnce = false;

  // Selection & Drag state
  private selectedPanelId: string | null = null;
  private dragState: {
    panel: ComicPanel;
    sourceType: 'tray' | 'slot';
    sourceSlotIndex: number;
    startX: number;
    startY: number;
    moved: boolean;
    pointerId: number;
    sourceEl: HTMLElement | null;
  } | null = null;

  // Active transition picker bridge index
  private activeBridgeIndex: number | null = null;

  // Playback state
  private playbackStep = 0;
  private playbackTimer = 0;
  private playbackAuto = true;
  private playbackRafLast = 0;
  private gamepadScrollCooldown = 0;

  // DOM refs
  private elStoryTabs!: HTMLElement;
  private elStoryTitle!: HTMLElement;
  private elTwistBadge!: HTMLElement;
  private elFeedback!: HTMLElement;
  private elPanelsCount!: HTMLElement;
  private elBridgesCount!: HTMLElement;
  private elScoreVal!: HTMLElement;
  private elTrackViewport!: HTMLElement;
  private elTrackRail!: HTMLElement;
  private elTrackSlider!: HTMLInputElement;
  private elTrayCards!: HTMLElement;
  private elTrayTip!: HTMLElement;
  private elDragGhost!: HTMLElement;
  private elBtnPlayComic!: HTMLButtonElement;
  private elBtnTwist!: HTMLButtonElement;
  private elBtnMute!: HTMLButtonElement;
  private elBtnReset!: HTMLButtonElement;
  private elTitleOverlay!: HTMLElement;

  // Modals
  private elPickerModal!: HTMLElement;
  private elPickerTitle!: HTMLElement;
  private elPickerContext!: HTMLElement;
  private elPickerOptions!: HTMLElement;
  private elPickerHint!: HTMLElement;

  private elTheaterModal!: HTMLElement;
  private elTheaterTitle!: HTMLElement;
  private elTheaterRibbon!: HTMLElement;
  private elTheaterImg!: HTMLImageElement;
  private elTheaterPop!: HTMLElement;
  private elTheaterCaption!: HTMLElement;
  private elTheaterProgress!: HTMLElement;
  private elTheaterActions!: HTMLElement;

  private elTwistModal!: HTMLElement;
  private elTwistModalTitle!: HTMLElement;
  private elTwistModalImg!: HTMLImageElement;
  private elTwistModalDesc!: HTMLElement;

  constructor() {
    const canvas = document.getElementById('fx-canvas') as HTMLCanvasElement;
    this.fx = new FxCanvas(canvas);
    this.bindDom();
    this.bindEvents();
    this.updatePointerCopy();
    this.exposeWindowHandle();
    void this.initSaveAndBoot();
    this.playbackRafLast = performance.now();
    requestAnimationFrame(this.tick);
  }

  private bindDom(): void {
    this.elStoryTabs = document.getElementById('story-tabs')!;
    this.elStoryTitle = document.getElementById('story-title')!;
    this.elTwistBadge = document.getElementById('twist-badge')!;
    this.elFeedback = document.getElementById('feedback-banner')!;
    this.elPanelsCount = document.getElementById('panels-count')!;
    this.elBridgesCount = document.getElementById('bridges-count')!;
    this.elScoreVal = document.getElementById('score-val')!;
    this.elTrackViewport = document.getElementById('track-viewport')!;
    this.elTrackRail = document.getElementById('track-rail')!;
    this.elTrackSlider = document.getElementById('track-slider') as HTMLInputElement;
    this.elTrayCards = document.getElementById('tray-cards')!;
    this.elTrayTip = document.getElementById('tray-tip')!;
    this.elDragGhost = document.getElementById('drag-ghost')!;
    this.elBtnPlayComic = document.getElementById('btn-play-comic') as HTMLButtonElement;
    this.elBtnTwist = document.getElementById('btn-twist') as HTMLButtonElement;
    this.elBtnMute = document.getElementById('btn-mute') as HTMLButtonElement;
    this.elBtnReset = document.getElementById('btn-reset') as HTMLButtonElement;
    this.elTitleOverlay = document.getElementById('title-overlay')!;

    this.elPickerModal = document.getElementById('picker-modal')!;
    this.elPickerTitle = document.getElementById('picker-title')!;
    this.elPickerContext = document.getElementById('picker-context')!;
    this.elPickerOptions = document.getElementById('picker-options')!;
    this.elPickerHint = document.getElementById('picker-hint')!;

    this.elTheaterModal = document.getElementById('theater-modal')!;
    this.elTheaterTitle = document.getElementById('theater-title')!;
    this.elTheaterRibbon = document.getElementById('theater-ribbon')!;
    this.elTheaterImg = document.getElementById('theater-img') as HTMLImageElement;
    this.elTheaterPop = document.getElementById('theater-pop')!;
    this.elTheaterCaption = document.getElementById('theater-caption')!;
    this.elTheaterProgress = document.getElementById('theater-progress')!;
    this.elTheaterActions = document.getElementById('theater-actions')!;

    this.elTwistModal = document.getElementById('twist-modal')!;
    this.elTwistModalTitle = document.getElementById('twist-modal-title')!;
    this.elTwistModalImg = document.getElementById('twist-modal-img') as HTMLImageElement;
    this.elTwistModalDesc = document.getElementById('twist-modal-desc')!;
  }

  private updatePointerCopy(): void {
    const isTouch = window.matchMedia?.('(pointer: coarse)').matches;
    if (isTouch) {
      this.elTrayTip.textContent = 'Drag a panel to a slot, or tap a panel then tap a slot!';
    }
  }

  private async initSaveAndBoot(): Promise<void> {
    try {
      const loaded = await loadState<Partial<SaveData>>('comic_flow_save', DEFAULT_SAVE);
      if (loaded && typeof loaded === 'object') {
        this.save = {
          ...structuredClone(DEFAULT_SAVE),
          ...loaded,
          highScore: Number.isFinite(loaded.highScore) ? Number(loaded.highScore) : 0,
          completedStories: Array.isArray(loaded.completedStories) ? loaded.completedStories : [],
          completedTwists: Array.isArray(loaded.completedTwists) ? loaded.completedTwists : [],
          lastStoryIndex:
            Number.isFinite(loaded.lastStoryIndex) &&
            Number(loaded.lastStoryIndex) >= 0 &&
            Number(loaded.lastStoryIndex) < STORIES.length
              ? Number(loaded.lastStoryIndex)
              : 0,
        };
      }
    } catch {
      this.save = structuredClone(DEFAULT_SAVE);
    }

    this.score = this.save.highScore;
    this.loadStory(this.save.lastStoryIndex, false);
    this.updateMuteLabel();

    registerAutoSave(
      () => ({
        comic_flow_save: {
          ...this.save,
          highScore: Math.max(this.save.highScore, this.score),
          lastStoryIndex: this.storyIndex,
        },
      }),
      { intervalMs: 12000 }
    );
  }

  private persistSave(): void {
    this.save.highScore = Math.max(this.save.highScore, this.score);
    this.save.lastStoryIndex = this.storyIndex;
    void saveState('comic_flow_save', this.save);
  }

  private currentStory(): StoryDefinition {
    return STORIES[this.storyIndex];
  }

  private activePanels(): ComicPanel[] {
    const story = this.currentStory();
    if (!this.twistActive) return story.panels;
    return story.panels.map((p, idx) =>
      idx === story.plotTwist.replaceSlotIndex ? story.plotTwist.twistPanel : p
    );
  }

  private activeBridgeSpec(gapIndex: number): BridgeSpec {
    const story = this.currentStory();
    if (this.twistActive) {
      const override = story.plotTwist.updatedBridges.find((b) => b.gapIndex === gapIndex);
      if (override) return override;
    }
    return story.bridges[gapIndex];
  }

  private bindEvents(): void {
    const startBtn = document.getElementById('btn-start-game')!;
    startBtn.addEventListener('click', () => this.startGame());

    this.elTitleOverlay.addEventListener('click', (e) => {
      if (e.target === this.elTitleOverlay) {
        this.startGame();
      }
    });

    this.elBtnMute.addEventListener('click', () => {
      void studioAudio.unlockAndStart();
      studioAudio.toggleMute();
      this.updateMuteLabel();
      studioAudio.play('click');
    });

    this.elBtnReset.addEventListener('click', () => {
      void studioAudio.unlockAndStart();
      studioAudio.play('click');
      this.loadStory(this.storyIndex, false);
      this.setFeedback('Story reshuffled! Drag panels onto the numbered track in order.', 'neutral');
    });

    this.elBtnPlayComic.addEventListener('click', () => {
      void studioAudio.unlockAndStart();
      this.openPlayback();
    });

    this.elBtnTwist.addEventListener('click', () => {
      void studioAudio.unlockAndStart();
      this.triggerTwist();
    });

    document.getElementById('btn-close-picker')!.addEventListener('click', () => {
      studioAudio.play('click');
      this.closePicker();
    });

    this.elPickerModal.addEventListener('click', (e) => {
      if (e.target === this.elPickerModal) this.closePicker();
    });

    document.getElementById('btn-close-theater')!.addEventListener('click', () => {
      studioAudio.play('click');
      this.closePlayback();
    });

    this.elTheaterModal.addEventListener('click', (e) => {
      if (e.target === this.elTheaterModal) this.closePlayback();
    });

    document.getElementById('btn-accept-twist')!.addEventListener('click', () => {
      studioAudio.play('click');
      this.elTwistModal.classList.remove('open');
      this.scrollSlotIntoView(this.currentStory().plotTwist.replaceSlotIndex);
    });

    // Number-line slider & scroll arrows
    this.elTrackSlider.addEventListener('input', () => {
      const maxScroll = Math.max(0, this.elTrackViewport.scrollWidth - this.elTrackViewport.clientWidth);
      const pct = Number(this.elTrackSlider.value) / 100;
      this.elTrackViewport.scrollLeft = maxScroll * pct;
    });

    this.elTrackViewport.addEventListener('scroll', () => {
      this.syncSliderFromScroll();
    });

    document.getElementById('btn-scroll-left')!.addEventListener('click', () => {
      studioAudio.play('click', { volume: 0.5 });
      this.elTrackViewport.scrollBy({ left: -260, behavior: 'smooth' });
    });

    document.getElementById('btn-scroll-right')!.addEventListener('click', () => {
      studioAudio.play('click', { volume: 0.5 });
      this.elTrackViewport.scrollBy({ left: 260, behavior: 'smooth' });
    });

    // Global pointer handlers for drag-and-drop
    window.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerup', this.onPointerUp);
    window.addEventListener('pointercancel', this.onPointerUp);

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      if (this.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.startGame();
        return;
      }
      if (e.key === 'Escape') {
        if (this.elPickerModal.classList.contains('open')) this.closePicker();
        else if (this.elTheaterModal.classList.contains('open')) this.closePlayback();
        else if (this.elTwistModal.classList.contains('open')) this.elTwistModal.classList.remove('open');
        return;
      }
      if (this.screen === 'playing') {
        if (e.key === 'ArrowLeft') {
          this.elTrackViewport.scrollBy({ left: -220, behavior: 'smooth' });
        } else if (e.key === 'ArrowRight') {
          this.elTrackViewport.scrollBy({ left: 220, behavior: 'smooth' });
        }
      }
    });

    window.addEventListener('resize', () => this.syncSliderFromScroll());
  }

  private startGame(): void {
    void studioAudio.unlockAndStart();
    studioAudio.play('click');
    this.screen = 'playing';
    document.body.classList.remove('on-title');
    this.elTitleOverlay.classList.add('hidden');
    this.syncSliderFromScroll();
    this.updateWindowState();
  }

  private updateMuteLabel(): void {
    this.elBtnMute.textContent = studioAudio.isMuted() ? '🔇 Muted' : '🔊 Sound';
  }

  public loadStory(index: number, withTwist: boolean): void {
    this.storyIndex = Math.max(0, Math.min(STORIES.length - 1, index));
    this.twistActive = withTwist;
    this.selectedPanelId = null;
    this.activeBridgeIndex = null;
    this.closePicker();
    this.closePlayback();

    const story = this.currentStory();
    const panels = this.activePanels();
    this.slots = new Array(panels.length).fill(null);

    // Deterministic deranged shuffle so panels never start already solved
    this.tray = this.derangePanels([...panels], this.storyIndex + 1);
    this.bridges = new Array(panels.length - 1).fill(null).map(() => ({
      selectedWord: null,
      welded: false,
      clashed: false,
    }));

    this.storySolvedOnce = this.save.completedStories.includes(story.id);
    this.twistSolvedOnce = this.save.completedTwists.includes(story.id);

    this.renderAll();
    this.elTrackViewport.scrollLeft = 0;
    this.syncSliderFromScroll();
    this.setFeedback(
      `Story ${this.storyIndex + 1}: Place all ${panels.length} panels in chronological order, then weld the transition bridges!`,
      'neutral'
    );
    this.updateWindowState();
  }

  private derangePanels(list: ComicPanel[], seed: number): ComicPanel[] {
    const arr = [...list];
    let s = seed * 9301 + 49297;
    const rand = () => {
      s = (s * 9301 + 49297) % 233280;
      return s / 233280;
    };
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    // Guarantee not in solved order
    if (arr.every((p, idx) => p.orderIndex === idx) && arr.length > 1) {
      [arr[0], arr[arr.length - 1]] = [arr[arr.length - 1], arr[0]];
    }
    return arr;
  }

  private renderAll(): void {
    this.renderStoryTabs();
    this.renderHeaderAndStats();
    this.renderTrack();
    this.renderTray();
    this.updateWindowState();
  }

  private renderStoryTabs(): void {
    this.elStoryTabs.innerHTML = '';
    STORIES.forEach((story, idx) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'story-tab';
      if (idx === this.storyIndex) btn.classList.add('active');
      const done = this.save.completedStories.includes(story.id);
      if (done) btn.classList.add('done');

      btn.innerHTML = `${story.shortLabel}${done ? ' <span class="check-pip">✓</span>' : ''}`;
      btn.addEventListener('click', () => {
        void studioAudio.unlockAndStart();
        studioAudio.play('click');
        this.loadStory(idx, false);
      });
      this.elStoryTabs.appendChild(btn);
    });
  }

  private getPanelsCorrectCount(): number {
    return this.slots.reduce((acc, p, idx) => acc + (p && p.orderIndex === idx ? 1 : 0), 0);
  }

  private getBridgesWeldedCount(): number {
    return this.bridges.reduce((acc, b) => acc + (b.welded ? 1 : 0), 0);
  }

  private isCompletelySolved(): boolean {
    const total = this.slots.length;
    return this.getPanelsCorrectCount() === total && this.getBridgesWeldedCount() === total - 1;
  }

  private renderHeaderAndStats(): void {
    const story = this.currentStory();
    this.elStoryTitle.textContent = story.title;
    this.elTwistBadge.style.display = this.twistActive ? 'inline-flex' : 'none';

    const correctPanels = this.getPanelsCorrectCount();
    const weldedBridges = this.getBridgesWeldedCount();
    const totalPanels = this.slots.length;
    const totalBridges = this.bridges.length;

    this.elPanelsCount.textContent = `${correctPanels}/${totalPanels}`;
    this.elBridgesCount.textContent = `${weldedBridges}/${totalBridges}`;
    this.elScoreVal.textContent = String(this.score);

    const solved = this.isCompletelySolved();
    this.elBtnPlayComic.disabled = !solved;
    this.elBtnPlayComic.classList.toggle('btn-pulse', solved);
    this.elBtnPlayComic.textContent = this.twistActive ? '▶ Play Twisted Comic!' : '▶ Play Comic!';

    // Show Plot Twist button once base story is solved (or if previously completed) and not currently in twist mode
    const canOfferTwist = !this.twistActive && (solved || this.storySolvedOnce);
    this.elBtnTwist.style.display = canOfferTwist ? 'inline-flex' : 'none';
  }

  private renderTrack(): void {
    const story = this.currentStory();
    this.elTrackRail.innerHTML = '';

    for (let i = 0; i < this.slots.length; i++) {
      const panel = this.slots[i];
      const slotEl = document.createElement('div');
      slotEl.className = 'track-slot';
      slotEl.dataset.slotIndex = String(i);

      const isCorrect = panel !== null && panel.orderIndex === i;
      const isMisplaced = panel !== null && panel.orderIndex !== i;
      if (panel) slotEl.classList.add('filled');
      if (isCorrect) slotEl.classList.add('correct');
      if (isMisplaced) slotEl.classList.add('misplaced');
      if (this.twistActive && i === story.plotTwist.replaceSlotIndex) {
        slotEl.classList.add('twisted-slot');
      }

      const statusText = !panel
        ? 'Drop Panel'
        : isCorrect
          ? this.twistActive && i === story.plotTwist.replaceSlotIndex
            ? '⚡ Twist!'
            : '✓ In Order'
          : '✗ Check Order';

      const badgeRow = document.createElement('div');
      badgeRow.className = 'slot-badge-row';
      badgeRow.innerHTML = `<span class="slot-number">${i + 1}</span><span class="slot-status">${statusText}</span>`;
      slotEl.appendChild(badgeRow);

      if (panel) {
        const cardEl = this.createPanelCardElement(panel, 'slot', i);
        slotEl.appendChild(cardEl);
      } else {
        const emptyEl = document.createElement('div');
        emptyEl.className = 'slot-empty-placeholder';
        emptyEl.innerHTML = `<span style="font-size:22px; opacity:0.65;">＋</span><span>Slot ${i + 1}</span>`;
        slotEl.appendChild(emptyEl);
      }

      slotEl.addEventListener('click', () => {
        if (this.dragState?.moved) return;
        this.handleSlotTap(i);
      });

      this.elTrackRail.appendChild(slotEl);

      // Render transition bridge between slot i and slot i + 1
      if (i < this.bridges.length) {
        const bridge = this.bridges[i];
        const leftOk = this.slots[i] !== null && this.slots[i]!.orderIndex === i;
        const rightOk = this.slots[i + 1] !== null && this.slots[i + 1]!.orderIndex === i + 1;

        const wrap = document.createElement('div');
        wrap.className = 'bridge-wrap';

        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'bridge-btn';
        btn.dataset.bridgeIndex = String(i);
        if (bridge.welded) btn.classList.add('welded');
        else if (bridge.clashed) btn.classList.add('clashed');
        else if (leftOk && rightOk) btn.classList.add('needs-weld');

        const wordLabel = bridge.welded
          ? `★ ${bridge.selectedWord}`
          : bridge.selectedWord
            ? `⚠ ${bridge.selectedWord}`
            : 'Pick Word';
        const subLabel = bridge.welded
          ? 'Welded'
          : leftOk && rightOk
            ? 'Tap to Weld'
            : `${i + 1} → ${i + 2}`;

        btn.innerHTML = `<span>${wordLabel}</span><span class="bridge-sub">${subLabel}</span>`;
        btn.addEventListener('click', (e) => {
          e.stopPropagation();
          void studioAudio.unlockAndStart();
          this.openBridgePicker(i);
        });

        wrap.appendChild(btn);
        this.elTrackRail.appendChild(wrap);
      }
    }
  }

  private renderTray(): void {
    this.elTrayCards.innerHTML = '';
    if (this.tray.length === 0) {
      const msg = document.createElement('div');
      msg.className = 'tray-empty-msg';
      msg.textContent = this.isCompletelySolved()
        ? '🎉 All panels ordered & all transition bridges welded! Hit "Play Comic!" above!'
        : 'All panels are on the track! Swap any out-of-order panels or tap glowing bridges to weld transition words.';
      this.elTrayCards.appendChild(msg);
      return;
    }

    for (const panel of this.tray) {
      const card = this.createPanelCardElement(panel, 'tray', -1);
      this.elTrayCards.appendChild(card);
    }
  }

  private createPanelCardElement(
    panel: ComicPanel,
    sourceType: 'tray' | 'slot',
    sourceSlotIndex: number
  ): HTMLElement {
    const card = document.createElement('div');
    card.className = 'comic-card';
    card.dataset.panelId = panel.id;
    if (this.selectedPanelId === panel.id) {
      card.classList.add('selected');
    }

    card.innerHTML = `
      <div class="panel-art-wrap">
        <img class="panel-art" src="${panel.image}" alt="${panel.caption}" draggable="false" />
        <span class="panel-pop-mini">${panel.actionPop}</span>
      </div>
      <div class="panel-caption">${panel.caption}</div>
    `;

    card.addEventListener('pointerdown', (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      void studioAudio.unlockAndStart();
      this.startPotentialDrag(e, panel, sourceType, sourceSlotIndex, card);
    });

    card.addEventListener('click', (e) => {
      e.stopPropagation();
      if (this.dragState?.moved) return;
      if (sourceType === 'tray') {
        this.handleTrayPanelTap(panel);
      } else {
        this.handleSlotTap(sourceSlotIndex);
      }
    });

    return card;
  }

  /* ==================== DRAG & DROP + TAP-TO-PLACE ==================== */
  private startPotentialDrag(
    e: PointerEvent,
    panel: ComicPanel,
    sourceType: 'tray' | 'slot',
    sourceSlotIndex: number,
    sourceEl: HTMLElement
  ): void {
    // Do not allow dragging the locked Plot Twist panel out of its slot
    if (
      this.twistActive &&
      sourceType === 'slot' &&
      sourceSlotIndex === this.currentStory().plotTwist.replaceSlotIndex
    ) {
      return;
    }

    this.dragState = {
      panel,
      sourceType,
      sourceSlotIndex,
      startX: e.clientX,
      startY: e.clientY,
      moved: false,
      pointerId: e.pointerId,
      sourceEl,
    };
  }

  private onPointerMove = (e: PointerEvent): void => {
    if (!this.dragState || e.pointerId !== this.dragState.pointerId) return;
    const dx = e.clientX - this.dragState.startX;
    const dy = e.clientY - this.dragState.startY;

    if (!this.dragState.moved && Math.hypot(dx, dy) > 8) {
      this.dragState.moved = true;
      this.selectedPanelId = null;
      studioAudio.play('pickup');
      this.dragState.sourceEl?.classList.add('dragging-source');
      this.elDragGhost.innerHTML = `
        <div class="panel-art-wrap">
          <img class="panel-art" src="${this.dragState.panel.image}" alt="" />
          <span class="panel-pop-mini">${this.dragState.panel.actionPop}</span>
        </div>
        <div class="panel-caption">${this.dragState.panel.caption}</div>
      `;
      this.elDragGhost.style.display = 'flex';
    }

    if (this.dragState.moved) {
      this.elDragGhost.style.left = `${e.clientX}px`;
      this.elDragGhost.style.top = `${e.clientY}px`;
      this.highlightDropTarget(e.clientX, e.clientY);

      // Auto-pan track when dragging near left/right edges
      const rect = this.elTrackViewport.getBoundingClientRect();
      if (e.clientY >= rect.top && e.clientY <= rect.bottom) {
        if (e.clientX < rect.left + 64) {
          this.elTrackViewport.scrollLeft -= 10;
        } else if (e.clientX > rect.right - 64) {
          this.elTrackViewport.scrollLeft += 10;
        }
      }
    }
  };

  private highlightDropTarget(x: number, y: number): void {
    const slots = this.elTrackRail.querySelectorAll<HTMLElement>('.track-slot');
    slots.forEach((el) => {
      const r = el.getBoundingClientRect();
      const over = x >= r.left && x <= r.right && y >= r.top && y <= r.bottom;
      el.classList.toggle('drop-hover', over);
    });
  }

  private onPointerUp = (e: PointerEvent): void => {
    if (!this.dragState || e.pointerId !== this.dragState.pointerId) return;
    const ds = this.dragState;
    this.elDragGhost.style.display = 'none';
    ds.sourceEl?.classList.remove('dragging-source');

    const slots = this.elTrackRail.querySelectorAll<HTMLElement>('.track-slot');
    let dropSlotIndex = -1;
    slots.forEach((el) => {
      el.classList.remove('drop-hover');
      const r = el.getBoundingClientRect();
      if (e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom) {
        dropSlotIndex = Number(el.dataset.slotIndex);
      }
    });

    if (ds.moved) {
      const trayRect = this.elTrayCards.getBoundingClientRect();
      const overTray =
        e.clientX >= trayRect.left &&
        e.clientX <= trayRect.right &&
        e.clientY >= trayRect.top &&
        e.clientY <= trayRect.bottom;

      if (dropSlotIndex >= 0) {
        this.placePanelInSlot(ds.panel, ds.sourceType, ds.sourceSlotIndex, dropSlotIndex, e.clientX, e.clientY);
      } else if (overTray && ds.sourceType === 'slot') {
        this.returnSlotToTray(ds.sourceSlotIndex);
      }
      // Clear dragState slightly later so click handlers see moved=true
      setTimeout(() => {
        if (this.dragState === ds) this.dragState = null;
      }, 20);
    } else {
      this.dragState = null;
    }
  };

  private handleTrayPanelTap(panel: ComicPanel): void {
    studioAudio.play('pickup', { volume: 0.6 });
    if (this.selectedPanelId === panel.id) {
      this.selectedPanelId = null;
    } else {
      this.selectedPanelId = panel.id;
      this.setFeedback('Now tap a numbered slot on the track to snap this panel in!', 'neutral');
    }
    this.renderAll();
  }

  private handleSlotTap(slotIndex: number): void {
    const targetPanel = this.slots[slotIndex];

    // If a panel is already selected, place/swap it into this slot
    if (this.selectedPanelId) {
      const fromTray = this.tray.find((p) => p.id === this.selectedPanelId);
      const fromSlotIdx = this.slots.findIndex((p) => p?.id === this.selectedPanelId);

      const slotEl = this.elTrackRail.querySelector<HTMLElement>(`.track-slot[data-slot-index="${slotIndex}"]`);
      const rect = slotEl?.getBoundingClientRect();
      const cx = rect ? rect.left + rect.width / 2 : window.innerWidth / 2;
      const cy = rect ? rect.top + rect.height / 2 : window.innerHeight / 2;

      if (fromTray) {
        this.selectedPanelId = null;
        this.placePanelInSlot(fromTray, 'tray', -1, slotIndex, cx, cy);
        return;
      }
      if (fromSlotIdx >= 0 && fromSlotIdx !== slotIndex) {
        const srcPanel = this.slots[fromSlotIdx]!;
        this.selectedPanelId = null;
        this.placePanelInSlot(srcPanel, 'slot', fromSlotIdx, slotIndex, cx, cy);
        return;
      }
      this.selectedPanelId = null;
      this.renderAll();
      return;
    }

    // Otherwise select this slot's panel (unless locked twist slot)
    if (targetPanel) {
      if (this.twistActive && slotIndex === this.currentStory().plotTwist.replaceSlotIndex) {
        this.setFeedback('That Plot Twist panel is locked in! Re-weld the bridges next to it!', 'neutral');
        return;
      }
      studioAudio.play('pickup', { volume: 0.6 });
      this.selectedPanelId = targetPanel.id;
      this.setFeedback('Tap another slot to swap panels!', 'neutral');
      this.renderAll();
    }
  }

  private placePanelInSlot(
    panel: ComicPanel,
    sourceType: 'tray' | 'slot',
    sourceSlotIndex: number,
    targetSlotIndex: number,
    fxX: number,
    fxY: number
  ): void {
    // Protect locked twist slot from being overwritten
    if (this.twistActive && targetSlotIndex === this.currentStory().plotTwist.replaceSlotIndex) {
      studioAudio.play('clash');
      this.setFeedback('The Plot Twist panel stays locked in its slot—weld its neighboring bridges instead!', 'clash');
      return;
    }

    const existing = this.slots[targetSlotIndex];

    if (sourceType === 'tray') {
      this.tray = this.tray.filter((p) => p.id !== panel.id);
      if (existing) {
        this.tray.push(existing);
      }
      this.slots[targetSlotIndex] = panel;
    } else {
      if (sourceSlotIndex === targetSlotIndex) return;
      this.slots[targetSlotIndex] = panel;
      this.slots[sourceSlotIndex] = existing;
      this.invalidateAdjacentBridges(sourceSlotIndex);
    }

    this.invalidateAdjacentBridges(targetSlotIndex);

    // Check chronological order feedback
    if (panel.orderIndex === targetSlotIndex) {
      studioAudio.play('snap');
      this.score += 25;
      this.fx.burstWeld(fxX, fxY);
      this.setFeedback(`Nice snap! Panel ${targetSlotIndex + 1} is right on track!`, 'good');
    } else {
      studioAudio.play('clash');
      this.fx.burstClash(fxX, fxY);
      this.setFeedback(`Order check: ${panel.orderHint}`, 'clash');
    }

    this.renderAll();
    this.checkForStoryCompletion();
  }

  private returnSlotToTray(slotIndex: number): void {
    const panel = this.slots[slotIndex];
    if (!panel) return;
    this.slots[slotIndex] = null;
    this.tray.push(panel);
    this.invalidateAdjacentBridges(slotIndex);
    studioAudio.play('pickup', { volume: 0.65 });
    this.renderAll();
  }

  private invalidateAdjacentBridges(slotIndex: number): void {
    // If a slot changes and is no longer correct, un-weld adjacent bridges
    const checkBridge = (gapIdx: number) => {
      if (gapIdx < 0 || gapIdx >= this.bridges.length) return;
      const leftOk = this.slots[gapIdx]?.orderIndex === gapIdx;
      const rightOk = this.slots[gapIdx + 1]?.orderIndex === gapIdx + 1;
      if (!leftOk || !rightOk) {
        this.bridges[gapIdx].welded = false;
        this.bridges[gapIdx].clashed = false;
      }
    };
    checkBridge(slotIndex - 1);
    checkBridge(slotIndex);
  }

  /* ==================== TRANSITION WORD BRIDGES ==================== */
  private openBridgePicker(gapIndex: number): void {
    const leftPanel = this.slots[gapIndex];
    const rightPanel = this.slots[gapIndex + 1];

    if (!leftPanel || !rightPanel) {
      studioAudio.play('clash');
      this.setFeedback(
        `Place comic panels in both Slot ${gapIndex + 1} and Slot ${gapIndex + 2} before welding this bridge!`,
        'clash'
      );
      return;
    }

    if (leftPanel.orderIndex !== gapIndex || rightPanel.orderIndex !== gapIndex + 1) {
      studioAudio.play('clash');
      const hint = leftPanel.orderIndex !== gapIndex ? leftPanel.orderHint : rightPanel.orderHint;
      this.setFeedback(`Fix panel order first! ${hint}`, 'clash');
      return;
    }

    studioAudio.play('click');
    this.activeBridgeIndex = gapIndex;
    const spec = this.activeBridgeSpec(gapIndex);

    this.elPickerTitle.textContent = `Bridge ${gapIndex + 1} → ${gapIndex + 2}: Choose Transition`;
    this.elPickerContext.innerHTML = `
      <div class="ctx-mini">
        <img src="${leftPanel.image}" alt="" />
        <span><strong>${gapIndex + 1}.</strong> ${leftPanel.caption}</span>
      </div>
      <div class="ctx-arrow">➜</div>
      <div class="ctx-mini">
        <img src="${rightPanel.image}" alt="" />
        <span><strong>${gapIndex + 2}.</strong> ${rightPanel.caption}</span>
      </div>
    `;

    this.elPickerHint.classList.remove('visible');
    this.elPickerHint.textContent = '';

    // Deterministic shuffle of options per gap so correct word moves around
    const shuffledOptions = this.shuffleOptions(spec.options, gapIndex + this.storyIndex * 7 + (this.twistActive ? 13 : 0));
    this.elPickerOptions.innerHTML = '';

    for (const opt of shuffledOptions) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'word-choice';
      btn.textContent = opt.word;
      if (this.bridges[gapIndex].welded && this.bridges[gapIndex].selectedWord === opt.word) {
        btn.classList.add('right');
      }
      btn.addEventListener('click', () => this.selectTransitionOption(gapIndex, opt, btn));
      this.elPickerOptions.appendChild(btn);
    }

    this.elPickerModal.classList.add('open');
  }

  private shuffleOptions(options: TransitionOption[], seed: number): TransitionOption[] {
    const arr = [...options];
    let s = (seed + 3) * 48271;
    for (let i = arr.length - 1; i > 0; i--) {
      s = (s * 48271) % 2147483647;
      const j = s % (i + 1);
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  private selectTransitionOption(
    gapIndex: number,
    opt: TransitionOption,
    btnEl: HTMLButtonElement
  ): void {
    const bridge = this.bridges[gapIndex];
    const rect = btnEl.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;

    if (opt.isCorrect) {
      const wasAlreadyWelded = bridge.welded;
      bridge.selectedWord = opt.word;
      bridge.welded = true;
      bridge.clashed = false;
      btnEl.classList.add('right');

      if (!wasAlreadyWelded) {
        this.score += this.twistActive ? 60 : 40;
      }

      studioAudio.play('weld');
      this.fx.burstWeld(cx, cy);
      this.setFeedback(opt.feedback, 'good');

      setTimeout(() => {
        this.closePicker();
        this.renderAll();
        this.checkForStoryCompletion();
      }, 280);
    } else {
      bridge.selectedWord = opt.word;
      bridge.welded = false;
      bridge.clashed = true;
      btnEl.classList.remove('wrong');
      void btnEl.offsetWidth;
      btnEl.classList.add('wrong');

      studioAudio.play('clash');
      this.fx.burstClash(cx, cy);
      this.elPickerHint.textContent = `⚠ ${opt.feedback}`;
      this.elPickerHint.classList.add('visible');
      this.setFeedback(opt.feedback, 'clash');
      this.renderTrack();
    }
  }

  private closePicker(): void {
    this.activeBridgeIndex = null;
    this.elPickerModal.classList.remove('open');
  }

  private checkForStoryCompletion(): void {
    if (!this.isCompletelySolved()) return;

    const story = this.currentStory();
    let newlyCompleted = false;

    if (this.twistActive) {
      if (!this.twistSolvedOnce) {
        this.twistSolvedOnce = true;
        this.score += 150;
        newlyCompleted = true;
        if (!this.save.completedTwists.includes(story.id)) {
          this.save.completedTwists.push(story.id);
        }
      }
      this.setFeedback('⚡ PLOT TWIST MASTERED! Hit "Play Twisted Comic!" to watch your remix!', 'good');
    } else {
      if (!this.storySolvedOnce) {
        this.storySolvedOnce = true;
        this.score += 100;
        newlyCompleted = true;
        if (!this.save.completedStories.includes(story.id)) {
          this.save.completedStories.push(story.id);
        }
      }
      this.setFeedback('🎉 Storyboard complete! Click "Play Comic!" to watch it animate, or try a Plot Twist!', 'good');
    }

    if (newlyCompleted) {
      studioAudio.play('fanfare');
      this.fx.burstCelebration();
      this.persistSave();
    }

    this.renderAll();
  }

  /* ==================== ANIMATED COMIC PLAYBACK ==================== */
  public openPlayback(): void {
    if (!this.isCompletelySolved()) return;
    this.screen = 'playback';
    this.playbackStep = 0;
    this.playbackTimer = 0;
    this.playbackAuto = true;
    this.elTheaterModal.classList.add('open');
    this.renderPlaybackStep();
    studioAudio.play('page_turn');
    this.updateWindowState();
  }

  private closePlayback(): void {
    this.elTheaterModal.classList.remove('open');
    if (this.screen === 'playback') {
      this.screen = 'playing';
      this.updateWindowState();
    }
  }

  private renderPlaybackStep(): void {
    const story = this.currentStory();
    const panels = this.activePanels();
    const panel = panels[this.playbackStep];

    this.elTheaterTitle.textContent = this.twistActive
      ? `${story.title} — ⚡ Plot Twist Edition!`
      : story.title;

    if (this.playbackStep === 0) {
      this.elTheaterRibbon.textContent = '★ Opening Scene';
    } else {
      const bridgeWord = this.bridges[this.playbackStep - 1]?.selectedWord ?? 'Next';
      this.elTheaterRibbon.textContent = `✦ ${bridgeWord} ✦`;
    }

    // Restart Ken Burns & action pop animation cleanly
    this.elTheaterImg.style.animation = 'none';
    this.elTheaterPop.style.animation = 'none';
    void this.elTheaterImg.offsetWidth;
    this.elTheaterImg.src = panel.image;
    this.elTheaterImg.style.animation = '';
    this.elTheaterPop.textContent = panel.actionPop;
    this.elTheaterPop.style.animation = '';
    this.elTheaterCaption.textContent = panel.caption;

    // Progress dots
    this.elTheaterProgress.innerHTML = '';
    panels.forEach((_, idx) => {
      const dot = document.createElement('span');
      dot.className = 'theater-dot';
      if (idx < this.playbackStep) dot.classList.add('done');
      else if (idx === this.playbackStep) dot.classList.add('active');
      this.elTheaterProgress.appendChild(dot);
    });

    // Actions bar
    const isLast = this.playbackStep === panels.length - 1;
    this.elTheaterActions.innerHTML = '';

    if (!isLast) {
      const nextBtn = document.createElement('button');
      nextBtn.type = 'button';
      nextBtn.className = 'btn-primary';
      nextBtn.textContent = 'Next Panel →';
      nextBtn.addEventListener('click', () => this.advancePlayback());
      this.elTheaterActions.appendChild(nextBtn);
    } else {
      const replayBtn = document.createElement('button');
      replayBtn.type = 'button';
      replayBtn.className = 'btn-primary btn-amber';
      replayBtn.textContent = '↻ Replay Comic';
      replayBtn.addEventListener('click', () => {
        this.playbackStep = 0;
        this.playbackTimer = 0;
        this.playbackAuto = true;
        studioAudio.play('page_turn');
        this.renderPlaybackStep();
      });
      this.elTheaterActions.appendChild(replayBtn);

      if (!this.twistActive) {
        const twistBtn = document.createElement('button');
        twistBtn.type = 'button';
        twistBtn.className = 'btn-primary btn-twist btn-pulse';
        twistBtn.textContent = '⚡ Draw Plot Twist!';
        twistBtn.addEventListener('click', () => {
          this.closePlayback();
          this.triggerTwist();
        });
        this.elTheaterActions.appendChild(twistBtn);
      }

      const nextStoryIdx = (this.storyIndex + 1) % STORIES.length;
      const nextStoryBtn = document.createElement('button');
      nextStoryBtn.type = 'button';
      nextStoryBtn.className = 'btn-primary';
      nextStoryBtn.textContent =
        this.storyIndex < STORIES.length - 1 ? 'Next Story →' : 'Play Story 1 Again →';
      nextStoryBtn.addEventListener('click', () => {
        studioAudio.play('click');
        this.closePlayback();
        this.loadStory(nextStoryIdx, false);
      });
      this.elTheaterActions.appendChild(nextStoryBtn);
    }
  }

  private advancePlayback(): void {
    const panels = this.activePanels();
    if (this.playbackStep < panels.length - 1) {
      this.playbackStep++;
      this.playbackTimer = 0;
      studioAudio.play('page_turn');
      this.renderPlaybackStep();
      if (this.playbackStep === panels.length - 1) {
        this.playbackAuto = false;
        studioAudio.play('fanfare');
        this.fx.burstCelebration();
      }
    } else {
      this.playbackAuto = false;
    }
  }

  /* ==================== PLOT TWIST MECHANIC ==================== */
  public triggerTwist(): void {
    const story = this.currentStory();
    const twist = story.plotTwist;
    this.twistActive = true;

    // Place all base panels in correct order, replacing the twist slot with the wild twist panel
    const panels = this.activePanels();
    this.slots = [...panels];
    this.tray = [];

    // Keep unaffected bridges welded if already solved, and un-weld the bridges bordering the twist slot
    const affectedGaps = new Set(twist.updatedBridges.map((b) => b.gapIndex));
    this.bridges = this.bridges.map((b, idx) => {
      if (affectedGaps.has(idx)) {
        return { selectedWord: null, welded: false, clashed: false };
      }
      const correctOpt = story.bridges[idx].options.find((o) => o.isCorrect);
      return {
        selectedWord: b.welded ? b.selectedWord : correctOpt?.word ?? null,
        welded: true,
        clashed: false,
      };
    });

    studioAudio.play('twist');
    this.elTwistModalTitle.textContent = twist.title;
    this.elTwistModalImg.src = twist.twistPanel.image;
    this.elTwistModalDesc.textContent = twist.introText;
    this.elTwistModal.classList.add('open');

    this.setFeedback(
      `⚡ PLOT TWIST: ${twist.title} Re-weld the glowing transition bridges around Slot ${twist.replaceSlotIndex + 1}!`,
      'clash'
    );
    this.renderAll();
  }

  /* ==================== HELPERS & LOOP ==================== */
  private setFeedback(msg: string, tone: 'neutral' | 'good' | 'clash'): void {
    this.elFeedback.textContent = msg;
    this.elFeedback.classList.remove('good', 'clash');
    if (tone === 'good') this.elFeedback.classList.add('good');
    if (tone === 'clash') {
      void this.elFeedback.offsetWidth;
      this.elFeedback.classList.add('clash');
    }
  }

  private syncSliderFromScroll(): void {
    const maxScroll = Math.max(0, this.elTrackViewport.scrollWidth - this.elTrackViewport.clientWidth);
    if (maxScroll <= 2) {
      this.elTrackSlider.value = '0';
      this.elTrackSlider.disabled = true;
    } else {
      this.elTrackSlider.disabled = false;
      const pct = Math.round((this.elTrackViewport.scrollLeft / maxScroll) * 100);
      this.elTrackSlider.value = String(Math.max(0, Math.min(100, pct)));
    }
  }

  private scrollSlotIntoView(slotIndex: number): void {
    const slotEl = this.elTrackRail.querySelector<HTMLElement>(`.track-slot[data-slot-index="${slotIndex}"]`);
    slotEl?.scrollIntoView({ behavior: 'smooth', inline: 'center', block: 'nearest' });
  }

  private stepSimulation(dt: number): void {
    this.fx.step(dt);

    if (this.screen === 'playback' && this.playbackAuto) {
      this.playbackTimer += dt;
      if (this.playbackTimer >= 2.6) {
        this.advancePlayback();
      }
    }

    // Hardware gamepad track scrolling support
    if (this.screen === 'playing' && navigator.getGamepads) {
      this.gamepadScrollCooldown = Math.max(0, this.gamepadScrollCooldown - dt);
      const pads = navigator.getGamepads();
      for (const pad of pads) {
        if (!pad) continue;
        const axisX = pad.axes[0] ?? 0;
        const left = axisX < -0.45 || pad.buttons[14]?.pressed;
        const right = axisX > 0.45 || pad.buttons[15]?.pressed;
        if ((left || right) && this.gamepadScrollCooldown <= 0) {
          this.elTrackViewport.scrollBy({ left: left ? -180 : 180, behavior: 'smooth' });
          this.gamepadScrollCooldown = 0.25;
        }
      }
    }
  }

  private tick = (ts: number): void => {
    const dt = Math.min((ts - this.playbackRafLast) / 1000, 0.05);
    this.playbackRafLast = ts;
    if (!this.paused) {
      this.stepSimulation(dt);
    }
    requestAnimationFrame(this.tick);
  };

  private buildDebugState(): GameDebugState {
    const story = this.currentStory();
    return {
      screen: this.screen,
      score: this.score,
      lives: this.lives,
      storyIndex: this.storyIndex,
      storyId: story.id,
      storyTitle: story.title,
      twistActive: this.twistActive,
      panelsCorrect: this.getPanelsCorrectCount(),
      totalPanels: this.slots.length,
      bridgesWelded: this.getBridgesWeldedCount(),
      totalBridges: this.bridges.length,
      solved: this.isCompletelySolved(),
      player: { x: Math.round(this.elTrackViewport.scrollLeft), y: 0 },
    };
  }

  private updateWindowState(): void {
    if (window.game) {
      window.game.state = this.buildDebugState();
    }
  }

  private exposeWindowHandle(): void {
    window.game = {
      state: this.buildDebugState(),
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.ceil(seconds / 0.016));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.stepSimulation(dt);
        }
        this.updateWindowState();
      },
      pause: () => {
        this.paused = true;
        this.fx.setPaused(true);
      },
      resume: () => {
        this.paused = false;
        this.fx.setPaused(false);
      },
      selectStory: (index: number) => {
        this.loadStory(index, false);
      },
      solveCurrent: () => {
        const panels = this.activePanels();
        this.slots = [...panels];
        this.tray = [];
        this.bridges = this.bridges.map((_, idx) => {
          const spec = this.activeBridgeSpec(idx);
          const correct = spec.options.find((o) => o.isCorrect)!;
          return { selectedWord: correct.word, welded: true, clashed: false };
        });
        this.checkForStoryCompletion();
      },
      triggerTwist: () => {
        this.triggerTwist();
      },
      openPlayback: () => {
        this.openPlayback();
      },
    };
  }
}

document.addEventListener('DOMContentLoaded', () => {
  new ComicFlowGame();
});
