import EventEmitter from 'eventemitter3';
import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';
import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { BLUEPRINT_LEVELS } from '../data/levels';
import type {
  BlueprintLevel,
  FailureDetail,
  GameSnapshot,
  PillarOption,
  RoofOption,
  ScreenMode,
  TestPhase,
} from '../types';

export interface GameEvents {
  stateChanged: (snapshot: GameSnapshot) => void;
  levelLoaded: (level: BlueprintLevel) => void;
  testStarted: () => void;
  testFailed: (detail: FailureDetail) => void;
  testPassed: (level: BlueprintLevel, bonusScore: number) => void;
  hintRequested: (hintText: string) => void;
}

const SAVE_KEY = 'idea_temple_architect_v1';

interface SavedProgress {
  completedLevels: number[];
  highScore: number;
}

export class GameController extends EventEmitter<GameEvents> {
  private screen: ScreenMode = 'title';
  private levelIndex = 0;
  private score = 0;
  private selectedRoofId: string | null = null;
  private placedPillarIds: Array<string | null> = [];
  private testPhase: TestPhase = 'idle';
  private failCountOnLevel = 0;
  private completedLevels = new Set<number>();
  private lastFailure: FailureDetail | null = null;

  public readonly audio: AudioManager;
  private audioLoaded = false;
  private testTimer = 0;
  private paused = false;

  constructor() {
    super();
    this.audio = createAudio({
      bgmVolume: 0.28,
      sfxVolume: 0.65,
      muteStorageKey: 'idea_temple_muted',
      defaultSfxMinGapMs: 35,
    });
    this.resetLevelSlots();
    void this.hydrateProgress();
  }

  private async hydrateProgress(): Promise<void> {
    try {
      const saved = await loadState<SavedProgress>(SAVE_KEY, {
        completedLevels: [],
        highScore: 0,
      });
      if (Array.isArray(saved.completedLevels)) {
        for (const id of saved.completedLevels) {
          this.completedLevels.add(id);
        }
      }
      this.emitSnapshot();
    } catch {
      // Ignore storage errors safely
    }
  }

  private persistProgress(): void {
    void saveState<SavedProgress>(SAVE_KEY, {
      completedLevels: Array.from(this.completedLevels),
      highScore: this.score,
    });
  }

  public unlockAndStartAudio(): void {
    this.audio.unlock();
    if (!this.audioLoaded) {
      this.audioLoaded = true;
      void this.audio
        .load({
          bgm: 'assets/audio/bgm_blueprint.mp3',
          click: 'assets/audio/sfx_click.wav',
          place: 'assets/audio/sfx_place.wav',
          remove: 'assets/audio/sfx_remove.wav',
          hum: 'assets/audio/sfx_test_hum.wav',
          crumble: 'assets/audio/sfx_crumble.wav',
          fail: 'assets/audio/sfx_fail_buzz.wav',
          fanfare: 'assets/audio/sfx_success_fanfare.wav',
        })
        .then(() => {
          this.audio.playBgm('bgm', { loop: true, volume: 0.28, fadeMs: 600 });
        });
    } else {
      this.audio.playBgm('bgm', { loop: true, volume: 0.28, fadeMs: 300 });
    }
  }

  public toggleMute(): boolean {
    this.audio.unlock();
    this.audio.toggleMute();
    this.emitSnapshot();
    return this.audio.isMuted();
  }

  public getCurrentLevel(): BlueprintLevel {
    return BLUEPRINT_LEVELS[this.levelIndex] ?? BLUEPRINT_LEVELS[0];
  }

  public getSelectedRoof(): RoofOption | null {
    if (!this.selectedRoofId) return null;
    return this.getCurrentLevel().roofs.find((r) => r.id === this.selectedRoofId) ?? null;
  }

  public getPlacedPillar(slotIndex: number): PillarOption | null {
    const id = this.placedPillarIds[slotIndex];
    if (!id) return null;
    return this.getCurrentLevel().pillars.find((p) => p.id === id) ?? null;
  }

  public getLastFailure(): FailureDetail | null {
    return this.lastFailure;
  }

  public getSnapshot(): GameSnapshot {
    const level = this.getCurrentLevel();
    return {
      screen: this.screen,
      levelIndex: this.levelIndex,
      totalLevels: BLUEPRINT_LEVELS.length,
      score: this.score,
      lives: 3,
      selectedRoofId: this.selectedRoofId,
      placedPillarIds: [...this.placedPillarIds],
      testPhase: this.testPhase,
      failCountOnLevel: this.failCountOnLevel,
      completedLevels: Array.from(this.completedLevels),
      muted: this.audio.isMuted(),
      player: {
        x: 640,
        y: 360,
        level: level.id,
        blueprintCode: level.code,
      },
    };
  }

  private resetLevelSlots(): void {
    const level = this.getCurrentLevel();
    this.selectedRoofId = null;
    this.placedPillarIds = Array.from({ length: level.requiredPillars }, () => null);
    this.testPhase = 'idle';
    this.testTimer = 0;
    this.lastFailure = null;
  }

  public startGame(): void {
    this.unlockAndStartAudio();
    this.audio.playSfx('click', { volume: 0.65 });
    this.screen = 'playing';
    this.levelIndex = 0;
    this.score = 0;
    this.failCountOnLevel = 0;
    this.resetLevelSlots();
    this.emit('levelLoaded', this.getCurrentLevel());
    this.emitSnapshot();
  }

  public restartGame(): void {
    this.startGame();
  }

  public goToLevel(index: number): void {
    if (index < 0 || index >= BLUEPRINT_LEVELS.length) return;
    this.audio.playSfx('click', { volume: 0.6 });
    this.screen = 'playing';
    this.levelIndex = index;
    this.failCountOnLevel = 0;
    this.resetLevelSlots();
    this.emit('levelLoaded', this.getCurrentLevel());
    this.emitSnapshot();
  }

  public nextLevel(): void {
    this.audio.playSfx('click', { volume: 0.65 });
    if (this.levelIndex + 1 < BLUEPRINT_LEVELS.length) {
      this.levelIndex += 1;
      this.failCountOnLevel = 0;
      this.resetLevelSlots();
      this.emit('levelLoaded', this.getCurrentLevel());
      this.emitSnapshot();
    } else {
      this.screen = 'victory';
      this.audio.playSfx('fanfare', { volume: 0.85 });
      this.emitSnapshot();
    }
  }

  public clearTemple(): void {
    if (this.testPhase === 'testing') return;
    this.audio.playSfx('remove', { volume: 0.55 });
    this.resetLevelSlots();
    this.emitSnapshot();
  }

  public selectRoof(roofId: string): void {
    if (this.screen !== 'playing' || this.testPhase === 'testing' || this.testPhase === 'passed') {
      return;
    }
    const level = this.getCurrentLevel();
    const exists = level.roofs.some((r) => r.id === roofId);
    if (!exists) return;

    if (this.selectedRoofId === roofId) {
      this.selectedRoofId = null;
      this.audio.playSfx('remove', { volume: 0.5 });
    } else {
      this.selectedRoofId = roofId;
      this.audio.playSfx('place', { volume: 0.72 });
    }
    if (this.testPhase === 'failed') {
      this.testPhase = 'idle';
      this.lastFailure = null;
    }
    this.emitSnapshot();
  }

  public placePillar(pillarId: string, preferredSlot?: number): void {
    if (this.screen !== 'playing' || this.testPhase === 'testing' || this.testPhase === 'passed') {
      return;
    }
    const level = this.getCurrentLevel();
    const exists = level.pillars.some((p) => p.id === pillarId);
    if (!exists) return;

    const existingIndex = this.placedPillarIds.indexOf(pillarId);

    // Clicking an already placed pillar without a specific target slot removes it
    if (existingIndex !== -1 && preferredSlot === undefined) {
      this.placedPillarIds[existingIndex] = null;
      this.audio.playSfx('remove', { volume: 0.55 });
      if (this.testPhase === 'failed') {
        this.testPhase = 'idle';
        this.lastFailure = null;
      }
      this.emitSnapshot();
      return;
    }

    // If dragging an already placed pillar to a specific slot, move/swap it
    if (existingIndex !== -1 && preferredSlot !== undefined) {
      if (preferredSlot >= 0 && preferredSlot < this.placedPillarIds.length) {
        const displaced = this.placedPillarIds[preferredSlot];
        this.placedPillarIds[preferredSlot] = pillarId;
        this.placedPillarIds[existingIndex] = displaced;
        this.audio.playSfx('place', { volume: 0.68 });
      }
    } else {
      // Find target slot
      let targetSlot = preferredSlot;
      if (targetSlot === undefined || targetSlot < 0 || targetSlot >= this.placedPillarIds.length) {
        targetSlot = this.placedPillarIds.indexOf(null);
      }
      if (targetSlot === -1) {
        // All slots full — replace last slot
        targetSlot = this.placedPillarIds.length - 1;
      }
      this.placedPillarIds[targetSlot] = pillarId;
      this.audio.playSfx('place', { volume: 0.72 });
    }

    if (this.testPhase === 'failed') {
      this.testPhase = 'idle';
      this.lastFailure = null;
    }
    this.emitSnapshot();
  }

  public removePillar(slotIndex: number): void {
    if (this.screen !== 'playing' || this.testPhase === 'testing' || this.testPhase === 'passed') {
      return;
    }
    if (slotIndex < 0 || slotIndex >= this.placedPillarIds.length) return;
    if (this.placedPillarIds[slotIndex] === null) return;

    this.placedPillarIds[slotIndex] = null;
    this.audio.playSfx('remove', { volume: 0.55 });
    if (this.testPhase === 'failed') {
      this.testPhase = 'idle';
      this.lastFailure = null;
    }
    this.emitSnapshot();
  }

  public runLoadTest(): void {
    if (this.screen !== 'playing' || this.testPhase === 'testing' || this.testPhase === 'passed') {
      return;
    }
    this.unlockAndStartAudio();
    this.testPhase = 'testing';
    this.testTimer = 0.85;
    this.lastFailure = null;
    this.audio.playSfx('hum', { volume: 0.65 });
    this.emit('testStarted');
    this.emitSnapshot();
  }

  public step(dtSeconds: number): void {
    if (this.paused) return;
    if (this.testPhase === 'testing') {
      this.testTimer -= dtSeconds;
      if (this.testTimer <= 0) {
        this.resolveLoadTest();
      }
    }
  }

  private resolveLoadTest(): void {
    const level = this.getCurrentLevel();
    const roof = this.getSelectedRoof();
    const pillarIssues: FailureDetail['pillarIssues'] = [];
    let missingPillars = 0;

    this.placedPillarIds.forEach((pid, idx) => {
      if (!pid) {
        missingPillars += 1;
        return;
      }
      const p = level.pillars.find((item) => item.id === pid);
      if (p && !p.isSupporting) {
        pillarIssues.push({
          slotIndex: idx,
          pillarId: pid,
          message: p.feedback,
        });
      }
    });

    let roofIssue: FailureDetail['roofIssue'];
    if (!roof) {
      roofIssue = {
        kind: 'missing',
        message: 'No roof beam placed! Choose the Main-Idea roof beam first.',
      };
    } else if (roof.kind !== 'correct') {
      roofIssue = {
        kind: roof.kind,
        message: roof.feedback,
      };
    }

    if (!roofIssue && pillarIssues.length === 0 && missingPillars === 0) {
      // PASS!
      this.testPhase = 'passed';
      const firstTryBonus = this.failCountOnLevel === 0 ? 50 : 0;
      const earned = 100 + firstTryBonus;
      if (!this.completedLevels.has(level.id)) {
        this.score += earned;
        this.completedLevels.add(level.id);
        this.persistProgress();
      }
      this.audio.playSfx('fanfare', { volume: 0.85 });
      this.emit('testPassed', level, earned);
      this.emitSnapshot();
      return;
    }

    // FAIL!
    this.testPhase = 'failed';
    this.failCountOnLevel += 1;

    const reasons: string[] = [];
    if (roofIssue) reasons.push(roofIssue.message);
    if (pillarIssues.length > 0) reasons.push(pillarIssues[0].message);
    if (missingPillars > 0) {
      reasons.push(
        `Place ${missingPillars} more supporting ${missingPillars === 1 ? 'pillar' : 'pillars'} so the foundation can carry the roof.`
      );
    }

    this.lastFailure = {
      roofIssue,
      pillarIssues,
      missingPillars,
      summary: reasons.join(' '),
    };

    if (pillarIssues.length > 0) {
      this.audio.playSfx('crumble', { volume: 0.8 });
    }
    this.audio.playSfx('fail', { volume: 0.65 });

    this.emit('testFailed', this.lastFailure);
    this.emitSnapshot();
  }

  public requestHint(): void {
    const level = this.getCurrentLevel();
    this.audio.playSfx('click', { volume: 0.55 });
    const roof = this.getSelectedRoof();
    let hintText = level.hintRoof;
    if (roof && roof.kind === 'correct') {
      hintText = level.hintPillars;
    } else if (this.failCountOnLevel >= 2) {
      hintText = `${level.hintRoof} Then: ${level.hintPillars}`;
    }
    this.emit('hintRequested', hintText);
  }

  public setPaused(p: boolean): void {
    this.paused = p;
  }

  private emitSnapshot(): void {
    this.emit('stateChanged', this.getSnapshot());
  }
}
