"""2D finishing for the shorts: bloom, captions, flashes, glitches, encoding."""
import math
import os
import random
import subprocess

import numpy as np
from PIL import Image, ImageChops, ImageDraw, ImageFilter, ImageFont

OUT_W, OUT_H = 1080, 1920
FONT = "/usr/share/fonts/opentype/bebas-neue/BebasNeue-Bold.otf"
_fonts = {}


def font(size):
    if size not in _fonts:
        _fonts[size] = ImageFont.truetype(FONT, size)
    return _fonts[size]


def load(path, size=(OUT_W, OUT_H)):
    im = Image.open(path).convert("RGB")
    if im.size != size:
        im = im.resize(size, Image.LANCZOS)
    return im


def bloom(im, threshold=0.62, radius=28, strength=0.9):
    a = np.asarray(im).astype(np.float32) / 255.0
    lum = a.max(axis=2, keepdims=True)
    bright = np.clip((lum - threshold) / (1 - threshold), 0, 1) * a
    b = Image.fromarray((bright * 255).astype(np.uint8))
    small = b.resize((im.width // 4, im.height // 4), Image.BILINEAR)
    g1 = small.filter(ImageFilter.GaussianBlur(radius / 8)).resize(im.size, Image.BILINEAR)
    g2 = small.filter(ImageFilter.GaussianBlur(radius / 3)).resize(im.size, Image.BILINEAR)
    glow = (np.asarray(g1).astype(np.float32) + np.asarray(g2).astype(np.float32)) / 255.0
    out = 1 - (1 - a) * (1 - np.clip(glow * strength, 0, 1))      # screen blend
    return Image.fromarray((out * 255).astype(np.uint8))


def vignette(im, k=0.35):
    w, h = im.size
    y, x = np.ogrid[-1:1:complex(h), -1:1:complex(w)]
    m = 1 - k * np.clip((x ** 2 * 0.8 + y ** 2 * 0.5), 0, 1)
    a = np.asarray(im).astype(np.float32) * m[..., None]
    return Image.fromarray(a.clip(0, 255).astype(np.uint8))


def chroma(im, px):
    if px <= 0:
        return im
    r, g, b = im.split()
    r = ImageChops.offset(r, int(px), 0)
    b = ImageChops.offset(b, -int(px), 0)
    return Image.merge("RGB", (r, g, b))


def flash(im, k, color=(255, 255, 255)):
    if k <= 0:
        return im
    return Image.blend(im, Image.new("RGB", im.size, color), min(k, 1.0))


def darken(im, k):
    return flash(im, k, (0, 0, 0))


def shift(im, dx, dy):
    """Translate with edge clamping (used for 2D camera shake / punch-ins)."""
    if dx == 0 and dy == 0:
        return im
    big = Image.new("RGB", im.size)
    big.paste(im, (int(dx), int(dy)))
    return big


def zoom(im, k, cx=None, cy=None):
    if abs(k - 1) < 1e-3:
        return im
    w, h = im.size
    cx = w / 2 if cx is None else cx
    cy = h / 2 if cy is None else cy
    cw, ch = w / k, h / k
    cx = min(max(cx, cw / 2), w - cw / 2)
    cy = min(max(cy, ch / 2), h - ch / 2)
    box = (cx - cw / 2, cy - ch / 2, cx + cw / 2, cy + ch / 2)
    return im.resize((w, h), Image.BICUBIC, box=box)


def caption(im, text, age, y=430, size=118, color=(255, 255, 255), stroke=(0, 0, 0),
            hold=None, wobble=True):
    """Bold caption that pops in (130% -> 100% over 3 frames)."""
    if age < 0 or (hold is not None and age > hold):
        return im
    s = 1.3 - 0.3 * min(age / 3.0, 1.0)
    f = font(int(size * s))
    layer = Image.new("RGBA", im.size, (0, 0, 0, 0))
    d = ImageDraw.Draw(layer)
    rot = math.sin(age * 0.9) * 1.2 if wobble and age < 10 else 0
    tw = d.textlength(text, font=f)
    d.text(((im.width - tw) / 2, y - f.size / 2), text, font=f, fill=color + (255,),
           stroke_width=max(6, int(f.size * 0.09)), stroke_fill=stroke + (255,))
    if rot:
        layer = layer.rotate(rot, center=(im.width / 2, y), resample=Image.BICUBIC)
    base = im.convert("RGBA")
    base.alpha_composite(layer)
    return base.convert("RGB")


def glitch(im, amount, seed):
    """Horizontal slice displacement + RGB split."""
    if amount <= 0:
        return im
    rnd = random.Random(seed)
    a = np.asarray(im).copy()
    h = a.shape[0]
    for _ in range(int(6 + 18 * amount)):
        y0 = rnd.randrange(h)
        y1 = min(h, y0 + rnd.randrange(8, 90))
        a[y0:y1] = np.roll(a[y0:y1], rnd.randint(-int(120 * amount), int(120 * amount)) + 1, axis=1)
    out = Image.fromarray(a)
    return chroma(out, 14 * amount)


def encode(frame_dir, wav, out_mp4, fps=30):
    os.makedirs(os.path.dirname(out_mp4), exist_ok=True)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-framerate", str(fps),
                    "-i", os.path.join(frame_dir, "%04d.png"), "-i", wav,
                    "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-pix_fmt", "yuv420p",
                    "-profile:v", "high", "-movflags", "+faststart",
                    "-c:a", "aac", "-b:a", "192k", "-shortest", out_mp4], check=True)
