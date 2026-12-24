import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'tag_click'
  | 'tag_pickup'
  | 'rail_rattle'
  | 'mirror_chime'
  | 'curtain_swoosh'
  | 'applause'
  | 'director_stamp';

class WardrobeAudio {
  private mgr: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'wardrobe_word_stylist_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  public async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.mgr.load({
      bgm: 'assets/audio/backstage_bgm.mp3',
      tag_click: 'assets/audio/tag_click.wav',
      tag_pickup: 'assets/audio/tag_pickup.wav',
      rail_rattle: 'assets/audio/rail_rattle.wav',
      mirror_chime: 'assets/audio/mirror_chime.wav',
      curtain_swoosh: 'assets/audio/curtain_swoosh.wav',
      applause: 'assets/audio/applause.wav',
      director_stamp: 'assets/audio/director_stamp.wav',
    });
  }

  public unlockAndStartBgm(): void {
    this.mgr.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, volume: 0.32, fadeMs: 600 });
    }
  }

  public play(key: SfxKey, opts?: { volume?: number; rate?: number; jitter?: number }): void {
    this.mgr.unlock();
    this.mgr.playSfx(key, opts);
  }

  public isMuted(): boolean {
    return this.mgr.isMuted();
  }

  public toggleMute(): boolean {
    this.mgr.unlock();
    return this.mgr.toggleMute();
  }
}

export const wardrobeAudio = new WardrobeAudio();
