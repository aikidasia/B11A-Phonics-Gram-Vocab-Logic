import {
  BadgeTier,
  ClausePuzzle,
  GameMode,
  GameStateSnapshot,
  RoundOutcome,
  SaveData,
} from '../types';
import { RailYardScene, gameBus } from '../scenes/RailYardScene';
import { badgeLabel, recordShiftResult, saveMutePref } from '../storage';
import { isMuted, playSfx, setMuted, toggleMute, unlockAndStartBgm } from '../audio';

const MODE_ORDER: GameMode[] = ['mad_conductor', 'speed_run', 'endless_rush'];

const MODE_TITLES: Record<GameMode, string> = {
  mad_conductor: 'MAD CONDUCTOR',
  speed_run: 'SPEED RUN',
  endless_rush: 'ENDLESS FREIGHT',
};

export class HudController {
  private scene: RailYardScene;
  private save: SaveData;
  private selectedMode: GameMode = 'mad_conductor';
  private sceneReady = false;

  // DOM references
  private titleOverlay = document.getElementById('title-overlay')!;
  private summaryOverlay = document.getElementById('summary-overlay')!;
  private hudTop = document.getElementById('hud-top')!;
  private clauseStrip = document.getElementById('clause-strip')!;
  private switchboard = document.getElementById('switchboard')!;
  private comicPopup = document.getElementById('comic-popup')!;

  private btnStart = document.getElementById('btn-start') as HTMLButtonElement;
  private btnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private btnComma = document.getElementById('btn-comma') as HTMLButtonElement;
  private btnCouple = document.getElementById('btn-couple') as HTMLButtonElement;
  private btnComicNext = document.getElementById('btn-comic-next') as HTMLButtonElement;
  private btnReplay = document.getElementById('btn-replay') as HTMLButtonElement;
  private btnNextMode = document.getElementById('btn-next-mode') as HTMLButtonElement;
  private btnMenu = document.getElementById('btn-menu') as HTMLButtonElement;

  private titleBestScore = document.getElementById('title-best-score')!;
  private titleBestBadge = document.getElementById('title-best-badge')!;
  private modeTickets = Array.from(document.querySelectorAll<HTMLButtonElement>('.mode-ticket'));
  private conjButtons = Array.from(document.querySelectorAll<HTMLButtonElement>('.conj-btn'));

  private hudMode = document.getElementById('hud-mode')!;
  private hudProgressLabel = document.getElementById('hud-progress-label')!;
  private hudProgress = document.getElementById('hud-progress')!;
  private hudLivesPlate = document.getElementById('hud-lives-plate')!;
  private hudLives = document.getElementById('hud-lives')!;
  private hudScore = document.getElementById('hud-score')!;
  private hudStreak = document.getElementById('hud-streak')!;

  private clauseLeft = document.getElementById('clause-left')!;
  private clauseRight = document.getElementById('clause-right')!;
  private logicHint = document.getElementById('logic-hint')!;
  private junctionPreviewWord = document.getElementById('junction-preview-word')!;
  private conductorTip = document.getElementById('conductor-tip')!;
  private controlsHint = document.getElementById('controls-hint')!;
  private commaStatus = document.getElementById('comma-status')!;

  private comicBang = document.getElementById('comic-bang')!;
  private comicMsg = document.getElementById('comic-msg')!;
  private comicFix = document.getElementById('comic-fix')!;

  private summaryTitle = document.getElementById('summary-title')!;
  private summarySub = document.getElementById('summary-sub')!;
  private summaryBadgeImg = document.getElementById('summary-badge-img') as HTMLImageElement;
  private summaryBadgeRank = document.getElementById('summary-badge-rank')!;
  private summaryBadgeDesc = document.getElementById('summary-badge-desc')!;
  private statScore = document.getElementById('stat-score')!;
  private statCoupled = document.getElementById('stat-coupled')!;
  private statAccuracy = document.getElementById('stat-accuracy')!;
  private statStreak = document.getElementById('stat-streak')!;

  constructor(scene: RailYardScene, initialSave: SaveData) {
    this.scene = scene;
    this.save = initialSave;

    setMuted(initialSave.muted);
    this.updateMuteLabel();
    this.updateTitleRecords();
    this.updateDeviceHints();
    this.bindDomEvents();
    this.bindGameEvents();
  }

  private updateDeviceHints(): void {
    const isCoarse = window.matchMedia?.('(pointer: coarse)')?.matches;
    if (isCoarse) {
      this.controlsHint.textContent = 'Tap a switch, toggle Comma, then tap COUPLE!';
    }
  }

  private updateTitleRecords(): void {
    this.titleBestScore.textContent = String(this.save.highScore);
    this.titleBestBadge.textContent = badgeLabel(this.save.bestBadge);
  }

  private updateMuteLabel(): void {
    this.btnMute.textContent = isMuted() ? 'SFX OFF' : 'SFX ON';
  }

  private bindDomEvents(): void {
    // Mode ticket selection
    this.modeTickets.forEach((btn) => {
      btn.addEventListener('click', () => {
        unlockAndStartBgm();
        playSfx('switch', { volume: 0.55 });
        const mode = btn.dataset.mode as GameMode;
        if (mode) {
          this.selectedMode = mode;
          this.modeTickets.forEach((b) => b.classList.toggle('selected', b === btn));
        }
      });
    });

    // Start button
    this.btnStart.addEventListener('click', () => {
      if (!this.sceneReady) return;
      this.startShift(this.selectedMode);
    });

    // Conjunction buttons
    this.conjButtons.forEach((btn, idx) => {
      btn.addEventListener('click', () => {
        this.scene.selectOption(idx);
      });
    });

    // Comma toggle
    this.btnComma.addEventListener('click', () => {
      this.scene.toggleComma();
    });

    // Couple button
    this.btnCouple.addEventListener('click', () => {
      this.scene.coupleNow();
    });

    // Comic popup next button
    this.btnComicNext.addEventListener('click', () => {
      this.comicPopup.classList.add('hidden');
      this.scene.advanceAfterFeedback();
    });

    // Mute button
    this.btnMute.addEventListener('click', async () => {
      const muted = toggleMute();
      this.updateMuteLabel();
      this.save = await saveMutePref(this.save, muted);
    });

    // Summary buttons
    this.btnReplay.addEventListener('click', () => {
      this.startShift(this.selectedMode);
    });

    this.btnNextMode.addEventListener('click', () => {
      const idx = MODE_ORDER.indexOf(this.selectedMode);
      const nextMode = MODE_ORDER[(idx + 1) % MODE_ORDER.length];
      this.selectedMode = nextMode;
      this.modeTickets.forEach((b) => b.classList.toggle('selected', b.dataset.mode === nextMode));
      this.startShift(nextMode);
    });

    this.btnMenu.addEventListener('click', () => {
      this.summaryOverlay.classList.add('hidden');
      this.comicPopup.classList.add('hidden');
      this.hudTop.classList.add('hidden');
      this.clauseStrip.classList.add('hidden');
      this.switchboard.classList.add('hidden');
      this.titleOverlay.classList.remove('hidden');
      this.scene.returnToTitle();
    });

    // Keyboard controls
    window.addEventListener('keydown', (e) => {
      const snap = this.scene.getStateSnapshot();
      if (snap.screen === 'title') {
        if ((e.key === 'Enter' || e.key === ' ') && this.sceneReady) {
          e.preventDefault();
          this.startShift(this.selectedMode);
        }
        return;
      }

      if (e.key === 'm' || e.key === 'M') {
        this.btnMute.click();
        return;
      }

      if (snap.screen === 'playing') {
        if (!this.comicPopup.classList.contains('hidden')) {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            this.btnComicNext.click();
          }
          return;
        }
        if (e.key >= '1' && e.key <= '4') {
          this.scene.selectOption(Number(e.key) - 1);
        } else if (e.key === ' ' || e.key === 'c' || e.key === 'C' || e.key === ',') {
          e.preventDefault();
          this.scene.toggleComma();
        } else if (e.key === 'Enter') {
          e.preventDefault();
          this.scene.coupleNow();
        }
      } else if (snap.screen === 'gameover') {
        if (e.key === 'Enter') {
          e.preventDefault();
          this.startShift(this.selectedMode);
        }
      }
    });
  }

  private bindGameEvents(): void {
    gameBus.on('scene:ready', () => {
      this.sceneReady = true;
      this.btnStart.disabled = false;
      this.btnStart.textContent = 'START SHIFT';
    });

    gameBus.on('puzzle:loaded', (puzzle: ClausePuzzle, snap: GameStateSnapshot) => {
      this.comicPopup.classList.add('hidden');
      this.renderPuzzle(puzzle, snap);
    });

    gameBus.on('state:changed', (snap: GameStateSnapshot) => {
      this.renderHud(snap);
    });

    gameBus.on('round:outcome', (outcome: RoundOutcome) => {
      if (!outcome.correct) {
        this.showComicPopup(outcome);
      }
    });

    gameBus.on('shift:complete', async (snap: GameStateSnapshot, badge: BadgeTier) => {
      this.comicPopup.classList.add('hidden');
      this.save = await recordShiftResult(this.save, snap.score, snap.trainsCoupled);
      this.updateTitleRecords();
      this.showSummary(snap, badge);
    });
  }

  public startShift(mode: GameMode): void {
    this.selectedMode = mode;
    this.titleOverlay.classList.add('hidden');
    this.summaryOverlay.classList.add('hidden');
    this.comicPopup.classList.add('hidden');
    this.hudTop.classList.remove('hidden');
    this.clauseStrip.classList.remove('hidden');
    this.switchboard.classList.remove('hidden');
    this.scene.startMode(mode);
  }

  private renderPuzzle(puzzle: ClausePuzzle, snap: GameStateSnapshot): void {
    this.clauseLeft.textContent = puzzle.leftClause;
    this.clauseRight.textContent = puzzle.rightClause;
    this.logicHint.textContent = `LOGIC: ${puzzle.logicLabel.toUpperCase()}`;
    this.conductorTip.textContent = puzzle.conductorTip;

    puzzle.options.forEach((opt, i) => {
      const btn = this.conjButtons[i];
      if (!btn) return;
      const wordEl = btn.querySelector('.conj-word');
      const typeEl = btn.querySelector('.conj-type');
      if (wordEl) wordEl.textContent = opt.word;
      if (typeEl) {
        typeEl.textContent = opt.category === 'fanboys' ? 'FANBOYS' : 'SUB';
        typeEl.className = `conj-type ${opt.category === 'fanboys' ? 'fanboys' : 'sub'}`;
      }
      btn.classList.remove('selected');
    });

    this.renderHud(snap);
  }

  private renderHud(snap: GameStateSnapshot): void {
    if (snap.screen !== 'playing') return;

    this.hudMode.textContent = MODE_TITLES[snap.mode];
    this.hudScore.textContent = String(snap.score);
    this.hudStreak.textContent = `x${snap.multiplier}`;

    if (snap.mode === 'speed_run') {
      this.hudProgressLabel.textContent = 'TIME';
      this.hudProgress.textContent = `${snap.timeRemaining}s`;
      this.hudLivesPlate.classList.add('hidden');
    } else if (snap.mode === 'endless_rush') {
      this.hudProgressLabel.textContent = 'COUPLED';
      this.hudProgress.textContent = String(snap.trainsCoupled);
      this.hudLivesPlate.classList.remove('hidden');
    } else {
      this.hudProgressLabel.textContent = 'TRAIN';
      this.hudProgress.textContent = `${snap.roundIndex}/${snap.totalRounds}`;
      this.hudLivesPlate.classList.remove('hidden');
    }

    // Signal lamps (lives)
    const lamps = Array.from(this.hudLives.querySelectorAll('.signal-lamp'));
    lamps.forEach((lamp, i) => {
      lamp.classList.toggle('lost', i >= snap.lives);
    });

    // Selected switch button highlight
    this.conjButtons.forEach((btn, i) => {
      btn.classList.toggle('selected', i === snap.selectedOptionIndex);
    });

    // Comma toggle state
    this.btnComma.classList.toggle('active', snap.commaEnabled);
    this.commaStatus.textContent = snap.commaEnabled ? 'ON ( , )' : 'OFF';

    // Live junction preview
    const word = snap.player.selectedWord;
    if (!word) {
      this.junctionPreviewWord.innerHTML = snap.commaEnabled
        ? '<span class="comma-highlight">,</span> ?'
        : '?';
    } else if (snap.commaEnabled) {
      this.junctionPreviewWord.innerHTML = `<span class="comma-highlight">,</span> ${word}`;
    } else {
      this.junctionPreviewWord.textContent = word;
    }
  }

  private showComicPopup(outcome: RoundOutcome): void {
    this.comicPopup.classList.toggle('success', outcome.correct);
    this.comicBang.textContent = outcome.bangTitle;
    this.comicMsg.textContent = outcome.explanation;
    this.comicFix.textContent = `Correct: "${outcome.correctSentence}"`;
    this.comicPopup.classList.remove('hidden');
  }

  private showSummary(snap: GameStateSnapshot, badge: BadgeTier): void {
    this.hudTop.classList.add('hidden');
    this.clauseStrip.classList.add('hidden');
    this.switchboard.classList.add('hidden');

    const accuracy =
      snap.attempts > 0 ? Math.round((snap.trainsCoupled / snap.attempts) * 100) : 0;

    this.summaryTitle.textContent =
      snap.mode === 'speed_run'
        ? 'SPEED RUN COMPLETE!'
        : snap.lives <= 0
          ? 'SHIFT DERAILED!'
          : 'SHIFT COMPLETE!';

    this.summarySub.textContent =
      badge === 'gold'
        ? 'Top-notch rail-logic mastery, Chief Inspector!'
        : badge === 'silver'
          ? 'Smooth tracks and sharp conjunction timing!'
          : badge === 'bronze'
            ? 'Solid shift! Watch those FANBOYS commas for Silver!'
            : 'Keep practicing FANBOYS commas & subordinating switches!';

    this.summaryBadgeImg.className = `badge-img ${badge}`;
    this.summaryBadgeRank.textContent =
      badge === 'none' ? 'TRAINEE CONDUCTOR' : `${badgeLabel(badge)} BADGE`;
    this.summaryBadgeDesc.textContent =
      badge === 'gold'
        ? 'Earned 2,000+ pts! Master of clauses & commas.'
        : badge === 'silver'
          ? 'Earned 1,200+ pts! Reach 2,000 pts for Gold.'
          : badge === 'bronze'
            ? 'Earned 500+ pts! Reach 1,200 pts for Silver.'
            : 'Score 500+ pts to earn your Bronze Inspector Badge!';

    this.statScore.textContent = String(snap.score);
    this.statCoupled.textContent = String(snap.trainsCoupled);
    this.statAccuracy.textContent = `${accuracy}%`;
    this.statStreak.textContent = String(snap.bestStreak);

    const nextIdx = (MODE_ORDER.indexOf(this.selectedMode) + 1) % MODE_ORDER.length;
    this.btnNextMode.textContent = `TRY ${MODE_TITLES[MODE_ORDER[nextIdx]]} →`;

    this.summaryOverlay.classList.remove('hidden');
  }
}
