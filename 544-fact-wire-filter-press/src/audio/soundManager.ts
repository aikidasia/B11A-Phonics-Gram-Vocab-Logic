import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';

const TRACKS: Record<string, string> = {
  bgm: 'assets/audio/newsroom_bgm.mp3',
  conveyor_hum: 'assets/audio/conveyor_hum.wav',
  lever_flip: 'assets/audio/lever_flip.wav',
  word_blip: 'assets/audio/word_blip.wav',
  clause_snip: 'assets/audio/clause_snip.wav',
  stamp_thud: 'assets/audio/stamp_thud.wav',
  sort_correct: 'assets/audio/sort_correct.wav',
  sort_wrong: 'assets/audio/sort_wrong.wav',
  shift_up: 'assets/audio/shift_up.wav',
};

export class SoundManager {
  private audio: AudioManager;
  private loaded = false;
  private loadingPromise: Promise<void> | null = null;
  private bgmStarted = false;
  private humSource: AudioBufferSourceNode | null = null;
  private humGain: GainNode | null = null;
  private humBuffer: AudioBuffer | null = null;
  private humRunning = false;

  constructor() {
    this.audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.78,
      muteStorageKey: 'fact_wire_muted',
      defaultSfxMinGapMs: 40,
    });
  }

  public unlockAndStart(): void {
    this.audio.unlock();
    if (!this.loadingPromise) {
      this.loadingPromise = this.audio.load(TRACKS).then(() => {
        this.loaded = true;
        if (!this.bgmStarted) {
          this.bgmStarted = true;
          this.audio.playBgm('bgm', { loop: true, volume: 0.9, fadeMs: 400 });
        }
        if (this.humRunning) {
          this.startHumLoop();
        }
      }).catch(() => {
        // Ignore audio load failures in headless environments
      });
    } else if (this.loaded && !this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.9, fadeMs: 400 });
    }
  }

  public setConveyorHum(active: boolean): void {
    this.humRunning = active;
    if (active) {
      this.startHumLoop();
    } else {
      this.stopHumLoop();
    }
  }

  private async startHumLoop(): Promise<void> {
    if (this.humSource || !this.audio.context || !this.audio.sfxGain) return;
    try {
      if (!this.humBuffer) {
        const resp = await fetch(TRACKS.conveyor_hum);
        if (!resp.ok) return;
        const arr = await resp.arrayBuffer();
        this.humBuffer = await this.audio.context.decodeAudioData(arr);
      }
      if (!this.humRunning || this.humSource || !this.audio.context || !this.audio.sfxGain) return;
      const src = this.audio.context.createBufferSource();
      src.buffer = this.humBuffer;
      src.loop = true;
      const g = this.audio.context.createGain();
      g.gain.value = 0.14;
      src.connect(g);
      g.connect(this.audio.sfxGain);
      src.start(0);
      this.humSource = src;
      this.humGain = g;
    } catch {
      // Ignore in headless/restricted audio contexts
    }
  }

  private stopHumLoop(): void {
    if (this.humSource) {
      try {
        this.humSource.stop();
        this.humSource.disconnect();
      } catch {
        // Already stopped
      }
      this.humSource = null;
    }
    if (this.humGain) {
      try {
        this.humGain.disconnect();
      } catch {
        // Already disconnected
      }
      this.humGain = null;
    }
  }

  public playSfx(
    key: 'lever_flip' | 'word_blip' | 'clause_snip' | 'stamp_thud' | 'sort_correct' | 'sort_wrong' | 'shift_up',
    opts?: { volume?: number; rate?: number; jitter?: number }
  ): void {
    if (!this.loaded) return;
    this.audio.playSfx(key, opts);
  }

  public toggleMute(): boolean {
    return this.audio.toggleMute();
  }

  public isMuted(): boolean {
    return this.audio.isMuted();
  }

  public dispose(): void {
    this.stopHumLoop();
    this.audio.dispose();
  }
}
