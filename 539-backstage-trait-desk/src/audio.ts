import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'paper_rustle'
  | 'pushpin_snap'
  | 'wrong_buzz'
  | 'clock_tick'
  | 'bell_chime'
  | 'stamp_thud'
  | 'applause';

const TRACKS: Record<string, string> = {
  bgm: 'assets/audio/backstage_bgm.mp3',
  paper_rustle: 'assets/audio/paper_rustle.wav',
  pushpin_snap: 'assets/audio/pushpin_snap.wav',
  wrong_buzz: 'assets/audio/wrong_buzz.wav',
  clock_tick: 'assets/audio/clock_tick.wav',
  bell_chime: 'assets/audio/bell_chime.wav',
  stamp_thud: 'assets/audio/stamp_thud.wav',
  applause: 'assets/audio/applause.wav',
};

export class BackstageAudio {
  private manager: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor(initialMuted = false) {
    this.manager = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.85,
      muted: initialMuted,
      muteStorageKey: 'backstage_trait_desk_muted',
      defaultSfxMinGapMs: 35,
    });
  }

  public async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    try {
      await this.manager.load(TRACKS);
    } catch {
      // Audio decode may fail in headless browsers without audio output; fail gracefully.
    }
  }

  public unlockAndStartBgm(): void {
    this.manager.unlock();
    void this.preload().then(() => {
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
      }
    });
  }

  public playSfx(key: SfxKey, volume = 0.85, jitter = 0.04): void {
    this.manager.playSfx(key, { volume, jitter });
  }

  public isMuted(): boolean {
    return this.manager.isMuted();
  }

  public toggleMute(): boolean {
    this.manager.toggleMute();
    return this.manager.isMuted();
  }

  public setMuted(muted: boolean): void {
    this.manager.setMuted(muted);
  }
}
