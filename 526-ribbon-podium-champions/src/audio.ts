import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'whistle'
  | 'boing'
  | 'fanfare'
  | 'cheer'
  | 'owl'
  | 'click'
  | 'trophy';

export class SoundController {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.82,
      muteStorageKey: 'rpc_muted',
      defaultSfxMinGapMs: 55,
    });
  }

  async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.audio.load({
      bgm: 'assets/audio/bgm_olympics.mp3',
      whistle: 'assets/audio/sfx_whistle.wav',
      boing: 'assets/audio/sfx_boing.wav',
      fanfare: 'assets/audio/sfx_fanfare.wav',
      cheer: 'assets/audio/sfx_cheer.wav',
      owl: 'assets/audio/sfx_owl_hoot.wav',
      click: 'assets/audio/sfx_click.wav',
      trophy: 'assets/audio/sfx_trophy.wav',
    });
  }

  unlockAndStartBgm(): void {
    this.audio.unlock();
    void this.preload().then(() => {
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 400 });
      }
    });
  }

  play(key: SfxKey, opts?: { volume?: number; rate?: number }): void {
    this.audio.unlock();
    this.audio.playSfx(key, opts);
  }

  toggleMute(): boolean {
    const muted = this.audio.toggleMute();
    return muted;
  }

  isMuted(): boolean {
    return this.audio.isMuted();
  }

  dispose(): void {
    this.audio.dispose();
  }
}
