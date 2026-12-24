import Phaser from 'phaser';
import {
  ChainEvaluation,
  EventCardData,
  GameScreen,
  LevelData,
} from '../types';
import { evaluateChain, getAllDockCards, LEVELS } from '../levels';
import { registerEventIcons } from '../icons';
import { WorkshopAudio } from '../audio';

interface TrackSlot {
  index: number;
  x: number;
  y: number;
  cardId: string | null;
  bg: Phaser.GameObjects.Graphics;
  hitZone: Phaser.GameObjects.Zone;
  numText: Phaser.GameObjects.Text;
  highlight: Phaser.GameObjects.Graphics;
}

interface DominoTileObj {
  card: EventCardData;
  isTrigger: boolean;
  container: Phaser.GameObjects.Container;
  shadow: Phaser.GameObjects.Ellipse;
  glow: Phaser.GameObjects.Graphics;
  sprite: Phaser.GameObjects.Image;
  icon: Phaser.GameObjects.Image;
  label: Phaser.GameObjects.Text;
  divider: Phaser.GameObjects.Graphics;
  badge?: Phaser.GameObjects.Text;
  /** -1 when in dock, 0..N-1 when placed in track slot */
  slotIndex: number;
  homeX: number;
  homeY: number;
  baseScale: number;
  isDragging: boolean;
  dragStartX: number;
  dragStartY: number;
  pointerDownTime: number;
}

export interface TabletopSceneCallbacks {
  audio: WorkshopAudio;
  onReady: () => void;
  onStateChange: () => void;
  onChainStalled: (evalResult: ChainEvaluation) => void;
  onLevelComplete: (level: LevelData) => void;
}

export class TabletopScene extends Phaser.Scene {
  private callbacks!: TabletopSceneCallbacks;

  private bgImage!: Phaser.GameObjects.Image;
  private dockGraphics!: Phaser.GameObjects.Graphics;
  private dockLabel!: Phaser.GameObjects.Text;
  private trackGraphics!: Phaser.GameObjects.Graphics;
  private connectorArrows: Phaser.GameObjects.Graphics[] = [];
  private brassBell!: Phaser.GameObjects.Image;
  private bellShadow!: Phaser.GameObjects.Ellipse;
  private smokePuff!: Phaser.GameObjects.Image;

  private slots: TrackSlot[] = [];
  private tiles: DominoTileObj[] = [];
  private triggerTile: DominoTileObj | null = null;
  private selectedCardId: string | null = null;

  public currentLevelIndex = 0;
  public screen: GameScreen = 'title';
  private activeTimers: Phaser.Time.TimerEvent[] = [];

  // Layout metrics
  private cardW = 112;
  private cardH = 178;
  private tileSpriteScale = 0.52;
  private trackY = 240;
  private dockY = 560;
  private dockRect = { x: 40, y: 460, w: 1200, h: 220 };
  private triggerPos = { x: 140, y: 240 };
  private bellPos = { x: 1120, y: 240 };

  constructor() {
    super({ key: 'TabletopScene' });
  }

  init(data?: { callbacks?: TabletopSceneCallbacks; levelIndex?: number }): void {
    if (data?.callbacks) {
      this.callbacks = data.callbacks;
    }
    if (typeof data?.levelIndex === 'number') {
      this.currentLevelIndex = data.levelIndex;
    }
    this.slots = [];
    this.tiles = [];
    this.connectorArrows = [];
    this.triggerTile = null;
    this.selectedCardId = null;
    this.activeTimers = [];
  }

  preload(): void {
    if (!this.textures.exists('tabletop_bg')) {
      this.load.image('tabletop_bg', 'assets/backgrounds/tabletop_bg.png');
    }
    if (!this.textures.exists('domino_tile')) {
      this.load.image('domino_tile', 'assets/sprites/domino_tile.png');
    }
    if (!this.textures.exists('domino_trigger')) {
      this.load.image('domino_trigger', 'assets/sprites/domino_trigger.png');
    }
    if (!this.textures.exists('brass_bell')) {
      this.load.image('brass_bell', 'assets/sprites/brass_bell.png');
    }
    if (!this.textures.exists('smoke_puff')) {
      this.load.image('smoke_puff', 'assets/sprites/smoke_puff.png');
    }
  }

  create(): void {
    registerEventIcons(this);

    const w = this.scale.width;
    const h = this.scale.height;

    this.bgImage = this.add.image(w / 2, h / 2, 'tabletop_bg').setDepth(0);
    this.trackGraphics = this.add.graphics().setDepth(2);
    this.dockGraphics = this.add.graphics().setDepth(2);

    this.dockLabel = this.add
      .text(w / 2, h - 10, 'EVENT DOMINO TRAY — Drag or tap a tile to wire the track', {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: '13px',
        color: '#f5dfa8',
        stroke: '#261408',
        strokeThickness: 3,
      })
      .setOrigin(0.5, 0)
      .setDepth(4);

    this.bellShadow = this.add.ellipse(0, 0, 76, 22, 0x0d1f18, 0.45).setDepth(5);
    this.brassBell = this.add.image(0, 0, 'brass_bell').setOrigin(0.5, 0.55).setDepth(12);

    this.smokePuff = this.add
      .image(0, 0, 'smoke_puff')
      .setOrigin(0.5, 0.5)
      .setDepth(60)
      .setVisible(false)
      .setAlpha(0);

    // Background click clears selection or recovers from stalled state
    this.input.on('pointerdown', (_pointer: Phaser.Input.Pointer, currentlyOver: Phaser.GameObjects.GameObject[]) => {
      this.callbacks?.audio.unlockAndStartBgm();
      if (this.screen === 'stalled' && currentlyOver.length === 0) {
        this.recoverFromStall();
      } else if (currentlyOver.length === 0 && this.selectedCardId) {
        this.setSelectedCard(null);
      }
    });

    this.scale.on('resize', this.handleResize, this);
    this.events.once('shutdown', () => {
      this.scale.off('resize', this.handleResize, this);
      this.clearTimers();
    });

    this.loadLevel(this.currentLevelIndex, true);
    this.callbacks?.onReady();
  }

  public getCurrentLevel(): LevelData {
    return LEVELS[this.currentLevelIndex] || LEVELS[0];
  }

  public getPlacedIds(): (string | null)[] {
    return this.slots.map((s) => s.cardId);
  }

  public setScreen(screen: GameScreen): void {
    this.screen = screen;
    this.callbacks?.onStateChange();
  }

  public loadLevel(index: number, keepScreen = false): void {
    this.clearTimers();
    this.tweens.killAll();
    this.currentLevelIndex = Math.max(0, Math.min(LEVELS.length - 1, index));
    if (!keepScreen) {
      this.screen = 'playing';
    }
    this.selectedCardId = null;
    this.smokePuff.setVisible(false).setAlpha(0);

    // Destroy previous level objects
    for (const s of this.slots) {
      s.bg.destroy();
      s.hitZone.destroy();
      s.numText.destroy();
      s.highlight.destroy();
    }
    this.slots = [];

    for (const a of this.connectorArrows) {
      a.destroy();
    }
    this.connectorArrows = [];

    for (const t of this.tiles) {
      t.container.destroy();
    }
    this.tiles = [];
    if (this.triggerTile) {
      this.triggerTile.container.destroy();
      this.triggerTile = null;
    }

    const level = this.getCurrentLevel();

    // Create Track Slots
    for (let i = 0; i < level.solution.length; i++) {
      const bg = this.add.graphics().setDepth(4);
      const highlight = this.add.graphics().setDepth(6);
      const numText = this.add
        .text(0, 0, `STEP ${i + 1}`, {
          fontFamily: '"Lilita One", cursive',
          fontSize: '15px',
          color: '#f5dfa8',
          stroke: '#1c2b23',
          strokeThickness: 3,
        })
        .setOrigin(0.5)
        .setDepth(5);

      const hitZone = this.add
        .zone(0, 0, 100, 150)
        .setInteractive({ useHandCursor: true })
        .setDepth(7);

      hitZone.on('pointerdown', () => {
        this.callbacks?.audio.unlockAndStartBgm();
        if (this.screen === 'animating' || this.screen === 'victory') return;
        if (this.screen === 'stalled') {
          this.recoverFromStall();
        }
        if (this.selectedCardId) {
          this.placeCardInSlot(this.selectedCardId, i, true);
          this.setSelectedCard(null);
        }
      });

      this.slots.push({
        index: i,
        x: 0,
        y: 0,
        cardId: null,
        bg,
        hitZone,
        numText,
        highlight,
      });
    }

    // Connector arrows (Trigger -> Slot 0 -> ... -> Bell)
    const numArrows = level.solution.length + 1;
    for (let i = 0; i < numArrows; i++) {
      this.connectorArrows.push(this.add.graphics().setDepth(5));
    }

    // Create Trigger Domino
    this.triggerTile = this.createDominoTile(level.trigger, true);

    // Create Dock Dominoes in deterministic shuffled order (not in solution order!)
    const dockCards = this.deterministicShuffle(getAllDockCards(level), level.id);
    for (const card of dockCards) {
      const tile = this.createDominoTile(card, false);
      this.tiles.push(tile);
    }

    this.layoutScene(this.scale.width, this.scale.height);
    this.callbacks?.onStateChange();
  }

  private deterministicShuffle(cards: EventCardData[], seed: number): EventCardData[] {
    const arr = [...cards];
    let s = seed * 9301 + 49297;
    for (let i = arr.length - 1; i > 0; i--) {
      s = (s * 9301 + 49297) % 233280;
      const j = s % (i + 1);
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    // Ensure solution order is never accidentally already sorted on 3-card levels
    if (arr.length >= 3 && arr[0].id === cards[0].id && arr[1].id === cards[1].id) {
      [arr[0], arr[arr.length - 1]] = [arr[arr.length - 1], arr[0]];
    }
    return arr;
  }

  private createDominoTile(card: EventCardData, isTrigger: boolean): DominoTileObj {
    const container = this.add.container(0, 0).setDepth(isTrigger ? 14 : 16);

    const shadow = this.add.ellipse(4, 14, 90, 26, 0x0b1a14, 0.42);
    const glow = this.add.graphics();

    const spriteKey = isTrigger ? 'domino_trigger' : 'domino_tile';
    const sprite = this.add
      .image(0, 0, spriteKey)
      .setOrigin(0.5, isTrigger ? 0.688 : 0.66);

    const icon = this.add.image(0, -34, `icon_${card.icon}`).setOrigin(0.5);
    const divider = this.add.graphics();

    const label = this.add
      .text(0, 32, card.label, {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: '13px',
        color: '#2b1709',
        align: 'center',
        wordWrap: { width: 92, useAdvancedWrap: true },
        lineSpacing: 1,
      })
      .setOrigin(0.5, 0.5);
    label.setResolution(Math.min(window.devicePixelRatio || 1, 2));

    container.add([shadow, glow, sprite, icon, divider, label]);

    let badge: Phaser.GameObjects.Text | undefined;
    if (isTrigger) {
      badge = this.add
        .text(0, -78, 'TRIGGER', {
          fontFamily: '"Lilita One", cursive',
          fontSize: '11px',
          color: '#fff9e6',
          backgroundColor: '#b83020',
          padding: { x: 6, y: 2 },
        })
        .setOrigin(0.5);
      badge.setResolution(Math.min(window.devicePixelRatio || 1, 2));
      container.add(badge);
    }

    const tile: DominoTileObj = {
      card,
      isTrigger,
      container,
      shadow,
      glow,
      sprite,
      icon,
      label,
      divider,
      badge,
      slotIndex: -1,
      homeX: 0,
      homeY: 0,
      baseScale: 1,
      isDragging: false,
      dragStartX: 0,
      dragStartY: 0,
      pointerDownTime: 0,
    };

    if (!isTrigger) {
      this.bindTileInteractions(tile);
    }

    return tile;
  }

  private bindTileInteractions(tile: DominoTileObj): void {
    const hitArea = new Phaser.Geom.Rectangle(-60, -96, 120, 192);
    tile.container.setInteractive(hitArea, Phaser.Geom.Rectangle.Contains);
    if (tile.container.input) {
      tile.container.input.cursor = 'grab';
    }
    this.input.setDraggable(tile.container);

    tile.container.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.callbacks?.audio.unlockAndStartBgm();
      if (this.screen === 'animating' || this.screen === 'victory') return;
      if (this.screen === 'stalled') {
        this.recoverFromStall();
      }
      tile.dragStartX = pointer.x;
      tile.dragStartY = pointer.y;
      tile.pointerDownTime = this.time.now;
      tile.isDragging = false;
    });

    tile.container.on('dragstart', () => {
      if (this.screen === 'animating' || this.screen === 'victory') return;
      tile.isDragging = true;
      tile.container.setDepth(50);
      this.callbacks?.audio.playPickup();
      this.tweens.killTweensOf(tile.container);
      this.tweens.add({
        targets: tile.container,
        scaleX: 1.08,
        scaleY: 1.08,
        angle: 0,
        duration: 110,
        ease: 'Back.easeOut',
      });
      tile.shadow.setPosition(10, 26).setAlpha(0.28);
    });

    tile.container.on('drag', (_pointer: Phaser.Input.Pointer, dragX: number, dragY: number) => {
      if (this.screen === 'animating' || this.screen === 'victory') return;
      tile.container.setPosition(dragX, dragY);
      this.updateSlotHoverHighlight(dragX, dragY);
    });

    tile.container.on('dragend', (pointer: Phaser.Input.Pointer) => {
      if (this.screen === 'animating' || this.screen === 'victory') return;
      const dist = Phaser.Math.Distance.Between(tile.dragStartX, tile.dragStartY, pointer.x, pointer.y);
      this.clearSlotHoverHighlights();
      tile.shadow.setPosition(4, 14).setAlpha(0.42);

      // Treat short taps (< 12px) as click-to-select / click-to-swap
      if (dist < 12) {
        tile.isDragging = false;
        this.handleTileTap(tile);
        return;
      }

      tile.isDragging = false;
      const targetSlot = this.findNearestSlot(tile.container.x, tile.container.y);
      if (targetSlot !== -1) {
        this.placeCardInSlot(tile.card.id, targetSlot, true);
        this.setSelectedCard(null);
      } else {
        // Dropped outside slots -> return to dock
        this.returnTileToDock(tile, true);
      }
    });
  }

  private handleTileTap(tile: DominoTileObj): void {
    // If another tile is selected and user taps a placed tile, swap them!
    if (this.selectedCardId && this.selectedCardId !== tile.card.id && tile.slotIndex !== -1) {
      this.placeCardInSlot(this.selectedCardId, tile.slotIndex, true);
      this.setSelectedCard(null);
      return;
    }

    // If user taps the already-selected placed tile, send it back to dock
    if (this.selectedCardId === tile.card.id) {
      if (tile.slotIndex !== -1) {
        this.returnTileToDock(tile, true);
      }
      this.setSelectedCard(null);
      return;
    }

    // Otherwise select this tile (or if it's in dock and there's an empty slot, select it so user can tap a slot)
    this.callbacks?.audio.playPickup();
    this.setSelectedCard(tile.card.id);
  }

  private setSelectedCard(cardId: string | null): void {
    this.selectedCardId = cardId;
    for (const t of this.tiles) {
      const isSel = t.card.id === cardId;
      t.glow.clear();
      if (isSel) {
        t.glow.fillStyle(0xffdf70, 0.35);
        t.glow.lineStyle(4, 0xffe484, 1);
        t.glow.fillRoundedRect(-this.cardW * 0.54, -this.cardH * 0.53, this.cardW * 1.08, this.cardH * 1.06, 14);
        t.glow.strokeRoundedRect(-this.cardW * 0.54, -this.cardH * 0.53, this.cardW * 1.08, this.cardH * 1.06, 14);
        this.tweens.add({
          targets: t.container,
          scaleX: 1.06,
          scaleY: 1.06,
          duration: 120,
          ease: 'Back.easeOut',
        });
        t.container.setDepth(35);
      } else {
        this.tweens.add({
          targets: t.container,
          scaleX: 1,
          scaleY: 1,
          duration: 120,
          ease: 'Sine.easeOut',
        });
        t.container.setDepth(t.slotIndex !== -1 ? 18 : 16);
      }
    }
    this.callbacks?.onStateChange();
  }

  private findNearestSlot(x: number, y: number): number {
    let bestIdx = -1;
    let bestDist = Math.max(this.cardW * 0.95, 92);
    for (const s of this.slots) {
      const d = Phaser.Math.Distance.Between(x, y, s.x, s.y);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = s.index;
      }
    }
    return bestIdx;
  }

  private updateSlotHoverHighlight(x: number, y: number): void {
    const hoverIdx = this.findNearestSlot(x, y);
    for (const s of this.slots) {
      s.highlight.clear();
      if (s.index === hoverIdx) {
        s.highlight.lineStyle(4, 0xffdf70, 0.95);
        s.highlight.fillStyle(0xffdf70, 0.14);
        s.highlight.fillRoundedRect(s.x - this.cardW * 0.52, s.y - this.cardH * 0.52, this.cardW * 1.04, this.cardH * 1.04, 14);
        s.highlight.strokeRoundedRect(s.x - this.cardW * 0.52, s.y - this.cardH * 0.52, this.cardW * 1.04, this.cardH * 1.04, 14);
      }
    }
  }

  private clearSlotHoverHighlights(): void {
    for (const s of this.slots) {
      s.highlight.clear();
    }
  }

  public placeCardInSlot(cardId: string, slotIndex: number, animate = true): boolean {
    if (slotIndex < 0 || slotIndex >= this.slots.length) return false;
    const tile = this.tiles.find((t) => t.card.id === cardId);
    if (!tile) return false;

    const prevSlotIndex = tile.slotIndex;
    const targetSlot = this.slots[slotIndex];
    const displacedCardId = targetSlot.cardId;

    // Clear previous slot if tile was already placed
    if (prevSlotIndex !== -1 && prevSlotIndex !== slotIndex) {
      this.slots[prevSlotIndex].cardId = null;
    }

    // Handle occupant in targetSlot (swap if moving from another slot, or return to dock)
    if (displacedCardId && displacedCardId !== cardId) {
      const displacedTile = this.tiles.find((t) => t.card.id === displacedCardId);
      if (displacedTile) {
        if (prevSlotIndex !== -1 && prevSlotIndex !== slotIndex) {
          this.slots[prevSlotIndex].cardId = displacedCardId;
          displacedTile.slotIndex = prevSlotIndex;
          this.moveTileTo(displacedTile, this.slots[prevSlotIndex].x, this.slots[prevSlotIndex].y, animate);
        } else {
          displacedTile.slotIndex = -1;
          this.moveTileTo(displacedTile, displacedTile.homeX, displacedTile.homeY, animate);
        }
      }
    }

    targetSlot.cardId = cardId;
    tile.slotIndex = slotIndex;
    tile.container.setDepth(18);
    this.moveTileTo(tile, targetSlot.x, targetSlot.y, animate);

    if (animate) {
      this.callbacks?.audio.playPlace();
      if (typeof navigator !== 'undefined' && navigator.vibrate) {
        navigator.vibrate(12);
      }
    }

    this.callbacks?.onStateChange();
    return true;
  }

  private returnTileToDock(tile: DominoTileObj, animate = true): void {
    if (tile.slotIndex !== -1) {
      this.slots[tile.slotIndex].cardId = null;
      tile.slotIndex = -1;
    }
    tile.container.setDepth(16);
    this.moveTileTo(tile, tile.homeX, tile.homeY, animate);
    if (animate) {
      this.callbacks?.audio.playPlace();
    }
    this.callbacks?.onStateChange();
  }

  private moveTileTo(tile: DominoTileObj, x: number, y: number, animate: boolean): void {
    this.tweens.killTweensOf(tile.container);
    if (!animate) {
      tile.container.setPosition(x, y).setScale(1).setAngle(0);
      return;
    }
    this.tweens.add({
      targets: tile.container,
      x,
      y,
      scaleX: 1,
      scaleY: 1,
      angle: 0,
      duration: 180,
      ease: 'Back.easeOut',
    });
  }

  public resetTrack(): void {
    this.clearTimers();
    this.tweens.killAll();
    this.smokePuff.setVisible(false).setAlpha(0);
    this.setSelectedCard(null);
    this.standAllDominoesUpright();

    for (const s of this.slots) {
      s.cardId = null;
    }
    for (const t of this.tiles) {
      t.slotIndex = -1;
      this.moveTileTo(t, t.homeX, t.homeY, true);
    }

    this.screen = 'playing';
    this.callbacks?.audio.playClick();
    this.callbacks?.onStateChange();
  }

  public recoverFromStall(): void {
    this.clearTimers();
    this.smokePuff.setVisible(false).setAlpha(0);
    this.standAllDominoesUpright();
    this.screen = 'playing';
    this.callbacks?.onStateChange();
  }

  private standAllDominoesUpright(): void {
    const all = this.triggerTile ? [this.triggerTile, ...this.tiles] : [...this.tiles];
    for (const t of all) {
      t.glow.clear();
      t.sprite.clearTint();
      const targetX = t.isTrigger
        ? this.triggerPos.x
        : t.slotIndex !== -1
          ? this.slots[t.slotIndex].x
          : t.homeX;
      const targetY = t.isTrigger
        ? this.triggerPos.y
        : t.slotIndex !== -1
          ? this.slots[t.slotIndex].y
          : t.homeY;
      this.tweens.add({
        targets: t.container,
        x: targetX,
        y: targetY,
        angle: 0,
        scaleX: 1,
        scaleY: 1,
        duration: 180,
        ease: 'Back.easeOut',
      });
    }
    this.drawConnectors(-1, -1);
    this.tweens.add({
      targets: this.brassBell,
      angle: 0,
      scaleX: this.brassBell.getData('baseScale') || 0.45,
      scaleY: this.brassBell.getData('baseScale') || 0.45,
      duration: 160,
    });
  }

  public runChain(): void {
    if (this.screen === 'animating' || this.screen === 'victory') return;
    this.callbacks?.audio.unlockAndStartBgm();
    this.setSelectedCard(null);
    this.clearTimers();
    this.smokePuff.setVisible(false).setAlpha(0);
    this.standAllDominoesUpright();

    const level = this.getCurrentLevel();
    const evaluation = evaluateChain(level, this.getPlacedIds());
    this.screen = 'animating';
    this.callbacks?.onStateChange();

    const STEP_MS = 340;

    // Step 0: Topple Trigger Domino!
    this.scheduleTimer(80, () => {
      if (this.triggerTile) {
        this.animateDominoTopple(this.triggerTile, 0);
        this.spawnSparkWave(this.triggerPos.x + this.cardW * 0.45, this.trackY, this.slots[0].x - this.cardW * 0.45, this.trackY);
        this.drawConnectors(0, -1);
      }
    });

    // Sequentially animate valid slots
    for (let i = 0; i < evaluation.validSlotCount; i++) {
      this.scheduleTimer(80 + (i + 1) * STEP_MS, () => {
        const slot = this.slots[i];
        const tile = this.tiles.find((t) => t.card.id === slot.cardId);
        if (tile) {
          this.animateDominoTopple(tile, i + 1);
        }
        const nextX = i + 1 < this.slots.length ? this.slots[i + 1].x - this.cardW * 0.45 : this.bellPos.x - 36;
        this.spawnSparkWave(slot.x + this.cardW * 0.45, this.trackY, nextX, this.trackY);
        this.drawConnectors(i + 1, -1);
      });
    }

    if (evaluation.ok) {
      // Ring the Brass Finish Bell & Celebrate!
      this.scheduleTimer(80 + (evaluation.validSlotCount + 1) * STEP_MS, () => {
        this.ringFinishBell();
        this.spawnConfettiBurst();
        this.callbacks?.audio.playBell();
        this.scheduleTimer(260, () => this.callbacks?.audio.playWin());
        this.scheduleTimer(700, () => {
          this.screen = 'victory';
          this.callbacks?.onLevelComplete(level);
          this.callbacks?.onStateChange();
        });
      });
    } else {
      // Stall at the broken link with comical smoke puff!
      const stallIdx = evaluation.stallSlotIndex;
      this.scheduleTimer(80 + (stallIdx + 1) * STEP_MS, () => {
        const slot = this.slots[stallIdx];
        const stalledTile = slot.cardId ? this.tiles.find((t) => t.card.id === slot.cardId) : null;
        this.drawConnectors(stallIdx - 1, stallIdx);
        this.animateStall(slot.x, slot.y, stalledTile || null);
        this.callbacks?.audio.playStall();
        if (typeof navigator !== 'undefined' && navigator.vibrate) {
          navigator.vibrate([30, 40, 30]);
        }
        this.screen = 'stalled';
        this.callbacks?.onChainStalled(evaluation);
        this.callbacks?.onStateChange();
      });
    }
  }

  private animateDominoTopple(tile: DominoTileObj, stepIdx: number): void {
    this.callbacks?.audio.playClack(stepIdx);
    tile.glow.clear();
    tile.glow.fillStyle(0x47d18c, 0.35);
    tile.glow.lineStyle(4, 0xffdf70, 0.95);
    tile.glow.fillRoundedRect(-this.cardW * 0.54, -this.cardH * 0.53, this.cardW * 1.08, this.cardH * 1.06, 14);
    tile.glow.strokeRoundedRect(-this.cardW * 0.54, -this.cardH * 0.53, this.cardW * 1.08, this.cardH * 1.06, 14);

    const baseX = tile.container.x;
    this.tweens.add({
      targets: tile.container,
      angle: 26,
      x: baseX + Math.min(18, this.cardW * 0.16),
      scaleX: 0.94,
      scaleY: 0.96,
      duration: 210,
      ease: 'Cubic.easeIn',
    });

    // Little golden spark pop at impact
    const emitter = this.add.particles(tile.container.x + this.cardW * 0.25, tile.container.y - 10, 'particle_spark', {
      speed: { min: 45, max: 130 },
      angle: { min: -120, max: 30 },
      scale: { start: 0.65, end: 0 },
      lifespan: 380,
      quantity: 8,
      emitting: false,
    });
    emitter.setDepth(55);
    emitter.explode(8);
    this.scheduleTimer(450, () => emitter.destroy());
  }

  private animateStall(x: number, y: number, tile: DominoTileObj | null): void {
    if (tile) {
      tile.glow.clear();
      tile.glow.fillStyle(0xe04838, 0.35);
      tile.glow.lineStyle(4, 0xff6b57, 1);
      tile.glow.fillRoundedRect(-this.cardW * 0.54, -this.cardH * 0.53, this.cardW * 1.08, this.cardH * 1.06, 14);
      tile.glow.strokeRoundedRect(-this.cardW * 0.54, -this.cardH * 0.53, this.cardW * 1.08, this.cardH * 1.06, 14);

      this.tweens.add({
        targets: tile.container,
        angle: { from: -12, to: 12 },
        duration: 65,
        yoyo: true,
        repeat: 4,
        onComplete: () => {
          tile.container.setAngle(-4);
        },
      });
    }

    // Comical Smoke Puff pop!
    const puffScale = Math.max(0.35, Math.min(0.62, this.cardW / 190));
    this.smokePuff
      .setPosition(x - this.cardW * 0.38, y - this.cardH * 0.28)
      .setScale(0.1)
      .setAlpha(0)
      .setAngle(-12)
      .setVisible(true);

    this.tweens.add({
      targets: this.smokePuff,
      scaleX: puffScale,
      scaleY: puffScale,
      alpha: 1,
      angle: 6,
      y: y - this.cardH * 0.42,
      duration: 280,
      ease: 'Back.easeOut',
    });
  }

  private spawnSparkWave(x1: number, y1: number, x2: number, y2: number): void {
    const dot = this.add.image(x1, y1, 'particle_spark').setScale(1.0).setDepth(52);
    this.tweens.add({
      targets: dot,
      x: x2,
      y: y2,
      scaleX: 0.4,
      scaleY: 0.4,
      duration: 220,
      ease: 'Quad.easeOut',
      onComplete: () => dot.destroy(),
    });
  }

  private ringFinishBell(): void {
    const baseScale = (this.brassBell.getData('baseScale') as number) || 0.48;
    this.tweens.add({
      targets: this.brassBell,
      angle: { from: -16, to: 16 },
      scaleX: baseScale * 1.12,
      scaleY: baseScale * 1.12,
      duration: 90,
      yoyo: true,
      repeat: 5,
      onComplete: () => {
        this.brassBell.setAngle(0).setScale(baseScale);
      },
    });

    // Expanding golden sound rings
    for (let r = 0; r < 2; r++) {
      this.scheduleTimer(r * 160, () => {
        const ring = this.add.circle(this.bellPos.x, this.bellPos.y - 10, 24).setStrokeStyle(4, 0xffdf70, 0.9).setDepth(50);
        this.tweens.add({
          targets: ring,
          scaleX: 3.4,
          scaleY: 3.4,
          alpha: 0,
          duration: 520,
          ease: 'Cubic.easeOut',
          onComplete: () => ring.destroy(),
        });
      });
    }
  }

  private spawnConfettiBurst(): void {
    const colors = [0xffdf70, 0xff6b57, 0x47d18c, 0x4dabf7, 0xf783ac];
    const w = this.scale.width;
    for (const cx of [w * 0.25, w * 0.5, w * 0.75]) {
      const emitter = this.add.particles(cx, this.trackY - 20, 'particle_confetti', {
        speed: { min: 140, max: 360 },
        angle: { min: 215, max: 325 },
        gravityY: 380,
        rotate: { min: 0, max: 360 },
        scale: { start: 1.1, end: 0.5 },
        tint: colors,
        lifespan: 1400,
        quantity: 22,
        emitting: false,
      });
      emitter.setDepth(65);
      emitter.explode(22);
      this.scheduleTimer(1500, () => emitter.destroy());
    }
  }

  private scheduleTimer(delayMs: number, cb: () => void): void {
    const t = this.time.delayedCall(delayMs, cb);
    this.activeTimers.push(t);
  }

  private clearTimers(): void {
    for (const t of this.activeTimers) {
      t.remove(false);
    }
    this.activeTimers = [];
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    this.layoutScene(gameSize.width, gameSize.height);
  }

  private layoutScene(w: number, h: number): void {
    if (!this.bgImage) return;

    // Cover viewport with tabletop background
    this.bgImage.setPosition(w / 2, h / 2);
    const scaleX = w / 2048;
    const scaleY = h / 1024;
    this.bgImage.setScale(Math.max(scaleX, scaleY));

    const numSlots = this.slots.length;
    const totalTrackNodes = numSlots + 2; // Trigger + N slots + Bell

    const isCompact = h < 460 || w < 860;
    const topSafe = isCompact ? 54 : 74;
    const dockHeight = Math.max(118, Math.min(200, h * (isCompact ? 0.30 : 0.31)));
    const actionGap = isCompact ? 42 : 52;
    const trackAreaTop = topSafe + 8;
    const trackAreaBottom = h - dockHeight - actionGap;
    const trackAreaHeight = Math.max(115, trackAreaBottom - trackAreaTop);
    this.trackY = trackAreaTop + trackAreaHeight * 0.52;

    // Calculate card size so all track nodes fit comfortably horizontally AND vertically
    const horizMargin = Math.max(26, w * 0.04);
    const availW = w - horizMargin * 2;
    const gapRatio = 0.28;
    const maxCardWFromTrack = availW / (totalTrackNodes + (totalTrackNodes - 1) * gapRatio);
    const maxCardHFromTrack = trackAreaHeight * 0.92;

    // Also ensure all dock cards fit in a single row inside the dock tray
    const numDockCards = Math.max(1, this.tiles.length);
    const dockAvailW = w - horizMargin * 2 - 28;
    const maxCardWFromDock = dockAvailW / (numDockCards + (numDockCards - 1) * 0.14);
    const maxCardHFromDock = (dockHeight - 26) * 0.92;

    const aspect = 187 / 338; // domino_tile body aspect ratio (~0.553)
    const rawH = Math.min(maxCardHFromTrack, maxCardHFromDock, 196);
    const rawW = Math.min(maxCardWFromTrack, maxCardWFromDock, rawH * aspect * 1.15);
    this.cardH = Math.max(96, Math.min(rawH, rawW / aspect));
    this.cardW = this.cardH * aspect;
    this.tileSpriteScale = this.cardH / 338;

    // Compute Track X positions (Trigger -> Slots -> Bell)
    const bellW = this.cardW * 0.85;
    const totalContentW = this.cardW * (numSlots + 1) + bellW;
    const remainingW = Math.max(24 * (totalTrackNodes - 1), availW - totalContentW);
    const stepGap = Math.min(54, remainingW / (totalTrackNodes - 1));
    const fullTrackW = totalContentW + stepGap * (totalTrackNodes - 1);
    const startX = (w - fullTrackW) / 2;

    this.triggerPos = {
      x: startX + this.cardW / 2,
      y: this.trackY,
    };

    for (let i = 0; i < numSlots; i++) {
      const sx = startX + this.cardW * (i + 1) + stepGap * (i + 1) + this.cardW / 2;
      this.slots[i].x = sx;
      this.slots[i].y = this.trackY;
    }

    this.bellPos = {
      x: startX + this.cardW * (numSlots + 1) + stepGap * (numSlots + 1) + bellW / 2,
      y: this.trackY + 4,
    };

    // Draw Brass Rail Track & Slot Frames
    this.drawTrackBase();
    this.drawConnectors(-1, -1);

    // Position Bell
    const bellScale = Math.max(0.28, Math.min(0.62, (this.cardH * 0.92) / 200));
    this.brassBell.setPosition(this.bellPos.x, this.bellPos.y).setScale(bellScale);
    this.brassBell.setData('baseScale', bellScale);
    this.bellShadow.setPosition(this.bellPos.x, this.bellPos.y + this.cardH * 0.36).setSize(this.cardW * 0.72, 18);

    // Draw Dock Wooden Tray
    this.dockRect = {
      x: Math.max(16, horizMargin - 8),
      y: h - dockHeight - 6,
      w: w - Math.max(16, horizMargin - 8) * 2,
      h: dockHeight,
    };
    this.dockY = this.dockRect.y + this.dockRect.h * 0.56;
    this.drawDockTray();

    // Layout Trigger Domino
    if (this.triggerTile) {
      this.applyDominoSizing(this.triggerTile);
      this.triggerTile.homeX = this.triggerPos.x;
      this.triggerTile.homeY = this.triggerPos.y;
      if (this.screen !== 'animating') {
        this.triggerTile.container.setPosition(this.triggerPos.x, this.triggerPos.y);
      }
    }

    // Layout Dock Dominoes & Placed Dominoes
    const dockSpacing = Math.min(this.cardW + 18, (this.dockRect.w - 30) / Math.max(1, this.tiles.length));
    const dockTotalW = dockSpacing * (this.tiles.length - 1);
    const dockStartX = w / 2 - dockTotalW / 2;

    this.tiles.forEach((tile, idx) => {
      this.applyDominoSizing(tile);
      tile.homeX = dockStartX + idx * dockSpacing;
      tile.homeY = this.dockY;

      if (!tile.isDragging && this.screen !== 'animating') {
        if (tile.slotIndex !== -1 && this.slots[tile.slotIndex]) {
          tile.container.setPosition(this.slots[tile.slotIndex].x, this.slots[tile.slotIndex].y);
        } else {
          tile.container.setPosition(tile.homeX, tile.homeY);
        }
      }
    });
  }

  private applyDominoSizing(tile: DominoTileObj): void {
    const scale = this.tileSpriteScale;
    tile.baseScale = scale;
    tile.sprite.setScale(scale);

    // Offset face content slightly left on domino_tile because its 3D wood bevel is on the right edge
    const faceOffsetX = tile.isTrigger ? 0 : -13 * scale;
    const faceW = (tile.isTrigger ? 150 : 138) * scale;
    const faceH = (tile.isTrigger ? 276 : 292) * scale;

    tile.shadow.setSize(this.cardW * 0.88, Math.max(14, this.cardH * 0.14));
    tile.shadow.setPosition(4, this.cardH * 0.44);

    const iconSize = Math.max(26, Math.min(62, faceW * 0.58, faceH * 0.30));
    tile.icon.setPosition(faceOffsetX, -faceH * 0.23).setDisplaySize(iconSize, iconSize);

    // Classic horizontal brass domino divider line
    tile.divider.clear();
    tile.divider.lineStyle(2, 0xc9922c, 0.75);
    tile.divider.beginPath();
    tile.divider.moveTo(faceOffsetX - faceW * 0.36, -faceH * 0.03);
    tile.divider.lineTo(faceOffsetX + faceW * 0.36, -faceH * 0.03);
    tile.divider.strokePath();

    // Crisp readable text in lower half of domino face (never splits words mid-word)
    const fontSize = Math.max(8.5, Math.min(12.5, faceW * 0.132));
    tile.label.setFontSize(`${fontSize.toFixed(1)}px`);
    tile.label.setWordWrapWidth(faceW * 0.86, false);
    tile.label.setPosition(faceOffsetX, faceH * 0.22);

    if (tile.badge) {
      const badgeSize = Math.max(9, Math.min(11, Math.floor(faceW * 0.12)));
      tile.badge.setFontSize(`${badgeSize}px`);
      tile.badge.setPosition(faceOffsetX, -faceH * 0.46);
    }

    if (!tile.isTrigger && tile.container.input) {
      const hitArea = new Phaser.Geom.Rectangle(-this.cardW * 0.56, -this.cardH * 0.55, this.cardW * 1.12, this.cardH * 1.1);
      tile.container.input.hitArea = hitArea;
    }
  }

  private drawTrackBase(): void {
    this.trackGraphics.clear();

    // Horizontal recessed brass rail behind all track stations
    const railX1 = this.triggerPos.x;
    const railX2 = this.bellPos.x;
    const railH = Math.max(16, this.cardH * 0.14);

    this.trackGraphics.fillStyle(0x143328, 0.75);
    this.trackGraphics.fillRoundedRect(railX1 - 12, this.trackY - railH / 2, railX2 - railX1 + 24, railH, 8);
    this.trackGraphics.lineStyle(2.5, 0xc9922c, 0.75);
    this.trackGraphics.strokeRoundedRect(railX1 - 12, this.trackY - railH / 2, railX2 - railX1 + 24, railH, 8);

    // Draw each recessed slot
    for (const s of this.slots) {
      s.bg.clear();
      const sw = this.cardW * 1.04;
      const sh = this.cardH * 1.04;

      // Dark felt recess
      s.bg.fillStyle(0x102e24, 0.65);
      s.bg.fillRoundedRect(s.x - sw / 2, s.y - sh / 2, sw, sh, 14);

      // Dashed-look brass corner frame
      s.bg.lineStyle(2.5, 0xe0b24c, 0.8);
      s.bg.strokeRoundedRect(s.x - sw / 2, s.y - sh / 2, sw, sh, 14);

      s.numText.setPosition(s.x, s.y);
      s.numText.setFontSize(`${Math.max(12, Math.min(16, Math.floor(this.cardW * 0.15)))}px`);
      s.hitZone.setPosition(s.x, s.y).setSize(sw, sh);
    }
  }

  private drawConnectors(litUpToIndex: number, stallIndex: number): void {
    const stations: { x: number; halfW: number }[] = [
      { x: this.triggerPos.x, halfW: this.cardW * 0.54 },
      ...this.slots.map((s) => ({ x: s.x, halfW: this.cardW * 0.54 })),
      { x: this.bellPos.x, halfW: this.cardW * 0.42 },
    ];

    for (let i = 0; i < this.connectorArrows.length; i++) {
      const g = this.connectorArrows[i];
      g.clear();
      const left = stations[i];
      const right = stations[i + 1];
      if (!left || !right) continue;

      const x1 = left.x + left.halfW + 3;
      const x2 = right.x - right.halfW - 3;
      const cy = this.trackY;
      if (x2 - x1 < 8) continue;

      const isLit = i <= litUpToIndex;
      const isStalled = i === stallIndex;
      const color = isStalled ? 0xff5a47 : isLit ? 0x52e09b : 0xf2c85b;

      g.lineStyle(isLit ? 5 : 3.5, color, isLit ? 1 : 0.9);
      g.beginPath();
      g.moveTo(x1, cy);
      g.lineTo(x2 - 8, cy);
      g.strokePath();

      // Crisp directional arrowhead
      g.fillStyle(color, 1);
      g.beginPath();
      g.moveTo(x2, cy);
      g.lineTo(x2 - 11, cy - 7);
      g.lineTo(x2 - 11, cy + 7);
      g.closePath();
      g.fillPath();
    }
  }

  private drawDockTray(): void {
    const { x, y, w, h } = this.dockRect;
    this.dockGraphics.clear();

    // Warm dark walnut recessed dock
    this.dockGraphics.fillStyle(0x2e190d, 0.9);
    this.dockGraphics.fillRoundedRect(x, y, w, h, 16);

    // Brass trim border
    this.dockGraphics.lineStyle(3, 0xc9922c, 0.92);
    this.dockGraphics.strokeRoundedRect(x, y, w, h, 16);

    // Inner felt strip
    this.dockGraphics.fillStyle(0x1c1008, 0.55);
    this.dockGraphics.fillRoundedRect(x + 8, y + 22, w - 16, h - 30, 10);

    const isCoarse = typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches;
    this.dockLabel.setText(
      isCoarse
        ? 'EVENT DOMINO TRAY — Drag or tap a tile, then tap a slot'
        : 'EVENT DOMINO TRAY — Drag or click a tile to wire the track'
    );
    this.dockLabel.setPosition(x + w / 2, y + 5);
    this.dockLabel.setFontSize(h < 135 ? '11px' : '13px');
  }
}
