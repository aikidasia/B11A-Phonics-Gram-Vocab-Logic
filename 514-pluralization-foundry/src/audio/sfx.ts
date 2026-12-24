import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

class FoundryAudio {
  private manager: AudioManager;
  private bgmLoaded = false;
  private bgmPlaying = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'pluralization_foundry_muted',
      defaultSfxMinGapMs: 40,
    });
  }

  public async preloadBgm(): Promise<void> {
    if (this.bgmLoaded) return;
    try {
      const res = await this.manager.load({
        bgm: 'assets/audio/bgm_foundry.mp3',
      });
      this.bgmLoaded = res.loaded.includes('bgm');
    } catch {
      this.bgmLoaded = false;
    }
  }

  public unlockAndStartBgm(): void {
    this.manager.unlock();
    if (!this.bgmPlaying) {
      this.bgmPlaying = true;
      if (this.bgmLoaded) {
        this.manager.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
      } else {
        this.preloadBgm().then(() => {
          if (this.bgmLoaded && this.bgmPlaying) {
            this.manager.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
          }
        });
      }
    }
  }

  public isMuted(): boolean {
    return this.manager.isMuted();
  }

  public toggleMute(): boolean {
    this.manager.unlock();
    const next = !this.manager.isMuted();
    this.manager.setMuted(next);
    return next;
  }

  private getCtx(): { ctx: AudioContext; out: GainNode } | null {
    const ctx = this.manager.context;
    const out = this.manager.sfxGain;
    if (!ctx || !out || this.manager.isMuted()) return null;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return { ctx, out };
  }

  /** Crisp mechanical switch clack when selecting a gate */
  public playGateSwitch(gateIndex: number): void {
    const a = this.getCtx();
    if (!a) return;
    const { ctx, out } = a;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    const baseFreq = 280 + gateIndex * 52;
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(baseFreq, now);
    osc.frequency.exponentialRampToValueAtTime(baseFreq * 1.45, now + 0.055);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.22, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.085);
  }

  /** Subtle conveyor belt tick */
  public playConveyorTick(): void {
    const a = this.getCtx();
    if (!a) return;
    const { ctx, out } = a;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.exponentialRampToValueAtTime(70, now + 0.03);

    gain.gain.setValueAtTime(0.05, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.035);

    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.04);
  }

  /** Satisfying morphological cloning chime that rises with streak */
  public playCorrect(streak: number): void {
    const a = this.getCtx();
    if (!a) return;
    const { ctx, out } = a;
    const now = ctx.currentTime;

    const semitoneLift = Math.min(streak - 1, 7);
    const ratio = Math.pow(2, semitoneLift / 12);
    const notes = [523.25 * ratio, 659.25 * ratio, 783.99 * ratio];

    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t = now + i * 0.055;
      osc.type = i === 2 ? 'sine' : 'triangle';
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.22, t + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.24);

      osc.connect(gain);
      gain.connect(out);
      osc.start(t);
      osc.stop(t + 0.26);
    });
  }

  /** Sparkling rainbow overcharge arpeggio for Irregular Vault */
  public playIrregularSparkle(): void {
    const a = this.getCtx();
    if (!a) return;
    const { ctx, out } = a;
    const now = ctx.currentTime;

    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98];
    notes.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t = now + i * 0.048;
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.24, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.34);

      osc.connect(gain);
      gain.connect(out);
      osc.start(t);
      osc.stop(t + 0.36);
    });
  }

  /** Comedic boing + buzz when a crate produces a silly misspelling */
  public playWrongBoing(): void {
    const a = this.getCtx();
    if (!a) return;
    const { ctx, out } = a;
    const now = ctx.currentTime;

    // Cartoon spring boing
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(210, now);
    osc.frequency.exponentialRampToValueAtTime(120, now + 0.1);
    osc.frequency.exponentialRampToValueAtTime(260, now + 0.2);
    osc.frequency.exponentialRampToValueAtTime(145, now + 0.34);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(880, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.2, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.36);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.38);
  }

  /** Crisp paper swat whoosh when batting away a jumbled memo */
  public playPaperSwat(): void {
    const a = this.getCtx();
    if (!a) return;
    const { ctx, out } = a;
    const now = ctx.currentTime;

    const bufferSize = Math.floor(ctx.sampleRate * 0.14);
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }
    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1800, now);
    filter.frequency.exponentialRampToValueAtTime(600, now + 0.14);
    filter.Q.value = 1.4;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.28, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(out);
    noise.start(now);
  }

  /** Celebratory confetti cannon pop + fanfare chord */
  public playConfettiFanfare(): void {
    const a = this.getCtx();
    if (!a) return;
    const { ctx, out } = a;
    const now = ctx.currentTime;

    // Two cannon pops
    [0, 0.11].forEach((offset) => {
      const t = now + offset;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(180, t);
      osc.frequency.exponentialRampToValueAtTime(48, t + 0.09);

      gain.gain.setValueAtTime(0.32, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.11);

      osc.connect(gain);
      gain.connect(out);
      osc.start(t);
      osc.stop(t + 0.12);
    });

    // Bright celebratory fanfare
    const chord = [523.25, 659.25, 783.99, 1046.5];
    chord.forEach((freq, i) => {
      const t = now + 0.14 + i * 0.06;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.22, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.55);

      osc.connect(gain);
      gain.connect(out);
      osc.start(t);
      osc.stop(t + 0.58);
    });
  }

  public playUiClick(): void {
    const a = this.getCtx();
    if (!a) return;
    const { ctx, out } = a;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(620, now);
    osc.frequency.exponentialRampToValueAtTime(840, now + 0.045);

    gain.gain.setValueAtTime(0.16, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.06);
  }
}

export const foundryAudio = new FoundryAudio();
