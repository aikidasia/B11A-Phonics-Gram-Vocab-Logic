import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

export type SfxKey =
  | 'surge'
  | 'luff'
  | 'buoyBell'
  | 'sailSwitch'
  | 'click'
  | 'upgrade'
  | 'finish';

class RegattaAudio {
  private manager: AudioManager;
  private loaded = false;
  private bgmStarted = false;

  constructor() {
    this.manager = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.72,
      muteStorageKey: 'twin_sail_regatta_muted',
      defaultSfxMinGapMs: 45,
    });
  }

  async initAndUnlock(): Promise<void> {
    this.manager.unlock();
    if (!this.loaded) {
      this.loaded = true;
      await this.manager.load({
        bgm: 'assets/audio/regatta_bgm.mp3',
        surge: 'assets/audio/sfx_surge.wav',
        luff: 'assets/audio/sfx_luff.wav',
        buoyBell: 'assets/audio/sfx_buoy_bell.wav',
        sailSwitch: 'assets/audio/sfx_sail_switch.wav',
        click: 'assets/audio/sfx_click.wav',
        upgrade: 'assets/audio/sfx_upgrade.wav',
        finish: 'assets/audio/sfx_finish.wav',
      });
    }
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.manager.playBgm('bgm', { loop: true, volume: 0.36, fadeMs: 600 });
    }
  }

  play(key: SfxKey, rate = 1.0): void {
    if (!this.loaded) return;
    this.manager.playSfx(key, {
      rate,
      jitter: key === 'sailSwitch' ? 0.04 : 0.02,
      minGapMs: key === 'sailSwitch' ? 35 : 60,
    });
  }

  toggleMute(): boolean {
    this.manager.toggleMute();
    return this.manager.isMuted();
  }

  isMuted(): boolean {
    return this.manager.isMuted();
  }
}

export const regattaAudio = new RegattaAudio();
