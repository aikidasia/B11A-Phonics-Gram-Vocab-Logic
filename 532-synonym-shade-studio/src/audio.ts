import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class StudioAudio {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.36,
      sfxVolume: 0.72,
      muteStorageKey: 'synonym_shade_studio_muted',
      defaultSfxMinGapMs: 40,
    });
  }

  public async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    try {
      await this.audio.load({
        bgm: 'assets/audio/twilight_studio_bgm.mp3',
        place: 'assets/audio/sfx_place.wav',
        chime: 'assets/audio/sfx_chime.wav',
        brush: 'assets/audio/sfx_brush.wav',
        nudge: 'assets/audio/sfx_nudge.wav',
        complete: 'assets/audio/sfx_complete.wav',
        fanfare: 'assets/audio/sfx_fanfare.wav',
      });
    } catch {
      // Ignore load issues in restricted/headless environments
    }
  }

  public unlockAndStartBgm(): void {
    void this.audio.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.36, fadeMs: 600 });
    }
  }

  public playPlace(): void {
    this.audio.playSfx('place', { volume: 0.7, jitter: 0.05 });
  }

  public playChime(): void {
    this.audio.playSfx('chime', { volume: 0.75 });
  }

  public playBrush(): void {
    this.audio.playSfx('brush', { volume: 0.85, jitter: 0.04 });
  }

  public playNudge(): void {
    this.audio.playSfx('nudge', { volume: 0.65 });
  }

  public playComplete(): void {
    this.audio.playSfx('complete', { volume: 0.8 });
  }

  public playFanfare(): void {
    this.audio.playSfx('fanfare', { volume: 0.85 });
  }

  public toggleMute(): boolean {
    void this.audio.unlock();
    this.audio.toggleMute();
    return this.audio.isMuted();
  }

  public isMuted(): boolean {
    return this.audio.isMuted();
  }
}
