import Phaser from 'phaser';
import { SoundController } from './audio';
import { buildTournamentDeck, pickBonusRound } from './data/rounds';
import { GameScene } from './scenes/GameScene';
import type { GameSnapshot, RoundSpec } from './types';
import { HudController } from './ui/HudController';

const TOTAL_REGULAR_ROUNDS = 8;
const TROPHY_TARGET = 3;

class RibbonPodiumApp {
  private phaserGame!: Phaser.Game;
  private scene!: GameScene;
  private hud!: HudController;
  private sound: SoundController;

  private deck: RoundSpec[] = [];
  private usedBonusIds = new Set<string>();
  private currentRound: RoundSpec | null = null;
  private bonusQueued = false;

  private state: GameSnapshot = {
    screen: 'title',
    score: 0,
    lives: 3,
    roundIndex: 0,
    totalRounds: TOTAL_REGULAR_ROUNDS,
    streak: 0,
    bestStreak: 0,
    multiplier: 1,
    trophyCharge: 0,
    bonusRoundsCleared: 0,
    correctCount: 0,
    attemptCount: 0,
    isBonusRound: false,
    roundResolved: false,
    currentWord: '',
    player: { streak: 0, multiplier: 1, score: 0 },
  };

  private lastGamepadButtons: boolean[] = [];

  constructor() {
    this.sound = new SoundController();
  }

  async boot(): Promise<void> {
    if (document.fonts && document.fonts.ready) {
      await document.fonts.ready;
    }

    this.scene = new GameScene();

    this.hud = new HudController({
      onStart: () => this.startTournament(),
      onReplay: () => this.startTournament(),
      onSelectRibbon: (idx) => this.handleSelectRibbon(idx),
      onNextRound: () => this.advanceRound(),
      onToggleMute: () => {
        const muted = this.sound.toggleMute();
        this.hud.setMuted(muted);
      },
      isPointOverPodium: (cx, cy) => this.scene.isPointOverPodium(cx, cy),
    });

    this.hud.setMuted(this.sound.isMuted());

    this.scene.setReadyCallback(() => {
      this.hud.setReady();
      this.hud.showTitle();
    });

    const config: Phaser.Types.Core.GameConfig = {
      type: Phaser.AUTO,
      parent: 'game-root',
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: '#2c84d6',
      scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.NO_CENTER,
      },
      render: {
        antialias: true,
        mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
      },
      scene: [this.scene],
    };

    this.phaserGame = new Phaser.Game(config);

    // Handle WebGL context loss gracefully
    this.phaserGame.canvas?.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
    });

    this.bindKeyboardAndGamepad();
    this.registerWindowHandle();
  }

  private startTournament(): void {
    this.sound.unlockAndStartBgm();
    this.sound.play('click');

    this.deck = buildTournamentDeck(TOTAL_REGULAR_ROUNDS);
    this.usedBonusIds.clear();
    this.bonusQueued = false;

    this.state = {
      screen: 'playing',
      score: 0,
      lives: 3,
      roundIndex: 0,
      totalRounds: TOTAL_REGULAR_ROUNDS,
      streak: 0,
      bestStreak: 0,
      multiplier: 1,
      trophyCharge: 0,
      bonusRoundsCleared: 0,
      correctCount: 0,
      attemptCount: 0,
      isBonusRound: false,
      roundResolved: false,
      currentWord: '',
      player: { streak: 0, multiplier: 1, score: 0 },
    };

    this.hud.showGameplay();
    this.loadCurrentRound(false);
  }

  private loadCurrentRound(isBonus: boolean): void {
    const round = isBonus
      ? pickBonusRound(this.usedBonusIds)
      : this.deck[this.state.roundIndex];

    if (!round) {
      this.finishTournament();
      return;
    }

    this.currentRound = round;
    this.state.isBonusRound = isBonus;
    this.state.roundResolved = false;
    this.state.currentWord = round.baseWord;

    if (isBonus) {
      this.sound.play('trophy');
    }

    this.hud.updateHud(this.state);
    this.hud.renderRound(round);
    this.scene.loadRound(round, this.state.multiplier);
  }

  private handleSelectRibbon(choiceIndex: number): void {
    if (this.state.screen !== 'playing' || this.state.roundResolved || !this.currentRound) {
      return;
    }
    const choice = this.currentRound.choices[choiceIndex];
    if (!choice) return;

    this.sound.unlockAndStartBgm();
    this.state.attemptCount += 1;

    if (choice.kind === 'correct') {
      this.state.roundResolved = true;
      this.state.correctCount += 1;
      this.state.streak += 1;
      if (this.state.streak > this.state.bestStreak) {
        this.state.bestStreak = this.state.streak;
      }

      const prevMult = this.state.multiplier;
      this.state.multiplier =
        this.state.streak >= 4 ? 3 : this.state.streak >= 2 ? 2 : 1;

      const basePts = this.state.isBonusRound ? 200 : 100;
      const earned = basePts * this.state.multiplier;
      this.state.score += earned;
      this.state.player = {
        streak: this.state.streak,
        multiplier: this.state.multiplier,
        score: this.state.score,
      };

      let bonusUnlockedNext = false;
      if (this.state.isBonusRound) {
        this.state.bonusRoundsCleared += 1;
        this.state.trophyCharge = 0;
      } else {
        this.state.trophyCharge += 1;
        if (this.state.trophyCharge >= TROPHY_TARGET) {
          this.bonusQueued = true;
          bonusUnlockedNext = true;
        }
      }

      const triggerOwlBeam =
        this.state.multiplier > 1 &&
        (this.state.multiplier > prevMult || this.state.streak % 2 === 0);

      this.sound.play('fanfare');
      this.sound.play('cheer', { volume: 0.65 });
      if (triggerOwlBeam) {
        this.sound.play('owl', { volume: 0.85 });
      }
      if (bonusUnlockedNext) {
        this.sound.play('trophy', { volume: 0.8 });
      }

      if (navigator.vibrate) {
        navigator.vibrate(18);
      }

      const isLastRound =
        !bonusUnlockedNext &&
        (this.state.isBonusRound
          ? this.state.roundIndex >= this.state.totalRounds
          : this.state.roundIndex + 1 >= this.state.totalRounds);

      this.hud.updateHud(this.state);
      this.hud.markChoiceResult(choiceIndex, choice, isLastRound, bonusUnlockedNext);
      this.scene.playCorrectCeremony(earned, this.state.multiplier, triggerOwlBeam);
    } else {
      // Incorrect choice
      this.state.streak = 0;
      this.state.multiplier = 1;
      this.state.player = {
        streak: 0,
        multiplier: 1,
        score: this.state.score,
      };

      if (choice.kind === 'double_comparative') {
        this.sound.play('whistle', { volume: 0.9 });
        this.sound.play('boing', { volume: 0.65 });
      } else {
        this.sound.play('boing', { volume: 0.85 });
      }

      if (navigator.vibrate) {
        navigator.vibrate([15, 40, 15]);
      }

      this.hud.updateHud(this.state);
      this.hud.markChoiceResult(choiceIndex, choice, false, false);
      this.scene.playWrongRibbonBounce(choice.kind);
    }
  }

  private advanceRound(): void {
    if (this.state.screen !== 'playing' || !this.state.roundResolved) return;
    this.sound.play('click');

    if (this.bonusQueued) {
      this.bonusQueued = false;
      this.state.roundIndex += 1;
      this.loadCurrentRound(true);
      return;
    }

    if (!this.state.isBonusRound) {
      this.state.roundIndex += 1;
    }

    if (this.state.roundIndex >= this.state.totalRounds) {
      this.finishTournament();
    } else {
      this.loadCurrentRound(false);
    }
  }

  private finishTournament(): void {
    this.state.screen = 'gameover';
    this.sound.play('fanfare');
    this.sound.play('trophy');
    this.hud.showSummary(this.state);
  }

  private bindKeyboardAndGamepad(): void {
    window.addEventListener('keydown', (e) => {
      if (e.key === 'm' || e.key === 'M') {
        const muted = this.sound.toggleMute();
        this.hud.setMuted(muted);
        return;
      }

      if (this.state.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.startTournament();
        return;
      }

      if (this.state.screen === 'gameover' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.startTournament();
        return;
      }

      if (this.state.screen === 'playing') {
        if (this.state.roundResolved && (e.key === 'Enter' || e.key === ' ')) {
          e.preventDefault();
          this.advanceRound();
          return;
        }
        const digit = Number(e.key);
        if (digit >= 1 && digit <= 4) {
          this.handleSelectRibbon(digit - 1);
        }
      }
    });

    // Hardware gamepad polling (A/B/X/Y map to choices 1-4, Start/A advances)
    const pollGamepad = () => {
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads?.[0];
      if (pad) {
        const pressed = pad.buttons.map((b) => b.pressed);
        const justPressed = (idx: number) =>
          Boolean(pressed[idx] && !this.lastGamepadButtons[idx]);

        if (this.state.screen === 'title' && (justPressed(0) || justPressed(9))) {
          this.startTournament();
        } else if (this.state.screen === 'gameover' && (justPressed(0) || justPressed(9))) {
          this.startTournament();
        } else if (this.state.screen === 'playing') {
          if (this.state.roundResolved && justPressed(0)) {
            this.advanceRound();
          } else {
            for (let i = 0; i < 4; i++) {
              if (justPressed(i)) {
                this.handleSelectRibbon(i);
              }
            }
          }
        }
        this.lastGamepadButtons = pressed;
      }
      requestAnimationFrame(pollGamepad);
    };
    requestAnimationFrame(pollGamepad);
  }

  private registerWindowHandle(): void {
    const self = this;
    window.game = {
      get state() {
        return self.state;
      },
      sim(seconds: number) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          self.scene?.stepSimulation(dt);
        }
      },
      pause() {
        self.phaserGame?.scene.pause('GameScene');
      },
      resume() {
        self.phaserGame?.scene.resume('GameScene');
      },
      awardRibbon(choiceIndex: number) {
        self.handleSelectRibbon(choiceIndex);
      },
      nextRound() {
        self.advanceRound();
      },
    };
  }
}

const app = new RibbonPodiumApp();
void app.boot();
