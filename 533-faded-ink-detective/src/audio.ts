import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class GameAudio {
  private audio: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.32,
      sfxVolume: 0.72,
      muteStorageKey: 'faded_ink_muted',
      defaultSfxMinGapMs: 55,
    });
  }

  async init(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    try {
      await this.audio.load({
        bgm: 'assets/audio/bgm_mystery.mp3',
        ink_scratch: 'assets/audio/sfx_ink_scratch.wav',
        smudge: 'assets/audio/sfx_smudge.wav',
        brass_click: 'assets/audio/sfx_brass_click.wav',
        chime: 'assets/audio/sfx_chime.wav',
        case_solved: 'assets/audio/sfx_case_solved.wav',
        page_turn: 'assets/audio/sfx_page_turn.wav',
      });
    } catch {
      // Non-fatal in headless environments without audio codec
    }
  }

  unlockAndStartBgm(): void {
    try {
      this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm('bgm', { loop: true, volume: 0.32, fadeMs: 600 });
      }
    } catch {
      // Safe fallback
    }
  }

  playSfx(
    name: 'ink_scratch' | 'smudge' | 'brass_click' | 'chime' | 'case_solved' | 'page_turn',
    rate = 1,
  ): void {
    try {
      this.audio.unlock();
      this.audio.playSfx(name, { rate, jitter: 0.04 });
    } catch {
      // Safe fallback
    }
  }

  toggleMute(): boolean {
    const next = !this.audio.isMuted();
    this.audio.setMuted(next);
    return next;
  }

  isMuted(): boolean {
    return this.audio.isMuted();
  }
}
