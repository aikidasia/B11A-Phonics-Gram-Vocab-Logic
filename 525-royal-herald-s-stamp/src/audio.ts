import { createAudio } from '@pillowfort/web-kit/audio';

const audio = createAudio({
  bgmVolume: 0.34,
  sfxVolume: 0.78,
  muteStorageKey: 'royal_herald_stamp_muted',
  defaultSfxMinGapMs: 40,
});

let loaded = false;
let loadingPromise: Promise<void> | null = null;
let bgmStarted = false;

const TRACKS: Record<string, string> = {
  bgm: 'assets/audio/royal_scriptorium_bgm.mp3',
  stamp_correct: 'assets/audio/stamp_correct.wav',
  jester_bell: 'assets/audio/jester_bell.wav',
  missed_chime: 'assets/audio/missed_chime.wav',
  streak_halo: 'assets/audio/streak_halo.wav',
  round_fanfare: 'assets/audio/round_fanfare.wav',
  page_click: 'assets/audio/page_click.wav',
};

export function unlockAndStartAudio(): void {
  audio.unlock();
  if (!loadingPromise) {
    loadingPromise = audio
      .load(TRACKS)
      .then(() => {
        loaded = true;
        if (!bgmStarted) {
          bgmStarted = true;
          audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
        }
      })
      .catch(() => {
        // Ignore audio decode failures in restricted environments
      });
  } else if (loaded && !bgmStarted) {
    bgmStarted = true;
    audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 400 });
  }
}

export function playSfx(
  key: 'stamp_correct' | 'jester_bell' | 'missed_chime' | 'streak_halo' | 'round_fanfare' | 'page_click',
  opts?: { volume?: number; rate?: number; jitter?: number }
): void {
  if (!loaded) return;
  audio.playSfx(key, opts);
}

export function toggleMute(): boolean {
  audio.toggleMute();
  return audio.isMuted();
}

export function isMuted(): boolean {
  return audio.isMuted();
}
