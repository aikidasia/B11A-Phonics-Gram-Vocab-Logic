import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

const SFX_URLS = {
  bgm: 'assets/audio/studio_bgm.mp3',
  dialClick: 'assets/audio/dial_click.wav',
  routeCorrect: 'assets/audio/route_correct.wav',
  hybridBonus: 'assets/audio/hybrid_bonus.wav',
  staticGlitch: 'assets/audio/static_glitch.wav',
  shiftComplete: 'assets/audio/shift_complete.wav',
  beltWhoosh: 'assets/audio/belt_whoosh.wav',
};

class StudioAudio {
  private manager: AudioManager;
  private loaded = false;
  private bgmPlaying = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'channel_pie_studio_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  async init(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    try {
      await this.manager.load(SFX_URLS);
    } catch {
      // Fail softly if audio decoding is blocked in headless browsers
    }
  }

  unlockAndStartBgm(): void {
    this.manager.unlock();
    if (!this.loaded) {
      void this.init().then(() => {
        if (!this.bgmPlaying) {
          this.bgmPlaying = true;
          this.manager.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 450 });
        }
      });
      return;
    }
    if (!this.bgmPlaying) {
      this.bgmPlaying = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 450 });
    }
  }

  playDialClick(): void {
    this.manager.playSfx('dialClick', { volume: 0.7, jitter: 0.04 });
  }

  playCorrect(streak: number): void {
    const rate = Math.min(1.26, 1.0 + Math.max(0, streak - 1) * 0.035);
    this.manager.playSfx('routeCorrect', { volume: 0.75, rate });
  }

  playHybrid(): void {
    this.manager.playSfx('hybridBonus', { volume: 0.85 });
  }

  playStaticGlitch(): void {
    this.manager.playSfx('staticGlitch', { volume: 0.85, minGapMs: 120 });
  }

  playShiftComplete(): void {
    this.manager.playSfx('shiftComplete', { volume: 0.8 });
  }

  playBeltWhoosh(): void {
    this.manager.playSfx('beltWhoosh', { volume: 0.32, jitter: 0.08 });
  }

  toggleMute(): boolean {
    return this.manager.toggleMute();
  }

  isMuted(): boolean {
    return this.manager.isMuted();
  }
}

export const studioAudio = new StudioAudio();
