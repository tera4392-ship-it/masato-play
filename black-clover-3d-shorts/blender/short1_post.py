"""Short 1 finishing: captions, flash, screen tear + peek composite, audio, MP4.
    python3 short1_post.py RENDER_DIR OUT_MP4
RENDER_DIR holds main/0000.png.. and peek/0236.png.. from short1_scene.py.
"""
import os
import sys

import numpy as np
from PIL import Image, ImageDraw, ImageFilter

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import post  # noqa: E402
import sfx  # noqa: E402

N = 360
W, H = post.OUT_W, post.OUT_H
CRACK_Y = 930
PURPLE = (150, 70, 255)


def ease(t):
    t = min(max(t, 0.0), 1.0)
    return t * t * (3 - 2 * t)


def gap_amount(f):
    if f < 240:
        return 0.0
    if f < 268:
        return ease((f - 240) / 28)
    if f < 330:
        return 1.0
    return 1 - ease((f - 330) / 12)


def tear(base, peek, f):
    g = gap_amount(f)
    out = base.copy()
    if f >= 210 and g == 0 and f < 330:                      # crack line growing
        prog = ease((f - 210) / 22)
        d = ImageDraw.Draw(out)
        x1 = int(W * prog)
        rnd = np.random.default_rng(f)
        pts = [(x, CRACK_Y + int(rnd.integers(-6, 7))) for x in range(0, x1 + 1, 30)]
        if len(pts) > 1:
            d.line(pts, fill=(235, 210, 255), width=5)
            glow = Image.new("RGB", out.size)
            ImageDraw.Draw(glow).line(pts, fill=PURPLE, width=26)
            out = Image.fromarray(np.maximum(np.asarray(out),
                                              np.asarray(glow.filter(ImageFilter.GaussianBlur(10)))))
        return out
    if g <= 0:
        return out
    gap = int(250 * g)
    dx = int(110 * g)
    top = base.crop((0, 0, W, CRACK_Y))
    bot = base.crop((0, CRACK_Y, W, H))
    canvas = Image.new("RGB", (W, H), (0, 0, 0))
    if peek is not None:
        # centre the peek's eye line on the gap
        py = int(H * 0.47)
        band = peek.crop((0, py - gap // 2 - 40, W, py + gap // 2 + 40))
        canvas.paste(band, (0, CRACK_Y - gap // 2 - 40))
    canvas.paste(top, (dx, -gap // 2))
    canvas.paste(bot, (-dx, CRACK_Y + gap // 2))
    d = ImageDraw.Draw(canvas)
    edge = Image.new("RGB", (W, H))
    de = ImageDraw.Draw(edge)
    for y in (CRACK_Y - gap // 2, CRACK_Y + gap // 2):
        de.line((0, y, W, y), fill=PURPLE, width=22)
        d.line((0, y, W, y), fill=(230, 210, 255), width=4)
    canvas = Image.fromarray(np.maximum(np.asarray(canvas),
                                        np.asarray(edge.filter(ImageFilter.GaussianBlur(12)))))
    return post.chroma(canvas, 4 * g)


def frames(render_dir, out_dir):
    os.makedirs(out_dir, exist_ok=True)
    for f in range(N):
        im = post.load(f"{render_dir}/main/{f:04d}.png")
        pk = f"{render_dir}/peek/{f:04d}.png"
        peek = post.load(pk) if os.path.exists(pk) else None
        im = tear(im, peek, f)
        if 300 <= f < 342:
            z = 1 + 0.55 * (ease((f - 300) / 24) if f < 330 else 1 - ease((f - 330) / 12))
            im = post.zoom(im, z, W / 2, CRACK_Y)
        im = post.bloom(im, 0.6, 30, 0.85)
        im = post.vignette(im, 0.3)
        if 120 <= f < 150:
            im = post.chroma(im, 12 * (1 - (f - 120) / 30))
        im = post.flash(im, {120: 1.0, 121: 0.85, 122: 0.45, 123: 0.15}.get(f, 0))
        im = post.caption(im, "2D ANIME BE LIKE...", f - 8, hold=48)
        im = post.caption(im, "...WAIT", f - 96, hold=23, size=140)
        im = post.caption(im, "HE'S OUT", f - 166, hold=43, size=170, stroke=(70, 0, 140))
        im = post.caption(im, "NEXT ONE'S YOURS.", f - 302, hold=28, size=120, stroke=(70, 0, 140))
        im.save(f"{out_dir}/{f:04d}.png")


def audio(path):
    m = sfx.Mix(N / 30)
    beat = sfx.phonk(13, bpm=136)
    muffled = sfx.lowpass(beat, 380)
    opening = sfx.sweep_lp(beat[: int(4 * sfx.SR)], 380, 5000)
    m.bed(sfx.drone(12, 41, 0.8), 0, 360, 0.35)
    m.bed(muffled, 0, 45, 0.55)
    m.bed(opening[int(1.5 * sfx.SR):], 45, 90, 0.6)         # filter opens up
    m.at(36, sfx.ding(2950, 0.5), 0.5)                       # tsuba click
    m.at(40, sfx.riser(2.0), 0.6)
    for k in range(40, 118, 9):
        m.at(k, sfx.zap(0.12, k), 0.25)
    m.at(103, sfx.heartbeat(), 1.0)
    # 0:04 drop
    m.at(118, sfx.slash(0.6), 1.2)
    m.at(120, sfx.glass(1.6), 0.9)
    m.at(120, sfx.sub_boom(1.8), 1.3)
    m.bed(beat, 120, 140, 0.9)
    slow = sfx.lowpass(beat[int(0.6 * sfx.SR):], 700)
    m.bed(slow, 140, 200, 0.7)
    m.at(140, sfx.glass(2.0, seed=9) * 0.4, 0.6)
    m.bed(beat[int(2 * sfx.SR):], 200, 240, 0.9)
    m.at(207, sfx.whoosh(0.5, 400, 6000, 0.5), 0.7)
    m.at(210, sfx.tear(0.8), 1.0)
    m.at(238, sfx.tear(0.6), 0.8)
    m.at(240, sfx.sub_boom(1.2, 60, 28), 0.7)
    m.bed(sfx.lowpass(sfx.noise(4) * 0.4, 250), 250, 330, 0.5)  # breathing void
    m.at(292, sfx.whoosh(0.4, 200, 2500, 0.8), 0.5)          # grin stinger
    m.at(330, sfx.glass(1.0)[::-1].copy(), 0.8)              # glass rewinds
    m.at(330, sfx.whoosh(0.5, 4000, 300, 0.3), 0.6)
    m.bed(muffled, 342, 360, 0.55)                           # same bed as frame 0
    m.write(path)


if __name__ == "__main__":
    render_dir, out_mp4 = sys.argv[1], sys.argv[2]
    fdir = os.path.join(render_dir, "final")
    frames(render_dir, fdir)
    wav = os.path.join(render_dir, "audio.wav")
    audio(wav)
    post.encode(fdir, wav, out_mp4)
    print("wrote", out_mp4)
