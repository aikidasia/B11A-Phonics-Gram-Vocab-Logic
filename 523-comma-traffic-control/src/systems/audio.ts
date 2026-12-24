import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class GameAudio {
  private mgr: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.38,
      sfxVolume: 0.85,
      muteStorageKey: 'comma_traffic_muted',
      defaultSfxMinGapMs: 40,
    });
  }

  async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.mgr.load({
      bgm: 'assets/audio/bgm_city.mp3',
      comma_on: 'assets/audio/sfx_comma_on.wav',
      comma_off: 'assets/audio/sfx_comma_off.wav',
      success: 'assets/audio/sfx_success.wav',
      jam: 'assets/audio/sfx_jam.wav',
      clear: 'assets/audio/sfx_clear.wav',
      rush: 'assets/audio/sfx_rush.wav',
      click: 'assets/audio/sfx_click.wav',
    });
  }

  unlockAndStartBgm(): void {
    this.mgr.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, volume: 0.36, fadeMs: 600 });
    }
  }

  toggleMute(): boolean {
    this.mgr.unlock();
    this.mgr.toggleMute();
    return this.mgr.isMuted();
  }

  isMuted(): boolean {
    return this.mgr.isMuted();
  }

  playCommaOn(): void {
    this.mgr.playSfx('comma_on', { volume: 0.9, jitter: 0.05 });
  }

  playCommaOff(): void {
    this.mgr.playSfx('comma_off', { volume: 0.75, jitter: 0.05 });
  }

  playSuccess(combo = 1): void {
    const rate = Math.min(1.22, 1 + (combo - 1) * 0.035);
    this.mgr.playSfx('success', { volume: 0.9, rate });
  }

  playJam(): void {
    this.mgr.playSfx('jam', { volume: 0.92 });
  }

  playClear(): void {
    this.mgr.playSfx('clear', { volume: 0.85 });
  }

  playRush(): void {
    this.mgr.playSfx('rush', { volume: 0.9 });
  }

  playClick(): void {
    this.mgr.playSfx('click', { volume: 0.75 });
  }
}
