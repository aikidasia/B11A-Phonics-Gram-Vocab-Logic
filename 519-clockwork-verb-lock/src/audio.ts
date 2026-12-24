import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export class WorkshopAudio {
  private mgr: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.mgr = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'clockwork_verb_lock_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  async preload(): Promise<void> {
    if (this.loaded) return;
    this.loaded = true;
    await this.mgr.load({
      bgm: 'assets/audio/workshop_bgm.mp3',
      shieldPop: 'assets/audio/sfx_shield_pop.wav',
      ratchet: 'assets/audio/sfx_ratchet.wav',
      lockChime: 'assets/audio/sfx_lock_chime.wav',
      backlash: 'assets/audio/sfx_backlash.wav',
      victory: 'assets/audio/sfx_victory.wav',
    });
  }

  unlockAndStartBgm(): void {
    this.mgr.unlock();
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.mgr.playBgm('bgm', { loop: true, fadeMs: 600 });
    }
  }

  playShieldPop(): void {
    this.mgr.unlock();
    this.mgr.playSfx('shieldPop', { volume: 0.85, jitter: 0.06 });
  }

  playRatchet(): void {
    this.mgr.unlock();
    this.mgr.playSfx('ratchet', { volume: 0.78, jitter: 0.05 });
  }

  playLockChime(): void {
    this.mgr.unlock();
    this.mgr.playSfx('lockChime', { volume: 0.9 });
  }

  playBacklash(): void {
    this.mgr.unlock();
    this.mgr.playSfx('backlash', { volume: 0.88 });
  }

  playVictory(): void {
    this.mgr.unlock();
    this.mgr.playSfx('victory', { volume: 0.92 });
  }

  toggleMute(): boolean {
    this.mgr.unlock();
    return this.mgr.toggleMute();
  }

  isMuted(): boolean {
    return this.mgr.isMuted();
  }
}
