"""Generate cozy layered .wav sound effects for Paws & Prepositions."""
import os
import numpy as np
from scipy.io import wavfile

SR = 44100
OUT = "assets/audio"
os.makedirs(OUT, exist_ok=True)


def save_wav(name: str, data: np.ndarray) -> None:
    peak = np.max(np.abs(data))
    if peak > 0:
        data = data / peak * 0.85
    pcm = np.int16(np.clip(data, -1.0, 1.0) * 32767)
    wavfile.write(os.path.join(OUT, name), SR, pcm)


def env_ad(n: int, a: float, d: float) -> np.ndarray:
    t = np.linspace(0, n / SR, n, endpoint=False)
    att = np.clip(t / max(a, 1e-4), 0.0, 1.0)
    dec = np.exp(-np.maximum(t - a, 0.0) / max(d, 1e-4))
    return att * dec


def make_click():
    dur = 0.09
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    # Soft wooden marimba tap
    freq = 680.0 * np.exp(-t * 14.0) + 320.0
    phase = 2 * np.pi * np.cumsum(freq) / SR
    tone = np.sin(phase) * 0.7 + np.sin(phase * 2.02) * 0.2
    sig = tone * env_ad(n, 0.003, 0.022)
    save_wav("click.wav", sig)


def make_snap():
    dur = 0.22
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    # Warm wooden pop + gentle marimba fifth
    f1 = 280.0 + 260.0 * np.exp(-t * 28.0)
    p1 = 2 * np.pi * np.cumsum(f1) / SR
    pop = np.sin(p1) * env_ad(n, 0.004, 0.035) * 0.75
    chime = (np.sin(2 * np.pi * 523.25 * t) * 0.45 +
             np.sin(2 * np.pi * 783.99 * t) * 0.25) * env_ad(n, 0.012, 0.075)
    save_wav("snap.wav", pop + chime * 0.6)


def make_cat_meow():
    dur = 0.42
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    # Cute rising-falling soft meow formant
    pitch = 560.0 + 220.0 * np.sin(np.pi * (t / dur) ** 0.8) - 110.0 * (t / dur)
    phase = 2 * np.pi * np.cumsum(pitch) / SR
    sig = (np.sin(phase) * 0.55 +
           np.sin(phase * 2.0) * 0.30 +
           np.sin(phase * 3.0) * 0.12)
    # Gentle amplitude contour
    env = np.sin(np.pi * t / dur) ** 1.3
    save_wav("cat_meow.wav", sig * env * 0.75)


def make_cat_purr():
    dur = 0.65
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    # Soft warm purr rumble + happy chime
    mod = 0.5 + 0.5 * np.sin(2 * np.pi * 24.0 * t)
    rumble = (np.sin(2 * np.pi * 95.0 * t) * 0.6 +
              np.sin(2 * np.pi * 142.0 * t) * 0.3) * mod
    env = np.sin(np.pi * t / dur) ** 0.7
    chime = np.sin(2 * np.pi * 659.25 * t) * env_ad(n, 0.01, 0.18) * 0.3
    save_wav("cat_purr.wav", rumble * env * 0.65 + chime)


def make_success():
    dur = 1.15
    n = int(SR * dur)
    sig = np.zeros(n)
    # Warm cozy music-box major 9th arpeggio: C5, E5, G5, B5, D6
    notes = [523.25, 659.25, 783.99, 987.77, 1174.66]
    starts = [0.0, 0.11, 0.22, 0.33, 0.45]
    for freq, st in zip(notes, starts):
        i0 = int(st * SR)
        m = n - i0
        t = np.linspace(0, m / SR, m, endpoint=False)
        tone = (np.sin(2 * np.pi * freq * t) * 0.65 +
                np.sin(2 * np.pi * freq * 2.0 * t) * 0.22 +
                np.sin(2 * np.pi * freq * 3.0 * t) * 0.08)
        sig[i0:] += tone * env_ad(m, 0.008, 0.28) * 0.45
    save_wav("success.wav", sig)


def make_hint():
    dur = 0.36
    n = int(SR * dur)
    sig = np.zeros(n)
    # Gentle questioning two-note woodblock (E4 -> G4)
    for freq, st in [(392.0, 0.0), (493.88, 0.13)]:
        i0 = int(st * SR)
        m = n - i0
        t = np.linspace(0, m / SR, m, endpoint=False)
        tone = np.sin(2 * np.pi * freq * t) * 0.7 + np.sin(2 * np.pi * freq * 2.0 * t) * 0.2
        sig[i0:] += tone * env_ad(m, 0.006, 0.09) * 0.55
    save_wav("hint.wav", sig)


def make_time_shift():
    dur = 0.55
    n = int(SR * dur)
    t = np.linspace(0, dur, n, endpoint=False)
    # Shimmering celesta glissando
    sig = np.zeros(n)
    for k, freq in enumerate([440.0, 554.37, 659.25, 880.0]):
        i0 = int(k * 0.06 * SR)
        m = n - i0
        tt = np.linspace(0, m / SR, m, endpoint=False)
        sig[i0:] += (np.sin(2 * np.pi * freq * tt) * 0.5 +
                     np.sin(2 * np.pi * freq * 2 * tt) * 0.2) * env_ad(m, 0.015, 0.16) * 0.35
    save_wav("time_shift.wav", sig)


if __name__ == "__main__":
    make_click()
    make_snap()
    make_cat_meow()
    make_cat_purr()
    make_success()
    make_hint()
    make_time_shift()
    print("Generated 7 cozy SFX files in assets/audio/")
