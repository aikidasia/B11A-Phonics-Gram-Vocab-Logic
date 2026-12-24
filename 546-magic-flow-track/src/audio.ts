import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'pickup'
  | 'snap'
  | 'weld'
  | 'clash'
  | 'twist'
  | 'page_turn'
  | 'fanfare'
  | 'click';

class StudioAudio {
  private mgr: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'comic_flow_track_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  async unlockAndStart(): Promise<void> {
    try {
      await this.mgr.unlock();
      if (!this.loaded) {
        this.loaded = true;
        await this.mgr.load({
          bgm: 'assets/audio/bgm_studio.mp3',
          pickup: 'assets/audio/sfx_pickup.wav',
          snap: 'assets/audio/sfx_snap.wav',
          weld: 'assets/audio/sfx_weld.wav',
          clash: 'assets/audio/sfx_clash.wav',
          twist: 'assets/audio/sfx_twist.wav',
          page_turn: 'assets/audio/sfx_page_turn.wav',
          fanfare: 'assets/audio/sfx_fanfare.wav',
          click: 'assets/audio/sfx_click.wav',
        });
      }
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm('bgm', { loop: true, fadeMs: 600 });
      }
    } catch {
      // Ignore autoplay errors before user gesture
    }
  }

  play(key: SfxKey, opts?: { volume?: number; jitter?: number }): void {
    if (!this.loaded) return;
    this.mgr.playSfx(key, {
      volume: opts?.volume ?? 0.8,
      jitter: opts?.jitter ?? 0.05,
    });
  }

  toggleMute(): boolean {
    return this.mgr.toggleMute();
  }

  isMuted(): boolean {
    return this.mgr.isMuted();
  }
}

export const studioAudio = new StudioAudio();
