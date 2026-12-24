import { loadState, registerAutoSave, saveState } from '@pillowfort/web-kit/platform';
import { StudioAudio } from './audioManager';
import { MonitorRenderer } from './monitorRenderer';
import { POV_MAP, POV_MODES, SCENE_TAKES } from './scenesData';
import type {
  ClueInfo,
  GameStateSnapshot,
  PovMode,
  SaveData,
  SceneTake,
  ScreenMode,
  TakeResult,
} from './types';

const DEFAULT_SAVE: SaveData = {
  schemaVersion: 1,
  bestScore: 0,
  bestStars: 0,
  totalCompleted: 0,
};

class CutToPerspectiveGame {
  private audio = new StudioAudio();
  private renderer: MonitorRenderer;

  private screen: ScreenMode = 'title';
  private takeIndex = 0;
  private activeCamera: PovMode = 'first';
  private locked = false;
  private score = 0;
  private totalStars = 0;
  private wrongAttemptsInTake = 0;
  private hintUsedInTake = false;
  private foundClueIds = new Set<string>();
  private results: TakeResult[] = [];
  private saveData: SaveData = { ...DEFAULT_SAVE };

  // Typewriter reveal state
  private typedChars = 0;
  private totalScriptChars = 0;
  private typingComplete = true;
  private typeAccumulator = 0;

  // Loop & gamepad state
  private paused = false;
  private rafId = 0;
  private lastTs = 0;
  private prevGamepadButtons: boolean[] = [];

  // DOM references
  private elApp = document.getElementById('app')!;
  private elHudTake = document.getElementById('hud-take')!;
  private elHudScore = document.getElementById('hud-score')!;
  private elHudStars = document.getElementById('hud-stars')!;
  private elBtnHint = document.getElementById('btn-hint') as HTMLButtonElement;
  private elBtnMute = document.getElementById('btn-mute') as HTMLButtonElement;
  private elMonitorCamLabel = document.getElementById('monitor-cam-label')!;
  private elMonitorLensLabel = document.getElementById('monitor-lens-label')!;
  private elClueCountLabel = document.getElementById('clue-count-label')!;
  private elClueTagsRow = document.getElementById('clue-tags-row')!;
  private elScriptCard = document.getElementById('script-card')!;
  private elScriptTitle = document.getElementById('script-title')!;
  private elScriptLocation = document.getElementById('script-location')!;
  private elScriptBody = document.getElementById('script-body')!;
  private elFeedbackBar = document.getElementById('feedback-bar')!;
  private elCameraSwitcher = document.getElementById('camera-switcher')!;
  private elBtnAction = document.getElementById('btn-action') as HTMLButtonElement;
  private elTitleOverlay = document.getElementById('title-overlay')!;
  private elTitleBestRecord = document.getElementById('title-best-record')!;
  private elBtnStart = document.getElementById('btn-start') as HTMLButtonElement;
  private elWrapOverlay = document.getElementById('wrap-overlay')!;
  private elWrapRank = document.getElementById('wrap-rank')!;
  private elWrapSubtitle = document.getElementById('wrap-subtitle')!;
  private elWrapScore = document.getElementById('wrap-score')!;
  private elWrapStars = document.getElementById('wrap-stars')!;
  private elWrapAccuracy = document.getElementById('wrap-accuracy')!;
  private elWrapMastery = document.getElementById('wrap-mastery')!;
  private elBtnReplay = document.getElementById('btn-replay') as HTMLButtonElement;

  private camButtons = new Map<PovMode, HTMLButtonElement>();

  constructor() {
    const canvas = document.getElementById('monitor-canvas') as HTMLCanvasElement;
    this.renderer = new MonitorRenderer(canvas);
    this.buildCameraButtons();
    this.bindEvents();
    this.exposeWindowHandle();
  }

  async boot(): Promise<void> {
    await Promise.all([
      this.renderer.loadAssets(),
      this.audio.init(),
      this.hydrateSave(),
      document.fonts?.ready?.catch(() => undefined) ?? Promise.resolve(),
    ]);

    this.updateMuteButton();
    this.loadTake(0, false);
    this.syncHud();

    registerAutoSave(() => ({ cut_to_perspective_save: this.saveData }), {
      intervalMs: 15000,
    });

    this.lastTs = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0, (now - this.lastTs) / 1000));
      this.lastTs = now;
      if (!this.paused) {
        this.step(dt);
      }
      this.renderer.render();
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  private async hydrateSave(): Promise<void> {
    const raw = await loadState<Partial<SaveData>>('cut_to_perspective_save', DEFAULT_SAVE);
    this.saveData = {
      schemaVersion: 1,
      bestScore: Number.isFinite(raw?.bestScore) ? Number(raw.bestScore) : 0,
      bestStars: Number.isFinite(raw?.bestStars) ? Number(raw.bestStars) : 0,
      totalCompleted: Number.isFinite(raw?.totalCompleted) ? Number(raw.totalCompleted) : 0,
    };
    if (this.saveData.bestScore > 0) {
      this.elTitleBestRecord.textContent = `BEST CUT: ${this.saveData.bestScore} PTS • ★ ${this.saveData.bestStars}/${SCENE_TAKES.length * 3}`;
      this.elTitleBestRecord.style.display = 'inline-block';
    }
  }

  private buildCameraButtons(): void {
    this.elCameraSwitcher.innerHTML = '';
    for (const meta of POV_MODES) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'cam-btn';
      btn.style.setProperty('--cam-accent', meta.accentColor);
      btn.dataset.pov = meta.id;
      btn.innerHTML = `
        <div class="cam-btn-top">
          <span class="cam-code">${meta.camCode}</span>
          <span class="cam-led"></span>
        </div>
        <div class="cam-name">${meta.shortName}</div>
        <div class="cam-sub">${meta.pronounTag}</div>
      `;
      btn.addEventListener('click', () => {
        this.audio.unlockAndStartBgm();
        this.selectCamera(meta.id);
      });
      this.elCameraSwitcher.appendChild(btn);
      this.camButtons.set(meta.id, btn);
    }
  }

  private bindEvents(): void {
    this.elBtnStart.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.startGame();
    });

    this.elBtnReplay.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.startGame();
    });

    this.elBtnHint.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      this.activateHint();
    });

    this.elBtnMute.addEventListener('click', () => {
      this.audio.toggleMute();
      this.updateMuteButton();
    });

    this.elBtnAction.addEventListener('click', () => {
      this.audio.unlockAndStartBgm();
      if (this.locked) {
        this.nextTake();
      } else {
        this.lockCut();
      }
    });

    // Clicking the script card while typing immediately reveals the full excerpt
    this.elScriptCard.addEventListener('click', () => {
      if (!this.typingComplete) {
        this.finishTyping();
      }
    });

    window.addEventListener('keydown', (e) => {
      if (e.repeat) return;
      if (this.screen === 'title') {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this.audio.unlockAndStartBgm();
          this.startGame();
        }
        return;
      }
      if (this.screen === 'gameover') {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          this.audio.unlockAndStartBgm();
          this.startGame();
        }
        return;
      }

      if (e.key === '1') this.selectCamera('first');
      else if (e.key === '2') this.selectCamera('second');
      else if (e.key === '3') this.selectCamera('third_limited');
      else if (e.key === '4') this.selectCamera('third_omniscient');
      else if (e.key === 'h' || e.key === 'H') this.activateHint();
      else if (e.key === 'm' || e.key === 'M') {
        this.audio.toggleMute();
        this.updateMuteButton();
      } else if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        if (this.locked) this.nextTake();
        else this.lockCut();
      }
    });
  }

  private currentTake(): SceneTake {
    return SCENE_TAKES[Math.min(this.takeIndex, SCENE_TAKES.length - 1)];
  }

  private getTakeClues(take: SceneTake): ClueInfo[] {
    return take.segments.filter((s) => s.clue).map((s) => s.clue!);
  }

  startGame(): void {
    this.screen = 'playing';
    this.takeIndex = 0;
    this.score = 0;
    this.totalStars = 0;
    this.results = [];
    this.elApp.classList.remove('overlay-active');
    this.elTitleOverlay.classList.add('hidden');
    this.elWrapOverlay.classList.add('hidden');
    this.renderer.setScreenMode('playing');
    this.audio.playClapper();
    this.loadTake(0, true);
    this.syncHud();
  }

  private loadTake(index: number, withTypewriter: boolean): void {
    this.takeIndex = index;
    this.locked = false;
    this.wrongAttemptsInTake = 0;
    this.hintUsedInTake = false;
    this.foundClueIds.clear();
    this.renderer.clearStamp();
    this.renderer.setTakeNumber(index + 1);

    // Pick a neutral starting camera that doesn't give away the answer on take > 0
    const take = this.currentTake();
    const defaultStart: PovMode =
      take.correctPov === 'first' ? 'third_limited' : 'first';
    this.activeCamera = defaultStart;
    this.renderer.setCamera(this.activeCamera, false);

    this.elScriptTitle.textContent = `SCENE ${String(take.takeNumber).padStart(2, '0')} — ${take.title}`;
    this.elScriptLocation.textContent = take.locationSlug;
    this.elBtnHint.classList.remove('active');

    this.totalScriptChars = take.segments.reduce((acc, s) => acc + s.text.length, 0);
    if (withTypewriter) {
      this.typedChars = 0;
      this.typingComplete = false;
      this.typeAccumulator = 0;
    } else {
      this.typedChars = this.totalScriptChars;
      this.typingComplete = true;
    }

    this.renderScriptDom();
    this.renderClueLog();
    this.setFeedback(
      '🎬 Tap pronoun & thought clues in the script, then switch to the matching POV camera!',
      'neutral'
    );
    this.elBtnAction.textContent = "LOCK DIRECTOR'S CUT";
    this.elBtnAction.classList.remove('next-mode');
    this.syncCameraButtons();
    this.syncHud();
  }

  private finishTyping(): void {
    this.typedChars = this.totalScriptChars;
    this.typingComplete = true;
    this.renderScriptDom();
  }

  private renderScriptDom(): void {
    const take = this.currentTake();
    this.elScriptBody.innerHTML = '';

    let remaining = this.typedChars;
    for (const seg of take.segments) {
      if (remaining <= 0) break;
      const visibleText =
        remaining >= seg.text.length ? seg.text : seg.text.slice(0, remaining);
      remaining -= seg.text.length;

      if (!seg.clue) {
        this.elScriptBody.appendChild(document.createTextNode(visibleText));
        continue;
      }

      const clue = seg.clue;
      const isFound = this.foundClueIds.has(clue.id);
      const tokens = visibleText.split(/(\s+)/);
      for (const tok of tokens) {
        if (!tok) continue;
        if (/^\s+$/.test(tok)) {
          this.elScriptBody.appendChild(document.createTextNode(tok));
          continue;
        }
        const span = document.createElement('span');
        span.textContent = tok;
        span.className = 'script-clue';
        if (isFound) {
          span.classList.add(clue.kind === 'pronoun' ? 'found-pronoun' : 'found-thought');
        } else if (this.hintUsedInTake) {
          span.classList.add('hint-glow');
        }
        span.addEventListener('click', (ev) => {
          ev.stopPropagation();
          this.audio.unlockAndStartBgm();
          if (!this.typingComplete) {
            this.finishTyping();
          }
          this.tagClue(clue);
        });
        this.elScriptBody.appendChild(span);
      }
    }
  }

  private tagClue(clue: ClueInfo): void {
    if (this.foundClueIds.has(clue.id)) return;
    this.foundClueIds.add(clue.id);
    this.score += 25;
    this.audio.playCluePop();
    navigator.vibrate?.(12);

    this.renderScriptDom();
    this.renderClueLog();
    this.syncHud();

    if (!this.locked) {
      const kindLabel = clue.kind === 'pronoun' ? 'Pronoun clue' : 'Thought-access clue';
      this.setFeedback(
        `✨ ${kindLabel} tagged: "${clue.label}" (+25 pts)! Now pick the matching POV camera.`,
        'neutral'
      );
    }
  }

  private renderClueLog(): void {
    const take = this.currentTake();
    const allClues = this.getTakeClues(take);
    this.elClueCountLabel.textContent = `CLUE LOG (${this.foundClueIds.size} / ${allClues.length})`;

    this.elClueTagsRow.innerHTML = '';
    if (this.foundClueIds.size === 0) {
      const ph = document.createElement('span');
      ph.className = 'clue-placeholder';
      ph.textContent = 'Tap pronouns & thought clues in the script to tag them (+25 pts each).';
      this.elClueTagsRow.appendChild(ph);
      return;
    }

    for (const clue of allClues) {
      if (!this.foundClueIds.has(clue.id)) continue;
      const pill = document.createElement('span');
      pill.className = `clue-pill ${clue.kind}`;
      pill.textContent =
        clue.kind === 'pronoun' ? `PRONOUN: ${clue.label}` : `THOUGHT: ${clue.label}`;
      this.elClueTagsRow.appendChild(pill);
    }
  }

  selectCamera(pov: PovMode): void {
    if (this.screen !== 'playing' || this.locked) return;
    if (this.activeCamera !== pov) {
      this.activeCamera = pov;
      this.renderer.setCamera(pov, true);
      this.audio.playCamSwitch();
      navigator.vibrate?.(10);
    }
    this.syncCameraButtons();
  }

  activateHint(): void {
    if (this.screen !== 'playing' || this.locked) return;
    this.hintUsedInTake = true;
    this.elBtnHint.classList.add('active');
    if (!this.typingComplete) {
      this.finishTyping();
    } else {
      this.renderScriptDom();
    }
    this.audio.playHintGlow();
    const take = this.currentTake();
    this.setFeedback(`💡 DIRECTOR'S HINT: ${take.hintTip}`, 'hint');
  }

  lockCut(): void {
    if (this.screen !== 'playing' || this.locked) return;
    if (!this.typingComplete) {
      this.finishTyping();
    }

    const take = this.currentTake();
    if (this.activeCamera === take.correctPov) {
      this.locked = true;
      const firstTry = this.wrongAttemptsInTake === 0;
      const stars =
        firstTry && !this.hintUsedInTake ? 3 : firstTry || !this.hintUsedInTake ? 2 : 1;
      const takeBonus = stars * 100;
      this.score += takeBonus;
      this.totalStars += stars;

      const totalClues = this.getTakeClues(take).length;
      this.results.push({
        takeId: take.id,
        pov: take.correctPov,
        stars,
        firstTry,
        cluesFound: this.foundClueIds.size,
        totalClues,
      });

      this.renderer.triggerStamp();
      this.audio.playStampWin();
      navigator.vibrate?.(25);

      this.setFeedback(
        `✅ DIRECTOR'S CUT! (+${takeBonus} pts, ${'★'.repeat(stars)}) ${take.successNote}`,
        'success'
      );

      this.elBtnAction.textContent =
        this.takeIndex + 1 < SCENE_TAKES.length ? 'NEXT TAKE →' : "DIRECTOR'S WRAP →";
      this.elBtnAction.classList.add('next-mode');
      this.syncCameraButtons();
      this.syncHud();
    } else {
      this.wrongAttemptsInTake++;
      this.renderer.triggerWrongPulse();
      this.audio.playWrongSoft();
      navigator.vibrate?.(18);
      const gentleNote =
        take.wrongNotes[this.activeCamera] ||
        'Check the pronouns and whose thoughts the narrator can see, then try another camera!';
      this.setFeedback(`🎥 RETAKE: ${gentleNote}`, 'warning');
    }
  }

  nextTake(): void {
    if (this.screen !== 'playing' || !this.locked) return;
    if (this.takeIndex + 1 < SCENE_TAKES.length) {
      this.audio.playClapper();
      this.loadTake(this.takeIndex + 1, true);
    } else {
      this.finishShoot();
    }
  }

  private async finishShoot(): Promise<void> {
    this.screen = 'gameover';
    this.renderer.setScreenMode('gameover');
    this.audio.playStampWin();

    const maxStars = SCENE_TAKES.length * 3;
    const firstTryCount = this.results.filter((r) => r.firstTry).length;
    const accuracyPct = Math.round((firstTryCount / SCENE_TAKES.length) * 100);

    let rank = 'ASSISTANT DIRECTOR';
    let sub = 'Nice shoot! Review the tricky Limited vs. Omniscient takes and go for 30 stars!';
    if (this.totalStars >= 26) {
      rank = 'MASTER AUTEUR';
      sub = 'Incredible camera instincts! Every narrative perspective locked with studio precision.';
    } else if (this.totalStars >= 20) {
      rank = 'LEAD DIRECTOR';
      sub = 'Strong eye for pronouns and thought clues! Your Director\'s Cut is ready for premiere.';
    }

    this.elWrapRank.textContent = rank;
    this.elWrapSubtitle.textContent = sub;
    this.elWrapScore.textContent = String(this.score);
    this.elWrapStars.textContent = `${this.totalStars}/${maxStars} ★`;
    this.elWrapAccuracy.textContent = `${accuracyPct}%`;

    // POV Mastery breakdown
    this.elWrapMastery.innerHTML = '';
    for (const meta of POV_MODES) {
      const povResults = this.results.filter((r) => r.pov === meta.id);
      const earned = povResults.reduce((acc, r) => acc + r.stars, 0);
      const possible = povResults.length * 3;
      const item = document.createElement('div');
      item.className = 'mastery-item';
      item.innerHTML = `
        <span style="color:${meta.accentColor};font-weight:700">${meta.shortName}</span>
        <span style="font-family:'Space Mono',monospace;color:#f8fafc">★ ${earned}/${possible}</span>
      `;
      this.elWrapMastery.appendChild(item);
    }

    this.elApp.classList.add('overlay-active');
    this.elWrapOverlay.classList.remove('hidden');

    // Persist best records
    this.saveData = {
      schemaVersion: 1,
      bestScore: Math.max(this.saveData.bestScore, this.score),
      bestStars: Math.max(this.saveData.bestStars, this.totalStars),
      totalCompleted: this.saveData.totalCompleted + 1,
    };
    await saveState('cut_to_perspective_save', this.saveData);
  }

  private setFeedback(text: string, tone: 'neutral' | 'success' | 'warning' | 'hint'): void {
    this.elFeedbackBar.textContent = text;
    this.elFeedbackBar.className = 'feedback-bar';
    if (tone !== 'neutral') {
      this.elFeedbackBar.classList.add(tone);
    }
  }

  private syncCameraButtons(): void {
    const meta = POV_MAP[this.activeCamera];
    this.elMonitorCamLabel.textContent = `${meta.camCode} • ${meta.shortName.toUpperCase()} (${meta.cameraLabel})`;
    this.elMonitorCamLabel.style.color = meta.accentColor;
    this.elMonitorLensLabel.textContent = meta.lensSpec;

    for (const [pov, btn] of this.camButtons.entries()) {
      btn.classList.toggle('active', pov === this.activeCamera);
      btn.classList.toggle('locked-correct', this.locked && pov === this.activeCamera);
    }
  }

  private syncHud(): void {
    this.elHudTake.textContent = `TAKE ${this.takeIndex + 1}/${SCENE_TAKES.length}`;
    this.elHudScore.textContent = `${this.score} PTS`;
    this.elHudStars.textContent = `★ ${this.totalStars}`;
  }

  private updateMuteButton(): void {
    const muted = this.audio.isMuted();
    this.elBtnMute.textContent = muted ? 'AUDIO OFF' : 'AUDIO ON';
    this.elBtnMute.style.color = muted ? '#94a3b8' : '#34d399';
    this.elBtnMute.style.borderColor = muted
      ? 'rgba(148, 163, 184, 0.35)'
      : 'rgba(52, 211, 153, 0.5)';
  }

  private step(dt: number): void {
    this.renderer.update(dt);

    // Typewriter progression
    if (this.screen === 'playing' && !this.typingComplete) {
      this.typeAccumulator += dt * 92;
      const charsToAdd = Math.floor(this.typeAccumulator);
      if (charsToAdd > 0) {
        this.typeAccumulator -= charsToAdd;
        const prev = this.typedChars;
        this.typedChars = Math.min(this.totalScriptChars, this.typedChars + charsToAdd);
        if (this.typedChars >= this.totalScriptChars) {
          this.typingComplete = true;
        }
        if (Math.floor(this.typedChars / 4) > Math.floor(prev / 4)) {
          this.audio.playTypewriter();
        }
        this.renderScriptDom();
      }
    }

    this.pollGamepad();
  }

  private pollGamepad(): void {
    const pads = navigator.getGamepads?.();
    if (!pads) return;
    const pad = pads[0];
    if (!pad) return;

    const pressed = (idx: number) => Boolean(pad.buttons[idx]?.pressed);
    const justPressed = (idx: number) => pressed(idx) && !this.prevGamepadButtons[idx];

    if (this.screen === 'playing') {
      if (justPressed(14) || justPressed(4)) {
        const idx = POV_MODES.findIndex((m) => m.id === this.activeCamera);
        this.selectCamera(POV_MODES[(idx + 3) % 4].id);
      } else if (justPressed(15) || justPressed(5)) {
        const idx = POV_MODES.findIndex((m) => m.id === this.activeCamera);
        this.selectCamera(POV_MODES[(idx + 1) % 4].id);
      } else if (justPressed(0)) {
        if (this.locked) this.nextTake();
        else this.lockCut();
      } else if (justPressed(3)) {
        this.activateHint();
      }
    } else if (justPressed(0) || justPressed(9)) {
      this.audio.unlockAndStartBgm();
      this.startGame();
    }

    this.prevGamepadButtons = pad.buttons.map((b) => b.pressed);
  }

  private getStateSnapshot(): GameStateSnapshot {
    const take = this.currentTake();
    return {
      screen: this.screen,
      score: this.score,
      lives: 3,
      takeIndex: this.takeIndex,
      totalTakes: SCENE_TAKES.length,
      activeCamera: this.activeCamera,
      locked: this.locked,
      starsEarned: this.totalStars,
      cluesFound: this.foundClueIds.size,
      totalCluesInTake: this.getTakeClues(take).length,
      hintActive: this.hintUsedInTake,
      player: {
        camera: this.activeCamera,
        takeNumber: take.takeNumber,
      },
    };
  }

  private exposeWindowHandle(): void {
    const self = this;
    window.game = {
      get state() {
        return self.getStateSnapshot();
      },
      sim(seconds: number) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          self.step(dt);
        }
        self.renderer.render();
      },
      pause() {
        self.paused = true;
      },
      resume() {
        self.paused = false;
        self.lastTs = performance.now();
      },
      startGame() {
        self.startGame();
      },
      selectCamera(pov: PovMode) {
        self.selectCamera(pov);
      },
      lockCut() {
        self.lockCut();
      },
      nextTake() {
        self.nextTake();
      },
      activateHint() {
        self.activateHint();
      },
    };
  }

  dispose(): void {
    cancelAnimationFrame(this.rafId);
    this.renderer.dispose();
    this.audio.dispose();
  }
}

const game = new CutToPerspectiveGame();
void game.boot();
