import gsap from 'gsap';
import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { LEXICON_ENTRIES } from './data/entries';
import { WatercolorSketchCanvas } from './art/watercolorRenderer';
import { DeskCanvas } from './desk/deskCanvas';
import {
  initAudio,
  isMuted,
  playFanfare,
  playPageTurn,
  playScribbleWrong,
  playStampThud,
  playTabClick,
  toggleMute,
  unlockAndStartBgm,
} from './audio';
import type {
  DefinitionSense,
  GameScreen,
  GameStateSnapshot,
  LexiconEntry,
  PartOfSpeech,
} from './types';

const ENTRIES_PER_EXPEDITION = 8;
const MAX_PAGE_TURNS = 5;

interface SavedRecords {
  bestScore: number;
  expeditionsCompleted: number;
}

const DEFAULT_RECORDS: SavedRecords = {
  bestScore: 0,
  expeditionsCompleted: 0,
};

function getEl<T extends HTMLElement>(id: string): T {
  const el = document.getElementById(id);
  if (!el) throw new Error(`Missing required element #${id}`);
  return el as T;
}

class FieldLogLexiconGame {
  private deskCanvas: DeskCanvas;
  private sketchCanvas: WatercolorSketchCanvas;

  // DOM references
  private hudBar = getEl<HTMLElement>('hud-bar');
  private deskStage = getEl<HTMLElement>('desk-stage');
  private titleOverlay = getEl<HTMLElement>('title-overlay');
  private resultOverlay = getEl<HTMLElement>('result-overlay');
  private valEntry = getEl<HTMLElement>('val-entry');
  private valScore = getEl<HTMLElement>('val-score');
  private valStreak = getEl<HTMLElement>('val-streak');
  private pagePips = getEl<HTMLElement>('page-pips');
  private btnMute = getEl<HTMLButtonElement>('btn-mute');
  private btnStart = getEl<HTMLButtonElement>('btn-start');
  private btnReplay = getEl<HTMLButtonElement>('btn-replay');
  private btnNext = getEl<HTMLButtonElement>('btn-next-entry');

  private notebookPage = getEl<HTMLElement>('notebook-page');
  private logCode = getEl<HTMLElement>('log-code');
  private logLocation = getEl<HTMLElement>('log-location');
  private logSentence = getEl<HTMLElement>('log-sentence');
  private sketchCaption = getEl<HTMLElement>('sketch-caption');
  private feedbackStrip = getEl<HTMLElement>('feedback-strip');
  private feedbackText = getEl<HTMLElement>('feedback-text');
  private verifiedStamp = getEl<HTMLElement>('verified-stamp');

  private posTabsEl = getEl<HTMLElement>('pos-tabs');
  private indexCard = getEl<HTMLElement>('index-card');
  private cardGuideWords = getEl<HTMLElement>('card-guide-words');
  private cardHeadword = getEl<HTMLElement>('card-headword');
  private cardPronunciation = getEl<HTMLElement>('card-pronunciation');
  private cardPosBadge = getEl<HTMLElement>('card-pos-badge');
  private sensesList = getEl<HTMLElement>('senses-list');

  private resultBadge = getEl<HTMLElement>('result-badge');
  private resultTitle = getEl<HTMLElement>('result-title');
  private resultDesc = getEl<HTMLElement>('result-desc');
  private resScore = getEl<HTMLElement>('res-score');
  private resAccuracy = getEl<HTMLElement>('res-accuracy');
  private resBest = getEl<HTMLElement>('res-best');

  // Game state
  private screen: GameScreen = 'title';
  private expeditionEntries: LexiconEntry[] = [];
  private entryIndex = 0;
  private activePos: PartOfSpeech = 'noun';
  private entrySolved = false;
  private wrongSenseKeys = new Set<string>();
  private score = 0;
  private lives = MAX_PAGE_TURNS;
  private attempts = 0;
  private correctCount = 0;
  private streak = 0;
  private runNumber = 0;
  private records: SavedRecords = { ...DEFAULT_RECORDS };
  private paused = false;
  private lastTs = 0;

  constructor() {
    const deskCanvasEl = getEl<HTMLCanvasElement>('desk-canvas');
    const sketchCanvasEl = getEl<HTMLCanvasElement>('sketch-canvas');
    this.deskCanvas = new DeskCanvas(deskCanvasEl);
    this.sketchCanvas = new WatercolorSketchCanvas(sketchCanvasEl);

    this.bindEvents();
    this.updateMuteLabel();
    this.registerDebugHandle();

    // Load audio & saved records asynchronously without blocking initial render
    void initAudio();
    void this.hydrateRecords();

    // Wait for custom fonts, then refresh watercolor placeholder text
    document.fonts?.ready.then(() => {
      this.sketchCanvas.render();
    });

    this.lastTs = performance.now();
    requestAnimationFrame((ts) => this.loop(ts));
  }

  private async hydrateRecords(): Promise<void> {
    const saved = await loadState<SavedRecords>('lexicon_records', DEFAULT_RECORDS);
    if (saved && typeof saved === 'object') {
      this.records = {
        bestScore: Number.isFinite(saved.bestScore) ? saved.bestScore : 0,
        expeditionsCompleted: Number.isFinite(saved.expeditionsCompleted)
          ? saved.expeditionsCompleted
          : 0,
      };
    }
  }

  private bindEvents(): void {
    window.addEventListener('resize', () => this.deskCanvas.resize());

    this.btnStart.addEventListener('click', () => this.startExpedition());
    this.btnReplay.addEventListener('click', () => this.startExpedition());
    this.btnNext.addEventListener('click', () => this.nextEntry());

    this.btnMute.addEventListener('click', () => {
      toggleMute();
      this.updateMuteLabel();
    });

    // Keyboard accessibility (1-3 for definitions, Tab/ArrowLeft/ArrowRight for POS tabs, Enter for Next/Start)
    window.addEventListener('keydown', (e) => {
      if (this.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.startExpedition();
        return;
      }
      if ((this.screen === 'victory' || this.screen === 'gameover') && e.key === 'Enter') {
        e.preventDefault();
        this.startExpedition();
        return;
      }
      if (this.screen !== 'playing') return;

      if (this.entrySolved && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.nextEntry();
        return;
      }

      if (e.key === 'ArrowLeft' || e.key === 'ArrowRight') {
        const entry = this.currentEntry();
        if (!entry) return;
        const idx = entry.posGroups.findIndex((g) => g.pos === this.activePos);
        const dir = e.key === 'ArrowRight' ? 1 : -1;
        const nextIdx = (idx + dir + entry.posGroups.length) % entry.posGroups.length;
        this.selectPos(entry.posGroups[nextIdx].pos);
      } else if (e.key >= '1' && e.key <= '3') {
        const senseIdx = Number(e.key) - 1;
        this.selectSense(senseIdx);
      }
    });
  }

  private updateMuteLabel(): void {
    const muted = isMuted();
    this.btnMute.textContent = muted ? '🔇 Muted' : '🔊 Sound';
    this.btnMute.setAttribute('aria-pressed', String(muted));
  }

  private currentEntry(): LexiconEntry | undefined {
    return this.expeditionEntries[this.entryIndex];
  }

  private buildExpeditionPool(): LexiconEntry[] {
    // First expedition uses the curated opening sequence; subsequent expeditions shuffle all 10 entries
    if (this.runNumber === 0) {
      return LEXICON_ENTRIES.slice(0, ENTRIES_PER_EXPEDITION);
    }
    const copy = [...LEXICON_ENTRIES];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy.slice(0, ENTRIES_PER_EXPEDITION);
  }

  public startExpedition(): void {
    unlockAndStartBgm();
    playPageTurn();

    this.expeditionEntries = this.buildExpeditionPool();
    this.runNumber += 1;
    this.entryIndex = 0;
    this.score = 0;
    this.lives = MAX_PAGE_TURNS;
    this.attempts = 0;
    this.correctCount = 0;
    this.streak = 0;
    this.screen = 'playing';

    this.titleOverlay.classList.add('hidden');
    this.resultOverlay.classList.add('hidden');
    this.hudBar.classList.add('visible');
    this.deskStage.classList.add('visible');

    this.loadEntry(0, false);
  }

  private loadEntry(index: number, animateTurn: boolean): void {
    this.entryIndex = index;
    this.entrySolved = false;
    this.wrongSenseKeys.clear();

    const entry = this.currentEntry();
    if (!entry) return;

    // Default to the first POS tab (players must inspect and switch POS tabs when needed!)
    this.activePos = entry.posGroups[0].pos;

    // Reset verified stamp
    gsap.killTweensOf(this.verifiedStamp);
    gsap.set(this.verifiedStamp, { opacity: 0, scale: 2.2, rotation: -14 });

    // Populate notebook page
    this.logCode.textContent = entry.entryCode;
    this.logLocation.textContent = `${entry.dateLabel} — ${entry.location}`;
    this.logSentence.innerHTML = '';
    this.logSentence.append(
      document.createTextNode(entry.sentenceBefore),
      this.createTargetWordSpan(entry.targetWord),
      document.createTextNode(entry.sentenceAfter)
    );

    this.sketchCanvas.clear();
    this.sketchCaption.textContent = 'Margin Sketch';
    this.feedbackStrip.className = 'feedback-strip';
    this.feedbackText.textContent =
      'Select the matching Part-of-Speech tab, then tap the exact numbered definition.';
    this.btnNext.classList.remove('visible');

    // Populate dictionary index card header
    this.cardGuideWords.textContent = entry.guideWords;
    this.cardHeadword.textContent = entry.headword;
    this.cardPronunciation.textContent = `/${entry.pronunciation}/`;

    this.renderPosTabs(entry);
    this.renderSenses(entry);
    this.updateHud();

    if (animateTurn) {
      gsap.fromTo(
        this.notebookPage,
        { x: -18, opacity: 0.55 },
        { x: 0, opacity: 1, duration: 0.32, ease: 'power2.out' }
      );
      gsap.fromTo(
        this.indexCard,
        { y: 14, opacity: 0.6 },
        { y: 0, opacity: 1, duration: 0.32, ease: 'power2.out' }
      );
    }
  }

  private createTargetWordSpan(word: string): HTMLSpanElement {
    const span = document.createElement('span');
    span.className = 'target-word';
    span.textContent = word;
    return span;
  }

  private renderPosTabs(entry: LexiconEntry): void {
    this.posTabsEl.innerHTML = '';
    for (const group of entry.posGroups) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.role = 'tab';
      btn.className = `pos-tab${group.pos === this.activePos ? ' active' : ''}`;
      btn.setAttribute('aria-selected', String(group.pos === this.activePos));
      btn.innerHTML = `${group.label} <span class="pos-abbr">(${group.abbr})</span>`;
      btn.addEventListener('click', () => this.selectPos(group.pos));
      this.posTabsEl.appendChild(btn);
    }
  }

  public selectPos(pos: PartOfSpeech): void {
    if (this.screen !== 'playing') return;
    const entry = this.currentEntry();
    if (!entry) return;
    if (!entry.posGroups.some((g) => g.pos === pos)) return;

    if (this.activePos !== pos) {
      this.activePos = pos;
      playTabClick();
      this.renderPosTabs(entry);
      this.renderSenses(entry);
      gsap.fromTo(
        this.sensesList,
        { y: 6, opacity: 0.55 },
        { y: 0, opacity: 1, duration: 0.18, ease: 'power2.out' }
      );
    }
  }

  private renderSenses(entry: LexiconEntry): void {
    const group = entry.posGroups.find((g) => g.pos === this.activePos) ?? entry.posGroups[0];
    this.cardPosBadge.textContent = `${group.label} (${group.abbr})`;
    this.sensesList.innerHTML = '';

    group.senses.forEach((sense, idx) => {
      const key = `${group.pos}:${sense.senseNumber}`;
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'sense-btn';

      if (this.entrySolved && sense.isCorrect) {
        btn.classList.add('correct');
      } else if (this.wrongSenseKeys.has(key)) {
        btn.classList.add('wrong');
      }

      btn.disabled = this.entrySolved || this.wrongSenseKeys.has(key);
      btn.innerHTML = `
        <span class="sense-num">${sense.senseNumber}</span>
        <span class="sense-text">
          <span class="sense-def">${sense.definition}</span>
          <span class="sense-ex">“${sense.example}”</span>
        </span>
      `;
      btn.addEventListener('click', () => this.selectSense(idx));
      this.sensesList.appendChild(btn);
    });
  }

  public selectSense(senseIndex: number): void {
    if (this.screen !== 'playing' || this.entrySolved) return;
    const entry = this.currentEntry();
    if (!entry) return;
    const group = entry.posGroups.find((g) => g.pos === this.activePos);
    if (!group) return;
    const sense: DefinitionSense | undefined = group.senses[senseIndex];
    if (!sense) return;

    const key = `${group.pos}:${sense.senseNumber}`;
    if (this.wrongSenseKeys.has(key)) return;

    this.attempts += 1;

    if (sense.isCorrect) {
      this.handleCorrectSense(entry, sense);
    } else {
      this.handleWrongSense(entry, group.pos, sense, key);
    }
  }

  private handleCorrectSense(entry: LexiconEntry, sense: DefinitionSense): void {
    this.entrySolved = true;
    this.correctCount += 1;
    this.streak += 1;
    const bonus = Math.min(40, (this.streak - 1) * 15);
    this.score += 100 + bonus;

    playStampThud();
    navigator.vibrate?.(18);

    // Draw accurate watercolor margin sketch
    this.sketchCanvas.showSketch(sense.sketchId, false);
    this.sketchCaption.textContent = sense.sketchCaption;

    // Ink stamp thud animation + sparkle burst
    gsap.fromTo(
      this.verifiedStamp,
      { opacity: 0, scale: 2.3, rotation: -16 },
      {
        opacity: 1,
        scale: 1,
        rotation: -7,
        duration: 0.28,
        ease: 'back.out(1.7)',
      }
    );
    gsap.fromTo(
      this.notebookPage,
      { scale: 0.992 },
      { scale: 1, duration: 0.22, ease: 'elastic.out(1, 0.5)' }
    );
    this.deskCanvas.burstVerified(0.38, 0.58);

    // Update feedback strip & Next button
    this.feedbackStrip.className = 'feedback-strip success';
    this.feedbackText.textContent = `Decoded! ${entry.archivistFact}`;
    const isLast = this.entryIndex >= this.expeditionEntries.length - 1;
    this.btnNext.textContent = isLast ? 'Finish Log ✓' : 'Next Entry →';
    this.btnNext.classList.add('visible');

    this.renderSenses(entry);
    this.updateHud();
  }

  private handleWrongSense(
    entry: LexiconEntry,
    pos: PartOfSpeech,
    sense: DefinitionSense,
    key: string
  ): void {
    this.wrongSenseKeys.add(key);
    this.streak = 0;
    this.lives = Math.max(0, this.lives - 1);

    playScribbleWrong();
    navigator.vibrate?.(25);

    // Draw comical wrong watercolor margin sketch with red-ink X scribble
    this.sketchCanvas.showSketch(sense.sketchId, true);
    this.sketchCaption.textContent = `Oops: ${sense.sketchCaption}`;

    // Mild setback shake on index card
    gsap.fromTo(
      this.indexCard,
      { x: -7 },
      { x: 0, duration: 0.32, ease: 'elastic.out(1.2, 0.35)' }
    );

    const posHint =
      pos !== entry.correctPos
        ? ` Try switching to another Part-of-Speech tab!`
        : '';
    this.feedbackStrip.className = 'feedback-strip error';
    this.feedbackText.textContent = `${sense.wrongNote ?? 'That sense does not fit the sentence.'}${posHint}`;

    this.renderSenses(entry);
    this.updateHud();

    if (this.lives <= 0) {
      // Brief pause so the player sees the crossed-out sketch before Out of Page Turns
      gsap.delayedCall(0.85, () => {
        if (this.screen === 'playing' && this.lives <= 0) {
          this.finishExpedition(false);
        }
      });
    }
  }

  public nextEntry(): void {
    if (this.screen !== 'playing' || !this.entrySolved) return;

    if (this.entryIndex + 1 >= this.expeditionEntries.length) {
      this.finishExpedition(true);
    } else {
      playPageTurn();
      this.loadEntry(this.entryIndex + 1, true);
    }
  }

  private finishExpedition(won: boolean): void {
    this.screen = won ? 'victory' : 'gameover';
    if (won) {
      // Bonus for remaining page turns
      this.score += this.lives * 25;
      this.records.expeditionsCompleted += 1;
      playFanfare();
      this.deskCanvas.burstVerified(0.5, 0.45);
    }

    if (this.score > this.records.bestScore) {
      this.records.bestScore = this.score;
    }
    void saveState('lexicon_records', this.records);

    const accuracy =
      this.attempts > 0 ? Math.round((this.correctCount / this.attempts) * 100) : 0;

    this.resultBadge.textContent = won ? 'Expedition Complete' : 'Out of Page Turns';
    this.resultTitle.textContent = won ? 'Field Log Verified!' : 'Inkwell Ran Dry!';
    this.resultDesc.textContent = won
      ? `You decoded all ${this.expeditionEntries.length} explorer entries and illustrated the margin archive with ${accuracy}% accuracy.`
      : `You decoded ${this.correctCount} of ${this.expeditionEntries.length} entries before running out of page turns. Ready to try again?`;
    this.resScore.textContent = String(this.score);
    this.resAccuracy.textContent = `${accuracy}%`;
    this.resBest.textContent = String(this.records.bestScore);
    this.btnReplay.textContent = won ? 'New Expedition' : 'Retry Expedition';

    this.updateHud();
    this.resultOverlay.classList.remove('hidden');
  }

  private updateHud(): void {
    const total = this.expeditionEntries.length || ENTRIES_PER_EXPEDITION;
    this.valEntry.textContent = `${Math.min(this.entryIndex + 1, total)} / ${total}`;
    this.valScore.textContent = String(this.score);
    this.valStreak.textContent = String(this.streak);

    this.pagePips.innerHTML = '';
    for (let i = 0; i < MAX_PAGE_TURNS; i++) {
      const pip = document.createElement('span');
      pip.className = `page-pip${i >= this.lives ? ' spent' : ''}`;
      this.pagePips.appendChild(pip);
    }
  }

  private stepSimulation(dt: number): void {
    this.deskCanvas.update(dt);
    this.sketchCanvas.update(dt);
    this.deskCanvas.render();
  }

  private loop(ts: number): void {
    const dt = Math.min(0.05, Math.max(0, (ts - this.lastTs) / 1000));
    this.lastTs = ts;
    if (!this.paused) {
      this.stepSimulation(dt);
    }
    requestAnimationFrame((nextTs) => this.loop(nextTs));
  }

  private getSnapshot(): GameStateSnapshot {
    const entry = this.currentEntry();
    return {
      screen: this.screen,
      score: this.score,
      lives: this.lives,
      maxLives: MAX_PAGE_TURNS,
      entryIndex: this.entryIndex,
      totalEntries: this.expeditionEntries.length || ENTRIES_PER_EXPEDITION,
      currentWord: entry?.headword ?? '',
      activePos: this.activePos,
      entrySolved: this.entrySolved,
      attempts: this.attempts,
      correctCount: this.correctCount,
      streak: this.streak,
      bestScore: this.records.bestScore,
      muted: isMuted(),
      player: {
        x: this.entryIndex,
        y: this.lives,
        rank: this.score >= 800 ? 'Master Archivist' : 'Field Archivist',
      },
    };
  }

  private registerDebugHandle(): void {
    const self = this;
    window.game = {
      get state(): GameStateSnapshot {
        return self.getSnapshot();
      },
      sim(seconds: number): void {
        const steps = Math.max(1, Math.ceil(seconds / 0.016));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          self.stepSimulation(dt);
        }
      },
      pause(): void {
        self.paused = true;
      },
      resume(): void {
        self.paused = false;
      },
      selectPos(pos: PartOfSpeech): void {
        self.selectPos(pos);
      },
      selectSense(senseIndex: number): void {
        self.selectSense(senseIndex);
      },
      nextEntry(): void {
        self.nextEntry();
      },
      startExpedition(): void {
        self.startExpedition();
      },
    };
  }
}

new FieldLogLexiconGame();
