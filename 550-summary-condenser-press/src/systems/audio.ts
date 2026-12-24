import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'toggle_in'
  | 'toggle_out'
  | 'gear_lock'
  | 'hydraulic_press'
  | 'chime_success'
  | 'ink_warning'
  | 'smudge_flick'
  | 'out_of_ink';

export class PressAudio {
  private manager: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.32,
      sfxVolume: 0.72,
      muteStorageKey: 'summary_condenser_press_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  public async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    try {
      await this.manager.load({
        bgm: 'assets/audio/bgm_pressroom.mp3',
        toggle_in: 'assets/audio/toggle_in.wav',
        toggle_out: 'assets/audio/toggle_out.wav',
        gear_lock: 'assets/audio/gear_lock.wav',
        hydraulic_press: 'assets/audio/hydraulic_press.wav',
        chime_success: 'assets/audio/chime_success.wav',
        ink_warning: 'assets/audio/ink_warning.wav',
        smudge_flick: 'assets/audio/smudge_flick.wav',
        out_of_ink: 'assets/audio/out_of_ink.wav',
      });
    } catch {
      // Non-fatal if audio decode is deferred until user gesture
    }
  }

  public unlockAndStartBgm(): void {
    this.manager.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.30, fadeMs: 450 });
    }
  }

  public playSfx(key: SfxKey, opts?: { volume?: number; rate?: number; jitter?: number; minGapMs?: number }): void {
    this.manager.unlock();
    this.manager.playSfx(key, opts);
  }

  public toggleMute(): boolean {
    const next = !this.manager.isMuted();
    this.manager.setMuted(next);
    return next;
  }

  public isMuted(): boolean {
    return this.manager.isMuted();
  }
}
