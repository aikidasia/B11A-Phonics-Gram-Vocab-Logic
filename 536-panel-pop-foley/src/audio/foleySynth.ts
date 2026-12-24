import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';
import type { FoleySoundId } from '../types';

export class FoleyAudioEngine {
  private audio: AudioManager;
  private noiseBuffer: AudioBuffer | null = null;
  private bgmLoaded = false;
  private bgmStarted = false;
  private speechTimer: number | null = null;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.24,
      sfxVolume: 0.85,
      muteStorageKey: 'panel_pop_foley_muted',
    });
  }

  async initAndUnlock(): Promise<void> {
    this.audio.unlock();
    if (!this.bgmLoaded) {
      this.bgmLoaded = true;
      try {
        await this.audio.load({ bgm_studio: 'assets/audio/bgm_studio.mp3' });
      } catch {
        // BGM load failure should never block gameplay
      }
    }
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm_studio', { loop: true, fadeMs: 450 });
    }
  }

  isMuted(): boolean {
    return this.audio.isMuted();
  }

  toggleMute(): boolean {
    const muted = this.audio.toggleMute();
    if (muted) {
      this.stopSpeech();
    }
    return muted;
  }

  private getCtxAndBus(): { ctx: AudioContext; bus: GainNode } | null {
    if (this.audio.isMuted()) return null;
    this.audio.unlock();
    const ctx = this.audio.context;
    const bus = this.audio.sfxGain;
    if (!ctx || !bus) return null;
    return { ctx, bus };
  }

  private getNoiseBuffer(ctx: AudioContext): AudioBuffer {
    if (this.noiseBuffer && this.noiseBuffer.sampleRate === ctx.sampleRate) {
      return this.noiseBuffer;
    }
    const length = ctx.sampleRate * 1.2;
    const buffer = ctx.createBuffer(1, length, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < length; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    this.noiseBuffer = buffer;
    return buffer;
  }

  playUiPick(): void {
    const ab = this.getCtxAndBus();
    if (!ab) return;
    const { ctx, bus } = ab;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(380, now);
    osc.frequency.exponentialRampToValueAtTime(640, now + 0.07);
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
    osc.connect(gain).connect(bus);
    osc.start(now);
    osc.stop(now + 0.09);
  }

  playUiSnap(): void {
    const ab = this.getCtxAndBus();
    if (!ab) return;
    const { ctx, bus } = ab;
    const now = ctx.currentTime;
    const notes = [523.25, 783.99];
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now + idx * 0.045);
      gain.gain.setValueAtTime(0.24, now + idx * 0.045);
      gain.gain.exponentialRampToValueAtTime(0.001, now + idx * 0.045 + 0.13);
      osc.connect(gain).connect(bus);
      osc.start(now + idx * 0.045);
      osc.stop(now + idx * 0.045 + 0.14);
    });
  }

  playBonk(): void {
    const ab = this.getCtxAndBus();
    if (!ab) return;
    const { ctx, bus } = ab;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(210, now);
    osc.frequency.exponentialRampToValueAtTime(105, now + 0.12);
    osc.frequency.exponentialRampToValueAtTime(145, now + 0.18);
    osc.frequency.exponentialRampToValueAtTime(90, now + 0.28);
    gain.gain.setValueAtTime(0.32, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.29);
    osc.connect(gain).connect(bus);
    osc.start(now);
    osc.stop(now + 0.3);
  }

  playEnergizeChord(): void {
    const ab = this.getCtxAndBus();
    if (!ab) return;
    const { ctx, bus } = ab;
    const now = ctx.currentTime;
    const chord = [523.25, 659.25, 783.99, 1046.5];
    chord.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sawtooth';
      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(2400, now + i * 0.04);
      osc.frequency.setValueAtTime(freq, now + i * 0.04);
      gain.gain.setValueAtTime(0.14, now + i * 0.04);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.04 + 0.38);
      osc.connect(filter).connect(gain).connect(bus);
      osc.start(now + i * 0.04);
      osc.stop(now + i * 0.04 + 0.4);
    });
  }

  playIssueFanfare(): void {
    const ab = this.getCtxAndBus();
    if (!ab) return;
    const { ctx, bus } = ab;
    const now = ctx.currentTime;
    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
    notes.forEach((freq, i) => {
      const t = now + i * 0.085;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.26, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.32);
      osc.connect(gain).connect(bus);
      osc.start(t);
      osc.stop(t + 0.34);
    });
  }

  playFoley(id: FoleySoundId): void {
    const ab = this.getCtxAndBus();
    if (!ab) return;
    const { ctx, bus } = ab;
    const now = ctx.currentTime;

    switch (id) {
      case 'crackle': {
        // Electric lightning crackle + rumble
        for (let i = 0; i < 6; i++) {
          const t = now + i * 0.055 + Math.random() * 0.02;
          const src = ctx.createBufferSource();
          src.buffer = this.getNoiseBuffer(ctx);
          const hp = ctx.createBiquadFilter();
          hp.type = 'highpass';
          hp.frequency.setValueAtTime(2200 + Math.random() * 1600, t);
          const g = ctx.createGain();
          g.gain.setValueAtTime(0.32, t);
          g.gain.exponentialRampToValueAtTime(0.001, t + 0.045);
          src.connect(hp).connect(g).connect(bus);
          src.start(t);
          src.stop(t + 0.05);
        }
        const sub = ctx.createOscillator();
        const sg = ctx.createGain();
        sub.type = 'sawtooth';
        sub.frequency.setValueAtTime(95, now);
        sub.frequency.exponentialRampToValueAtTime(38, now + 0.36);
        sg.gain.setValueAtTime(0.2, now);
        sg.gain.exponentialRampToValueAtTime(0.001, now + 0.38);
        sub.connect(sg).connect(bus);
        sub.start(now);
        sub.stop(now + 0.4);
        break;
      }
      case 'whoosh': {
        const src = ctx.createBufferSource();
        src.buffer = this.getNoiseBuffer(ctx);
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.Q.setValueAtTime(2.6, now);
        bp.frequency.setValueAtTime(240, now);
        bp.frequency.exponentialRampToValueAtTime(2400, now + 0.16);
        bp.frequency.exponentialRampToValueAtTime(280, now + 0.48);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.01, now);
        g.gain.linearRampToValueAtTime(0.45, now + 0.15);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
        src.connect(bp).connect(g).connect(bus);
        src.start(now);
        src.stop(now + 0.52);
        break;
      }
      case 'boing': {
        const osc = ctx.createOscillator();
        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(140, now);
        osc.frequency.exponentialRampToValueAtTime(420, now + 0.24);
        osc.frequency.exponentialRampToValueAtTime(280, now + 0.52);
        lfo.frequency.setValueAtTime(18, now);
        lfoGain.gain.setValueAtTime(55, now);
        lfoGain.gain.exponentialRampToValueAtTime(8, now + 0.5);
        lfo.connect(lfoGain).connect(osc.frequency);
        g.gain.setValueAtTime(0.36, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.54);
        osc.connect(g).connect(bus);
        osc.start(now);
        lfo.start(now);
        osc.stop(now + 0.55);
        lfo.stop(now + 0.55);
        break;
      }
      case 'sizzle': {
        const src = ctx.createBufferSource();
        src.buffer = this.getNoiseBuffer(ctx);
        const hp = ctx.createBiquadFilter();
        hp.type = 'highpass';
        hp.frequency.setValueAtTime(3800, now);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.28, now);
        g.gain.linearRampToValueAtTime(0.22, now + 0.32);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.65);
        src.connect(hp).connect(g).connect(bus);
        src.start(now);
        src.stop(now + 0.68);
        // Tiny frying pops
        for (let i = 0; i < 4; i++) {
          const t = now + 0.07 + i * 0.12;
          const p = ctx.createOscillator();
          const pg = ctx.createGain();
          p.frequency.setValueAtTime(900 + Math.random() * 700, t);
          p.frequency.exponentialRampToValueAtTime(200, t + 0.025);
          pg.gain.setValueAtTime(0.14, t);
          pg.gain.exponentialRampToValueAtTime(0.001, t + 0.03);
          p.connect(pg).connect(bus);
          p.start(t);
          p.stop(t + 0.032);
        }
        break;
      }
      case 'splash': {
        // Plop + watery noise spray
        const plop = ctx.createOscillator();
        const pg = ctx.createGain();
        plop.type = 'sine';
        plop.frequency.setValueAtTime(240, now);
        plop.frequency.exponentialRampToValueAtTime(620, now + 0.09);
        pg.gain.setValueAtTime(0.26, now);
        pg.gain.exponentialRampToValueAtTime(0.001, now + 0.11);
        plop.connect(pg).connect(bus);
        plop.start(now);
        plop.stop(now + 0.12);

        const src = ctx.createBufferSource();
        src.buffer = this.getNoiseBuffer(ctx);
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.Q.setValueAtTime(1.4, now);
        bp.frequency.setValueAtTime(1400, now);
        bp.frequency.exponentialRampToValueAtTime(520, now + 0.45);
        const g = ctx.createGain();
        g.gain.setValueAtTime(0.38, now + 0.02);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
        src.connect(bp).connect(g).connect(bus);
        src.start(now + 0.02);
        src.stop(now + 0.5);
        break;
      }
      case 'pop': {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(170, now);
        osc.frequency.exponentialRampToValueAtTime(760, now + 0.06);
        g.gain.setValueAtTime(0.42, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
        osc.connect(g).connect(bus);
        osc.start(now);
        osc.stop(now + 0.1);
        // Toaster spring ping
        const ping = ctx.createOscillator();
        const pg = ctx.createGain();
        ping.type = 'triangle';
        ping.frequency.setValueAtTime(1180, now + 0.05);
        pg.gain.setValueAtTime(0.18, now + 0.05);
        pg.gain.exponentialRampToValueAtTime(0.001, now + 0.24);
        ping.connect(pg).connect(bus);
        ping.start(now + 0.05);
        ping.stop(now + 0.26);
        break;
      }
      case 'zap': {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(1950, now);
        osc.frequency.exponentialRampToValueAtTime(190, now + 0.24);
        g.gain.setValueAtTime(0.28, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.26);
        osc.connect(g).connect(bus);
        osc.start(now);
        osc.stop(now + 0.28);
        break;
      }
      case 'kaboom': {
        const sub = ctx.createOscillator();
        const sg = ctx.createGain();
        sub.type = 'sine';
        sub.frequency.setValueAtTime(140, now);
        sub.frequency.exponentialRampToValueAtTime(34, now + 0.45);
        sg.gain.setValueAtTime(0.46, now);
        sg.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
        sub.connect(sg).connect(bus);
        sub.start(now);
        sub.stop(now + 0.5);

        const src = ctx.createBufferSource();
        src.buffer = this.getNoiseBuffer(ctx);
        const lp = ctx.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.setValueAtTime(950, now);
        lp.frequency.exponentialRampToValueAtTime(160, now + 0.55);
        const ng = ctx.createGain();
        ng.gain.setValueAtTime(0.42, now);
        ng.gain.exponentialRampToValueAtTime(0.001, now + 0.58);
        src.connect(lp).connect(ng).connect(bus);
        src.start(now);
        src.stop(now + 0.6);
        break;
      }
      case 'clang': {
        const partials = [310, 487, 792, 1245];
        partials.forEach((freq, i) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = i % 2 === 0 ? 'square' : 'triangle';
          osc.frequency.setValueAtTime(freq, now);
          g.gain.setValueAtTime(0.16 / (i + 1) + 0.05, now);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.42 - i * 0.06);
          osc.connect(g).connect(bus);
          osc.start(now);
          osc.stop(now + 0.44);
        });
        break;
      }
      case 'roar': {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(165, now);
        osc.frequency.exponentialRampToValueAtTime(88, now + 0.48);
        const bp = ctx.createBiquadFilter();
        bp.type = 'bandpass';
        bp.frequency.setValueAtTime(420, now);
        bp.Q.setValueAtTime(2.0, now);
        g.gain.setValueAtTime(0.36, now);
        g.gain.exponentialRampToValueAtTime(0.001, now + 0.52);
        osc.connect(bp).connect(g).connect(bus);
        osc.start(now);
        osc.stop(now + 0.54);

        const src = ctx.createBufferSource();
        src.buffer = this.getNoiseBuffer(ctx);
        const nbp = ctx.createBiquadFilter();
        nbp.type = 'bandpass';
        nbp.frequency.setValueAtTime(650, now);
        const ng = ctx.createGain();
        ng.gain.setValueAtTime(0.24, now);
        ng.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
        src.connect(nbp).connect(ng).connect(bus);
        src.start(now);
        src.stop(now + 0.52);
        break;
      }
      case 'buzz': {
        [185, 193].forEach((freq) => {
          const osc = ctx.createOscillator();
          const g = ctx.createGain();
          osc.type = 'sawtooth';
          osc.frequency.setValueAtTime(freq, now);
          osc.frequency.linearRampToValueAtTime(freq * 1.12, now + 0.22);
          osc.frequency.linearRampToValueAtTime(freq * 0.94, now + 0.46);
          const bp = ctx.createBiquadFilter();
          bp.type = 'bandpass';
          bp.frequency.setValueAtTime(900, now);
          g.gain.setValueAtTime(0.16, now);
          g.gain.exponentialRampToValueAtTime(0.001, now + 0.48);
          osc.connect(bp).connect(g).connect(bus);
          osc.start(now);
          osc.stop(now + 0.5);
        });
        break;
      }
    }
  }

  stopSpeech(): void {
    if (this.speechTimer !== null) {
      window.clearTimeout(this.speechTimer);
      this.speechTimer = null;
    }
    try {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    } catch {
      // Ignore speechSynthesis errors
    }
  }

  speakHeadline(foleyText: string, headline: string, onDone?: () => void): void {
    this.stopSpeech();
    let finished = false;
    const finishOnce = () => {
      if (finished) return;
      finished = true;
      if (this.speechTimer !== null) {
        window.clearTimeout(this.speechTimer);
        this.speechTimer = null;
      }
      onDone?.();
    };

    // Always guarantee completion even in headless browsers or when muted
    this.speechTimer = window.setTimeout(finishOnce, 2100);

    if (this.audio.isMuted()) {
      return;
    }

    try {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window) {
        const cleanFoley = foleyText.replace(/!/g, '');
        const utter = new SpeechSynthesisUtterance(`${cleanFoley}! ${headline}`);
        utter.lang = 'en-US';
        utter.rate = 1.04;
        utter.pitch = 1.12;
        utter.volume = 0.95;
        utter.onend = () => {
          // Small beat after speech ends
          window.setTimeout(finishOnce, 260);
        };
        utter.onerror = () => finishOnce();
        window.speechSynthesis.speak(utter);
      }
    } catch {
      // Fallback timer will finish cleanly
    }
  }
}
