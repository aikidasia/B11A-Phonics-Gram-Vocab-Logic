import Phaser from 'phaser';
import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { SoundEngine } from './audio/SoundEngine';
import {
  DEVICE_META,
  FORGE_QUESTS,
  MIXER_COMPARISONS,
  MIXER_SUBJECTS,
  SPARK_QUESTIONS,
  formatPoeticLine,
} from './data/poetryData';
import { StorybookScene } from './scenes/StorybookScene';
import {
  ForgedPoem,
  ForgeQuest,
  GameStateSnapshot,
  LiteraryDevice,
  SparkQuestion,
} from './types';
import { WorkbenchUI } from './ui/WorkbenchUI';

const DEVICES_ORDER: LiteraryDevice[] = ['simile', 'metaphor', 'personification'];
const BEST_SCORE_KEY = 'poets_lens_forge_best_score_v1';
const BASE_INK_DURATION = 18;
const MAX_LIVES = 4;
const CHARGE_NEEDED = 2;

class PoetsLensForgeApp {
  private phaserGame: Phaser.Game;
  private scene: StorybookScene;
  private sound: SoundEngine;
  private ui: WorkbenchUI;

  private state: GameStateSnapshot;
  private paused = false;
  private questionPool: SparkQuestion[] = [];
  private currentSpark: SparkQuestion | null = null;
  private feedback: { text: string; tone: 'neutral' | 'correct' | 'gentle'; revealClue: boolean } = {
    text: 'Choose the literary device before the ink fades!',
    tone: 'neutral',
    revealClue: false,
  };
  private feedbackCooldown = 0;
  private pendingPhaseTransition: 'next-spark' | 'to-mixer' | 'gameover' | null = null;

  private subjectIndex = 0;
  private mixerDevice: LiteraryDevice = 'simile';
  private comparisonIndex = 0;
  private activeQuest: ForgeQuest | null = null;
  private questCursor = 0;
  private sandboxJournal: ForgedPoem[] = [];

  private rafLast = 0;
  private rafId = 0;

  constructor() {
    this.sound = new SoundEngine();
    this.state = {
      screen: 'title',
      mode: 'forge',
      phase: 'classify',
      score: 0,
      bestScore: 0,
      lives: MAX_LIVES,
      maxLives: MAX_LIVES,
      streak: 0,
      bestStreak: 0,
      charge: 0,
      chargeNeeded: CHARGE_NEEDED,
      inkTimer: BASE_INK_DURATION,
      inkDuration: BASE_INK_DURATION,
      classifiedCount: 0,
      forgedCount: 0,
      muted: this.sound.isMuted(),
      player: {
        activeMotifs: 3,
        lastForgedLine: '',
      },
    };

    const uiRoot = document.getElementById('ui-root');
    if (!uiRoot) throw new Error('Missing #ui-root');

    this.ui = new WorkbenchUI(uiRoot, {
      onStartForge: () => this.startForge(),
      onStartSandbox: () => this.startSandbox(),
      onReturnTitle: () => this.returnToTitle(),
      onToggleMode: () => this.toggleMode(),
      onToggleMute: () => this.toggleMute(),
      onClassify: (dev) => this.classify(dev),
      onStepSubject: (d) => this.stepSubject(d),
      onStepDevice: (d) => this.stepDevice(d),
      onStepComparison: (d) => this.stepComparison(d),
      onForgeLens: () => this.forgeCurrent(),
      onRandomizeMixer: () => this.randomizeMixer(),
      onClearSandbox: () => this.clearSandbox(),
    });

    this.scene = new StorybookScene();
    this.scene.setOnReady(() => {
      this.state.player.activeMotifs = this.scene.getActiveMotifCount();
      this.renderUI();
    });

    this.phaserGame = new Phaser.Game({
      type: Phaser.AUTO,
      parent: 'game-container',
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: '#1b1630',
      scale: {
        mode: Phaser.Scale.RESIZE,
        autoCenter: Phaser.Scale.NO_CENTER,
      },
      render: {
        antialias: true,
        mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
      },
      scene: [this.scene],
    });

    this.attachEvents();
    void this.hydrateBestScore();
    this.exposeWindowHandle();
    this.renderUI();
    this.startLoop();
  }

  private async hydrateBestScore(): Promise<void> {
    try {
      const saved = await loadState<number>(BEST_SCORE_KEY, 0);
      if (typeof saved === 'number' && saved > this.state.bestScore) {
        this.state.bestScore = saved;
        this.renderUI();
      }
    } catch {
      // Ignore storage fallback errors
    }
  }

  private attachEvents(): void {
    // WebGL context loss resilience
    const container = document.getElementById('game-container');
    container?.addEventListener(
      'webglcontextlost',
      (ev) => {
        ev.preventDefault();
      },
      false,
    );

    // Keyboard shortcuts (1/2/3 for classify, Enter for Forge Lens)
    window.addEventListener('keydown', (e) => {
      if (this.state.screen !== 'playing') return;
      if (this.state.mode === 'forge' && this.state.phase === 'classify') {
        if (e.key === '1') this.classify('simile');
        else if (e.key === '2') this.classify('metaphor');
        else if (e.key === '3') this.classify('personification');
      } else if (e.key === 'Enter') {
        this.forgeCurrent();
      }
    });
  }

  private startLoop(): void {
    this.rafLast = performance.now();
    const tick = (now: number) => {
      const dt = Math.min((now - this.rafLast) / 1000, 0.1);
      this.rafLast = now;
      if (!this.paused) {
        this.stepLogic(dt);
      }
      this.rafId = window.requestAnimationFrame(tick);
    };
    this.rafId = window.requestAnimationFrame(tick);
  }

  public stepLogic(dt: number): void {
    this.sound.updateAmbient(dt);

    if (this.state.screen !== 'playing') return;

    if (this.feedbackCooldown > 0) {
      this.feedbackCooldown -= dt;
      if (this.feedbackCooldown <= 0) {
        this.feedbackCooldown = 0;
        const action = this.pendingPhaseTransition;
        this.pendingPhaseTransition = null;
        if (action === 'gameover') {
          this.enterGameOver();
        } else if (action === 'to-mixer') {
          this.enterMixerPhase();
        } else if (action === 'next-spark') {
          this.nextSparkQuestion();
        }
      }
      return;
    }

    if (this.state.mode === 'forge' && this.state.phase === 'classify') {
      this.state.inkTimer = Math.max(0, this.state.inkTimer - dt);
      if (this.state.inkTimer <= 0) {
        this.handleInkFaded();
      } else {
        this.renderUI();
      }
    }
  }

  private refillQuestionPool(): void {
    this.questionPool = [...SPARK_QUESTIONS];
    for (let i = this.questionPool.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [this.questionPool[i], this.questionPool[j]] = [
        this.questionPool[j],
        this.questionPool[i],
      ];
    }
  }

  private nextSparkQuestion(): void {
    if (this.questionPool.length === 0) {
      this.refillQuestionPool();
    }
    this.currentSpark = this.questionPool.pop() ?? SPARK_QUESTIONS[0];
    // Gently scale ink timer from 18s down to 13s as mastery grows
    const speedUp = Math.min(5, Math.floor(this.state.forgedCount * 0.7));
    this.state.inkDuration = BASE_INK_DURATION - speedUp;
    this.state.inkTimer = this.state.inkDuration;
    this.feedback = {
      text: 'Choose the literary device before the ink fades!',
      tone: 'neutral',
      revealClue: false,
    };
    this.renderUI();
  }

  public startForge(): void {
    this.sound.unlockAndStartBgm();
    this.sound.playClick();
    this.state.screen = 'playing';
    this.state.mode = 'forge';
    this.state.phase = 'classify';
    this.state.score = 0;
    this.state.lives = MAX_LIVES;
    this.state.streak = 0;
    this.state.bestStreak = 0;
    this.state.charge = 0;
    this.state.classifiedCount = 0;
    this.state.forgedCount = 0;
    this.feedbackCooldown = 0;
    this.pendingPhaseTransition = null;
    this.refillQuestionPool();
    this.nextSparkQuestion();
  }

  public startSandbox(): void {
    this.sound.unlockAndStartBgm();
    this.sound.playClick();
    this.state.screen = 'playing';
    this.state.mode = 'sandbox';
    this.state.phase = 'mixer';
    this.feedbackCooldown = 0;
    this.pendingPhaseTransition = null;
    this.activeQuest = null;
    this.renderUI();
  }

  private returnToTitle(): void {
    this.sound.playClick();
    this.state.screen = 'title';
    this.feedbackCooldown = 0;
    this.pendingPhaseTransition = null;
    this.renderUI();
  }

  private toggleMode(): void {
    if (this.state.mode === 'forge') {
      this.startSandbox();
    } else {
      this.startForge();
    }
  }

  private toggleMute(): void {
    this.state.muted = this.sound.toggleMute();
    this.renderUI();
  }

  public classify(device: LiteraryDevice): void {
    if (
      this.state.screen !== 'playing' ||
      this.state.mode !== 'forge' ||
      this.state.phase !== 'classify' ||
      this.feedbackCooldown > 0 ||
      !this.currentSpark
    ) {
      return;
    }

    this.sound.unlockAndStartBgm();

    if (device === this.currentSpark.device) {
      this.state.streak += 1;
      this.state.bestStreak = Math.max(this.state.bestStreak, this.state.streak);
      this.state.classifiedCount += 1;
      this.state.charge += 1;

      const timeBonus = Math.round((this.state.inkTimer / this.state.inkDuration) * 40);
      const streakBonus = Math.min(this.state.streak - 1, 5) * 20;
      const earned = 100 + timeBonus + streakBonus;
      this.state.score += earned;
      this.updateBestScore();

      this.sound.playCorrectChime(this.state.streak);
      this.sound.playInkSplash();
      this.scene.triggerFloralSplash(this.currentSpark.accentColor, this.currentSpark.motifKey);
      this.state.player.activeMotifs = this.scene.getActiveMotifCount();

      this.feedback = {
        text: `Brilliant! +${earned} pts — ${this.currentSpark.explanation}`,
        tone: 'correct',
        revealClue: true,
      };
      this.feedbackCooldown = 1.45;
      this.pendingPhaseTransition =
        this.state.charge >= this.state.chargeNeeded ? 'to-mixer' : 'next-spark';
    } else {
      this.state.streak = 0;
      this.state.lives = Math.max(0, this.state.lives - 1);
      this.sound.playGentleMiss();

      this.feedback = {
        text: `Almost! That's ${DEVICE_META[this.currentSpark.device].label}. ${this.currentSpark.explanation}`,
        tone: 'gentle',
        revealClue: true,
      };
      this.feedbackCooldown = 2.3;
      this.pendingPhaseTransition = this.state.lives <= 0 ? 'gameover' : 'next-spark';
    }

    this.renderUI();
  }

  private handleInkFaded(): void {
    if (!this.currentSpark) return;
    this.state.streak = 0;
    this.state.lives = Math.max(0, this.state.lives - 1);
    this.sound.playGentleMiss();

    this.feedback = {
      text: `The ink faded! It was ${DEVICE_META[this.currentSpark.device].label}. ${this.currentSpark.explanation}`,
      tone: 'gentle',
      revealClue: true,
    };
    this.feedbackCooldown = 2.2;
    this.pendingPhaseTransition = this.state.lives <= 0 ? 'gameover' : 'next-spark';
    this.renderUI();
  }

  private enterMixerPhase(): void {
    this.state.phase = 'mixer';
    this.state.charge = 0;
    this.activeQuest = FORGE_QUESTS[this.questCursor % FORGE_QUESTS.length];
    this.questCursor += 1;
    this.renderUI();
  }

  private stepSubject(delta: number): void {
    this.sound.unlockAndStartBgm();
    this.sound.playClick();
    const len = MIXER_SUBJECTS.length;
    this.subjectIndex = (this.subjectIndex + delta + len) % len;
    this.renderUI();
  }

  private stepDevice(delta: number): void {
    this.sound.unlockAndStartBgm();
    this.sound.playClick();
    const idx = DEVICES_ORDER.indexOf(this.mixerDevice);
    this.mixerDevice = DEVICES_ORDER[(idx + delta + DEVICES_ORDER.length) % DEVICES_ORDER.length];
    this.comparisonIndex = 0;
    this.renderUI();
  }

  private stepComparison(delta: number): void {
    this.sound.unlockAndStartBgm();
    this.sound.playClick();
    const list = MIXER_COMPARISONS.filter((c) => c.device === this.mixerDevice);
    this.comparisonIndex = (this.comparisonIndex + delta + list.length) % list.length;
    this.renderUI();
  }

  private randomizeMixer(): void {
    this.sound.unlockAndStartBgm();
    this.sound.playClick();
    this.subjectIndex = Math.floor(Math.random() * MIXER_SUBJECTS.length);
    this.mixerDevice = DEVICES_ORDER[Math.floor(Math.random() * DEVICES_ORDER.length)];
    const list = MIXER_COMPARISONS.filter((c) => c.device === this.mixerDevice);
    this.comparisonIndex = Math.floor(Math.random() * list.length);
    this.renderUI();
  }

  private clearSandbox(): void {
    this.sound.playClick();
    this.scene.clearMotifs();
    this.sandboxJournal = [];
    this.state.player.activeMotifs = 0;
    this.renderUI();
  }

  public forgeCurrent(): void {
    if (this.state.screen !== 'playing') return;
    if (this.state.mode === 'forge' && this.state.phase !== 'mixer') return;

    this.sound.unlockAndStartBgm();

    const subject = MIXER_SUBJECTS[this.subjectIndex];
    const list = MIXER_COMPARISONS.filter((c) => c.device === this.mixerDevice);
    const comparison = list[this.comparisonIndex % list.length];
    const line = formatPoeticLine(subject, comparison);

    const forged: ForgedPoem = {
      id: `poem-${Date.now()}`,
      line,
      subject,
      device: this.mixerDevice,
      comparison,
    };

    this.sound.playForgeReaction();
    this.scene.triggerForgeReaction(
      subject.motifKey,
      subject.zone,
      comparison.motion,
      comparison.glowColor,
      subject.skyTint,
    );

    this.state.forgedCount += 1;
    this.state.player.lastForgedLine = line;
    this.state.player.activeMotifs = this.scene.getActiveMotifCount();

    if (this.state.mode === 'forge') {
      let bonus = 150;
      let toastPrefix = 'Lens Forged! ';
      if (
        this.activeQuest &&
        this.activeQuest.device === this.mixerDevice &&
        (!this.activeQuest.subjectId || this.activeQuest.subjectId === subject.id)
      ) {
        bonus = 250;
        toastPrefix = 'Inspiration Bonus +250! ';
        // Restore 1 inkwell heart on bonus completion if below max
        if (this.state.lives < this.state.maxLives) {
          this.state.lives += 1;
        }
      }
      this.state.score += bonus;
      this.updateBestScore();
      this.ui.showPoemToast(`${toastPrefix}"${line}"`);

      // Transition smoothly back to Classify the Spark
      this.state.phase = 'classify';
      this.nextSparkQuestion();
    } else {
      this.sandboxJournal.unshift(forged);
      if (this.sandboxJournal.length > 8) {
        this.sandboxJournal.pop();
      }
      this.ui.showPoemToast(`"${line}"`);
      this.renderUI();
    }
  }

  private enterGameOver(): void {
    this.state.screen = 'gameover';
    this.updateBestScore();
    this.renderUI();
  }

  private updateBestScore(): void {
    if (this.state.score > this.state.bestScore) {
      this.state.bestScore = this.state.score;
      void saveState(BEST_SCORE_KEY, this.state.bestScore);
    }
  }

  private renderUI(): void {
    this.ui.syncState(
      this.state,
      this.currentSpark,
      this.feedback,
      {
        subjectIndex: this.subjectIndex,
        device: this.mixerDevice,
        comparisonIndex: this.comparisonIndex,
        quest: this.activeQuest,
        journal: this.sandboxJournal,
      },
      this.feedbackCooldown > 0,
    );
  }

  private exposeWindowHandle(): void {
    window.game = {
      state: this.state,
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.ceil(seconds / 0.05));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.stepLogic(dt);
          this.scene.simStep(dt);
        }
      },
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
      },
      startForge: () => this.startForge(),
      startSandbox: () => this.startSandbox(),
      classify: (device: LiteraryDevice) => this.classify(device),
      forgeCurrent: () => this.forgeCurrent(),
    };
  }
}

void (async () => {
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed even if font readiness rejects
    }
  }
  new PoetsLensForgeApp();
})();
