import { createAudio, AudioManager } from '@pillowfort/web-kit/audio';

export class SoundSystem {
  private audio: AudioManager;
  private bgmLoaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'sound_plank_crossing_muted',
    });
  }

  async init(): Promise<void> {
    try {
      const res = await this.audio.load({
        bgm: 'assets/audio/countryside_bgm.mp3',
      });
      this.bgmLoaded = res.loaded.includes('bgm');
    } catch {
      this.bgmLoaded = false;
    }
  }

  unlockAndStartBgm(): void {
    this.audio.unlock();
    if (this.bgmLoaded && !this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  isMuted(): boolean {
    return this.audio.isMuted();
  }

  toggleMute(): boolean {
    const next = this.audio.toggleMute();
    if (!next && this.bgmLoaded && !this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 400 });
    }
    return next;
  }

  private getCtxAndOut(): { ctx: AudioContext; out: GainNode } | null {
    if (this.audio.isMuted()) return null;
    this.audio.unlock();
    if (!this.audio.context || !this.audio.sfxGain) return null;
    return { ctx: this.audio.context, out: this.audio.sfxGain };
  }

  /** Delightful sunlit wooden marimba + bell chime on correct plank placement */
  playSnapChime(): void {
    const pair = this.getCtxAndOut();
    if (!pair) return;
    const { ctx, out } = pair;
    const now = ctx.currentTime;

    // Warm wooden snap click
    const clickOsc = ctx.createOscillator();
    const clickGain = ctx.createGain();
    clickOsc.type = 'triangle';
    clickOsc.frequency.setValueAtTime(240, now);
    clickOsc.frequency.exponentialRampToValueAtTime(110, now + 0.06);
    clickGain.gain.setValueAtTime(0.45, now);
    clickGain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);
    clickOsc.connect(clickGain).connect(out);
    clickOsc.start(now);
    clickOsc.stop(now + 0.08);

    // Bright major-triad musical chime (C5 -> E5 -> G5 -> C6)
    const notes = [523.25, 659.25, 783.99, 1046.5];
    notes.forEach((freq, i) => {
      const t = now + i * 0.065;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.28, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.42);
      osc.connect(gain).connect(out);
      osc.start(t);
      osc.stop(t + 0.45);
    });
  }

  /** Gentle wooden thud + springy wobble on phoneme mismatch */
  playWobbleMismatch(): void {
    const pair = this.getCtxAndOut();
    if (!pair) return;
    const { ctx, out } = pair;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(210, now);
    osc.frequency.linearRampToValueAtTime(155, now + 0.12);
    osc.frequency.linearRampToValueAtTime(185, now + 0.22);
    osc.frequency.linearRampToValueAtTime(135, now + 0.34);

    gain.gain.setValueAtTime(0.32, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.38);

    osc.connect(gain).connect(out);
    osc.start(now);
    osc.stop(now + 0.4);
  }

  /** Soft water plop when picking up or dropping a floating plank */
  playWaterPlop(up = true): void {
    const pair = this.getCtxAndOut();
    if (!pair) return;
    const { ctx, out } = pair;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(up ? 310 : 480, now);
    osc.frequency.exponentialRampToValueAtTime(up ? 580 : 250, now + 0.1);
    gain.gain.setValueAtTime(0.22, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    osc.connect(gain).connect(out);
    osc.start(now);
    osc.stop(now + 0.13);
  }

  /** Brass cart warning bell when delivery cart bumps an open gap */
  playCartBell(): void {
    const pair = this.getCtxAndOut();
    if (!pair) return;
    const { ctx, out } = pair;
    const now = ctx.currentTime;

    [880, 1174.66].forEach((freq, idx) => {
      const t = now + idx * 0.11;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.26, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.25);
      osc.connect(gain).connect(out);
      osc.start(t);
      osc.stop(t + 0.27);
    });
  }

  /** Sparkling harp arpeggio on hidden discovery token pickup */
  playDiscoveryHarp(): void {
    const pair = this.getCtxAndOut();
    if (!pair) return;
    const { ctx, out } = pair;
    const now = ctx.currentTime;

    const notes = [587.33, 739.99, 880, 1174.66, 1479.98];
    notes.forEach((freq, i) => {
      const t = now + i * 0.055;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.24, t);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.45);
      osc.connect(gain).connect(out);
      osc.start(t);
      osc.stop(t + 0.48);
    });
  }

  /** Celebratory countryside fanfare on level clear */
  playLevelFanfare(): void {
    const pair = this.getCtxAndOut();
    if (!pair) return;
    const { ctx, out } = pair;
    const now = ctx.currentTime;

    const melody = [
      { f: 523.25, t: 0, d: 0.14 },
      { f: 659.25, t: 0.13, d: 0.14 },
      { f: 783.99, t: 0.26, d: 0.14 },
      { f: 1046.5, t: 0.40, d: 0.45 },
    ];
    for (const m of melody) {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(m.f, now + m.t);
      gain.gain.setValueAtTime(0.28, now + m.t);
      gain.gain.exponentialRampToValueAtTime(0.001, now + m.t + m.d);
      osc.connect(gain).connect(out);
      osc.start(now + m.t);
      osc.stop(now + m.t + m.d + 0.03);
    }
  }

  /** Crisp UI click */
  playUiClick(): void {
    const pair = this.getCtxAndOut();
    if (!pair) return;
    const { ctx, out } = pair;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(620, now);
    osc.frequency.exponentialRampToValueAtTime(420, now + 0.05);
    gain.gain.setValueAtTime(0.18, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    osc.connect(gain).connect(out);
    osc.start(now);
    osc.stop(now + 0.07);
  }

  /** Safe Web Speech API phoneme & word pronunciation (never throws in headless browsers) */
  speak(text: string): void {
    if (this.audio.isMuted()) return;
    try {
      if (typeof window !== 'undefined' && 'speechSynthesis' in window && window.speechSynthesis) {
        window.speechSynthesis.cancel();
        const utter = new SpeechSynthesisUtterance(text);
        utter.lang = 'en-US';
        utter.rate = 0.92;
        utter.pitch = 1.08;
        window.speechSynthesis.speak(utter);
      }
    } catch {
      // Ignore speech synthesis errors on unsupported environments
    }
  }
}
