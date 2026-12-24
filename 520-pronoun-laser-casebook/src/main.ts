import { CASE_FILES } from './cases';
import { detectiveAudio } from './audio';
import { ActiveDragState, LaserBoardRenderer, PinAnchor } from './laserRenderer';
import { bindAutoSave, DEFAULT_SAVE, loadProgress, saveProgress } from './storage';
import {
  CaseFile,
  GameScreen,
  GameStateSnapshot,
  LockedLink,
  NEON_PALETTES,
  NeonColorKey,
  SaveProgress,
  SentenceCard,
  Token,
} from './types';

type PinLookup =
  | {
      kind: 'noun';
      token: Extract<Token, { kind: 'noun' }>;
      sentenceId: string;
    }
  | {
      kind: 'pronoun';
      token: Extract<Token, { kind: 'pronoun' }>;
      sentenceId: string;
    };

class PronounLaserGame {
  private renderer: LaserBoardRenderer;

  // DOM refs
  private hudBar = document.getElementById('hud-bar') as HTMLElement;
  private hudCaseCode = document.getElementById('hud-case-code') as HTMLElement;
  private hudCaseProgress = document.getElementById('hud-case-progress') as HTMLElement;
  private hudSkillPill = document.getElementById('hud-skill-pill') as HTMLElement;
  private hudScore = document.getElementById('hud-score') as HTMLElement;
  private hudStreak = document.getElementById('hud-streak') as HTMLElement;
  private hudTimerPill = document.getElementById('hud-timer-pill') as HTMLElement;
  private hudTimer = document.getElementById('hud-timer') as HTMLElement;
  private hudShufflePill = document.getElementById('hud-shuffle-pill') as HTMLElement;
  private hudShuffle = document.getElementById('hud-shuffle') as HTMLElement;
  private btnHint = document.getElementById('btn-hint') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

  private caseFolder = document.getElementById('case-folder') as HTMLElement;
  private folderCode = document.getElementById('folder-code') as HTMLElement;
  private folderTitle = document.getElementById('folder-title') as HTMLElement;
  private folderLinksBadge = document.getElementById('folder-links-badge') as HTMLElement;
  private folderBrief = document.getElementById('folder-brief') as HTMLElement;
  private inputTip = document.getElementById('input-tip') as HTMLElement;
  private sentencesList = document.getElementById('sentences-list') as HTMLElement;
  private feedbackBar = document.getElementById('feedback-bar') as HTMLElement;
  private caseStamp = document.getElementById('case-stamp') as HTMLElement;

  private titleOverlay = document.getElementById('title-overlay') as HTMLElement;
  private titleBestRow = document.getElementById('title-best-row') as HTMLElement;
  private titleBestScore = document.getElementById('title-best-score') as HTMLElement;
  private titleBestCases = document.getElementById('title-best-cases') as HTMLElement;
  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;

  private clarifyModal = document.getElementById('clarify-modal') as HTMLElement;
  private clarifyPrompt = document.getElementById('clarify-prompt') as HTMLElement;
  private clarifyOriginal = document.getElementById('clarify-original') as HTMLElement;
  private clarifyOptions = document.getElementById('clarify-options') as HTMLElement;
  private clarifyFeedback = document.getElementById('clarify-feedback') as HTMLElement;
  private btnClarifyCancel = document.getElementById('btn-clarify-cancel') as HTMLButtonElement;

  private caseClearOverlay = document.getElementById('case-clear-overlay') as HTMLElement;
  private clearTitle = document.getElementById('clear-title') as HTMLElement;
  private clearSkill = document.getElementById('clear-skill') as HTMLElement;
  private clearBonus = document.getElementById('clear-bonus') as HTMLElement;
  private clearScore = document.getElementById('clear-score') as HTMLElement;
  private clearStreak = document.getElementById('clear-streak') as HTMLElement;
  private btnNextCase = document.getElementById('btn-next-case') as HTMLButtonElement;

  private gameoverOverlay = document.getElementById('gameover-overlay') as HTMLElement;
  private gameoverTitle = document.getElementById('gameover-title') as HTMLElement;
  private gameoverScore = document.getElementById('gameover-score') as HTMLElement;
  private gameoverCases = document.getElementById('gameover-cases') as HTMLElement;
  private btnRetryCase = document.getElementById('btn-retry-case') as HTMLButtonElement;
  private btnRestartAll = document.getElementById('btn-restart-all') as HTMLButtonElement;

  private victoryOverlay = document.getElementById('victory-overlay') as HTMLElement;
  private victoryScore = document.getElementById('victory-score') as HTMLElement;
  private victoryStreak = document.getElementById('victory-streak') as HTMLElement;
  private victoryBest = document.getElementById('victory-best') as HTMLElement;
  private btnPlayAgain = document.getElementById('btn-play-again') as HTMLButtonElement;

  // Game state
  private screen: GameScreen = 'title';
  private paused = false;
  private score = 0;
  private streak = 0;
  private bestStreakRun = 0;
  private casesClearedRun = 0;
  private caseIndex = 0;
  private timeRemaining: number | null = null;
  private lastTickSecond = -1;
  private shuffleCountdown: number | null = null;
  private pendingClearTimer: number | null = null;

  private save: SaveProgress = { ...DEFAULT_SAVE };

  // Per-case dynamic state
  private orderedSentences: SentenceCard[] = [];
  private pinMap = new Map<string, PinLookup>();
  private pinElements = new Map<string, HTMLElement>();
  private lockedLinks: LockedLink[] = [];
  private repairedSentences = new Map<string, string>(); // sentenceId -> repaired text
  private activeAmbiguousPinId: string | null = null;

  // Interaction state
  private selectedPinId: string | null = null;
  private isDragging = false;
  private dragStartX = 0;
  private dragStartY = 0;
  private pointerX = 0;
  private pointerY = 0;
  private hoveredPinId: string | null = null;
  private hintPair: { fromId: string; toId: string } | null = null;
  private hintClearTimer = 0;

  // Loop
  private rafId = 0;
  private lastFrameTs = 0;

  constructor() {
    const bgCanvas = document.getElementById('bg-canvas') as HTMLCanvasElement;
    const fxCanvas = document.getElementById('fx-canvas') as HTMLCanvasElement;
    this.renderer = new LaserBoardRenderer(bgCanvas, fxCanvas);

    this.updateInputTip();
    this.bindEvents();
    this.registerWindowHandle();
    void this.hydrateSave();

    this.lastFrameTs = performance.now();
    this.rafId = requestAnimationFrame(this.loop);
  }

  private async hydrateSave(): Promise<void> {
    this.save = await loadProgress();
    if (this.save.highScore > 0 || this.save.casesSolved > 0) {
      this.titleBestScore.textContent = String(this.save.highScore);
      this.titleBestCases.textContent = String(this.save.casesSolved);
      this.titleBestRow.classList.remove('hidden');
    }
    bindAutoSave(() => this.buildSaveSnapshot());
  }

  private buildSaveSnapshot(): SaveProgress {
    return {
      schemaVersion: 1,
      highScore: Math.max(this.save.highScore, this.score),
      bestStreak: Math.max(this.save.bestStreak, this.bestStreakRun),
      casesSolved: Math.max(this.save.casesSolved, this.casesClearedRun),
      highestUnlockedCase: Math.max(this.save.highestUnlockedCase, this.caseIndex),
    };
  }

  private updateInputTip(): void {
    const isCoarse = window.matchMedia?.('(pointer: coarse)').matches;
    this.inputTip.textContent = isCoarse
      ? 'Drag or tap pins to link'
      : 'Drag or click pins to link';
  }

  private bindEvents(): void {
    window.addEventListener('resize', () => {
      this.renderer.resize();
      this.updateInputTip();
    });

    this.btnStart.addEventListener('click', () => {
      void detectiveAudio.unlockAndStartBgm();
      this.syncMuteLabel();
      this.startNewRun();
    });

    this.btnHint.addEventListener('click', () => {
      void detectiveAudio.unlockAndStartBgm();
      this.triggerHint();
    });

    this.btnMute.addEventListener('click', () => {
      detectiveAudio.toggleMute();
      this.syncMuteLabel();
    });

    this.btnClarifyCancel.addEventListener('click', () => {
      this.closeClarifyModal();
    });

    this.btnNextCase.addEventListener('click', () => {
      void detectiveAudio.unlockAndStartBgm();
      if (this.caseIndex + 1 < CASE_FILES.length) {
        this.loadCase(this.caseIndex + 1);
      } else {
        this.showVictory();
      }
    });

    this.btnRetryCase.addEventListener('click', () => {
      void detectiveAudio.unlockAndStartBgm();
      this.loadCase(this.caseIndex);
    });

    this.btnRestartAll.addEventListener('click', () => {
      void detectiveAudio.unlockAndStartBgm();
      this.startNewRun();
    });

    this.btnPlayAgain.addEventListener('click', () => {
      void detectiveAudio.unlockAndStartBgm();
      this.startNewRun();
    });

    // Global pointer tracking for laser drag-and-link
    window.addEventListener('pointermove', this.onPointerMove);
    window.addEventListener('pointerup', this.onPointerUp);
    window.addEventListener('pointercancel', this.onPointerUp);

    // Keyboard shortcuts
    window.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        if (!this.clarifyModal.classList.contains('hidden')) {
          this.closeClarifyModal();
        } else {
          this.clearSelection();
        }
      } else if (e.key.toLowerCase() === 'h' && this.screen === 'playing' && !this.activeAmbiguousPinId) {
        this.triggerHint();
      } else if (e.key.toLowerCase() === 'm') {
        detectiveAudio.toggleMute();
        this.syncMuteLabel();
      } else if ((e.key === 'Enter' || e.key === ' ') && this.screen === 'title') {
        e.preventDefault();
        void detectiveAudio.unlockAndStartBgm();
        this.startNewRun();
      } else if ((e.key === 'Enter' || e.key === ' ') && this.screen === 'case_clear') {
        e.preventDefault();
        this.btnNextCase.click();
      }
    });
  }

  private syncMuteLabel(): void {
    const muted = detectiveAudio.isMuted();
    this.btnMute.textContent = muted ? 'Sound: Off' : 'Sound: On';
    this.btnMute.setAttribute('aria-pressed', String(muted));
  }

  private startNewRun(): void {
    this.score = 0;
    this.streak = 0;
    this.bestStreakRun = 0;
    this.casesClearedRun = 0;
    this.titleOverlay.classList.add('hidden');
    this.victoryOverlay.classList.add('hidden');
    this.gameoverOverlay.classList.add('hidden');
    this.caseClearOverlay.classList.add('hidden');
    this.hudBar.classList.remove('hidden');
    this.caseFolder.classList.remove('hidden');
    this.loadCase(0);
  }

  private getCurrentCase(): CaseFile {
    return CASE_FILES[this.caseIndex] ?? CASE_FILES[0];
  }

  public loadCase(index: number): void {
    this.caseIndex = Math.max(0, Math.min(CASE_FILES.length - 1, index));
    const c = this.getCurrentCase();

    this.screen = 'playing';
    this.pendingClearTimer = null;
    this.lockedLinks = [];
    this.repairedSentences.clear();
    this.activeAmbiguousPinId = null;
    this.selectedPinId = null;
    this.isDragging = false;
    this.hoveredPinId = null;
    this.hintPair = null;
    this.hintClearTimer = 0;

    this.timeRemaining = c.timeLimit;
    this.lastTickSecond = c.timeLimit ?? -1;
    this.shuffleCountdown = c.scrambleInterval;

    this.orderedSentences = [...c.sentences];

    // Hide overlays
    this.titleOverlay.classList.add('hidden');
    this.caseClearOverlay.classList.add('hidden');
    this.gameoverOverlay.classList.add('hidden');
    this.victoryOverlay.classList.add('hidden');
    this.clarifyModal.classList.add('hidden');
    this.caseStamp.classList.add('hidden');
    this.hudBar.classList.remove('hidden');
    this.caseFolder.classList.remove('hidden');

    // Update HUD & folder headers
    this.hudCaseCode.textContent = c.code;
    this.hudCaseProgress.textContent = `${this.caseIndex + 1} / ${CASE_FILES.length}`;
    this.hudSkillPill.textContent = c.skill;
    this.folderCode.textContent = c.code;
    this.folderTitle.textContent = c.title;
    this.folderBrief.textContent = c.brief;

    this.updateTimerHud();
    this.updateShuffleHud();
    this.renderCaseSentences();
    this.updateProgressBadge();
    this.updateScoreHud();
    this.setFeedback('Link each glowing pronoun pin to its matching noun antecedent.', 'neutral');
  }

  private renderCaseSentences(animateShuffle = false): void {
    this.pinMap.clear();
    this.pinElements.clear();
    this.sentencesList.innerHTML = '';

    for (const sentence of this.orderedSentences) {
      const card = document.createElement('div');
      card.className = 'sentence-card';
      card.dataset.sentenceId = sentence.id;
      if (animateShuffle) {
        card.classList.add('shuffling');
      }

      const isRepaired = this.repairedSentences.has(sentence.id);
      const hasAmbiguous = sentence.tokens.some((t) => t.kind === 'pronoun' && Boolean(t.ambiguous));

      if (isRepaired) {
        card.classList.add('repaired-card');
      } else if (hasAmbiguous) {
        card.classList.add('ambiguous-card');
      }

      const tagEl = document.createElement('div');
      tagEl.className = 'sentence-tag';
      tagEl.textContent = isRepaired ? `${sentence.tag} • CLARIFIED` : sentence.tag;
      card.appendChild(tagEl);

      if (isRepaired) {
        const line = document.createElement('div');
        line.className = 'repaired-line';
        line.textContent = this.repairedSentences.get(sentence.id) ?? '';
        card.appendChild(line);
      } else {
        const textWrap = document.createElement('div');
        textWrap.className = 'sentence-text';

        for (const token of sentence.tokens) {
          if (token.kind === 'text') {
            textWrap.appendChild(document.createTextNode(token.text));
          } else if (token.kind === 'noun') {
            this.pinMap.set(token.id, { kind: 'noun', token, sentenceId: sentence.id });
            const el = this.createPinElement(token);
            this.pinElements.set(token.id, el);
            textWrap.appendChild(el);
          } else {
            this.pinMap.set(token.id, { kind: 'pronoun', token, sentenceId: sentence.id });
            const el = this.createPinElement(token);
            this.pinElements.set(token.id, el);
            textWrap.appendChild(el);
          }
        }
        card.appendChild(textWrap);
      }

      this.sentencesList.appendChild(card);
    }

    this.refreshPinStyles();
  }

  private createPinElement(token: Extract<Token, { kind: 'noun' | 'pronoun' }>): HTMLElement {
    const el = document.createElement('span');
    el.className = 'pin-token';
    el.dataset.pinId = token.id;
    el.dataset.pinKind = token.kind;
    el.setAttribute('role', 'button');
    el.setAttribute('tabindex', '0');

    const socket = document.createElement('span');
    socket.className = 'pin-socket';

    if (token.kind === 'noun') {
      el.classList.add('pin-noun');
      el.appendChild(socket);
      el.appendChild(document.createTextNode(token.text));
    } else if (token.ambiguous) {
      el.classList.add('pin-ambiguous');
      socket.textContent = '!';
      el.appendChild(socket);
      el.appendChild(document.createTextNode(token.text));
      el.title = 'Ambiguous pronoun — click to clarify!';
    } else {
      const pal = NEON_PALETTES[token.color];
      el.classList.add('pin-pronoun');
      el.style.setProperty('--pin-stroke', pal.stroke);
      el.style.setProperty('--pin-glow', pal.glow);
      el.style.setProperty('--pin-bg', pal.bg);
      el.style.setProperty('--pin-border', pal.border);
      el.style.setProperty('--pin-text', pal.text);
      el.appendChild(socket);
      el.appendChild(document.createTextNode(token.text));
    }

    el.addEventListener('pointerdown', (ev) => this.onPinPointerDown(ev, token.id));
    el.addEventListener('keydown', (ev) => {
      if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        this.handlePinActivate(token.id);
      }
    });

    return el;
  }

  private onPinPointerDown(ev: PointerEvent, pinId: string): void {
    if (this.screen !== 'playing' || this.activeAmbiguousPinId) return;
    ev.preventDefault();
    void detectiveAudio.unlockAndStartBgm();

    const info = this.pinMap.get(pinId);
    if (!info) return;

    // Ambiguous pronoun opens repair modal right away
    if (info.kind === 'pronoun' && info.token.ambiguous) {
      this.clearSelection();
      this.openClarifyModal(pinId);
      return;
    }

    // Already locked pronoun cannot be re-linked
    if (info.kind === 'pronoun' && this.isPronounLocked(pinId)) {
      return;
    }

    // If a complementary pin is already selected via tap-to-link, link immediately!
    if (this.selectedPinId && this.selectedPinId !== pinId) {
      const selectedInfo = this.pinMap.get(this.selectedPinId);
      if (selectedInfo && selectedInfo.kind !== info.kind) {
        const pronounId = info.kind === 'pronoun' ? pinId : this.selectedPinId;
        const nounId = info.kind === 'noun' ? pinId : this.selectedPinId;
        this.attemptLink(pronounId, nounId);
        return;
      }
    }

    // Start drag / selection
    this.selectedPinId = pinId;
    this.isDragging = true;
    this.dragStartX = ev.clientX;
    this.dragStartY = ev.clientY;
    this.pointerX = ev.clientX;
    this.pointerY = ev.clientY;
    detectiveAudio.playPinSelect();
    this.refreshPinStyles();
  }

  private handlePinActivate(pinId: string): void {
    if (this.screen !== 'playing' || this.activeAmbiguousPinId) return;
    const info = this.pinMap.get(pinId);
    if (!info) return;
    if (info.kind === 'pronoun' && info.token.ambiguous) {
      this.openClarifyModal(pinId);
      return;
    }
    if (this.selectedPinId && this.selectedPinId !== pinId) {
      const prev = this.pinMap.get(this.selectedPinId);
      if (prev && prev.kind !== info.kind) {
        const pronounId = info.kind === 'pronoun' ? pinId : this.selectedPinId;
        const nounId = info.kind === 'noun' ? pinId : this.selectedPinId;
        this.attemptLink(pronounId, nounId);
        return;
      }
    }
    this.selectedPinId = pinId;
    detectiveAudio.playPinSelect();
    this.refreshPinStyles();
  }

  private onPointerMove = (ev: PointerEvent): void => {
    this.pointerX = ev.clientX;
    this.pointerY = ev.clientY;
    if (!this.isDragging && !this.selectedPinId) return;

    const hitEl = document.elementFromPoint(ev.clientX, ev.clientY)?.closest('.pin-token') as HTMLElement | null;
    const hitId = hitEl?.dataset.pinId ?? null;
    if (hitId !== this.hoveredPinId) {
      this.hoveredPinId = hitId;
      this.refreshPinStyles();
    }
  };

  private onPointerUp = (ev: PointerEvent): void => {
    if (!this.isDragging) return;
    this.isDragging = false;

    const dragDist = Math.hypot(ev.clientX - this.dragStartX, ev.clientY - this.dragStartY);
    const hitEl = document.elementFromPoint(ev.clientX, ev.clientY)?.closest('.pin-token') as HTMLElement | null;
    const hitId = hitEl?.dataset.pinId ?? null;

    if (hitId && this.selectedPinId && hitId !== this.selectedPinId) {
      const a = this.pinMap.get(this.selectedPinId);
      const b = this.pinMap.get(hitId);
      if (a && b && a.kind !== b.kind) {
        const pronounId = a.kind === 'pronoun' ? a.token.id : b.token.id;
        const nounId = a.kind === 'noun' ? a.token.id : b.token.id;
        this.attemptLink(pronounId, nounId);
        return;
      }
    }

    // If user dragged far away into empty space, cancel selection; if short tap, keep selected for tap-to-link!
    if (dragDist > 18) {
      this.clearSelection();
    } else {
      this.refreshPinStyles();
    }
  };

  private clearSelection(): void {
    this.selectedPinId = null;
    this.isDragging = false;
    this.hoveredPinId = null;
    this.refreshPinStyles();
  }

  private isPronounLocked(pronounId: string): boolean {
    return this.lockedLinks.some((l) => l.pronounId === pronounId);
  }

  private attemptLink(pronounId: string, nounId: string): void {
    const pInfo = this.pinMap.get(pronounId);
    const nInfo = this.pinMap.get(nounId);
    this.clearSelection();

    if (!pInfo || !nInfo || pInfo.kind !== 'pronoun' || nInfo.kind !== 'noun') return;
    if (this.isPronounLocked(pronounId)) return;

    const pronoun = pInfo.token;
    const noun = nInfo.token;
    const anchors = this.collectPinAnchors();
    const pAnchor = anchors.get(pronounId);
    const nAnchor = anchors.get(nounId);

    if (pronoun.targetNounId === noun.id) {
      // Correct link!
      this.lockedLinks.push({
        pronounId: pronoun.id,
        nounId: noun.id,
        color: pronoun.color,
        createdAt: performance.now(),
      });
      this.hintPair = null;
      this.streak += 1;
      this.bestStreakRun = Math.max(this.bestStreakRun, this.streak);
      const pts = 100 + Math.min(this.streak - 1, 5) * 25;
      this.score += pts;

      detectiveAudio.playLinkSuccess(this.streak);
      navigator.vibrate?.(12);

      if (nAnchor) {
        this.renderer.spawnSparks(nAnchor.x, nAnchor.y, NEON_PALETTES[pronoun.color].stroke, 22);
      }

      this.setFeedback(
        `Locked! "${pronoun.text}" accurately replaces "${noun.text}" (+${pts} pts).`,
        'good'
      );
      this.refreshPinStyles();
      this.updateScoreHud();
      this.updateProgressBadge();
      this.checkCaseCompletion();
    } else {
      // Wrong link -> red snap-back + grammar tip
      this.streak = 0;
      detectiveAudio.playLinkError();
      navigator.vibrate?.([20, 30, 20]);

      if (pAnchor && nAnchor) {
        this.renderer.addSnapBack(pAnchor.x, pAnchor.y, nAnchor.x, nAnchor.y);
      }

      this.flashPinError(pronounId);
      this.flashPinError(nounId);
      this.triggerFolderShake();

      let reason = pronoun.clueTip || `Check meaning: "${pronoun.text}" does not match "${noun.text}".`;
      if (pronoun.number !== noun.number) {
        reason = `Number mismatch: "${pronoun.text}" is ${pronoun.number}, but "${noun.text}" is ${noun.number}.`;
      } else if (pInfo.sentenceId !== nInfo.sentenceId) {
        reason = `Stay on the same clue card — look for "${pronoun.text}"'s noun in its own sentence!`;
      }

      this.setFeedback(reason, 'bad');
      this.updateScoreHud();
    }
  }

  private flashPinError(pinId: string): void {
    const el = this.pinElements.get(pinId);
    if (!el) return;
    el.classList.add('error-flash');
    window.setTimeout(() => el.classList.remove('error-flash'), 380);
  }

  private triggerFolderShake(): void {
    this.caseFolder.classList.remove('shake');
    void this.caseFolder.offsetWidth;
    this.caseFolder.classList.add('shake');
  }

  private openClarifyModal(pronounId: string): void {
    const info = this.pinMap.get(pronounId);
    if (!info || info.kind !== 'pronoun' || !info.token.ambiguous) return;

    this.activeAmbiguousPinId = pronounId;
    const amb = info.token.ambiguous;
    detectiveAudio.playAmbiguityAlert();

    this.clarifyPrompt.textContent = amb.prompt;
    this.clarifyFeedback.textContent = '';
    this.clarifyFeedback.className = 'clarify-feedback';

    // Render original sentence with competing nouns & ambiguous pronoun highlighted
    const sentence = this.orderedSentences.find((s) => s.id === info.sentenceId);
    this.clarifyOriginal.innerHTML = '';
    if (sentence) {
      for (const tok of sentence.tokens) {
        if (tok.kind === 'text') {
          this.clarifyOriginal.appendChild(document.createTextNode(tok.text));
        } else if (tok.id === pronounId) {
          const span = document.createElement('strong');
          span.style.color = '#b45309';
          span.style.textDecoration = 'underline wavy #d97706';
          span.textContent = tok.text;
          this.clarifyOriginal.appendChild(span);
        } else if (amb.competingNounIds.includes(tok.id)) {
          const span = document.createElement('strong');
          span.style.background = 'rgba(217, 119, 6, 0.2)';
          span.style.padding = '0 4px';
          span.style.borderRadius = '4px';
          span.textContent = tok.text;
          this.clarifyOriginal.appendChild(span);
        } else {
          this.clarifyOriginal.appendChild(document.createTextNode(tok.text));
        }
      }
    }

    this.clarifyOptions.innerHTML = '';
    amb.options.forEach((opt) => {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'clarify-opt-btn';
      btn.textContent = opt.text;
      btn.addEventListener('click', () => {
        if (opt.isCorrect) {
          btn.classList.add('correct');
          this.clarifyFeedback.textContent = opt.feedback;
          this.clarifyFeedback.className = 'clarify-feedback good';
          detectiveAudio.playRepairSuccess();
          navigator.vibrate?.(15);

          this.streak += 1;
          this.bestStreakRun = Math.max(this.bestStreakRun, this.streak);
          const pts = 175 + Math.min(this.streak - 1, 5) * 25;
          this.score += pts;
          this.repairedSentences.set(info.sentenceId, opt.repairedSentence);
          this.hintPair = null;

          // Brief beat so player sees the green confirmation
          window.setTimeout(() => {
            this.closeClarifyModal();
            this.renderCaseSentences();
            this.updateScoreHud();
            this.updateProgressBadge();
            this.setFeedback(`Statement clarified! (+${pts} pts)`, 'good');
            this.checkCaseCompletion();
          }, 420);
        } else {
          btn.classList.add('wrong');
          this.clarifyFeedback.textContent = opt.feedback;
          this.clarifyFeedback.className = 'clarify-feedback';
          this.streak = 0;
          detectiveAudio.playLinkError();
          this.updateScoreHud();
        }
      });
      this.clarifyOptions.appendChild(btn);
    });

    this.clarifyModal.classList.remove('hidden');
  }

  private closeClarifyModal(): void {
    this.activeAmbiguousPinId = null;
    this.clarifyModal.classList.add('hidden');
  }

  private triggerHint(): void {
    if (this.screen !== 'playing' || this.activeAmbiguousPinId) return;

    // 1. Look for first unlocked clear pronoun
    for (const [, info] of this.pinMap) {
      if (info.kind === 'pronoun' && !info.token.ambiguous && info.token.targetNounId) {
        if (!this.isPronounLocked(info.token.id)) {
          this.hintPair = { fromId: info.token.id, toId: info.token.targetNounId };
          this.hintClearTimer = 3.5;
          detectiveAudio.playPinSelect();
          this.setFeedback(
            `Hint: Trace "${info.token.text}" along the gold dotted guide!`,
            'warn'
          );
          this.refreshPinStyles();
          return;
        }
      }
    }

    // 2. Otherwise highlight an unrepaired ambiguous pronoun
    for (const [, info] of this.pinMap) {
      if (info.kind === 'pronoun' && info.token.ambiguous && !this.repairedSentences.has(info.sentenceId)) {
        const el = this.pinElements.get(info.token.id);
        if (el) {
          el.classList.add('hint-glow');
          window.setTimeout(() => el.classList.remove('hint-glow'), 2400);
        }
        detectiveAudio.playAmbiguityAlert();
        this.setFeedback(
          `Hint: Click the pulsing amber "${info.token.text}" pin to clarify the ambiguous clue!`,
          'warn'
        );
        return;
      }
    }
  }

  private getCaseTotals(): {
    linkedCount: number;
    totalClear: number;
    repairedCount: number;
    totalAmbiguous: number;
  } {
    const c = this.getCurrentCase();
    let totalClear = 0;
    let totalAmbiguous = 0;
    for (const s of c.sentences) {
      for (const t of s.tokens) {
        if (t.kind === 'pronoun') {
          if (t.ambiguous) totalAmbiguous += 1;
          else totalClear += 1;
        }
      }
    }
    return {
      linkedCount: this.lockedLinks.length,
      totalClear,
      repairedCount: this.repairedSentences.size,
      totalAmbiguous,
    };
  }

  private checkCaseCompletion(): void {
    const totals = this.getCaseTotals();
    if (totals.linkedCount >= totals.totalClear && totals.repairedCount >= totals.totalAmbiguous) {
      this.completeCurrentCase();
    }
  }

  private completeCurrentCase(): void {
    if (this.screen !== 'playing') return;
    this.screen = 'case_clear';
    this.clearSelection();
    this.closeClarifyModal();

    const c = this.getCurrentCase();
    const timeBonus = this.timeRemaining ? Math.round(this.timeRemaining * 5) : 0;
    const caseBonus = 200 + timeBonus;
    this.score += caseBonus;
    this.casesClearedRun = Math.max(this.casesClearedRun, this.caseIndex + 1);

    this.save = this.buildSaveSnapshot();
    void saveProgress(this.save);
    this.updateScoreHud();

    // Slam CASE CLOSED stamp!
    this.caseStamp.classList.remove('hidden');
    detectiveAudio.playStampThud();
    detectiveAudio.playCaseSolvedFanfare();
    navigator.vibrate?.([18, 40, 25]);

    const rect = this.caseFolder.getBoundingClientRect();
    this.renderer.spawnSparks(rect.left + rect.width * 0.5, rect.top + rect.height * 0.5, '#ffbe2e', 30);
    this.renderer.spawnSparks(rect.left + rect.width * 0.5, rect.top + rect.height * 0.5, '#22f2ff', 22);

    this.clearTitle.textContent = `${c.code}: ${c.title}`;
    this.clearSkill.textContent = `Mastered: ${c.skill}`;
    this.clearBonus.textContent = `+${caseBonus}`;
    this.clearScore.textContent = String(this.score);
    this.clearStreak.textContent = String(this.streak);
    this.btnNextCase.textContent =
      this.caseIndex + 1 < CASE_FILES.length ? 'Next Case File' : 'View Final Verdict';

    this.pendingClearTimer = 0.95;
  }

  private showVictory(): void {
    this.screen = 'victory';
    this.caseClearOverlay.classList.add('hidden');
    this.save = this.buildSaveSnapshot();
    void saveProgress(this.save);

    this.victoryScore.textContent = String(this.score);
    this.victoryStreak.textContent = String(this.bestStreakRun);
    this.victoryBest.textContent = String(this.save.highScore);
    this.victoryOverlay.classList.remove('hidden');
  }

  private triggerTimeOut(): void {
    if (this.screen !== 'playing') return;
    this.screen = 'gameover';
    this.clearSelection();
    this.closeClarifyModal();
    detectiveAudio.playLinkError();

    const c = this.getCurrentCase();
    this.gameoverTitle.textContent = `${c.code} Went Cold`;
    this.gameoverScore.textContent = String(this.score);
    this.gameoverCases.textContent = `${this.casesClearedRun} / ${CASE_FILES.length}`;
    this.gameoverOverlay.classList.remove('hidden');
  }

  private reshuffleCards(): void {
    if (this.orderedSentences.length < 2) return;
    // Rotate sentences so order visibly shifts
    const first = this.orderedSentences.shift();
    if (first) this.orderedSentences.push(first);
    detectiveAudio.playPaperShuffle();
    this.renderCaseSentences(true);
    this.setFeedback('Evidence cards shifted on the board! Follow your neon trails.', 'warn');
  }

  private refreshPinStyles(): void {
    const linkedNounIds = new Set(this.lockedLinks.map((l) => l.nounId));
    const linkedPronounIds = new Set(this.lockedLinks.map((l) => l.pronounId));

    for (const [pinId, el] of this.pinElements) {
      el.classList.toggle('selected', this.selectedPinId === pinId);
      el.classList.toggle('locked', linkedPronounIds.has(pinId));
      el.classList.toggle('linked-noun', linkedNounIds.has(pinId));
      el.classList.toggle(
        'drop-hover',
        Boolean(this.selectedPinId && this.hoveredPinId === pinId && this.hoveredPinId !== this.selectedPinId)
      );
      el.classList.toggle(
        'hint-glow',
        Boolean(this.hintPair && (this.hintPair.fromId === pinId || this.hintPair.toId === pinId))
      );
    }
  }

  private updateProgressBadge(): void {
    const t = this.getCaseTotals();
    const done = t.linkedCount + t.repairedCount;
    const total = t.totalClear + t.totalAmbiguous;
    this.folderLinksBadge.textContent = `${done} / ${total} SOLVED`;
  }

  private updateScoreHud(): void {
    this.hudScore.textContent = String(this.score);
    this.hudStreak.textContent = String(this.streak);
  }

  private updateTimerHud(): void {
    if (this.timeRemaining === null) {
      this.hudTimerPill.classList.add('hidden');
      return;
    }
    this.hudTimerPill.classList.remove('hidden');
    const sec = Math.max(0, Math.ceil(this.timeRemaining));
    this.hudTimer.textContent = `${sec}s`;
    this.hudTimerPill.classList.toggle('urgent', sec <= 15);
  }

  private updateShuffleHud(): void {
    if (this.shuffleCountdown === null) {
      this.hudShufflePill.classList.add('hidden');
      return;
    }
    this.hudShufflePill.classList.remove('hidden');
    const sec = Math.max(0, Math.ceil(this.shuffleCountdown));
    this.hudShuffle.textContent = `${sec}s`;
    this.hudShufflePill.classList.toggle('imminent', sec <= 4);
  }

  private setFeedback(msg: string, tone: 'neutral' | 'good' | 'bad' | 'warn'): void {
    this.feedbackBar.textContent = msg;
    this.feedbackBar.className = `feedback-bar${tone === 'neutral' ? '' : ` ${tone}`}`;
  }

  private collectPinAnchors(): Map<string, PinAnchor> {
    const map = new Map<string, PinAnchor>();
    for (const [pinId, el] of this.pinElements) {
      const socket = el.querySelector('.pin-socket') as HTMLElement | null;
      const rect = (socket ?? el).getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        map.set(pinId, {
          x: rect.left + rect.width * 0.5,
          y: rect.top + rect.height * 0.5,
        });
      }
    }
    return map;
  }

  private buildActiveDragState(anchors: Map<string, PinAnchor>): ActiveDragState | null {
    if (!this.selectedPinId || this.screen !== 'playing' || this.activeAmbiguousPinId) return null;
    const fromAnchor = anchors.get(this.selectedPinId);
    const info = this.pinMap.get(this.selectedPinId);
    if (!fromAnchor || !info) return null;

    // Only draw live tether when actively dragging OR on fine pointer hover
    const isFinePointer = !window.matchMedia?.('(pointer: coarse)').matches;
    if (!this.isDragging && !isFinePointer) return null;

    const color: NeonColorKey = info.kind === 'pronoun' ? info.token.color : 'cyan';
    let snappedTarget: PinAnchor | null = null;
    if (this.hoveredPinId && this.hoveredPinId !== this.selectedPinId) {
      const hoverInfo = this.pinMap.get(this.hoveredPinId);
      if (hoverInfo && hoverInfo.kind !== info.kind) {
        snappedTarget = anchors.get(this.hoveredPinId) ?? null;
      }
    }

    return {
      fromX: fromAnchor.x,
      fromY: fromAnchor.y,
      toX: this.pointerX || fromAnchor.x,
      toY: this.pointerY || fromAnchor.y,
      color,
      snappedTarget,
    };
  }

  public stepSimulation(dt: number): void {
    if (this.paused) return;

    if (this.hintClearTimer > 0) {
      this.hintClearTimer -= dt;
      if (this.hintClearTimer <= 0) {
        this.hintPair = null;
        this.refreshPinStyles();
      }
    }

    if (this.pendingClearTimer !== null) {
      this.pendingClearTimer -= dt;
      if (this.pendingClearTimer <= 0) {
        this.pendingClearTimer = null;
        if (this.screen === 'case_clear') {
          this.caseClearOverlay.classList.remove('hidden');
        }
      }
    }

    if (this.screen === 'playing' && !this.activeAmbiguousPinId) {
      if (this.timeRemaining !== null) {
        this.timeRemaining -= dt;
        const sec = Math.ceil(this.timeRemaining);
        if (sec <= 10 && sec > 0 && sec !== this.lastTickSecond) {
          this.lastTickSecond = sec;
          detectiveAudio.playTick();
        }
        this.updateTimerHud();
        if (this.timeRemaining <= 0) {
          this.timeRemaining = 0;
          this.updateTimerHud();
          this.triggerTimeOut();
        }
      }

      const c = this.getCurrentCase();
      if (c.scrambleInterval !== null && this.shuffleCountdown !== null) {
        this.shuffleCountdown -= dt;
        if (this.shuffleCountdown <= 0) {
          if (!this.isDragging) {
            this.reshuffleCards();
            this.shuffleCountdown = c.scrambleInterval;
          } else {
            this.shuffleCountdown = 1.0;
          }
        }
        this.updateShuffleHud();
      }
    }

    const anchors = this.collectPinAnchors();
    const activeDrag = this.buildActiveDragState(anchors);
    this.renderer.step(dt, this.lockedLinks, anchors, activeDrag, this.hintPair);
  }

  private loop = (ts: number): void => {
    const dt = Math.min(0.05, Math.max(0.001, (ts - this.lastFrameTs) / 1000));
    this.lastFrameTs = ts;
    this.stepSimulation(dt);
    this.rafId = requestAnimationFrame(this.loop);
  };

  private getStateSnapshot(): GameStateSnapshot {
    const totals = this.getCaseTotals();
    const mappedScreen: GameScreen = this.screen;
    return {
      screen: mappedScreen === 'case_clear' || mappedScreen === 'victory' ? 'playing' : mappedScreen,
      score: this.score,
      highScore: Math.max(this.save.highScore, this.score),
      streak: this.streak,
      lives: 1,
      caseIndex: this.caseIndex,
      totalCases: CASE_FILES.length,
      caseCode: this.getCurrentCase().code,
      linkedCount: totals.linkedCount,
      totalTargets: totals.totalClear,
      repairedCount: totals.repairedCount,
      totalAmbiguous: totals.totalAmbiguous,
      timeRemaining: this.timeRemaining !== null ? Math.round(this.timeRemaining * 10) / 10 : null,
      activeModal: this.activeAmbiguousPinId
        ? 'clarify'
        : this.screen === 'case_clear'
          ? 'case_clear'
          : this.screen === 'victory'
            ? 'victory'
            : null,
      player: {
        selectedPinId: this.selectedPinId,
        dragging: this.isDragging,
      },
    };
  }

  private registerWindowHandle(): void {
    const self = this;
    window.game = {
      get state() {
        return self.getStateSnapshot();
      },
      sim(seconds: number) {
        const steps = Math.max(1, Math.round(seconds / (1 / 60)));
        const stepDt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          self.stepSimulation(stepDt);
        }
      },
      pause() {
        self.paused = true;
      },
      resume() {
        self.paused = false;
      },
      startCase(index: number) {
        self.loadCase(index);
      },
      solveCurrentCase() {
        const c = self.getCurrentCase();
        for (const s of c.sentences) {
          for (const t of s.tokens) {
            if (t.kind === 'pronoun') {
              if (t.ambiguous) {
                const ok = t.ambiguous.options.find((o) => o.isCorrect);
                if (ok) self.repairedSentences.set(s.id, ok.repairedSentence);
              } else if (t.targetNounId && !self.isPronounLocked(t.id)) {
                self.lockedLinks.push({
                  pronounId: t.id,
                  nounId: t.targetNounId,
                  color: t.color,
                  createdAt: performance.now(),
                });
              }
            }
          }
        }
        self.renderCaseSentences();
        self.updateProgressBadge();
        self.checkCaseCompletion();
      },
    };
  }
}

async function boot(): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed with fallback font if font loading rejects
    }
  }
  new PronounLaserGame();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => void boot());
} else {
  void boot();
}
