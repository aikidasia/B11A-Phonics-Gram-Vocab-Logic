import {
  CapToken,
  DialogueCue,
  GameScreen,
  PunctuationMark,
  SlotToken,
} from '../types';
import { TheaterAudio } from '../audio';

export interface TeleprompterCallbacks {
  onStartGame: () => void;
  onCueSolved: (starsEarned: number, timeBonus: boolean, cue: DialogueCue) => void;
  onCueMistake: (cue: DialogueCue) => void;
  onContinueAct: () => void;
  onRestartShow: () => void;
  onToggleMute: () => boolean;
}

const TRAY_MARKS: { mark: PunctuationMark; display: string; label: string }[] = [
  { mark: '"', display: '“ ”', label: 'Quote' },
  { mark: ',', display: ',', label: 'Comma' },
  { mark: '.', display: '.', label: 'Period' },
  { mark: '?', display: '?', label: 'Question' },
  { mark: '!', display: '!', label: 'Exclaim' },
];

export class TeleprompterUI {
  private audio: TheaterAudio;
  private cb: TeleprompterCallbacks;

  private root: HTMLElement;
  private hudEl: HTMLElement;
  private hudActLabel: HTMLElement;
  private hudCueLabel: HTMLElement;
  private hudStarsLabel: HTMLElement;
  private hudScoreLabel: HTMLElement;
  private muteBtn: HTMLButtonElement;

  private titleOverlay: HTMLElement;
  private startBtn: HTMLButtonElement;

  private deskEl: HTMLElement;
  private deskCueTag: HTMLElement;
  private deskTempoFill: HTMLElement;
  private deskTempoLabel: HTMLElement;
  private prompterLineEl: HTMLElement;
  private feedbackEl: HTMLElement;
  private trayEl: HTMLElement;
  private rehearseBtn: HTMLButtonElement;
  private clearBtn: HTMLButtonElement;

  private modalOverlay: HTMLElement;
  private modalTitle: HTMLElement;
  private modalSubtitle: HTMLElement;
  private modalStats: HTMLElement;
  private modalBtn: HTMLButtonElement;

  private currentCue: DialogueCue | null = null;
  private slotValues = new Map<string, PunctuationMark>();
  private slotLocked = new Set<string>();
  private capStates = new Map<string, boolean>();
  private selectedSlotId: string | null = null;
  private attemptsOnCue = 0;
  private cueElapsed = 0;
  private isLockedPerforming = false;
  private screen: GameScreen = 'title';

  // Drag state
  private dragMark: PunctuationMark | null = null;
  private dragSourceSlotId: string | null = null;
  private dragGhost: HTMLElement | null = null;
  private dragActive = false;
  private dragStartX = 0;
  private dragStartY = 0;

  private keyHandler: (e: KeyboardEvent) => void;

  constructor(audio: TheaterAudio, cb: TeleprompterCallbacks) {
    this.audio = audio;
    this.cb = cb;

    this.root = document.getElementById('ui-root')!;
    this.hudEl = document.getElementById('hud-bar')!;
    this.hudActLabel = document.getElementById('hud-act')!;
    this.hudCueLabel = document.getElementById('hud-cue')!;
    this.hudStarsLabel = document.getElementById('hud-stars')!;
    this.hudScoreLabel = document.getElementById('hud-score')!;
    this.muteBtn = document.getElementById('btn-mute') as HTMLButtonElement;

    this.titleOverlay = document.getElementById('title-overlay')!;
    this.startBtn = document.getElementById('btn-start') as HTMLButtonElement;

    this.deskEl = document.getElementById('teleprompter-desk')!;
    this.deskCueTag = document.getElementById('desk-cue-tag')!;
    this.deskTempoFill = document.getElementById('tempo-fill')!;
    this.deskTempoLabel = document.getElementById('tempo-label')!;
    this.prompterLineEl = document.getElementById('prompter-line')!;
    this.feedbackEl = document.getElementById('director-feedback')!;
    this.trayEl = document.getElementById('tile-tray')!;
    this.rehearseBtn = document.getElementById('btn-rehearse') as HTMLButtonElement;
    this.clearBtn = document.getElementById('btn-clear') as HTMLButtonElement;

    this.modalOverlay = document.getElementById('modal-overlay')!;
    this.modalTitle = document.getElementById('modal-title')!;
    this.modalSubtitle = document.getElementById('modal-subtitle')!;
    this.modalStats = document.getElementById('modal-stats')!;
    this.modalBtn = document.getElementById('btn-modal-action') as HTMLButtonElement;

    this.bindStaticEvents();
    this.renderTray();

    this.keyHandler = (e: KeyboardEvent) => this.handleKeyDown(e);
    window.addEventListener('keydown', this.keyHandler);
  }

  public setReadyToStart(): void {
    this.startBtn.disabled = false;
  }

  private bindStaticEvents(): void {
    this.startBtn.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.audio.playClick();
      this.cb.onStartGame();
    });

    this.muteBtn.addEventListener('click', () => {
      const muted = this.cb.onToggleMute();
      this.updateMuteButton(muted);
    });

    this.rehearseBtn.addEventListener('click', () => {
      if (this.isLockedPerforming || this.screen !== 'playing') return;
      this.audio.unlockAndStartBgm();
      this.checkCueSubmission();
    });

    this.clearBtn.addEventListener('click', () => {
      if (this.isLockedPerforming || this.screen !== 'playing' || !this.currentCue) return;
      this.audio.playSoftPop();
      for (const tok of this.currentCue.tokens) {
        if (tok.kind === 'slot' && !this.slotLocked.has(tok.id)) {
          this.slotValues.delete(tok.id);
        }
      }
      this.selectFirstEmptySlot();
      this.renderPrompterLine();
      this.setFeedback(this.currentCue.directorTip, 'neutral');
    });

    this.modalBtn.addEventListener('click', () => {
      this.audio.playClick();
      if (this.screen === 'act_complete') {
        this.cb.onContinueAct();
      } else if (this.screen === 'gameover') {
        this.cb.onRestartShow();
      }
    });

    // Global pointer move/up for smooth drag-and-drop across mouse & touch
    window.addEventListener('pointermove', (e) => this.handlePointerMove(e));
    window.addEventListener('pointerup', (e) => this.handlePointerUp(e));
    window.addEventListener('pointercancel', () => this.cancelDrag());
  }

  public updateMuteButton(muted: boolean): void {
    this.muteBtn.textContent = muted ? '🔇 Muted' : '🔊 Sound';
    this.muteBtn.setAttribute('aria-pressed', String(muted));
  }

  public setScreen(screen: GameScreen): void {
    this.screen = screen;
    this.titleOverlay.classList.toggle('hidden', screen !== 'title');
    this.hudEl.classList.toggle('hidden', screen === 'title');
    this.deskEl.classList.toggle('hidden', screen !== 'playing');
    this.modalOverlay.classList.toggle(
      'hidden',
      screen !== 'act_complete' && screen !== 'gameover'
    );
  }

  public updateHud(
    act: number,
    cueIndex: number,
    totalCues: number,
    stars: number,
    maxStars: number,
    score: number
  ): void {
    const roman = act === 1 ? 'I' : act === 2 ? 'II' : 'III';
    this.hudActLabel.textContent = `Act ${roman}`;
    this.hudCueLabel.textContent = `Cue ${cueIndex + 1} / ${totalCues}`;
    this.hudStarsLabel.textContent = `★ ${stars} / ${maxStars}`;
    this.hudScoreLabel.textContent = `${score} pts`;
  }

  public loadCue(cue: DialogueCue): void {
    this.currentCue = cue;
    this.slotValues.clear();
    this.slotLocked.clear();
    this.capStates.clear();
    this.attemptsOnCue = 0;
    this.cueElapsed = 0;
    this.isLockedPerforming = false;

    for (const tok of cue.tokens) {
      if (tok.kind === 'cap') {
        // Start with the opposite of expected if expectedUpper is true (so player taps to capitalize)
        this.capStates.set(tok.id, !tok.expectedUpper);
      }
    }

    this.deskCueTag.textContent = `${cue.actTitle} · Cue ${cue.cueNumber}`;
    this.rehearseBtn.disabled = false;
    this.rehearseBtn.textContent = 'Rehearse!';
    this.clearBtn.disabled = false;

    this.selectFirstEmptySlot();
    this.renderPrompterLine();
    this.setFeedback(cue.directorTip, 'neutral');
    this.updateTempoBar();
  }

  public tick(dtSeconds: number): void {
    if (this.screen !== 'playing' || !this.currentCue || this.isLockedPerforming) return;
    this.cueElapsed += dtSeconds;
    this.updateTempoBar();
  }

  private updateTempoBar(): void {
    if (!this.currentCue) return;
    const pct = Math.max(0, 1 - this.cueElapsed / this.currentCue.parSeconds);
    this.deskTempoFill.style.width = `${Math.round(pct * 100)}%`;
    if (pct > 0.05) {
      this.deskTempoLabel.textContent = 'Timing Bonus Ready';
      this.deskTempoFill.classList.remove('expired');
    } else {
      this.deskTempoLabel.textContent = 'Take Your Time';
      this.deskTempoFill.classList.add('expired');
    }
  }

  public showActCompleteModal(act: number, actStars: number, totalScore: number): void {
    const roman = act === 1 ? 'I' : act === 2 ? 'II' : 'III';
    const nextRoman = act === 1 ? 'II' : 'III';
    this.modalTitle.textContent = `Act ${roman} Complete!`;
    this.modalSubtitle.textContent =
      act === 1
        ? 'Bravo! Barnaby and Pip nailed their opening lines!'
        : 'Splendid spotlight timing! Ready for split quotations in Act III?';
    this.modalStats.innerHTML = `
      <div class="stat-pill"><span>Act Stars</span><strong>★ ${actStars} / 9</strong></div>
      <div class="stat-pill"><span>Total Score</span><strong>${totalScore} pts</strong></div>
    `;
    this.modalBtn.textContent = `Start Act ${nextRoman}`;
    this.setScreen('act_complete');
  }

  public showCurtainCallModal(totalStars: number, maxStars: number, totalScore: number): void {
    this.modalTitle.textContent = 'Standing Ovation!';
    this.modalSubtitle.textContent =
      'Every quotation mark, comma, and end mark hit its mark. Barnaby & Pip take their final bow!';
    this.modalStats.innerHTML = `
      <div class="stat-pill"><span>Total Stars</span><strong>★ ${totalStars} / ${maxStars}</strong></div>
      <div class="stat-pill"><span>Final Score</span><strong>${totalScore} pts</strong></div>
    `;
    this.modalBtn.textContent = 'Encore! Play Again';
    this.setScreen('gameover');
  }

  public getAttempts(): number {
    return this.attemptsOnCue;
  }

  /** Helper for automated verification & accessibility testing. */
  public solveCurrentCue(): void {
    if (!this.currentCue || this.isLockedPerforming || this.screen !== 'playing') return;
    for (const tok of this.currentCue.tokens) {
      if (tok.kind === 'slot') {
        this.slotValues.set(tok.id, tok.expected);
      } else if (tok.kind === 'cap') {
        this.capStates.set(tok.id, tok.expectedUpper);
      }
    }
    this.renderPrompterLine();
    this.checkCueSubmission();
  }

  private renderTray(): void {
    this.trayEl.innerHTML = '';
    for (const item of TRAY_MARKS) {
      const tile = document.createElement('button');
      tile.type = 'button';
      tile.className = 'tray-tile';
      tile.dataset.mark = item.mark;
      tile.innerHTML = `<span class="tile-glyph">${item.display}</span><span class="tile-name">${item.label}</span>`;

      tile.addEventListener('pointerdown', (e) => {
        if (this.isLockedPerforming || this.screen !== 'playing') return;
        e.preventDefault();
        this.audio.unlockAndStartBgm();
        this.audio.playPickup();
        this.beginDrag(item.mark, null, e.clientX, e.clientY, item.display);
      });

      this.trayEl.appendChild(tile);
    }
  }

  private beginDrag(
    mark: PunctuationMark,
    sourceSlotId: string | null,
    clientX: number,
    clientY: number,
    glyphText: string
  ): void {
    this.cancelDrag();
    this.dragMark = mark;
    this.dragSourceSlotId = sourceSlotId;
    this.dragActive = false;
    this.dragStartX = clientX;
    this.dragStartY = clientY;

    const ghost = document.createElement('div');
    ghost.className = 'drag-ghost hidden';
    ghost.textContent = glyphText;
    ghost.style.left = `${clientX}px`;
    ghost.style.top = `${clientY}px`;
    document.body.appendChild(ghost);
    this.dragGhost = ghost;
  }

  private handlePointerMove(e: PointerEvent): void {
    if (!this.dragMark || !this.dragGhost) return;
    const dx = e.clientX - this.dragStartX;
    const dy = e.clientY - this.dragStartY;
    if (!this.dragActive && Math.hypot(dx, dy) > 8) {
      this.dragActive = true;
      this.dragGhost.classList.remove('hidden');
    }
    if (this.dragActive) {
      this.dragGhost.style.left = `${e.clientX}px`;
      this.dragGhost.style.top = `${e.clientY}px`;
      this.highlightDropTarget(e.clientX, e.clientY);
    }
  }

  private handlePointerUp(e: PointerEvent): void {
    if (!this.dragMark) return;
    const mark = this.dragMark;
    const sourceSlotId = this.dragSourceSlotId;
    const wasDragging = this.dragActive;
    this.cancelDrag();

    if (wasDragging) {
      const targetSlotId = this.findSlotAtPoint(e.clientX, e.clientY);
      if (targetSlotId && !this.slotLocked.has(targetSlotId)) {
        if (sourceSlotId && sourceSlotId !== targetSlotId && !this.slotLocked.has(sourceSlotId)) {
          this.slotValues.delete(sourceSlotId);
        }
        this.placeMarkInSlot(targetSlotId, mark);
      } else if (sourceSlotId && !this.slotLocked.has(sourceSlotId)) {
        // Dragged off the slot -> remove it
        this.slotValues.delete(sourceSlotId);
        this.audio.playSoftPop();
        this.selectedSlotId = sourceSlotId;
        this.renderPrompterLine();
      }
    } else {
      // Tap / Click fallback!
      if (!sourceSlotId) {
        // Clicked a tray tile -> place into selected slot (or first empty slot)
        const target =
          this.selectedSlotId && !this.slotLocked.has(this.selectedSlotId)
            ? this.selectedSlotId
            : this.getFirstEmptySlotId();
        if (target) {
          this.placeMarkInSlot(target, mark);
        }
      } else if (!this.slotLocked.has(sourceSlotId)) {
        // Clicked an existing filled slot -> clear & select it
        this.slotValues.delete(sourceSlotId);
        this.audio.playSoftPop();
        this.selectedSlotId = sourceSlotId;
        this.renderPrompterLine();
      }
    }
  }

  private cancelDrag(): void {
    this.dragMark = null;
    this.dragSourceSlotId = null;
    this.dragActive = false;
    if (this.dragGhost) {
      this.dragGhost.remove();
      this.dragGhost = null;
    }
    this.prompterLineEl
      .querySelectorAll('.drop-slot.drag-over')
      .forEach((el) => el.classList.remove('drag-over'));
  }

  private findSlotAtPoint(x: number, y: number): string | null {
    const slots = this.prompterLineEl.querySelectorAll<HTMLElement>('.drop-slot');
    let bestId: string | null = null;
    let bestDist = 42; // Generous snap radius for touch & kids!

    slots.forEach((slot) => {
      const rect = slot.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const inside = x >= rect.left - 10 && x <= rect.right + 10 && y >= rect.top - 10 && y <= rect.bottom + 10;
      const dist = Math.hypot(x - cx, y - cy);
      if (inside || dist < bestDist) {
        bestDist = inside ? 0 : dist;
        bestId = slot.dataset.slotId || null;
      }
    });

    return bestId;
  }

  private highlightDropTarget(x: number, y: number): void {
    const targetId = this.findSlotAtPoint(x, y);
    this.prompterLineEl.querySelectorAll<HTMLElement>('.drop-slot').forEach((slot) => {
      slot.classList.toggle('drag-over', slot.dataset.slotId === targetId);
    });
  }

  private placeMarkInSlot(slotId: string, mark: PunctuationMark): void {
    this.slotValues.set(slotId, mark);
    this.audio.playSnap();
    this.selectNextEmptySlotAfter(slotId);
    this.renderPrompterLine();
  }

  private getFirstEmptySlotId(): string | null {
    if (!this.currentCue) return null;
    for (const tok of this.currentCue.tokens) {
      if (tok.kind === 'slot' && !this.slotValues.has(tok.id)) {
        return tok.id;
      }
    }
    return null;
  }

  private selectFirstEmptySlot(): void {
    this.selectedSlotId = this.getFirstEmptySlotId();
  }

  private selectNextEmptySlotAfter(currentId: string): void {
    if (!this.currentCue) return;
    const slots = this.currentCue.tokens.filter((t): t is SlotToken => t.kind === 'slot');
    const idx = slots.findIndex((s) => s.id === currentId);
    for (let i = idx + 1; i < slots.length; i++) {
      if (!this.slotValues.has(slots[i].id)) {
        this.selectedSlotId = slots[i].id;
        return;
      }
    }
    this.selectedSlotId = this.getFirstEmptySlotId();
  }

  private formatDisplayMark(mark: PunctuationMark, role: SlotToken['role']): string {
    if (mark === '"') {
      return role === 'open_quote' ? '“' : '”';
    }
    return mark;
  }

  private renderPrompterLine(wrongSlotIds?: Set<string>, wrongCapIds?: Set<string>): void {
    if (!this.currentCue) return;
    this.prompterLineEl.innerHTML = '';

    for (const tok of this.currentCue.tokens) {
      if (tok.kind === 'text') {
        const span = document.createElement('span');
        span.className = 'script-word';
        span.textContent = tok.text;
        this.prompterLineEl.appendChild(span);
      } else if (tok.kind === 'cap') {
        const isUpper = this.capStates.get(tok.id) ?? false;
        const btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'cap-chip';
        if (isUpper) btn.classList.add('is-upper');
        if (wrongCapIds?.has(tok.id)) btn.classList.add('is-wrong');
        if (this.isLockedPerforming) btn.classList.add('is-correct');
        btn.dataset.capId = tok.id;
        btn.title = 'Tap to toggle capitalization';
        btn.innerHTML = `<span class="cap-text">${isUpper ? tok.upper : tok.lower}</span><span class="cap-badge">Aa</span>`;

        btn.addEventListener('click', () => {
          if (this.isLockedPerforming || this.screen !== 'playing') return;
          this.audio.unlockAndStartBgm();
          this.audio.playSoftPop();
          this.capStates.set(tok.id, !isUpper);
          this.renderPrompterLine();
        });

        if (tok.spaceAfter) {
          btn.style.marginRight = '10px';
        }
        this.prompterLineEl.appendChild(btn);
      } else if (tok.kind === 'slot') {
        const val = this.slotValues.get(tok.id);
        const isLocked = this.slotLocked.has(tok.id);
        const isSelected = this.selectedSlotId === tok.id && !isLocked && !this.isLockedPerforming;
        const isWrong = wrongSlotIds?.has(tok.id) ?? false;

        const slotBtn = document.createElement('button');
        slotBtn.type = 'button';
        slotBtn.className = 'drop-slot';
        slotBtn.dataset.slotId = tok.id;
        slotBtn.setAttribute('aria-label', `Punctuation slot ${tok.id}`);

        if (val) slotBtn.classList.add('filled');
        if (isSelected) slotBtn.classList.add('selected');
        if (isLocked || this.isLockedPerforming) slotBtn.classList.add('locked');
        if (isWrong) slotBtn.classList.add('wrong');
        if (tok.spaceBefore) slotBtn.style.marginLeft = '10px';
        if (tok.spaceAfter) slotBtn.style.marginRight = '12px';

        slotBtn.textContent = val ? this.formatDisplayMark(val, tok.role) : '·';

        slotBtn.addEventListener('pointerdown', (e) => {
          if (this.isLockedPerforming || isLocked || this.screen !== 'playing') return;
          e.preventDefault();
          this.audio.unlockAndStartBgm();
          if (val) {
            this.audio.playPickup();
            this.beginDrag(val, tok.id, e.clientX, e.clientY, this.formatDisplayMark(val, tok.role));
          } else {
            this.audio.playClick();
            this.selectedSlotId = tok.id;
            this.renderPrompterLine();
          }
        });

        this.prompterLineEl.appendChild(slotBtn);
      }
    }
  }

  private handleKeyDown(e: KeyboardEvent): void {
    if (this.screen !== 'playing' || this.isLockedPerforming || !this.currentCue) return;
    if (e.key === 'Enter') {
      e.preventDefault();
      this.checkCueSubmission();
      return;
    }
    if (e.key === 'Backspace' && this.selectedSlotId && !this.slotLocked.has(this.selectedSlotId)) {
      e.preventDefault();
      this.slotValues.delete(this.selectedSlotId);
      this.audio.playSoftPop();
      this.renderPrompterLine();
      return;
    }
    const validMarks: PunctuationMark[] = ['"', ',', '.', '?', '!'];
    if (validMarks.includes(e.key as PunctuationMark)) {
      e.preventDefault();
      const target =
        this.selectedSlotId && !this.slotLocked.has(this.selectedSlotId)
          ? this.selectedSlotId
          : this.getFirstEmptySlotId();
      if (target) {
        this.placeMarkInSlot(target, e.key as PunctuationMark);
      }
    }
  }

  private checkCueSubmission(): void {
    if (!this.currentCue) return;

    const slots = this.currentCue.tokens.filter((t): t is SlotToken => t.kind === 'slot');
    const caps = this.currentCue.tokens.filter((t): t is CapToken => t.kind === 'cap');

    // 1. Check if any slot is empty
    const emptySlots = slots.filter((s) => !this.slotValues.has(s.id));
    if (emptySlots.length > 0) {
      this.audio.playGentleHmm();
      this.selectedSlotId = emptySlots[0].id;
      const wrongSet = new Set(emptySlots.map((s) => s.id));
      this.renderPrompterLine(wrongSet);
      this.setFeedback(
        `Fill all glowing slots first (${emptySlots.length} left) before the puppets take their cue!`,
        'warn'
      );
      return;
    }

    // 2. Validate every slot & capitalization chip
    this.attemptsOnCue += 1;
    const wrongSlots: SlotToken[] = [];
    const wrongCaps: CapToken[] = [];

    for (const s of slots) {
      const placed = this.slotValues.get(s.id);
      if (placed === s.expected) {
        this.slotLocked.add(s.id);
      } else {
        wrongSlots.push(s);
      }
    }

    for (const c of caps) {
      const isUpper = this.capStates.get(c.id) ?? false;
      if (isUpper !== c.expectedUpper) {
        wrongCaps.push(c);
      }
    }

    if (wrongSlots.length === 0 && wrongCaps.length === 0) {
      // SUCCESS!
      this.isLockedPerforming = true;
      this.rehearseBtn.disabled = true;
      this.rehearseBtn.textContent = 'On Stage!';
      this.clearBtn.disabled = true;
      this.selectedSlotId = null;

      const starsEarned = this.attemptsOnCue === 1 ? 3 : this.attemptsOnCue === 2 ? 2 : 1;
      const timeBonus = this.cueElapsed <= this.currentCue.parSeconds;

      this.renderPrompterLine();
      this.setFeedback(
        timeBonus
          ? `Bravo! Spot-On Timing! ★ ${starsEarned}/3 — Listen to ${this.currentCue.speakerName} perform!`
          : `Bravo! ★ ${starsEarned}/3 — Listen to ${this.currentCue.speakerName} perform!`,
        'success'
      );

      this.cb.onCueSolved(starsEarned, timeBonus, this.currentCue);
      return;
    }

    // Gentle, specific theater-director hint!
    this.audio.playGentleHmm();
    const wrongSlotSet = new Set(wrongSlots.map((s) => s.id));
    const wrongCapSet = new Set(wrongCaps.map((c) => c.id));

    if (wrongSlots.length > 0) {
      this.selectedSlotId = wrongSlots[0].id;
    }

    this.renderPrompterLine(wrongSlotSet, wrongCapSet);

    const hintMsg =
      wrongSlots.length > 0
        ? `Director's Note: ${wrongSlots[0].hint}`
        : `Director's Note: ${wrongCaps[0].hint}`;

    this.setFeedback(hintMsg, 'warn');
    this.cb.onCueMistake(this.currentCue);
  }

  private setFeedback(text: string, tone: 'neutral' | 'warn' | 'success'): void {
    this.feedbackEl.textContent = text;
    this.feedbackEl.classList.remove('tone-neutral', 'tone-warn', 'tone-success');
    this.feedbackEl.classList.add(`tone-${tone}`);
  }
}
