"""Soundtrack for UNTOUCHABLE, fully synthesized (no third-party audio).

Builds a stereo WAV from the sfx cues each scene declares:
(local_time, name, dur_or_gain). Names ending in _bed (and a few music cues)
are beds whose third value is a duration; everything else is a one-shot whose
third value is a gain.
"""
import os
import sys

import numpy as np

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "..",
                                "black-clover-3d-shorts", "blender"))
import sfx  # noqa: E402
from sfx import SR, add, bandpass, env, highpass, lowpass, noise, t_  # noqa: E402

rng = np.random.default_rng(7)

# ------------------------------------------------------------------ music
A4 = 440.0


def hz(semi):
    return A4 * 2 ** (semi / 12)


def piano(f, dur=2.5, vel=1.0):
    t = t_(dur)
    x = np.zeros(len(t))
    for k, a in ((1, 1.0), (2, 0.45), (3, 0.22), (4, 0.12), (5, 0.06)):
        fk = f * k * (1 + 0.0004 * k * k)
        x += a * np.sin(2 * np.pi * fk * t) * np.exp(-t * (1.2 + 0.9 * k))
    hammer = highpass(noise(0.02), 1500) * 0.05
    x[: len(hammer)] += hammer
    return x * env(len(t), 0.003, dur, 1.2) * vel * 0.35


def reverb(x, decay=2.2, mix=0.35):
    n = int(decay * SR)
    ir = rng.standard_normal(n) * np.exp(-np.arange(n) / SR * 6.9 / decay)
    ir = lowpass(ir, 5000)
    wet = np.fft.irfft(np.fft.rfft(x, len(x) + n) * np.fft.rfft(ir, len(x) + n), len(x) + n)[: len(x)]
    wet /= max(1e-6, np.abs(wet).max()) / max(1e-6, np.abs(x).max())
    return x * (1 - mix) + wet * mix


def pad(freqs, dur, bright=900):
    t = t_(dur)
    x = np.zeros(len(t))
    for f in freqs:
        for det in (-0.25, 0.25):
            x += 2 * (((f + det) * t) % 1) - 1
    x = lowpass(x, bright)
    e = np.minimum(1, t / 1.2) * np.minimum(1, (dur - t) / 1.2)
    return x * e * 0.05


MOTIF = [0, 7, 5, 3]          # A4 E5 D5 C5 — the film's theme
CHORDS = {"Am": [-12, -9, -5], "F": [-16, -12, -9], "C": [-9, -5, -2], "G": [-14, -10, -7], "E": [-17, -13, -10]}


def theme(dur, full=False):
    x = np.zeros(int(dur * SR) + SR * 3)
    beat = 0.75
    for i, n in enumerate(MOTIF):
        add(x, piano(hz(n), 3.0, 1.0), int(i * beat * SR))
    if full:
        prog = ["Am", "F", "C", "G", "Am", "F", "C", "E"]
        for b, ch in enumerate(prog):
            st = 3.2 + b * 1.8
            if st > dur - 1:
                break
            for k, n in enumerate(CHORDS[ch]):
                add(x, piano(hz(n), 2.4, 0.55), int((st + k * 0.12) * SR))
            if b % 2 == 0:
                add(x, piano(hz(MOTIF[b // 2 % 4] + (12 if b >= 4 else 0)), 2.5, 0.8), int((st + 0.4) * SR))
        add(x, pad([hz(-24), hz(-17), hz(-12)], dur - 2.0, 700), int(2.0 * SR))
    return reverb(x[: int(dur * SR)], 2.8, 0.4)


def piano_soft(dur):
    x = np.zeros(int(dur * SR) + SR * 3)
    prog = ["Am", "F", "C", "G"]
    st, b = 0.3, 0
    while st < dur - 0.5:
        ch = CHORDS[prog[b % 4]]
        for k, n in enumerate(ch + [ch[0] + 12]):
            add(x, piano(hz(n), 2.6, 0.5), int((st + k * 0.45) * SR))
        st += 2.4
        b += 1
    return reverb(x[: int(dur * SR)], 3.0, 0.45)


def hero_theme(dur):
    t = t_(dur)
    x = np.zeros(len(t))
    prog = [[0, 4, 7], [7, 11, 14], [9, 12, 16], [5, 9, 12]]   # I V vi IV in C
    bar = 2.0
    for b in range(int(dur / bar) + 1):
        a0 = int(b * bar * SR)
        seg_n = min(int(bar * SR), len(x) - a0)
        if seg_n <= 0:
            break
        tt = np.arange(seg_n) / SR
        for n in prog[b % 4]:
            f = 261.6 * 2 ** (n / 12)
            x[a0:a0 + seg_n] += (2 * ((f * tt) % 1) - 1) * 0.05 * np.exp(-tt * 0.6)
    x = lowpass(x, 2500)
    beat = 0.5
    k = 0
    while k * beat < dur:
        add(x, sfx.kick808(0.3, 110, 50, 1.5) * 0.6, int(k * beat * SR))
        if k % 2:
            add(x, sfx.snare() * 0.4, int(k * beat * SR))
        k += 1
    return reverb(x, 1.6, 0.25)


def battle(dur, tense=1.0):
    t = t_(dur)
    x = np.zeros(len(t))
    step = 60 / 150 / 2
    notes = [-24, -24, -21, -24, -19, -24, -20, -21]
    i = 0
    while i * step < dur:
        f = hz(notes[i % 8])
        seg_t = t_(step * 0.9)
        s = (2 * ((f * seg_t) % 1) - 1) * env(len(seg_t), 0.002, step * 0.6, 2) * 0.12
        add(x, lowpass(s, 900), int(i * step * SR))
        if i % 4 == 0:
            add(x, sfx.kick808(0.4, 90, 40, 2.0) * 0.7 * tense, int(i * step * SR))
        if i % 8 == 4:
            add(x, sfx.snare(0.3) * 0.5 * tense, int(i * step * SR))
        i += 1
    return x


# ------------------------------------------------------------- ambiences
def am_noise(dur, lo, hi, rate, depth=0.6):
    t = t_(dur)
    m = 1 - depth + depth * (0.5 + 0.5 * np.sin(2 * np.pi * rate * t + np.sin(t * 1.7) * 2))
    return bandpass(noise(dur), lo, hi) * m


def rain_bed(dur):
    x = lowpass(noise(dur), 2500) * 0.35 + highpass(noise(dur), 4000) * 0.12
    for _ in range(int(dur * 6)):
        add(x, drip() * rng.uniform(0.05, 0.2), int(rng.uniform(0, dur) * SR))
    return x


def drip():
    t = t_(0.08)
    return np.sin(2 * np.pi * np.cumsum(900 + 2500 * t / 0.08) / SR) * env(len(t), 0.001, 0.04, 5)


def murmur(dur, level=0.25):
    return am_noise(dur, 300, 2000, 3.2, 0.7) * level


def crickets(dur):
    return sfx.crickets(dur) * 0.8 + lowpass(noise(dur), 300) * 0.06


def waves(dur):
    t = t_(dur)
    return lowpass(noise(dur), 900) * (0.25 + 0.2 * np.sin(2 * np.pi * 0.12 * t) ** 2)


def monitor_beeps(dur):
    x = lowpass(noise(dur), 200) * 0.04
    k = 0
    while k < dur:
        add(x, sfx.ding(1000, 0.15) * 0.25, int(k * SR))
        k += 1.0
    return x


def birds(dur):
    x = np.zeros(int(dur * SR))
    for _ in range(int(dur * 1.2)):
        st = rng.uniform(0, dur - 0.3)
        tt = t_(0.12)
        f = rng.uniform(3000, 4500)
        add(x, np.sin(2 * np.pi * np.cumsum(f + 1500 * np.sin(tt * 60)) / SR) * env(len(tt), 0.005, 0.06, 3) * 0.08, int(st * SR))
    return x + lowpass(noise(dur), 400) * 0.05


def tv_bed(dur):
    return am_noise(dur, 400, 3000, 4.5, 0.8) * 0.22 + highpass(noise(dur), 9000) * 0.02


def ticks(dur):
    x = lowpass(noise(dur), 300) * 0.04
    for k in range(int(dur)):
        add(x, highpass(noise(0.01), 3000) * 0.3, int(k * SR))
    return x


def notif_storm(dur):
    x = np.zeros(int(dur * SR))
    tt = 0.0
    gap = 0.9
    i = 0
    while tt < dur:
        f = 1400 if tt < 3 else rng.uniform(500, 900)
        add(x, sfx.ding(f, 0.25) * 0.5, int(tt * SR))
        tt += gap
        gap = max(0.08, gap * 0.9) if tt > 3 else gap
        i += 1
    x += sfx.drone(dur, 41, 0.6) * 0.15 * np.linspace(0, 1, len(x))
    return x


def silence_room(dur):
    return lowpass(noise(dur), 150) * 0.05 + sfx.drone(dur, 55, 0.4) * 0.05


# ------------------------------------------------------------- one-shots
def mx(*xs):
    out = np.zeros(max(len(x) for x in xs))
    for x in xs:
        out[: len(x)] += x
    return out


def ripple():
    t = t_(0.9)
    x = sum(np.sin(2 * np.pi * f * t * (1 + 0.002 * np.sin(t * 40))) * a for f, a in ((2350, 0.4), (3520, 0.25), (4700, 0.12)))
    return reverb(x * env(len(t), 0.002, 0.5, 3) * 0.6, 1.0, 0.3)


def stop_hit():
    return mx(sfx.kick808(0.15, 200, 90, 1.0) * 0.3, ripple() * 0.8)


def stop_hit_big():
    return mx(sfx.sub_boom(1.0, 80, 30) * 0.8, ripple(), sfx.whoosh(0.3, 4000, 500, 0.1) * 0.4)


def teleport():
    w = sfx.whoosh(0.25, 500, 7000, 0.85)
    t = t_(0.12)
    popp = np.sin(2 * np.pi * np.cumsum(400 + 1800 * t / 0.12) / SR) * env(len(t), 0.001, 0.06, 4)
    out = np.zeros(int(0.4 * SR))
    add(out, w, 0)
    add(out, popp * 0.6, int(0.24 * SR))
    return out


def bell():
    out = np.zeros(int(3.5 * SR))
    for i, n in enumerate((4, 0, 2, -5)):
        add(out, piano(hz(n + 12), 1.5, 0.7), int(i * 0.55 * SR))
    return out


def whistle():
    t = t_(0.7)
    return np.sin(2 * np.pi * np.cumsum(2900 + 120 * np.sin(2 * np.pi * 30 * t)) / SR) * env(len(t), 0.01, 0.5, 2) * 0.3


def horn():
    t = t_(1.0)
    x = sum(2 * (((f * t) % 1)) - 1 for f in (350, 440))
    return lowpass(x, 2500) * env(len(t), 0.02, 0.8, 1) * 0.25


def crash_stop():
    return mx(sfx.sub_boom(1.2, 90, 35), bandpass(noise(0.8), 300, 4000) * env(int(0.8 * SR), 0.001, 0.3, 4), ripple())


def laugh():
    out = np.zeros(int(0.9 * SR))
    for i in range(4):
        t = t_(0.13)
        v = bandpass(noise(0.13), 600, 1800) + np.sign(np.sin(2 * np.pi * (180 - i * 8) * t)) * 0.3
        add(out, v * env(len(t), 0.01, 0.08, 3) * 0.4, int(i * 0.18 * SR))
    return out


def roar():
    t = t_(2.6)
    saw = 2 * ((np.cumsum(70 + 25 * np.sin(t * 3)) / SR) % 1) - 1
    x = np.tanh(lowpass(saw * (0.6 + 0.4 * np.sin(2 * np.pi * 17 * t)), 900) * 3) * 0.6
    x += bandpass(noise(2.6), 200, 2000) * 0.4
    return reverb(x * env(len(t), 0.2, 1.6, 1.2), 2.0, 0.3)


def siren(dur):
    t = t_(dur)
    f = 650 + 250 * (0.5 + 0.5 * np.sin(2 * np.pi * 0.35 * t))
    return reverb(np.sin(2 * np.pi * np.cumsum(f) / SR) * 0.12, 1.5, 0.4)


def crowd_panic(dur):
    return am_noise(dur, 500, 3500, 6, 0.8) * 0.35


def cheer(dur):
    x = am_noise(dur, 400, 4000, 2.0, 0.4) * 0.5
    for _ in range(int(dur * 2)):
        add(x, highpass(noise(0.2), 2500) * env(int(0.2 * SR), 0.01, 0.1, 3) * 0.2, int(rng.uniform(0, dur) * SR))
    return x


def camera_flash():
    return highpass(noise(0.03), 2000) * 0.5


def notif(dur=6):
    out = np.zeros(int(dur * SR))
    for k in range(int(dur / 0.7)):
        add(out, sfx.ding(1400 + (k % 3) * 200, 0.25) * 0.4, int(k * 0.7 * SR))
    return out


def news_sting():
    t = t_(1.2)
    x = sum(2 * (((261.6 * 2 ** (n / 12)) * t) % 1) - 1 for n in (0, 3, 7, 12))
    return lowpass(x, 3000) * env(len(t), 0.005, 0.6, 2) * 0.15


def clink():
    t = t_(0.4)
    return (np.sin(2 * np.pi * 3100 * t) + 0.5 * np.sin(2 * np.pi * 4700 * t)) * env(len(t), 0.001, 0.2, 4) * 0.3


def door():
    return mx(sfx.kick808(0.3, 120, 60, 1.2) * 0.6, bandpass(noise(0.2), 200, 1500) * env(int(0.2 * SR), 0.001, 0.1, 4) * 0.3)


def sob(soft=False):
    out = np.zeros(int(2.0 * SR))
    for i in range(3):
        t = t_(0.35)
        f = 330 - i * 15
        v = bandpass(noise(0.35), 500, 2500) * 0.5 + np.sin(2 * np.pi * np.cumsum(f * (1 - 0.15 * t / 0.35)) / SR) * 0.4
        add(out, v * env(len(t), 0.03, 0.2, 2) * (0.25 if soft else 0.45), int(i * 0.5 * SR))
    return out


def footsteps(dur, rate=6):
    x = np.zeros(int(dur * SR))
    k = 0
    while k / rate < dur:
        add(x, mx(sfx.kick808(0.08, 180, 100, 1) * 0.3, bandpass(noise(0.05), 500, 3000) * 0.1), int(k / rate * SR))
        k += 1
    return x * np.linspace(1, 0.1, len(x))


def strain():
    t = t_(2.4)
    return np.tanh(np.sin(2 * np.pi * np.cumsum(90 + 60 * t / 2.4) / SR) * 2) * env(len(t), 0.3, 2.0, 1) * 0.2


def thump():
    return lowpass(sfx.kick808(0.2, 120, 70, 1.0), 600) * 0.5


def clap():
    n = bandpass(noise(0.15), 1200, 6000)
    return reverb(n * env(len(n), 0.0005, 0.04, 6) * 1.4, 0.8, 0.25)


def beam():
    t = t_(2.0)
    x = np.sign(np.sin(2 * np.pi * np.cumsum(120 + 80 * t) / SR)) * 0.3 + bandpass(noise(2.0), 800, 5000) * 0.3
    return lowpass(x, 3000) * env(len(t), 0.05, 1.5, 1.2)


def collapse():
    n = lowpass(noise(3.0), 500)
    return mx(n * env(len(n), 0.2, 2.0, 1.5) * 0.7, sfx.sub_boom(2.0, 60, 30) * 0.5)


def debris():
    x = np.zeros(int(3 * SR))
    for _ in range(40):
        add(x, bandpass(noise(0.05), 800, 5000) * env(int(0.05 * SR), 0.001, 0.03, 4) * rng.uniform(0.1, 0.3),
            int(rng.uniform(0, 2.6) ** 1.4 * SR))
    return x


BEDS = {
    "rain_bed": rain_bed, "room_bed": birds, "class_bed": murmur, "hall_bed": lambda d: murmur(d, 0.15),
    "gym_bed": lambda d: murmur(d, 0.3), "street_bed": lambda d: lowpass(noise(d), 600) * 0.15,
    "dining_bed": ticks, "rumble": lambda d: lowpass(noise(d), 120) * 0.9 * np.minimum(1, t_(d) / 1.5),
    "siren": siren, "crowd_panic": crowd_panic, "battle_bed": battle, "battle_bed2": lambda d: battle(d, 1.3),
    "cheer": cheer, "hero_theme": hero_theme, "tv_bed": tv_bed, "notif_storm": notif_storm,
    "silence_room": silence_room, "street_night_bed": lambda d: lowpass(noise(d), 500) * 0.1 + murmur(d, 0.08),
    "night_bed": crickets, "sea_bed": waves, "hospital_bed": monitor_beeps, "piano_soft": piano_soft,
    "piano_theme_full": lambda d: theme(d, True), "notif": notif, "theme_end": lambda d: theme(d),
}
SHOTS = {
    "ripple": ripple, "theme": lambda: theme(9.5),
    "glass_knock": clink, "strain": strain, "teleport": teleport, "bell": bell, "stop_hit": stop_hit,
    "whistle": whistle, "thud": thump, "horn": horn, "crash_stop": crash_stop, "heartbeat": sfx.heartbeat,
    "laugh": laugh, "roar": roar, "swipe": lambda: sfx.whoosh(0.6, 200, 3000, 0.7), "stop_hit_big": stop_hit_big,
    "beam": beam, "punch_big": lambda: mx(sfx.kick808(0.5, 150, 40, 3.0), sfx.sub_boom(0.8, 70, 30) * 0.5),
    "collapse": collapse, "charge": lambda: sfx.riser(3.5), "blast": lambda: mx(sfx.slash(1.0), lowpass(noise(2.0), 2000) * env(int(2 * SR), 0.005, 1.0, 2)),
    "sub_boom": lambda: sfx.sub_boom(2.5, 80, 26), "debris": debris, "camera_flash": camera_flash,
    "news_sting": news_sting, "spoon_drop": clink,
    "blast_tv": lambda: lowpass(mx(sfx.slash(1.0), noise(1.5) * env(int(1.5 * SR), 0.005, 0.8, 2)), 1500) * 0.6,
    "door": door, "plates": clink, "sob": sob, "sob_soft": lambda: sob(True),
    "stone_grab": lambda: bandpass(noise(0.2), 400, 3000) * env(int(0.2 * SR), 0.01, 0.1, 3) * 0.4,
    "run_away": lambda: footsteps(2.5), "ring_break": lambda: sfx.glass(1.6) * 0.8, "drip": drip,
    "thump": thump, "clap": clap,
}
GAIN = {"theme": 1.2, "theme_end": 1.2, "piano_theme_full": 1.0, "piano_soft": 0.9, "hero_theme": 0.6,
        "battle_bed": 0.55, "battle_bed2": 0.6, "cheer": 0.6, "rain_bed": 0.5, "siren": 0.6, "blast": 1.1,
        "sub_boom": 1.2, "roar": 1.0, "notif_storm": 0.7}


def build(scene_list, path):
    total = sum(s["dur"] for s in scene_list)
    buf = np.zeros(int(total * SR) + SR * 4)
    start = 0.0
    for sc in scene_list:
        for (lt, name, val) in sc["sfx"]:
            t0 = start + lt
            if name in BEDS:
                dur = min(val, sc["dur"] - lt + 0.3)
                sig = BEDS[name](dur)
                k = min(int(0.3 * SR), len(sig) // 4)
                sig[:k] *= np.linspace(0, 1, k)
                sig[-k:] *= np.linspace(1, 0, k)
                add(buf, sig, int(t0 * SR), GAIN.get(name, 1.0))
            elif name in SHOTS:
                add(buf, SHOTS[name](), int(t0 * SR), GAIN.get(name, 1.0) * (val if val != 1 else 1.0))
            else:
                raise KeyError(name)
        start += sc["dur"]
    x = buf[: int(total * SR)]
    x = np.tanh(x / max(1e-6, np.percentile(np.abs(x), 99.95)) * 1.05) * 0.9
    import wave
    pcm = (np.stack([x, x], axis=1) * 32767).astype(np.int16)
    with wave.open(path, "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes(pcm.tobytes())


if __name__ == "__main__":
    from scenes import SCENES
    build(SCENES, sys.argv[1])
    print("wrote", sys.argv[1])
