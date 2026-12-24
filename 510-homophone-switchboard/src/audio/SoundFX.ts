import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class SoundFX {
  private audio: AudioManager;
  private bgmLoaded = false;
  private bgmStarted = false;
  private loadingPromise: Promise<void> | null = null;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.28,
      sfxVolume: 0.65,
      muteStorageKey: 'homophone_switchboard_muted',
    });
  }

  public unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.loadingPromise) {
      this.loadingPromise = this.audio
        .load({ bgm: 'assets/audio/bgm_ragtime.mp3' })
        .then((res) => {
          if (res.loaded.includes('bgm')) {
            this.bgmLoaded = true;
            if (!this.bgmStarted) {
              this.bgmStarted = true;
              this.audio.playBgm('bgm', { loop: true, volume: 0.28, fadeMs: 600 });
            }
          }
        })
        .catch(() => {
          // Audio load failed gracefully
        });
    } else if (this.bgmLoaded && !this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.28, fadeMs: 400 });
    }
  }

  public isMuted(): boolean {
    return this.audio.isMuted();
  }

  public toggleMute(): boolean {
    this.audio.unlock();
    return this.audio.toggleMute();
  }

  private getCtxAndOut(): { ctx: AudioContext; out: GainNode } | null {
    if (this.audio.isMuted()) return null;
    this.audio.unlock();
    const ctx = this.audio.context;
    const out = this.audio.sfxGain;
    if (!ctx || !out || ctx.state === 'suspended') return null;
    return { ctx, out };
  }

  public playMorseBeep(duration = 0.08, freq = 690): void {
    const res = this.getCtxAndOut();
    if (!res) return;
    const { ctx, out } = res;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.linearRampToValueAtTime(0.24, now + 0.008);
    gain.gain.setValueAtTime(0.22, now + Math.max(0.015, duration - 0.012));
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public playMorseArrival(): void {
    const res = this.getCtxAndOut();
    if (!res) return;
    const { ctx, out } = res;
    const now = ctx.currentTime;
    // dit - dah - dit
    const pattern: Array<[number, number]> = [
      [0.0, 0.055],
      [0.09, 0.13],
      [0.26, 0.055],
    ];
    for (const [offset, dur] of pattern) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(740, now + offset);
      gain.gain.setValueAtTime(0.0001, now + offset);
      gain.gain.linearRampToValueAtTime(0.18, now + offset + 0.006);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + offset + dur);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now + offset);
      osc.stop(now + offset + dur + 0.02);
    }
  }

  public playPlugPickup(): void {
    const res = this.getCtxAndOut();
    if (!res) return;
    const { ctx, out } = res;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(580, now + 0.045);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.26, now + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);

    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  public playPlugSnap(): void {
    const res = this.getCtxAndOut();
    if (!res) return;
    const { ctx, out } = res;
    const now = ctx.currentTime;

    // Low brass clunk
    const clunk = ctx.createOscillator();
    const clunkGain = ctx.createGain();
    clunk.type = 'sine';
    clunk.frequency.setValueAtTime(220, now);
    clunk.frequency.exponentialRampToValueAtTime(95, now + 0.07);
    clunkGain.gain.setValueAtTime(0.35, now);
    clunkGain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    clunk.connect(clunkGain);
    clunkGain.connect(out);
    clunk.start(now);
    clunk.stop(now + 0.1);

    // Metallic click overtone
    const ping = ctx.createOscillator();
    const pingGain = ctx.createGain();
    ping.type = 'triangle';
    ping.frequency.setValueAtTime(1180, now + 0.015);
    ping.frequency.exponentialRampToValueAtTime(880, now + 0.11);
    pingGain.gain.setValueAtTime(0.18, now + 0.015);
    pingGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    ping.connect(pingGain);
    pingGain.connect(out);
    ping.start(now + 0.015);
    ping.stop(now + 0.13);
  }

  public playWrongGag(style: 'boing' | 'buzz' = 'boing'): void {
    const res = this.getCtxAndOut();
    if (!res) return;
    const { ctx, out } = res;
    const now = ctx.currentTime;

    if (style === 'boing') {
      // Cartoon springy boing
      const osc = ctx.createOscillator();
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      const gain = ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(180, now);
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.12);
      osc.frequency.exponentialRampToValueAtTime(150, now + 0.42);

      lfo.type = 'sine';
      lfo.frequency.setValueAtTime(24, now);
      lfoGain.gain.setValueAtTime(48, now);
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(1200, now);

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.linearRampToValueAtTime(0.28, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.45);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(out);

      osc.start(now);
      lfo.start(now);
      osc.stop(now + 0.47);
      lfo.stop(now + 0.47);
    } else {
      // Comical double-buzz
      for (let i = 0; i < 2; i++) {
        const t = now + i * 0.14;
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sawtooth';
        osc.frequency.setValueAtTime(i === 0 ? 155 : 122, t);
        const filter = ctx.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.setValueAtTime(750, t);
        gain.gain.setValueAtTime(0.24, t);
        gain.gain.exponentialRampToValueAtTime(0.001, t + 0.12);
        osc.connect(filter);
        filter.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.13);
      }
    }
  }

  public playCrackle(): void {
    const res = this.getCtxAndOut();
    if (!res) return;
    const { ctx, out } = res;
    const now = ctx.currentTime;
    const duration = 0.28;
    const bufferSize = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);

    for (let i = 0; i < bufferSize; i++) {
      const burst = Math.random() < 0.22 ? 1 : 0.15;
      data[i] = (Math.random() * 2 - 1) * burst * (1 - i / bufferSize);
    }

    const src = ctx.createBufferSource();
    src.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(2400, now);
    filter.Q.setValueAtTime(2.5, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.32, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(out);
    src.start(now);
  }

  public playDeliveredChime(): void {
    const res = this.getCtxAndOut();
    if (!res) return;
    const { ctx, out } = res;
    const now = ctx.currentTime;

    // Stamp thud
    const thud = ctx.createOscillator();
    const thudGain = ctx.createGain();
    thud.type = 'sine';
    thud.frequency.setValueAtTime(140, now);
    thud.frequency.exponentialRampToValueAtTime(52, now + 0.08);
    thudGain.gain.setValueAtTime(0.32, now);
    thudGain.gain.exponentialRampToValueAtTime(0.001, now + 0.1);
    thud.connect(thudGain);
    thudGain.connect(out);
    thud.start(now);
    thud.stop(now + 0.11);

    // Vintage brass desk bell ding + bright major triad chime
    const notes = [880, 1108.73, 1318.51];
    notes.forEach((freq, idx) => {
      const t = now + 0.04 + idx * 0.055;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.22, t + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
      osc.connect(gain);
      gain.connect(out);
      osc.start(t);
      osc.stop(t + 0.48);
    });
  }

  public playShiftComplete(): void {
    const res = this.getCtxAndOut();
    if (!res) return;
    const { ctx, out } = res;
    const now = ctx.currentTime;

    const fanfare = [523.25, 659.25, 783.99, 1046.5];
    fanfare.forEach((freq, idx) => {
      const t = now + idx * 0.095;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.24, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
      osc.connect(gain);
      gain.connect(out);
      osc.start(t);
      osc.stop(t + 0.48);
    });
  }

  public dispose(): void {
    this.audio.dispose();
  }
}
