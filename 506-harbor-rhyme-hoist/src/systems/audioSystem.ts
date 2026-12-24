import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class HarborAudio {
  private readonly manager: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'harbor_rhyme_hoist_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  public async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.manager.load({
      bgm: 'assets/audio/bgm_harbor.mp3',
      grab: 'assets/audio/sfx_grab.wav',
      drop: 'assets/audio/sfx_drop.wav',
      match: 'assets/audio/sfx_match.wav',
      gold: 'assets/audio/sfx_gold.wav',
      foghorn: 'assets/audio/sfx_foghorn.wav',
      bargeClear: 'assets/audio/sfx_barge_clear.wav',
      click: 'assets/audio/sfx_click.wav',
    });
  }

  public unlockAndStartBgm(): void {
    this.manager.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  public playSfx(
    key: 'grab' | 'drop' | 'match' | 'gold' | 'foghorn' | 'bargeClear' | 'click',
    rate = 1.0,
  ): void {
    this.manager.playSfx(key, { rate, jitter: 0.03 });
  }

  public isMuted(): boolean {
    return this.manager.isMuted();
  }

  public toggleMute(): boolean {
    this.manager.unlock();
    this.manager.toggleMute();
    if (!this.manager.isMuted() && !this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 400 });
    }
    return this.manager.isMuted();
  }

  public vibrate(ms: number): void {
    try {
      navigator.vibrate?.(ms);
    } catch {
      // Ignore on unsupported browsers
    }
  }
}
