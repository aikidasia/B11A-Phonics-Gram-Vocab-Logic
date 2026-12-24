import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

const TRACKS = {
  bgm: 'assets/audio/bgm_workshop.mp3',
  dial_click: 'assets/audio/dial_click.wav',
  ui_click: 'assets/audio/ui_click.wav',
  calibrate_magic: 'assets/audio/calibrate_magic.wav',
  stamp_thud: 'assets/audio/stamp_thud.wav',
  owl_hoot: 'assets/audio/owl_hoot.wav',
  wrong_buzz: 'assets/audio/wrong_buzz.wav',
  streak_fanfare: 'assets/audio/streak_fanfare.wav',
} as const;

export class LabAudio {
  private readonly manager: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'idiom_mirror_lab_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  async init(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    try {
      await this.manager.load(TRACKS);
    } catch {
      // Non-fatal in headless environments without audio codecs
    }
  }

  unlockAndStartBgm(): void {
    this.manager.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  toggleMute(): boolean {
    this.manager.unlock();
    const muted = this.manager.toggleMute();
    if (!muted && !this.bgmStarted) {
      this.unlockAndStartBgm();
    }
    return muted;
  }

  isMuted(): boolean {
    return this.manager.isMuted();
  }

  playDialClick(): void {
    this.manager.playSfx('dial_click', { volume: 0.65, jitter: 0.08 });
  }

  playUiClick(): void {
    this.manager.playSfx('ui_click', { volume: 0.55, jitter: 0.05 });
  }

  playCalibrateMagic(): void {
    this.manager.playSfx('calibrate_magic', { volume: 0.85 });
  }

  playStampThud(): void {
    this.manager.playSfx('stamp_thud', { volume: 0.82 });
  }

  playOwlHoot(): void {
    this.manager.playSfx('owl_hoot', { volume: 0.75 });
  }

  playWrong(): void {
    this.manager.playSfx('wrong_buzz', { volume: 0.68 });
  }

  playStreakFanfare(): void {
    this.manager.playSfx('streak_fanfare', { volume: 0.88 });
  }

  dispose(): void {
    this.manager.dispose();
  }
}
