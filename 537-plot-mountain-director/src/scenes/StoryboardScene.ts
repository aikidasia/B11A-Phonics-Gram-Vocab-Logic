import Phaser from 'phaser';
import EventEmitter from 'eventemitter3';
import { STATIONS, STORIES } from '../data/stories';
import { StudioAudio } from '../audio/StudioAudio';
import {
  CelEffectType,
  GameHandleState,
  GameScreen,
  SaveData,
  StoryBeat,
  StoryData,
} from '../types';

interface StageLayout {
  w: number;
  h: number;
  topPad: number;
  trayTop: number;
  trayHeight: number;
  stageTop: number;
  stageBottom: number;
  cardW: number;
  cardH: number;
  slotW: number;
  slotH: number;
  stationPts: Array<{ x: number; y: number }>;
  trayPts: Array<{ x: number; y: number }>;
}

interface CardItem {
  beat: StoryBeat;
  container: Phaser.GameObjects.Container;
  bg: Phaser.GameObjects.Graphics;
  art: Phaser.GameObjects.Image;
  titleText: Phaser.GameObjects.Text;
  captionText: Phaser.GameObjects.Text;
  badgeText: Phaser.GameObjects.Text;
  homeIndex: number;
  homeX: number;
  homeY: number;
  placedStation: number | null;
  dragging: boolean;
  dragMoved: boolean;
  downX: number;
  downY: number;
}

interface StationSlot {
  index: number;
  container: Phaser.GameObjects.Container;
  bg: Phaser.GameObjects.Graphics;
  labelText: Phaser.GameObjects.Text;
  subText: Phaser.GameObjects.Text;
  checkBadge: Phaser.GameObjects.Text;
  x: number;
  y: number;
  card: CardItem | null;
  highlightPulse: number;
}

export class StoryboardScene extends Phaser.Scene {
  public readonly bus = new EventEmitter();
  private audio!: StudioAudio;
  private saveData!: SaveData;
  private onSaveDirty!: (data: SaveData) => void;

  private screen: GameScreen = 'title';
  private storyIndex = 0;
  private score = 0;
  private mistakes = 0;
  private directorsCutActive = false;
  private selectedCardId: string | null = null;
  private hoveredStation: number | null = null;
  private clueTargetStation: number | null = null;
  private ready = false;

  private layout!: StageLayout;
  private bgImage!: Phaser.GameObjects.Image;
  private mountainGfx!: Phaser.GameObjects.Graphics;
  private trayGfx!: Phaser.GameObjects.Graphics;
  private pageFlipGfx!: Phaser.GameObjects.Graphics;
  private stations: StationSlot[] = [];
  private cards: CardItem[] = [];

  // Cinema mini-film display objects
  private cinemaContainer!: Phaser.GameObjects.Container;
  private cinemaBackdrop!: Phaser.GameObjects.Rectangle;
  private cinemaFrameGfx!: Phaser.GameObjects.Graphics;
  private cinemaArt!: Phaser.GameObjects.Image;
  private cinemaMaskGfx!: Phaser.GameObjects.Graphics;
  private cinemaMask!: Phaser.Display.Masks.GeometryMask;
  private cinemaParticles!: Phaser.GameObjects.Particles.ParticleEmitter;
  private cinemaBeats: StoryBeat[] = [];
  private cinemaBeatIndex = 0;
  private cinemaBeatTimer = 0;
  private readonly cinemaBeatDuration = 3.6;
  private cinemaKenBurnsTween: Phaser.Tweens.Tween | null = null;
  private cinemaActive = false;

  // Ambient & VFX
  private ambientTimer = 0;
  private prevGamepadButtons: boolean[] = [];
  private prevGamepadAxisX = 0;
  private gamepadFocusStation = 0;

  // Resize listener ref for clean teardown
  private boundOnResize?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'StoryboardScene' });
  }

  public configure(
    audio: StudioAudio,
    saveData: SaveData,
    onSaveDirty: (data: SaveData) => void,
  ): void {
    this.audio = audio;
    this.saveData = saveData;
    this.onSaveDirty = onSaveDirty;
    this.score = saveData.totalScore || 0;
    this.storyIndex = Math.max(
      0,
      Math.min(STORIES.length - 1, saveData.lastStoryIndex || 0),
    );
  }

  public preload(): void {
    this.load.image('sketchpad_bg', 'assets/backgrounds/sketchpad_bg.png');
    this.load.image('mentor_director', 'assets/sprites/mentor_director.png');

    for (const story of STORIES) {
      for (const beat of story.beats) {
        this.load.image(beat.imageKey, beat.imagePath);
      }
      this.load.image(story.directorsCut.imageKey, story.directorsCut.imagePath);
    }
  }

  public create(): void {
    // Reset per-run flags
    this.ready = false;
    this.selectedCardId = null;
    this.hoveredStation = null;
    this.cinemaActive = false;

    this.createProceduralTextures();

    this.layout = this.computeLayout(this.scale.width, this.scale.height);

    // Background sketchpad paper
    this.bgImage = this.add.image(
      this.layout.w / 2,
      this.layout.h / 2,
      'sketchpad_bg',
    );
    this.bgImage.setDepth(0);
    this.fitBackground();

    // Mountain & Tray graphics layers
    this.mountainGfx = this.add.graphics().setDepth(5);
    this.trayGfx = this.add.graphics().setDepth(8);

    // Cinema stage (hidden until mini-film plays)
    this.buildCinemaLayer();

    // Page flip overlay graphic
    this.pageFlipGfx = this.add.graphics().setDepth(300);

    // Build initial story behind title screen so the live world is visible!
    this.loadStory(this.storyIndex, false);
    this.screen = 'title';

    // Global drag handlers
    this.input.on(
      'dragstart',
      (_pointer: Phaser.Input.Pointer, obj: Phaser.GameObjects.GameObject) => {
        const card = this.findCardByContainer(obj);
        if (!card || this.screen !== 'playing') return;
        this.audio.unlockAndStartBgm();
        card.dragging = true;
        card.container.setDepth(120);
        this.tweens.killTweensOf(card.container);
        this.tweens.add({
          targets: card.container,
          scaleX: 1.06,
          scaleY: 1.06,
          angle: Phaser.Math.Between(-2, 2),
          duration: 120,
          ease: 'Quad.easeOut',
        });
        this.audio.playCardPickup();
      },
    );

    this.input.on(
      'drag',
      (
        _pointer: Phaser.Input.Pointer,
        obj: Phaser.GameObjects.GameObject,
        dragX: number,
        dragY: number,
      ) => {
        const card = this.findCardByContainer(obj);
        if (!card || !card.dragging || this.screen !== 'playing') return;
        if (Math.hypot(dragX - card.downX, dragY - card.downY) > 10) {
          card.dragMoved = true;
        }
        card.container.setPosition(dragX, dragY);
        const nearest = this.findNearestEmptyStation(dragX, dragY);
        if (nearest !== this.hoveredStation) {
          this.hoveredStation = nearest;
          this.redrawStations();
        }
      },
    );

    this.input.on(
      'dragend',
      (_pointer: Phaser.Input.Pointer, obj: Phaser.GameObjects.GameObject) => {
        const card = this.findCardByContainer(obj);
        if (!card || !card.dragging) return;
        card.dragging = false;
        const dropStation = this.hoveredStation;
        this.hoveredStation = null;
        this.redrawStations();

        if (!card.dragMoved) {
          // Treat as a click-to-select!
          this.returnCardToHome(card, true);
          this.toggleSelectCard(card);
          return;
        }

        if (dropStation !== null) {
          this.attemptPlacement(card, dropStation);
        } else {
          this.returnCardToHome(card, false);
        }
      },
    );

    // Keyboard shortcuts
    this.input.keyboard?.on('keydown', (ev: KeyboardEvent) => {
      if (this.screen === 'title') {
        if (ev.code === 'Enter' || ev.code === 'Space') {
          this.enterGameplayFromTitle();
        }
        return;
      }
      if (this.screen === 'cinema') {
        if (ev.code === 'Space' || ev.code === 'ArrowRight' || ev.code === 'Enter') {
          this.advanceCinemaBeat();
        } else if (ev.code === 'Escape') {
          this.skipCinema();
        }
        return;
      }
      if (this.screen !== 'playing') return;

      if (ev.key >= '1' && ev.key <= '5') {
        const idx = parseInt(ev.key, 10) - 1;
        const unplaced = this.cards.filter((c) => c.placedStation === null);
        if (unplaced[idx]) {
          this.toggleSelectCard(unplaced[idx]);
        }
      } else if (ev.code === 'KeyH') {
        this.triggerClue();
      } else if (ev.code === 'KeyM') {
        this.bus.emit('toggle-mute-request');
      } else if (ev.code === 'Escape') {
        this.clearSelection();
      }
    });

    // Responsive resize
    this.boundOnResize = (gameSize: Phaser.Structs.Size) => {
      this.handleResize(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.boundOnResize);

    this.events.once('shutdown', () => {
      if (this.boundOnResize) {
        this.scale.off('resize', this.boundOnResize);
      }
    });

    this.ready = true;
    this.bus.emit('scene-ready');
    this.emitState();
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.stepSimulation(dt);
    this.pollGamepad();
  }

  /** Deterministic step function used both by update() and window.game.sim(seconds) */
  public stepSimulation(dt: number): void {
    if (!this.ready) return;

    this.ambientTimer += dt;

    // Gentle pulse on hovered or clue-highlighted station
    let needsStationRedraw = false;
    for (const s of this.stations) {
      const targetPulse =
        this.hoveredStation === s.index || this.clueTargetStation === s.index
          ? 1
          : 0;
      if (Math.abs(s.highlightPulse - targetPulse) > 0.01) {
        s.highlightPulse = Phaser.Math.Linear(s.highlightPulse, targetPulse, Math.min(1, dt * 10));
        needsStationRedraw = true;
      }
    }
    if (needsStationRedraw) {
      this.redrawStations();
    }

    // Advance animated mini-film timer
    if (this.screen === 'cinema' && this.cinemaActive) {
      this.cinemaBeatTimer += dt;
      if (this.cinemaBeatTimer >= this.cinemaBeatDuration) {
        this.advanceCinemaBeat();
      }
    }
  }

  public getState(): GameHandleState {
    const story = this.getCurrentStory();
    const placedCount = this.stations.filter((s) => s.card !== null).length;
    return {
      screen: this.screen,
      score: this.score,
      lives: 3,
      storyIndex: this.storyIndex,
      storyId: story.id,
      placedCount,
      mistakes: this.mistakes,
      directorsCutActive: this.directorsCutActive,
      directorsCutUnlocked: this.isDirectorsCutUnlocked(story.id),
      cinemaBeatIndex: this.cinemaBeatIndex,
      player: {
        selectedCardId: this.selectedCardId,
        completedStories: this.saveData.completedStoryIds.length,
      },
    };
  }

  public getCurrentStory(): StoryData {
    return STORIES[this.storyIndex];
  }

  public getSaveData(): SaveData {
    return this.saveData;
  }

  public isDirectorsCutUnlocked(storyId: string): boolean {
    return this.saveData.unlockedDirectorsCuts.includes(storyId);
  }

  public enterGameplayFromTitle(): void {
    if (this.screen !== 'title') return;
    this.audio.unlockAndStartBgm();
    this.screen = 'playing';
    this.playPageFlipTransition();
    this.emitState();
  }

  public startStory(index: number): void {
    const clamped = Math.max(0, Math.min(STORIES.length - 1, index));
    this.audio.unlockAndStartBgm();
    if (this.screen === 'cinema') {
      this.stopCinemaVisuals();
    }
    this.storyIndex = clamped;
    this.saveData.lastStoryIndex = clamped;
    this.onSaveDirty(this.saveData);
    this.screen = 'playing';
    this.playPageFlipTransition(() => {
      this.loadStory(clamped, false);
      this.emitState();
    });
  }

  public toggleDirectorsCut(): boolean {
    const story = this.getCurrentStory();
    if (!this.isDirectorsCutUnlocked(story.id)) return false;
    this.directorsCutActive = !this.directorsCutActive;
    this.audio.playCardPickup();
    // If all 5 stations are placed, swap the bonus panel right on the mountain!
    const allPlaced = this.stations.every((s) => s.card !== null);
    if (allPlaced) {
      this.swapDirectorsCutOnMountain(this.directorsCutActive);
    } else {
      this.loadStory(this.storyIndex, this.directorsCutActive);
    }
    this.emitState();
    return this.directorsCutActive;
  }

  public triggerClue(): string {
    if (this.screen !== 'playing') return '';
    this.audio.unlockAndStartBgm();
    this.audio.playMentorChime();

    // Find the first empty station in narrative order (0 -> 4)
    const emptyStation = this.stations.find((s) => s.card === null);
    if (!emptyStation) {
      const msg = 'All five beats are in place — ready to roll the film!';
      this.bus.emit('mentor-clue', msg, null);
      return msg;
    }

    const story = this.getCurrentStory();
    const beat = this.getActiveBeatForStation(story, emptyStation.index);
    const stationMeta = STATIONS[emptyStation.index];
    this.clueTargetStation = emptyStation.index;
    this.redrawStations();

    const msg = `For ${stationMeta.label}: ${beat.clue}`;
    this.bus.emit('mentor-clue', msg, emptyStation.index);
    return msg;
  }

  public highlightClueCard(): void {
    if (this.clueTargetStation === null || this.screen !== 'playing') return;
    const card = this.cards.find(
      (c) => c.placedStation === null && c.beat.stationIndex === this.clueTargetStation,
    );
    if (!card) return;
    this.selectCard(card);
    this.tweens.add({
      targets: card.container,
      y: card.homeY - 14,
      duration: 180,
      yoyo: true,
      repeat: 1,
      ease: 'Sine.easeInOut',
    });
  }

  public clearClueHighlight(): void {
    this.clueTargetStation = null;
    this.redrawStations();
  }

  public placeCardAtStation(cardId: string, stationIndex: number): boolean {
    if (this.screen !== 'playing') return false;
    const card = this.cards.find((c) => c.beat.id === cardId && c.placedStation === null);
    if (!card) return false;
    return this.attemptPlacement(card, stationIndex);
  }

  public startMiniFilm(useDirectorsCut?: boolean): void {
    const story = this.getCurrentStory();
    if (typeof useDirectorsCut === 'boolean') {
      this.directorsCutActive =
        useDirectorsCut && this.isDirectorsCutUnlocked(story.id);
    }

    this.clearSelection();
    this.clearClueHighlight();
    this.screen = 'cinema';
    this.cinemaActive = true;
    this.cinemaBeatIndex = 0;
    this.cinemaBeatTimer = 0;

    // Build ordered 5-beat sequence (with Director's Cut swap if active)
    this.cinemaBeats = story.beats.map((b, idx) =>
      this.directorsCutActive && idx === story.directorsCut.replacesStationIndex
        ? story.directorsCut
        : b,
    );

    if (this.directorsCutActive && !this.saveData.watchedDirectorsCuts.includes(story.id)) {
      this.saveData.watchedDirectorsCuts.push(story.id);
      this.score += 150;
      this.saveData.totalScore = this.score;
      this.onSaveDirty(this.saveData);
    }

    this.audio.setBgmDuck(true);
    this.cinemaContainer.setVisible(true);
    this.layoutCinema();
    this.showCinemaBeat(0);
    this.emitState();
  }

  public advanceCinemaBeat(): void {
    if (this.screen !== 'cinema' || !this.cinemaActive) return;
    const next = this.cinemaBeatIndex + 1;
    if (next >= this.cinemaBeats.length) {
      this.finishCinema();
    } else {
      this.cinemaBeatIndex = next;
      this.cinemaBeatTimer = 0;
      this.showCinemaBeat(next);
      this.emitState();
    }
  }

  public skipCinema(): void {
    if (this.screen !== 'cinema') return;
    this.finishCinema();
  }

  // ---------- Internal Scene Construction ----------

  private createProceduralTextures(): void {
    if (!this.textures.exists('fx_ink_blot')) {
      const g = this.add.graphics();
      g.fillStyle(0x2a1b16, 1);
      g.fillCircle(16, 16, 11);
      g.fillCircle(9, 10, 5);
      g.fillCircle(23, 12, 4);
      g.fillCircle(14, 24, 5);
      g.fillCircle(24, 22, 3);
      g.generateTexture('fx_ink_blot', 32, 32);
      g.destroy();
    }

    if (!this.textures.exists('fx_sparkle')) {
      const g = this.add.graphics();
      g.fillStyle(0xf6ca5a, 1);
      g.beginPath();
      g.moveTo(12, 0);
      g.lineTo(15, 9);
      g.lineTo(24, 12);
      g.lineTo(15, 15);
      g.lineTo(12, 24);
      g.lineTo(9, 15);
      g.lineTo(0, 12);
      g.lineTo(9, 9);
      g.closePath();
      g.fillPath();
      g.generateTexture('fx_sparkle', 24, 24);
      g.destroy();
    }

    if (!this.textures.exists('fx_puff')) {
      const g = this.add.graphics();
      g.fillStyle(0xfff9ec, 0.9);
      g.fillCircle(12, 12, 10);
      g.generateTexture('fx_puff', 24, 24);
      g.destroy();
    }
  }

  private computeLayout(w: number, h: number): StageLayout {
    const compact = h < 460;
    const topPad = compact ? 48 : Math.max(58, Math.min(72, h * 0.1));
    const trayHeight = compact
      ? Math.max(96, Math.min(114, h * 0.28))
      : Math.max(130, Math.min(182, h * 0.27));
    const trayTop = h - trayHeight;
    const stageTop = topPad + (compact ? 4 : 8);
    const stageBottom = trayTop - (compact ? 6 : 12);
    const stageH = Math.max(120, stageBottom - stageTop);

    const sideMargin = Math.max(18, Math.min(34, w * 0.028));
    const availW = w - sideMargin * 2;
    const cardGap = Math.max(8, Math.min(16, availW * 0.014));
    const cardW = Math.min((availW - cardGap * 4) / 5, trayHeight * 1.24, 196);
    const cardH = Math.min(trayHeight - (compact ? 14 : 22), cardW * 0.86);

    const slotW = Math.min(cardW * 0.96, (availW - 24) / 5.15);
    const slotH = Math.min(cardH * 0.96, stageH * 0.44);

    // Compute station centers safely clamped inside stageTop..stageBottom
    const minCenterY = stageTop + slotH * 0.5 + (compact ? 16 : 22);
    const maxCenterY = stageBottom - slotH * 0.5 - 6;

    const stationPts = STATIONS.map((st) => {
      const x = sideMargin + slotW * 0.5 + st.index * ((availW - slotW) / 4);
      const rawY = stageTop + st.ny * stageH;
      const y = Phaser.Math.Clamp(rawY, minCenterY, maxCenterY);
      return { x, y };
    });

    const totalCardsW = cardW * 5 + cardGap * 4;
    const trayStartX = (w - totalCardsW) / 2 + cardW / 2;
    const trayCenterY = trayTop + trayHeight / 2 + (compact ? 2 : 3);
    const trayPts = Array.from({ length: 5 }, (_, i) => ({
      x: trayStartX + i * (cardW + cardGap),
      y: trayCenterY,
    }));

    return {
      w,
      h,
      topPad,
      trayTop,
      trayHeight,
      stageTop,
      stageBottom,
      cardW,
      cardH,
      slotW,
      slotH,
      stationPts,
      trayPts,
    };
  }

  private fitBackground(): void {
    const tex = this.textures.get('sketchpad_bg');
    const src = tex.getSourceImage() as HTMLImageElement | undefined;
    const tw = src?.width || 2048;
    const th = src?.height || 1024;
    const scale = Math.max(this.layout.w / tw, this.layout.h / th);
    this.bgImage
      .setPosition(this.layout.w / 2, this.layout.h / 2)
      .setScale(scale);
  }

  private loadStory(index: number, useDirectorsCut: boolean): void {
    this.storyIndex = index;
    const story = STORIES[index];
    this.directorsCutActive =
      useDirectorsCut && this.isDirectorsCutUnlocked(story.id);
    this.mistakes = 0;
    this.selectedCardId = null;
    this.hoveredStation = null;
    this.clueTargetStation = null;

    // Clear old stations & cards
    for (const s of this.stations) s.container.destroy();
    for (const c of this.cards) c.container.destroy();
    this.stations = [];
    this.cards = [];

    this.drawMountainAndTray();
    this.buildStations();
    this.buildScrambledCards(story);
  }

  private getActiveBeatForStation(story: StoryData, stationIdx: number): StoryBeat {
    if (
      this.directorsCutActive &&
      stationIdx === story.directorsCut.replacesStationIndex
    ) {
      return story.directorsCut;
    }
    return story.beats[stationIdx];
  }

  private drawMountainAndTray(): void {
    const { w, h, trayTop, trayHeight, stationPts } = this.layout;

    // 1. Mountain curve, warm elevation markers, and dashed drafting contours
    const g = this.mountainGfx;
    g.clear();

    const curvePoints = stationPts.map((p) => new Phaser.Math.Vector2(p.x, p.y));
    const spline = new Phaser.Curves.Spline(curvePoints);
    const sampled = spline.getPoints(64);

    // Subtle warm elevation guide bands
    const peakY = stationPts[2].y;
    const baseY = stationPts[0].y;
    g.lineStyle(1, 0x8c6d4f, 0.22);
    for (let i = 0; i <= 3; i++) {
      const ly = Phaser.Math.Linear(peakY, baseY, i / 3);
      g.beginPath();
      g.moveTo(26, ly);
      g.lineTo(w - 26, ly);
      g.strokePath();
    }

    // Soft translucent mountain silhouette fill under the curve
    g.fillStyle(0xd9a85b, 0.14);
    g.beginPath();
    g.moveTo(sampled[0].x, trayTop - 4);
    for (const pt of sampled) {
      g.lineTo(pt.x, pt.y);
    }
    g.lineTo(sampled[sampled.length - 1].x, trayTop - 4);
    g.closePath();
    g.fillPath();

    // Base sepia ink storyboard arc
    g.lineStyle(4, 0x4b3527, 0.55);
    g.beginPath();
    g.moveTo(sampled[0].x, sampled[0].y);
    for (let i = 1; i < sampled.length; i++) {
      g.lineTo(sampled[i].x, sampled[i].y);
    }
    g.strokePath();

    // Highlighted golden ink arc connecting placed stations
    const placedCount = this.stations.filter((s) => s.card !== null).length;
    if (placedCount > 0) {
      const progressFrac = Math.min(1, placedCount / 5);
      const maxIdx = Math.max(1, Math.floor(progressFrac * (sampled.length - 1)));
      g.lineStyle(6, 0xe29d2c, 0.92);
      g.beginPath();
      g.moveTo(sampled[0].x, sampled[0].y);
      for (let i = 1; i <= maxIdx; i++) {
        g.lineTo(sampled[i].x, sampled[i].y);
      }
      g.strokePath();
    }

    // 2. Bottom Storyboard Tray backdrop
    const tg = this.trayGfx;
    tg.clear();
    tg.fillStyle(0x2c1e16, 0.12);
    tg.fillRoundedRect(10, trayTop - 4, w - 20, trayHeight + 6, 14);
    tg.fillStyle(0xf3e6c8, 0.9);
    tg.fillRoundedRect(12, trayTop, w - 24, trayHeight - 4, 12);
    tg.lineStyle(2.5, 0x3b271c, 0.85);
    tg.strokeRoundedRect(12, trayTop, w - 24, trayHeight - 4, 12);
  }

  private buildStations(): void {
    const { slotW, slotH, stationPts, h } = this.layout;
    const compact = h < 460;

    for (let i = 0; i < STATIONS.length; i++) {
      const meta = STATIONS[i];
      const pt = stationPts[i];
      const container = this.add.container(pt.x, pt.y).setDepth(20);

      const bg = this.add.graphics();
      const labelText = this.add
        .text(0, -slotH / 2 - (compact ? 11 : 14), meta.shortLabel.toUpperCase(), {
          fontFamily: '"Varela Round", sans-serif',
          fontSize: compact ? '10.5px' : '12px',
          fontStyle: 'bold',
          color: meta.index === 2 ? '#a53a24' : '#3a261b',
          backgroundColor: 'rgba(248,240,220,0.92)',
          padding: { x: 6, y: 2 },
        })
        .setOrigin(0.5, 0.5);

      const subText = this.add
        .text(0, 4, `${meta.elevationLabel}\nTap or Drop Here`, {
          fontFamily: '"Varela Round", sans-serif',
          fontSize: compact ? '10px' : '11.5px',
          color: '#6b513e',
          align: 'center',
        })
        .setOrigin(0.5, 0.5);

      const checkBadge = this.add
        .text(slotW / 2 - 8, -slotH / 2 + 8, '✓', {
          fontFamily: '"Varela Round", sans-serif',
          fontSize: '15px',
          fontStyle: 'bold',
          color: '#fffaf0',
          backgroundColor: '#3f7a56',
          padding: { x: 5, y: 1 },
        })
        .setOrigin(0.5, 0.5)
        .setVisible(false);

      container.add([bg, labelText, subText, checkBadge]);
      container.setSize(slotW, slotH);
      container.setInteractive({ useHandCursor: true });

      const slot: StationSlot = {
        index: i,
        container,
        bg,
        labelText,
        subText,
        checkBadge,
        x: pt.x,
        y: pt.y,
        card: null,
        highlightPulse: 0,
      };

      container.on('pointerdown', () => {
        if (this.screen !== 'playing') return;
        if (slot.card !== null) return;
        if (this.selectedCardId) {
          this.placeCardAtStation(this.selectedCardId, slot.index);
        }
      });

      this.stations.push(slot);
    }

    this.redrawStations();
  }

  private redrawStations(): void {
    const { slotW, slotH } = this.layout;
    for (const s of this.stations) {
      const g = s.bg;
      g.clear();

      const isPeak = s.index === 2;
      const isHovered = this.hoveredStation === s.index;
      const isClue = this.clueTargetStation === s.index;
      const isFilled = s.card !== null;

      // Soft warm shadow
      g.fillStyle(0x2c1e16, 0.14);
      g.fillRoundedRect(-slotW / 2 + 3, -slotH / 2 + 4, slotW, slotH, 10);

      // Station paper plate
      const fillColor = isFilled
        ? 0xfbf4e3
        : isHovered || isClue
          ? 0xfff3cf
          : 0xf7ecd4;
      g.fillStyle(fillColor, isFilled ? 0.96 : 0.86);
      g.fillRoundedRect(-slotW / 2, -slotH / 2, slotW, slotH, 10);

      // Border
      const borderColor = isFilled
        ? 0x3f7a56
        : isHovered
          ? 0xd98c2b
          : isClue
            ? 0xb84a32
            : isPeak
              ? 0xb84a32
              : 0x6b4f3b;
      const borderW = isHovered || isClue || isPeak ? 3 : 2;
      g.lineStyle(borderW, borderColor, 0.95);
      g.strokeRoundedRect(-slotW / 2, -slotH / 2, slotW, slotH, 10);

      // Subtle golden halo when hovered or clue target
      if ((isHovered || isClue) && !isFilled) {
        g.lineStyle(5, 0xf2c14e, 0.45);
        g.strokeRoundedRect(
          -slotW / 2 - 4,
          -slotH / 2 - 4,
          slotW + 8,
          slotH + 8,
          13,
        );
      }

      s.subText.setVisible(!isFilled);
      s.checkBadge.setVisible(isFilled);
    }
  }

  private buildScrambledCards(story: StoryData): void {
    const { cardW, cardH, trayPts, h } = this.layout;
    const compact = h < 460;

    // Deterministic non-trivial scramble so cards are never already in 0,1,2,3,4 order
    const order = [2, 4, 0, 3, 1];
    // Rotate scramble slightly per story so each story feels fresh
    const shift = this.storyIndex % 5;
    const scrambled = order.map((v) => (v + shift) % 5);

    scrambled.forEach((stationIdx, homeIndex) => {
      const beat = this.getActiveBeatForStation(story, stationIdx);
      const pt = trayPts[homeIndex];
      const container = this.add.container(pt.x, pt.y).setDepth(40 + homeIndex);

      const bg = this.add.graphics();

      // Framed 4:3 mini-illustration at top of card
      const pad = compact ? 5 : 7;
      const imgW = cardW - pad * 2;
      const imgH = Math.min(cardH * (compact ? 0.5 : 0.58), imgW * 0.72);
      const imgY = -cardH / 2 + pad + imgH / 2;

      const art = this.add.image(0, imgY, beat.imageKey);
      art.setDisplaySize(imgW, imgH);

      const titleY = imgY + imgH / 2 + (compact ? 17 : 13);
      const titleText = this.add
        .text(0, titleY, beat.title, {
          fontFamily: '"Spectral", serif',
          fontSize: compact ? '10.5px' : '13px',
          fontStyle: 'bold',
          color: '#2c1e16',
          align: 'center',
          wordWrap: { width: cardW - 10 },
        })
        .setOrigin(0.5, 0.5);

      const captionText = this.add
        .text(0, titleY + (compact ? 14 : 18), beat.shortCaption, {
          fontFamily: '"Varela Round", sans-serif',
          fontSize: compact ? '9px' : '10.5px',
          color: '#5c4333',
          align: 'center',
          wordWrap: { width: cardW - 12 },
        })
        .setOrigin(0.5, 0.5)
        .setVisible(!compact || cardH >= 96);

      const badgeText = this.add
        .text(-cardW / 2 + 12, -cardH / 2 + 11, beat.isDirectorsCut ? '★' : '', {
          fontFamily: '"Varela Round", sans-serif',
          fontSize: '14px',
          color: '#fffaf0',
          backgroundColor: '#d98c2b',
          padding: { x: 4, y: 1 },
        })
        .setOrigin(0.5, 0.5)
        .setVisible(Boolean(beat.isDirectorsCut));

      container.add([bg, art, titleText, captionText, badgeText]);
      container.setSize(cardW, cardH);
      container.setInteractive({ draggable: true, useHandCursor: true });

      const item: CardItem = {
        beat,
        container,
        bg,
        art,
        titleText,
        captionText,
        badgeText,
        homeIndex,
        homeX: pt.x,
        homeY: pt.y,
        placedStation: null,
        dragging: false,
        dragMoved: false,
        downX: pt.x,
        downY: pt.y,
      };

      container.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
        if (this.screen !== 'playing' || item.placedStation !== null) return;
        this.audio.unlockAndStartBgm();
        item.dragMoved = false;
        item.downX = pointer.x;
        item.downY = pointer.y;
      });

      this.drawCardFrame(item, false);
      this.cards.push(item);
    });
  }

  private drawCardFrame(item: CardItem, selected: boolean): void {
    const { cardW, cardH } = this.layout;
    const g = item.bg;
    g.clear();

    // Drop shadow
    g.fillStyle(0x241710, selected ? 0.34 : 0.2);
    g.fillRoundedRect(-cardW / 2 + 3, -cardH / 2 + 5, cardW, cardH, 9);

    // Cardstock cream background
    const fill = item.beat.isDirectorsCut ? 0xfff4d4 : 0xfdf8ea;
    g.fillStyle(fill, 1);
    g.fillRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 9);

    // Outer ink border
    const borderCol = selected
      ? 0xd98c2b
      : item.beat.isDirectorsCut
        ? 0xd98c2b
        : item.placedStation !== null
          ? 0x3f7a56
          : 0x2c1e16;
    g.lineStyle(selected ? 3.5 : 2, borderCol, 1);
    g.strokeRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 9);

    if (selected) {
      g.lineStyle(4, 0xf6c967, 0.55);
      g.strokeRoundedRect(-cardW / 2 - 4, -cardH / 2 - 4, cardW + 8, cardH + 8, 12);
    }
  }

  private toggleSelectCard(card: CardItem): void {
    if (card.placedStation !== null) return;
    if (this.selectedCardId === card.beat.id) {
      this.clearSelection();
    } else {
      this.selectCard(card);
    }
  }

  private selectCard(card: CardItem): void {
    this.clearSelection();
    this.selectedCardId = card.beat.id;
    this.drawCardFrame(card, true);
    card.container.setDepth(95);
    this.tweens.add({
      targets: card.container,
      y: card.homeY - 10,
      scaleX: 1.04,
      scaleY: 1.04,
      duration: 140,
      ease: 'Back.easeOut',
    });
    this.bus.emit('card-selected', card.beat);
    this.emitState();
  }

  private clearSelection(): void {
    if (!this.selectedCardId) return;
    const prev = this.cards.find((c) => c.beat.id === this.selectedCardId);
    this.selectedCardId = null;
    if (prev && prev.placedStation === null) {
      this.drawCardFrame(prev, false);
      this.returnCardToHome(prev, true);
    }
    this.bus.emit('card-selected', null);
    this.emitState();
  }

  private attemptPlacement(card: CardItem, stationIndex: number): boolean {
    const slot = this.stations[stationIndex];
    if (!slot || slot.card !== null) {
      this.returnCardToHome(card, false);
      return false;
    }

    if (card.beat.stationIndex === stationIndex) {
      // CORRECT PLACEMENT!
      card.placedStation = stationIndex;
      slot.card = card;
      this.selectedCardId = null;
      this.bus.emit('card-selected', null);
      if (this.clueTargetStation === stationIndex) {
        this.clueTargetStation = null;
      }

      card.container.disableInteractive();
      card.container.setDepth(30 + stationIndex);

      const scaleX = this.layout.slotW / this.layout.cardW;
      const scaleY = this.layout.slotH / this.layout.cardH;
      const fitScale = Math.min(scaleX, scaleY);

      this.drawCardFrame(card, false);
      this.tweens.killTweensOf(card.container);
      this.tweens.add({
        targets: card.container,
        x: slot.x,
        y: slot.y,
        scaleX: fitScale,
        scaleY: fitScale,
        angle: 0,
        duration: 240,
        ease: 'Back.easeOut',
      });

      const placedCount = this.stations.filter((s) => s.card !== null).length;
      this.score += 100 + stationIndex * 20;
      this.saveData.totalScore = this.score;

      this.audio.playCardSnap(stationIndex, placedCount);
      this.spawnGoldenSparkles(slot.x, slot.y);
      this.drawMountainAndTray();
      this.redrawStations();
      this.emitState();

      if (placedCount === 5) {
        // Story completed! Unlock Director's Cut and roll the animated mini-film!
        const story = this.getCurrentStory();
        if (!this.saveData.completedStoryIds.includes(story.id)) {
          this.saveData.completedStoryIds.push(story.id);
        }
        if (!this.saveData.unlockedDirectorsCuts.includes(story.id)) {
          this.saveData.unlockedDirectorsCuts.push(story.id);
        }
        this.onSaveDirty(this.saveData);

        this.time.delayedCall(700, () => {
          if (this.screen === 'playing') {
            this.startMiniFilm(this.directorsCutActive);
          }
        });
      }
      return true;
    } else {
      // WRONG STATION — Continuity Break!
      this.mistakes += 1;
      this.audio.playInkBlotError();
      this.spawnInkBlotSplatter(slot.x, slot.y);

      const targetLabel = STATIONS[stationIndex].label;
      this.bus.emit(
        'continuity-break',
        `Continuity Break at ${targetLabel}! ${card.beat.wrongHint}`,
      );

      // Gentle shake before returning to tray
      this.tweens.killTweensOf(card.container);
      this.tweens.add({
        targets: card.container,
        x: slot.x + 8,
        duration: 55,
        yoyo: true,
        repeat: 2,
        onComplete: () => {
          this.clearSelection();
          this.returnCardToHome(card, false);
        },
      });
      this.emitState();
      return false;
    }
  }

  private returnCardToHome(card: CardItem, fast: boolean): void {
    card.container.setDepth(40 + card.homeIndex);
    this.tweens.killTweensOf(card.container);
    this.tweens.add({
      targets: card.container,
      x: card.homeX,
      y: card.homeY,
      scaleX: 1,
      scaleY: 1,
      angle: 0,
      duration: fast ? 140 : 220,
      ease: 'Quad.easeOut',
    });
  }

  private findNearestEmptyStation(x: number, y: number): number | null {
    const maxDist = Math.max(this.layout.slotW * 0.78, 86);
    let bestIdx: number | null = null;
    let bestDist = maxDist;

    for (const s of this.stations) {
      if (s.card !== null) continue;
      const d = Phaser.Math.Distance.Between(x, y, s.x, s.y);
      if (d < bestDist) {
        bestDist = d;
        bestIdx = s.index;
      }
    }
    return bestIdx;
  }

  private findCardByContainer(
    obj: Phaser.GameObjects.GameObject,
  ): CardItem | undefined {
    return this.cards.find((c) => c.container === obj);
  }

  private spawnGoldenSparkles(x: number, y: number): void {
    const emitter = this.add.particles(x, y, 'fx_sparkle', {
      speed: { min: 45, max: 145 },
      angle: { min: 0, max: 360 },
      scale: { start: 0.75, end: 0 },
      alpha: { start: 1, end: 0 },
      lifespan: 620,
      quantity: 14,
      tint: [0xf6ca5a, 0xe7982c, 0xfff5d6],
      emitting: false,
    });
    emitter.setDepth(150);
    emitter.explode(14);
    this.time.delayedCall(700, () => emitter.destroy());
  }

  private spawnInkBlotSplatter(x: number, y: number): void {
    const emitter = this.add.particles(x, y, 'fx_ink_blot', {
      speed: { min: 35, max: 125 },
      angle: { min: 0, max: 360 },
      scale: { start: 0.9, end: 0.15 },
      alpha: { start: 0.9, end: 0 },
      lifespan: 540,
      quantity: 12,
      tint: [0x2a1b16, 0x4c2820, 0x3b2a3e],
      emitting: false,
    });
    emitter.setDepth(150);
    emitter.explode(12);
    this.time.delayedCall(620, () => emitter.destroy());
  }

  private playPageFlipTransition(onMidpoint?: () => void): void {
    this.audio.playPageFlip();
    const { w, h } = this.layout;
    const progress = { t: 0 };
    let swapped = false;

    this.tweens.add({
      targets: progress,
      t: 1,
      duration: 460,
      ease: 'Cubic.easeInOut',
      onUpdate: () => {
        const g = this.pageFlipGfx;
        g.clear();
        const x = w * (1 - progress.t);
        const foldW = Math.sin(progress.t * Math.PI) * Math.min(110, w * 0.16);

        if (progress.t >= 0.48 && !swapped) {
          swapped = true;
          onMidpoint?.();
        }

        // Trailing shadow
        g.fillStyle(0x241710, 0.25 * Math.sin(progress.t * Math.PI));
        g.fillRect(x - foldW * 0.7, 0, foldW * 0.7, h);

        // Curled parchment page spine
        g.fillStyle(0xf6ead0, 0.96);
        g.fillRect(x, 0, foldW, h);
        g.lineStyle(2, 0x5c4333, 0.5);
        g.lineBetween(x, 0, x, h);
      },
      onComplete: () => {
        this.pageFlipGfx.clear();
      },
    });
  }

  private swapDirectorsCutOnMountain(enableDc: boolean): void {
    const story = this.getCurrentStory();
    const idx = story.directorsCut.replacesStationIndex;
    const slot = this.stations[idx];
    if (!slot || !slot.card) return;

    const newBeat = enableDc ? story.directorsCut : story.beats[idx];
    const card = slot.card;
    card.beat = newBeat;
    card.art.setTexture(newBeat.imageKey);
    const pad = this.layout.h < 460 ? 5 : 7;
    const imgW = this.layout.cardW - pad * 2;
    const imgH = Math.min(this.layout.cardH * 0.58, imgW * 0.72);
    card.art.setDisplaySize(imgW, imgH);
    card.titleText.setText(newBeat.title);
    card.captionText.setText(newBeat.shortCaption);
    card.badgeText.setText(enableDc ? '★' : '').setVisible(enableDc);
    this.drawCardFrame(card, false);
    this.spawnGoldenSparkles(slot.x, slot.y);
  }

  // ---------- Animated Mini-Film Cinema ----------

  private buildCinemaLayer(): void {
    this.cinemaContainer = this.add.container(0, 0).setDepth(200).setVisible(false);

    this.cinemaBackdrop = this.add
      .rectangle(0, 0, this.layout.w, this.layout.h, 0x18100c, 0.92)
      .setOrigin(0, 0);

    this.cinemaFrameGfx = this.add.graphics();
    this.cinemaArt = this.add.image(this.layout.w / 2, this.layout.h / 2, 'card_owl_1');

    this.cinemaMaskGfx = this.add.graphics().setVisible(false);
    this.cinemaMask = this.cinemaMaskGfx.createGeometryMask();
    this.cinemaArt.setMask(this.cinemaMask);

    this.cinemaParticles = this.add.particles(0, 0, 'fx_sparkle', {
      x: { min: 0, max: this.layout.w },
      y: { min: 0, max: this.layout.h },
      speedY: { min: -28, max: -8 },
      speedX: { min: -16, max: 16 },
      scale: { start: 0.55, end: 0 },
      alpha: { start: 0.85, end: 0 },
      lifespan: 1800,
      frequency: 110,
      emitting: false,
    });

    this.cinemaContainer.add([
      this.cinemaBackdrop,
      this.cinemaFrameGfx,
      this.cinemaArt,
      this.cinemaParticles,
    ]);
  }

  private layoutCinema(): void {
    const { w, h } = this.layout;
    this.cinemaBackdrop.setSize(w, h);

    const compact = h < 450;
    const topReserve = compact ? 54 : 74;
    const bottomReserve = compact ? 92 : 126;
    const availH = Math.max(150, h - topReserve - bottomReserve);
    const availW = Math.min(w - 40, availH * (4 / 3));
    const frameW = availW;
    const frameH = frameW * (3 / 4);
    const cx = w / 2;
    const cy = topReserve + availH / 2;

    // Mask geometry for crisp cel-animation frame crop
    this.cinemaMaskGfx.clear();
    this.cinemaMaskGfx.fillStyle(0xffffff, 1);
    this.cinemaMaskGfx.fillRoundedRect(
      cx - frameW / 2,
      cy - frameH / 2,
      frameW,
      frameH,
      8,
    );

    // Vintage film-strip bezel with sprocket holes
    const fg = this.cinemaFrameGfx;
    fg.clear();
    fg.fillStyle(0x281b14, 1);
    fg.fillRoundedRect(
      cx - frameW / 2 - 14,
      cy - frameH / 2 - 14,
      frameW + 28,
      frameH + 28,
      12,
    );
    fg.lineStyle(3, 0xe7b244, 0.9);
    fg.strokeRoundedRect(
      cx - frameW / 2 - 14,
      cy - frameH / 2 - 14,
      frameW + 28,
      frameH + 28,
      12,
    );

    // Film sprocket holes along left & right edges
    fg.fillStyle(0xf8f0dc, 0.55);
    const holes = 6;
    for (let i = 0; i < holes; i++) {
      const hy =
        cy - frameH / 2 + 14 + (i / (holes - 1)) * (frameH - 28);
      fg.fillRoundedRect(cx - frameW / 2 - 10, hy - 4, 6, 8, 2);
      fg.fillRoundedRect(cx + frameW / 2 + 4, hy - 4, 6, 8, 2);
    }

    this.cinemaArt.setPosition(cx, cy);
    this.cinemaArt.setData('frameW', frameW);
    this.cinemaArt.setData('frameH', frameH);
    this.cinemaArt.setData('cx', cx);
    this.cinemaArt.setData('cy', cy);
  }

  private showCinemaBeat(beatIdx: number): void {
    const beat = this.cinemaBeats[beatIdx];
    if (!beat) return;

    this.cinemaArt.setTexture(beat.imageKey);
    const frameW = (this.cinemaArt.getData('frameW') as number) || 560;
    const frameH = (this.cinemaArt.getData('frameH') as number) || 420;
    const cx = (this.cinemaArt.getData('cx') as number) || this.layout.w / 2;
    const cy = (this.cinemaArt.getData('cy') as number) || this.layout.h / 2;

    // Fit art slightly oversized (1.08x) so Ken Burns pan/zoom never reveals gaps
    const tex = this.textures.get(beat.imageKey);
    const src = tex.getSourceImage() as HTMLImageElement | undefined;
    const tw = src?.width || 592;
    const th = src?.height || 448;
    const baseScale = Math.max(frameW / tw, frameH / th);

    if (this.cinemaKenBurnsTween) {
      this.cinemaKenBurnsTween.stop();
    }

    const panDir = beatIdx % 2 === 0 ? 1 : -1;
    const startScale = beatIdx === 2 ? baseScale * 1.02 : baseScale * 1.04;
    const endScale = beatIdx === 2 ? baseScale * 1.15 : baseScale * 1.11;

    this.cinemaArt
      .setPosition(cx - panDir * 10, cy + 4)
      .setScale(startScale)
      .setAlpha(0.15);

    this.tweens.add({
      targets: this.cinemaArt,
      alpha: 1,
      duration: 320,
      ease: 'Quad.easeOut',
    });

    this.cinemaKenBurnsTween = this.tweens.add({
      targets: this.cinemaArt,
      scaleX: endScale,
      scaleY: endScale,
      x: cx + panDir * 10,
      y: cy - 4,
      duration: this.cinemaBeatDuration * 1000,
      ease: 'Sine.easeInOut',
    });

    this.configureCinemaParticles(beat.celEffect, cx, cy, frameW, frameH);
    this.audio.playFilmBeatScore(beatIdx, Boolean(beat.isDirectorsCut));
    this.bus.emit('cinema-beat', {
      beatIndex: beatIdx,
      beat,
      station: STATIONS[beatIdx],
      story: this.getCurrentStory(),
    });
  }

  private configureCinemaParticles(
    effect: CelEffectType,
    cx: number,
    cy: number,
    frameW: number,
    frameH: number,
  ): void {
    this.cinemaParticles.stop();
    this.cinemaParticles.setPosition(cx, cy);
    this.cinemaParticles.setConfig({
      x: { min: -frameW / 2, max: frameW / 2 },
      y: { min: -frameH / 2, max: frameH / 2 },
      speedY: { min: -28, max: -8 },
      speedX: { min: -16, max: 16 },
      scale: { start: 0.55, end: 0 },
      alpha: { start: 0.85, end: 0 },
      lifespan: 1800,
      frequency: 110,
    });

    if (effect === 'flour') {
      this.cinemaParticles.setTexture('fx_puff');
      this.cinemaParticles.setParticleTint(0xfffaf0);
    } else if (effect === 'waves') {
      this.cinemaParticles.setTexture('fx_puff');
      this.cinemaParticles.setParticleTint(0xa8e0ff);
    } else if (effect === 'wind') {
      this.cinemaParticles.setTexture('fx_sparkle');
      this.cinemaParticles.setParticleTint(0xffe4a0);
    } else {
      this.cinemaParticles.setTexture('fx_sparkle');
      this.cinemaParticles.setParticleTint(0xf6ca5a);
    }
    this.cinemaParticles.start();
  }

  private finishCinema(): void {
    this.stopCinemaVisuals();
    this.screen = 'complete';
    this.audio.setBgmDuck(false);
    this.audio.playDirectorsCutFanfare();
    this.emitState();
    this.bus.emit('story-complete', {
      story: this.getCurrentStory(),
      mistakes: this.mistakes,
      score: this.score,
      directorsCutActive: this.directorsCutActive,
    });
  }

  private stopCinemaVisuals(): void {
    this.cinemaActive = false;
    if (this.cinemaKenBurnsTween) {
      this.cinemaKenBurnsTween.stop();
      this.cinemaKenBurnsTween = null;
    }
    this.cinemaParticles.stop();
    this.cinemaContainer.setVisible(false);
  }

  // ---------- Responsive Resize ----------

  private handleResize(w: number, h: number): void {
    if (!this.ready || w <= 0 || h <= 0) return;
    this.layout = this.computeLayout(w, h);
    this.fitBackground();
    this.drawMountainAndTray();

    // Reposition stations
    const { slotW, slotH, cardW, cardH, stationPts, trayPts } = this.layout;
    const compact = h < 460;

    for (let i = 0; i < this.stations.length; i++) {
      const s = this.stations[i];
      const pt = stationPts[i];
      s.x = pt.x;
      s.y = pt.y;
      s.container.setPosition(pt.x, pt.y);
      s.container.setSize(slotW, slotH);
      s.labelText.setPosition(0, -slotH / 2 - (compact ? 11 : 14));
      s.checkBadge.setPosition(slotW / 2 - 8, -slotH / 2 + 8);
    }
    this.redrawStations();

    // Reposition cards
    const fitScale = Math.min(slotW / cardW, slotH / cardH);
    const pad = compact ? 5 : 7;
    const imgW = cardW - pad * 2;
    const imgH = Math.min(cardH * (compact ? 0.5 : 0.58), imgW * 0.72);
    const imgY = -cardH / 2 + pad + imgH / 2;
    const titleY = imgY + imgH / 2 + (compact ? 17 : 13);

    for (const c of this.cards) {
      const home = trayPts[c.homeIndex];
      c.homeX = home.x;
      c.homeY = home.y;
      c.container.setSize(cardW, cardH);
      c.art.setPosition(0, imgY).setDisplaySize(imgW, imgH);
      c.titleText.setPosition(0, titleY).setWordWrapWidth(cardW - 10);
      c.captionText
        .setPosition(0, titleY + (compact ? 14 : 18))
        .setWordWrapWidth(cardW - 12)
        .setVisible(!compact || cardH >= 96);
      c.badgeText.setPosition(-cardW / 2 + 12, -cardH / 2 + 11);

      if (c.placedStation !== null) {
        const s = this.stations[c.placedStation];
        c.container.setPosition(s.x, s.y).setScale(fitScale);
      } else {
        c.container.setPosition(c.homeX, c.homeY).setScale(1);
      }
      this.drawCardFrame(c, this.selectedCardId === c.beat.id);
    }

    if (this.cinemaActive) {
      this.layoutCinema();
    }
  }

  // ---------- Hardware Gamepad Support ----------

  private pollGamepad(): void {
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = pads?.[0];
    if (!pad) return;

    const btnA = Boolean(pad.buttons[0]?.pressed);
    const btnY = Boolean(pad.buttons[3]?.pressed);
    const lb = Boolean(pad.buttons[4]?.pressed);
    const rb = Boolean(pad.buttons[5]?.pressed);
    const axisX = pad.axes[0] || 0;

    const justPressed = (idx: number, val: boolean) => {
      const prev = this.prevGamepadButtons[idx] || false;
      this.prevGamepadButtons[idx] = val;
      return val && !prev;
    };

    if (justPressed(0, btnA)) {
      if (this.screen === 'title') {
        this.enterGameplayFromTitle();
      } else if (this.screen === 'cinema') {
        this.advanceCinemaBeat();
      } else if (this.screen === 'playing') {
        if (!this.selectedCardId) {
          const first = this.cards.find((c) => c.placedStation === null);
          if (first) this.selectCard(first);
        } else {
          this.placeCardAtStation(this.selectedCardId, this.gamepadFocusStation);
        }
      }
    }

    if (justPressed(3, btnY) && this.screen === 'playing') {
      this.triggerClue();
    }

    if ((justPressed(4, lb) || (axisX < -0.6 && this.prevGamepadAxisX >= -0.6)) && this.screen === 'playing') {
      this.gamepadFocusStation = (this.gamepadFocusStation + 4) % 5;
      this.hoveredStation = this.gamepadFocusStation;
      this.redrawStations();
    }
    if ((justPressed(5, rb) || (axisX > 0.6 && this.prevGamepadAxisX <= 0.6)) && this.screen === 'playing') {
      this.gamepadFocusStation = (this.gamepadFocusStation + 1) % 5;
      this.hoveredStation = this.gamepadFocusStation;
      this.redrawStations();
    }
    this.prevGamepadAxisX = axisX;
  }

  private emitState(): void {
    this.bus.emit('state-changed', this.getState());
  }
}
