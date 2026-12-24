import { ALL_CLUES, CASES } from '../data/cases';
import { CaseFile, ClueItem, ClueOption, GameScreen, OfficeUpgradeId, PlayPhase, SaveData } from '../types';
import { GameAudio } from '../audio';
import { OverlayFX } from '../fx/OverlayFX';

interface WordToken {
  index: number;
  raw: string;
  clean: string;
  isTarget: boolean;
  isClue: boolean;
}

export interface DeskUICallbacks {
  onUpgradesChanged: (upgrades: OfficeUpgradeId[]) => void;
  onSaveRequested: (data: SaveData) => void;
}

const MAX_ENERGY = 100;
const WRONG_PENALTY = 25;
const SOLVE_RECHARGE = 15;

export class DeskUI {
  private audio: GameAudio;
  private fx: OverlayFX;
  private callbacks: DeskUICallbacks;

  private save: SaveData;
  private screen: GameScreen = 'title';
  private phase: PlayPhase = 'highlight';
  private caseIndex = 0;
  private clueOrder: number[] = [0, 1, 2];
  private cluePos = 0;
  private energy = MAX_ENERGY;

  private tokens: WordToken[] = [];
  private targetTokenIdx = -1;
  private clueStartIdx = -1;
  private clueEndIdx = -1;
  private currentOptions: ClueOption[] = [];

  // Selection state (supports both drag-to-highlight and two-tap selection)
  private isDragging = false;
  private dragStartIdx: number | null = null;
  private dragEndIdx: number | null = null;
  private tapAnchorIdx: number | null = null;

  // DOM refs
  private elCaseKicker = document.getElementById('hud-case-kicker')!;
  private elCaseName = document.getElementById('hud-case-name')!;
  private elEnergyFill = document.getElementById('energy-fill')!;
  private elEnergyVal = document.getElementById('energy-val')!;
  private elScore = document.getElementById('hud-score')!;
  private elBtnScrapbook = document.getElementById('btn-scrapbook')!;
  private elBtnCases = document.getElementById('btn-cases')!;
  private elBtnMute = document.getElementById('btn-mute')!;

  private elManuscriptCard = document.getElementById('manuscript-card')!;
  private elManuscriptTag = document.getElementById('manuscript-tag')!;
  private elStepBanner = document.getElementById('step-banner')!;
  private elParagraphBox = document.getElementById('paragraph-box')!;
  private elHintMsg = document.getElementById('hint-msg')!;
  private elBtnCheckClue = document.getElementById('btn-check-clue') as HTMLButtonElement;

  private elDialPanel = document.getElementById('dial-panel')!;
  private elDialSub = document.getElementById('dial-sub')!;
  private elClueTypePill = document.getElementById('clue-type-pill')!;
  private elDialOptions = document.getElementById('dial-options')!;
  private elBrassNeedle = document.getElementById('brass-needle')!;

  private elOverlayTitle = document.getElementById('overlay-title')!;
  private elBtnStart = document.getElementById('btn-start')!;

  private elOverlayDef = document.getElementById('overlay-def')!;
  private elDefIcon = document.getElementById('def-icon')!;
  private elDefTypeBadge = document.getElementById('def-type-badge')!;
  private elDefWord = document.getElementById('def-word')!;
  private elDefPos = document.getElementById('def-pos')!;
  private elDefMeaning = document.getElementById('def-meaning')!;
  private elDefClueBox = document.getElementById('def-clue-box')!;
  private elBtnDefNext = document.getElementById('btn-def-next')!;

  private elOverlayCaseDone = document.getElementById('overlay-case-complete')!;
  private elUpgradeImg = document.getElementById('upgrade-img') as HTMLImageElement;
  private elCaseDoneTitle = document.getElementById('case-done-title')!;
  private elUpgradeName = document.getElementById('upgrade-name')!;
  private elUpgradeDesc = document.getElementById('upgrade-desc')!;
  private elBtnNextCase = document.getElementById('btn-next-case')!;
  private elBtnOpenJournalFromWin = document.getElementById('btn-open-journal-from-win')!;

  private elOverlaySmudge = document.getElementById('overlay-smudge')!;
  private elBtnRetryCase = document.getElementById('btn-retry-case')!;

  private elOverlayScrapbook = document.getElementById('overlay-scrapbook')!;
  private elUpgradesStrip = document.getElementById('upgrades-strip')!;
  private elScrapbookCountLabel = document.getElementById('scrapbook-count-label')!;
  private elScrapbookGrid = document.getElementById('scrapbook-grid')!;
  private elBtnCloseScrapbook = document.getElementById('btn-close-scrapbook')!;

  private elOverlayCases = document.getElementById('overlay-cases')!;
  private elCaseList = document.getElementById('case-list')!;
  private elBtnCloseCases = document.getElementById('btn-close-cases')!;

  constructor(initialSave: SaveData, audio: GameAudio, fx: OverlayFX, callbacks: DeskUICallbacks) {
    this.save = initialSave;
    this.audio = audio;
    this.fx = fx;
    this.callbacks = callbacks;
    this.caseIndex = Math.max(0, Math.min(CASES.length - 1, initialSave.currentCaseIndex));

    this.bindEvents();
    this.loadCase(this.caseIndex, false);
    this.updateMuteButton();
    this.callbacks.onUpgradesChanged(this.save.unlockedUpgrades);
    this.fx.setGilded(this.save.unlockedUpgrades.includes('gilded_lens'));
  }

  getSnapshot() {
    return {
      screen: this.screen,
      phase: this.phase,
      score: this.save.score,
      highScore: this.save.highScore,
      lives: Math.ceil(this.energy / WRONG_PENALTY),
      energy: this.energy,
      caseIndex: this.caseIndex,
      clueIndex: this.cluePos,
      unlockedWordCount: this.save.unlockedWords.length,
      completedCaseCount: this.save.completedCases.length,
      player: this.fx.getPointer(),
    };
  }

  getSaveData(): SaveData {
    return {
      ...this.save,
      currentCaseIndex: this.caseIndex,
    };
  }

  startGame(): void {
    this.audio.unlockAndStartBgm();
    this.audio.playSfx('page_turn');
    this.screen = 'playing';
    document.getElementById('ui-root')?.classList.remove('hidden-on-title');
    this.elOverlayTitle.classList.add('hidden');
  }

  private bindEvents(): void {
    this.elBtnStart.addEventListener('click', () => this.startGame());
    this.elOverlayTitle.addEventListener('click', (e) => {
      if (e.target === this.elOverlayTitle) this.startGame();
    });

    this.elBtnMute.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.toggleMute();
      this.updateMuteButton();
    });

    this.elBtnScrapbook.addEventListener('click', () => {
      this.audio.playSfx('page_turn');
      this.openScrapbook();
    });
    this.elBtnCloseScrapbook.addEventListener('click', () => {
      this.elOverlayScrapbook.classList.add('hidden');
    });

    this.elBtnCases.addEventListener('click', () => {
      this.audio.playSfx('page_turn');
      this.openCaseSelector();
    });
    this.elBtnCloseCases.addEventListener('click', () => {
      this.elOverlayCases.classList.add('hidden');
    });

    this.elBtnCheckClue.addEventListener('click', () => {
      this.submitCurrentSelection();
    });

    this.elBtnDefNext.addEventListener('click', () => {
      this.audio.playSfx('page_turn');
      this.elOverlayDef.classList.add('hidden');
      this.advanceAfterCard();
    });

    this.elBtnNextCase.addEventListener('click', () => {
      this.audio.playSfx('page_turn');
      this.elOverlayCaseDone.classList.add('hidden');
      const nextIdx = (this.caseIndex + 1) % CASES.length;
      this.loadCase(nextIdx, false);
    });

    this.elBtnOpenJournalFromWin.addEventListener('click', () => {
      this.elOverlayCaseDone.classList.add('hidden');
      this.openScrapbook();
    });

    this.elBtnRetryCase.addEventListener('click', () => {
      this.audio.playSfx('page_turn');
      this.elOverlaySmudge.classList.add('hidden');
      this.fx.clearBlots();
      this.screen = 'playing';
      // Restart case with randomized/new clue order!
      this.loadCase(this.caseIndex, true);
    });

    // Pointer tracking on manuscript for Amber Highlighter Lens & drag-to-highlight
    this.elParagraphBox.addEventListener('pointerdown', (e) => {
      if (this.screen !== 'playing' || this.phase !== 'highlight') return;
      this.audio.unlockAndStartBgm();
      const idx = this.tokenIndexFromPoint(e.clientX, e.clientY);
      this.fx.setPointer(e.clientX, e.clientY, true);
      if (idx === null || idx === this.targetTokenIdx) return;

      this.isDragging = true;
      this.dragStartIdx = idx;
      this.dragEndIdx = idx;
      this.elParagraphBox.setPointerCapture?.(e.pointerId);
      this.renderSelectionVisual();
    });

    this.elParagraphBox.addEventListener('pointermove', (e) => {
      if (this.screen !== 'playing') return;
      this.fx.setPointer(e.clientX, e.clientY, this.phase === 'highlight');
      if (!this.isDragging || this.phase !== 'highlight') return;
      const idx = this.tokenIndexFromPoint(e.clientX, e.clientY);
      if (idx !== null) {
        this.dragEndIdx = idx;
        this.renderSelectionVisual();
      }
    });

    const finishDrag = (e: PointerEvent) => {
      if (!this.isDragging) return;
      this.isDragging = false;
      this.elParagraphBox.releasePointerCapture?.(e.pointerId);

      if (this.dragStartIdx === null || this.dragEndIdx === null) return;
      const minI = Math.min(this.dragStartIdx, this.dragEndIdx);
      const maxI = Math.max(this.dragStartIdx, this.dragEndIdx);

      if (maxI > minI) {
        // Player dragged across 2+ words -> evaluate immediately!
        this.tapAnchorIdx = null;
        this.evaluateHighlightRange(minI, maxI, e.clientX, e.clientY);
      } else {
        // Single tap: support tap-start then tap-end for mobile accessibility
        if (this.tapAnchorIdx === null) {
          this.tapAnchorIdx = minI;
          this.renderSelectionVisual();
          this.setHint('Now tap the last word of the clue phrase (or drag across it).', 'normal');
        } else if (this.tapAnchorIdx === minI) {
          this.tapAnchorIdx = null;
          this.dragStartIdx = null;
          this.dragEndIdx = null;
          this.renderSelectionVisual();
        } else {
          const a = Math.min(this.tapAnchorIdx, minI);
          const b = Math.max(this.tapAnchorIdx, minI);
          this.dragStartIdx = a;
          this.dragEndIdx = b;
          this.tapAnchorIdx = null;
          this.renderSelectionVisual();
          this.evaluateHighlightRange(a, b, e.clientX, e.clientY);
        }
      }
    };

    this.elParagraphBox.addEventListener('pointerup', finishDrag);
    this.elParagraphBox.addEventListener('pointercancel', finishDrag);
    this.elParagraphBox.addEventListener('pointerleave', () => {
      if (!this.isDragging) {
        this.fx.setPointer(-200, -200, false);
      }
    });

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      if (this.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.startGame();
        return;
      }
      if (e.key.toLowerCase() === 'm') {
        this.audio.toggleMute();
        this.updateMuteButton();
        return;
      }
      if (this.phase === 'card' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.elBtnDefNext.click();
        return;
      }
      if (this.phase === 'dial') {
        const n = Number(e.key);
        if (n >= 1 && n <= 4) {
          const btns = this.elDialOptions.querySelectorAll<HTMLButtonElement>('.dial-opt');
          const btn = btns[n - 1];
          if (btn && !btn.disabled) btn.click();
        }
      }
    });
  }

  private getCurrentCase(): CaseFile {
    return CASES[this.caseIndex];
  }

  private getCurrentClue(): ClueItem {
    const c = this.getCurrentCase();
    return c.clues[this.clueOrder[this.cluePos]];
  }

  private loadCase(index: number, shuffleClues: boolean): void {
    this.caseIndex = Math.max(0, Math.min(CASES.length - 1, index));
    this.save.currentCaseIndex = this.caseIndex;
    const c = this.getCurrentCase();
    this.clueOrder = c.clues.map((_, i) => i);
    if (shuffleClues && this.clueOrder.length > 1) {
      // Rotate/shuffle so clue positions feel fresh on retry
      for (let i = this.clueOrder.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [this.clueOrder[i], this.clueOrder[j]] = [this.clueOrder[j], this.clueOrder[i]];
      }
    }
    this.cluePos = 0;
    this.energy = MAX_ENERGY;
    this.loadCurrentClue();
    this.callbacks.onSaveRequested(this.getSaveData());
  }

  private loadCurrentClue(): void {
    const c = this.getCurrentCase();
    const clue = this.getCurrentClue();

    this.phase = 'highlight';
    this.isDragging = false;
    this.dragStartIdx = null;
    this.dragEndIdx = null;
    this.tapAnchorIdx = null;
    this.fx.clearClueThread();
    this.elManuscriptCard.classList.remove('clue-found');
    this.elDialPanel.classList.remove('active');

    // Tokenize paragraph & locate target word + exact clue phrase
    const rawWords = clue.paragraph.split(/\s+/);
    const clueWords = clue.cluePhrase.split(/\s+/).map((w) => this.normalizeWord(w));
    const targetNorm = this.normalizeWord(clue.targetWord);

    this.tokens = rawWords.map((raw, index) => ({
      index,
      raw,
      clean: this.normalizeWord(raw),
      isTarget: false,
      isClue: false,
    }));

    this.targetTokenIdx = this.tokens.findIndex((t) => t.clean === targetNorm);
    if (this.targetTokenIdx >= 0) {
      this.tokens[this.targetTokenIdx].isTarget = true;
    }

    // Find contiguous clue phrase sequence
    this.clueStartIdx = -1;
    this.clueEndIdx = -1;
    for (let i = 0; i <= this.tokens.length - clueWords.length; i++) {
      let match = true;
      for (let j = 0; j < clueWords.length; j++) {
        if (this.tokens[i + j].clean !== clueWords[j]) {
          match = false;
          break;
        }
      }
      if (match) {
        this.clueStartIdx = i;
        this.clueEndIdx = i + clueWords.length - 1;
        for (let j = i; j <= this.clueEndIdx; j++) {
          this.tokens[j].isClue = true;
        }
        break;
      }
    }

    // Shuffle dial options deterministically per clue load
    this.currentOptions = [...clue.options];
    for (let i = this.currentOptions.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [this.currentOptions[i], this.currentOptions[j]] = [this.currentOptions[j], this.currentOptions[i]];
    }

    // Render HUD & Manuscript
    this.updateHUD();
    this.elManuscriptTag.textContent = `${c.exhibitLabel} · Word ${this.cluePos + 1} of ${c.clues.length}`;
    this.elStepBanner.textContent = 'Step 1: Highlight the context-clue phrase';
    this.elStepBanner.className = 'step-banner';
    this.setHint(
      'Sweep your amber lens across (or tap start & end of) the signal phrase that reveals the faded word.',
      'normal',
    );
    this.elBtnCheckClue.disabled = true;

    this.renderParagraph();
    this.renderDial(false);
    this.setNeedleAngle(-55);
  }

  private normalizeWord(s: string): string {
    return s.toLowerCase().replace(/^[^a-z0-9]+|[^a-z0-9]+$/g, '');
  }

  private renderParagraph(): void {
    this.elParagraphBox.innerHTML = '';
    this.tokens.forEach((tok, i) => {
      const span = document.createElement('span');
      span.className = 'word-tok';
      span.dataset.idx = String(i);
      span.textContent = tok.raw;
      if (tok.isTarget) {
        span.classList.add('faded-target');
        span.title = 'Faded mystery word';
      }
      this.elParagraphBox.appendChild(span);
      if (i < this.tokens.length - 1) {
        this.elParagraphBox.appendChild(document.createTextNode(' '));
      }
    });
  }

  private tokenIndexFromPoint(x: number, y: number): number | null {
    const el = document.elementFromPoint(x, y) as HTMLElement | null;
    if (!el || !el.classList.contains('word-tok')) return null;
    const idx = Number(el.dataset.idx);
    return Number.isFinite(idx) ? idx : null;
  }

  private renderSelectionVisual(): void {
    const spans = this.elParagraphBox.querySelectorAll<HTMLElement>('.word-tok');
    const hasRange = this.dragStartIdx !== null && this.dragEndIdx !== null;
    const minI = hasRange ? Math.min(this.dragStartIdx!, this.dragEndIdx!) : -1;
    const maxI = hasRange ? Math.max(this.dragStartIdx!, this.dragEndIdx!) : -1;

    spans.forEach((s, idx) => {
      s.classList.remove('selected', 'anchor-start');
      if (idx === this.targetTokenIdx) return;
      if (this.tapAnchorIdx === idx) {
        s.classList.add('anchor-start');
      } else if (hasRange && idx >= minI && idx <= maxI) {
        s.classList.add('selected');
      }
    });

    this.elBtnCheckClue.disabled = !(hasRange && maxI >= minI && this.phase === 'highlight');
  }

  private submitCurrentSelection(): void {
    if (this.phase !== 'highlight') return;
    if (this.dragStartIdx === null || this.dragEndIdx === null) return;
    const minI = Math.min(this.dragStartIdx, this.dragEndIdx);
    const maxI = Math.max(this.dragStartIdx, this.dragEndIdx);
    const rect = this.elParagraphBox.getBoundingClientRect();
    this.evaluateHighlightRange(minI, maxI, rect.left + rect.width / 2, rect.top + rect.height / 2);
  }

  private evaluateHighlightRange(minI: number, maxI: number, px: number, py: number): void {
    if (this.phase !== 'highlight') return;

    // Exclude target word if user swept slightly onto it
    const selIndices: number[] = [];
    for (let i = minI; i <= maxI; i++) {
      if (i !== this.targetTokenIdx) selIndices.push(i);
    }

    const clueLen = this.clueEndIdx - this.clueStartIdx + 1;
    let overlap = 0;
    let extra = 0;
    for (const idx of selIndices) {
      if (idx >= this.clueStartIdx && idx <= this.clueEndIdx) overlap++;
      else extra++;
    }

    // Forgiving yet accurate context-clue phrase matching:
    // Must capture at least 65% of the clue phrase (and at least 2 words) without grabbing > 3 unrelated words.
    const ratio = clueLen > 0 ? overlap / clueLen : 0;
    const isMatch = ratio >= 0.65 && overlap >= Math.min(2, clueLen) && extra <= 3;

    if (isMatch) {
      this.onCorrectHighlight();
    } else {
      this.onWrongHighlight(selIndices, px, py);
    }
  }

  private onCorrectHighlight(): void {
    this.phase = 'dial';
    this.fx.setPointer(-200, -200, false);
    this.audio.playSfx('ink_scratch');
    navigator.vibrate?.(18);

    const clue = this.getCurrentClue();
    this.elManuscriptCard.classList.add('clue-found');
    this.elBtnCheckClue.disabled = true;

    // Highlight exact context-clue phrase in golden parchment glow
    const spans = this.elParagraphBox.querySelectorAll<HTMLElement>('.word-tok');
    spans.forEach((s, idx) => {
      s.classList.remove('selected', 'anchor-start', 'clue-wrong');
      if (idx >= this.clueStartIdx && idx <= this.clueEndIdx) {
        s.classList.add('clue-correct');
      }
    });

    // Draw glowing golden clue-link thread from the clue phrase midpoint to the faded target word
    const targetSpan = spans[this.targetTokenIdx];
    const clueMidSpan = spans[Math.floor((this.clueStartIdx + this.clueEndIdx) / 2)];
    if (targetSpan && clueMidSpan) {
      const r1 = clueMidSpan.getBoundingClientRect();
      const r2 = targetSpan.getBoundingClientRect();
      this.fx.setClueThread(
        r1.left + r1.width / 2,
        r1.top + r1.height / 2,
        r2.left + r2.width / 2,
        r2.top + r2.height / 2,
      );
    }

    this.elStepBanner.textContent = 'Step 2: Pick the matching meaning on the dial';
    this.elStepBanner.className = 'step-banner phase-dial';
    this.setHint(
      `Clue spotted! (${clue.clueType} clue) — Now select the matching meaning on the Meaning Dial.`,
      'success',
    );

    // Narrow the Meaning Dial!
    this.elDialPanel.classList.add('active');
    this.renderDial(true);
    this.setNeedleAngle(0);
  }

  private onWrongHighlight(selIndices: number[], px: number, py: number): void {
    this.audio.playSfx('smudge');
    navigator.vibrate?.(35);
    this.fx.spawnInkSmudge(px, py, false);

    const spans = this.elParagraphBox.querySelectorAll<HTMLElement>('.word-tok');
    selIndices.forEach((idx) => spans[idx]?.classList.add('clue-wrong'));
    this.elManuscriptCard.classList.remove('shake');
    void this.elManuscriptCard.offsetWidth;
    this.elManuscriptCard.classList.add('shake');

    setTimeout(() => {
      spans.forEach((s) => s.classList.remove('selected', 'clue-wrong', 'anchor-start'));
    }, 420);

    this.dragStartIdx = null;
    this.dragEndIdx = null;
    this.tapAnchorIdx = null;
    this.elBtnCheckClue.disabled = true;

    this.drainEnergy('Not the clue phrase! Look for signal words like "meaning", "such as", "unlike", or "or".');
  }

  private renderDial(unlocked: boolean): void {
    const clue = this.getCurrentClue();
    this.elDialOptions.innerHTML = '';

    if (unlocked) {
      this.elClueTypePill.textContent = `${clue.clueType.toUpperCase()} CLUE`;
      this.elClueTypePill.classList.remove('locked');
      this.elDialSub.textContent = '1 distractor eliminated! Choose the true meaning:';
    } else {
      this.elClueTypePill.textContent = 'LOCKED';
      this.elClueTypePill.classList.add('locked');
      this.elDialSub.textContent = 'Highlight the clue phrase first to narrow the dial';
    }

    const letters = ['A', 'B', 'C', 'D'];
    const angles = [-40, -12, 16, 44];

    this.currentOptions.forEach((opt, i) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'dial-opt';
      if (!unlocked) {
        btn.classList.add('locked-dim');
        btn.disabled = true;
      } else if (opt.eliminatedOnNarrow) {
        btn.classList.add('eliminated');
        btn.disabled = true;
      }

      btn.innerHTML = `<span class="dial-opt-letter">${letters[i]}</span><span>${opt.text}</span>`;

      btn.addEventListener('click', () => {
        if (this.phase !== 'dial' || btn.disabled) return;
        this.audio.playSfx('brass_click');
        this.setNeedleAngle(angles[i]);

        if (opt.correct) {
          btn.classList.add('correct-pick');
          this.onCorrectDialPick(btn);
        } else {
          btn.classList.add('wrong-pick');
          btn.disabled = true;
          this.audio.playSfx('smudge', 1.08);
          const r = btn.getBoundingClientRect();
          this.fx.spawnInkSmudge(r.left + r.width / 2, r.top + r.height / 2, false);
          this.drainEnergy('That meaning does not match the highlighted clue phrase. Try another option!');
        }
      });

      this.elDialOptions.appendChild(btn);
    });
  }

  private onCorrectDialPick(btn: HTMLButtonElement): void {
    this.phase = 'card';
    const clue = this.getCurrentClue();

    // Restore the faded-ink target word on the manuscript
    const spans = this.elParagraphBox.querySelectorAll<HTMLElement>('.word-tok');
    spans[this.targetTokenIdx]?.classList.add('restored');

    // Score & energy recharge
    const points = 100 + Math.round(this.energy * 0.5);
    this.save.score += points;
    if (this.save.score > this.save.highScore) {
      this.save.highScore = this.save.score;
    }
    this.energy = Math.min(MAX_ENERGY, this.energy + SOLVE_RECHARGE);

    if (!this.save.unlockedWords.includes(clue.id)) {
      this.save.unlockedWords.push(clue.id);
    }

    this.updateHUD();
    this.callbacks.onSaveRequested(this.getSaveData());

    const r = btn.getBoundingClientRect();
    this.fx.spawnGoldenBurst(r.left + r.width / 2, r.top + r.height / 2, 26);
    this.audio.playSfx('chime');
    navigator.vibrate?.(25);

    // Reveal Illustrated Definition Card modal
    this.showDefinitionCard(clue);
  }

  private showDefinitionCard(clue: ClueItem): void {
    const col = clue.iconIndex % 4;
    const row = Math.floor(clue.iconIndex / 4);
    this.elDefIcon.style.backgroundPosition = `${(col / 3) * 100}% ${(row / 3) * 100}%`;
    this.elDefTypeBadge.textContent = `${clue.clueType.toUpperCase()} CLUE`;
    this.elDefWord.textContent = clue.word;
    this.elDefPos.textContent = clue.partOfSpeech;
    const correctOpt = clue.options.find((o) => o.correct);
    this.elDefMeaning.textContent = correctOpt ? correctOpt.text : '';
    this.elDefClueBox.innerHTML = `<strong>Clue Phrase:</strong> "${clue.cluePhrase}"<br>${clue.explanation}`;
    this.elOverlayDef.classList.remove('hidden');
  }

  private advanceAfterCard(): void {
    const c = this.getCurrentCase();
    this.fx.clearClueThread();

    if (this.cluePos + 1 < c.clues.length) {
      this.cluePos++;
      this.loadCurrentClue();
      return;
    }

    // Case Complete! Unlock Office Upgrade!
    this.phase = 'case_complete';
    if (!this.save.completedCases.includes(c.id)) {
      this.save.completedCases.push(c.id);
    }
    if (!this.save.unlockedUpgrades.includes(c.upgrade.id)) {
      this.save.unlockedUpgrades.push(c.upgrade.id);
    }
    this.save.score += 250;
    if (this.save.score > this.save.highScore) {
      this.save.highScore = this.save.score;
    }

    this.callbacks.onUpgradesChanged(this.save.unlockedUpgrades);
    this.fx.setGilded(this.save.unlockedUpgrades.includes('gilded_lens'));
    this.callbacks.onSaveRequested(this.getSaveData());
    this.updateHUD();

    this.audio.playSfx('case_solved');
    this.fx.spawnGoldenBurst(window.innerWidth / 2, window.innerHeight / 2, 36);

    this.elUpgradeImg.src = c.upgrade.spritePath;
    this.elCaseDoneTitle.textContent = `Case ${c.caseNumber} Solved!`;
    this.elUpgradeName.textContent = `Office Upgrade: ${c.upgrade.name}`;
    this.elUpgradeDesc.textContent = c.upgrade.description;
    this.elBtnNextCase.textContent =
      this.caseIndex + 1 < CASES.length ? `Start Case ${this.caseIndex + 2}` : 'Replay from Case 1';
    this.elOverlayCaseDone.classList.remove('hidden');
  }

  private drainEnergy(errorMsg: string): void {
    this.energy = Math.max(0, this.energy - WRONG_PENALTY);
    this.updateHUD();
    this.setHint(errorMsg, 'error');

    if (this.energy <= 0) {
      this.phase = 'smudged';
      this.screen = 'gameover';
      this.fx.clearClueThread();
      this.fx.setPointer(-200, -200, false);
      this.fx.spawnInkSmudge(window.innerWidth / 2, window.innerHeight / 2, true);
      this.elOverlaySmudge.classList.remove('hidden');
    }
  }

  private openScrapbook(): void {
    this.elUpgradesStrip.innerHTML = '';
    CASES.forEach((c) => {
      const unlocked = this.save.unlockedUpgrades.includes(c.upgrade.id);
      const chip = document.createElement('span');
      chip.className = `upgrade-chip${unlocked ? '' : ' locked'}`;
      chip.textContent = unlocked ? `✓ ${c.upgrade.name}` : `🔒 Case ${c.caseNumber}: ${c.upgrade.name}`;
      this.elUpgradesStrip.appendChild(chip);
    });

    this.elScrapbookCountLabel.textContent = `Unlocked Definition Cards (${this.save.unlockedWords.length} / ${ALL_CLUES.length})`;
    this.elScrapbookGrid.innerHTML = '';

    ALL_CLUES.forEach((clue) => {
      const unlocked = this.save.unlockedWords.includes(clue.id);
      const card = document.createElement('div');
      card.className = `scrap-card${unlocked ? '' : ' locked'}`;

      if (unlocked) {
        const col = clue.iconIndex % 4;
        const row = Math.floor(clue.iconIndex / 4);
        const correctOpt = clue.options.find((o) => o.correct);
        card.innerHTML = `
          <div class="scrap-thumb">
            <div class="sprite-icon" style="background-position:${(col / 3) * 100}% ${(row / 3) * 100}%"></div>
          </div>
          <div class="scrap-word">${clue.word}</div>
          <span class="clue-type-pill" style="font-size:10px;padding:2px 7px;color:#5e3c0e;background:rgba(245,166,35,0.22);">${clue.clueType}</span>
          <div class="scrap-def">${correctOpt?.text ?? ''}</div>
        `;
      } else {
        card.innerHTML = `
          <div class="scrap-thumb">?</div>
          <div class="scrap-word">Faded Entry</div>
          <div class="scrap-def">Solve more manuscript clues to restore this card.</div>
        `;
      }
      this.elScrapbookGrid.appendChild(card);
    });

    this.elOverlayScrapbook.classList.remove('hidden');
  }

  private openCaseSelector(): void {
    this.elCaseList.innerHTML = '';
    CASES.forEach((c, idx) => {
      const done = this.save.completedCases.includes(c.id);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = `case-item-btn${idx === this.caseIndex ? ' active' : ''}`;
      btn.innerHTML = `
        <span style="font-size:11px;text-transform:uppercase;letter-spacing:0.08em;color:#8a5d1c;font-weight:700;">
          Case ${c.caseNumber} ${done ? '· ✓ Solved' : ''}
        </span>
        <span style="font-family:'Spectral',serif;font-weight:700;font-size:18px;color:#26160a;">${c.title}</span>
        <span style="font-size:12.5px;color:#5b432b;">Reward: ${c.upgrade.name}</span>
      `;
      btn.addEventListener('click', () => {
        this.audio.playSfx('page_turn');
        this.elOverlayCases.classList.add('hidden');
        this.elOverlaySmudge.classList.add('hidden');
        this.screen = 'playing';
        this.loadCase(idx, false);
      });
      this.elCaseList.appendChild(btn);
    });
    this.elOverlayCases.classList.remove('hidden');
  }

  private setNeedleAngle(deg: number): void {
    this.elBrassNeedle.style.transform = `translate(-50%, -85%) rotate(${deg}deg)`;
  }

  private setHint(msg: string, tone: 'normal' | 'error' | 'success'): void {
    this.elHintMsg.textContent = msg;
    this.elHintMsg.className = `hint-msg${tone === 'normal' ? '' : ` ${tone}`}`;
  }

  private updateHUD(): void {
    const c = this.getCurrentCase();
    this.elCaseKicker.textContent = `Case ${c.caseNumber} of ${CASES.length} · Clue ${this.cluePos + 1}/${c.clues.length}`;
    this.elCaseName.textContent = c.title;
    this.elEnergyFill.style.width = `${this.energy}%`;
    this.elEnergyFill.classList.toggle('low', this.energy <= 25);
    this.elEnergyVal.textContent = `${this.energy}%`;
    this.elScore.textContent = `Score: ${this.save.score}`;
    this.elBtnScrapbook.textContent = `Journal (${this.save.unlockedWords.length}/${ALL_CLUES.length})`;
  }

  private updateMuteButton(): void {
    this.elBtnMute.textContent = this.audio.isMuted() ? '🔇' : '🔊';
  }

  // Deterministic debug hooks for automated playtests
  debugHighlightCorrect(): void {
    if (this.screen === 'title') this.startGame();
    if (this.phase === 'highlight') {
      this.onCorrectHighlight();
    }
  }

  debugPickCorrectDial(): void {
    if (this.phase !== 'dial') return;
    const idx = this.currentOptions.findIndex((o) => o.correct);
    const btns = this.elDialOptions.querySelectorAll<HTMLButtonElement>('.dial-opt');
    if (idx >= 0 && btns[idx]) {
      btns[idx].click();
    }
  }

  debugTriggerWrong(): void {
    if (this.screen === 'title') this.startGame();
    if (this.phase === 'highlight') {
      this.onWrongHighlight([0], window.innerWidth * 0.4, window.innerHeight * 0.45);
    }
  }
}
