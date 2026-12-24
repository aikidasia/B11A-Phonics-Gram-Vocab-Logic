import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

const TRACKS: Record<string, string> = {
  bgm: 'assets/audio/museum_bgm.mp3',
  slide: 'assets/audio/sfx_slide.wav',
  error: 'assets/audio/sfx_error.wav',
  correct: 'assets/audio/sfx_correct.wav',
  button: 'assets/audio/sfx_button.wav',
  complete: 'assets/audio/sfx_complete.wav',
};

class VaultAudio {
  private manager: AudioManager;
  private loaded = false;
  private loadingPromise: Promise<void> | null = null;
  private bgmStarted = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'possessive_apostrophe_vault_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  public async unlockAndStart(): Promise<void> {
    this.manager.unlock();
    if (!this.loaded) {
      if (!this.loadingPromise) {
        this.loadingPromise = this.manager.load(TRACKS).then(() => {
          this.loaded = true;
        });
      }
      await this.loadingPromise;
    }
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, fadeMs: 600 });
    }
  }

  public preload(): void {
    if (!this.loadingPromise) {
      this.loadingPromise = this.manager.load(TRACKS).then(() => {
        this.loaded = true;
      });
    }
  }

  public playSlide(): void {
    this.manager.unlock();
    this.manager.playSfx('slide', { volume: 0.85, jitter: 0.04 });
  }

  public playError(): void {
    this.manager.unlock();
    this.manager.playSfx('error', { volume: 0.85 });
  }

  public playCorrect(): void {
    this.manager.unlock();
    this.manager.playSfx('correct', { volume: 0.92 });
  }

  public playButton(): void {
    this.manager.unlock();
    this.manager.playSfx('button', { volume: 0.75, jitter: 0.03 });
  }

  public playComplete(): void {
    this.manager.unlock();
    this.manager.playSfx('complete', { volume: 0.9 });
  }

  public toggleMute(): boolean {
    this.manager.unlock();
    const muted = this.manager.toggleMute();
    if (!muted && !this.bgmStarted && this.loaded) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, fadeMs: 400 });
    }
    return muted;
  }

  public isMuted(): boolean {
    return this.manager.isMuted();
  }
}

export const vaultAudio = new VaultAudio();
