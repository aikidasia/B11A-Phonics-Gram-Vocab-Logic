import Phaser from 'phaser';
import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { DispatchAudio } from './audio';
import { MODALS, MODAL_BY_ID, buildShiftScenarios } from './data/modals';
import { TownScene } from './scenes/TownScene';
import { GameScreen, GameStateSnapshot, OutcomeKind, Scenario, ShiftStats } from './types';
import { ConsoleUI } from './ui/ConsoleUI';

const BEST_SCORE_KEY = 'modal_rescue_dial_best_score';

class ModalRescueGame {
  private phaserGame: Phaser.Game;
  private townScene: TownScene;
  private ui: ConsoleUI;
  private audio: DispatchAudio;

  private screen: GameScreen = 'title';
  private scenarios: Scenario[] = [];
  private selectedIndex = 3; // Starts at CAN in the middle
  private locked = false;
  private won = false;
  private pendingAdvanceTimer: number | null = null;
  private lastGamepadStickDir = 0;
  private lastGamepadAction = false;

  private stats: ShiftStats = {
    score: 0,
    bestScore: 0,
    streak: 0,
    bestStreak: 0,
    panic: 10,
    safety: 100,
    currentIndex: 0,
    totalDispatches: 10,
    exactCount: 0,
    overCount: 0,
    underCount: 0,
    records: [],
  };

  constructor() {
    this.audio = new DispatchAudio();
    this.townScene = new TownScene();

    this.ui = new ConsoleUI({
      onStartShift: () => this.startShift(),
      onDialChange: (idx) => this.setModalIndex(idx),
      onTransmit: () => this.transmit(),
      onToggleMute: () => this.audio.toggleMute(),
    });
    this.ui.setMutedVisual(this.audio.isMuted());

    this.phaserGame = new Phaser.Game({
      type: Phaser.AUTO,
      parent: 'game-root',
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: '#09131f',
      render: {
        antialias: true,
        mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
      },
      scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.NO_CENTER,
      },
      scene: [this.townScene],
    });

    this.phaserGame.canvas?.addEventListener('webglcontextlost', (ev) => {
      ev.preventDefault();
    });

    this.loadPersistentBest();
    this.exposeWindowHandle();
    this.startGamepadLoop();
  }

  private async loadPersistentBest(): Promise<void> {
    try {
      const saved = await loadState<number>(BEST_SCORE_KEY, 0);
      if (Number.isFinite(saved) && saved > 0) {
        this.stats.bestScore = saved;
        this.ui.setBestScore(saved);
      }
    } catch {
      // Non-fatal fallback
    }
  }

  public startShift(): void {
    void this.audio.initAndUnlock();
    if (this.pendingAdvanceTimer !== null) {
      window.clearTimeout(this.pendingAdvanceTimer);
      this.pendingAdvanceTimer = null;
    }

    this.scenarios = buildShiftScenarios();
    this.screen = 'playing';
    this.locked = false;
    this.won = false;
    this.stats = {
      score: 0,
      bestScore: this.stats.bestScore,
      streak: 0,
      bestStreak: 0,
      panic: 10,
      safety: 100,
      currentIndex: 0,
      totalDispatches: this.scenarios.length,
      exactCount: 0,
      overCount: 0,
      underCount: 0,
      records: [],
    };

    this.townScene.resetTownVisuals();
    this.ui.showPlaying();
    this.loadCurrentScenario();
    this.syncWindowState();
  }

  private loadCurrentScenario(): void {
    const scenario = this.scenarios[this.stats.currentIndex];
    if (!scenario) return;

    this.locked = false;
    this.ui.setTransmitEnabled(true);
    this.ui.setScenario(scenario);
    this.ui.updateHud(this.stats);
    this.townScene.setScenarioVisual(scenario.district, scenario.hazardVisual);
    this.townScene.syncMeters(this.stats.panic, this.stats.safety);

    // Position the dial slightly away from the answer so players actively calibrate it
    const targetIdx = MODAL_BY_ID[scenario.targetModal].index;
    this.selectedIndex = targetIdx <= 3 ? 5 : 2;
    this.ui.setSelectedIndex(this.selectedIndex);
    this.syncWindowState();
  }

  public setModalIndex(index: number): void {
    if (this.screen !== 'playing' || this.locked) return;
    const clamped = Math.max(0, Math.min(MODALS.length - 1, Math.round(index)));
    if (clamped !== this.selectedIndex) {
      this.selectedIndex = clamped;
      this.ui.setSelectedIndex(clamped);
      this.audio.playTick(clamped);
      this.syncWindowState();
    }
  }

  public transmit(): void {
    if (this.screen !== 'playing' || this.locked) return;
    const scenario = this.scenarios[this.stats.currentIndex];
    if (!scenario) return;

    void this.audio.initAndUnlock();
    this.locked = true;
    this.ui.setTransmitEnabled(false);
    this.audio.playTransmit();

    const chosen = MODALS[this.selectedIndex];
    const target = MODAL_BY_ID[scenario.targetModal];
    const diff = chosen.index - target.index;

    let outcome: OutcomeKind;
    let flashMeter: 'panic' | 'safety' | undefined;

    if (diff === 0) {
      outcome = 'exact';
      this.stats.exactCount += 1;
      this.stats.streak += 1;
      this.stats.bestStreak = Math.max(this.stats.bestStreak, this.stats.streak);
      const bonus = 100 + Math.min(5, this.stats.streak - 1) * 25;
      this.stats.score += bonus;
      this.stats.panic = Math.max(0, this.stats.panic - 8);
      this.stats.safety = Math.min(100, this.stats.safety + 5);

      this.townScene.triggerExactMatch(scenario.district);
      this.audio.playSuccess();
      this.ui.showFeedback('exact', `Exact Calibration (+${bonus} pts)`, scenario.explanation);
    } else if (diff > 0) {
      outcome = 'over';
      this.stats.overCount += 1;
      this.stats.streak = 0;
      const panicGain = Math.min(36, 16 + diff * 5);
      this.stats.panic = Math.min(100, this.stats.panic + panicGain);
      flashMeter = 'panic';

      this.townScene.triggerPanicCascade(scenario.district, diff);
      this.audio.playPanic();
      this.ui.showFeedback(
        'over',
        `Over-Reaction! "${chosen.label}" is too urgent (Needed "${target.label}") • Panic +${panicGain}%`,
        scenario.explanation,
      );
    } else {
      outcome = 'under';
      this.stats.underCount += 1;
      this.stats.streak = 0;
      const severity = Math.abs(diff);
      const safetyDrop = Math.min(36, 16 + severity * 5);
      this.stats.safety = Math.max(0, this.stats.safety - safetyDrop);
      flashMeter = 'safety';

      this.townScene.triggerHazardDamage(scenario.district, severity);
      this.audio.playHazard();
      this.ui.showFeedback(
        'under',
        `Under-Reaction! "${chosen.label}" is too mild (Needed "${target.label}") • Safety -${safetyDrop}%`,
        scenario.explanation,
      );
    }

    this.stats.records.push({
      scenario,
      chosenModal: chosen.id,
      outcome,
      diff,
    });

    this.townScene.syncMeters(this.stats.panic, this.stats.safety);
    this.ui.updateHud(this.stats, flashMeter);
    this.syncWindowState();

    // Check failure or next dispatch after short dramatic beat
    this.pendingAdvanceTimer = window.setTimeout(() => {
      this.pendingAdvanceTimer = null;
      this.advanceShift();
    }, 1150);
  }

  private advanceShift(): void {
    if (this.stats.panic >= 100) {
      this.finishShift(false, 'Town Panic hit 100%! Gridlock and siren chaos overwhelmed the roads.');
      return;
    }
    if (this.stats.safety <= 0) {
      this.finishShift(false, 'Town Safety dropped to 0%! Unchecked hazards damaged the districts.');
      return;
    }

    this.stats.currentIndex += 1;
    if (this.stats.currentIndex >= this.stats.totalDispatches) {
      this.finishShift(true, '');
      return;
    }

    this.loadCurrentScenario();
  }

  private finishShift(won: boolean, failReason: string): void {
    this.screen = 'gameover';
    this.won = won;
    this.locked = true;

    if (this.stats.score > this.stats.bestScore) {
      this.stats.bestScore = this.stats.score;
      this.ui.setBestScore(this.stats.bestScore);
      void saveState(BEST_SCORE_KEY, this.stats.bestScore);
    }

    if (won) {
      this.audio.playFanfare();
    } else {
      this.audio.playHazard();
    }

    this.ui.showSummary(this.stats, won, failReason);
    this.syncWindowState();
  }

  private startGamepadLoop(): void {
    const poll = () => {
      const pads = navigator.getGamepads?.();
      if (pads) {
        for (const pad of pads) {
          if (!pad) continue;
          const axisX = pad.axes[0] ?? 0;
          const dLeft = pad.buttons[14]?.pressed;
          const dRight = pad.buttons[15]?.pressed;
          const dir = dLeft || axisX < -0.5 ? -1 : dRight || axisX > 0.5 ? 1 : 0;
          if (dir !== 0 && dir !== this.lastGamepadStickDir) {
            this.setModalIndex(this.selectedIndex + dir);
          }
          this.lastGamepadStickDir = dir;

          const actionPressed = Boolean(pad.buttons[0]?.pressed || pad.buttons[9]?.pressed);
          if (actionPressed && !this.lastGamepadAction) {
            if (this.screen === 'playing') this.transmit();
            else this.startShift();
          }
          this.lastGamepadAction = actionPressed;
          break;
        }
      }
      requestAnimationFrame(poll);
    };
    requestAnimationFrame(poll);
  }

  private buildStateSnapshot(): GameStateSnapshot {
    const scenario = this.scenarios[this.stats.currentIndex] ?? null;
    const focus = this.townScene?.scene?.isActive?.()
      ? this.townScene.getFocusPoint()
      : { x: 480, y: 260 };

    return {
      screen: this.screen,
      score: this.stats.score,
      bestScore: this.stats.bestScore,
      lives: Math.max(0, Math.ceil(this.stats.safety / 25)),
      panic: this.stats.panic,
      safety: this.stats.safety,
      streak: this.stats.streak,
      dispatchIndex: this.stats.currentIndex,
      totalDispatches: this.stats.totalDispatches,
      selectedModal: MODALS[this.selectedIndex].id,
      selectedIndex: this.selectedIndex,
      targetModal: scenario ? scenario.targetModal : null,
      activeDistrict: scenario ? scenario.district : null,
      won: this.won,
      player: { x: Math.round(focus.x), y: Math.round(focus.y) },
    };
  }

  private syncWindowState(): void {
    if (window.game) {
      window.game.state = this.buildStateSnapshot();
    }
  }

  private exposeWindowHandle(): void {
    window.game = {
      state: this.buildStateSnapshot(),
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.townScene.stepSimulation(dt);
        }
        this.syncWindowState();
      },
      pause: () => this.townScene.setPaused(true),
      resume: () => this.townScene.setPaused(false),
      startShift: () => this.startShift(),
      setModalIndex: (idx: number) => this.setModalIndex(idx),
      transmit: () => this.transmit(),
    };
  }
}

document.fonts?.ready.finally(() => {
  new ModalRescueGame();
});
