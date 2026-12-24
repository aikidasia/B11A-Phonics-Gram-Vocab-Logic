import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class SwitchyardAudio {
  public readonly manager: AudioManager;
  private bgmLoaded = false;
  private bgmStarted = false;
  private speechAvailable = false;
  private selectedVoice: SpeechSynthesisVoice | null = null;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.24,
      sfxVolume: 0.72,
      muteStorageKey: 'sight_word_switchyard_muted',
    });
    this.detectSpeech();
  }

  private detectSpeech(): void {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) {
      this.speechAvailable = false;
      return;
    }
    const synth = window.speechSynthesis;
    const pickVoice = () => {
      try {
        const voices = synth.getVoices();
        if (voices && voices.length > 0) {
          this.speechAvailable = true;
          this.selectedVoice =
            voices.find((v) => /^en[-_]US/i.test(v.lang) && !v.name.toLowerCase().includes('compact')) ||
            voices.find((v) => /^en/i.test(v.lang)) ||
            voices[0];
        }
      } catch {
        this.speechAvailable = false;
      }
    };
    pickVoice();
    try {
      synth.addEventListener?.('voiceschanged', pickVoice);
    } catch {
      // Ignore in restricted environments
    }
  }

  public isSpeechSupported(): boolean {
    return this.speechAvailable && typeof window !== 'undefined' && 'speechSynthesis' in window;
  }

  public async unlockAndStartBgm(): Promise<void> {
    await this.manager.unlock();
    if (!this.bgmLoaded) {
      this.bgmLoaded = true;
      await this.manager.load({ bgm: 'assets/audio/bgm_switchyard.mp3' });
    }
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.24, fadeMs: 600 });
    }
  }

  public isMuted(): boolean {
    return this.manager.isMuted();
  }

  public toggleMute(): boolean {
    const muted = this.manager.toggleMute();
    if (muted && typeof window !== 'undefined' && 'speechSynthesis' in window) {
      try {
        window.speechSynthesis.cancel();
      } catch {
        // ignore
      }
    }
    return muted;
  }

  /** Speak a sight word over the station PA via Web Speech API. Returns true if speech was queued. */
  public announceWord(word: string, playChime = true): boolean {
    if (playChime) {
      this.playPaChime();
    }
    if (this.manager.isMuted()) return false;
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return false;

    try {
      const synth = window.speechSynthesis;
      synth.cancel();
      const utter = new SpeechSynthesisUtterance(word);
      utter.lang = 'en-US';
      utter.rate = 0.85;
      utter.pitch = 1.05;
      utter.volume = 1.0;
      if (this.selectedVoice) {
        utter.voice = this.selectedVoice;
      }
      // Small delay so the PA chime rings first
      setTimeout(() => {
        if (!this.manager.isMuted()) {
          try {
            synth.speak(utter);
          } catch {
            // ignore
          }
        }
      }, playChime ? 260 : 40);
      return this.speechAvailable;
    } catch {
      return false;
    }
  }

  private getSfxBus(): { ctx: AudioContext; out: GainNode } | null {
    if (this.manager.isMuted()) return null;
    const ctx = this.manager.context;
    const out = this.manager.sfxGain;
    if (!ctx || !out) return null;
    if (ctx.state === 'suspended') {
      void ctx.resume();
    }
    return { ctx, out };
  }

  /** Cozy two-tone station PA chime (E5 -> C5) */
  public playPaChime(): void {
    const bus = this.getSfxBus();
    if (!bus) return;
    const { ctx, out } = bus;
    const now = ctx.currentTime;

    const notes = [
      { freq: 659.25, t: 0, dur: 0.24 },
      { freq: 523.25, t: 0.14, dur: 0.34 },
    ];
    for (const n of notes) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(n.freq, now + n.t);
      gain.gain.setValueAtTime(0.001, now + n.t);
      gain.gain.linearRampToValueAtTime(0.22, now + n.t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + n.t + n.dur);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now + n.t);
      osc.stop(now + n.t + n.dur + 0.02);
    }
  }

  /** Crisp mechanical brass lever track-click */
  public playTrackClick(): void {
    const bus = this.getSfxBus();
    if (!bus) return;
    const { ctx, out } = bus;
    const now = ctx.currentTime;

    // Metallic clack transient
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(420, now);
    osc.frequency.exponentialRampToValueAtTime(110, now + 0.065);
    gain.gain.setValueAtTime(0.32, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);
    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.085);

    // Secondary rail lock ping
    const osc2 = ctx.createOscillator();
    const gain2 = ctx.createGain();
    osc2.type = 'sine';
    osc2.frequency.setValueAtTime(980, now + 0.03);
    osc2.frequency.exponentialRampToValueAtTime(640, now + 0.09);
    gain2.gain.setValueAtTime(0.14, now + 0.03);
    gain2.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    osc2.connect(gain2);
    gain2.connect(out);
    osc2.start(now + 0.03);
    osc2.stop(now + 0.11);
  }

  /** Cheerful brass two-tone steam whistle on correct switch */
  public playSteamWhistle(sparkling = false): void {
    const bus = this.getSfxBus();
    if (!bus) return;
    const { ctx, out } = bus;
    const now = ctx.currentTime;

    // Classic wooden-train two-chord whistle: short toot + longer cheerful toot
    const blasts = [
      { start: 0, dur: 0.16 },
      { start: 0.21, dur: 0.34 },
    ];
    const chord = [587.33, 739.99, 880.0]; // D5 major triad

    for (const blast of blasts) {
      for (let i = 0; i < chord.length; i++) {
        const osc = ctx.createOscillator();
        const filter = ctx.createBiquadFilter();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(chord[i] * 0.985, now + blast.start);
        osc.frequency.linearRampToValueAtTime(chord[i], now + blast.start + 0.04);

        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(1600, now + blast.start);

        const amp = i === 0 ? 0.11 : 0.07;
        gain.gain.setValueAtTime(0.001, now + blast.start);
        gain.gain.linearRampToValueAtTime(amp, now + blast.start + 0.025);
        gain.gain.setValueAtTime(amp * 0.85, now + blast.start + blast.dur - 0.05);
        gain.gain.exponentialRampToValueAtTime(0.001, now + blast.start + blast.dur);

        osc.connect(filter);
        filter.connect(gain);
        gain.connect(out);
        osc.start(now + blast.start);
        osc.stop(now + blast.start + blast.dur + 0.02);
      }
    }

    // Sparkling freight bonus chime
    if (sparkling) {
      const sparkleNotes = [1046.5, 1318.5, 1567.98];
      sparkleNotes.forEach((freq, idx) => {
        const t = now + 0.28 + idx * 0.07;
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, t);
        g.gain.setValueAtTime(0.001, t);
        g.gain.linearRampToValueAtTime(0.14, t + 0.015);
        g.gain.exponentialRampToValueAtTime(0.001, t + 0.22);
        osc.connect(g);
        g.connect(out);
        osc.start(t);
        osc.stop(t + 0.24);
      });
    }
  }

  /** Gentle brake hiss + friendly maintenance trolley brass bell on miss */
  public playTrolleyBell(): void {
    const bus = this.getSfxBus();
    if (!bus) return;
    const { ctx, out } = bus;
    const now = ctx.currentTime;

    // Soft steam brake hiss (filtered white noise)
    const bufferSize = Math.floor(ctx.sampleRate * 0.28);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;
    const hp = ctx.createBiquadFilter();
    hp.type = 'bandpass';
    hp.frequency.setValueAtTime(2200, now);
    const nGain = ctx.createGain();
    nGain.gain.setValueAtTime(0.14, now);
    nGain.gain.exponentialRampToValueAtTime(0.001, now + 0.28);
    noise.connect(hp);
    hp.connect(nGain);
    nGain.connect(out);
    noise.start(now);

    // Friendly brass ding-ding bell
    [0.08, 0.24].forEach((offset) => {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(1174.66, now + offset); // D6
      g.gain.setValueAtTime(0.001, now + offset);
      g.gain.linearRampToValueAtTime(0.18, now + offset + 0.01);
      g.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.3);
      osc.connect(g);
      g.connect(out);
      osc.start(now + offset);
      osc.stop(now + offset + 0.32);
    });
  }

  /** Cozy fanfare for Shift Complete */
  public playShiftComplete(): void {
    const bus = this.getSfxBus();
    if (!bus) return;
    const { ctx, out } = bus;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      const t = now + i * 0.11;
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.2, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.38);
      osc.connect(g);
      g.connect(out);
      osc.start(t);
      osc.stop(t + 0.4);
    });
  }
}
