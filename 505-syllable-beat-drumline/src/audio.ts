import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export const AUDIO_TRACKS = {
  bgm: 'assets/audio/parade_bgm.mp3',
  snare: 'assets/audio/sfx_snare.wav',
  bass: 'assets/audio/sfx_bass.wav',
  cymbal: 'assets/audio/sfx_cymbal.wav',
  slice: 'assets/audio/sfx_slice.wav',
  unslice: 'assets/audio/sfx_unslice.wav',
  stumble: 'assets/audio/sfx_stumble.wav',
  fanfare: 'assets/audio/sfx_fanfare.wav',
  fever: 'assets/audio/sfx_fever.wav',
  brush: 'assets/audio/sfx_brush.wav',
  ui: 'assets/audio/sfx_ui.wav',
} as const;

class ParadeAudio {
  public readonly manager: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.85,
      muteStorageKey: 'syllable_drumline_muted',
      defaultSfxMinGapMs: 30,
    });
  }

  public async initAndLoad(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.manager.load(AUDIO_TRACKS);
  }

  public unlockAndStartBgm(): void {
    void this.manager.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  public setFeverDuck(active: boolean): void {
    this.manager.setBgmVolume(active ? 0.44 : 0.34);
  }

  public playBeat(stressed: boolean, isFinal: boolean): void {
    if (stressed) {
      this.manager.playSfx('bass', { volume: 0.9, jitter: 0.04 });
      if (isFinal) {
        this.manager.playSfx('cymbal', { volume: 0.72, jitter: 0.03 });
      }
    } else {
      this.manager.playSfx('snare', { volume: 0.82, jitter: 0.06 });
      if (isFinal) {
        this.manager.playSfx('cymbal', { volume: 0.55, jitter: 0.04 });
      }
    }
  }

  public playSlice(placed: boolean): void {
    this.manager.playSfx(placed ? 'slice' : 'unslice', {
      volume: 0.72,
      jitter: 0.06,
    });
  }

  public playStumble(): void {
    this.manager.playSfx('stumble', { volume: 0.85 });
  }

  public playFanfare(): void {
    this.manager.playSfx('fanfare', { volume: 0.8 });
  }

  public playFever(): void {
    this.manager.playSfx('fever', { volume: 0.9 });
  }

  public playBrush(): void {
    this.manager.playSfx('brush', { volume: 0.65, jitter: 0.12 });
  }

  public playUi(): void {
    this.manager.playSfx('ui', { volume: 0.65 });
  }

  public toggleMute(): boolean {
    return this.manager.toggleMute();
  }

  public isMuted(): boolean {
    return this.manager.isMuted();
  }

  /** Optional spoken pronunciation cue using browser SpeechSynthesis when unmuted */
  public speakWord(word: string, slow = false): void {
    if (this.manager.isMuted()) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(word);
      utter.lang = 'en-US';
      utter.rate = slow ? 0.72 : 0.92;
      utter.pitch = 1.08;
      utter.volume = 0.85;
      window.speechSynthesis.speak(utter);
    } catch {
      // SpeechSynthesis unavailable in headless/restricted browsers; silently ignore
    }
  }
}

export const paradeAudio = new ParadeAudio();
