import { createAudio } from '@pillowfort/web-kit/audio';

const audio = createAudio({
  bgmVolume: 0.36,
  sfxVolume: 0.72,
  muteStorageKey: 'clause_coupling_express_muted',
  defaultSfxMinGapMs: 45,
});

let loaded = false;
let bgmStarted = false;

export async function initAudio(): Promise<void> {
  if (loaded) return;
  loaded = true;
  await audio.load({
    bgm: 'assets/audio/railway_bgm.mp3',
    switch: 'assets/audio/sfx_switch.wav',
    comma: 'assets/audio/sfx_comma.wav',
    couple: 'assets/audio/sfx_couple.wav',
    whistle: 'assets/audio/sfx_whistle.wav',
    derail: 'assets/audio/sfx_derail.wav',
    tick: 'assets/audio/sfx_tick.wav',
    badge: 'assets/audio/sfx_badge.wav',
  });
}

export function unlockAndStartBgm(): void {
  audio.unlock();
  if (!bgmStarted) {
    bgmStarted = true;
    audio.playBgm('bgm', { loop: true, volume: 0.36, fadeMs: 400 });
  }
}

export function playSfx(
  key: 'switch' | 'comma' | 'couple' | 'whistle' | 'derail' | 'tick' | 'badge',
  opts?: { volume?: number; rate?: number; jitter?: number }
): void {
  audio.unlock();
  audio.playSfx(key, opts);
}

export function toggleMute(): boolean {
  audio.unlock();
  audio.toggleMute();
  return audio.isMuted();
}

export function setMuted(muted: boolean): void {
  audio.setMuted(muted);
}

export function isMuted(): boolean {
  return audio.isMuted();
}
