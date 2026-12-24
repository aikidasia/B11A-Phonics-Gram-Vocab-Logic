import Phaser from 'phaser';
import type { AnimMeta } from './types';

export const ANIM_NAMES = [
  'drum_major_idle',
  'drum_major_march',
  'drum_major_celebrate',
  'drum_major_stumble',
  'snare_drummer_idle',
  'snare_drummer_march',
  'bass_drummer_idle',
  'bass_drummer_march',
] as const;

export type AnimName = (typeof ANIM_NAMES)[number];

const FALLBACK_META: AnimMeta = {
  origin: [0.5, 0.96],
  textureSize: [128, 256],
  contentBox: [0, 0, 128, 136],
  cycleSeconds: 0.7,
  strideHeights: 0.9,
  durationSeconds: 0.65,
};

export function getAnimMeta(scene: Phaser.Scene, animKey: string): AnimMeta {
  const data = scene.cache.json.get(`${animKey}__anims`) as
    | {
        origin?: [number, number];
        textureSize?: [number, number];
        contentBox?: [number, number, number, number];
        cycleSeconds?: number;
        strideHeights?: number;
        durationSeconds?: number;
      }
    | undefined;
  if (!data) return FALLBACK_META;
  return {
    origin: data.origin ?? FALLBACK_META.origin,
    textureSize: data.textureSize ?? FALLBACK_META.textureSize,
    contentBox: data.contentBox ?? FALLBACK_META.contentBox,
    cycleSeconds: data.cycleSeconds ?? FALLBACK_META.cycleSeconds,
    strideHeights: data.strideHeights ?? FALLBACK_META.strideHeights,
    durationSeconds: data.durationSeconds ?? FALLBACK_META.durationSeconds,
  };
}

/**
 * Plays a frame-sequence animation on a Phaser Sprite, updating its origin from
 * animation.json and optionally synchronizing gait playback rate to speed.
 */
export function playCharAnim(
  scene: Phaser.Scene,
  sprite: Phaser.GameObjects.Sprite,
  animKey: AnimName,
  opts?: { forceRestart?: boolean; speedPxPerSec?: number; scale?: number }
): AnimMeta {
  const meta = getAnimMeta(scene, animKey);
  const scale = opts?.scale ?? sprite.scaleX ?? 1;
  sprite.setOrigin(meta.origin[0], meta.origin[1]);
  sprite.setScale(scale);

  if (scene.anims.exists(animKey)) {
    const current = sprite.anims.currentAnim?.key;
    if (opts?.forceRestart || current !== animKey) {
      sprite.play(animKey, !opts?.forceRestart);
    }
    if (opts?.speedPxPerSec && opts.speedPxPerSec > 0 && meta.cycleSeconds) {
      const contentH = Math.max(
        60,
        (meta.contentBox[3] - meta.contentBox[1]) * scale
      );
      const stride = meta.strideHeights ?? 0.9;
      const rate = (opts.speedPxPerSec * meta.cycleSeconds) / (stride * contentH);
      sprite.anims.timeScale = Phaser.Math.Clamp(rate, 0.75, 1.85);
    } else {
      sprite.anims.timeScale = 1;
    }
  }
  return meta;
}
