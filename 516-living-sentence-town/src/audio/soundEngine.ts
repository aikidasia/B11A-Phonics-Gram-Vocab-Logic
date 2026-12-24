import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class SoundEngine {
  private audio: AudioManager;
  private bgmLoaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'living_sentence_town_muted',
      defaultSfxMinGapMs: 40,
    });
  }

  public unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.bgmLoaded) {
      this.bgmLoaded = true;
      void this.audio.load({ town_bgm: 'assets/audio/town_bgm.mp3' }).then(({ loaded }) => {
        if (loaded.includes('town_bgm') && !this.bgmStarted) {
          this.bgmStarted = true;
          this.audio.playBgm('town_bgm', { loop: true, volume: 0.34, fadeMs: 600 });
        }
      });
    } else if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('town_bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  public isMuted(): boolean {
    return this.audio.isMuted();
  }

  public toggleMute(): boolean {
    this.audio.unlock();
    this.audio.toggleMute();
    return this.audio.isMuted();
  }

  private playTone(
    freqStart: number,
    freqEnd: number,
    duration: number,
    type: OscillatorType = 'triangle',
    gainPeak = 0.25,
    delay = 0
  ): void {
    const ctx = this.audio.context;
    const bus = this.audio.sfxGain;
    if (!ctx || !bus || this.audio.isMuted()) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freqStart, now);
    if (freqEnd !== freqStart) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(40, freqEnd), now + duration);
    }

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(gainPeak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(bus);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playPickup(): void {
    this.audio.unlock();
    this.playTone(390, 560, 0.09, 'sine', 0.22);
  }

  public playSnapValid(): void {
    this.audio.unlock();
    this.playTone(523.25, 659.25, 0.11, 'triangle', 0.28, 0);
    this.playTone(659.25, 783.99, 0.15, 'sine', 0.24, 0.06);
  }

  public playFreezeWrong(): void {
    this.audio.unlock();
    this.playTone(320, 175, 0.22, 'sawtooth', 0.18, 0);
    this.playTone(210, 140, 0.26, 'triangle', 0.2, 0.08);
  }

  public playEraserPop(): void {
    this.audio.unlock();
    this.playTone(620, 310, 0.12, 'sine', 0.25, 0);
    this.playTone(480, 740, 0.09, 'triangle', 0.16, 0.06);
  }

  public playCompassChime(): void {
    this.audio.unlock();
    this.playTone(698.46, 698.46, 0.14, 'sine', 0.2, 0);
    this.playTone(880, 880, 0.18, 'sine', 0.22, 0.09);
    this.playTone(1046.5, 1046.5, 0.22, 'triangle', 0.18, 0.18);
  }

  public playSentenceComplete(): void {
    this.audio.unlock();
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((n, idx) => {
      this.playTone(n, n, 0.24, 'triangle', 0.26, idx * 0.08);
    });
  }

  public playGoldenHarvest(): void {
    this.audio.unlock();
    const notes = [523.25, 659.25, 783.99, 987.77, 1046.5, 1318.5];
    notes.forEach((n, idx) => {
      this.playTone(n, n * 1.01, 0.34, 'triangle', 0.28, idx * 0.075);
      this.playTone(n * 0.5, n * 0.5, 0.34, 'sine', 0.14, idx * 0.075);
    });
  }

  public dispose(): void {
    this.audio.dispose();
  }
}
