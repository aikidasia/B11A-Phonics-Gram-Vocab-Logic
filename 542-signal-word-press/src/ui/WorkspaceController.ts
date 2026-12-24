import type EventEmitter from 'eventemitter3';
import { loadState, saveState, registerAutoSave } from '@pillowfort/web-kit/platform';
import { PASSAGES, STRUCTURES, STRUCTURE_ORDER } from '../data/passages';
import type { SoundDesk } from '../audio';
import type { DeskEvents } from '../scenes/DeskScene';
import type {
  ActiveSnippet,
  GameScreen,
  GameStateSnapshot,
  PassageSnippet,
  SaveData,
  StructureId,
} from '../types';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  bestCoins: 0,
  bestIssue: 1,
  totalPublished: 0,
};

const SAVE_KEY = 'signal_word_press_v1';

interface TokenSegment {
  text: string;
  phraseIndex: number; // -1 if normal word, >=0 if part of a signal phrase
  isWord: boolean;
}

function getRoundDuration(issue: number): number {
  // Press deadline speeds up (shorter clock) each issue
  return Math.max(36, 76 - (issue - 1) * 7);
}

function shuffle<T>(items: T[]): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function tokenizePassage(snippet: PassageSnippet): TokenSegment[] {
  const text = snippet.text;
  const lower = text.toLowerCase();
  const spans: Array<{ start: number; end: number; phraseIndex: number }> = [];

  snippet.signalPhrases.forEach((phrase, idx) => {
    const pLower = phrase.toLowerCase();
    let searchFrom = 0;
    while (searchFrom < lower.length) {
      const pos = lower.indexOf(pLower, searchFrom);
      if (pos === -1) break;
      const before = pos === 0 ? ' ' : lower[pos - 1];
      const after = pos + pLower.length >= lower.length ? ' ' : lower[pos + pLower.length];
      const boundaryBefore = !/[a-z0-9]/i.test(before);
      const boundaryAfter = !/[a-z0-9]/i.test(after);
      if (boundaryBefore && boundaryAfter) {
        const overlaps = spans.some((s) => !(pos + pLower.length <= s.start || pos >= s.end));
        if (!overlaps) {
          spans.push({ start: pos, end: pos + pLower.length, phraseIndex: idx });
          break;
        }
      }
      searchFrom = pos + 1;
    }
  });

  spans.sort((a, b) => a.start - b.start);

  const segments: TokenSegment[] = [];
  let cursor = 0;

  const pushPlainText = (chunk: string) => {
    const parts = chunk.split(/(\s+)/);
    for (const part of parts) {
      if (!part) continue;
      if (/^\s+$/.test(part)) {
        segments.push({ text: part, phraseIndex: -1, isWord: false });
      } else {
        segments.push({ text: part, phraseIndex: -1, isWord: true });
      }
    }
  };

  for (const span of spans) {
    if (span.start > cursor) {
      pushPlainText(text.slice(cursor, span.start));
    }
    segments.push({
      text: text.slice(span.start, span.end),
      phraseIndex: span.phraseIndex,
      isWord: true,
    });
    cursor = span.end;
  }

  if (cursor < text.length) {
    pushPlainText(text.slice(cursor));
  }

  return segments;
}

function getOrganizerSvg(id: StructureId): string {
  switch (id) {
    case 'chronological':
      return `<svg class="org-svg" viewBox="0 0 180 42" aria-hidden="true">
        <line x1="20" y1="21" x2="160" y2="21" stroke="currentColor" stroke-width="2.5" stroke-dasharray="4 3" opacity="0.45"/>
        <circle cx="24" cy="21" r="11" fill="currentColor" opacity="0.16" stroke="currentColor" stroke-width="2"/>
        <text x="24" y="25" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor">1</text>
        <path d="M44 21 H68 M63 16 L69 21 L63 26" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="90" cy="21" r="11" fill="currentColor" opacity="0.16" stroke="currentColor" stroke-width="2"/>
        <text x="90" y="25" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor">2</text>
        <path d="M110 21 H134 M129 16 L135 21 L129 26" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/>
        <circle cx="156" cy="21" r="11" fill="currentColor" opacity="0.16" stroke="currentColor" stroke-width="2"/>
        <text x="156" y="25" text-anchor="middle" font-size="11" font-weight="700" fill="currentColor">3</text>
      </svg>`;
    case 'cause_effect':
      return `<svg class="org-svg" viewBox="0 0 180 42" aria-hidden="true">
        <rect x="8" y="7" width="60" height="28" rx="6" fill="currentColor" opacity="0.14" stroke="currentColor" stroke-width="2"/>
        <text x="38" y="24" text-anchor="middle" font-size="9.5" font-weight="700" fill="currentColor">CAUSE</text>
        <path d="M74 21 H104 M98 15 L105 21 L98 27" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>
        <rect x="112" y="7" width="60" height="28" rx="6" fill="currentColor" opacity="0.14" stroke="currentColor" stroke-width="2"/>
        <text x="142" y="24" text-anchor="middle" font-size="9.5" font-weight="700" fill="currentColor">EFFECT</text>
      </svg>`;
    case 'compare_contrast':
      return `<svg class="org-svg" viewBox="0 0 180 42" aria-hidden="true">
        <circle cx="72" cy="21" r="17" fill="currentColor" opacity="0.14" stroke="currentColor" stroke-width="2"/>
        <circle cx="108" cy="21" r="17" fill="currentColor" opacity="0.14" stroke="currentColor" stroke-width="2"/>
        <text x="58" y="24" text-anchor="middle" font-size="9" font-weight="700" fill="currentColor">A</text>
        <text x="90" y="24" text-anchor="middle" font-size="8.5" font-weight="700" fill="currentColor">BOTH</text>
        <text x="122" y="24" text-anchor="middle" font-size="9" font-weight="700" fill="currentColor">B</text>
      </svg>`;
    case 'problem_solution':
      return `<svg class="org-svg" viewBox="0 0 180 42" aria-hidden="true">
        <rect x="8" y="7" width="62" height="28" rx="6" fill="currentColor" opacity="0.14" stroke="currentColor" stroke-width="2" stroke-dasharray="4 2"/>
        <text x="39" y="24" text-anchor="middle" font-size="9" font-weight="700" fill="currentColor">PROBLEM</text>
        <path d="M76 21 H102 M96 15 L103 21 L96 27" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"/>
        <rect x="108" y="7" width="64" height="28" rx="6" fill="currentColor" opacity="0.18" stroke="currentColor" stroke-width="2"/>
        <text x="140" y="24" text-anchor="middle" font-size="9" font-weight="700" fill="currentColor">SOLUTION</text>
      </svg>`;
  }
}

export class WorkspaceController {
  private bus: EventEmitter<DeskEvents>;
  private sound: SoundDesk;
  private root: HTMLElement;

  // Game state
  private screen: GameScreen = 'title';
  private coins = 0;
  private issue = 1;
  private timeLeft = 76;
  private roundDuration = 76;
  private lastWholeSecond = 76;
  private articlesPlacedTotal = 0;
  private signalWordsFound = 0;
  private breakingPublished = 0;
  private streak = 0;
  private publishingTimer = 0;
  private hintTimer = 0;
  private saveData: SaveData = { ...DEFAULT_SAVE };
  private usedIds = new Set<string>();

  // Round deck
  private queue: ActiveSnippet[] = [];
  private activeIndex = 0;
  private placedMap: Partial<Record<StructureId, ActiveSnippet>> = {};

  // Drag / highlight state
  private isSwipingHighlight = false;
  private dragState: {
    pointerId: number;
    cardEl: HTMLElement;
    ghostEl: HTMLElement;
    offsetX: number;
    offsetY: number;
    hoveredStructure: StructureId | null;
  } | null = null;

  // DOM references
  private titleOverlay!: HTMLElement;
  private gameoverOverlay!: HTMLElement;
  private hudBar!: HTMLElement;
  private workspaceEl!: HTMLElement;
  private hudIssueEl!: HTMLElement;
  private hudTimerEl!: HTMLElement;
  private hudTimerFillEl!: HTMLElement;
  private hudCoinsEl!: HTMLElement;
  private hudMuteBtn!: HTMLButtonElement;
  private titleBestEl!: HTMLElement;
  private traySlotEl!: HTMLElement;
  private queueCountEl!: HTMLElement;
  private spreadIssueLabelEl!: HTMLElement;
  private hintToastEl!: HTMLElement;
  private vfxLayerEl!: HTMLElement;
  private frameEls = new Map<StructureId, HTMLElement>();
  private unsubscribeAutoSave?: () => void;

  constructor(root: HTMLElement, bus: EventEmitter<DeskEvents>, sound: SoundDesk) {
    this.root = root;
    this.bus = bus;
    this.sound = sound;

    this.buildDom();
    this.bindGlobalEvents();
    this.hydrateSave();

    this.bus.on('deskStep', (dt) => this.step(dt));
  }

  private async hydrateSave(): Promise<void> {
    const loaded = await loadState<Partial<SaveData>>(SAVE_KEY, DEFAULT_SAVE);
    this.saveData = {
      schemaVersion: 1,
      bestCoins: Number.isFinite(loaded?.bestCoins) ? Number(loaded.bestCoins) : 0,
      bestIssue: Number.isFinite(loaded?.bestIssue) ? Math.max(1, Number(loaded.bestIssue)) : 1,
      totalPublished: Number.isFinite(loaded?.totalPublished) ? Number(loaded.totalPublished) : 0,
    };
    this.updateTitleBestBadge();

    this.unsubscribeAutoSave = registerAutoSave(
      () => ({
        [SAVE_KEY]: this.buildSaveSnapshot(),
      }),
      { intervalMs: 12000 }
    );
  }

  private buildSaveSnapshot(): SaveData {
    return {
      schemaVersion: 1,
      bestCoins: Math.max(this.saveData.bestCoins, this.coins),
      bestIssue: Math.max(this.saveData.bestIssue, this.issue),
      totalPublished: this.saveData.totalPublished,
    };
  }

  private persistSave(): void {
    this.saveData = this.buildSaveSnapshot();
    void saveState(SAVE_KEY, this.saveData);
    this.updateTitleBestBadge();
  }

  private updateTitleBestBadge(): void {
    if (!this.titleBestEl) return;
    if (this.saveData.bestCoins > 0) {
      this.titleBestEl.textContent = `BEST RECORD: ${this.saveData.bestCoins} COINS • ISSUE #${this.saveData.bestIssue}`;
      this.titleBestEl.hidden = false;
    } else {
      this.titleBestEl.hidden = true;
    }
  }

  private buildDom(): void {
    const isTouch = window.matchMedia('(pointer: coarse)').matches;
    const step1Text = isTouch ? 'Tap or swipe signal words' : 'Click or drag across signal words';
    const step2Text = isTouch ? 'Drag card (or tap frame) to snap' : 'Drag card onto its matching frame';

    this.root.innerHTML = `
      <header class="hud-bar" id="hud-bar" hidden>
        <div class="hud-left">
          <div class="masthead-pill">
            <span class="masthead-dot"></span>
            <span class="masthead-title">SIGNAL WORD PRESS</span>
            <span class="masthead-issue" id="hud-issue">ISSUE #1</span>
          </div>
        </div>
        <div class="hud-center">
          <div class="deadline-box" id="deadline-box">
            <div class="deadline-row">
              <span class="deadline-label">PRESS DEADLINE</span>
              <span class="deadline-time" id="hud-timer">01:16</span>
            </div>
            <div class="deadline-track">
              <div class="deadline-fill" id="hud-timer-fill"></div>
            </div>
          </div>
        </div>
        <div class="hud-right">
          <div class="coin-pill" id="coin-pill" aria-label="Coins">
            <img src="assets/sprites/coin.png" alt="" class="coin-icon" />
            <span id="hud-coins">0</span>
          </div>
          <button class="mute-btn" id="hud-mute" type="button" aria-label="Toggle sound" title="Mute / Unmute (M)">🔊</button>
        </div>
      </header>

      <main class="workspace" id="workspace" hidden>
        <section class="conveyor-column" aria-label="Incoming Articles Conveyor">
          <div class="conveyor-header">
            <span class="conveyor-title">INCOMING COPY TRAY</span>
            <span class="queue-badge" id="queue-count">4 LEFT</span>
          </div>
          <div class="conveyor-belt">
            <div class="belt-rollers"></div>
            <div class="tray-slot" id="tray-slot"></div>
            <div class="belt-rollers"></div>
          </div>
        </section>

        <section class="spread-column" aria-label="Double-Page Magazine Spread">
          <div class="magazine-spread">
            <div class="spread-topbar">
              <span class="spread-kicker">KIDS SCIENCE WEEKLY</span>
              <span class="spread-issue-label" id="spread-issue-label">DOUBLE-PAGE SPREAD • ISSUE #1</span>
              <span class="spread-pages">PAGES 12–13</span>
            </div>
            <div class="spread-grid" id="spread-grid"></div>
            <div class="spread-spine" aria-hidden="true"></div>
          </div>
          <div class="hint-toast" id="hint-toast" hidden role="status" aria-live="polite"></div>
        </section>
      </main>

      <section class="overlay title-overlay" id="title-overlay">
        <div class="editorial-card title-card">
          <div class="title-kicker">KIDS SCIENCE MAGAZINE DESK • GRADES 3–5</div>
          <h1 class="title-heading">SIGNAL WORD PRESS</h1>
          <p class="title-subtitle">
            Highlight the clue words in each science brief and snap it into the matching graphic organizer before the press deadline!
          </p>
          <div class="title-steps">
            <div class="step-chip"><span class="step-num">1</span><span>${step1Text}</span></div>
            <div class="step-chip"><span class="step-num">2</span><span>${step2Text}</span></div>
            <div class="step-chip breaking-chip"><span class="step-num">⚡</span><span>Late-Edition Briefs = 2× Coins!</span></div>
          </div>
          <div class="title-best" id="title-best" hidden></div>
          <button class="primary-cta" id="start-btn" type="button">START PRESS</button>
        </div>
      </section>

      <section class="overlay gameover-overlay" id="gameover-overlay" hidden>
        <div class="editorial-card summary-card">
          <div class="summary-kicker">DEADLINE REACHED • EDITION WRAPPED</div>
          <h2 class="summary-heading">PRESS RUN COMPLETE!</h2>
          <div class="summary-stats">
            <div class="stat-box">
              <span class="stat-label">TOTAL COINS</span>
              <span class="stat-val accent-gold" id="sum-coins">0</span>
            </div>
            <div class="stat-box">
              <span class="stat-label">ISSUES PUBLISHED</span>
              <span class="stat-val accent-green" id="sum-issues">0</span>
            </div>
            <div class="stat-box">
              <span class="stat-label">ARTICLES PLACED</span>
              <span class="stat-val" id="sum-articles">0</span>
            </div>
            <div class="stat-box">
              <span class="stat-label">SIGNALS FOUND</span>
              <span class="stat-val accent-yellow" id="sum-signals">0</span>
            </div>
          </div>
          <div class="summary-best" id="sum-best">BEST RECORD: 0 COINS</div>
          <button class="primary-cta" id="play-again-btn" type="button">PLAY AGAIN</button>
        </div>
      </section>

      <div class="vfx-layer" id="vfx-layer">
        <img id="published-stamp-img" src="assets/sprites/stamp_published.png" alt="PUBLISHED!" class="published-stamp-overlay" hidden />
      </div>
    `;

    this.titleOverlay = this.root.querySelector('#title-overlay')!;
    this.gameoverOverlay = this.root.querySelector('#gameover-overlay')!;
    this.hudBar = this.root.querySelector('#hud-bar')!;
    this.workspaceEl = this.root.querySelector('#workspace')!;
    this.hudIssueEl = this.root.querySelector('#hud-issue')!;
    this.hudTimerEl = this.root.querySelector('#hud-timer')!;
    this.hudTimerFillEl = this.root.querySelector('#hud-timer-fill')!;
    this.hudCoinsEl = this.root.querySelector('#hud-coins')!;
    this.hudMuteBtn = this.root.querySelector('#hud-mute')!;
    this.titleBestEl = this.root.querySelector('#title-best')!;
    this.traySlotEl = this.root.querySelector('#tray-slot')!;
    this.queueCountEl = this.root.querySelector('#queue-count')!;
    this.spreadIssueLabelEl = this.root.querySelector('#spread-issue-label')!;
    this.hintToastEl = this.root.querySelector('#hint-toast')!;
    this.vfxLayerEl = this.root.querySelector('#vfx-layer')!;

    // Build the 4 graphic organizer frames
    const grid = this.root.querySelector('#spread-grid')!;
    for (const id of STRUCTURE_ORDER) {
      const meta = STRUCTURES[id];
      const frame = document.createElement('div');
      frame.className = `organizer-frame frame-${id}`;
      frame.dataset.structure = id;
      frame.style.setProperty('--accent', meta.accent);
      frame.style.setProperty('--accent-light', meta.accentLight);
      frame.innerHTML = `
        <div class="frame-header">
          <span class="frame-title">${meta.label}</span>
          <span class="frame-cue">${meta.cue}</span>
        </div>
        <div class="frame-body" data-frame-body="${id}">
          ${getOrganizerSvg(id)}
          <div class="frame-drop-hint">Drop ${meta.shortLabel} article here</div>
        </div>
      `;
      // Tap-to-place convenience (especially helpful on mobile phones!)
      frame.addEventListener('click', () => {
        if (this.screen !== 'playing' || this.dragState) return;
        const active = this.getActiveSnippet();
        if (!active || this.placedMap[id]) return;
        this.attemptPlace(id, frame);
      });
      grid.appendChild(frame);
      this.frameEls.set(id, frame);
    }

    // Buttons
    const startBtn = this.root.querySelector('#start-btn') as HTMLButtonElement;
    startBtn.addEventListener('click', () => this.startGame());

    const playAgainBtn = this.root.querySelector('#play-again-btn') as HTMLButtonElement;
    playAgainBtn.addEventListener('click', () => this.startGame());

    this.hudMuteBtn.addEventListener('click', () => {
      const muted = this.sound.toggleMute();
      this.hudMuteBtn.textContent = muted ? '🔇' : '🔊';
    });
  }

  private bindGlobalEvents(): void {
    window.addEventListener('pointerup', () => {
      this.isSwipingHighlight = false;
    });

    window.addEventListener('pointermove', (e) => {
      if (this.dragState && e.pointerId === this.dragState.pointerId) {
        this.handleDragMove(e);
      }
    });

    window.addEventListener('pointerup', (e) => {
      if (this.dragState && e.pointerId === this.dragState.pointerId) {
        this.handleDragEnd(e);
      }
    });

    window.addEventListener('pointercancel', (e) => {
      if (this.dragState && e.pointerId === this.dragState.pointerId) {
        this.cancelDrag();
      }
    });

    window.addEventListener('keydown', (e) => {
      if (e.key === 'm' || e.key === 'M') {
        const muted = this.sound.toggleMute();
        this.hudMuteBtn.textContent = muted ? '🔇' : '🔊';
        return;
      }
      if (this.screen === 'title' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.startGame();
        return;
      }
      if (this.screen === 'gameover' && (e.key === 'Enter' || e.key === ' ')) {
        e.preventDefault();
        this.startGame();
        return;
      }
      if (this.screen === 'playing') {
        const idx = Number(e.key) - 1;
        if (idx >= 0 && idx < STRUCTURE_ORDER.length) {
          const targetId = STRUCTURE_ORDER[idx];
          const frame = this.frameEls.get(targetId);
          if (frame) this.attemptPlace(targetId, frame);
        }
      }
    });
  }

  startGame(): void {
    this.sound.unlockAndStartBgm();
    this.hudMuteBtn.textContent = this.sound.isMuted() ? '🔇' : '🔊';

    this.coins = 0;
    this.issue = 1;
    this.articlesPlacedTotal = 0;
    this.signalWordsFound = 0;
    this.breakingPublished = 0;
    this.streak = 0;
    this.usedIds.clear();

    this.titleOverlay.hidden = true;
    this.gameoverOverlay.hidden = true;
    this.hudBar.hidden = false;
    this.workspaceEl.hidden = false;

    this.startIssue(1);
  }

  private startIssue(issueNum: number): void {
    this.issue = issueNum;
    this.screen = 'playing';
    this.roundDuration = getRoundDuration(issueNum);
    this.timeLeft = this.roundDuration;
    this.lastWholeSecond = Math.ceil(this.timeLeft);
    this.placedMap = {};
    this.hideHint();

    // Pick 1 passage per structure (4 total for the double-page spread)
    const picked: ActiveSnippet[] = [];
    const breakingSlotIndex = issueNum === 1 ? 2 : Math.floor(Math.random() * 4);
    const secondBreakingSlot = issueNum >= 3 ? (breakingSlotIndex + 2) % 4 : -1;

    const order = shuffle(STRUCTURE_ORDER);
    order.forEach((structureId, idx) => {
      let pool = PASSAGES.filter((p) => p.structure === structureId && !this.usedIds.has(p.id));
      if (pool.length === 0) {
        // Reset used pool for this structure
        PASSAGES.filter((p) => p.structure === structureId).forEach((p) => this.usedIds.delete(p.id));
        pool = PASSAGES.filter((p) => p.structure === structureId);
      }
      const chosen = pool[Math.floor(Math.random() * pool.length)];
      this.usedIds.add(chosen.id);

      picked.push({
        snippet: chosen,
        isBreaking: idx === breakingSlotIndex || idx === secondBreakingSlot,
        highlightedPhraseIndices: [],
        placed: false,
      });
    });

    this.queue = picked;
    this.activeIndex = 0;

    this.resetFramesVisual();
    this.renderActiveCard();
    this.updateHud();

    if (this.queue[0]?.isBreaking) {
      this.sound.playBreaking();
    }
  }

  private getActiveSnippet(): ActiveSnippet | null {
    if (this.activeIndex < 0 || this.activeIndex >= this.queue.length) return null;
    const item = this.queue[this.activeIndex];
    return item && !item.placed ? item : null;
  }

  private resetFramesVisual(): void {
    for (const id of STRUCTURE_ORDER) {
      const frame = this.frameEls.get(id);
      if (!frame) continue;
      const meta = STRUCTURES[id];
      frame.classList.remove('filled', 'drop-hover', 'wrong-flash');
      const body = frame.querySelector(`[data-frame-body="${id}"]`) as HTMLElement;
      if (body) {
        body.innerHTML = `
          ${getOrganizerSvg(id)}
          <div class="frame-drop-hint">Drop ${meta.shortLabel} article here</div>
        `;
      }
    }
  }

  private renderActiveCard(): void {
    const active = this.getActiveSnippet();
    const remaining = this.queue.filter((q) => !q.placed).length;
    this.queueCountEl.textContent = `${remaining} LEFT`;

    if (!active) {
      this.traySlotEl.innerHTML = `
        <div class="tray-empty">
          <div class="tray-empty-icon">📰</div>
          <div class="tray-empty-text">SPREAD READY FOR PRESS!</div>
        </div>
      `;
      return;
    }

    const { snippet, isBreaking, highlightedPhraseIndices } = active;
    const segments = tokenizePassage(snippet);

    const card = document.createElement('article');
    card.className = `snippet-card${isBreaking ? ' is-breaking' : ''}`;
    card.dataset.snippetId = snippet.id;

    const headerBanner = isBreaking
      ? `<div class="breaking-ribbon">⚡ LATE EDITION • BREAKING NEWS • 2× COINS</div>`
      : '';

    const tokensHtml = segments
      .map((seg, i) => {
        if (!seg.isWord) return seg.text;
        const isHit = seg.phraseIndex >= 0 && highlightedPhraseIndices.includes(seg.phraseIndex);
        return `<span class="word-token${isHit ? ' is-highlighted' : ''}" data-seg="${i}" data-phrase="${seg.phraseIndex}">${seg.text}</span>`;
      })
      .join('');

    const hasSignal = highlightedPhraseIndices.length > 0;
    const promptText = hasSignal
      ? `✓ ${highlightedPhraseIndices.length}/${snippet.signalPhrases.length} signal highlighted — drag card to spread!`
      : '🖍 Tap or swipe signal words, then drag card →';

    card.innerHTML = `
      ${headerBanner}
      <div class="card-drag-bar" data-drag-handle="true">
        <span class="card-cat">${snippet.category}</span>
        <span class="drag-pill">☰ DRAG TO SPREAD</span>
      </div>
      <h3 class="card-title" data-drag-handle="true">${snippet.title}</h3>
      <p class="card-passage" id="active-passage">${tokensHtml}</p>
      <div class="card-footer${hasSignal ? ' ready' : ''}" id="card-footer" data-drag-handle="true">
        ${promptText}
      </div>
    `;

    // Word highlighting listeners (click/tap OR drag-swipe across words)
    const passageEl = card.querySelector('#active-passage') as HTMLElement;
    const handleTokenInteract = (target: EventTarget | null) => {
      if (!(target instanceof HTMLElement)) return;
      const token = target.closest('.word-token') as HTMLElement | null;
      if (!token) return;
      const phraseIdx = Number(token.dataset.phrase);
      if (phraseIdx >= 0) {
        this.highlightSignalPhrase(active, phraseIdx, token, card);
      } else if (!token.classList.contains('soft-miss')) {
        token.classList.add('soft-miss');
        window.setTimeout(() => token.classList.remove('soft-miss'), 420);
      }
    };

    passageEl.addEventListener('pointerdown', (e) => {
      e.stopPropagation();
      this.sound.unlockAndStartBgm();
      this.isSwipingHighlight = true;
      handleTokenInteract(e.target);
    });

    passageEl.addEventListener('pointermove', (e) => {
      if (!this.isSwipingHighlight) return;
      const el = document.elementFromPoint(e.clientX, e.clientY);
      handleTokenInteract(el);
    });

    // Drag-and-drop listeners on drag bar, title, footer, or card border
    card.addEventListener('pointerdown', (e) => {
      if ((e.target as HTMLElement)?.closest('#active-passage')) return;
      if (this.screen !== 'playing') return;
      e.preventDefault();
      this.sound.unlockAndStartBgm();
      this.startDrag(e, card);
    });

    this.traySlotEl.innerHTML = '';
    this.traySlotEl.appendChild(card);

    // Subtle slide-in animation from conveyor
    card.classList.add('card-enter');
    window.setTimeout(() => card.classList.remove('card-enter'), 260);
  }

  private highlightSignalPhrase(
    active: ActiveSnippet,
    phraseIdx: number,
    tokenEl: HTMLElement,
    cardEl: HTMLElement
  ): void {
    if (active.highlightedPhraseIndices.includes(phraseIdx)) return;

    active.highlightedPhraseIndices.push(phraseIdx);
    this.signalWordsFound++;

    const bonus = active.isBreaking ? 10 : 5;
    this.addCoins(bonus);
    this.sound.playHighlight();
    this.bus.emit('highlightPop');

    // Highlight matching token(s)
    cardEl
      .querySelectorAll(`.word-token[data-phrase="${phraseIdx}"]`)
      .forEach((el) => el.classList.add('is-highlighted'));

    // Tiny floating +5 pop
    const pop = document.createElement('span');
    pop.className = 'signal-pop';
    pop.textContent = `+${bonus}`;
    tokenEl.appendChild(pop);
    window.setTimeout(() => pop.remove(), 650);

    const footer = cardEl.querySelector('#card-footer');
    if (footer) {
      footer.classList.add('ready');
      footer.textContent = `✓ ${active.highlightedPhraseIndices.length}/${active.snippet.signalPhrases.length} signal highlighted — drag card to spread!`;
    }
  }

  private startDrag(e: PointerEvent, cardEl: HTMLElement): void {
    this.sound.playPickup();
    const rect = cardEl.getBoundingClientRect();
    const ghost = cardEl.cloneNode(true) as HTMLElement;
    ghost.className = `${cardEl.className} drag-ghost`;
    ghost.style.width = `${rect.width}px`;
    ghost.style.left = `${rect.left}px`;
    ghost.style.top = `${rect.top}px`;
    document.body.appendChild(ghost);

    cardEl.classList.add('is-dragging-source');

    this.dragState = {
      pointerId: e.pointerId,
      cardEl,
      ghostEl: ghost,
      offsetX: e.clientX - rect.left,
      offsetY: e.clientY - rect.top,
      hoveredStructure: null,
    };
  }

  private handleDragMove(e: PointerEvent): void {
    if (!this.dragState) return;
    const { ghostEl, offsetX, offsetY } = this.dragState;
    ghostEl.style.left = `${e.clientX - offsetX}px`;
    ghostEl.style.top = `${e.clientY - offsetY}px`;

    // Hit-test organizer frames
    let found: StructureId | null = null;
    for (const [id, frame] of this.frameEls.entries()) {
      if (this.placedMap[id]) {
        frame.classList.remove('drop-hover');
        continue;
      }
      const r = frame.getBoundingClientRect();
      const inside = e.clientX >= r.left && e.clientX <= r.right && e.clientY >= r.top && e.clientY <= r.bottom;
      frame.classList.toggle('drop-hover', inside);
      if (inside) found = id;
    }
    this.dragState.hoveredStructure = found;
  }

  private handleDragEnd(_e: PointerEvent): void {
    if (!this.dragState) return;
    const { cardEl, ghostEl, hoveredStructure } = this.dragState;
    this.dragState = null;

    for (const frame of this.frameEls.values()) {
      frame.classList.remove('drop-hover');
    }
    ghostEl.remove();
    cardEl.classList.remove('is-dragging-source');

    if (hoveredStructure) {
      const frame = this.frameEls.get(hoveredStructure);
      if (frame) {
        this.attemptPlace(hoveredStructure, frame);
      }
    }
  }

  private cancelDrag(): void {
    if (!this.dragState) return;
    this.dragState.ghostEl.remove();
    this.dragState.cardEl.classList.remove('is-dragging-source');
    for (const frame of this.frameEls.values()) {
      frame.classList.remove('drop-hover');
    }
    this.dragState = null;
  }

  attemptPlace(targetStructure: StructureId, frameEl?: HTMLElement): boolean {
    if (this.screen !== 'playing') return false;
    const active = this.getActiveSnippet();
    if (!active) return false;
    if (this.placedMap[targetStructure]) return false;

    const frame = frameEl ?? this.frameEls.get(targetStructure);

    if (active.snippet.structure === targetStructure) {
      // CORRECT FRAME!
      active.placed = true;
      this.placedMap[targetStructure] = active;
      this.articlesPlacedTotal++;
      this.streak++;
      if (active.isBreaking) this.breakingPublished++;

      // Auto-mark any missed signal phrases for visual clarity on the published spread
      const baseCoins = active.isBreaking ? 50 : 25;
      const signalBonus = active.highlightedPhraseIndices.length > 0 ? (active.isBreaking ? 20 : 10) : 0;
      const gained = baseCoins + signalBonus;
      this.addCoins(gained);

      this.sound.playSnap();
      this.hideHint();

      if (frame) {
        this.fillFrameWithArticle(frame, active, gained);
        const r = frame.getBoundingClientRect();
        const cx = r.left + r.width * 0.5;
        const cy = r.top + r.height * 0.5;
        const nx = cx / Math.max(window.innerWidth, 1);
        const ny = cy / Math.max(window.innerHeight, 1);
        this.bus.emit('snapBurst', nx, ny, STRUCTURES[targetStructure].accent);
        this.bus.emit('coinFly', active.isBreaking ? 6 : 3, nx, ny);
        this.spawnDomCoins(active.isBreaking ? 6 : 3, cx, cy);
      }

      // Advance to next snippet or publish spread
      this.activeIndex++;
      const allPlaced = Object.keys(this.placedMap).length >= STRUCTURE_ORDER.length;
      if (allPlaced) {
        this.triggerPublishSpread();
      } else {
        this.renderActiveCard();
        const next = this.getActiveSnippet();
        if (next?.isBreaking) {
          this.sound.playBreaking();
        }
      }
      this.updateHud();
      return true;
    } else {
      // WRONG FRAME -> Instant bounce-back + gentle correction hint!
      this.streak = 0;
      this.sound.playBounce();

      if (frame) {
        frame.classList.remove('wrong-flash');
        void frame.offsetWidth;
        frame.classList.add('wrong-flash');
        window.setTimeout(() => frame.classList.remove('wrong-flash'), 450);
      }

      const activeCard = this.traySlotEl.querySelector('.snippet-card');
      if (activeCard) {
        activeCard.classList.remove('bounce-back');
        void (activeCard as HTMLElement).offsetWidth;
        activeCard.classList.add('bounce-back');
        window.setTimeout(() => activeCard.classList.remove('bounce-back'), 480);
      }

      this.showHint(`💡 ${active.snippet.hint}`);
      return false;
    }
  }

  private fillFrameWithArticle(frame: HTMLElement, active: ActiveSnippet, gainedCoins: number): void {
    const id = active.snippet.structure;
    frame.classList.add('filled');
    const body = frame.querySelector(`[data-frame-body="${id}"]`) as HTMLElement;
    if (!body) return;

    const segments = tokenizePassage(active.snippet);
    const previewHtml = segments
      .map((seg) =>
        seg.phraseIndex >= 0 ? `<mark class="mini-mark">${seg.text}</mark>` : seg.text
      )
      .join('');

    body.innerHTML = `
      <div class="placed-article">
        <div class="placed-top">
          <span class="placed-title">${active.snippet.title}</span>
          <span class="placed-badge">${active.isBreaking ? '⚡ 2× ' : ''}+${gainedCoins}</span>
        </div>
        <p class="placed-copy">${previewHtml}</p>
      </div>
    `;
  }

  private triggerPublishSpread(): void {
    this.screen = 'publishing';
    this.publishingTimer = 1.65;
    this.saveData.totalPublished++;

    const hadBreaking = this.queue.some((q) => q.isBreaking);
    const spreadBonus = 40 + this.issue * 10;
    this.addCoins(spreadBonus);
    this.persistSave();

    this.renderActiveCard();
    this.sound.playStamp();
    window.setTimeout(() => this.sound.playCoins(), 160);
    this.bus.emit('stampSlam', hadBreaking);
    this.spawnDomStampSlam(hadBreaking);
  }

  private spawnDomStampSlam(hadBreaking: boolean): void {
    const spreadEl = this.root.querySelector('.magazine-spread') as HTMLElement | null;
    const rect = spreadEl?.getBoundingClientRect();
    const cx = rect ? rect.left + rect.width * 0.5 : window.innerWidth * 0.64;
    const cy = rect ? rect.top + rect.height * 0.52 : window.innerHeight * 0.54;

    const stamp = this.vfxLayerEl.querySelector('#published-stamp-img') as HTMLElement | null;
    if (stamp) {
      stamp.hidden = false;
      stamp.style.left = `${cx}px`;
      stamp.style.top = `${cy}px`;
      stamp.classList.remove('is-slamming');
      void stamp.offsetWidth;
      stamp.classList.add('is-slamming');
      window.setTimeout(() => {
        stamp.hidden = true;
        stamp.classList.remove('is-slamming');
      }, 1580);
    }

    // Desk thump shake right when stamp impacts (~150ms)
    window.setTimeout(() => {
      this.workspaceEl.classList.remove('desk-thump');
      void this.workspaceEl.offsetWidth;
      this.workspaceEl.classList.add('desk-thump');
      window.setTimeout(() => this.workspaceEl.classList.remove('desk-thump'), 300);
      this.spawnDomCoins(hadBreaking ? 10 : 7, cx, cy);
    }, 150);
  }

  private spawnDomCoins(count: number, startX: number, startY: number): void {
    const coinPill = this.root.querySelector('#coin-pill') as HTMLElement | null;
    const targetRect = coinPill?.getBoundingClientRect();
    const tx = targetRect ? targetRect.left + targetRect.width * 0.5 : window.innerWidth - 130;
    const ty = targetRect ? targetRect.top + targetRect.height * 0.5 : 28;

    for (let i = 0; i < count; i++) {
      const coin = document.createElement('img');
      coin.src = 'assets/sprites/coin.png';
      coin.alt = '';
      coin.className = 'flying-coin';
      const jitterX = (Math.random() - 0.5) * 64;
      const jitterY = (Math.random() - 0.5) * 44;
      const sx = startX + jitterX;
      const sy = startY + jitterY;
      coin.style.left = `${sx - 14}px`;
      coin.style.top = `${sy - 14}px`;
      this.vfxLayerEl.appendChild(coin);

      const dx = tx - sx;
      const dy = ty - sy;
      const delay = i * 50;

      if (typeof coin.animate === 'function') {
        coin.animate(
          [
            { transform: 'translate(0px, 0px) scale(0.5) rotate(0deg)', opacity: 0.9 },
            {
              transform: `translate(${dx * 0.45}px, ${dy * 0.45 - 48}px) scale(1.1) rotate(180deg)`,
              opacity: 1,
              offset: 0.45,
            },
            { transform: `translate(${dx}px, ${dy}px) scale(0.55) rotate(360deg)`, opacity: 0 },
          ],
          {
            duration: 620,
            delay,
            easing: 'cubic-bezier(0.22, 0.8, 0.36, 1)',
            fill: 'forwards',
          }
        );
      }
      window.setTimeout(() => coin.remove(), 700 + delay);
    }
  }

  private showHint(message: string): void {
    this.hintToastEl.textContent = message;
    this.hintToastEl.hidden = false;
    this.hintTimer = 4.6;
  }

  private hideHint(): void {
    this.hintToastEl.hidden = true;
    this.hintTimer = 0;
  }

  private addCoins(amount: number): void {
    this.coins += amount;
    this.hudCoinsEl.textContent = String(this.coins);
    const pill = this.root.querySelector('#coin-pill');
    if (pill) {
      pill.classList.remove('coin-pop');
      void (pill as HTMLElement).offsetWidth;
      pill.classList.add('coin-pop');
    }
  }

  private updateHud(): void {
    this.hudIssueEl.textContent = `ISSUE #${this.issue}`;
    this.spreadIssueLabelEl.textContent = `DOUBLE-PAGE SPREAD • ISSUE #${this.issue}`;
    this.hudCoinsEl.textContent = String(this.coins);

    const secs = Math.max(0, Math.ceil(this.timeLeft));
    const mm = Math.floor(secs / 60);
    const ss = secs % 60;
    this.hudTimerEl.textContent = `${String(mm).padStart(2, '0')}:${String(ss).padStart(2, '0')}`;

    const pct = Math.max(0, Math.min(100, (this.timeLeft / this.roundDuration) * 100));
    this.hudTimerFillEl.style.width = `${pct}%`;

    const box = this.root.querySelector('#deadline-box');
    if (box) {
      box.classList.toggle('is-warn', secs <= 20 && secs > 10);
      box.classList.toggle('is-urgent', secs <= 10);
    }
  }

  step(dt: number): void {
    if (this.hintTimer > 0) {
      this.hintTimer -= dt;
      if (this.hintTimer <= 0) {
        this.hideHint();
      }
    }

    if (this.screen === 'publishing') {
      this.publishingTimer -= dt;
      if (this.publishingTimer <= 0) {
        this.startIssue(this.issue + 1);
      }
      return;
    }

    if (this.screen !== 'playing') return;

    this.timeLeft = Math.max(0, this.timeLeft - dt);
    const whole = Math.ceil(this.timeLeft);
    if (whole < this.lastWholeSecond) {
      this.lastWholeSecond = whole;
      if (whole > 0 && whole <= 12) {
        this.sound.playTick(whole <= 6);
      } else if (whole > 12 && whole % 5 === 0) {
        this.sound.playTick(false);
      }
    }

    this.updateHud();

    if (this.timeLeft <= 0) {
      this.triggerGameOver();
    }
  }

  private triggerGameOver(): void {
    this.cancelDrag();
    this.screen = 'gameover';
    this.hideHint();
    this.persistSave();
    this.sound.playGameOver();

    const issuesPublished = Math.max(0, this.issue - 1);
    (this.root.querySelector('#sum-coins') as HTMLElement).textContent = String(this.coins);
    (this.root.querySelector('#sum-issues') as HTMLElement).textContent = String(issuesPublished);
    (this.root.querySelector('#sum-articles') as HTMLElement).textContent = String(this.articlesPlacedTotal);
    (this.root.querySelector('#sum-signals') as HTMLElement).textContent = String(this.signalWordsFound);
    (this.root.querySelector('#sum-best') as HTMLElement).textContent =
      `BEST RECORD: ${this.saveData.bestCoins} COINS • ISSUE #${this.saveData.bestIssue}`;

    this.gameoverOverlay.hidden = false;
  }

  highlightCurrentSignals(): number {
    const active = this.getActiveSnippet();
    if (!active) return 0;
    const card = this.traySlotEl.querySelector('.snippet-card') as HTMLElement | null;
    if (!card) return 0;
    let count = 0;
    active.snippet.signalPhrases.forEach((_p, idx) => {
      const token = card.querySelector(`.word-token[data-phrase="${idx}"]`) as HTMLElement | null;
      if (token && !active.highlightedPhraseIndices.includes(idx)) {
        this.highlightSignalPhrase(active, idx, token, card);
        count++;
      }
    });
    return count;
  }

  getSnapshot(): GameStateSnapshot {
    const active = this.getActiveSnippet();
    return {
      screen: this.screen,
      score: this.coins,
      coins: this.coins,
      issue: this.issue,
      timeLeft: Math.round(this.timeLeft * 100) / 100,
      roundDuration: this.roundDuration,
      placedCount: Object.keys(this.placedMap).length,
      totalSlots: STRUCTURE_ORDER.length,
      articlesPlacedTotal: this.articlesPlacedTotal,
      signalWordsFound: this.signalWordsFound,
      breakingPublished: this.breakingPublished,
      streak: this.streak,
      bestCoins: Math.max(this.saveData.bestCoins, this.coins),
      bestIssue: Math.max(this.saveData.bestIssue, this.issue),
      muted: this.sound.isMuted(),
      activeSnippetId: active?.snippet.id ?? null,
      activeStructure: active?.snippet.structure ?? null,
      activeIsBreaking: active?.isBreaking ?? false,
      lives: 1,
      player: { x: 0, y: 0 },
    };
  }

  dispose(): void {
    this.unsubscribeAutoSave?.();
  }
}
