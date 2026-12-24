import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

const TRACKS: Record<string, string> = {
  bgm: 'assets/audio/suite_bgm.mp3',
  snap: 'assets/audio/sfx_snap.wav',
  lock: 'assets/audio/sfx_lock.wav',
  buzz: 'assets/audio/sfx_buzz.wav',
  scrub: 'assets/audio/sfx_scrub.wav',
  complete: 'assets/audio/sfx_complete.wav',
};

export class SuiteAudio {
  private readonly mgr: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.32,
      sfxVolume: 0.72,
      muteStorageKey: 'sync_cut_timeline_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  async init(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.mgr.load(TRACKS);
  }

  unlockAndStartBgm(): void {
    this.mgr.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, volume: 0.32, fadeMs: 600 });
    }
  }

  playSnap(): void {
    this.mgr.unlock();
    this.mgr.playSfx('snap', { volume: 0.65, jitter: 0.05 });
  }

  playLock(): void {
    this.mgr.unlock();
    this.mgr.playSfx('lock', { volume: 0.8 });
  }

  playBuzz(): void {
    this.mgr.unlock();
    this.mgr.playSfx('buzz', { volume: 0.6 });
  }

  playScrub(): void {
    this.mgr.unlock();
    this.mgr.playSfx('scrub', { volume: 0.3, jitter: 0.08, minGapMs: 70 });
  }

  playComplete(): void {
    this.mgr.unlock();
    this.mgr.playSfx('complete', { volume: 0.85 });
  }

  toggleMute(): boolean {
    const next = this.mgr.toggleMute();
    if (!next && !this.bgmStarted) {
      this.unlockAndStartBgm();
    }
    return next;
  }

  isMuted(): boolean {
    return this.mgr.isMuted();
  }
}
