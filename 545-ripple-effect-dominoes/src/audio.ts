import { createAudio, AudioManager } from '@pillowfort/web-kit/audio';

const TRACKS: Record<string, string> = {
  bgm: 'assets/audio/bgm_workshop.mp3',
  pickup: 'assets/audio/sfx_pickup.wav',
  place: 'assets/audio/sfx_place.wav',
  clack: 'assets/audio/sfx_clack.wav',
  bell: 'assets/audio/sfx_bell.wav',
  win: 'assets/audio/sfx_win.wav',
  stall: 'assets/audio/sfx_stall.wav',
  click: 'assets/audio/sfx_click.wav',
};

export class WorkshopAudio {
  private mgr: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.28,
      sfxVolume: 0.72,
      muteStorageKey: 'ripple_dominoes_muted',
      defaultSfxMinGapMs: 35,
    });
  }

  async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    try {
      await this.mgr.load(TRACKS);
    } catch {
      // Audio decode may fail on headless/restricted environments; keep silent gracefully
    }
  }

  unlockAndStartBgm(): void {
    try {
      this.mgr.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm('bgm', { loop: true, volume: 0.28, fadeMs: 600 });
      }
    } catch {
      // Ignore autoplay errors
    }
  }

  playPickup(): void {
    this.mgr.playSfx('pickup', { volume: 0.65, jitter: 0.06 });
  }

  playPlace(): void {
    this.mgr.playSfx('place', { volume: 0.75, jitter: 0.05 });
  }

  playClack(stepIndex: number): void {
    const rate = 0.92 + Math.min(stepIndex, 6) * 0.075;
    this.mgr.playSfx('clack', { volume: 0.85, rate, jitter: 0.02, minGapMs: 20 });
  }

  playBell(): void {
    this.mgr.playSfx('bell', { volume: 0.85 });
  }

  playWin(): void {
    this.mgr.playSfx('win', { volume: 0.85 });
  }

  playStall(): void {
    this.mgr.playSfx('stall', { volume: 0.85 });
  }

  playClick(): void {
    this.mgr.playSfx('click', { volume: 0.6, jitter: 0.04 });
  }

  toggleMute(): boolean {
    const muted = this.mgr.toggleMute();
    if (!muted) {
      this.unlockAndStartBgm();
      this.playClick();
    }
    return muted;
  }

  isMuted(): boolean {
    return this.mgr.isMuted();
  }
}
