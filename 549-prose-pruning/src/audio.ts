import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

const SFX_TRACKS: Record<string, string> = {
  bgm: 'assets/audio/garden_bgm.mp3',
  snip: 'assets/audio/snip.wav',
  sharp_snip: 'assets/audio/sharp_snip.wav',
  error: 'assets/audio/error.wav',
  select: 'assets/audio/select.wav',
  butterfly: 'assets/audio/butterfly.wav',
  plant: 'assets/audio/plant.wav',
  complete: 'assets/audio/complete.wav',
  choke: 'assets/audio/choke.wav',
};

export class GardenAudio {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'prose_pruning_muted',
      defaultSfxMinGapMs: 40,
    });
  }

  async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.audio.load(SFX_TRACKS);
  }

  unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  play(key: keyof typeof SFX_TRACKS, opts?: { volume?: number; jitter?: number }): void {
    if (key === 'bgm') return;
    this.audio.unlock();
    this.audio.playSfx(key, {
      volume: opts?.volume ?? 0.85,
      jitter: opts?.jitter ?? 0.06,
    });
  }

  toggleMute(): boolean {
    const muted = this.audio.toggleMute();
    return muted;
  }

  isMuted(): boolean {
    return this.audio.isMuted();
  }
}
