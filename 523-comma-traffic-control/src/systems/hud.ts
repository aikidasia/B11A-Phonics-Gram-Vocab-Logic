import { CATEGORY_LABELS } from '../data/sentences';
import { GamePhase, SkillCategory, SkillStat } from '../types';

export interface HudCallbacks {
  onStart: () => void;
  onRestart: () => void;
  onToggleMute: () => boolean;
  onBoost: () => void;
}

export class HudController {
  private hudTop: HTMLElement;
  private hudBottom: HTMLElement;
  private scoreEl: HTMLElement;
  private comboEl: HTMLElement;
  private shiftTitleEl: HTMLElement;
  private progressTextEl: HTMLElement;
  private progressFillEl: HTMLElement;
  private heartsEl: HTMLElement;
  private tipBadgeEl: HTMLElement;
  private tipTextEl: HTMLElement;
  private toastEl: HTMLElement;
  private titleOverlay: HTMLElement;
  private titleBestEl: HTMLElement;
  private gameoverOverlay: HTMLElement;
  private goScoreEl: HTMLElement;
  private goBestEl: HTMLElement;
  private goStreakEl: HTMLElement;
  private goSkillsEl: HTMLElement;
  private btnMute: HTMLButtonElement;
  private btnStart: HTMLButtonElement;
  private btnRestart: HTMLButtonElement;
  private btnGo: HTMLButtonElement;
  private toastTimer: number | null = null;
  private isCoarsePointer: boolean;

  constructor(callbacks: HudCallbacks) {
    this.hudTop = document.getElementById('hud-top')!;
    this.hudBottom = document.getElementById('hud-bottom')!;
    this.scoreEl = document.getElementById('hud-score')!;
    this.comboEl = document.getElementById('hud-combo')!;
    this.shiftTitleEl = document.getElementById('hud-shift-title')!;
    this.progressTextEl = document.getElementById('hud-progress-text')!;
    this.progressFillEl = document.getElementById('hud-progress-fill')!;
    this.heartsEl = document.getElementById('hud-hearts')!;
    this.tipBadgeEl = document.getElementById('tip-badge')!;
    this.tipTextEl = document.getElementById('tip-text')!;
    this.toastEl = document.getElementById('center-toast')!;
    this.titleOverlay = document.getElementById('title-overlay')!;
    this.titleBestEl = document.getElementById('title-best')!;
    this.gameoverOverlay = document.getElementById('gameover-overlay')!;
    this.goScoreEl = document.getElementById('go-score')!;
    this.goBestEl = document.getElementById('go-best')!;
    this.goStreakEl = document.getElementById('go-streak')!;
    this.goSkillsEl = document.getElementById('go-skills')!;
    this.btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
    this.btnStart = document.getElementById('btn-start') as HTMLButtonElement;
    this.btnRestart = document.getElementById('btn-restart') as HTMLButtonElement;
    this.btnGo = document.getElementById('btn-go') as HTMLButtonElement;

    this.isCoarsePointer =
      typeof window !== 'undefined' &&
      window.matchMedia?.('(pointer: coarse)').matches === true;

    this.btnStart.addEventListener('click', () => callbacks.onStart());
    this.btnRestart.addEventListener('click', () => callbacks.onRestart());
    this.btnGo.addEventListener('click', () => callbacks.onBoost());
    this.btnMute.addEventListener('click', () => {
      const muted = callbacks.onToggleMute();
      this.setMuted(muted);
    });

    // Allow tapping title overlay backdrop on mobile/desktop to start immediately
    this.titleOverlay.addEventListener('pointerdown', (e) => {
      if (e.target === this.titleOverlay) {
        callbacks.onStart();
      }
    });
  }

  setMuted(muted: boolean): void {
    this.btnMute.textContent = muted ? 'MUTED' : 'SFX ON';
  }

  setPhase(phase: GamePhase): void {
    this.titleOverlay.classList.toggle('visible', phase === 'title');
    this.gameoverOverlay.classList.toggle('visible', phase === 'gameover');
    this.hudTop.classList.toggle('visible', phase === 'playing');
    this.hudBottom.classList.toggle('visible', phase === 'playing');
  }

  updateTitleBest(highScore: number, bestShift: number): void {
    if (highScore > 0) {
      this.titleBestEl.textContent = `Best Score: ${highScore.toLocaleString()} · Highest Shift: ${bestShift}`;
    } else {
      this.titleBestEl.textContent = this.isCoarsePointer
        ? "Tap road slots between cars to drop commas · Mayor's Visit opens each shift!"
        : "Click road slots (or keys 1–2) to place commas · Space boosts convoy!";
    }
  }

  updateHud(params: {
    score: number;
    combo: number;
    lives: number;
    maxLives: number;
    shiftTitle: string;
    cleared: number;
    target: number;
  }): void {
    this.scoreEl.textContent = params.score.toLocaleString();
    if (params.combo >= 2) {
      this.comboEl.textContent = `x${params.combo}`;
      this.comboEl.classList.add('active');
    } else {
      this.comboEl.classList.remove('active');
    }

    this.shiftTitleEl.textContent = params.shiftTitle;
    this.progressTextEl.textContent = `${params.cleared} / ${params.target}`;
    const pct = Math.min(100, Math.round((params.cleared / Math.max(1, params.target)) * 100));
    this.progressFillEl.style.width = `${pct}%`;

    if (this.heartsEl.childElementCount !== params.maxLives) {
      this.heartsEl.innerHTML = '';
      for (let i = 0; i < params.maxLives; i++) {
        const pip = document.createElement('span');
        pip.className = 'heart-pip';
        pip.textContent = ',';
        this.heartsEl.appendChild(pip);
      }
    }
    const children = this.heartsEl.children;
    for (let i = 0; i < children.length; i++) {
      children[i].classList.toggle('lost', i >= params.lives);
    }
  }

  setTip(badge: string, text: string, variant: 'default' | 'mayor' | 'rush' = 'default'): void {
    this.tipBadgeEl.textContent = badge;
    this.tipBadgeEl.className = variant === 'default' ? '' : variant;
    this.tipTextEl.textContent = text;
  }

  showToast(text: string, variant: 'rush' | 'mayor' | 'success' = 'rush', durationMs = 2100): void {
    this.toastEl.textContent = text;
    this.toastEl.className = `show ${variant}`;
    if (this.toastTimer !== null) {
      window.clearTimeout(this.toastTimer);
    }
    this.toastTimer = window.setTimeout(() => {
      this.toastEl.classList.remove('show');
      this.toastTimer = null;
    }, durationMs);
  }

  showGameOver(params: {
    score: number;
    highScore: number;
    bestCombo: number;
    stats: Record<SkillCategory, SkillStat>;
  }): void {
    this.goScoreEl.textContent = params.score.toLocaleString();
    this.goBestEl.textContent = params.highScore.toLocaleString();
    this.goStreakEl.textContent = `${params.bestCombo}`;

    this.goSkillsEl.innerHTML = '';
    const cats: SkillCategory[] = [
      'direct_address',
      'series',
      'dates',
      'addresses',
      'intro_clause',
    ];
    for (const c of cats) {
      const st = params.stats[c];
      if (!st || st.total === 0) continue;
      const pct = Math.round((st.correct / st.total) * 100);
      const chip = document.createElement('span');
      chip.className = 'skill-chip';
      chip.textContent = `${CATEGORY_LABELS[c]}: ${st.correct}/${st.total} (${pct}%)`;
      this.goSkillsEl.appendChild(chip);
    }
    if (this.goSkillsEl.childElementCount === 0) {
      const chip = document.createElement('span');
      chip.className = 'skill-chip';
      chip.textContent = 'Ready for your next shift!';
      this.goSkillsEl.appendChild(chip);
    }
    this.setPhase('gameover');
  }
}
