"""Short 3 finishing: captions, sword-draw flash, phone glitch, blackout loop,
synthesized audio, MP4.
    python3 short3_post.py RENDER_DIR OUT_MP4      (RENDER_DIR/main/0000.png ..)
"""
import os
import sys

import numpy as np

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import post  # noqa: E402
import sfx  # noqa: E402

N = 360
BOOK, GRAB, FLY, PARK, TWIRL, PHONE, PC, DARK, BLACK, BACK = 12, 62, 92, 150, 210, 238, 270, 300, 330, 348
HITS = (160, 176, 192)


def frames(rdir, out):
    os.makedirs(out, exist_ok=True)
    for f in range(N):
        im = post.load(f"{rdir}/main/{f:04d}.png")
        im = post.bloom(im, 0.6, 30, 0.85)
        im = post.vignette(im, 0.3)
        if f in (BOOK, BOOK + 1):
            im = post.flash(im, 0.5 if f == BOOK else 0.2, (255, 40, 30))
        if GRAB + 10 <= f < GRAB + 13:
            im = post.flash(im, 0.7 - 0.2 * (f - GRAB - 10), (255, 30, 20))
        if FLY <= f < FLY + 10:
            im = post.chroma(im, 10 * (1 - (f - FLY) / 10))
        for h in HITS:
            if h <= f < h + 2:
                im = post.flash(im, 0.35, (255, 60, 40))
        if PHONE + 6 <= f < PC:
            im = post.glitch(im, 0.15 + 0.5 * (f - PHONE - 6) / (PC - PHONE - 6), f)
        if PC + 10 <= f < PC + 14:
            im = post.glitch(im, 0.3, f)
        if BLACK <= f < BACK:
            im = post.darken(im, 1.0)
        elif BACK <= f < N:
            im = post.darken(im, 1 - (f - BACK + 1) / (N - BACK))
        im = post.caption(im, "POV: YOU GET ANTI-MAGIC", f - 3, hold=44, size=110)
        im = post.caption(im, "I'M LITERALLY HIM", f - FLY - 12, hold=46, size=120)
        im = post.caption(im, "LET ME POST THIS REAL QUICK", f - TWIRL - 2, hold=30, size=88)
        im = post.caption(im, "...WAIT", f - PHONE - 6, hold=24, size=140)
        im = post.caption(im, "ANTI-MAGIC CANCELS...", f - PC - 8, hold=22, size=104)
        im = post.caption(im, "...EVERYTHING", f - DARK - 2, hold=27, size=150, color=(255, 70, 60))
        im.save(f"{out}/{f:04d}.png")


def flutter(dur):
    n = sfx.bandpass(sfx.noise(dur), 1500, 8000)
    t = sfx.t_(dur)
    return n * (np.sin(2 * np.pi * 22 * t) > 0.4) * sfx.env(len(t), 0.02, dur, 1) * 0.6


def flap():
    n = sfx.lowpass(sfx.noise(0.35), 500)
    return n * sfx.env(len(n), 0.06, 0.2, 3) * 1.5


def clang():
    t = sfx.t_(1.0)
    x = sum(np.sin(2 * np.pi * f * t) * a for f, a in ((520, 0.5), (1310, 0.3), (2270, 0.2), (3530, 0.1)))
    return x * sfx.env(len(t), 0.001, 0.5, 3) + sfx.highpass(sfx.noise(1.0), 2000) * sfx.env(len(t), 0.001, 0.05, 5)


def audio(path):
    m = sfx.Mix(N / 30)
    room = sfx.lowpass(sfx.noise(13), 300) * 0.25
    m.bed(room, 0, BOOK + 14, 0.6)
    for k in (2, 7):
        m.at(k, sfx.hat() * 0.6, 0.5)                          # scroll ticks
    m.at(BOOK, sfx.sub_boom(1.0, 120, 40), 0.9)
    m.at(BOOK - 4, sfx.whoosh(0.4, 300, 5000, 0.8), 0.6)
    m.at(BOOK + 10, flutter(1.2), 0.6)
    m.at(GRAB - 4, sfx.riser(0.8), 0.5)
    m.at(GRAB + 10, sfx.slash(0.8), 1.1)
    m.at(GRAB + 10, sfx.sub_boom(1.2, 90, 35), 0.9)
    for k in range(GRAB - 6, FLY, 6):
        m.at(k, sfx.zap(0.1, k), 0.3)
    m.bed(sfx.rock(6.5), GRAB + 10, PHONE + 2, 0.75)
    m.at(FLY, flap(), 1.0)
    m.at(FLY, sfx.whoosh(1.6, 300, 6000, 0.3), 0.6)
    m.at(FLY + 14, flap(), 0.8)
    m.at(FLY + 28, flap(), 0.7)
    m.at(PARK + 4, sfx.kick808(0.4, 80, 40, 2.0), 0.8)        # landing
    for i, h in enumerate(HITS):
        m.at(h - 12, sfx.whoosh(0.45, 300, 4000, 0.9), 0.5)
        if i == 0:
            m.at(h, clang() * 0.6, 1.0)
            m.at(h, sfx.kick808(0.2, 300, 120, 1.5), 1.0)
        elif i == 1:
            m.at(h, sfx.slash(0.4), 0.9)
        else:
            m.at(h, clang(), 1.0)
            m.at(h, sfx.lowpass(sfx.noise(0.6), 2500) * sfx.env(int(0.6 * sfx.SR), 0.001, 0.3, 3), 0.9)
    m.at(TWIRL, sfx.whoosh(0.35, 800, 6000, 0.5), 0.6)
    m.at(TWIRL + 10, sfx.whoosh(0.35, 800, 6000, 0.5), 0.6)
    m.at(PHONE - 2, sfx.zap(0.25, 3), 0.5)
    music_end = int((PHONE + 2) / 30 * sfx.SR)
    m.buf[:music_end] = sfx.tape_stop(m.buf[:music_end], 0.55)  # music tape-stops
    for k in range(PHONE + 6, PC, 4):
        m.at(k, sfx.zap(0.12, k), 0.5)
    m.at(PHONE + 20, sfx.ding(660, 0.3), 0.5)                  # disconnect blips
    m.at(PHONE + 26, sfx.ding(440, 0.5), 0.5)
    m.at(PC + 8, sfx.zap(0.2, 9), 0.6)
    m.at(PC + 10, sfx.power_down(1.4, 900, 30), 1.0)
    m.at(PC + 22, sfx.hat() * 2, 0.8)                          # light switch click
    m.bed(sfx.crickets(2.0), DARK + 2, BLACK, 1.0)
    m.at(DARK + 10, sfx.kick808(0.2, 120, 60, 1), 0.3)        # book thump
    m.bed(room, BACK, N, 0.6)
    m.write(path)


if __name__ == "__main__":
    rdir, mp4 = sys.argv[1], sys.argv[2]
    fdir = os.path.join(rdir, "final")
    frames(rdir, fdir)
    wav = os.path.join(rdir, "audio.wav")
    audio(wav)
    post.encode(fdir, wav, mp4)
    print("wrote", mp4)
