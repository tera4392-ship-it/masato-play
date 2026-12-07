"""Soundtrack for the 5-min cut: voices + music (ducked under voices) + SFX.
Infinity stops use a soft muffled thump — no whooshes, no pings."""
import os
import sys
import wave

import numpy as np

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, os.path.join(HERE, "..", "anim"))
import audio as A  # noqa: E402  (v1 synth helpers: piano, reverb, beds...)
import sfx  # noqa: E402
from sfx import SR, add, bandpass, env, highpass, lowpass, noise, t_  # noqa: E402

rng = np.random.default_rng(11)
mx = A.mx


def hz(semi):           # semitones from A4
    return 440.0 * 2 ** (semi / 12)


def C(n):               # semitones from C4
    return 261.63 * 2 ** (n / 12)


# ================================================================== music
def pluck(f, dur, bright=3000, kind="saw", decay=6.0):
    t = t_(dur)
    if kind == "saw":
        x = 2 * ((f * t) % 1) - 1
    elif kind == "sq":
        x = np.sign(np.sin(2 * np.pi * f * t)) * 0.7
    else:
        x = 2 * np.abs(2 * ((f * t) % 1) - 1) - 1
    x = lowpass(x, bright)
    return x * env(len(t), 0.004, dur, decay)


def pop_music(dur, bpm=118):
    beat = 60 / bpm
    x = np.zeros(int(dur * SR) + SR)
    prog = [(0, [0, 4, 7]), (7, [7, 11, 14]), (9, [9, 12, 16]), (5, [5, 9, 12])]   # C G Am F
    mel = [12, 14, 16, 19, 16, 14, 12, 7, 9, 12, 14, 12, 9, 7, 4, 7]               # 8ths over 1 bar = 8 notes
    mel_b = [16, 16, 19, 21, 19, 16, 14, 12, 14, 14, 16, 14, 12, 9, 7, 9]
    nbars = int(dur / (4 * beat)) + 1
    for b in range(nbars):
        root, chord = prog[b % 4]
        b0 = b * 4 * beat
        for k in range(4):              # drums
            st = int((b0 + k * beat) * SR)
            add(x, sfx.kick808(0.25, 120, 50, 1.6) * 0.55, st)
            if k % 2:
                add(x, sfx.clap(0.25) * 0.35, st)
            add(x, sfx.hat(0.05) * 0.18, int((b0 + k * beat + beat / 2) * SR))
        for k in range(8):              # bouncy octave bass
            f = C(root - 24 + (12 if k % 2 else 0))
            add(x, pluck(f, beat / 2 * 0.9, 900, "saw", 5) * 0.32, int((b0 + k * beat / 2) * SR))
        for k in range(4):              # offbeat chord stabs
            for n in chord:
                add(x, pluck(C(n), 0.18, 2600, "sq", 14) * 0.07, int((b0 + k * beat + beat / 2) * SR))
        line = mel if (b // 4) % 2 == 0 else mel_b
        half = 0 if b % 2 == 0 else 8
        for k in range(8):              # lead
            n = line[half + k]
            if (b % 4 == 3 and k >= 6):
                continue
            add(x, pluck(C(n + 12), beat / 2 * 0.8, 4500, "sq", 7) * 0.09, int((b0 + k * beat / 2) * SR))
    x = x[: int(dur * SR)]
    return A.reverb(x, 0.8, 0.12) * 1.1


def hype_music(dur, bpm=150):
    beat = 60 / bpm
    x = np.zeros(int(dur * SR) + SR)
    prog = [-12, -12, -16, -14]        # A A F G (from A4 semis)
    nb = int(dur / (4 * beat)) + 1
    for b in range(nb):
        root = prog[b % 4]
        b0 = b * 4 * beat
        for k in range(8):
            st = int((b0 + k * beat / 2) * SR)
            add(x, pluck(hz(root - 24), beat / 2 * 0.9, 700, "saw", 4) * 0.4, st)
            add(x, sfx.hat(0.04) * 0.12, st)
        for k in range(4):
            st = int((b0 + k * beat) * SR)
            add(x, sfx.kick808(0.3, 140, 45, 2.0) * 0.6, st)
            if k % 2:
                add(x, sfx.snare(0.25) * 0.45, st)
        for n in (0, 7, 12):           # power chord pad per bar
            add(x, pluck(hz(root + n - 12), 4 * beat, 1800, "saw", 0.8) * 0.06, int(b0 * SR))
        if b % 2 == 1:                 # heroic lead
            for k, n in enumerate((0, 3, 7, 10, 12, 10, 7, 3)):
                add(x, pluck(hz(root + n), beat / 2 * 0.9, 3500, "sq", 6) * 0.08, int((b0 + k * beat / 2) * SR))
    return x[: int(dur * SR)]


def tension_music(dur):
    t = t_(dur)
    x = sfx.drone(dur, 41.2, 0.8) * 0.25
    x += A.pad([hz(-36), hz(-33), hz(-29)], dur, 500) * 2.0
    k = 0.0
    while k < dur:
        add(x, sfx.heartbeat() * 0.5, int(k * SR))
        k += 1.1
    return x * np.minimum(1, t / 0.6)


def battle_music(dur):
    return hype_music(dur, 160) * 0.8 + tension_music(dur) * 0.4


def night_music(dur):
    x = sfx.crickets(dur) * 0.4
    for i, (st, n) in enumerate(((0.5, 0), (2.5, -5), (4.5, -2), (6.5, -9), (9.0, 0), (11, 3), (13, -2))):
        if st < dur:
            add(x, A.piano(hz(n), 3.0, 0.6), int(st * SR))
    return A.reverb(x, 2.6, 0.4)


def omen_music(dur):
    """Dark drone + a slow, dissonant music-box figure with long reverb."""
    t = t_(dur)
    x = sfx.drone(dur, 36.7, 0.7) * 0.22 + A.pad([hz(-33), hz(-32), hz(-28)], dur, 400) * 2.2
    box = np.zeros(len(t))
    for i, (st, n) in enumerate(((0.4, 12), (1.6, 11), (2.8, 7), (4.0, 6), (5.4, 12), (6.6, 11), (7.8, 3))):
        if st < dur - 0.5:
            add(box, A.piano(hz(n + 12), 2.5, 0.45), int(st * SR))
    x += A.reverb(box, 3.5, 0.6)
    return x * np.minimum(1, t / 1.0)


def rewind(d):
    t = t_(0.9)
    f = 2000 * np.exp(-t * 2.5) + 200
    x = bandpass(noise(0.9), 600, 6000) * 0.25 + np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.15
    return mx(x * env(len(t), 0.05, 0.8, 1.5), scratch() * 0.6)


def music(name, dur):
    if name == "pop":
        return pop_music(dur)
    if name == "hype":
        return hype_music(dur)
    if name == "hero":
        return A.hero_theme(dur) * 1.2
    if name == "omen":
        return omen_music(dur)
    if name == "tension":
        return tension_music(dur)
    if name == "battle":
        return battle_music(dur)
    if name == "sad":
        return A.piano_soft(dur) * 1.3
    if name == "night":
        return night_music(dur) + A.piano_soft(dur) * 0.5
    if name == "finale":
        return A.theme(dur, True) * 1.3
    if name == "end":
        return A.theme(dur, True) * 1.2
    return np.zeros(int(dur * SR))


# ==================================================================== sfx
def soft_stop():
    """Infinity stopping something: a dull, soft 'dmp' with a faint glassy tail."""
    t = t_(0.35)
    body = np.sin(2 * np.pi * np.cumsum(170 - 90 * t / 0.35) / SR) * env(len(t), 0.002, 0.08, 4)
    tail = np.sin(2 * np.pi * 1320 * t) * env(len(t), 0.01, 0.12, 6) * 0.05
    return lowpass(body * 0.5 + tail, 2500)


def big_stop():
    return mx(sfx.sub_boom(1.4, 80, 28) * 0.9, soft_stop() * 1.2,
              lowpass(noise(0.6), 1200) * env(int(0.6 * SR), 0.002, 0.2, 4) * 0.5)


def blip():
    """Teleport: short 'bloop' (no whoosh)."""
    t = t_(0.12)
    return np.sin(2 * np.pi * np.cumsum(1100 * np.exp(-t * 18) + 220) / SR) * env(len(t), 0.002, 0.06, 4) * 0.4


def boing():
    t = t_(0.5)
    f = 180 + 120 * np.sin(2 * np.pi * 9 * t) * np.exp(-t * 5) + 200 * t
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(len(t), 0.005, 0.3, 3) * 0.4


def popfx():
    t = t_(0.08)
    return np.sin(2 * np.pi * np.cumsum(500 + 1500 * t / 0.08) / SR) * env(len(t), 0.001, 0.04, 4) * 0.5


def scratch():
    t = t_(0.5)
    f = 300 + 900 * np.abs(np.sin(2 * np.pi * 3.2 * t))
    x = bandpass(noise(0.5), 400, 3000) * 0.5 + np.sign(np.sin(2 * np.pi * np.cumsum(f) / SR)) * 0.2
    return x * env(len(t), 0.002, 0.35, 2) * 0.7


def sparkle():
    out = np.zeros(int(1.0 * SR))
    for i, n in enumerate((24, 28, 31, 36)):
        add(out, sfx.ding(C(n), 0.4) * 0.35, int(i * 0.06 * SR))
    return out


def alarm(dur):
    out = np.zeros(int(min(dur, 3.0) * SR))
    k = 0.0
    while k < len(out) / SR:
        add(out, np.sign(np.sin(2 * np.pi * 2200 * t_(0.05))) * 0.15, int(k * SR))
        k += 0.08
    return out


def buzzer():
    t = t_(0.5)
    return lowpass(np.sign(np.sin(2 * np.pi * 120 * t)) * 0.3, 2000) * env(len(t), 0.005, 0.4, 1)


def huh():
    t = t_(0.25)
    return np.sin(2 * np.pi * np.cumsum(500 + 700 * t / 0.25) / SR) * env(len(t), 0.01, 0.15, 3) * 0.2


def plop():
    return sfx.kick808(0.15, 260, 120, 1.0) * 0.4


def knock():
    return mx(highpass(noise(0.04), 1500) * 0.4, A.clink() * 0.8)


def flashpop():
    return mx(highpass(noise(0.05), 3000) * 0.4, popfx() * 0.3)


def crash():
    return mx(bandpass(noise(1.2), 300, 5000) * env(int(1.2 * SR), 0.001, 0.4, 3) * 0.7, A.debris() * 0.8)


def swing():
    return lowpass(noise(0.6), 600) * env(int(0.6 * SR), 0.25, 0.25, 3) * 0.6


def punchfx():
    return mx(sfx.kick808(0.5, 150, 40, 3.0) * 0.9, sfx.sub_boom(0.8, 70, 30) * 0.5,
              bandpass(noise(0.1), 800, 4000) * env(int(0.1 * SR), 0.001, 0.04, 4) * 0.5)


def tap():
    return lowpass(sfx.kick808(0.12, 160, 110, 1.0), 900) * 0.5


def pat():
    return bandpass(noise(0.15), 300, 1500) * env(int(0.15 * SR), 0.03, 0.08, 3) * 0.25


def bed(fn, cap=None):
    return lambda dur: fn(min(dur, cap) if cap else dur)


SFX = {
    "fall": lambda d: lowpass(noise(0.6), 400) * np.linspace(0, 1, int(0.6 * SR)) * 0.6,
    "stop_big": lambda d: big_stop(), "stop_soft": lambda d: soft_stop(), "debris": lambda d: A.debris(),
    "scratch": lambda d: scratch(), "pop": lambda d: popfx(), "drop": lambda d: mx(sfx.sub_boom(1.0, 90, 40) * 0.7, sparkle()),
    "sparkle": lambda d: sparkle(), "alarm": alarm, "boing": lambda d: boing(), "knock": lambda d: knock(),
    "huh": lambda d: huh(), "strain": lambda d: A.strain(), "buzzer": lambda d: buzzer(),
    "ding": lambda d: sfx.ding(C(24), 0.6) * 0.8, "blip": lambda d: blip(), "bell": lambda d: A.bell() * 0.7,
    "yawn_ding": lambda d: huh(), "plop": lambda d: plop(), "rain": bed(A.rain_bed),
    "laugh": lambda d: A.laugh(), "clock_tick": bed(A.ticks), "horn": lambda d: A.horn(), "crash": lambda d: crash(),
    "rumble": lambda d: lowpass(noise(min(d, 6)), 120) * 0.9, "roar": lambda d: A.roar(), "siren": bed(A.siren),
    "crowd": bed(A.crowd_panic), "swing": lambda d: swing(), "beam": lambda d: A.beam() * 0.8, "punch": lambda d: punchfx(),
    "charge": lambda d: sfx.riser(3.0) * 0.8, "blast": lambda d: mx(sfx.slash(1.0), lowpass(noise(2.0), 2000) * env(int(2 * SR), 0.005, 1.0, 2)),
    "boom": lambda d: sfx.sub_boom(2.5, 80, 26), "cheer": bed(A.cheer), "flashpop": lambda d: flashpop(),
    "news_sting": lambda d: A.news_sting(), "tv_hum": bed(A.tv_bed), "tv_blast": lambda d: lowpass(mx(sfx.slash(1.0), noise(1.5) * env(int(1.5 * SR), 0.005, 0.8, 2)), 1500) * 0.6,
    "heartbeat": lambda d: sfx.heartbeat(), "notif_storm": bed(A.notif_storm),
    "drop_stones": lambda d: A.debris() * 0.5, "street_night": bed(lambda d: lowpass(noise(d), 500) * 0.1 + A.murmur(d, 0.05)),
    "room_night": bed(lambda d: A.crickets(d) * 0.5), "sob": lambda d: A.sob(), "grab": lambda d: A.SHOTS["stone_grab"](),
    "kneel": lambda d: A.thump(), "run_away": lambda d: A.footsteps(2.5), "stomps": bed(lambda d: sum_stomps(d)),
    "shatter": lambda d: sfx.glass(1.6) * 0.7, "waves": bed(A.waves), "drip": lambda d: A.drip() * 0.6,
    "tap": lambda d: tap(), "pat": lambda d: pat(), "clap": lambda d: A.clap() * 1.3, "monitor": bed(A.monitor_beeps),
    "ring_soft": lambda d: A.piano(hz(12), 3, 0.5),
    "splash": lambda d: mx(bandpass(noise(0.6), 500, 6000) * env(int(0.6 * SR), 0.005, 0.25, 3) * 0.6, plop()),
    "bonk": lambda d: mx(sfx.kick808(0.2, 300, 150, 1.0) * 0.5, A.clink() * 0.5),
    "wind": bed(lambda d: lowpass(noise(d), 700) * 0.12),
    "sob_soft": lambda d: A.sob(True), "grab_big": lambda d: punchfx() * 0.8, "whistle": lambda d: A.whistle() * 0.7,
    "rewind": rewind, "sub_hit": lambda d: mx(sfx.sub_boom(1.6, 60, 25), lowpass(noise(0.3), 800) * env(int(0.3 * SR), 0.001, 0.1, 4) * 0.5),
    "class_quiet": bed(lambda d: A.silence_room(d) + A.ticks(d) * 0.5),
    "scrub": bed(lambda d: bandpass(noise(min(d, 3)), 1500, 5000) * (0.5 + 0.5 * np.sin(2 * np.pi * 5 * t_(min(d, 3)))) * 0.12),
}
GAIN = {"rain": 0.45, "siren": 0.45, "crowd": 0.5, "cheer": 0.5, "notif_storm": 0.6, "monitor": 0.6, "waves": 0.7,
        "boom": 1.2, "blast": 1.0, "roar": 0.8, "tv_hum": 0.5, "clock_tick": 0.6}


def sum_stomps(d):
    x = np.zeros(int(d * SR))
    k = 0.3
    while k < d:
        add(x, sfx.sub_boom(0.9, 70, 30) * 0.7, int(k * SR))
        k += 1.4
    return x


# ================================================================= build
def resolve(spec, T, E, d):
    if isinstance(spec, (int, float)):
        return float(spec)
    base, off = spec, 0.0
    for sgn in ("+", "-"):
        if sgn in spec[1:]:
            i = spec.index(sgn, 1)
            base, off = spec[:i], float(spec[i:])
            break
    kind, idx = base[0], int(base[1:]) if len(base) > 1 else 0
    return {"T": T[idx], "E": E[idx]}[kind] + off if kind in "TE" else d + off


def build(shots, total, path):
    n = int(total * SR) + SR
    vo = np.zeros(n)
    mu = np.zeros(n)
    fxb = np.zeros(n)
    # voices
    for sh in shots:
        for ln, clip, st in zip(sh["lines"], sh["clips"], sh["T"]):
            if clip is not None:
                add(vo, clip, int((sh["start"] + st) * SR))
    # music segments
    cur, cur_t = None, 0.0
    segs = []
    for sh in shots:
        if sh["music"] is not None:
            if cur not in (None, "stop"):
                segs.append((cur, cur_t, sh["start"]))
            cur, cur_t = sh["music"], sh["start"]
    if cur not in (None, "stop"):
        segs.append((cur, cur_t, total))
    for name, a, b in segs:
        m = music(name, b - a + 0.6)
        k = int(0.25 * SR)
        m[-k:] *= np.linspace(1, 0, k)
        if name not in ("pop", "hype", "hero"):
            m[:k] *= np.linspace(0, 1, k)
        add(mu, m, int(a * SR))
    # sfx
    for sh in shots:
        for spec, name, val in sh["sfx"]:
            st = resolve(spec, sh["T"], sh["E"], sh["dur"])
            rem = max(0.3, sh["dur"] - st)
            sig = SFX[name](rem)
            if len(sig) > rem * SR + 0.6 * SR and name in ("rain", "siren", "crowd", "cheer", "notif_storm", "monitor",
                                                         "waves", "tv_hum", "clock_tick", "street_night", "room_night", "stomps"):
                sig = sig[: int(rem * SR)]
            if len(sig) > SR:
                k = int(0.15 * SR)
                sig = sig.copy()
                sig[-k:] *= np.linspace(1, 0, k)
            add(fxb, sig, int((sh["start"] + st) * SR), GAIN.get(name, 1.0) * val)
    # duck music under voice
    e = np.abs(vo)
    w = int(0.15 * SR)
    e = np.convolve(e, np.ones(w) / w, mode="same")
    duck = 1 - 0.55 * np.clip(e / 0.08, 0, 1)
    kernel = np.ones(int(0.1 * SR)) / int(0.1 * SR)
    duck = np.convolve(duck, kernel, mode="same")
    mix = vo * 1.0 + mu * 0.42 * duck + fxb * 0.55
    mix = mix[: int(total * SR)]
    peak = np.percentile(np.abs(mix), 99.97)
    mix = np.tanh(mix / max(1e-6, peak) * 1.1) * 0.92
    pcm = (np.stack([mix, mix], axis=1) * 32767).astype(np.int16)
    with wave.open(path, "wb") as wv:
        wv.setnchannels(2)
        wv.setsampwidth(2)
        wv.setframerate(SR)
        wv.writeframes(pcm.tobytes())
