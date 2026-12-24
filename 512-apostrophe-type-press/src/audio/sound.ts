import { createAudio } from '@pillowfort/web-kit/audio';

const TRACKS: Record<string, string> = {
  bgm: 'assets/audio/bgm_printshop.mp3',
  clank: 'assets/audio/sfx_clank.wav',
  squeeze: 'assets/audio/sfx_squeeze.wav',
  stamp: 'assets/audio/sfx_stamp.wav',
  bell: 'assets/audio/sfx_bell.wav',
  jam: 'assets/audio/sfx_jam.wav',
  unjam: 'assets/audio/sfx_unjam.wav',
  tick: 'assets/audio/sfx_tick.wav',
  edition: 'assets/audio/sfx_edition.wav',
};

class SoundController {
  private audio = createAudio({
    bgmVolume: 0.36,
    sfxVolume: 0.72,
    muteStorageKey: 'apostrophe_press_muted',
    defaultSfxMinGapMs: 30,
  });
  private loaded = false;
  private loadingPromise: Promise<void> | null = null;
  private bgmStarted = false;

  async preload(): Promise<void> {
    if (this.loaded) return;
    if (!this.loadingPromise) {
      this.loadingPromise = this.audio
        .load(TRACKS)
        .then(() => {
          this.loaded = true;
        })
        .catch(() => {
          this.loaded = true;
        });
    }
    return this.loadingPromise;
  }

  unlockAndStartBgm(): void {
    void this.audio.unlock();
    if (!this.loaded) {
      void this.preload().then(() => {
        if (!this.bgmStarted) {
          this.bgmStarted = true;
          this.audio.playBgm('bgm', { loop: true, volume: 0.36, fadeMs: 600 });
        }
      });
      return;
    }
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.36, fadeMs: 600 });
    }
  }

  isMuted(): boolean {
    return this.audio.isMuted();
  }

  toggleMute(): boolean {
    void this.audio.unlock();
    const muted = this.audio.toggleMute();
    if (!muted && !this.bgmStarted) {
      this.unlockAndStartBgm();
    }
    return muted;
  }

  playClank(): void {
    this.audio.playSfx('clank', { volume: 0.8, jitter: 0.08 });
  }

  playSqueeze(): void {
    this.audio.playSfx('squeeze', { volume: 0.72, jitter: 0.04 });
  }

  playStamp(): void {
    this.audio.playSfx('stamp', { volume: 0.88, jitter: 0.03 });
  }

  playBell(): void {
    this.audio.playSfx('bell', { volume: 0.75, jitter: 0.02 });
  }

  playJam(): void {
    this.audio.playSfx('jam', { volume: 0.78, jitter: 0.04 });
  }

  playUnjam(): void {
    this.audio.playSfx('unjam', { volume: 0.78, jitter: 0.04 });
  }

  playTick(): void {
    this.audio.playSfx('tick', { volume: 0.52, jitter: 0.06, minGapMs: 25 });
  }

  playEdition(): void {
    this.audio.playSfx('edition', { volume: 0.8 });
  }
}

export const sound = new SoundController();
