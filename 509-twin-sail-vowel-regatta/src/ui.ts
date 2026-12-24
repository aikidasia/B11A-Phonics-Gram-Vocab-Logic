import {
  BuoyWord,
  GameSnapshot,
  LEFT_VOWELS,
  LeftVowel,
  RIGHT_VOWELS,
  RightVowel,
} from './types';
import { COMPASS_COST, VANE_COST, getVarnishCost } from './storage';
import { regattaAudio } from './audio';

export interface UIActions {
  onStart: () => void;
  onSelectLeft: (v: LeftVowel) => void;
  onSelectRight: (v: RightVowel) => void;
  onHoist: () => void;
  onOpenShop: () => void;
  onCloseShop: () => void;
  onNextLeg: () => void;
  onBuyVarnish: () => void;
  onBuyCompass: () => void;
  onBuyVane: () => void;
}

export class RegattaUI {
  private titleOverlay: HTMLElement;
  private hudLayer: HTMLElement;
  private harborModal: HTMLElement;

  private btnStart: HTMLButtonElement;
  private btnHoist: HTMLButtonElement;
  private hoistPairLabel: HTMLElement;
  private btnShop: HTMLButtonElement;
  private btnMute: HTMLButtonElement;

  private hudLeg: HTMLElement;
  private hudBuoys: HTMLElement;
  private hudWord: HTMLElement;
  private hudClue: HTMLElement;
  private hudCompass: HTMLElement;
  private hudVane: HTMLElement;
  private hudStarsVal: HTMLElement;
  private hudStreak: HTMLElement;
  private feedbackToast: HTMLElement;

  private harborTitle: HTMLElement;
  private harborStarsVal: HTMLElement;
  private harborSummary: HTMLElement;
  private statWords: HTMLElement;
  private statStreak: HTMLElement;
  private statScore: HTMLElement;
  private varnishLvl: HTMLElement;
  private buyVarnish: HTMLButtonElement;
  private buyCompass: HTMLButtonElement;
  private buyVane: HTMLButtonElement;
  private btnHarborPrimary: HTMLButtonElement;
  private btnHarborSecondary: HTMLButtonElement;

  private leftBtns: HTMLButtonElement[] = [];
  private rightBtns: HTMLButtonElement[] = [];

  private toastTimer: number | null = null;
  private harborMode: 'shop' | 'leg_clear' | 'regatta_win' = 'shop';
  private actions: UIActions;

  constructor(actions: UIActions) {
    this.actions = actions;

    this.titleOverlay = document.getElementById('title-overlay')!;
    this.hudLayer = document.getElementById('hud-layer')!;
    this.harborModal = document.getElementById('harbor-modal')!;

    this.btnStart = document.getElementById('btn-start') as HTMLButtonElement;
    this.btnHoist = document.getElementById('btn-hoist') as HTMLButtonElement;
    this.hoistPairLabel = document.getElementById('hoist-pair-label')!;
    this.btnShop = document.getElementById('btn-shop') as HTMLButtonElement;
    this.btnMute = document.getElementById('btn-mute') as HTMLButtonElement;

    this.hudLeg = document.getElementById('hud-leg')!;
    this.hudBuoys = document.getElementById('hud-buoys')!;
    this.hudWord = document.getElementById('hud-word')!;
    this.hudClue = document.getElementById('hud-clue')!;
    this.hudCompass = document.getElementById('hud-compass')!;
    this.hudVane = document.getElementById('hud-vane')!;
    this.hudStarsVal = document.getElementById('hud-stars-val')!;
    this.hudStreak = document.getElementById('hud-streak')!;
    this.feedbackToast = document.getElementById('feedback-toast')!;

    this.harborTitle = document.getElementById('harbor-title')!;
    this.harborStarsVal = document.getElementById('harbor-stars-val')!;
    this.harborSummary = document.getElementById('harbor-summary')!;
    this.statWords = document.getElementById('stat-words')!;
    this.statStreak = document.getElementById('stat-streak')!;
    this.statScore = document.getElementById('stat-score')!;
    this.varnishLvl = document.getElementById('varnish-lvl')!;
    this.buyVarnish = document.getElementById('buy-varnish') as HTMLButtonElement;
    this.buyCompass = document.getElementById('buy-compass') as HTMLButtonElement;
    this.buyVane = document.getElementById('buy-vane') as HTMLButtonElement;
    this.btnHarborPrimary = document.getElementById('btn-harbor-primary') as HTMLButtonElement;
    this.btnHarborSecondary = document.getElementById('btn-harbor-secondary') as HTMLButtonElement;

    this.leftBtns = Array.from(document.querySelectorAll('#left-vowel-btns .vowel-btn'));
    this.rightBtns = Array.from(document.querySelectorAll('#right-vowel-btns .vowel-btn'));

    this.applyDeviceCopy();
    this.bindEvents();
    this.syncMuteLabel();
  }

  private applyDeviceCopy(): void {
    const isCoarse = window.matchMedia?.('(pointer: coarse)').matches ?? false;
    const titleHint = document.getElementById('title-hint');
    const leftHint = document.getElementById('left-key-hint');
    const rightHint = document.getElementById('right-key-hint');
    if (isCoarse) {
      if (titleHint) titleHint.textContent = 'Tap Left & Right sail letters, then tap HOIST!';
      if (leftHint) leftHint.textContent = '';
      if (rightHint) rightHint.textContent = '';
    }
  }

  private bindEvents(): void {
    const startHandler = () => {
      void regattaAudio.initAndUnlock();
      regattaAudio.play('click');
      this.actions.onStart();
    };

    this.btnStart.addEventListener('click', startHandler);
    // Allow tapping anywhere on title backdrop to start
    this.titleOverlay.addEventListener('click', (e) => {
      if (e.target === this.titleOverlay) {
        startHandler();
      }
    });

    this.leftBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        void regattaAudio.initAndUnlock();
        const v = btn.dataset.vowel as LeftVowel;
        if (LEFT_VOWELS.includes(v)) {
          this.actions.onSelectLeft(v);
        }
      });
    });

    this.rightBtns.forEach((btn) => {
      btn.addEventListener('click', () => {
        void regattaAudio.initAndUnlock();
        const v = btn.dataset.vowel as RightVowel;
        if (RIGHT_VOWELS.includes(v)) {
          this.actions.onSelectRight(v);
        }
      });
    });

    this.btnHoist.addEventListener('click', () => {
      void regattaAudio.initAndUnlock();
      this.actions.onHoist();
    });

    this.btnShop.addEventListener('click', () => {
      void regattaAudio.initAndUnlock();
      regattaAudio.play('click');
      this.actions.onOpenShop();
    });

    this.btnMute.addEventListener('click', () => {
      void regattaAudio.initAndUnlock();
      regattaAudio.toggleMute();
      this.syncMuteLabel();
    });

    this.buyVarnish.addEventListener('click', () => this.actions.onBuyVarnish());
    this.buyCompass.addEventListener('click', () => this.actions.onBuyCompass());
    this.buyVane.addEventListener('click', () => this.actions.onBuyVane());

    this.btnHarborPrimary.addEventListener('click', () => {
      regattaAudio.play('click');
      if (this.harborMode === 'shop') {
        this.actions.onCloseShop();
      } else {
        this.actions.onNextLeg();
      }
    });

    this.btnHarborSecondary.addEventListener('click', () => {
      regattaAudio.play('click');
      this.actions.onCloseShop();
    });
  }

  private syncMuteLabel(): void {
    this.btnMute.textContent = regattaAudio.isMuted() ? 'Muted' : 'SFX On';
  }

  showTitle(): void {
    this.titleOverlay.classList.remove('hidden');
    this.hudLayer.classList.add('hidden');
    this.harborModal.classList.add('hidden');
  }

  showPlaying(): void {
    this.titleOverlay.classList.add('hidden');
    this.hudLayer.classList.remove('hidden');
    this.harborModal.classList.add('hidden');
  }

  showHarbor(
    mode: 'shop' | 'leg_clear' | 'regatta_win',
    snapshot: GameSnapshot,
    wordsSpelled: number,
  ): void {
    this.harborMode = mode;
    this.harborModal.classList.remove('hidden');

    const shopHeading = this.harborModal.querySelector('.shop-heading') as HTMLElement | null;
    if (mode === 'shop') {
      this.harborTitle.textContent = 'Harbor Outfitters';
      this.harborSummary.classList.add('hidden');
      shopHeading?.classList.add('hidden');
      this.btnHarborPrimary.textContent = 'Back to Sea';
      this.btnHarborSecondary.classList.add('hidden');
    } else if (mode === 'leg_clear') {
      this.harborTitle.textContent = `${snapshot.legName} Cleared!`;
      this.harborSummary.classList.remove('hidden');
      shopHeading?.classList.remove('hidden');
      this.btnHarborPrimary.textContent = 'Sail Next Leg';
      this.btnHarborSecondary.classList.add('hidden');
    } else {
      this.harborTitle.textContent = 'Regatta Champion!';
      this.harborSummary.classList.remove('hidden');
      shopHeading?.classList.remove('hidden');
      this.btnHarborPrimary.textContent = 'Endless Coastal Lap';
      this.btnHarborSecondary.textContent = 'Replay Leg 1';
      this.btnHarborSecondary.classList.remove('hidden');
    }

    this.statWords.textContent = String(wordsSpelled);
    this.statStreak.textContent = String(snapshot.bestStreak);
    this.statScore.textContent = String(snapshot.score);
    this.syncShopButtons(snapshot);
  }

  hideHarbor(): void {
    this.harborModal.classList.add('hidden');
  }

  syncState(snapshot: GameSnapshot, solvedCurrent = false): void {
    this.hudLeg.textContent = snapshot.legName;
    const shownBuoy = Math.min(snapshot.buoyIndex + 1, snapshot.buoyTotal);
    this.hudBuoys.textContent = `Buoy ${shownBuoy} / ${snapshot.buoyTotal}`;
    this.hudStarsVal.textContent = String(snapshot.stars);

    if (snapshot.streak >= 2) {
      this.hudStreak.textContent = `${snapshot.streak}x Streak`;
      this.hudStreak.classList.remove('hidden');
    } else {
      this.hudStreak.classList.add('hidden');
    }

    // Current buoy word card
    if (snapshot.currentWord) {
      this.hudWord.innerHTML = this.formatWordHtml(snapshot.currentWord, solvedCurrent);
      this.hudClue.textContent = snapshot.currentWord.clue;
    } else {
      this.hudWord.textContent = 'HARBOR FINISH!';
      this.hudClue.textContent = 'Cross the golden finish buoy!';
    }

    // Compass Charm preview
    if (snapshot.upgrades.compassCharm && snapshot.nextWord) {
      const nw = snapshot.nextWord;
      this.hudCompass.textContent = `Compass Next: ${nw.prefix} _ _ ${nw.suffix} (${nw.clue})`;
      this.hudCompass.classList.remove('hidden');
    } else {
      this.hudCompass.classList.add('hidden');
    }

    // Weather Vane current warning
    if (snapshot.upgrades.weatherVane) {
      this.hudVane.textContent = `Vane: ${snapshot.currentInfo.label}`;
      this.hudVane.classList.remove('hidden');
    } else {
      this.hudVane.classList.add('hidden');
    }

    // Sail vowel buttons
    this.leftBtns.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.vowel === snapshot.leftVowel);
    });
    this.rightBtns.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.vowel === snapshot.rightVowel);
    });

    this.hoistPairLabel.textContent = `Team: ${snapshot.leftVowel}${snapshot.rightVowel}`;

    if (!this.harborModal.classList.contains('hidden')) {
      this.syncShopButtons(snapshot);
    }
  }

  private syncShopButtons(snapshot: GameSnapshot): void {
    this.harborStarsVal.textContent = String(snapshot.stars);

    const vLvl = snapshot.upgrades.hullVarnish;
    this.varnishLvl.textContent = `Lv ${vLvl}/3`;
    if (vLvl >= 3) {
      this.buyVarnish.textContent = 'Maxed Out';
      this.buyVarnish.disabled = true;
    } else {
      const cost = getVarnishCost(vLvl);
      this.buyVarnish.textContent = `Upgrade (${cost} ★)`;
      this.buyVarnish.disabled = snapshot.stars < cost;
    }

    if (snapshot.upgrades.compassCharm) {
      this.buyCompass.textContent = 'Unlocked';
      this.buyCompass.disabled = true;
    } else {
      this.buyCompass.textContent = `Unlock (${COMPASS_COST} ★)`;
      this.buyCompass.disabled = snapshot.stars < COMPASS_COST;
    }

    if (snapshot.upgrades.weatherVane) {
      this.buyVane.textContent = 'Unlocked';
      this.buyVane.disabled = true;
    } else {
      this.buyVane.textContent = `Unlock (${VANE_COST} ★)`;
      this.buyVane.disabled = snapshot.stars < VANE_COST;
    }
  }

  private formatWordHtml(w: BuoyWord, solved: boolean): string {
    const teamLetters = solved
      ? `<span class="filled-slot">${w.team[0].toUpperCase()}</span><span class="filled-slot">${w.team[1].toUpperCase()}</span>`
      : `<span class="blank-slot">_</span><span class="blank-slot">_</span>`;
    return `${w.prefix}${teamLetters}${w.suffix}`;
  }

  showToast(message: string, tone: 'good' | 'luff' | 'info' = 'info'): void {
    this.feedbackToast.textContent = message;
    this.feedbackToast.className = `show ${tone}`;
    if (this.toastTimer !== null) {
      window.clearTimeout(this.toastTimer);
    }
    this.toastTimer = window.setTimeout(() => {
      this.feedbackToast.classList.remove('show');
    }, 1850);
  }
}
