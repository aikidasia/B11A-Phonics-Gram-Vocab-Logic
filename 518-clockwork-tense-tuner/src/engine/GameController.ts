import EventEmitter from 'eventemitter3';
import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { VERB_BANK } from '../data/verbs';
import type {
  ActiveRound,
  BannerMessage,
  Era,
  GameScreen,
  GameStateSnapshot,
  UpgradeLevels,
  VerbCardModel,
  VerbPrompt,
} from '../types';
import type { SoundBank } from '../audio';

export const UPGRADE_COSTS = {
  gears: [15, 30, 50],
  magnet: [20, 40, 65],
  repair: 25,
};

const ERAS: Era[] = ['past', 'present', 'future'];
const GLITCH_CHARS = '¤§¥¢#%*?&@~∆Ω';

export function eraToLever(era: Era): number {
  if (era === 'past') return 0;
  if (era === 'present') return 0.5;
  return 1;
}

export function leverToEra(value: number): Era {
  if (value < 0.33) return 'past';
  if (value > 0.67) return 'future';
  return 'present';
}

export function eraLabel(era: Era): string {
  if (era === 'past') return 'YESTERDAY';
  if (era === 'present') return 'RIGHT NOW';
  return 'TOMORROW';
}

function scrambleWord(word: string): string {
  let out = '';
  for (let i = 0; i < word.length; i++) {
    const ch = word[i];
    if (ch === ' ') {
      out += ' ';
    } else {
      out += GLITCH_CHARS[Math.floor(Math.random() * GLITCH_CHARS.length)];
    }
  }
  return out;
}

export interface ControllerEvents {
  state: (snapshot: GameStateSnapshot) => void;
  correct: (info: { shardsEarned: number; combo: number; era: Era }) => void;
  mismatch: (info: { reason: string }) => void;
  stabilize: (cardId: string) => void;
  upgrade: (kind: string) => void;
  stormPulse: () => void;
}

export class GameController extends EventEmitter<ControllerEvents> {
  private screen: GameScreen = 'title';
  private score = 0;
  private bestScore = 0;
  private shards = 0;
  private combo = 0;
  private bestStreak = 0;
  private lives = 3;
  private readonly maxLives = 3;
  private epoch = 1;
  private roundInEpoch = 1;
  private readonly roundsPerEpoch = 6;
  private totalSolved = 0;

  private leverValue = 0.5;
  private leverTarget = 0.5;
  private leverDragging = false;
  private selectedEra: Era = 'present';

  private staticActive = false;
  private graceRemaining = 0;
  private graceMax = 4.5;
  private staticMistakeCount = 0;

  private upgrades: UpgradeLevels = {
    stabilizingGears: 0,
    temporalMagnet: 0,
  };

  private round: ActiveRound | null = null;
  private banner: BannerMessage | null = null;
  private bannerTimer = 0;
  private nextRoundTimer = 0;
  private glitchScrambleTimer = 0;
  private stormTime = 0;
  private paused = false;

  private deck: VerbPrompt[] = [];
  private lastPromptId = '';

  constructor(private sound: SoundBank) {
    super();
    void this.hydrateSave();
  }

  private async hydrateSave(): Promise<void> {
    try {
      const saved = await loadState<{ bestScore?: number }>('clockwork_tense_tuner_save', {});
      if (saved && typeof saved.bestScore === 'number') {
        this.bestScore = Math.max(this.bestScore, saved.bestScore);
        this.emitState();
      }
    } catch {
      // Ignore storage errors
    }
  }

  private persistBestScore(): void {
    void saveState('clockwork_tense_tuner_save', { bestScore: this.bestScore });
  }

  getMultiplier(): number {
    return Math.min(5, 1 + Math.floor(this.combo / 2));
  }

  getGraceDuration(): number {
    return 4.5 + this.upgrades.stabilizingGears * 1.5;
  }

  getState(): GameStateSnapshot {
    return {
      screen: this.screen,
      score: this.score,
      bestScore: this.bestScore,
      shards: this.shards,
      combo: this.combo,
      multiplier: this.getMultiplier(),
      bestStreak: this.bestStreak,
      lives: this.lives,
      maxLives: this.maxLives,
      epoch: this.epoch,
      roundInEpoch: this.roundInEpoch,
      roundsPerEpoch: this.roundsPerEpoch,
      totalSolved: this.totalSolved,
      leverValue: this.leverValue,
      selectedEra: this.selectedEra,
      staticActive: this.staticActive,
      graceRemaining: this.graceRemaining,
      graceMax: this.graceMax,
      stormActive: Boolean(this.round?.stormActive && !this.round?.resolved),
      upgrades: { ...this.upgrades },
      round: this.round
        ? {
            ...this.round,
            cards: this.round.cards.map((c) => ({ ...c })),
          }
        : null,
      banner: this.banner ? { ...this.banner } : null,
      player: {
        era: this.selectedEra,
        leverValue: this.leverValue,
        combo: this.combo,
      },
    };
  }

  emitState(): void {
    this.emit('state', this.getState());
  }

  pause(): void {
    this.paused = true;
  }

  resume(): void {
    this.paused = false;
  }

  startGame(): void {
    this.sound.unlockAndStartBgm();
    this.sound.playGear();
    this.screen = 'playing';
    this.score = 0;
    this.shards = 0;
    this.combo = 0;
    this.bestStreak = 0;
    this.lives = this.maxLives;
    this.epoch = 1;
    this.roundInEpoch = 1;
    this.totalSolved = 0;
    this.upgrades = { stabilizingGears: 0, temporalMagnet: 0 };
    this.staticActive = false;
    this.graceRemaining = 0;
    this.graceMax = this.getGraceDuration();
    this.nextRoundTimer = 0;
    this.leverValue = 0.5;
    this.leverTarget = 0.5;
    this.selectedEra = 'present';
    this.deck = [];
    this.banner = { text: 'Match the era lever & verb tense!', tone: 'info' };
    this.bannerTimer = 3.0;
    this.spawnRound();
    this.emitState();
  }

  private drawPrompt(): VerbPrompt {
    if (this.deck.length === 0) {
      this.deck = [...VERB_BANK];
      // Fisher-Yates shuffle
      for (let i = this.deck.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [this.deck[i], this.deck[j]] = [this.deck[j], this.deck[i]];
      }
      if (this.deck.length > 1 && this.deck[0].id === this.lastPromptId) {
        [this.deck[0], this.deck[1]] = [this.deck[1], this.deck[0]];
      }
    }
    const next = this.deck.shift()!;
    this.lastPromptId = next.id;
    return next;
  }

  private spawnRound(): void {
    const prompt = this.drawPrompt();
    // Pick a target era; encourage moving the lever on early rounds
    let targetEra: Era;
    if (this.totalSolved === 0) {
      targetEra = Math.random() < 0.5 ? 'past' : 'future';
    } else {
      targetEra = ERAS[Math.floor(Math.random() * ERAS.length)];
    }

    const rawCards: Array<{ text: string; era: Era | 'distractor' }> = [
      { text: prompt.forms.past, era: 'past' },
      { text: prompt.forms.present, era: 'present' },
      { text: prompt.forms.future, era: 'future' },
      { text: prompt.forms.distractor, era: 'distractor' },
    ];
    // Shuffle cards
    for (let i = rawCards.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [rawCards[i], rawCards[j]] = [rawCards[j], rawCards[i]];
    }

    // Glitchy paradox cards appear periodically starting round 3 (totalSolved >= 2)
    const shouldGlitch = this.totalSolved >= 2 && (this.totalSolved % 2 === 0 || this.epoch >= 2);
    const glitchCount = shouldGlitch ? (this.epoch >= 2 && Math.random() < 0.45 ? 2 : 1) : 0;
    const glitchIndices = new Set<number>();
    while (glitchIndices.size < glitchCount) {
      glitchIndices.add(Math.floor(Math.random() * rawCards.length));
    }

    const cards: VerbCardModel[] = rawCards.map((rc, idx) => {
      const glitched = glitchIndices.has(idx);
      return {
        id: `card_${this.totalSolved}_${idx}`,
        text: rc.text,
        era: rc.era,
        glitched,
        scrambledText: glitched ? scrambleWord(rc.text) : rc.text,
        isCorrect: rc.era === targetEra,
      };
    });

    // Temporal Storm rolls in every 4th round (starting at totalSolved === 3)
    const stormActive = this.totalSolved >= 3 && this.totalSolved % 4 === 3;

    this.round = {
      prompt,
      targetEra,
      cards,
      stormActive,
      resolved: false,
      slottedText: null,
      slottedStatus: 'empty',
    };

    this.staticActive = false;
    this.graceRemaining = 0;
    this.staticMistakeCount = 0;
    this.stormTime = 0;

    if (stormActive) {
      this.sound.playStorm();
      this.banner = { text: 'Temporal Storm! Hold the timeline lever steady!', tone: 'storm' };
      this.bannerTimer = 3.5;
      this.emit('stormPulse');
    } else if (glitchCount > 0) {
      this.sound.playGlitch();
      this.banner = { text: 'Glitchy Paradox! Tap scrambled cards to stabilize!', tone: 'info' };
      this.bannerTimer = 3.0;
    }
  }

  setLeverDragging(dragging: boolean): void {
    this.leverDragging = dragging;
    if (!dragging) {
      // Snap cleanly to nearest era detent
      const era = leverToEra(this.leverValue);
      this.leverTarget = eraToLever(era);
      this.updateSelectedEra(era);
    }
  }

  setLeverValue(value: number, fromUser = true): void {
    if (this.screen !== 'playing') return;
    if (fromUser) this.sound.unlockAndStartBgm();
    const clamped = Math.max(0, Math.min(1, value));
    this.leverValue = clamped;
    this.leverTarget = clamped;
    const era = leverToEra(clamped);
    this.updateSelectedEra(era, fromUser);
    this.emitState();
  }

  setEra(era: Era, fromUser = true): void {
    if (this.screen !== 'playing') return;
    if (fromUser) this.sound.unlockAndStartBgm();
    this.leverTarget = eraToLever(era);
    this.leverValue = this.leverTarget;
    this.updateSelectedEra(era, fromUser);
    this.emitState();
  }

  stepEra(delta: -1 | 1): void {
    const idx = ERAS.indexOf(this.selectedEra);
    const nextIdx = Math.max(0, Math.min(ERAS.length - 1, idx + delta));
    if (nextIdx !== idx) {
      this.setEra(ERAS[nextIdx], true);
    }
  }

  private updateSelectedEra(era: Era, playClick = false): void {
    const changed = era !== this.selectedEra;
    this.selectedEra = era;
    if (changed && playClick) {
      const rate = era === 'past' ? 0.88 : era === 'present' ? 1.0 : 1.15;
      this.sound.playLever(rate);
    }
    // If the player was in static solely because of an era mismatch and just aligned it, give encouraging feedback
    if (this.staticActive && this.round && era === this.round.targetEra && this.round.slottedStatus === 'bad') {
      this.banner = { text: `Era aligned to ${eraLabel(era)}! Now slot the matching verb!`, tone: 'info' };
      this.bannerTimer = 2.2;
    }
  }

  selectCard(cardId: string): void {
    if (this.screen !== 'playing' || !this.round || this.round.resolved) return;
    this.sound.unlockAndStartBgm();

    const card = this.round.cards.find((c) => c.id === cardId);
    if (!card) return;

    // 1. If glitched, stabilize it first!
    if (card.glitched) {
      card.glitched = false;
      card.scrambledText = card.text;
      this.shards += 2;
      this.sound.playStabilize();
      this.sound.playShard();
      this.banner = { text: 'Paradox stabilized! +2 Time Shards', tone: 'good' };
      this.bannerTimer = 2.0;
      this.emit('stabilize', card.id);
      this.emitState();
      return;
    }

    const eraMatches = this.selectedEra === this.round.targetEra;
    const verbMatches = card.era === this.round.targetEra;

    if (eraMatches && verbMatches) {
      // SUCCESS!
      this.round.resolved = true;
      this.round.slottedText = card.text;
      this.round.slottedStatus = 'ok';
      this.staticActive = false;
      this.graceRemaining = 0;

      this.combo += 1;
      if (this.combo > this.bestStreak) this.bestStreak = this.combo;
      const mult = this.getMultiplier();
      const basePoints = this.round.prompt.isIrregular ? 120 : 100;
      const stormBonus = this.round.stormActive ? 50 : 0;
      this.score += (basePoints + stormBonus) * mult;
      if (this.score > this.bestScore) {
        this.bestScore = this.score;
        this.persistBestScore();
      }

      const shardsEarned = 4 + mult * 2 + (this.round.stormActive ? 4 : 0);
      this.shards += shardsEarned;
      this.totalSolved += 1;

      this.sound.playCorrect(this.combo);
      this.sound.playShard();

      const epochComplete = this.roundInEpoch >= this.roundsPerEpoch;
      if (epochComplete) {
        this.shards += 10;
        this.banner = {
          text: `Epoch ${this.epoch} Restored! +${shardsEarned + 10} Shards`,
          tone: 'good',
        };
      } else {
        this.banner = {
          text: `Timeline Restored! +${shardsEarned} Shards (x${mult})`,
          tone: 'good',
        };
      }
      this.bannerTimer = 1.6;
      this.nextRoundTimer = 1.35;

      this.emit('correct', { shardsEarned, combo: this.combo, era: this.round.targetEra });
      this.emitState();
      return;
    }

    // MISMATCH -> Trigger Temporal Static!
    this.round.slottedText = card.text;
    this.round.slottedStatus = 'bad';
    this.sound.playStatic();

    let reason = '';
    if (!eraMatches && !verbMatches) {
      reason = `Temporal Static! Slide lever to ${eraLabel(this.round.targetEra)} & pick ${this.round.targetEra.toUpperCase()} tense!`;
    } else if (!eraMatches) {
      reason = `Era Mismatch! Slide lever to ${eraLabel(this.round.targetEra)}!`;
    } else {
      reason = `Tense Mismatch! "${this.round.prompt.templates[this.round.targetEra].cue}" needs ${this.round.targetEra.toUpperCase()} tense!`;
    }

    this.banner = { text: reason, tone: 'warn' };
    this.bannerTimer = 3.0;

    if (!this.staticActive) {
      this.staticActive = true;
      this.graceMax = this.getGraceDuration();
      this.graceRemaining = this.graceMax;
      this.staticMistakeCount = 1;
    } else {
      this.staticMistakeCount += 1;
      // Second mistake during static trims extra grace time
      this.graceRemaining = Math.max(0.25, this.graceRemaining - 1.5);
    }

    this.emit('mismatch', { reason });
    this.emitState();
  }

  private triggerStaticPenalty(): void {
    this.staticActive = false;
    this.graceRemaining = 0;
    this.combo = 0;
    this.lives = Math.max(0, this.lives - 1);
    if (this.round) {
      this.round.slottedText = null;
      this.round.slottedStatus = 'empty';
    }
    this.sound.playStatic();

    if (this.lives <= 0) {
      this.screen = 'gameover';
      this.banner = null;
      this.persistBestScore();
    } else {
      this.banner = {
        text: `Static Overload! Stability -1 (${this.lives} left)`,
        tone: 'warn',
      };
      this.bannerTimer = 2.6;
    }
    this.emitState();
  }

  buyUpgrade(kind: 'gears' | 'magnet' | 'repair'): boolean {
    if (this.screen !== 'playing') return false;
    this.sound.unlockAndStartBgm();

    if (kind === 'gears') {
      const lv = this.upgrades.stabilizingGears;
      if (lv >= UPGRADE_COSTS.gears.length) return false;
      const cost = UPGRADE_COSTS.gears[lv];
      if (this.shards < cost) return false;
      this.shards -= cost;
      this.upgrades.stabilizingGears += 1;
      this.graceMax = this.getGraceDuration();
      this.sound.playUpgrade();
      this.banner = { text: `Stabilizing Gears Lv.${this.upgrades.stabilizingGears} installed!`, tone: 'good' };
      this.bannerTimer = 2.4;
      this.emit('upgrade', 'gears');
      this.emitState();
      return true;
    }

    if (kind === 'magnet') {
      const lv = this.upgrades.temporalMagnet;
      if (lv >= UPGRADE_COSTS.magnet.length) return false;
      const cost = UPGRADE_COSTS.magnet[lv];
      if (this.shards < cost) return false;
      this.shards -= cost;
      this.upgrades.temporalMagnet += 1;
      this.sound.playUpgrade();
      this.banner = { text: `Temporal Magnet Lv.${this.upgrades.temporalMagnet} online!`, tone: 'good' };
      this.bannerTimer = 2.4;
      this.emit('upgrade', 'magnet');
      this.emitState();
      return true;
    }

    if (kind === 'repair') {
      if (this.lives >= this.maxLives) return false;
      if (this.shards < UPGRADE_COSTS.repair) return false;
      this.shards -= UPGRADE_COSTS.repair;
      this.lives = Math.min(this.maxLives, this.lives + 1);
      this.sound.playUpgrade();
      this.banner = { text: 'Chronometer Stability Restored! +1 Heart', tone: 'good' };
      this.bannerTimer = 2.4;
      this.emit('upgrade', 'repair');
      this.emitState();
      return true;
    }

    return false;
  }

  canAffordAnyUpgrade(): boolean {
    const gLv = this.upgrades.stabilizingGears;
    const mLv = this.upgrades.temporalMagnet;
    if (gLv < UPGRADE_COSTS.gears.length && this.shards >= UPGRADE_COSTS.gears[gLv]) return true;
    if (mLv < UPGRADE_COSTS.magnet.length && this.shards >= UPGRADE_COSTS.magnet[mLv]) return true;
    if (this.lives < this.maxLives && this.shards >= UPGRADE_COSTS.repair) return true;
    return false;
  }

  step(dt: number): void {
    if (this.paused || dt <= 0) return;
    const clampedDt = Math.min(dt, 0.1);
    let dirty = false;

    // Smoothly snap lever toward target when not dragging
    if (!this.leverDragging && Math.abs(this.leverValue - this.leverTarget) > 0.002) {
      this.leverValue += (this.leverTarget - this.leverValue) * Math.min(1, clampedDt * 14);
      dirty = true;
    }

    if (this.screen !== 'playing') {
      if (dirty) this.emitState();
      return;
    }

    // Banner decay
    if (this.banner && this.bannerTimer > 0) {
      this.bannerTimer -= clampedDt;
      if (this.bannerTimer <= 0) {
        this.banner = null;
        dirty = true;
      }
    }

    // Pending transition to next round
    if (this.nextRoundTimer > 0) {
      this.nextRoundTimer -= clampedDt;
      if (this.nextRoundTimer <= 0) {
        this.nextRoundTimer = 0;
        if (this.roundInEpoch >= this.roundsPerEpoch) {
          this.epoch += 1;
          this.roundInEpoch = 1;
        } else {
          this.roundInEpoch += 1;
        }
        this.spawnRound();
        dirty = true;
      }
    }

    // Glitchy paradox letter scramble refresh
    if (this.round && !this.round.resolved && this.round.cards.some((c) => c.glitched)) {
      this.glitchScrambleTimer += clampedDt;
      if (this.glitchScrambleTimer >= 0.14) {
        this.glitchScrambleTimer = 0;
        for (const card of this.round.cards) {
          if (card.glitched) {
            card.scrambledText = scrambleWord(card.text);
          }
        }
        dirty = true;
      }
    }

    // Temporal Storm erratic lever drift
    if (this.round && this.round.stormActive && !this.round.resolved && !this.leverDragging) {
      this.stormTime += clampedDt;
      const damp = Math.max(0.25, 1 - this.upgrades.stabilizingGears * 0.25);
      const drift = Math.sin(this.stormTime * 2.4) * 0.22 * damp * clampedDt;
      this.leverValue = Math.max(0, Math.min(1, this.leverValue + drift));
      this.leverTarget = this.leverValue;
      const era = leverToEra(this.leverValue);
      if (era !== this.selectedEra) {
        this.selectedEra = era;
      }
      dirty = true;
    }

    // Temporal Static grace window countdown
    if (this.staticActive && this.round && !this.round.resolved) {
      this.graceRemaining -= clampedDt;
      if (this.graceRemaining <= 0) {
        this.triggerStaticPenalty();
        return;
      }
      dirty = true;
    }

    if (dirty) {
      this.emitState();
    }
  }
}
