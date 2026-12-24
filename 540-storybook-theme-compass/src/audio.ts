import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

const TRACKS = {
  bgm: 'assets/audio/study_bgm.mp3',
  pickup: 'assets/audio/sfx_pickup.wav',
  brassClick: 'assets/audio/sfx_brass_click.wav',
  correct: 'assets/audio/sfx_correct.wav',
  wrong: 'assets/audio/sfx_wrong.wav',
  fanfare: 'assets/audio/sfx_fanfare.wav',
  ui: 'assets/audio/sfx_ui.wav',
} as const;

export class SoundController {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'storybook_compass_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  public async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.audio.load(TRACKS);
  }

  public unlockAndStartBgm(): void {
    void this.audio.unlock().then(() => {
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 900 });
      }
    });
  }

  public isMuted(): boolean {
    return this.audio.isMuted();
  }

  public toggleMute(): boolean {
    this.audio.toggleMute();
    return this.audio.isMuted();
  }

  public playPickup(): void {
    this.audio.playSfx('pickup', { volume: 0.65, jitter: 0.06 });
  }

  public playBrassClick(): void {
    this.audio.playSfx('brassClick', { volume: 0.48, jitter: 0.05, minGapMs: 75 });
  }

  public playCorrect(): void {
    this.audio.playSfx('correct', { volume: 0.78, jitter: 0.03 });
  }

  public playWrong(): void {
    this.audio.playSfx('wrong', { volume: 0.68, jitter: 0.02 });
  }

  public playFanfare(): void {
    this.audio.playSfx('fanfare', { volume: 0.85 });
  }

  public playUiClick(): void {
    this.audio.playSfx('ui', { volume: 0.52, jitter: 0.04 });
  }
}
