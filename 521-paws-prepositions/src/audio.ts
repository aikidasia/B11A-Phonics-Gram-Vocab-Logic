import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class CozyAudio {
  private mgr: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.68,
      muteStorageKey: 'paws_prepositions_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  async init(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.mgr.load({
      bgm: 'assets/audio/bgm_cozy.mp3',
      click: 'assets/audio/click.wav',
      snap: 'assets/audio/snap.wav',
      meow: 'assets/audio/cat_meow.wav',
      purr: 'assets/audio/cat_purr.wav',
      success: 'assets/audio/success.wav',
      hint: 'assets/audio/hint.wav',
      time: 'assets/audio/time_shift.wav',
    });
  }

  unlockAndStartBgm(): void {
    this.mgr.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  playClick(): void {
    this.mgr.playSfx('click', { volume: 0.55, jitter: 0.08 });
  }

  playSnap(): void {
    this.mgr.playSfx('snap', { volume: 0.72, jitter: 0.06 });
  }

  playMeow(): void {
    this.mgr.playSfx('meow', { volume: 0.65, jitter: 0.05 });
  }

  playPurr(): void {
    this.mgr.playSfx('purr', { volume: 0.7 });
  }

  playSuccess(): void {
    this.mgr.playSfx('success', { volume: 0.75 });
  }

  playHint(): void {
    this.mgr.playSfx('hint', { volume: 0.62 });
  }

  playTimeShift(): void {
    this.mgr.playSfx('time', { volume: 0.55 });
  }

  toggleMute(): boolean {
    this.mgr.toggleMute();
    return this.mgr.isMuted();
  }

  isMuted(): boolean {
    return this.mgr.isMuted();
  }
}
