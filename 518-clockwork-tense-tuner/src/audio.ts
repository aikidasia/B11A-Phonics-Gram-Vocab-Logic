import { createAudio } from '@pillowfort/web-kit/audio';

const TRACKS: Record<string, string> = {
  bgm: 'assets/audio/bgm_clockwork.mp3',
  lever: 'assets/audio/sfx_lever_click.wav',
  gear: 'assets/audio/sfx_gear_whir.wav',
  correct: 'assets/audio/sfx_correct.wav',
  static: 'assets/audio/sfx_static.wav',
  shard: 'assets/audio/sfx_shard.wav',
  glitch: 'assets/audio/sfx_glitch.wav',
  stabilize: 'assets/audio/sfx_stabilize.wav',
  upgrade: 'assets/audio/sfx_upgrade.wav',
  storm: 'assets/audio/sfx_storm.wav',
};

export class SoundBank {
  private audio = createAudio({
    bgmVolume: 0.34,
    sfxVolume: 0.72,
    muteStorageKey: 'clockwork_tense_tuner_mute',
    defaultSfxMinGapMs: 45,
  });
  private loaded = false;
  private bgmStarted = false;

  async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    try {
      await this.audio.load(TRACKS);
    } catch {
      // Ignore load errors in headless environments
    }
  }

  unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  playLever(rate = 1.0): void {
    this.audio.playSfx('lever', { volume: 0.7, rate, jitter: 0.05 });
  }

  playGear(): void {
    this.audio.playSfx('gear', { volume: 0.48, jitter: 0.08 });
  }

  playCorrect(combo = 1): void {
    const rate = Math.min(1.28, 1 + (combo - 1) * 0.05);
    this.audio.playSfx('correct', { volume: 0.8, rate });
  }

  playStatic(): void {
    this.audio.playSfx('static', { volume: 0.65, jitter: 0.1 });
  }

  playShard(): void {
    this.audio.playSfx('shard', { volume: 0.6, jitter: 0.08 });
  }

  playGlitch(): void {
    this.audio.playSfx('glitch', { volume: 0.55, jitter: 0.1 });
  }

  playStabilize(): void {
    this.audio.playSfx('stabilize', { volume: 0.7, jitter: 0.06 });
  }

  playUpgrade(): void {
    this.audio.playSfx('upgrade', { volume: 0.8 });
  }

  playStorm(): void {
    this.audio.playSfx('storm', { volume: 0.6 });
  }

  toggleMute(): boolean {
    const muted = this.audio.toggleMute();
    return muted;
  }

  isMuted(): boolean {
    return this.audio.isMuted();
  }
}
