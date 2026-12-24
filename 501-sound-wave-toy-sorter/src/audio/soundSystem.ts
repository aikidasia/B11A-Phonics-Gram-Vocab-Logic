import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';
import type { PhonemeMode } from '../types';

const CRESCENDO_SCALE = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1174.66, 1318.51];

export class WorkshopSoundSystem {
  private audio: AudioManager;
  private loaded = false;
  private unlocked = false;
  private bgmStarted = false;
  private speechVoice: SpeechSynthesisVoice | null = null;
  private beltHumOsc: OscillatorNode | null = null;
  private beltHumGain: GainNode | null = null;
  private pulseTimer = 0;
  private pulseStep = 0;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.24,
      sfxVolume: 0.72,
      muteStorageKey: 'soundwave_toy_sorter_muted',
      defaultSfxMinGapMs: 35,
    });
    this.initSpeechVoices();
  }

  private initSpeechVoices(): void {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const pickVoice = () => {
      try {
        const voices = window.speechSynthesis.getVoices();
        if (!voices || voices.length === 0) return;
        const enVoices = voices.filter((v) => v.lang && v.lang.toLowerCase().startsWith('en'));
        const preferred =
          enVoices.find((v) => /samantha|google us english|aria|zira|karen|female/i.test(v.name)) ||
          enVoices.find((v) => v.lang.toLowerCase() === 'en-us') ||
          enVoices[0] ||
          voices[0];
        this.speechVoice = preferred ?? null;
      } catch {
        // Ignore restricted speechSynthesis environments
      }
    };
    pickVoice();
    try {
      window.speechSynthesis.onvoiceschanged = pickVoice;
    } catch {
      // Ignore
    }
  }

  async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.audio.load({
      bgm: 'assets/audio/workshop_bgm.mp3',
      gate_clack: 'assets/audio/gate_clack.wav',
      chime_correct: 'assets/audio/chime_correct.wav',
      bounce_gentle: 'assets/audio/bounce_gentle.wav',
      cue_whoosh: 'assets/audio/cue_whoosh.wav',
      round_fanfare: 'assets/audio/round_fanfare.wav',
    });
  }

  unlockAndStartBgm(): void {
    this.audio.unlock();
    this.unlocked = true;
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.22, fadeMs: 600 });
    }
    this.ensureBeltHum();
  }

  private ensureBeltHum(): void {
    const ctx = this.audio.context;
    const bus = this.audio.sfxGain;
    if (!ctx || !bus || this.beltHumOsc) return;
    try {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.value = 82;
      filter.type = 'lowpass';
      filter.frequency.value = 180;
      gain.gain.value = 0.0;
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(bus);
      osc.start();
      this.beltHumOsc = osc;
      this.beltHumGain = gain;
    } catch {
      // Ignore if AudioContext cannot start yet
    }
  }

  setBeltHumActive(active: boolean): void {
    const ctx = this.audio.context;
    if (!ctx || !this.beltHumGain) return;
    const now = ctx.currentTime;
    const target = active && !this.audio.isMuted() ? 0.032 : 0.0;
    try {
      this.beltHumGain.gain.cancelScheduledValues(now);
      this.beltHumGain.gain.setTargetAtTime(target, now, 0.08);
    } catch {
      // Ignore
    }
  }

  isMuted(): boolean {
    return this.audio.isMuted();
  }

  toggleMute(): boolean {
    const muted = this.audio.toggleMute();
    if (muted) {
      this.cancelSpeech();
      this.setBeltHumActive(false);
    }
    return muted;
  }

  cancelSpeech(): void {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
    } catch {
      // Ignore
    }
  }

  private speakText(text: string, rate = 0.9, pitch = 1.12): void {
    if (this.audio.isMuted()) return;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'en-US';
      utter.rate = rate;
      utter.pitch = pitch;
      utter.volume = 0.95;
      if (this.speechVoice) {
        utter.voice = this.speechVoice;
      }
      window.speechSynthesis.speak(utter);
    } catch {
      // Fallback chimes still play cleanly
    }
  }

  playGateClack(side: 'left' | 'right'): void {
    if (!this.unlocked) return;
    this.audio.playSfx('gate_clack', {
      volume: 0.72,
      rate: side === 'left' ? 0.96 : 1.06,
      jitter: 0.03,
    });
  }

  playWordCue(word: string, mode: PhonemeMode, isRetry = false): void {
    if (this.unlocked) {
      this.audio.playSfx('cue_whoosh', { volume: 0.42, rate: isRetry ? 0.94 : 1.04 });
    }
    if (isRetry) {
      this.speakText(`Try again! ${word}!`, 0.88, 1.14);
    } else if (mode === 'beginning') {
      this.speakText(`${word}!`, 0.88, 1.14);
    } else {
      this.speakText(`${word}!`, 0.86, 1.12);
    }
  }

  playCorrectMatch(word: string, letter: string, mode: PhonemeMode, streak: number): void {
    if (this.unlocked) {
      const pitchBoost = Math.min(1.0 + (streak - 1) * 0.04, 1.28);
      this.audio.playSfx('chime_correct', { volume: 0.78, rate: pitchBoost });
      this.playStreakCrescendoBurst(streak);
    }
    const phrase =
      mode === 'beginning'
        ? `${word} starts with ${letter}!`
        : `${word} ends with ${letter}!`;
    this.speakText(phrase, 0.92, 1.15);
  }

  playGentleBounce(): void {
    if (!this.unlocked) return;
    this.audio.playSfx('bounce_gentle', { volume: 0.65, rate: 1.0, jitter: 0.04 });
  }

  playRoundFanfare(): void {
    if (!this.unlocked) return;
    this.audio.playSfx('round_fanfare', { volume: 0.75 });
  }

  /**
   * Plays an ascending layered Web Audio synth/marimba burst that intensifies with streak.
   */
  private playStreakCrescendoBurst(streak: number): void {
    const ctx = this.audio.context;
    const bus = this.audio.sfxGain;
    if (!ctx || !bus || this.audio.isMuted()) return;

    const now = ctx.currentTime;
    const layers = Math.min(streak, 6);
    for (let i = 0; i < layers; i++) {
      const freq = CRESCENDO_SCALE[(i + Math.min(streak - 1, 3)) % CRESCENDO_SCALE.length];
      const start = now + i * 0.055;
      try {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = i % 2 === 0 ? 'triangle' : 'sine';
        osc.frequency.setValueAtTime(freq, start);
        gain.gain.setValueAtTime(0.001, start);
        gain.gain.linearRampToValueAtTime(0.14, start + 0.015);
        gain.gain.exponentialRampToValueAtTime(0.001, start + 0.24);
        osc.connect(gain);
        gain.connect(bus);
        osc.start(start);
        osc.stop(start + 0.26);
      } catch {
        // Ignore
      }
    }
  }

  /**
   * Subtle rhythmic workshop crescendo pulse while streak >= 2.
   */
  updateRhythmicCrescendo(dt: number, streak: number, playing: boolean): void {
    if (!playing || !this.unlocked || this.audio.isMuted() || streak < 2) {
      this.pulseTimer = 0;
      return;
    }
    const ctx = this.audio.context;
    const bus = this.audio.sfxGain;
    if (!ctx || !bus) return;

    // 108 BPM eighth-note grid (~0.278s)
    const stepInterval = 0.278;
    this.pulseTimer += dt;
    if (this.pulseTimer < stepInterval) return;
    this.pulseTimer -= stepInterval;

    const now = ctx.currentTime;
    const intensity = Math.min((streak - 1) / 5, 1);
    const step = this.pulseStep % 8;
    this.pulseStep++;

    try {
      // Soft woodblock beat on even steps
      if (step % 2 === 0) {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(step % 4 === 0 ? 660 : 520, now);
        osc.frequency.exponentialRampToValueAtTime(340, now + 0.05);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.045 * (0.5 + intensity * 0.5), now + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
        osc.connect(gain);
        gain.connect(bus);
        osc.start(now);
        osc.stop(now + 0.08);
      }

      // At streak >= 4, add bright twinkling bell off-beats
      if (streak >= 4 && step % 2 === 1) {
        const bellNotes = [1046.5, 1174.66, 1318.51, 1567.98];
        const freq = bellNotes[(step >> 1) % bellNotes.length];
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now);
        gain.gain.setValueAtTime(0.001, now);
        gain.gain.linearRampToValueAtTime(0.032 * intensity, now + 0.01);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
        osc.connect(gain);
        gain.connect(bus);
        osc.start(now);
        osc.stop(now + 0.15);
      }
    } catch {
      // Ignore
    }
  }

  dispose(): void {
    this.cancelSpeech();
    try {
      this.beltHumOsc?.stop();
    } catch {
      // Ignore
    }
    this.beltHumOsc = null;
    this.beltHumGain = null;
    this.audio.dispose();
  }
}
