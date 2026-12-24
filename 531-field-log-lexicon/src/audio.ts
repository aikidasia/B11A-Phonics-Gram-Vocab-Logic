import { createAudio } from '@pillowfort/web-kit/audio';

const audio = createAudio({
  bgmVolume: 0.32,
  sfxVolume: 0.78,
  muteStorageKey: 'field_log_lexicon_muted',
  defaultSfxMinGapMs: 55,
});

let loaded = false;
let bgmStarted = false;

export async function initAudio(): Promise<void> {
  if (loaded) return;
  loaded = true;
  await audio.load({
    bgm: 'assets/audio/expedition_bgm.mp3',
    page_turn: 'assets/audio/page_turn.wav',
    tab_click: 'assets/audio/tab_click.wav',
    stamp_thud: 'assets/audio/stamp_thud.wav',
    scribble_wrong: 'assets/audio/scribble_wrong.wav',
    fanfare: 'assets/audio/expedition_fanfare.wav',
  });
}

export function unlockAndStartBgm(): void {
  audio.unlock();
  if (!bgmStarted) {
    bgmStarted = true;
    audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 900 });
  }
}

export function playPageTurn(): void {
  audio.unlock();
  audio.playSfx('page_turn', { volume: 0.75, jitter: 0.06 });
}

export function playTabClick(): void {
  audio.unlock();
  audio.playSfx('tab_click', { volume: 0.65, jitter: 0.05 });
}

export function playStampThud(): void {
  audio.unlock();
  audio.playSfx('stamp_thud', { volume: 0.9, jitter: 0.03 });
}

export function playScribbleWrong(): void {
  audio.unlock();
  audio.playSfx('scribble_wrong', { volume: 0.8, jitter: 0.04 });
}

export function playFanfare(): void {
  audio.unlock();
  audio.playSfx('fanfare', { volume: 0.85 });
}

export function toggleMute(): boolean {
  audio.unlock();
  return audio.toggleMute();
}

export function isMuted(): boolean {
  return audio.isMuted();
}
