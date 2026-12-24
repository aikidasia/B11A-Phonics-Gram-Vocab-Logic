import Phaser from 'phaser';
import {
  BuoyWord,
  CurrentInfo,
  GameScreen,
  GameSnapshot,
  LEFT_VOWELS,
  LeftVowel,
  RIGHT_VOWELS,
  RightVowel,
  SaveData,
} from '../types';
import { getLegConfig, pickWordsForLeg } from '../words';
import { regattaAudio } from '../audio';
import {
  COMPASS_COST,
  VANE_COST,
  getVarnishCost,
  saveRegattaProgress,
} from '../storage';
import type { RegattaUI } from '../ui';

interface BuoyEntity {
  worldX: number;
  baseOffsetY: number;
  word: BuoyWord;
  container: Phaser.GameObjects.Container;
  sprite: Phaser.GameObjects.Image;
  wordText: Phaser.GameObjects.Text;
  solved: boolean;
  passed: boolean;
  ringTimer: number;
  attempts: number;
}

interface CurrentRibbon {
  worldX: number;
  offsetY: number;
  length: number;
  phase: number;
}

interface GullEntity {
  x: number;
  y: number;
  speed: number;
  bobPhase: number;
  sprite: Phaser.GameObjects.Image;
}

interface SprayParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: number;
}

export class RegattaScene extends Phaser.Scene {
  private ui!: RegattaUI;
  private saveData!: SaveData;

  private screen: GameScreen = 'title';
  private paused = false;

  // Parallax layers
  private skyTile!: Phaser.GameObjects.TileSprite;
  private cliffsTile!: Phaser.GameObjects.TileSprite;
  private seaBackdropGfx!: Phaser.GameObjects.Graphics;
  private wavesBackTile!: Phaser.GameObjects.TileSprite;
  private wavesFrontTile!: Phaser.GameObjects.TileSprite;

  // Graphics layers
  private currentGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;

  // Boat & twin sails
  private boatContainer!: Phaser.GameObjects.Container;
  private boatHull!: Phaser.GameObjects.Image;
  private leftSailSprite!: Phaser.GameObjects.Image;
  private leftSailEmblem!: Phaser.GameObjects.Image;
  private rightSailSprite!: Phaser.GameObjects.Image;
  private rightSailEmblem!: Phaser.GameObjects.Image;

  // World entities
  private buoys: BuoyEntity[] = [];
  private finishContainer: Phaser.GameObjects.Container | null = null;
  private finishWorldX = 3200;
  private currentRibbons: CurrentRibbon[] = [];
  private gulls: GullEntity[] = [];
  private particles: SprayParticle[] = [];

  // Simulation state
  private simTime = 0;
  private worldX = 0;
  private boatOffsetY = 0;
  private boatVx = 68;
  private boatVy = 0;
  private surgeTimer = 0;
  private luffTimer = 0;
  private billowAmount = 0;

  // Course & phonics state
  private legIndex = 0;
  private legName = 'Leg 1: Sunlit Cove';
  private buoyIndex = 0;
  private currentStrengthScale = 0.35;
  private currentInfo: CurrentInfo = {
    direction: 'calm',
    strength: 0,
    label: 'Calm Breeze',
  };

  private leftVowel: LeftVowel = 'a';
  private rightVowel: RightVowel = 'i';

  private score = 0;
  private streak = 0;
  private bestStreakThisRun = 0;
  private wordsSpelledThisLeg = 0;

  // Layout metrics
  private viewW = 1280;
  private viewH = 720;
  private waterLineY = 470;
  private boatScreenX = 290;

  // Input cooldowns for gamepad
  private gpPrevButtons: boolean[] = [];
  private gpPrevAxisX = 0;
  private gpPrevAxisY = 0;

  private boundResizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'RegattaScene' });
  }

  attachExternal(ui: RegattaUI, saveData: SaveData): void {
    this.ui = ui;
    this.saveData = saveData;
  }

  preload(): void {
    this.load.image('sky_horizon', 'assets/backgrounds/sky_horizon.png');
    this.load.image('coastal_cliffs', 'assets/backgrounds/coastal_cliffs.png');
    this.load.image('ocean_waves_back', 'assets/backgrounds/ocean_waves_back.png');
    this.load.image('ocean_waves_front', 'assets/backgrounds/ocean_waves_front.png');
    this.load.image('sailboat_hull', 'assets/sprites/sailboat_hull.png');
    this.load.image('sail_panel', 'assets/sprites/sail_panel.png');
    this.load.image('buoy', 'assets/sprites/buoy.png');
    this.load.image('finish_arch', 'assets/sprites/finish_arch.png');
    this.load.image('gull', 'assets/sprites/gull.png');
    for (const v of LEFT_VOWELS) {
      this.load.image(`emblem_left_${v}`, `assets/sprites/emblem_left_${v}.png`);
    }
    for (const v of RIGHT_VOWELS) {
      this.load.image(`emblem_right_${v}`, `assets/sprites/emblem_right_${v}.png`);
    }
  }

  create(): void {
    // Reset per-run flags safely
    this.paused = false;
    this.simTime = 0;
    this.leftVowel = 'a';
    this.rightVowel = 'i';
    this.surgeTimer = 0;
    this.luffTimer = 0;
    this.particles = [];
    this.buoys = [];
    this.gulls = [];
    this.currentRibbons = [];

    this.viewW = this.scale.width || 1280;
    this.viewH = this.scale.height || 720;

    // 1. Sky backdrop
    this.skyTile = this.add.tileSprite(0, 0, this.viewW, this.viewH, 'sky_horizon').setOrigin(0, 0).setDepth(0);

    // 2. Distant coastal cliffs & lighthouse
    this.cliffsTile = this.add.tileSprite(0, 0, this.viewW, 300, 'coastal_cliffs').setOrigin(0, 0.5).setDepth(2);

    // 2.5 Sunlit turquoise watercolor sea surface below horizon
    this.seaBackdropGfx = this.add.graphics().setDepth(3);

    // 3. Mid ocean waves
    this.wavesBackTile = this.add.tileSprite(0, 0, this.viewW, 300, 'ocean_waves_back').setOrigin(0, 0).setDepth(4).setAlpha(0.72);

    // 4. Tidal current watercolor ribbons
    this.currentGfx = this.add.graphics().setDepth(5);

    // 5. Seagulls in the sky
    for (let i = 0; i < 3; i++) {
      const gSprite = this.add.image(0, 0, 'gull').setDepth(3);
      this.gulls.push({
        x: (i + 0.5) * 420,
        y: 95 + i * 38,
        speed: 26 + i * 9,
        bobPhase: i * 2.1,
        sprite: gSprite,
      });
    }

    // 6. Sailboat + Twin Sails container (depth 12)
    this.buildBoat();

    // 7. Spray & wind streaks graphics (depth 14)
    this.fxGfx = this.add.graphics().setDepth(14);

    // 8. Foreground ocean waves (depth 16)
    this.wavesFrontTile = this.add.tileSprite(0, 0, this.viewW, 220, 'ocean_waves_front').setOrigin(0, 0).setDepth(16).setAlpha(0.92);

    // Set up initial leg in background so title screen shows live animated ocean & boat
    this.setupLeg(0, false);
    this.layoutAll(this.viewW, this.viewH);

    // Resize listener with clean teardown
    this.boundResizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.layoutAll(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.boundResizeHandler);

    // Keyboard controls
    this.input.keyboard?.on('keydown', this.handleKeyDown, this);

    this.events.once('shutdown', () => {
      if (this.boundResizeHandler) {
        this.scale.off('resize', this.boundResizeHandler);
      }
      this.input.keyboard?.off('keydown', this.handleKeyDown, this);
    });

    // Show title overlay once scene is fully ready
    this.screen = 'title';
    this.ui?.showTitle();
    this.ui?.syncState(this.getSnapshot(), false);
  }

  private buildBoat(): void {
    this.boatContainer = this.add.container(this.boatScreenX, this.waterLineY).setDepth(12);

    // Sailboat hull (512x512, hull body around y=417..502, masts at x=196..213 and x=306..322)
    this.boatHull = this.add.image(0, 0, 'sailboat_hull').setOrigin(0.5, 0.86);

    // Left (aft) sail mounted cleanly on aft mast
    this.leftSailSprite = this.add.image(-60, -138, 'sail_panel').setOrigin(0.24, 0.52).setScale(0.76);
    this.leftSailEmblem = this.add
      .image(0, 0, `emblem_left_${this.leftVowel}`)
      .setOrigin(0.5)
      .setDepth(13);

    // Make left sail directly clickable/tappable to cycle left vowel
    this.leftSailSprite.setInteractive({ useHandCursor: true });
    this.leftSailSprite.on('pointerdown', () => {
      if (this.screen === 'playing' && !this.paused) {
        this.cycleLeftVowel(1);
      }
    });

    // Right (fore) sail mounted cleanly on fore mast
    this.rightSailSprite = this.add.image(54, -132, 'sail_panel').setOrigin(0.24, 0.52).setScale(0.76);
    this.rightSailEmblem = this.add
      .image(0, 0, `emblem_right_${this.rightVowel}`)
      .setOrigin(0.5)
      .setDepth(13);

    // Make right sail directly clickable/tappable to cycle right vowel
    this.rightSailSprite.setInteractive({ useHandCursor: true });
    this.rightSailSprite.on('pointerdown', () => {
      if (this.screen === 'playing' && !this.paused) {
        this.cycleRightVowel(1);
      }
    });

    this.boatContainer.add([
      this.boatHull,
      this.leftSailSprite,
      this.rightSailSprite,
    ]);
  }

  private layoutAll(width: number, height: number): void {
    this.viewW = Math.max(320, width);
    this.viewH = Math.max(240, height);

    // Keep water line comfortably between top HUD and bottom dock
    this.waterLineY = Math.round(this.viewH * 0.61);
    this.boatScreenX = Math.round(Math.min(this.viewW * 0.28, 330));

    // Scale boat proportionally to viewport height
    const boatScale = Phaser.Math.Clamp(this.viewH / 1280, 0.34, 0.56);
    this.boatContainer.setScale(boatScale);

    // Sky fills full screen
    const skyScale = Math.max(this.viewH / 1024, 0.5);
    this.skyTile.setPosition(0, 0).setSize(this.viewW, this.viewH).setTileScale(skyScale, skyScale);

    // Coastal cliffs sit right along the horizon above the water
    const cliffScale = Phaser.Math.Clamp(this.viewH / 1650, 0.28, 0.56);
    const cliffH = Math.round(1024 * cliffScale);
    const horizonY = Math.round(this.waterLineY - 76);
    this.cliffsTile
      .setPosition(0, horizonY - cliffH * 0.04)
      .setSize(this.viewW, cliffH)
      .setTileScale(cliffScale, cliffScale);

    // Draw sunlit turquoise coastal water gradient from horizonY to bottom of screen
    this.seaBackdropGfx.clear();
    const seaH = this.viewH - horizonY;
    this.seaBackdropGfx.fillGradientStyle(0x7fd8e2, 0x7fd8e2, 0x2c9fb0, 0x2c9fb0, 0.92, 0.92, 0.98, 0.98);
    this.seaBackdropGfx.fillRect(0, horizonY, this.viewW, seaH);
    // Subtle sunlit shimmer bands across the water
    this.seaBackdropGfx.fillStyle(0xd9f8f5, 0.26);
    this.seaBackdropGfx.fillRect(0, horizonY + 12, this.viewW, 10);
    this.seaBackdropGfx.fillStyle(0xb6ecea, 0.22);
    this.seaBackdropGfx.fillRect(0, horizonY + 46, this.viewW, 14);
    this.seaBackdropGfx.fillStyle(0x1f8798, 0.18);
    this.seaBackdropGfx.fillRect(0, this.waterLineY + 18, this.viewW, seaH);

    // Back ocean waves sit nicely across the mid-lower ocean band
    const backWaveScale = Phaser.Math.Clamp(this.viewH / 2350, 0.22, 0.36);
    const backWaveH = Math.round(1024 * backWaveScale);
    this.wavesBackTile
      .setPosition(0, this.waterLineY - backWaveH * 0.36)
      .setSize(this.viewW, backWaveH)
      .setTileScale(backWaveScale, backWaveScale);

    // Foreground waves sit along the very bottom strip so they frame the bottom controls cleanly
    const frontWaveScale = Phaser.Math.Clamp(this.viewH / 2600, 0.18, 0.30);
    const frontWaveH = Math.round(1024 * frontWaveScale);
    this.wavesFrontTile
      .setPosition(0, this.viewH - frontWaveH * 0.72)
      .setSize(this.viewW, frontWaveH)
      .setTileScale(frontWaveScale, frontWaveScale);

    // Update gull scale
    const gullScale = Phaser.Math.Clamp(this.viewH / 2400, 0.18, 0.34);
    for (const g of this.gulls) {
      g.sprite.setScale(gullScale);
    }

    // Update buoy scales
    const buoyScale = Phaser.Math.Clamp(this.viewH / 1380, 0.32, 0.54);
    for (const b of this.buoys) {
      b.container.setScale(buoyScale);
    }
    if (this.finishContainer) {
      this.finishContainer.setScale(buoyScale * 1.12);
    }
  }

  private clearCourseEntities(): void {
    for (const b of this.buoys) {
      b.container.destroy();
    }
    this.buoys = [];
    if (this.finishContainer) {
      this.finishContainer.destroy();
      this.finishContainer = null;
    }
    this.currentRibbons = [];
  }

  private setupLeg(legIndex: number, resetScoreIfFirst: boolean): void {
    this.clearCourseEntities();

    const cfg = getLegConfig(legIndex);
    this.legIndex = legIndex;
    this.legName = cfg.name;
    this.currentStrengthScale = cfg.currentStrength;
    this.buoyIndex = 0;
    this.wordsSpelledThisLeg = 0;

    if (resetScoreIfFirst && legIndex === 0) {
      this.score = 0;
      this.streak = 0;
      this.bestStreakThisRun = 0;
    }

    this.worldX = 0;
    this.boatOffsetY = 0;
    this.boatVx = 76 + this.saveData.upgrades.hullVarnish * 14;
    this.boatVy = 0;
    this.surgeTimer = 0;
    this.luffTimer = 0;
    this.billowAmount = 0;

    const words = pickWordsForLeg(cfg);
    const buoyScale = Phaser.Math.Clamp(this.viewH / 1380, 0.32, 0.54);

    words.forEach((word, idx) => {
      const worldX = 430 + idx * cfg.buoySpacing;
      const baseOffsetY = ((idx % 2 === 0 ? -1 : 1) * 18) + (idx % 3 - 1) * 8;

      const container = this.add.container(0, 0).setDepth(10).setScale(buoyScale);
      const sprite = this.add.image(0, 0, 'buoy').setOrigin(0.5, 0.78);

      // Signboard plaque on buoy.png (256x512) sits around y=273..317 -> relative to origin (0.5, 0.78) at y=399 -> offset y ~ -104
      const wordText = this.add
        .text(0, -104, `${word.prefix} _ _ ${word.suffix}`, {
          fontFamily: 'LilitaOne',
          fontSize: '32px',
          color: '#16324f',
          stroke: '#fff9ee',
          strokeThickness: 6,
        })
        .setOrigin(0.5);

      container.add([sprite, wordText]);

      this.buoys.push({
        worldX,
        baseOffsetY,
        word,
        container,
        sprite,
        wordText,
        solved: false,
        passed: false,
        ringTimer: 0,
        attempts: 0,
      });
    });

    this.finishWorldX = 430 + words.length * cfg.buoySpacing + 140;
    const finishContainer = this.add.container(0, 0).setDepth(10).setScale(buoyScale * 1.12);
    const finishSprite = this.add.image(0, 0, 'finish_arch').setOrigin(0.5, 0.84);
    const finishLabel = this.add
      .text(0, -255, 'FINISH', {
        fontFamily: 'LilitaOne',
        fontSize: '30px',
        color: '#fff9ee',
        stroke: '#16324f',
        strokeThickness: 7,
      })
      .setOrigin(0.5);
    finishContainer.add([finishSprite, finishLabel]);
    this.finishContainer = finishContainer;

    // Seed watercolor tidal current ribbons across the leg
    for (let x = 180; x < this.finishWorldX + 400; x += 210) {
      this.currentRibbons.push({
        worldX: x,
        offsetY: -36 + ((x * 37) % 88),
        length: 110 + ((x * 19) % 70),
        phase: (x % 314) / 50,
      });
    }

    this.syncSailVisuals();
    this.ui?.syncState(this.getSnapshot(), false);
  }

  // ==================== PUBLIC CONTROLS API ====================

  public startGame(): void {
    if (this.screen === 'playing') return;
    this.screen = 'playing';
    this.paused = false;
    this.setupLeg(0, true);
    this.ui?.showPlaying();
    this.ui?.showToast('Match the vowel team & press HOIST!', 'info');
  }

  public startNextLeg(): void {
    this.screen = 'playing';
    this.paused = false;
    this.setupLeg(this.legIndex + 1, false);
    this.ui?.showPlaying();
    this.ui?.showToast(`${this.legName} — Fair winds!`, 'info');
  }

  public replayFromLegOne(): void {
    this.screen = 'playing';
    this.paused = false;
    this.setupLeg(0, true);
    this.ui?.showPlaying();
    this.ui?.showToast('Fresh Regatta — Set sail!', 'info');
  }

  public openHarborShop(): void {
    if (this.screen !== 'playing') return;
    this.paused = true;
    this.ui?.showHarbor('shop', this.getSnapshot(), this.wordsSpelledThisLeg);
  }

  public closeHarborShop(): void {
    if (this.screen === 'harbor') {
      this.replayFromLegOne();
      return;
    }
    this.paused = false;
    this.ui?.hideHarbor();
    this.ui?.syncState(this.getSnapshot(), this.getActiveBuoy()?.solved ?? false);
  }

  public setLeftVowel(v: LeftVowel): void {
    if (this.leftVowel === v) return;
    this.leftVowel = v;
    regattaAudio.play('sailSwitch', 1.04);
    this.syncSailVisuals();
    this.ui?.syncState(this.getSnapshot(), this.getActiveBuoy()?.solved ?? false);
  }

  public setRightVowel(v: RightVowel): void {
    if (this.rightVowel === v) return;
    this.rightVowel = v;
    regattaAudio.play('sailSwitch', 0.96);
    this.syncSailVisuals();
    this.ui?.syncState(this.getSnapshot(), this.getActiveBuoy()?.solved ?? false);
  }

  public setVowels(left: LeftVowel, right: RightVowel): void {
    this.leftVowel = left;
    this.rightVowel = right;
    this.syncSailVisuals();
    this.ui?.syncState(this.getSnapshot(), this.getActiveBuoy()?.solved ?? false);
  }

  public cycleLeftVowel(dir: 1 | -1): void {
    const idx = LEFT_VOWELS.indexOf(this.leftVowel);
    const next = LEFT_VOWELS[(idx + dir + LEFT_VOWELS.length) % LEFT_VOWELS.length];
    this.setLeftVowel(next);
  }

  public cycleRightVowel(dir: 1 | -1): void {
    const idx = RIGHT_VOWELS.indexOf(this.rightVowel);
    const next = RIGHT_VOWELS[(idx + dir + RIGHT_VOWELS.length) % RIGHT_VOWELS.length];
    this.setRightVowel(next);
  }

  public hoist(): boolean {
    if (this.screen !== 'playing' || this.paused) return false;
    const active = this.getActiveBuoy();
    if (!active) return false;

    // If current buoy is already solved and we're surging toward it, give a friendly little gust
    if (active.solved) {
      this.boatVx = Math.max(this.boatVx, 420 + this.saveData.upgrades.hullVarnish * 45);
      return true;
    }

    const pair = `${this.leftVowel}${this.rightVowel}`;
    active.attempts += 1;

    if (pair === active.word.team) {
      // EXACT MATCH! Wind surge!
      active.solved = true;
      this.wordsSpelledThisLeg += 1;
      this.saveData.wordsMastered += 1;

      const firstTry = active.attempts === 1;
      this.streak = firstTry ? this.streak + 1 : 1;
      this.bestStreakThisRun = Math.max(this.bestStreakThisRun, this.streak);
      this.saveData.bestStreak = Math.max(this.saveData.bestStreak, this.streak);

      // Compute stars earned (base 12 + streak bonus + Weather Vane current bonus)
      const inStrongCurrent = Math.abs(this.currentInfo.strength) >= 0.45;
      const vaneBonus = this.saveData.upgrades.weatherVane && inStrongCurrent ? 4 : 0;
      const streakBonus = Math.min(10, (this.streak - 1) * 3);
      const starsEarned = 12 + streakBonus + vaneBonus;

      this.saveData.stars += starsEarned;
      this.score += starsEarned * 10;
      this.saveData.bestScore = Math.max(this.saveData.bestScore, this.score);

      // Update buoy signboard text to completed word
      active.wordText.setText(active.word.word);
      active.wordText.setColor('#13737a');

      // Physics surge launch!
      const varnishLevel = this.saveData.upgrades.hullVarnish;
      this.surgeTimer = 1.15 + varnishLevel * 0.1;
      this.luffTimer = 0;
      this.boatVx = 460 + varnishLevel * 55;
      this.boatVy = -58; // buoyant upward crest lift

      // Re-center gently toward buoy line
      this.spawnSurgeSpray(26);
      regattaAudio.play('surge', 1 + Math.min(0.14, this.streak * 0.02));
      navigator.vibrate?.(18);

      const bonusTag = vaneBonus > 0 ? ' +Vane Bonus!' : firstTry && this.streak >= 2 ? ` (${this.streak}x Streak!)` : '';
      this.ui?.showToast(`${active.word.word}! +${starsEarned} ★${bonusTag}`, 'good');
      this.ui?.syncState(this.getSnapshot(), true);
      void saveRegattaProgress(this.saveData);
      return true;
    } else {
      // MISMATCHED PAIR — sails luff harmlessly in the breeze!
      this.luffTimer = 0.72;
      this.streak = 0;
      regattaAudio.play('luff');
      this.spawnLuffPuffs(8);

      // Give a warm, helpful phonics hint without harsh punishment
      const target = active.word.team;
      let hint = `"${active.word.prefix}${pair}${active.word.suffix}" luffed! Try another vowel team.`;
      if (this.leftVowel === target[0]) {
        hint = `Left sail "${this.leftVowel}" fits! Try changing the Right Sail.`;
      } else if (this.rightVowel === target[1]) {
        hint = `Right sail "${this.rightVowel}" fits! Try changing the Left Sail.`;
      }
      this.ui?.showToast(hint, 'luff');
      this.ui?.syncState(this.getSnapshot(), false);
      return false;
    }
  }

  public buyHullVarnish(): void {
    const lvl = this.saveData.upgrades.hullVarnish;
    if (lvl >= 3) return;
    const cost = getVarnishCost(lvl);
    if (this.saveData.stars < cost) return;
    this.saveData.stars -= cost;
    this.saveData.upgrades.hullVarnish = lvl + 1;
    regattaAudio.play('upgrade');
    this.ui?.showToast(`Swift Hull Varnish Lv ${lvl + 1} applied!`, 'good');
    this.ui?.syncState(this.getSnapshot(), this.getActiveBuoy()?.solved ?? false);
    void saveRegattaProgress(this.saveData);
  }

  public buyCompassCharm(): void {
    if (this.saveData.upgrades.compassCharm || this.saveData.stars < COMPASS_COST) return;
    this.saveData.stars -= COMPASS_COST;
    this.saveData.upgrades.compassCharm = true;
    regattaAudio.play('upgrade');
    this.ui?.showToast('Compass Charm equipped — next buoy previewed!', 'good');
    this.ui?.syncState(this.getSnapshot(), this.getActiveBuoy()?.solved ?? false);
    void saveRegattaProgress(this.saveData);
  }

  public buyWeatherVane(): void {
    if (this.saveData.upgrades.weatherVane || this.saveData.stars < VANE_COST) return;
    this.saveData.stars -= VANE_COST;
    this.saveData.upgrades.weatherVane = true;
    regattaAudio.play('upgrade');
    this.ui?.showToast('Weather Vane mounted — current alerts & bonus stars!', 'good');
    this.ui?.syncState(this.getSnapshot(), this.getActiveBuoy()?.solved ?? false);
    void saveRegattaProgress(this.saveData);
  }

  public pauseGame(): void {
    this.paused = true;
  }

  public resumeGame(): void {
    this.paused = false;
  }

  // ==================== INPUT ====================

  private handleKeyDown(event: KeyboardEvent): void {
    if (this.screen === 'title') {
      if (event.code === 'Space' || event.code === 'Enter') {
        event.preventDefault();
        void regattaAudio.initAndUnlock();
        this.startGame();
      }
      return;
    }

    if (this.screen !== 'playing' || this.paused) return;

    switch (event.code) {
      case 'KeyA':
      case 'ArrowLeft':
        event.preventDefault();
        void regattaAudio.initAndUnlock();
        this.cycleLeftVowel(-1);
        break;
      case 'KeyD':
      case 'ArrowRight':
        event.preventDefault();
        void regattaAudio.initAndUnlock();
        this.cycleLeftVowel(1);
        break;
      case 'KeyW':
      case 'ArrowUp':
        event.preventDefault();
        void regattaAudio.initAndUnlock();
        this.cycleRightVowel(-1);
        break;
      case 'KeyS':
      case 'ArrowDown':
        event.preventDefault();
        void regattaAudio.initAndUnlock();
        this.cycleRightVowel(1);
        break;
      case 'Space':
      case 'Enter':
        event.preventDefault();
        void regattaAudio.initAndUnlock();
        this.hoist();
        break;
    }
  }

  private pollGamepad(): void {
    if (typeof navigator === 'undefined' || !navigator.getGamepads) return;
    const pads = navigator.getGamepads();
    const gp = pads?.[0];
    if (!gp) return;

    const pressed = (idx: number): boolean => Boolean(gp.buttons[idx]?.pressed);
    const justPressed = (idx: number): boolean => pressed(idx) && !this.gpPrevButtons[idx];

    const axX = gp.axes[0] ?? 0;
    const axY = gp.axes[1] ?? 0;

    if (this.screen === 'title') {
      if (justPressed(0) || justPressed(9)) {
        void regattaAudio.initAndUnlock();
        this.startGame();
      }
    } else if (this.screen === 'playing' && !this.paused) {
      if (justPressed(14) || (axX < -0.55 && this.gpPrevAxisX >= -0.55)) this.cycleLeftVowel(-1);
      if (justPressed(15) || (axX > 0.55 && this.gpPrevAxisX <= 0.55)) this.cycleLeftVowel(1);
      if (justPressed(12) || (axY < -0.55 && this.gpPrevAxisY >= -0.55)) this.cycleRightVowel(-1);
      if (justPressed(13) || (axY > 0.55 && this.gpPrevAxisY <= 0.55)) this.cycleRightVowel(1);
      if (justPressed(0) || justPressed(1)) this.hoist();
    }

    this.gpPrevButtons = gp.buttons.map((b) => b.pressed);
    this.gpPrevAxisX = axX;
    this.gpPrevAxisY = axY;
  }

  // ==================== SIMULATION LOOP ====================

  update(_time: number, delta: number): void {
    this.pollGamepad();
    const dt = Math.min(0.05, delta / 1000);
    this.stepSimulation(dt);
  }

  public sim(seconds: number): void {
    const fixedDt = 1 / 60;
    let remaining = Math.max(0, seconds);
    while (remaining > 0.0001) {
      const step = Math.min(fixedDt, remaining);
      this.stepSimulation(step);
      remaining -= step;
    }
  }

  private stepSimulation(dt: number): void {
    this.simTime += dt;

    // Gentle parallax drift even on title screen so world feels alive
    if (this.screen === 'title') {
      this.worldX += 46 * dt;
      this.updateVisualWorld(dt);
      return;
    }

    if (this.paused || this.screen !== 'playing') {
      this.updateVisualWorld(dt);
      return;
    }

    // 1. Tidal cross-current wave (gentle sinusoidal coastal drift)
    const rawCurrent = Math.sin(this.simTime * 0.55 + this.worldX * 0.0012) * this.currentStrengthScale;
    const prevDir = this.currentInfo.direction;
    const dir: CurrentInfo['direction'] =
      rawCurrent < -0.22 ? 'north' : rawCurrent > 0.22 ? 'south' : 'calm';
    const strengthDesc = Math.abs(rawCurrent) > 0.62 ? 'Strong' : Math.abs(rawCurrent) > 0.25 ? 'Gentle' : 'Calm';
    this.currentInfo = {
      direction: dir,
      strength: rawCurrent,
      label:
        dir === 'north'
          ? `${strengthDesc} ↑ North Drift`
          : dir === 'south'
            ? `${strengthDesc} ↓ South Drift`
            : 'Calm Tide',
    };
    if (dir !== prevDir && this.saveData.upgrades.weatherVane) {
      this.ui?.syncState(this.getSnapshot(), this.getActiveBuoy()?.solved ?? false);
    }

    // 2. Boat horizontal & vertical physics
    const activeBuoy = this.getActiveBuoy();
    const varnishBonus = this.saveData.upgrades.hullVarnish * 18;
    const baseCruise = 58 + varnishBonus;

    if (this.surgeTimer > 0) {
      this.surgeTimer = Math.max(0, this.surgeTimer - dt);
      this.billowAmount = Phaser.Math.Linear(this.billowAmount, 1.0, Math.min(1, dt * 10));
      // Smooth aerodynamic decay from surge peak
      const targetV = activeBuoy && activeBuoy.solved ? 390 + varnishBonus * 2 : baseCruise + 110;
      this.boatVx = Phaser.Math.Linear(this.boatVx, targetV, Math.min(1, dt * 2.2));

      // Gentle sparkling wake while surging
      if (Math.random() < 0.45) {
        this.spawnWakeDrop();
      }
    } else {
      this.billowAmount = Phaser.Math.Linear(this.billowAmount, 0.15, Math.min(1, dt * 4));
      let targetV = baseCruise;
      // Gently slow as we approach an unsolved buoy so player has plenty of cozy time to spell!
      if (activeBuoy && !activeBuoy.solved) {
        const distToBuoy = activeBuoy.worldX - this.worldX;
        if (distToBuoy < 190) {
          targetV = Math.max(8, (distToBuoy / 190) * 42);
        }
        if (distToBuoy < 85) {
          targetV = 0;
        }
      } else if (!activeBuoy) {
        // Heading to finish arch!
        targetV = 260 + varnishBonus * 2;
      }
      this.boatVx = Phaser.Math.Linear(this.boatVx, targetV, Math.min(1, dt * 4.5));
    }

    if (this.luffTimer > 0) {
      this.luffTimer = Math.max(0, this.luffTimer - dt);
    }

    this.worldX += this.boatVx * dt;

    // Vertical buoyant physics: tidal current pushes boat gently off center racing line,
    // while surging pulls it cleanly back onto the buoy's racing line
    const targetLineY = activeBuoy ? activeBuoy.baseOffsetY : 0;
    const restoreForce = this.surgeTimer > 0 ? 5.2 : 1.7;
    const currentPush = rawCurrent * (this.surgeTimer > 0 ? 12 : 42);
    const ay = (targetLineY - this.boatOffsetY) * restoreForce + currentPush - this.boatVy * 2.4;
    this.boatVy += ay * dt;
    this.boatOffsetY = Phaser.Math.Clamp(this.boatOffsetY + this.boatVy * dt, -52, 52);

    // 3. Check passing buoys
    if (activeBuoy && activeBuoy.solved && this.worldX >= activeBuoy.worldX - 24) {
      activeBuoy.passed = true;
      activeBuoy.ringTimer = 0.85;
      regattaAudio.play('buoyBell');
      this.spawnBuoySparkles(this.boatScreenX + (activeBuoy.worldX - this.worldX), this.waterLineY + activeBuoy.baseOffsetY - 45);
      this.buoyIndex += 1;
      this.ui?.syncState(this.getSnapshot(), false);
    }

    // 4. Check crossing Finish Buoy
    if (this.buoyIndex >= this.buoys.length && this.worldX >= this.finishWorldX - 30) {
      this.completeLeg();
      return;
    }

    this.updateVisualWorld(dt);
  }

  private completeLeg(): void {
    regattaAudio.play('finish');
    this.spawnSurgeSpray(42);

    const legBonus = 25 + this.legIndex * 10;
    this.saveData.stars += legBonus;
    this.score += legBonus * 10;
    this.saveData.bestScore = Math.max(this.saveData.bestScore, this.score);
    this.saveData.highestLegCleared = Math.max(this.saveData.highestLegCleared, this.legIndex);
    void saveRegattaProgress(this.saveData);

    this.screen = 'harbor';
    this.paused = true;

    const mode = this.legIndex >= 2 ? 'regatta_win' : 'leg_clear';
    this.ui?.showHarbor(mode, this.getSnapshot(), this.wordsSpelledThisLeg);
  }

  private updateVisualWorld(dt: number): void {
    // Parallax scrolling
    this.skyTile.tilePositionX = this.worldX * 0.04;
    this.cliffsTile.tilePositionX = this.worldX * 0.16;
    this.wavesBackTile.tilePositionX = this.worldX * 0.58 + this.simTime * 16;
    this.wavesFrontTile.tilePositionX = this.worldX * 1.08 + this.simTime * 34;

    // Boat bobbing & tilt on waves
    const waveBob = Math.sin(this.simTime * 2.8) * 6;
    const wavePitch = Math.cos(this.simTime * 2.8) * 0.045;
    const surgePitch = this.surgeTimer > 0 ? -0.075 * Math.min(1, this.surgeTimer) : 0;
    const luffWobble = this.luffTimer > 0 ? Math.sin(this.simTime * 36) * 0.055 * (this.luffTimer / 0.72) : 0;

    this.boatContainer.setPosition(
      this.boatScreenX,
      this.waterLineY + this.boatOffsetY + waveBob,
    );
    this.boatContainer.setRotation(wavePitch + surgePitch + luffWobble);

    // Twin sails billow / luff animation
    const billowScaleX = 0.76 * (1 + this.billowAmount * 0.22);
    const luffFlutter = this.luffTimer > 0 ? Math.sin(this.simTime * 48) * 0.14 * (this.luffTimer / 0.72) : 0;
    this.leftSailSprite.setScale(billowScaleX + luffFlutter, 0.76);
    this.rightSailSprite.setScale(billowScaleX - luffFlutter, 0.76);
    this.leftSailSprite.setRotation(luffFlutter * 0.65);
    this.rightSailSprite.setRotation(-luffFlutter * 0.65);

    // Sync standalone depth-13 sail emblems to boat world transform
    const bScale = this.boatContainer.scaleX;
    const bRot = this.boatContainer.rotation;
    const cosR = Math.cos(bRot);
    const sinR = Math.sin(bRot);
    const lx = (-22 + this.billowAmount * 10) * bScale;
    const ly = -120 * bScale;
    const rx = (92 + this.billowAmount * 10) * bScale;
    const ry = -114 * bScale;
    this.leftSailEmblem
      .setPosition(this.boatContainer.x + lx * cosR - ly * sinR, this.boatContainer.y + lx * sinR + ly * cosR)
      .setScale(bScale * 0.68)
      .setRotation(bRot + luffFlutter * 0.45);
    this.rightSailEmblem
      .setPosition(this.boatContainer.x + rx * cosR - ry * sinR, this.boatContainer.y + rx * sinR + ry * cosR)
      .setScale(bScale * 0.68)
      .setRotation(bRot - luffFlutter * 0.45);

    // Subtle scale pop on emblems while surging
    const surgePop = this.surgeTimer > 0.05 ? 1.1 : 1.0;
    this.leftSailEmblem.setScale(bScale * 0.68 * surgePop);
    this.rightSailEmblem.setScale(bScale * 0.68 * surgePop);

    // Position buoys relative to boat worldX
    for (let i = 0; i < this.buoys.length; i++) {
      const b = this.buoys[i];
      const screenX = this.boatScreenX + (b.worldX - this.worldX);
      const bob = Math.sin(this.simTime * 2.4 + i * 1.3) * 5;
      b.container.setPosition(screenX, this.waterLineY + b.baseOffsetY + bob);

      if (b.ringTimer > 0) {
        b.ringTimer = Math.max(0, b.ringTimer - dt);
        b.container.setRotation(Math.sin(this.simTime * 34) * 0.12 * (b.ringTimer / 0.85));
      } else {
        b.container.setRotation(Math.cos(this.simTime * 2.1 + i) * 0.045);
      }
      b.container.setVisible(screenX > -180 && screenX < this.viewW + 220);
    }

    // Position finish arch
    if (this.finishContainer) {
      const fx = this.boatScreenX + (this.finishWorldX - this.worldX);
      const bob = Math.sin(this.simTime * 2.0) * 4;
      this.finishContainer.setPosition(fx, this.waterLineY + bob);
      this.finishContainer.setVisible(fx > -220 && fx < this.viewW + 260);
    }

    // Seagulls glide across sky
    for (const g of this.gulls) {
      g.x += g.speed * dt;
      if (g.x > this.viewW + 120) {
        g.x = -120;
      }
      const flapY = Math.sin(this.simTime * 2.6 + g.bobPhase) * 9;
      g.sprite.setPosition(g.x, g.y + flapY);
      g.sprite.setRotation(Math.cos(this.simTime * 2.6 + g.bobPhase) * 0.06);
    }

    // Render tidal current ribbons & sea-spray particles
    this.drawCurrentRibbons();
    this.updateAndDrawFx(dt);
  }

  private drawCurrentRibbons(): void {
    this.currentGfx.clear();
    const strength = this.currentInfo.strength;
    const isStrong = Math.abs(strength) > 0.25;
    const alpha = isStrong ? 0.34 : 0.18;
    const color = this.saveData.upgrades.weatherVane && isStrong ? 0xffe699 : 0xe4fbfa;

    for (const r of this.currentRibbons) {
      const sx = this.boatScreenX + (r.worldX - this.worldX);
      if (sx < -200 || sx > this.viewW + 200) continue;

      const sy = this.waterLineY + r.offsetY + 26;
      const tilt = strength * 26;

      this.currentGfx.lineStyle(4, color, alpha);
      this.currentGfx.beginPath();
      const steps = 8;
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const px = sx + t * r.length;
        const py = sy + t * tilt + Math.sin(this.simTime * 3.5 + r.phase + t * 5) * 5;
        if (i === 0) this.currentGfx.moveTo(px, py);
        else this.currentGfx.lineTo(px, py);
      }
      this.currentGfx.strokePath();
    }
  }

  private updateAndDrawFx(dt: number): void {
    this.fxGfx.clear();

    // Subtle wind-trajectory guide arc ahead of the bow during gameplay
    const active = this.getActiveBuoy();
    if (this.screen === 'playing' && active && !active.solved) {
      const startX = this.boatContainer.x + 68;
      const startY = this.boatContainer.y - 26;
      const endX = Math.min(this.viewW - 40, this.boatScreenX + (active.worldX - this.worldX) - 24);
      const endY = this.waterLineY + active.baseOffsetY - 12;
      if (endX > startX + 30) {
        const dots = 7;
        for (let i = 1; i <= dots; i++) {
          const t = i / (dots + 1);
          const x = Phaser.Math.Linear(startX, endX, t);
          const arcY = Math.sin(t * Math.PI) * -36;
          const y = Phaser.Math.Linear(startY, endY, t) + arcY;
          this.fxGfx.fillStyle(0xfff9ee, 0.45);
          this.fxGfx.fillCircle(x, y, 4);
        }
      }
    }

    // Wind streaks during surge
    if (this.surgeTimer > 0) {
      const a = Math.min(0.7, this.surgeTimer * 0.75);
      this.fxGfx.lineStyle(3, 0xfff9ee, a);
      for (let i = 0; i < 4; i++) {
        const sy = this.boatContainer.y - 95 + i * 26;
        const sx = this.boatContainer.x - 105 - ((this.simTime * 340 + i * 55) % 130);
        this.fxGfx.beginPath();
        this.fxGfx.moveTo(sx, sy);
        this.fxGfx.lineTo(sx + 62, sy);
        this.fxGfx.strokePath();
      }
    }

    // Update and draw sea spray / sparkle particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 260 * dt;
      const alpha = Phaser.Math.Clamp(p.life / p.maxLife, 0, 1);
      this.fxGfx.fillStyle(p.color, alpha);
      this.fxGfx.fillCircle(p.x, p.y, p.size * alpha + 1.5);
    }
  }

  private spawnSurgeSpray(count: number): void {
    const bx = this.boatContainer.x + 56;
    const by = this.boatContainer.y + 8;
    const goldChance = this.saveData.upgrades.hullVarnish > 0 ? 0.4 : 0.2;
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: bx + (Math.random() - 0.5) * 44,
        y: by + (Math.random() - 0.5) * 16,
        vx: -80 - Math.random() * 190,
        vy: -70 - Math.random() * 150,
        life: 0.45 + Math.random() * 0.45,
        maxLife: 0.9,
        size: 3.5 + Math.random() * 4,
        color: Math.random() < goldChance ? 0xffe07a : 0xffffff,
      });
    }
  }

  private spawnWakeDrop(): void {
    this.particles.push({
      x: this.boatContainer.x - 44 + (Math.random() - 0.5) * 20,
      y: this.boatContainer.y + 12,
      vx: -110 - Math.random() * 90,
      vy: -35 - Math.random() * 45,
      life: 0.35 + Math.random() * 0.25,
      maxLife: 0.6,
      size: 3 + Math.random() * 2.5,
      color: 0xe6fffd,
    });
  }

  private spawnLuffPuffs(count: number): void {
    const bx = this.boatContainer.x + 10;
    const by = this.boatContainer.y - 60;
    for (let i = 0; i < count; i++) {
      this.particles.push({
        x: bx + (Math.random() - 0.5) * 64,
        y: by + (Math.random() - 0.5) * 32,
        vx: 30 + Math.random() * 70,
        vy: -20 - Math.random() * 35,
        life: 0.3 + Math.random() * 0.25,
        maxLife: 0.55,
        size: 4,
        color: 0xfff3d6,
      });
    }
  }

  private spawnBuoySparkles(x: number, y: number): void {
    for (let i = 0; i < 18; i++) {
      const ang = (Math.PI * 2 * i) / 18;
      const spd = 70 + Math.random() * 110;
      this.particles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 60,
        life: 0.55 + Math.random() * 0.3,
        maxLife: 0.85,
        size: 4.5,
        color: i % 2 === 0 ? 0xffd95c : 0xffffff,
      });
    }
  }

  private syncSailVisuals(): void {
    this.leftSailEmblem?.setTexture(`emblem_left_${this.leftVowel}`);
    this.rightSailEmblem?.setTexture(`emblem_right_${this.rightVowel}`);
  }

  private getActiveBuoy(): BuoyEntity | null {
    return this.buoys[this.buoyIndex] ?? null;
  }

  public getSnapshot(): GameSnapshot {
    const active = this.getActiveBuoy();
    const next = this.buoys[this.buoyIndex + 1] ?? null;
    return {
      screen: this.screen,
      score: this.score,
      stars: this.saveData?.stars ?? 0,
      lives: 3,
      streak: this.streak,
      bestStreak: this.bestStreakThisRun,
      legIndex: this.legIndex,
      legName: this.legName,
      buoyIndex: this.buoyIndex,
      buoyTotal: this.buoys.length,
      leftVowel: this.leftVowel,
      rightVowel: this.rightVowel,
      currentWord: active ? active.word : null,
      nextWord: next ? next.word : null,
      currentInfo: this.currentInfo,
      upgrades: this.saveData
        ? { ...this.saveData.upgrades }
        : { hullVarnish: 0, compassCharm: false, weatherVane: false },
      player: {
        x: Math.round(this.worldX),
        y: Math.round(this.waterLineY + this.boatOffsetY),
        vx: Math.round(this.boatVx),
        vy: Math.round(this.boatVy),
      },
    };
  }
}
