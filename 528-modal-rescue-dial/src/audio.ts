import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class DispatchAudio {
  private readonly mgr: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.28,
      sfxVolume: 0.65,
      muteStorageKey: 'modal_rescue_dial_muted',
      defaultSfxMinGapMs: 35,
    });
  }

  async initAndUnlock(): Promise<void> {
    this.mgr.unlock();
    if (!this.loaded) {
      this.loaded = true;
      await this.mgr.load({
        bgm: 'assets/audio/bgm_command.mp3',
        tick: 'assets/audio/sfx_tick.wav',
        transmit: 'assets/audio/sfx_transmit.wav',
        success: 'assets/audio/sfx_success.wav',
        panic: 'assets/audio/sfx_panic.wav',
        hazard: 'assets/audio/sfx_hazard.wav',
        fanfare: 'assets/audio/sfx_fanfare.wav',
      });
    }
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, volume: 0.28, fadeMs: 400 });
    }
  }

  playTick(stepIndex: number): void {
    // Pitch gently rises from low certainty (might) to high urgency (must)
    const rate = 0.84 + stepIndex * 0.055;
    this.mgr.playSfx('tick', { volume: 0.45, rate, minGapMs: 28 });
  }

  playTransmit(): void {
    this.mgr.playSfx('transmit', { volume: 0.65, minGapMs: 60 });
  }

  playSuccess(): void {
    this.mgr.playSfx('success', { volume: 0.72, minGapMs: 80 });
  }

  playPanic(): void {
    this.mgr.playSfx('panic', { volume: 0.72, minGapMs: 120 });
  }

  playHazard(): void {
    this.mgr.playSfx('hazard', { volume: 0.75, minGapMs: 120 });
  }

  playFanfare(): void {
    this.mgr.playSfx('fanfare', { volume: 0.75, minGapMs: 200 });
  }

  toggleMute(): boolean {
    const next = !this.mgr.isMuted();
    this.mgr.setMuted(next);
    return next;
  }

  isMuted(): boolean {
    return this.mgr.isMuted();
  }
}
