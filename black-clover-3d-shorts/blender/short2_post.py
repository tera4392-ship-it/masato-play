"""Short 2 finishing: power gauge UI, level captions, flashes, overflow glitch,
synthesized audio, MP4.
    python3 short2_post.py RENDER_DIR OUT_MP4      (RENDER_DIR/main/0000.png ..)
"""
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageOps

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import post  # noqa: E402
import sfx  # noqa: E402

N = 420
L50, L999, SLASH, AERIAL, RESET = 90, 210, 280, 330, 400
HITS = (128, 156, 184)
W, H = post.OUT_W, post.OUT_H


def ease(t):
    t = min(max(t, 0.0), 1.0)
    return t * t * (3 - 2 * t)


def gauge_value(f):
    if f < L50 or f >= RESET + 4:
        return 1.0
    if f < L50 + 6:
        return 1 + 49 * ease((f - L50) / 6)
    if f < L999:
        return 50.0
    if f < L999 + 8:
        return 50 + 49 * ease((f - L999) / 8)
    if f < RESET - 10:
        return 99.0
    return 99 - 98 * ease((f - RESET + 10) / 14)


def gauge(im, f):
    v = gauge_value(f)
    d = ImageDraw.Draw(im)
    x0, y0, x1, y1 = 140, 285, 940, 335
    if f < L50 or f >= RESET + 4:
        fill, edge = (150, 150, 150), (230, 230, 230)
    elif f < L999:
        fill, edge = (220, 20, 20), (255, 120, 120)
    else:
        fill, edge = (25, 0, 0), (255, 30, 20)
    d.rounded_rectangle((x0 - 6, y0 - 6, x1 + 6, y1 + 6), 14, fill=(0, 0, 0))
    d.rounded_rectangle((x0, y0, x1, y1), 10, outline=edge, width=4)
    xf = x0 + (x1 - x0) * v / 100
    if xf > x0 + 8:
        d.rounded_rectangle((x0 + 4, y0 + 4, xf - 4, y1 - 4), 8, fill=fill)
        if f >= L999 and f < RESET:
            for k in range(0, int(xf - x0), 46):   # red cracks running through the black bar
                d.line((x0 + k, y0 + 8, x0 + k + 20, y1 - 8), fill=(255, 40, 20), width=3)
    shown = "999" if (L999 + 8 <= f < RESET - 10) else str(int(round(v)))
    lbl = post.font(54)
    d.text((x0, y0 - 66), "ANTI-MAGIC", font=lbl, fill=(255, 255, 255), stroke_width=4, stroke_fill=(0, 0, 0))
    txt = f"LV {shown}"
    tw = d.textlength(txt, font=lbl)
    d.text((x1 - tw, y0 - 66), txt, font=lbl, fill=edge, stroke_width=4, stroke_fill=(0, 0, 0))
    return im


def frames(rdir, out):
    os.makedirs(out, exist_ok=True)
    for f in range(N):
        im = post.load(f"{rdir}/main/{f:04d}.png")
        if f < L50 or f >= RESET:
            a = np.asarray(im).astype(np.float32)
            g = a.mean(axis=2, keepdims=True)
            im = Image.fromarray((a * 0.6 + g * 0.4).clip(0, 255).astype(np.uint8))   # dull Level 1
        if L50 <= f < L50 + 4:
            im = post.zoom(im, 1.2 - 0.05 * (f - L50))
        im = post.bloom(im, 0.55 if f >= L50 else 0.75, 34, 1.0 if f >= L999 else 0.7)
        im = post.vignette(im, 0.35)
        im = post.flash(im, {L50: 0.9, L50 + 1: 0.4, L999: 1.0, L999 + 1: 1.0}.get(f, 0))
        if f in (L999 + 2, L999 + 3):
            im = ImageOps.invert(im)
        if f in (L999 + 4, L999 + 5):
            im = post.darken(im, 0.7)
        if HITS[0] <= f < HITS[0] + 2 or HITS[1] <= f < HITS[1] + 2 or HITS[2] <= f < HITS[2] + 2:
            im = post.flash(im, 0.25, (255, 60, 40))
        if SLASH <= f < SLASH + 3:
            im = post.flash(im, 0.6 - 0.2 * (f - SLASH), (255, 40, 20))
        if SLASH <= f < SLASH + 20:
            im = post.chroma(im, 14 * (1 - (f - SLASH) / 20))
        if RESET - 12 <= f < RESET + 4:
            im = post.glitch(im, 1.0 - abs(f - RESET + 4) / 10, f)
        im = gauge(im, f)
        im = post.caption(im, "LEVEL 1  (1%)", f - 6, y=520, hold=80)
        im = post.caption(im, "LEVEL 50  (50%)", f - L50 - 2, y=520, hold=112, stroke=(140, 0, 0))
        im = post.caption(im, "LEVEL 999  (99%)", f - L999 - 6, y=520, hold=66, stroke=(160, 0, 0))
        im = post.caption(im, "DEVIL UNION", f - L999 - 22, y=660, hold=50, size=150, color=(255, 40, 30))
        if AERIAL + 4 <= f < RESET - 2:
            cap = post.caption(im, "ERROR: POWER OVERFLOW", f - AERIAL - 4, y=560, size=104,
                               color=(255, 60, 60), wobble=False)
            im = post.glitch(cap, 0.25, f) if f % 5 == 0 else cap
        im.save(f"{out}/{f:04d}.png")


def growl(dur):
    t = sfx.t_(dur)
    saw = 2 * ((40 * t + 0.3 * np.sin(t * 9)) % 1) - 1
    trem = 0.6 + 0.4 * np.sin(2 * np.pi * 13 * t)
    return np.tanh(sfx.lowpass(saw * trem, 600) * 3) * sfx.env(len(t), 0.15, dur * 0.6, 1.5)


def thunder(seed):
    r = np.random.default_rng(seed)
    n = sfx.lowpass(sfx.noise(1.2), r.uniform(500, 1500))
    crack = sfx.highpass(sfx.noise(0.08), 2000) * 2
    out = n * sfx.env(len(n), 0.005, 0.5, 3)
    out[: len(crack)] += crack
    return out


def scrape(dur):
    n = sfx.bandpass(sfx.noise(dur), 200, 2500)
    t = sfx.t_(dur)
    return n * (0.5 + 0.5 * np.sin(2 * np.pi * 7 * t)) * sfx.env(len(t), 0.05, dur, 1)


def audio(path):
    m = sfx.Mix(N / 30)
    chip = sfx.chiptune(15)
    m.bed(chip, 0, L50, 0.45)
    for a, b in ((14, 24), (34, 46), (52, 66)):
        m.at(a, scrape((b - a) / 30 + 0.2), 0.5)
    m.at(30, sfx.ding(1400, 0.15) * 0.3, 0.4)                 # little squeak
    m.at(70, scrape(0.6), 0.6)
    m.at(86, sfx.kick808(0.3, 90, 50, 1.0), 0.5)              # wobble thud
    # Level 50
    m.at(L50 - 2, sfx.ding(1318, 0.4) + np.pad(sfx.ding(1760, 0.4), (int(0.08 * sfx.SR), 0))[: int(0.4 * sfx.SR)], 0.9)
    m.at(L50, sfx.whoosh(0.25, 6000, 300, 0.2), 0.8)          # record scratch
    m.bed(sfx.trap(5), L50 + 4, L999, 0.85)
    for h in HITS:
        m.at(h - 22, sfx.whoosh(0.75, 200, 3000, 0.9), 0.7)
        m.at(h, sfx.ding(2100, 0.5) + sfx.ding(3150, 0.5), 1.0)
        m.at(h, sfx.kick808(0.3, 200, 60, 2), 0.6)
        m.at(h + 2, sfx.whoosh(0.4, 5000, 400, 0.1), 0.5)    # spell dissolves
    # Level 999
    m.at(L999, sfx.sub_boom(1.5, 70, 30), 1.0)
    m.at(L999 + 6, growl(1.8), 0.9)
    epic = sfx.epic(7.5)
    m.bed(epic, L999 + 8, RESET - 12, 0.9)
    for k, fr in enumerate(range(L999 + 10, AERIAL, 17)):
        m.at(fr, thunder(k), 0.6)
    m.at(SLASH - 10, sfx.riser(0.35), 0.6)
    m.at(SLASH, sfx.slash(0.8), 1.2)
    m.at(SLASH, sfx.sub_boom(2.4, 80, 26), 1.5)
    m.at(SLASH + 4, sfx.lowpass(sfx.noise(2.5), 900) * sfx.env(int(2.5 * sfx.SR), 0.01, 1.2, 2), 0.9)
    m.at(AERIAL, sfx.lowpass(sfx.noise(2.2), 400) * 0.6, 0.5)  # wind over the scar
    for k in range(6):
        m.at(RESET - 12 + k * 3, sfx.zap(0.1, k), 0.7)
    m.at(RESET + 2, sfx.power_down(0.3, 600, 50), 0.6)
    m.bed(chip, RESET + 4, N, 0.45)
    m.write(path)


if __name__ == "__main__":
    rdir, mp4 = sys.argv[1], sys.argv[2]
    fdir = os.path.join(rdir, "final")
    frames(rdir, fdir)
    wav = os.path.join(rdir, "audio.wav")
    audio(wav)
    post.encode(fdir, wav, mp4)
    print("wrote", mp4)
