import Phaser from 'phaser';
import { DIALOGUE_CUES } from './data/cues';
import { TheaterAudio } from './audio';
import { StageScene } from './scenes/StageScene';
import { TeleprompterUI } from './ui/TeleprompterUI';
import { DialogueCue, GameScreen, GameStateSnapshot } from './types';

class CurtainCallGame {
  private audio: TheaterAudio;
  private stageScene: StageScene;
  private ui: TeleprompterUI;
  private phaserGame: Phaser.Game;

  private screen: GameScreen = 'title';
  private cueIndex = 0;
  private score = 0;
  private stars = 0;
  private actStars = 0;
  private streak = 0;
  private performing = false;
  private performCountdown = 0;
  private paused = false;

  constructor() {
    this.audio = new TheaterAudio();

    this.stageScene = new StageScene({
      onReady: () => {
        this.stageScene.setStageHeightRatio(0.92);
        this.stageScene.setCuePresentation('pip', '', false);
        this.ui.setReadyToStart();
      },
    });

    this.ui = new TeleprompterUI(this.audio, {
      onStartGame: () => this.startShow(),
      onCueSolved: (starsEarned, timeBonus, cue) =>
        this.handleCueSolved(starsEarned, timeBonus, cue),
      onCueMistake: (cue) => this.handleCueMistake(cue),
      onContinueAct: () => this.advanceAfterActModal(),
      onRestartShow: () => this.startShow(),
      onToggleMute: () => this.audio.toggleMute(),
    });

    this.ui.updateMuteButton(this.audio.isMuted());
    this.ui.setScreen('title');

    this.phaserGame = new Phaser.Game({
      type: Phaser.AUTO,
      parent: 'stage-container',
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: '#1b0b0c',
      scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.NO_CENTER,
      },
      render: {
        antialias: true,
        mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
      },
      scene: [this.stageScene],
    });

    // Handle WebGL context loss gracefully
    this.phaserGame.canvas?.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
    });

    // Load BGM asynchronously
    this.audio.preload();

    // Update timers smoothly with Phaser's poststep
    this.phaserGame.events.on(Phaser.Core.Events.POST_STEP, (_time: number, delta: number) => {
      if (this.paused) return;
      const dt = Math.min(delta / 1000, 0.05);
      this.stepLogic(dt);
    });

    this.registerDebugHandle();
  }

  private getCurrentCue(): DialogueCue {
    return DIALOGUE_CUES[Math.min(this.cueIndex, DIALOGUE_CUES.length - 1)];
  }

  private startShow(): void {
    this.cueIndex = 0;
    this.score = 0;
    this.stars = 0;
    this.actStars = 0;
    this.streak = 0;
    this.performing = false;
    this.performCountdown = 0;
    this.screen = 'playing';

    this.stageScene.setStageHeightRatio(this.getPlayStageRatio());
    this.ui.setScreen('playing');
    this.loadCurrentCue();
  }

  private getPlayStageRatio(): number {
    return window.innerHeight < 460 ? 0.44 : 0.52;
  }

  private loadCurrentCue(): void {
    const cue = this.getCurrentCue();
    this.performing = false;
    this.performCountdown = 0;
    this.stageScene.setStageHeightRatio(this.getPlayStageRatio());
    this.stageScene.setCuePresentation(cue.speaker, cue.spokenBubble, true);
    this.ui.loadCue(cue);
    this.syncHud();
  }

  private handleCueSolved(starsEarned: number, timeBonus: boolean, cue: DialogueCue): void {
    this.stars += starsEarned;
    this.actStars += starsEarned;
    this.streak += 1;

    const basePts = starsEarned * 150;
    const bonusPts = timeBonus ? 100 : 0;
    const streakPts = Math.min(this.streak - 1, 5) * 25;
    this.score += basePts + bonusPts + streakPts;

    this.performing = true;
    this.performCountdown = 2.05;

    // Audio celebration + expressive puppet voice
    this.audio.playSparkChime();
    const lastChar = cue.spokenBubble.trim().slice(-1);
    const words = cue.spokenBubble.split(/\s+/).length;
    this.audio.playPuppetVoice(cue.speaker, lastChar, Math.min(Math.max(words, 5), 9));

    // Visual stage performance + spotlight sparks
    this.stageScene.playSuccessPerformance(cue.speaker, cue.completedLine);
    this.syncHud();
  }

  private handleCueMistake(cue: DialogueCue): void {
    this.streak = 0;
    this.stageScene.playConfusedReaction(cue.speaker);
  }

  private stepLogic(dt: number): void {
    this.ui.tick(dt);

    if (this.performing && this.performCountdown > 0) {
      this.performCountdown -= dt;
      if (this.performCountdown <= 0) {
        this.finishPerformanceAndAdvance();
      }
    }
  }

  private finishPerformanceAndAdvance(): void {
    this.performing = false;
    const finishedCue = this.getCurrentCue();
    const nextIdx = this.cueIndex + 1;

    if (nextIdx >= DIALOGUE_CUES.length) {
      // Grand Finale: Curtain Call!
      this.screen = 'gameover';
      this.stageScene.setStageHeightRatio(0.88);
      this.stageScene.playCurtainCallCelebration();
      this.audio.playApplause();
      this.ui.showCurtainCallModal(this.stars, DIALOGUE_CUES.length * 3, this.score);
      return;
    }

    const nextCue = DIALOGUE_CUES[nextIdx];
    if (nextCue.act !== finishedCue.act) {
      // Act Intermission celebration!
      this.cueIndex = nextIdx;
      this.screen = 'act_complete';
      this.stageScene.setStageHeightRatio(0.88);
      this.stageScene.playCurtainCallCelebration();
      this.audio.playApplause();
      this.ui.showActCompleteModal(finishedCue.act, this.actStars, this.score);
      this.actStars = 0;
      return;
    }

    this.cueIndex = nextIdx;
    this.loadCurrentCue();
  }

  private advanceAfterActModal(): void {
    this.screen = 'playing';
    this.ui.setScreen('playing');
    this.loadCurrentCue();
  }

  private syncHud(): void {
    const cue = this.getCurrentCue();
    this.ui.updateHud(
      cue.act,
      this.cueIndex,
      DIALOGUE_CUES.length,
      this.stars,
      DIALOGUE_CUES.length * 3,
      this.score
    );
  }

  private getStateSnapshot(): GameStateSnapshot {
    const cue = this.getCurrentCue();
    const moods = this.stageScene.getMoods();
    return {
      screen: this.screen,
      score: this.score,
      stars: this.stars,
      maxStars: DIALOGUE_CUES.length * 3,
      act: cue.act,
      cueIndex: this.cueIndex,
      totalCues: DIALOGUE_CUES.length,
      attemptsOnCue: this.ui.getAttempts(),
      streak: this.streak,
      performing: this.performing,
      muted: this.audio.isMuted(),
      player: {
        activeSpeaker: cue.speaker,
        barnabyMood: moods.barnaby,
        pipMood: moods.pip,
      },
    };
  }

  private registerDebugHandle(): void {
    const self = this;
    window.game = {
      get state(): GameStateSnapshot {
        return self.getStateSnapshot();
      },
      sim(seconds: number): void {
        const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          self.stageScene.step(dt);
          self.stepLogic(dt);
        }
      },
      pause(): void {
        self.paused = true;
      },
      resume(): void {
        self.paused = false;
      },
      solveCurrentCue(): void {
        self.ui.solveCurrentCue();
      },
    };
  }
}

async function boot(): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed with fallback fonts if font loading fails
    }
  }
  new CurtainCallGame();
}

boot();
