import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class WorkshopAudio {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'bossy_r_gearworks_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  public async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.audio.load({
      bgm: 'assets/audio/bgm_gearworks.mp3',
      switch: 'assets/audio/sfx_switch.wav',
      zap: 'assets/audio/sfx_zap.wav',
      chime: 'assets/audio/sfx_chime.wav',
      gearLock: 'assets/audio/sfx_gear_lock.wav',
      fizz: 'assets/audio/sfx_fizz.wav',
      fanfare: 'assets/audio/sfx_fanfare.wav',
      tick: 'assets/audio/sfx_tick.wav',
    });
  }

  public unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  public playSfx(
    key: 'switch' | 'zap' | 'chime' | 'gearLock' | 'fizz' | 'fanfare' | 'tick',
    opts?: { volume?: number; rate?: number; jitter?: number }
  ): void {
    this.audio.playSfx(key, opts);
  }

  public toggleMute(): boolean {
    const muted = this.audio.toggleMute();
    if (muted && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore speech synthesis errors on restricted platforms
      }
    }
    return muted;
  }

  public isMuted(): boolean {
    return this.audio.isMuted();
  }

  /**
   * Speaks the target word clearly using Web Speech API, with graceful fallback.
   */
  public speakWord(word: string): void {
    if (this.isMuted()) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      const synth = window.speechSynthesis;
      synth.cancel();
      const utter = new SpeechSynthesisUtterance(word);
      utter.lang = 'en-US';
      utter.rate = 0.88;
      utter.pitch = 1.05;
      utter.volume = 0.95;
      const voices = synth.getVoices();
      const enVoice =
        voices.find((v) => v.lang.startsWith('en-US') && /natural|google|samantha|aria/i.test(v.name)) ||
        voices.find((v) => v.lang.startsWith('en'));
      if (enVoice) utter.voice = enVoice;
      synth.speak(utter);
    } catch {
      // Graceful fallback when speech synthesis is unavailable
    }
  }

  public dispose(): void {
    if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // Ignore
      }
    }
    this.audio.dispose();
  }
}
