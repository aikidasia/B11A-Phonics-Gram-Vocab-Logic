import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

/**
 * StudioAudio manages the warm studio BGM track via @pillowfort/web-kit/audio
 * and synthesizes dynamic Web Audio API sound effects & rising orchestral
 * string/harp swells on the shared audio.context.
 */
export class StudioAudio {
  private mgr: AudioManager;
  private bgmLoaded = false;
  private bgmStarted = false;
  private unlocked = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'plot_mountain_muted',
      defaultSfxMinGapMs: 40,
    });
  }

  public async preload(): Promise<void> {
    try {
      const res = await this.mgr.load({
        studio_bgm: 'assets/audio/studio_bgm.mp3',
      });
      this.bgmLoaded = res.loaded.includes('studio_bgm');
    } catch {
      this.bgmLoaded = false;
    }
  }

  public unlockAndStartBgm(): void {
    if (!this.unlocked) {
      this.unlocked = true;
      this.mgr.unlock();
    }
    if (this.bgmLoaded && !this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('studio_bgm', { loop: true, volume: 0.32, fadeMs: 900 });
    }
  }

  public setBgmDuck(ducked: boolean): void {
    this.mgr.setBgmVolume(ducked ? 0.1 : 0.32);
  }

  public isMuted(): boolean {
    return this.mgr.isMuted();
  }

  public toggleMute(): boolean {
    this.unlockAndStartBgm();
    return this.mgr.toggleMute();
  }

  private getCtxAndBus(): { ctx: AudioContext; bus: GainNode } | null {
    if (this.mgr.isMuted()) return null;
    if (!this.unlocked) {
      this.unlockAndStartBgm();
    }
    const ctx = this.mgr.context;
    const bus = this.mgr.sfxGain;
    if (!ctx || !bus) return null;
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }
    return { ctx, bus };
  }

  /** Crisp vintage paper lift & soft wooden tap when picking up a card */
  public playCardPickup(): void {
    const ab = this.getCtxAndBus();
    if (!ab) return;
    const { ctx, bus } = ab;
    const now = ctx.currentTime;

    // Short filtered paper rustle
    this.playNoiseBurst(ctx, bus, now, 0.065, 1900, 1.4, 0.16);

    // Subtle warm wood tap
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(510, now + 0.05);
    g.gain.setValueAtTime(0.09, now);
    g.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
    osc.connect(g).connect(bus);
    osc.start(now);
    osc.stop(now + 0.065);
  }

  /** Flipping sketchpad paper page transition sound */
  public playPageFlip(): void {
    const ab = this.getCtxAndBus();
    if (!ab) return;
    const { ctx, bus } = ab;
    const now = ctx.currentTime;

    // Sweeping filtered noise resembling turning thick sketchbook paper
    const dur = 0.28;
    const bufSize = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      const env = Math.sin((i / bufSize) * Math.PI);
      data[i] = (Math.random() * 2 - 1) * env;
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(900, now);
    filter.frequency.exponentialRampToValueAtTime(2600, now + 0.14);
    filter.frequency.exponentialRampToValueAtTime(1100, now + dur);
    filter.Q.value = 1.2;

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.001, now);
    g.gain.linearRampToValueAtTime(0.26, now + 0.09);
    g.gain.exponentialRampToValueAtTime(0.001, now + dur);

    src.connect(filter).connect(g).connect(bus);
    src.start(now);
  }

  /**
   * Ascending orchestral string + harp chord swell when placing a card correctly.
   * Pitch and harmonic richness climb with `placedCount` (1..5).
   */
  public playCardSnap(stationIndex: number, placedCount: number): void {
    const ab = this.getCtxAndBus();
    if (!ab) return;
    const { ctx, bus } = ab;
    const now = ctx.currentTime;

    // Tactile paper snap
    this.playNoiseBurst(ctx, bus, now, 0.04, 2400, 1.8, 0.12);

    // Rising musical progression keyed to progress (1..5)
    const chords: number[][] = [
      [261.63, 329.63, 392.0, 493.88], // 1: Cmaj7 (warm base)
      [293.66, 369.99, 440.0, 554.37], // 2: Dmaj7 (rising)
      [329.63, 415.3, 493.88, 659.25], // 3: Emaj (soaring)
      [392.0, 493.88, 587.33, 739.99], // 4: Gmaj7 (bright anticipation)
      [523.25, 659.25, 783.99, 1046.5], // 5: High Cmaj (triumphant completion!)
    ];
    const idx = Math.max(0, Math.min(chords.length - 1, placedCount - 1));
    const notes = chords[idx];

    // Harp arpeggio pluck
    notes.forEach((freq, i) => {
      const t = now + i * 0.055;
      this.playHarpPluck(ctx, bus, freq, t, 0.16, 0.55);
    });

    // Warm bowed string swell
    const swellDur = placedCount >= 5 ? 1.15 : 0.75;
    const shift = stationIndex === 2 ? 1.0 : 1.0;
    notes.slice(0, 3).forEach((freq) => {
      this.playStringVoice(ctx, bus, freq * shift, now + 0.03, swellDur, 0.085);
    });
  }

  /** Gentle ink-blot splatter + soft studio buzzer for misplaced cards */
  public playInkBlotError(): void {
    const ab = this.getCtxAndBus();
    if (!ab) return;
    const { ctx, bus } = ab;
    const now = ctx.currentTime;

    // Wet ink-splat pop (low-mid filtered noise + descending bubble pitch)
    this.playNoiseBurst(ctx, bus, now, 0.09, 680, 2.2, 0.22);

    const pop = ctx.createOscillator();
    const popGain = ctx.createGain();
    pop.type = 'sine';
    pop.frequency.setValueAtTime(260, now);
    pop.frequency.exponentialRampToValueAtTime(95, now + 0.11);
    popGain.gain.setValueAtTime(0.16, now);
    popGain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
    pop.connect(popGain).connect(bus);
    pop.start(now);
    pop.stop(now + 0.13);

    // Soft, friendly muted buzzer (warm downward two-note sigh)
    [220, 196].forEach((freq, idx) => {
      const t = now + 0.04 + idx * 0.11;
      const osc = ctx.createOscillator();
      const flt = ctx.createBiquadFilter();
      const g = ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(freq, t);
      flt.type = 'lowpass';
      flt.frequency.value = 520;
      g.gain.setValueAtTime(0.001, t);
      g.gain.linearRampToValueAtTime(0.09, t + 0.02);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
      osc.connect(flt).connect(g).connect(bus);
      osc.start(t);
      osc.stop(t + 0.17);
    });
  }

  /** Warm celesta chime when Mentor Director offers a clue */
  public playMentorChime(): void {
    const ab = this.getCtxAndBus();
    if (!ab) return;
    const { ctx, bus } = ab;
    const now = ctx.currentTime;
    this.playHarpPluck(ctx, bus, 587.33, now, 0.14, 0.45);
    this.playHarpPluck(ctx, bus, 880.0, now + 0.09, 0.15, 0.55);
  }

  /** Joyful glissando when unlocking Director's Cut */
  public playDirectorsCutFanfare(): void {
    const ab = this.getCtxAndBus();
    if (!ab) return;
    const { ctx, bus } = ab;
    const now = ctx.currentTime;
    const scale = [523.25, 587.33, 659.25, 783.99, 880.0, 1046.5, 1318.5];
    scale.forEach((f, i) => {
      this.playHarpPluck(ctx, bus, f, now + i * 0.055, 0.13, 0.7);
    });
    this.playStringVoice(ctx, bus, 523.25, now + 0.15, 1.3, 0.09);
    this.playStringVoice(ctx, bus, 659.25, now + 0.15, 1.3, 0.08);
    this.playStringVoice(ctx, bus, 783.99, now + 0.15, 1.3, 0.08);
  }

  /**
   * Dynamic orchestral tension arc during Animated Mini-Film playback!
   * Beat 0 (Exposition): gentle warm C major pizzicato & soft pad
   * Beat 1 (Rising Action): climbing D minor -> G7 strings with rhythmic pulse
   * Beat 2 (Climax): dramatic soaring high strings, tremolo shimmer & timpani boom
   * Beat 3 (Falling Action): gentle descending Fmaj7 strings & harp sigh
   * Beat 4 (Resolution): lush warm C major resolution cadence
   */
  public playFilmBeatScore(beatIndex: number, isDirectorsCut: boolean): void {
    const ab = this.getCtxAndBus();
    if (!ab) return;
    const { ctx, bus } = ab;
    const now = ctx.currentTime;

    if (beatIndex === 0) {
      // Exposition: gentle storybook opening
      const notes = [261.63, 329.63, 392.0];
      notes.forEach((f) => this.playStringVoice(ctx, bus, f, now, 2.4, 0.075));
      [523.25, 659.25, 587.33, 523.25].forEach((f, i) => {
        this.playHarpPluck(ctx, bus, f, now + 0.2 + i * 0.45, 0.11, 0.6);
      });
    } else if (beatIndex === 1) {
      // Rising Action: ascending harmonic tension
      const notes = [293.66, 349.23, 440.0, 523.25];
      notes.forEach((f) => this.playStringVoice(ctx, bus, f, now, 2.5, 0.085));
      [440, 493.88, 523.25, 587.33, 659.25].forEach((f, i) => {
        this.playHarpPluck(ctx, bus, f, now + 0.15 + i * 0.34, 0.12, 0.55);
      });
    } else if (beatIndex === 2) {
      // Climax: dramatic peak with timpani roll + soaring high strings!
      this.playTimpaniBoom(ctx, bus, now, 98.0, 0.24);
      this.playTimpaniBoom(ctx, bus, now + 0.55, 130.81, 0.2);
      const peakNotes = isDirectorsCut
        ? [392.0, 493.88, 587.33, 783.99, 987.77] // Magical Gmaj9 shimmer
        : [349.23, 440.0, 523.25, 659.25, 880.0]; // Dramatic soaring Fmaj7/A
      peakNotes.forEach((f) => this.playStringVoice(ctx, bus, f, now, 2.8, 0.095));
      [783.99, 880.0, 987.77, 1046.5, 1174.66].forEach((f, i) => {
        this.playHarpPluck(ctx, bus, f, now + 0.1 + i * 0.18, 0.14, 0.8);
      });
    } else if (beatIndex === 3) {
      // Falling Action: graceful descent
      const notes = [349.23, 440.0, 523.25];
      notes.forEach((f) => this.playStringVoice(ctx, bus, f, now, 2.4, 0.075));
      [783.99, 659.25, 587.33, 523.25].forEach((f, i) => {
        this.playHarpPluck(ctx, bus, f, now + 0.2 + i * 0.42, 0.11, 0.65);
      });
    } else {
      // Resolution: warm full cadence (extra sparkle for Director's Cut!)
      const notes = isDirectorsCut
        ? [261.63, 329.63, 392.0, 493.88, 587.33]
        : [261.63, 329.63, 392.0, 523.25];
      notes.forEach((f) => this.playStringVoice(ctx, bus, f, now, 2.8, 0.09));
      const arp = isDirectorsCut
        ? [523.25, 659.25, 783.99, 987.77, 1174.66, 1318.5]
        : [523.25, 659.25, 783.99, 1046.5];
      arp.forEach((f, i) => {
        this.playHarpPluck(ctx, bus, f, now + 0.12 + i * 0.22, 0.13, 0.9);
      });
    }
  }

  private playHarpPluck(
    ctx: AudioContext,
    bus: GainNode,
    freq: number,
    startTime: number,
    peakGain: number,
    duration: number,
  ): void {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, startTime);
    g.gain.setValueAtTime(0.001, startTime);
    g.gain.linearRampToValueAtTime(peakGain, startTime + 0.015);
    g.gain.exponentialRampToValueAtTime(0.0008, startTime + duration);
    osc.connect(g).connect(bus);
    osc.start(startTime);
    osc.stop(startTime + duration + 0.02);
  }

  private playStringVoice(
    ctx: AudioContext,
    bus: GainNode,
    freq: number,
    startTime: number,
    duration: number,
    peakGain: number,
  ): void {
    const osc1 = ctx.createOscillator();
    const osc2 = ctx.createOscillator();
    const flt = ctx.createBiquadFilter();
    const g = ctx.createGain();

    osc1.type = 'sawtooth';
    osc2.type = 'sawtooth';
    osc1.frequency.setValueAtTime(freq, startTime);
    osc2.frequency.setValueAtTime(freq * 1.004, startTime); // Gentle chorus detune

    flt.type = 'lowpass';
    flt.frequency.setValueAtTime(750, startTime);
    flt.frequency.linearRampToValueAtTime(1650, startTime + duration * 0.45);
    flt.frequency.linearRampToValueAtTime(900, startTime + duration);

    g.gain.setValueAtTime(0.001, startTime);
    g.gain.linearRampToValueAtTime(peakGain, startTime + Math.min(0.45, duration * 0.32));
    g.gain.setValueAtTime(peakGain * 0.88, startTime + duration * 0.72);
    g.gain.exponentialRampToValueAtTime(0.0008, startTime + duration);

    osc1.connect(flt);
    osc2.connect(flt);
    flt.connect(g).connect(bus);

    osc1.start(startTime);
    osc2.start(startTime);
    osc1.stop(startTime + duration + 0.03);
    osc2.stop(startTime + duration + 0.03);
  }

  private playTimpaniBoom(
    ctx: AudioContext,
    bus: GainNode,
    startTime: number,
    freq: number,
    peakGain: number,
  ): void {
    const osc = ctx.createOscillator();
    const g = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq * 1.35, startTime);
    osc.frequency.exponentialRampToValueAtTime(freq, startTime + 0.09);
    g.gain.setValueAtTime(0.001, startTime);
    g.gain.linearRampToValueAtTime(peakGain, startTime + 0.02);
    g.gain.exponentialRampToValueAtTime(0.001, startTime + 0.55);
    osc.connect(g).connect(bus);
    osc.start(startTime);
    osc.stop(startTime + 0.58);
  }

  private playNoiseBurst(
    ctx: AudioContext,
    bus: GainNode,
    startTime: number,
    duration: number,
    centerFreq: number,
    q: number,
    peakGain: number,
  ): void {
    const bufSize = Math.max(64, Math.floor(ctx.sampleRate * duration));
    const buf = ctx.createBuffer(1, bufSize, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufSize);
    }
    const src = ctx.createBufferSource();
    src.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = centerFreq;
    filter.Q.value = q;

    const g = ctx.createGain();
    g.gain.setValueAtTime(peakGain, startTime);
    g.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

    src.connect(filter).connect(g).connect(bus);
    src.start(startTime);
  }
}
