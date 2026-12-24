import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'gear_click'
  | 'press_clamp'
  | 'spark_zap'
  | 'steam_whistle'
  | 'chime_success'
  | 'bonus_chime'
  | 'buzzer_nonsense'
  | 'victory_fanfare';

class WorkshopSoundBank {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.28,
      sfxVolume: 0.72,
      muteStorageKey: 'word_weld_workshop_muted',
      defaultSfxMinGapMs: 40,
    });
  }

  async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.audio.load({
      bgm: 'assets/audio/workshop_bgm.mp3',
      gear_click: 'assets/audio/gear_click.wav',
      press_clamp: 'assets/audio/press_clamp.wav',
      spark_zap: 'assets/audio/spark_zap.wav',
      steam_whistle: 'assets/audio/steam_whistle.wav',
      chime_success: 'assets/audio/chime_success.wav',
      bonus_chime: 'assets/audio/bonus_chime.wav',
      buzzer_nonsense: 'assets/audio/buzzer_nonsense.wav',
      victory_fanfare: 'assets/audio/victory_fanfare.wav',
    });
  }

  unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.28, fadeMs: 450 });
    }
  }

  play(key: SfxKey, opts?: { volume?: number; rate?: number; jitter?: number }): void {
    this.audio.unlock();
    this.audio.playSfx(key, opts);
  }

  toggleMute(): boolean {
    this.audio.unlock();
    const muted = this.audio.toggleMute();
    if (!muted && !this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.28, fadeMs: 300 });
    }
    return muted;
  }

  isMuted(): boolean {
    return this.audio.isMuted();
  }
}

export const soundBank = new WorkshopSoundBank();
