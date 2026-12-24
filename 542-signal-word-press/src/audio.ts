import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

const TRACKS: Record<string, string> = {
  bgm: 'assets/audio/bgm_newsroom.mp3',
  highlight: 'assets/audio/sfx_highlight.wav',
  pickup: 'assets/audio/sfx_pickup.wav',
  snap: 'assets/audio/sfx_snap.wav',
  bounce: 'assets/audio/sfx_bounce.wav',
  stamp: 'assets/audio/sfx_stamp.wav',
  coins: 'assets/audio/sfx_coins.wav',
  tick: 'assets/audio/sfx_tick.wav',
  breaking: 'assets/audio/sfx_breaking.wav',
  gameover: 'assets/audio/sfx_gameover.wav',
};

export class SoundDesk {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.32,
      sfxVolume: 0.72,
      muteStorageKey: 'signal_word_press_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.audio.load(TRACKS);
  }

  unlockAndStartBgm(): void {
    this.audio.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 500 });
    }
  }

  toggleMute(): boolean {
    this.audio.unlock();
    this.audio.toggleMute();
    return this.audio.isMuted();
  }

  isMuted(): boolean {
    return this.audio.isMuted();
  }

  playHighlight(): void {
    this.audio.playSfx('highlight', { volume: 0.75, jitter: 0.08 });
  }

  playPickup(): void {
    this.audio.playSfx('pickup', { volume: 0.65, jitter: 0.06 });
  }

  playSnap(): void {
    this.audio.playSfx('snap', { volume: 0.8 });
  }

  playBounce(): void {
    this.audio.playSfx('bounce', { volume: 0.75 });
  }

  playStamp(): void {
    this.audio.playSfx('stamp', { volume: 0.92 });
  }

  playCoins(): void {
    this.audio.playSfx('coins', { volume: 0.82, jitter: 0.05 });
  }

  playTick(urgent = false): void {
    this.audio.playSfx('tick', {
      volume: urgent ? 0.55 : 0.28,
      rate: urgent ? 1.25 : 1.0,
      minGapMs: 220,
    });
  }

  playBreaking(): void {
    this.audio.playSfx('breaking', { volume: 0.75 });
  }

  playGameOver(): void {
    this.audio.playSfx('gameover', { volume: 0.8 });
  }

  dispose(): void {
    this.audio.dispose();
  }
}
