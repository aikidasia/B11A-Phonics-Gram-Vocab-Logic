import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class WorkshopAudio {
  private readonly mgr: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.38,
      sfxVolume: 0.72,
      muteStorageKey: 'silent_e_lantern_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  async init(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.mgr.load({
      bgm: 'assets/audio/bgm_workshop.mp3',
      crystal_snap: 'assets/audio/crystal_snap.wav',
      crystal_remove: 'assets/audio/crystal_remove.wav',
      beam_ripple: 'assets/audio/beam_ripple.wav',
      bird_chirp: 'assets/audio/bird_chirp.wav',
      gentle_shock: 'assets/audio/gentle_shock.wav',
      puzzle_solved: 'assets/audio/puzzle_solved.wav',
      stage_clear: 'assets/audio/stage_clear.wav',
      rune_hammer: 'assets/audio/rune_hammer.wav',
      ui_click: 'assets/audio/ui_click.wav',
    });
  }

  unlockAndStartBgm(): void {
    this.mgr.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, volume: 0.36, fadeMs: 600 });
    }
  }

  playSnap(): void {
    this.mgr.playSfx('crystal_snap', { volume: 0.85, jitter: 0.04 });
  }

  playRemove(): void {
    this.mgr.playSfx('crystal_remove', { volume: 0.8, jitter: 0.04 });
  }

  playBeam(): void {
    this.mgr.playSfx('beam_ripple', { volume: 0.75, jitter: 0.03 });
  }

  playChirp(): void {
    this.mgr.playSfx('bird_chirp', { volume: 0.7, jitter: 0.06, minGapMs: 180 });
  }

  playShock(): void {
    this.mgr.playSfx('gentle_shock', { volume: 0.65, jitter: 0.05 });
  }

  playSolved(): void {
    this.mgr.playSfx('puzzle_solved', { volume: 0.85 });
  }

  playStageClear(): void {
    this.mgr.playSfx('stage_clear', { volume: 0.9 });
  }

  playRuneHammer(): void {
    this.mgr.playSfx('rune_hammer', { volume: 0.75, jitter: 0.04 });
  }

  playClick(): void {
    this.mgr.playSfx('ui_click', { volume: 0.55 });
  }

  toggleMute(): boolean {
    return this.mgr.toggleMute();
  }

  isMuted(): boolean {
    return this.mgr.isMuted();
  }

  dispose(): void {
    this.mgr.dispose();
  }
}
