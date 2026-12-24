import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';
import { SpeakerId } from './types';

export class TheaterAudio {
  private manager: AudioManager;
  private bgmLoaded = false;
  private bgmStarted = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.32,
      sfxVolume: 0.65,
      muteStorageKey: 'curtain_call_quotes_muted',
      defaultSfxMinGapMs: 35,
    });
  }

  async preload(): Promise<void> {
    try {
      const result = await this.manager.load({
        bgm: 'assets/audio/bgm_theater.mp3',
      });
      this.bgmLoaded = result.loaded.includes('bgm');
    } catch {
      this.bgmLoaded = false;
    }
  }

  unlockAndStartBgm(): void {
    this.manager.unlock();
    if (this.bgmLoaded && !this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  toggleMute(): boolean {
    const next = !this.manager.isMuted();
    this.manager.setMuted(next);
    return next;
  }

  isMuted(): boolean {
    return this.manager.isMuted();
  }

  private getSfxNodes(): { ctx: AudioContext; out: GainNode } | null {
    if (this.manager.isMuted()) return null;
    this.manager.unlock();
    const ctx = this.manager.context;
    const out = this.manager.sfxGain;
    if (!ctx || !out || ctx.state === 'closed') return null;
    if (ctx.state === 'suspended') {
      ctx.resume().catch(() => {});
    }
    return { ctx, out };
  }

  /** Warm wooden-block tap when picking up a punctuation tile. */
  playPickup(): void {
    const nodes = this.getSfxNodes();
    if (!nodes) return;
    const { ctx, out } = nodes;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.055);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.22, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.075);

    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  /** Crisp brass typewriter snap when placing a punctuation tile into a slot. */
  playSnap(): void {
    const nodes = this.getSfxNodes();
    if (!nodes) return;
    const { ctx, out } = nodes;
    const now = ctx.currentTime;

    // Warm click body
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(620, now);
    osc.frequency.exponentialRampToValueAtTime(240, now + 0.06);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.26, now + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);

    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.075);

    // Subtle brass overtone ping
    const ping = ctx.createOscillator();
    const pingGain = ctx.createGain();
    ping.type = 'triangle';
    ping.frequency.setValueAtTime(1180, now);
    pingGain.gain.setValueAtTime(0.001, now);
    pingGain.gain.linearRampToValueAtTime(0.12, now + 0.004);
    pingGain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

    ping.connect(pingGain);
    pingGain.connect(out);
    ping.start(now);
    ping.stop(now + 0.095);
  }

  /** Soft pluck when clearing a tile from a slot or toggling capitalization. */
  playSoftPop(): void {
    const nodes = this.getSfxNodes();
    if (!nodes) return;
    const { ctx, out } = nodes;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(460, now);
    osc.frequency.exponentialRampToValueAtTime(300, now + 0.07);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.18, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);

    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.085);
  }

  /** Clean UI button click. */
  playClick(): void {
    const nodes = this.getSfxNodes();
    if (!nodes) return;
    const { ctx, out } = nodes;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(520, now);
    osc.frequency.exponentialRampToValueAtTime(680, now + 0.045);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.16, now + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);

    osc.connect(gain);
    gain.connect(out);
    osc.start(now);
    osc.stop(now + 0.06);
  }

  /** Gentle, warm two-note woodwind "hmm" when a slot needs adjustment. */
  playGentleHmm(): void {
    const nodes = this.getSfxNodes();
    if (!nodes) return;
    const { ctx, out } = nodes;
    const now = ctx.currentTime;

    const notes = [
      { freq: 311.13, start: 0, dur: 0.14 },     // Eb4
      { freq: 277.18, start: 0.14, dur: 0.22 },  // Db4
    ];

    for (const n of notes) {
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(n.freq, now + n.start);
      osc.frequency.linearRampToValueAtTime(n.freq * 0.96, now + n.start + n.dur);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(900, now + n.start);

      gain.gain.setValueAtTime(0.001, now + n.start);
      gain.gain.linearRampToValueAtTime(0.22, now + n.start + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.001, now + n.start + n.dur);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(out);
      osc.start(now + n.start);
      osc.stop(now + n.start + n.dur + 0.02);
    }
  }

  /** Shimmering golden spotlight spark chime arpeggio on solving a cue! */
  playSparkChime(): void {
    const nodes = this.getSfxNodes();
    if (!nodes) return;
    const { ctx, out } = nodes;
    const now = ctx.currentTime;

    // Warm C major 9 glockenspiel arpeggio
    const freqs = [523.25, 659.25, 783.99, 1046.5, 1174.66];
    freqs.forEach((f, idx) => {
      const t = now + idx * 0.065;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.2, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.36);

      osc.connect(gain);
      gain.connect(out);
      osc.start(t);
      osc.stop(t + 0.38);
    });
  }

  /** Expressive puppet voice syllables when performing a line smoothly! */
  playPuppetVoice(speaker: SpeakerId, endingChar: string, syllableCount = 7): void {
    const nodes = this.getSfxNodes();
    if (!nodes) return;
    const { ctx, out } = nodes;
    const now = ctx.currentTime;

    const isBear = speaker === 'barnaby';
    const baseFreq = isBear ? 195 : 370;
    const scale = [1, 1.122, 1.26, 1.335, 1.498]; // Warm major pentatonic ratios

    for (let i = 0; i < syllableCount; i++) {
      const t = now + 0.16 + i * 0.15;
      const isLast = i === syllableCount - 1;
      let ratio = scale[(i * 2 + (isBear ? 0 : 1)) % scale.length];
      if (isLast && endingChar === '?') ratio = 1.68;
      if (isLast && endingChar === '!') ratio = 1.5;

      const freq = baseFreq * ratio;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = isBear ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(freq * 0.94, t);
      osc.frequency.exponentialRampToValueAtTime(
        isLast && endingChar === '?' ? freq * 1.22 : freq * 1.03,
        t + 0.1
      );

      filter.type = 'bandpass';
      filter.frequency.setValueAtTime(isBear ? 620 : 1280, t);
      filter.Q.setValueAtTime(1.8, t);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(isBear ? 0.28 : 0.22, t + 0.018);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.125);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(out);
      osc.start(t);
      osc.stop(t + 0.135);
    }
  }

  /** Warm theater applause & celebratory fanfare on Act or Show completion. */
  playApplause(): void {
    const nodes = this.getSfxNodes();
    if (!nodes) return;
    const { ctx, out } = nodes;
    const now = ctx.currentTime;

    // 1. Filtered noise clap bed (gentle audience applause)
    const duration = 1.4;
    const sampleCount = Math.floor(ctx.sampleRate * duration);
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      const env = Math.sin((i / sampleCount) * Math.PI);
      const flutter = 0.65 + 0.35 * Math.sin(i * 0.0038) * Math.cos(i * 0.0071);
      data[i] = (Math.random() * 2 - 1) * env * flutter;
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buffer;

    const bandpass = ctx.createBiquadFilter();
    bandpass.type = 'bandpass';
    bandpass.frequency.setValueAtTime(1350, now);
    bandpass.Q.setValueAtTime(0.9, now);

    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.001, now);
    noiseGain.gain.linearRampToValueAtTime(0.24, now + 0.25);
    noiseGain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    noise.connect(bandpass);
    bandpass.connect(noiseGain);
    noiseGain.connect(out);
    noise.start(now);

    // 2. Joyful brass/chime triad chord
    const chord = [523.25, 659.25, 783.99, 1046.5];
    chord.forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const t = now + i * 0.05;
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t);
      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.14, t + 0.03);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.85);
      osc.connect(gain);
      gain.connect(out);
      osc.start(t);
      osc.stop(t + 0.9);
    });
  }

  dispose(): void {
    this.manager.dispose();
  }
}
