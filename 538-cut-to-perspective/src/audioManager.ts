import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class StudioAudio {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.24,
      sfxVolume: 0.72,
      muteStorageKey: 'cut_to_perspective_muted',
      defaultSfxMinGapMs: 32,
    });
  }

  async init(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.audio.load({
      bgm: 'assets/audio/studio_bgm.mp3',
      typewriter: 'assets/audio/typewriter.wav',
      cam_switch: 'assets/audio/cam_switch.wav',
      clue_pop: 'assets/audio/clue_pop.wav',
      stamp_win: 'assets/audio/stamp_win.wav',
      wrong_soft: 'assets/audio/wrong_soft.wav',
      hint_glow: 'assets/audio/hint_glow.wav',
      clapper: 'assets/audio/clapper.wav',
    });
  }

  unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.24, fadeMs: 600 });
    }
  }

  playTypewriter(): void {
    this.audio.playSfx('typewriter', { volume: 0.24, rate: 0.95, jitter: 0.14, minGapMs: 48 });
  }

  playCamSwitch(): void {
    this.audio.playSfx('cam_switch', { volume: 0.65, rate: 1.0, jitter: 0.05 });
  }

  playCluePop(): void {
    this.audio.playSfx('clue_pop', { volume: 0.72, rate: 1.02, jitter: 0.08 });
  }

  playStampWin(): void {
    this.audio.playSfx('stamp_win', { volume: 0.85, rate: 1.0 });
  }

  playWrongSoft(): void {
    this.audio.playSfx('wrong_soft', { volume: 0.65, rate: 1.0 });
  }

  playHintGlow(): void {
    this.audio.playSfx('hint_glow', { volume: 0.65, rate: 1.0 });
  }

  playClapper(): void {
    this.audio.playSfx('clapper', { volume: 0.7, rate: 1.0 });
  }

  toggleMute(): boolean {
    this.audio.unlock();
    return this.audio.toggleMute();
  }

  isMuted(): boolean {
    return this.audio.isMuted();
  }

  dispose(): void {
    this.audio.dispose();
  }
}
