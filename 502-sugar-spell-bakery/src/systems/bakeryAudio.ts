import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

/**
 * Cozy bakery audio controller:
 * - Uses @pillowfort/web-kit/audio for gesture unlock, BGM looping, mute persistence, and master buses.
 * - Synthesizes tactile wooden tile, flour puff, sparkle chime, fizzle, and golden fanfare SFX
 *   directly on `audio.context` -> `audio.sfxGain` so everything shares one AudioContext & mute state.
 */
export class BakeryAudio {
  private readonly mgr: AudioManager;
  private bgmLoaded = false;
  private bgmStarted = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'sugar_spell_bakery_muted',
    });
  }

  async preload(): Promise<void> {
    const res = await this.mgr.load({ bgm: 'assets/audio/bakery_bgm.mp3' });
    this.bgmLoaded = res.loaded.includes('bgm');
  }

  unlockAndStartBgm(): void {
    this.mgr.unlock();
    if (!this.bgmStarted && this.bgmLoaded) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  isMuted(): boolean {
    return this.mgr.isMuted();
  }

  toggleMute(): boolean {
    const next = this.mgr.toggleMute();
    if (!next && !this.bgmStarted && this.bgmLoaded) {
      this.unlockAndStartBgm();
    }
    return next;
  }

  dispose(): void {
    this.mgr.dispose();
  }

  private getSfxBus(): { ctx: AudioContext; out: GainNode } | null {
    if (this.mgr.isMuted()) return null;
    this.mgr.unlock();
    const ctx = this.mgr.context;
    const out = this.mgr.sfxGain;
    if (!ctx || !out) return null;
    return { ctx, out };
  }

  /** Warm wooden tile pickup clack */
  playTilePickup(): void {
    const bus = this.getSfxBus();
    if (!bus) return;
    const { ctx, out } = bus;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(340, now);
    osc.frequency.exponentialRampToValueAtTime(520, now + 0.045);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.24, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.07);

    osc.connect(gain).connect(out);
    osc.start(now);
    osc.stop(now + 0.08);
  }

  /** Crisp magnetic wooden snap into a cookie mold slot */
  playTileSnap(slotIndex: number): void {
    const bus = this.getSfxBus();
    if (!bus) return;
    const { ctx, out } = bus;
    const now = ctx.currentTime;

    // Wood knock body
    const wood = ctx.createOscillator();
    const woodGain = ctx.createGain();
    wood.type = 'triangle';
    const basePitch = 240 + slotIndex * 45;
    wood.frequency.setValueAtTime(basePitch * 1.4, now);
    wood.frequency.exponentialRampToValueAtTime(basePitch, now + 0.055);
    woodGain.gain.setValueAtTime(0.001, now);
    woodGain.gain.linearRampToValueAtTime(0.32, now + 0.005);
    woodGain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);
    wood.connect(woodGain).connect(out);
    wood.start(now);
    wood.stop(now + 0.1);

    // Soft magnetic chime overtone
    const bell = ctx.createOscillator();
    const bellGain = ctx.createGain();
    bell.type = 'sine';
    const notes = [523.25, 659.25, 783.99]; // C5, E5, G5
    bell.frequency.setValueAtTime(notes[slotIndex % 3], now);
    bellGain.gain.setValueAtTime(0.001, now);
    bellGain.gain.linearRampToValueAtTime(0.16, now + 0.01);
    bellGain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);
    bell.connect(bellGain).connect(out);
    bell.start(now);
    bell.stop(now + 0.2);
  }

  /** Soft airy puff of flour */
  playFlourPuff(): void {
    const bus = this.getSfxBus();
    if (!bus) return;
    const { ctx, out } = bus;
    const now = ctx.currentTime;
    const dur = 0.18;

    const bufferSize = Math.floor(ctx.sampleRate * dur);
    const buf = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buf.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
    }

    const noise = ctx.createBufferSource();
    noise.buffer = buf;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1400, now);
    filter.frequency.exponentialRampToValueAtTime(600, now + dur);
    filter.Q.value = 1.2;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.18, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.001, now + dur);

    noise.connect(filter).connect(gain).connect(out);
    noise.start(now);
  }

  /** Sparkling ascending chime when a real CVC word pops into a treat */
  playValidWord(): void {
    const bus = this.getSfxBus();
    if (!bus) return;
    const { ctx, out } = bus;
    const now = ctx.currentTime;
    this.playFlourPuff();

    const freqs = [523.25, 659.25, 783.99, 1046.5]; // C5 E5 G5 C6
    freqs.forEach((f, idx) => {
      const t = now + idx * 0.055;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(f, t);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.18, t + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.32);

      osc.connect(gain).connect(out);
      osc.start(t);
      osc.stop(t + 0.35);
    });
  }

  /** Harmless gentle puff/wobble fizzle when 3 letters don't form a CVC word */
  playInvalidFizzle(): void {
    const bus = this.getSfxBus();
    if (!bus) return;
    const { ctx, out } = bus;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(320, now);
    osc.frequency.exponentialRampToValueAtTime(210, now + 0.16);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.19);

    osc.connect(gain).connect(out);
    osc.start(now);
    osc.stop(now + 0.2);
    this.playFlourPuff();
  }

  /** Warm bakery shop bell + celebratory chord when an order is fulfilled */
  playOrderComplete(): void {
    const bus = this.getSfxBus();
    if (!bus) return;
    const { ctx, out } = bus;
    const now = ctx.currentTime;

    const chord = [587.33, 739.99, 880.0, 1174.66]; // D5 F#5 A5 D6
    chord.forEach((f, idx) => {
      const t = now + idx * 0.065;
      const osc = ctx.createOscillator();
      const overtone = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(f, t);
      overtone.type = 'sine';
      overtone.frequency.setValueAtTime(f * 2, t);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.2, t + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.48);

      osc.connect(gain);
      overtone.connect(gain);
      gain.connect(out);

      osc.start(t);
      overtone.start(t);
      osc.stop(t + 0.5);
      overtone.stop(t + 0.5);
    });
  }

  /** Golden Cookie Bonus Round fanfare! */
  playGoldenFanfare(): void {
    const bus = this.getSfxBus();
    if (!bus) return;
    const { ctx, out } = bus;
    const now = ctx.currentTime;

    const notes = [523.25, 659.25, 783.99, 1046.5, 1318.51, 1567.98];
    notes.forEach((f, idx) => {
      const t = now + idx * 0.075;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = idx % 2 === 0 ? 'triangle' : 'sine';
      osc.frequency.setValueAtTime(f, t);

      gain.gain.setValueAtTime(0.001, t);
      gain.gain.linearRampToValueAtTime(0.22, t + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.001, t + 0.55);

      osc.connect(gain).connect(out);
      osc.start(t);
      osc.stop(t + 0.58);
    });
  }

  /** Soft sparkle ping for hint or UI button */
  playUiClick(): void {
    const bus = this.getSfxBus();
    if (!bus) return;
    const { ctx, out } = bus;
    const now = ctx.currentTime;

    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(680, now);
    osc.frequency.exponentialRampToValueAtTime(880, now + 0.05);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.09);

    osc.connect(gain).connect(out);
    osc.start(now);
    osc.stop(now + 0.1);
  }
}
