"""Procedural sound design: every SE and music bed is synthesised here, so the
shorts carry no third-party audio (no Content ID risk)."""
import wave

import numpy as np

SR = 48000
rng = np.random.default_rng(1)


def t_(dur):
    return np.arange(int(dur * SR)) / SR


def env(n, a=0.005, r=0.2, curve=4.0):
    t = np.arange(n) / SR
    e = np.minimum(1.0, t / max(a, 1e-4))
    return e * np.exp(-curve * np.maximum(0, t - a) / max(r, 1e-4))


def lowpass(x, cutoff):
    """FFT brick-ish low-pass (cutoff may be scalar)."""
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 / (1 + (f / cutoff) ** 4)
    return np.fft.irfft(X, len(x))


def highpass(x, cutoff):
    X = np.fft.rfft(x)
    f = np.fft.rfftfreq(len(x), 1 / SR)
    X *= 1 - 1 / (1 + (f / cutoff) ** 4)
    return np.fft.irfft(X, len(x))


def bandpass(x, lo, hi):
    return highpass(lowpass(x, hi), lo)


def noise(dur):
    return rng.standard_normal(int(dur * SR))


def sweep_lp(x, f0, f1):
    """Time-varying low-pass by crossfading 8 static filter bands."""
    n = len(x)
    out = np.zeros(n)
    cuts = np.geomspace(f0, f1, 8)
    w = np.linspace(0, 7, n)
    for i, c in enumerate(cuts):
        g = np.clip(1 - np.abs(w - i), 0, 1)
        out += lowpass(x, c) * g
    return out


# ------------------------------------------------------------------ one-shots
def sub_boom(dur=1.6, f0=90, f1=32):
    t = t_(dur)
    freq = f1 + (f0 - f1) * np.exp(-t * 6)
    ph = 2 * np.pi * np.cumsum(freq) / SR
    return np.tanh(np.sin(ph) * 2.2) * env(len(t), 0.002, dur * 0.5, 3)


def kick808(dur=0.6, f0=150, f1=45, drive=2.5):
    t = t_(dur)
    freq = f1 + (f0 - f1) * np.exp(-t * 30)
    ph = 2 * np.pi * np.cumsum(freq) / SR
    return np.tanh(np.sin(ph) * drive) * env(len(t), 0.001, dur * 0.6, 3)


def snare(dur=0.25):
    n = noise(dur)
    body = np.sin(2 * np.pi * 190 * t_(dur)) * env(len(n), 0.001, 0.05, 4)
    return (bandpass(n, 1200, 9000) * 0.6 + body * 0.5) * env(len(n), 0.001, 0.12, 5)


def clap(dur=0.3):
    n = bandpass(noise(dur), 900, 6000)
    e = np.zeros(len(n))
    for k in (0, 0.011, 0.022):
        i = int(k * SR)
        e[i:] += env(len(n) - i, 0.0005, 0.03 if k < 0.02 else 0.18, 5)
    return n * e * 0.6


def hat(dur=0.06, open_=False):
    n = highpass(noise(dur if not open_ else 0.25), 7000)
    return n * env(len(n), 0.0005, 0.03 if not open_ else 0.15, 5) * 0.35


def cowbell(freq, dur=0.22):
    t = t_(dur)
    x = np.sign(np.sin(2 * np.pi * freq * t)) + np.sign(np.sin(2 * np.pi * freq * 1.48 * t))
    return bandpass(x, 500, 4000) * env(len(t), 0.001, 0.12, 4) * 0.35


def whoosh(dur=0.6, f0=300, f1=4000, peak=0.6):
    n = noise(dur)
    x = sweep_lp(n, f0, f1)
    t = np.linspace(0, 1, len(n))
    e = np.where(t < peak, (t / peak) ** 2, np.exp(-(t - peak) * 9))
    return x * e


def riser(dur=2.0):
    t = t_(dur)
    n = sweep_lp(noise(dur), 200, 9000) * (t / dur) ** 2
    tone = np.sin(2 * np.pi * np.cumsum(200 + 800 * (t / dur) ** 2) / SR) * (t / dur) ** 3 * 0.3
    return n * 0.7 + tone


def slash(dur=0.5):
    """Blade + dark energy: fast whoosh, metallic ring, distorted body."""
    w = whoosh(dur, 800, 12000, 0.12) * 1.2
    t = t_(dur)
    ring = sum(np.sin(2 * np.pi * f * t) * a for f, a in ((2950, 0.3), (4420, 0.2), (6200, 0.12)))
    ring *= env(len(t), 0.001, 0.25, 4)
    body = np.tanh(lowpass(noise(dur), 900) * 4) * env(len(t), 0.001, 0.15, 5) * 0.5
    return w + ring + body


def glass(dur=1.4, seed=3):
    r = np.random.default_rng(seed)
    n = int(dur * SR)
    out = highpass(noise(dur), 2500) * env(n, 0.001, 0.25, 6) * 0.8
    for _ in range(90):  # tinkling shards
        st = int(r.uniform(0, dur * 0.85) ** 1.6 / dur ** 0.6 * SR)
        f = r.uniform(2500, 9500)
        ln = int(r.uniform(0.04, 0.25) * SR)
        ln = min(ln, n - st)
        if ln <= 0:
            continue
        tt = np.arange(ln) / SR
        out[st:st + ln] += np.sin(2 * np.pi * f * tt) * np.exp(-tt * r.uniform(15, 40)) * r.uniform(0.05, 0.2)
    return out


def tear(dur=0.7):
    n = bandpass(noise(dur), 600, 7000)
    t = t_(dur)
    am = (np.sin(2 * np.pi * 70 * t) > 0.2).astype(float) * 0.6 + 0.4
    creak = np.sin(2 * np.pi * np.cumsum(180 + 60 * np.sin(t * 25)) / SR) * 0.3
    return (n * am + creak) * env(len(t), 0.01, 0.4, 3)


def heartbeat():
    x = np.zeros(int(0.7 * SR))
    for st, amp in ((0, 1.0), (0.22, 0.7)):
        k = kick808(0.25, 70, 40, 1.5) * amp
        i = int(st * SR)
        x[i:i + len(k)] += k
    return lowpass(x, 300)


def drone(dur, f=55, dark=1.0):
    t = t_(dur)
    x = sum(np.sin(2 * np.pi * f * m * t + np.sin(t * 0.7 * m)) / m for m in (1, 2, 3, 5))
    x += lowpass(noise(dur), 300) * 0.3
    return np.tanh(x * 0.6 * dark)


def zap(dur=0.18, seed=0):
    r = np.random.default_rng(seed)
    n = noise(dur)
    t = t_(dur)
    buzz = np.sign(np.sin(2 * np.pi * r.uniform(80, 160) * t)) * 0.3
    return (highpass(n, 3000) * 0.6 + buzz) * (r.random(len(t)) > 0.3) * env(len(t), 0.001, 0.1, 4)


def ding(freq=880, dur=0.6):
    t = t_(dur)
    return (np.sin(2 * np.pi * freq * t) + 0.3 * np.sin(2 * np.pi * freq * 2.76 * t)) * env(len(t), 0.002, 0.35, 4) * 0.4


def power_down(dur=1.2, f0=900, f1=40):
    t = t_(dur)
    f = f1 + (f0 - f1) * (1 - t / dur) ** 2
    x = np.sin(2 * np.pi * np.cumsum(f) / SR) + 0.3 * np.sign(np.sin(2 * np.pi * np.cumsum(f * 0.5) / SR))
    return lowpass(x, 3000) * (1 - t / dur) * 0.5


def crickets(dur):
    t = t_(dur)
    chirp = (np.sin(2 * np.pi * 4300 * t) * (np.sin(2 * np.pi * 30 * t) > 0.6)
             * (np.sin(2 * np.pi * 1.2 * t) > 0.3))
    return chirp * 0.08


def tape_stop(x, dur=0.6):
    """Pitch-down slowdown of the last `dur` seconds of x."""
    n = int(dur * SR)
    head, tail = x[:-n], x[-n:]
    rate = np.linspace(1, 0, n)
    pos = np.cumsum(rate)
    pos = np.clip(pos, 0, len(tail) - 1)
    return np.concatenate([head, np.interp(pos, np.arange(len(tail)), tail) * np.linspace(1, 0, n)])


# ---------------------------------------------------------------- music beds
def phonk(dur, bpm=136, seed=4, cow_notes=(0, 0, 3, 0, 7, 5, 3, 0)):
    """Drift-phonk style loop: 808 + cowbell riff + hats + clap."""
    n = int(dur * SR)
    out = np.zeros(n + SR)
    beat = 60 / bpm
    step = beat / 4
    base = 554.37  # C#5 cowbell
    i = 0
    tt = 0.0
    while tt < dur:
        st = int(tt * SR)
        s16 = i % 16
        if s16 in (0, 6, 10):
            add(out, kick808(0.5, 140, 46, 3.0) * 0.9, st)
        if s16 in (4, 12):
            add(out, clap() * 0.8, st)
        if s16 % 2 == 0:
            add(out, hat(open_=(s16 == 14)), st)
        if i % 2 == 0:
            note = cow_notes[(i // 2) % len(cow_notes)]
            add(out, cowbell(base * 2 ** (note / 12)), st)
        i += 1
        tt = i * step
    return out[:n]


def trap(dur, bpm=140):
    n = int(dur * SR)
    out = np.zeros(n + SR)
    step = 60 / bpm / 4
    i = 0
    while i * step < dur:
        st = int(i * step * SR)
        s16 = i % 16
        if s16 in (0, 7, 10):
            add(out, kick808(0.7, 120, 41, 2.0) * 0.9, st)
        if s16 in (4, 12):
            add(out, snare() * 0.8, st)
        add(out, hat() * (0.7 if s16 % 2 else 1.0), st)
        if s16 in (13,) and (i // 16) % 2:
            for k in range(3):
                add(out, hat() * 0.6, st + int(k * step / 3 * SR))
        i += 1
    return out[:n]


def chiptune(dur, bpm=110):
    n = int(dur * SR)
    out = np.zeros(n + SR)
    step = 60 / bpm / 2
    notes = [0, 3, 5, 3, 0, -2, 0, -5]
    i = 0
    while i * step < dur:
        st = int(i * step * SR)
        f = 330 * 2 ** (notes[i % 8] / 12)
        t = t_(step * 0.9)
        x = np.sign(np.sin(2 * np.pi * f * t)) * env(len(t), 0.002, step * 0.6, 2) * 0.12
        add(out, x, st)
        i += 1
    return out[:n]


def epic(dur, root=49.0):
    """Dark trailer bed: saw stack + taiko-ish hits."""
    t = t_(dur)
    x = np.zeros(len(t))
    for m, a in ((1, 1), (1.5, 0.6), (2, 0.5), (3, 0.25)):
        for det in (-0.3, 0.3):
            ph = (root * m + det) * t
            x += (2 * (ph % 1) - 1) * a
    x = lowpass(x, 1800) * 0.12
    beat = 60 / 140
    k = 0
    while k * beat * 2 < dur:
        add(x, kick808(0.8, 90, 38, 3.0) * 0.8, int(k * beat * 2 * SR))
        add(x, snare(0.3) * 0.5, int((k * 2 + 1) * beat * SR))
        k += 1
    return x


def rock(dur, bpm=165):
    """Anime-opening-ish power chords + drums."""
    n = int(dur * SR)
    out = np.zeros(n + SR)
    beat = 60 / bpm
    prog = [0, 0, 5, 3]
    for bar in range(int(dur / (beat * 4)) + 1):
        root = 82.4 * 2 ** (prog[bar % 4] / 12)
        for e in range(8):
            st = (bar * 4 + e * 0.5) * beat
            if st >= dur:
                break
            t = t_(beat * 0.5)
            ch = sum(np.sign(np.sin(2 * np.pi * root * m * t)) for m in (1, 1.5, 2))
            add(out, np.tanh(ch * 1.5) * env(len(t), 0.002, beat * 0.4, 1.5) * 0.12, int(st * SR))
        for b in range(4):
            st = int((bar * 4 + b) * beat * SR)
            add(out, (kick808(0.3, 120, 55, 1.5) if b % 2 == 0 else snare()) * 0.8, st)
            add(out, hat(), st)
            add(out, hat(), st + int(beat / 2 * SR))
    return lowpass(out[:n], 6000)


# ------------------------------------------------------------------ mixing
def add(buf, sig, start, gain=1.0):
    start = int(start)
    if start >= len(buf):
        return
    if start < 0:
        sig = sig[-start:]
        start = 0
    end = min(len(buf), start + len(sig))
    buf[start:end] += sig[:end - start] * gain


class Mix:
    def __init__(self, seconds, fps=30):
        self.fps = fps
        self.buf = np.zeros(int(seconds * SR))

    def at(self, frame, sig, gain=1.0):
        add(self.buf, sig, frame / self.fps * SR, gain)

    def bed(self, sig, f0, f1, gain=1.0, fade=0.02):
        a, b = int(f0 / self.fps * SR), int(f1 / self.fps * SR)
        seg = sig[: b - a].copy()
        k = int(fade * SR)
        if k and len(seg) > 2 * k:
            seg[:k] *= np.linspace(0, 1, k)
            seg[-k:] *= np.linspace(1, 0, k)
        add(self.buf, seg, a, gain)

    def write(self, path, loop_xfade=0.08):
        x = self.buf
        # make the tail flow into the head for seamless looping
        k = int(loop_xfade * SR)
        x[:k] = x[:k] * np.linspace(0, 1, k) + x[-k:] * np.linspace(1, 0, k)
        x[-k:] *= np.linspace(1, 0.0, k)
        x = np.tanh(x / max(1e-6, np.percentile(np.abs(x), 99.9)) * 1.1) * 0.89
        st = np.stack([x, x], axis=1)
        pcm = (st * 32767).astype(np.int16)
        with wave.open(path, "wb") as w:
            w.setnchannels(2)
            w.setsampwidth(2)
            w.setframerate(SR)
            w.writeframes(pcm.tobytes())
