import { createAudio } from '@pillowfort/web-kit/audio';

const audio = createAudio({
  bgmVolume: 0.36,
  sfxVolume: 0.72,
  muteStorageKey: 'rdr_muted_v1',
  defaultSfxMinGapMs: 40,
});

let loaded = false;
let bgmStarted = false;

export async function initAudioAssets(): Promise<void> {
  if (loaded) return;
  loaded = true;
  await audio.load({
    bgm: 'assets/audio/bgm_newsroom.mp3',
    page_flip: 'assets/audio/page_flip.wav',
    stamp: 'assets/audio/stamp.wav',
    chime: 'assets/audio/chime.wav',
    ink_splash: 'assets/audio/ink_splash.wav',
    tick: 'assets/audio/tick.wav',
    zoom: 'assets/audio/zoom.wav',
    shift_complete: 'assets/audio/shift_complete.wav',
  });
}

export function unlockAndStartBgm(): void {
  audio.unlock();
  void initAudioAssets().then(() => {
    if (!bgmStarted) {
      bgmStarted = true;
      audio.playBgm('bgm', { loop: true, volume: 0.36, fadeMs: 500 });
    }
  });
}

export function playSfx(
  key: 'page_flip' | 'stamp' | 'chime' | 'ink_splash' | 'tick' | 'zoom' | 'shift_complete',
  opts?: { volume?: number; rate?: number; jitter?: number }
): void {
  audio.playSfx(key, opts);
}

export function toggleMute(): boolean {
  audio.toggleMute();
  return audio.isMuted();
}

export function isAudioMuted(): boolean {
  return audio.isMuted();
}
