import { createAudio } from '@pillowfort/web-kit/audio';

const audio = createAudio({
  bgmVolume: 0.34,
  sfxVolume: 0.72,
  muteStorageKey: 'sunlit_shelf_sorter_muted',
  defaultSfxMinGapMs: 40,
});

let loaded = false;
let bgmStarted = false;

export async function preloadAudio(): Promise<void> {
  if (loaded) return;
  loaded = true;
  await audio.load({
    bgm: 'assets/audio/bgm_library.mp3',
    slide: 'assets/audio/sfx_slide.wav',
    correct: 'assets/audio/sfx_correct.wav',
    wrong: 'assets/audio/sfx_wrong.wav',
    lens: 'assets/audio/sfx_lens.wav',
    breeze: 'assets/audio/sfx_breeze.wav',
    levelup: 'assets/audio/sfx_levelup.wav',
    click: 'assets/audio/sfx_click.wav',
  });
}

export function unlockAndStartBgm(): void {
  audio.unlock();
  if (!bgmStarted) {
    bgmStarted = true;
    audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 400 });
  }
}

export function playSlide(): void {
  audio.playSfx('slide', { volume: 0.65, jitter: 0.06 });
}

export function playCorrect(streak: number): void {
  const rate = Math.min(1.28, 1 + Math.max(0, streak - 1) * 0.04);
  audio.playSfx('correct', { volume: 0.75, rate });
}

export function playWrong(): void {
  audio.playSfx('wrong', { volume: 0.72, rate: 0.98 });
}

export function playLens(): void {
  audio.playSfx('lens', { volume: 0.5, jitter: 0.04, minGapMs: 180 });
}

export function playBreeze(): void {
  audio.playSfx('breeze', { volume: 0.65, minGapMs: 500 });
}

export function playLevelUp(): void {
  audio.playSfx('levelup', { volume: 0.8 });
}

export function playClick(): void {
  audio.playSfx('click', { volume: 0.55, jitter: 0.04 });
}

export function toggleMute(): boolean {
  const muted = audio.toggleMute();
  return muted;
}

export function isMuted(): boolean {
  return audio.isMuted();
}
