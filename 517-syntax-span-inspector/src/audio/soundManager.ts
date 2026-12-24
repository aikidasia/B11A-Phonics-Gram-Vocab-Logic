import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class SoundManager {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.32,
      sfxVolume: 0.72,
      muteStorageKey: 'syntax_span_inspector_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    try {
      await this.audio.load({
        bgm: 'assets/audio/bgm_blueprint.mp3',
        weld: 'assets/audio/weld_spark.wav',
        horn: 'assets/audio/warning_horn.wav',
        heavy: 'assets/audio/heavy_alert.wav',
        pass: 'assets/audio/truck_pass.wav',
        click: 'assets/audio/ui_click.wav',
        error: 'assets/audio/error_buzz.wav',
        complete: 'assets/audio/shift_complete.wav',
      });
    } catch {
      // Ignore audio load failures in headless/offline edge cases
    }
  }

  unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.32, fadeMs: 600 });
    }
  }

  toggleMute(): boolean {
    this.audio.unlock();
    const muted = this.audio.toggleMute();
    return muted;
  }

  isMuted(): boolean {
    return this.audio.isMuted();
  }

  playWeldSpark(): void {
    this.audio.playSfx('weld', { volume: 0.8, jitter: 0.04 });
  }

  playWarningHorn(): void {
    this.audio.playSfx('horn', { volume: 0.9, minGapMs: 300 });
  }

  playHeavyAlert(): void {
    this.audio.playSfx('heavy', { volume: 0.75, minGapMs: 400 });
  }

  playTruckPass(): void {
    this.audio.playSfx('pass', { volume: 0.65, jitter: 0.03 });
  }

  playUiClick(): void {
    this.audio.playSfx('click', { volume: 0.55, jitter: 0.05 });
  }

  playErrorBuzz(): void {
    this.audio.playSfx('error', { volume: 0.65 });
  }

  playShiftComplete(): void {
    this.audio.playSfx('complete', { volume: 0.8 });
  }

  dispose(): void {
    this.audio.dispose();
  }
}
