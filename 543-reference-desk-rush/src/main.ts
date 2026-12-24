import { loadState, saveState } from '@pillowfort/web-kit/platform';
import {
  initAudioAssets,
  isAudioMuted,
  playSfx,
  toggleMute,
  unlockAndStartBgm,
} from './audio';
import {
  ENCYCLOPEDIA_PAGES,
  FACT_QUERIES,
  GLOSSARY_ENTRIES,
  INDEX_ENTRIES,
  SHIFT_QUERY_COUNT,
  getPageByNumber,
} from './data/encyclopedia';
import { buildDiagramHtml } from './diagrams';
import { DeskFxCanvas } from './fxCanvas';
import type {
  BookView,
  EncyclopediaPage,
  FactQuery,
  GameHandle,
  GameStateSnapshot,
  ScreenState,
} from './types';

// DOM references
const fxCanvasEl = document.getElementById('fx-canvas') as HTMLCanvasElement;
const hudBar = document.getElementById('hud-bar') as HTMLElement;
const queryBanner = document.getElementById('query-banner') as HTMLElement;
const deskStage = document.getElementById('desk-stage') as HTMLElement;
const titleOverlay = document.getElementById('title-overlay') as HTMLElement;
const gameoverOverlay = document.getElementById('gameover-overlay') as HTMLElement;

const hudScore = document.getElementById('hud-score') as HTMLElement;
const hudProgress = document.getElementById('hud-progress') as HTMLElement;
const hudTimer = document.getElementById('hud-timer') as HTMLElement;
const deadlineBox = document.getElementById('deadline-box') as HTMLElement;
const deadlineFill = document.getElementById('deadline-fill') as HTMLElement;
const hudStressPct = document.getElementById('hud-stress-pct') as HTMLElement;
const stressFill = document.getElementById('stress-fill') as HTMLElement;
const btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

const queryReporter = document.getElementById('query-reporter') as HTMLElement;
const queryPrompt = document.getElementById('query-prompt') as HTMLElement;
const queryHintChip = document.getElementById('query-hint-chip') as HTMLElement;
const stickyClueText = document.getElementById('sticky-clue-text') as HTMLElement;

const pageLeft = document.getElementById('page-left') as HTMLElement;
const pageRight = document.getElementById('page-right') as HTMLElement;
const stampOverlay = document.getElementById('stamp-overlay') as HTMLElement;
const stampBadge = document.getElementById('stamp-badge') as HTMLElement;

const diagramModal = document.getElementById('diagram-modal') as HTMLElement;
const modalDiagramTitle = document.getElementById('modal-diagram-title') as HTMLElement;
const modalDiagramBody = document.getElementById('modal-diagram-body') as HTMLElement;
const btnCloseModal = document.getElementById('btn-close-modal') as HTMLButtonElement;

const btnStart = document.getElementById('btn-start') as HTMLButtonElement;
const btnPlayAgain = document.getElementById('btn-play-again') as HTMLButtonElement;
const titleBestScore = document.getElementById('title-best-score') as HTMLElement;

const gameoverStamp = document.getElementById('gameover-stamp') as HTMLElement;
const gameoverTitle = document.getElementById('gameover-title') as HTMLElement;
const gameoverSubtitle = document.getElementById('gameover-subtitle') as HTMLElement;
const finalScoreEl = document.getElementById('final-score') as HTMLElement;
const finalAccuracyEl = document.getElementById('final-accuracy') as HTMLElement;
const finalVerifiedEl = document.getElementById('final-verified') as HTMLElement;
const finalBestEl = document.getElementById('final-best') as HTMLElement;

const bookTabs = Array.from(document.querySelectorAll<HTMLButtonElement>('.book-tab'));

// Core state
const fx = new DeskFxCanvas(fxCanvasEl);

let screen: ScreenState = 'title';
let paused = false;
let score = 0;
let highScore = 0;
let stress = 0;
const MAX_STRESS = 100;
let currentView: BookView = 'toc';
let currentPageNum = 14;

let shiftQueries: FactQuery[] = [];
let queryIndex = 0;
let timeLeft = 28;
let tickAccum = 0;
let correctCount = 0;
let wrongCount = 0;
let stampTimer = 0;
let nextQueryDelay = 0;

function activeQuery(): FactQuery | null {
  if (screen !== 'playing') return null;
  return shiftQueries[queryIndex] ?? null;
}

function buildShiftQueue(): FactQuery[] {
  // Always start with the two signature intro queries (Glossary & Index),
  // then shuffle the remaining queries so each shift feels fresh while hitting every feature.
  const intro = FACT_QUERIES.slice(0, 2);
  const rest = FACT_QUERIES.slice(2);
  for (let i = rest.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [rest[i], rest[j]] = [rest[j], rest[i]];
  }
  return [...intro, ...rest.slice(0, SHIFT_QUERY_COUNT - intro.length)];
}

function formatProseWithBoldTerms(text: string): string {
  return text.replace(
    /\*\*([^*]+)\*\*/g,
    '<button type="button" class="bold-term-link" data-jump-glossary="true" title="Open Glossary">$1</button>'
  );
}

function showStamp(text: string, isWrong: boolean, duration = 0.85): void {
  stampBadge.textContent = text;
  stampBadge.classList.toggle('wrong', isWrong);
  stampOverlay.classList.remove('hidden');
  stampTimer = duration;
}

function updateMuteIcon(): void {
  btnMute.textContent = isAudioMuted() ? '🔇' : '🔊';
}

function updateHud(): void {
  const q = activeQuery();
  hudScore.textContent = String(score);
  const displayIdx = Math.min(queryIndex + 1, Math.max(1, shiftQueries.length));
  hudProgress.textContent = `${displayIdx} / ${Math.max(1, shiftQueries.length)}`;

  const maxT = q ? q.timeLimit : 28;
  const clampedTime = Math.max(0, timeLeft);
  hudTimer.textContent = `${clampedTime.toFixed(1)}s`;
  const pct = Math.max(0, Math.min(100, (clampedTime / maxT) * 100));
  deadlineFill.style.width = `${pct}%`;

  const isUrgent = screen === 'playing' && clampedTime <= 7.0 && nextQueryDelay <= 0;
  deadlineBox.classList.toggle('urgent', isUrgent);
  fx.setUrgentPulse(isUrgent ? Math.min(1, (7.5 - clampedTime) / 6.5) : 0);

  const stressPct = Math.round((stress / MAX_STRESS) * 100);
  hudStressPct.textContent = `${stressPct}%`;
  stressFill.style.width = `${stressPct}%`;

  if (q) {
    queryReporter.textContent = q.reporterName;
    queryPrompt.textContent = q.prompt;
    queryHintChip.textContent = q.fastToolLabel;
    stickyClueText.textContent = q.marginTip;
  }
}

function syncActiveTabs(): void {
  for (const tab of bookTabs) {
    const nav = tab.dataset.nav ?? '';
    const isActive =
      (currentView === 'toc' && nav === 'toc') ||
      (currentView === 'glossary' && nav === 'glossary') ||
      (currentView === 'index' && nav === 'index') ||
      (currentView === 'page' && nav === `page:${currentPageNum}`);
    tab.classList.toggle('active', isActive);
  }
}

function renderBookSpread(): void {
  syncActiveTabs();
  if (currentView === 'toc') {
    renderTocSpread();
  } else if (currentView === 'glossary') {
    renderGlossarySpread();
  } else if (currentView === 'index') {
    renderIndexSpread();
  } else {
    renderSectionPageSpread(getPageByNumber(currentPageNum));
  }
}

function renderTocSpread(): void {
  const cards = ENCYCLOPEDIA_PAGES.map(
    (p) => `
      <button type="button" class="toc-card" data-nav-jump="page:${p.pageNumber}" style="border-left-color:${p.tabColor};">
        <div>
          <div class="toc-card-title">${p.sectionTitle}</div>
          <div class="toc-card-sub">${p.subheading}</div>
        </div>
        <span class="toc-page-badge">p. ${p.pageNumber}</span>
      </button>
    `
  ).join('');

  pageLeft.innerHTML = `
    <div class="page-running-head">
      <span>TABLE OF CONTENTS</span>
      <span class="mono">p. i</span>
    </div>
    <h2 class="page-heading">Chapters &amp; Headings</h2>
    <p class="page-subheading">Jump straight to any section by topic</p>
    ${cards}
  `;

  pageRight.innerHTML = `
    <div class="page-running-head">
      <span>QUICK REFERENCE TOOLS</span>
      <span class="mono">p. ii</span>
    </div>
    <h2 class="page-heading">Fastest Tools on the Desk</h2>
    <p class="prose-block">Top fact-checkers never read an encyclopedia from cover to cover under deadline. Pick the right text feature for each reporter wire:</p>
    <button type="button" class="toc-card" data-nav-jump="glossary" style="border-left-color:#8a5a19;">
      <div>
        <div class="toc-card-title">📖 Bold-Term Glossary</div>
        <div class="toc-card-sub">Alphabetical definitions of key vocabulary</div>
      </div>
      <span class="toc-page-badge">p. 70</span>
    </button>
    <button type="button" class="toc-card" data-nav-jump="index" style="border-left-color:#593b75;">
      <div>
        <div class="toc-card-title">🔎 Alphabetical Index</div>
        <div class="toc-card-sub">Exact page-number lookup for any topic</div>
      </div>
      <span class="toc-page-badge">p. 74</span>
    </button>
  `;
}

function renderSectionPageSpread(page: EncyclopediaPage): void {
  const proseHtml = page.bodyParagraphs
    .map((p) => `<p class="prose-block">${formatProseWithBoldTerms(p)}</p>`)
    .join('');

  pageLeft.innerHTML = `
    <div class="page-running-head" style="border-bottom-color:${page.tabColor};">
      <span style="color:${page.tabColor};">${page.sectionTitle}</span>
      <span class="mono">p. ${page.pageNumber}</span>
    </div>
    <h2 class="page-heading">${page.sectionTitle}</h2>
    <p class="page-subheading">${page.subheading}</p>
    ${proseHtml}
    <div class="photo-plate">
      <img src="${page.illustrationSrc}" alt="${page.illustrationAlt}" />
      <button type="button" class="caption-btn" data-fact-id="${page.caption.id}">
        <span class="caption-tag">CAPTION • ${page.caption.figureCode}</span>
        ${page.caption.text}
      </button>
    </div>
  `;

  const sidebarItemsHtml = page.sidebarItems
    .map(
      (item) => `
      <button type="button" class="sidebar-item-btn" data-fact-id="${item.id}">
        <strong>${item.title}:</strong> ${item.text}
      </button>
    `
    )
    .join('');

  pageRight.innerHTML = `
    <div class="page-running-head" style="border-bottom-color:${page.tabColor};">
      <span>DIAGRAMS &amp; SIDEBARS</span>
      <span class="mono">p. ${page.pageNumber + 1}</span>
    </div>
    <div class="diagram-card">
      <div class="diagram-top">
        <h3 class="diagram-title">🔬 ${page.diagram.title}</h3>
        <button type="button" class="zoom-btn" data-zoom-page="${page.pageNumber}">🔍 Zoom Diagram</button>
      </div>
      ${buildDiagramHtml(page)}
    </div>
    <div class="sidebar-box" style="background:${page.accentLight}; border-color:${page.tabColor};">
      <div class="sidebar-header">
        <span>✨ ${page.sidebarTitle} (Sidebar)</span>
        <span>Click fact to cite</span>
      </div>
      ${sidebarItemsHtml}
    </div>
  `;
}

function renderGlossarySpread(): void {
  const leftEntries = GLOSSARY_ENTRIES.slice(0, 4);
  const rightEntries = GLOSSARY_ENTRIES.slice(4);

  const renderCard = (g: (typeof GLOSSARY_ENTRIES)[number]) => `
    <button type="button" class="glossary-card" data-fact-id="${g.id}">
      <div class="glossary-term-row">
        <span class="glossary-term">${g.term}</span>
        <span class="glossary-pron">${g.pronunciation} • p. ${g.pageRef}</span>
      </div>
      <div class="glossary-def">${g.definition}</div>
    </button>
  `;

  pageLeft.innerHTML = `
    <div class="page-running-head" style="border-bottom-color:#8a5a19;">
      <span style="color:#8a5a19;">GLOSSARY (A – E)</span>
      <span class="mono">p. 70</span>
    </div>
    <h2 class="page-heading">Glossary of Bold Terms</h2>
    <p class="page-subheading">Click a definition to cite it for the copy desk</p>
    ${leftEntries.map(renderCard).join('')}
  `;

  pageRight.innerHTML = `
    <div class="page-running-head" style="border-bottom-color:#8a5a19;">
      <span style="color:#8a5a19;">GLOSSARY (G – T)</span>
      <span class="mono">p. 71</span>
    </div>
    <h2 class="page-heading">Key Terms (Continued)</h2>
    <p class="page-subheading">Alphabetical reference</p>
    ${rightEntries.map(renderCard).join('')}
  `;
}

function renderIndexSpread(): void {
  const leftEntries = INDEX_ENTRIES.slice(0, 6);
  const rightEntries = INDEX_ENTRIES.slice(6);
  const q = activeQuery();
  const isIndexQuery = q?.targetFeature === 'index';

  const renderRow = (entry: (typeof INDEX_ENTRIES)[number]) => `
    <div class="index-row">
      <button
        type="button"
        class="index-topic-btn"
        ${isIndexQuery ? `data-fact-id="${entry.id}"` : `data-nav-jump="page:${entry.pageNumber}"`}
      >
        <span>${entry.topic}</span>
        <span class="index-page-num">p. ${entry.pageNumber}</span>
      </button>
      <button type="button" class="index-jump-btn" data-nav-jump="page:${entry.pageNumber}" title="Flip to page ${entry.pageNumber}">Go →</button>
    </div>
  `;

  pageLeft.innerHTML = `
    <div class="page-running-head" style="border-bottom-color:#593b75;">
      <span style="color:#593b75;">INDEX (A – M)</span>
      <span class="mono">p. 74</span>
    </div>
    <h2 class="page-heading">Alphabetical Index</h2>
    <p class="page-subheading">${isIndexQuery ? 'Click a topic to cite its page number!' : 'Click any topic to jump straight to that page'}</p>
    ${leftEntries.map(renderRow).join('')}
  `;

  pageRight.innerHTML = `
    <div class="page-running-head" style="border-bottom-color:#593b75;">
      <span style="color:#593b75;">INDEX (P – V)</span>
      <span class="mono">p. 75</span>
    </div>
    <h2 class="page-heading">Index (Continued)</h2>
    <p class="page-subheading">Quick page-number lookup</p>
    ${rightEntries.map(renderRow).join('')}
  `;
}

function openDiagramModal(pageNumber: number): void {
  const page = getPageByNumber(pageNumber);
  modalDiagramTitle.textContent = `${page.diagram.title} (p. ${page.pageNumber + 1})`;
  modalDiagramBody.innerHTML = buildDiagramHtml(page);
  diagramModal.classList.remove('hidden');
  playSfx('zoom');
}

function closeDiagramModal(): void {
  diagramModal.classList.add('hidden');
}

function navigateTo(target: string, silent = false): void {
  closeDiagramModal();
  if (target === 'toc') {
    currentView = 'toc';
  } else if (target === 'glossary') {
    currentView = 'glossary';
  } else if (target === 'index') {
    currentView = 'index';
  } else if (target.startsWith('page:')) {
    const num = Number(target.split(':')[1]);
    if (Number.isFinite(num)) {
      currentView = 'page';
      currentPageNum = num;
    }
  }
  if (!silent) {
    playSfx('page_flip', { jitter: 0.08 });
  }
  renderBookSpread();
}

function advanceOrFinishShift(): void {
  queryIndex += 1;
  if (queryIndex >= shiftQueries.length) {
    finishShift(false);
    return;
  }
  const next = shiftQueries[queryIndex];
  timeLeft = next.timeLimit;
  tickAccum = 0;
  updateHud();
  if (currentView === 'index') {
    renderIndexSpread();
  }
}

function submitFact(answerId: string, clientX?: number, clientY?: number): boolean {
  const q = activeQuery();
  if (!q || nextQueryDelay > 0) return false;

  if (answerId === q.targetAnswerId) {
    // Verified correct fact!
    correctCount += 1;
    const speedRatio = Math.max(0, Math.min(1, timeLeft / q.timeLimit));
    const speedBonus = Math.round(speedRatio * 150);
    const earned = q.pointsBase + speedBonus;
    score += earned;
    stress = Math.max(0, stress - 6);

    closeDiagramModal();
    playSfx('stamp');
    playSfx('chime');
    fx.spawnVerifiedBurst(clientX, clientY);
    showStamp(`VERIFIED! +${earned}`, false, 0.9);
    nextQueryDelay = 0.95;
    updateHud();
    return true;
  }

  // Wrong fact clicked -> reporter stress + ink splatter!
  wrongCount += 1;
  score = Math.max(0, score - 40);
  stress = Math.min(MAX_STRESS, stress + 25);
  playSfx('ink_splash', { jitter: 0.08 });
  fx.addInkSplatter(stress / MAX_STRESS);
  showStamp('WRONG FACT! -40', true, 0.75);
  updateHud();

  if (stress >= MAX_STRESS) {
    finishShift(true);
  }
  return false;
}

function handleMissedDeadline(): void {
  wrongCount += 1;
  score = Math.max(0, score - 60);
  stress = Math.min(MAX_STRESS, stress + 34);
  closeDiagramModal();
  playSfx('ink_splash');
  fx.addInkSplatter(stress / MAX_STRESS);
  showStamp('DEADLINE MISSED!', true, 0.95);
  updateHud();

  if (stress >= MAX_STRESS) {
    finishShift(true);
  } else {
    nextQueryDelay = 1.0;
  }
}

function finishShift(burnedOut: boolean): void {
  screen = 'gameover';
  closeDiagramModal();
  fx.setUrgentPulse(0);

  if (score > highScore) {
    highScore = score;
    void saveState('high_score', highScore);
  }

  const totalAttempts = correctCount + wrongCount;
  const accuracy = totalAttempts > 0 ? Math.round((correctCount / totalAttempts) * 100) : 100;

  gameoverStamp.textContent = burnedOut ? 'INK OVERLOAD!' : 'PRESS READY!';
  gameoverStamp.classList.toggle('stressed', burnedOut);
  gameoverTitle.textContent = burnedOut ? 'Press Deadline Blown!' : 'Shift Complete!';
  gameoverSubtitle.textContent = burnedOut
    ? 'Too many ink splatters hit the desk—jump straight to the fastest text feature next shift!'
    : 'Crisp fact-checking! The morning edition went to print right on time.';

  finalScoreEl.textContent = String(score);
  finalAccuracyEl.textContent = `${accuracy}%`;
  finalVerifiedEl.textContent = `${correctCount} / ${shiftQueries.length}`;
  finalBestEl.textContent = String(highScore);

  if (!burnedOut) {
    playSfx('shift_complete');
    fx.spawnVerifiedBurst();
  }

  gameoverOverlay.classList.remove('hidden');
  updateBestBadge();
}

function updateBestBadge(): void {
  if (highScore > 0) {
    titleBestScore.classList.remove('hidden');
    const span = titleBestScore.querySelector('span');
    if (span) span.textContent = String(highScore);
  }
}

function startShift(): void {
  unlockAndStartBgm();
  screen = 'playing';
  paused = false;
  score = 0;
  stress = 0;
  correctCount = 0;
  wrongCount = 0;
  queryIndex = 0;
  nextQueryDelay = 0;
  stampTimer = 0;
  tickAccum = 0;
  shiftQueries = buildShiftQueue();
  timeLeft = shiftQueries[0].timeLimit;

  fx.clearBlots();
  fx.setUrgentPulse(0);
  closeDiagramModal();
  stampOverlay.classList.add('hidden');
  titleOverlay.classList.add('hidden');
  gameoverOverlay.classList.add('hidden');
  hudBar.classList.remove('hidden');
  queryBanner.classList.remove('hidden');
  deskStage.classList.remove('hidden');

  navigateTo('toc', true);
  playSfx('page_flip');
  updateHud();
}

function stepSimulation(dt: number): void {
  const clampedDt = Math.min(0.1, Math.max(0, dt));
  fx.update(clampedDt);

  if (stampTimer > 0) {
    stampTimer -= clampedDt;
    if (stampTimer <= 0) {
      stampOverlay.classList.add('hidden');
    }
  }

  if (screen === 'playing' && !paused) {
    if (nextQueryDelay > 0) {
      nextQueryDelay -= clampedDt;
      if (nextQueryDelay <= 0) {
        nextQueryDelay = 0;
        advanceOrFinishShift();
      }
    } else {
      timeLeft -= clampedDt;
      if (timeLeft <= 7.0 && timeLeft > 0) {
        const tickInterval = timeLeft <= 3.0 ? 0.35 : 0.65;
        tickAccum += clampedDt;
        if (tickAccum >= tickInterval) {
          tickAccum -= tickInterval;
          playSfx('tick', { volume: timeLeft <= 3.0 ? 0.9 : 0.6 });
        }
      }
      if (timeLeft <= 0) {
        timeLeft = 0;
        handleMissedDeadline();
      }
      updateHud();
    }
  }

  fx.render();
}

// Event delegation for book spread & modal clicks
function handleInteractiveClick(e: MouseEvent): void {
  const target = e.target as HTMLElement | null;
  if (!target) return;

  const zoomBtn = target.closest<HTMLElement>('[data-zoom-page]');
  if (zoomBtn) {
    openDiagramModal(Number(zoomBtn.dataset.zoomPage));
    return;
  }

  const boldJump = target.closest<HTMLElement>('[data-jump-glossary]');
  if (boldJump) {
    navigateTo('glossary');
    return;
  }

  const navJump = target.closest<HTMLElement>('[data-nav-jump]');
  if (navJump && navJump.dataset.navJump) {
    navigateTo(navJump.dataset.navJump);
    return;
  }

  const factBtn = target.closest<HTMLElement>('[data-fact-id]');
  if (factBtn && factBtn.dataset.factId) {
    submitFact(factBtn.dataset.factId, e.clientX, e.clientY);
  }
}

document.getElementById('book-spread')?.addEventListener('click', handleInteractiveClick);
modalDiagramBody.addEventListener('click', handleInteractiveClick);

for (const tab of bookTabs) {
  tab.addEventListener('click', () => {
    const nav = tab.dataset.nav;
    if (nav) navigateTo(nav);
  });
}

btnStart.addEventListener('click', startShift);
btnPlayAgain.addEventListener('click', startShift);
btnCloseModal.addEventListener('click', closeDiagramModal);
diagramModal.addEventListener('click', (e) => {
  if (e.target === diagramModal) closeDiagramModal();
});

btnMute.addEventListener('click', () => {
  toggleMute();
  updateMuteIcon();
});

// Keyboard shortcuts for snappy desktop play
window.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && !diagramModal.classList.contains('hidden')) {
    closeDiagramModal();
    return;
  }
  if (screen !== 'playing') {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault();
      startShift();
    }
    return;
  }
  const k = e.key.toLowerCase();
  if (k === 't') navigateTo('toc');
  else if (k === '1') navigateTo('page:14');
  else if (k === '2') navigateTo('page:28');
  else if (k === '3') navigateTo('page:42');
  else if (k === '4') navigateTo('page:56');
  else if (k === 'g') navigateTo('glossary');
  else if (k === 'i') navigateTo('index');
});

window.addEventListener('resize', () => {
  fx.resize();
});

// Expose deterministic window.game handle for playtesting and inspection
const gameHandle: GameHandle = {
  get state(): GameStateSnapshot {
    return {
      screen,
      score,
      highScore,
      lives: Math.max(0, Math.ceil((MAX_STRESS - stress) / 25)),
      stress,
      maxStress: MAX_STRESS,
      timeLeft: Number(timeLeft.toFixed(2)),
      queryIndex,
      totalQueries: shiftQueries.length,
      correctCount,
      wrongCount,
      currentView,
      currentPage: currentPageNum,
      activeQueryId: activeQuery()?.id ?? null,
      player: { x: currentPageNum, y: stress },
    };
  },
  sim(seconds: number): void {
    const steps = Math.max(1, Math.ceil(seconds / 0.05));
    const dt = seconds / steps;
    for (let i = 0; i < steps; i++) {
      stepSimulation(dt);
    }
  },
  pause(): void {
    paused = true;
  },
  resume(): void {
    paused = false;
  },
  startShift,
  navigate(target: string): void {
    navigateTo(target, true);
  },
  submitFact(answerId: string): boolean {
    return submitFact(answerId);
  },
};

window.game = gameHandle;

// Animation loop
let lastFrameMs = performance.now();
function loop(nowMs: number): void {
  const dt = (nowMs - lastFrameMs) / 1000;
  lastFrameMs = nowMs;
  stepSimulation(dt);
  requestAnimationFrame(loop);
}

// Boot
void loadState<number>('high_score', 0).then((saved) => {
  if (Number.isFinite(saved) && saved > 0) {
    highScore = saved;
    updateBestBadge();
  }
});
void initAudioAssets();
updateMuteIcon();
requestAnimationFrame(loop);
