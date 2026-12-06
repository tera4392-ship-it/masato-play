"""Short 3: phone-screen frames (a generic vertical-video feed UI, then the
Anti-Magic glitch, Wi-Fi bars dropping out and a dead black screen).
    python3 short3_phone.py OUT_DIR
"""
import math
import os
import random
import sys

from PIL import Image, ImageDraw, ImageFont

W, H = 450, 960
N = 360
GLITCH0, DEAD, BACK = 240, 268, 348
FONT = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"


def wifi(d, x, y, bars, col=(255, 255, 255)):
    for i in range(3):
        r = 10 + i * 9
        c = col if i < bars else (90, 90, 90)
        d.arc((x - r, y - r, x + r, y + r), 225, 315, fill=c, width=5)
    d.ellipse((x - 4, y - 4, x + 4, y + 4), fill=col if bars > 0 else (90, 90, 90))


def feed(f):
    """A generic short-video feed: gradient 'video', side buttons, caption bars."""
    t = f / 30
    img = Image.new("RGB", (W, H))
    d = ImageDraw.Draw(img)
    for y in range(0, H, 6):
        k = y / H
        hue = 0.5 + 0.5 * math.sin(t * 1.3 + k * 3)
        d.rectangle((0, y, W, y + 6), fill=(int(40 + 120 * hue), int(30 + 60 * k), int(120 + 100 * (1 - hue))))
    cx, cy = W / 2 + 60 * math.sin(t * 2), H * 0.45 + 40 * math.cos(t * 1.6)
    d.ellipse((cx - 90, cy - 90, cx + 90, cy + 90), fill=(255, 210, 120))
    for i in range(4):  # side buttons
        y = H * 0.5 + i * 90
        d.ellipse((W - 78, y, W - 26, y + 52), fill=(245, 245, 245))
    d.rounded_rectangle((24, H - 150, W - 140, H - 125), 8, fill=(240, 240, 240))
    d.rounded_rectangle((24, H - 110, W - 200, H - 88), 8, fill=(200, 200, 200))
    d.rectangle((0, 0, W, 44), fill=(0, 0, 0))
    f_ = ImageFont.truetype(FONT, 22)
    d.text((22, 9), "9:41", font=f_, fill=(255, 255, 255))
    return img, d


def main(out):
    os.makedirs(out, exist_ok=True)
    for f in range(N):
        g = f if f < BACK else f - BACK
        if f < GLITCH0 or f >= BACK:
            img, d = feed(g)
            wifi(d, W - 110, 30, 3)
            d.rectangle((W - 70, 16, W - 26, 36), outline=(255, 255, 255), width=3)
            d.rectangle((W - 66, 20, W - 34, 32), fill=(255, 255, 255))
        elif f < DEAD:
            k = (f - GLITCH0) / (DEAD - GLITCH0)
            img, d = feed(g)
            bars = 3 - int(k * 4)
            rnd = random.Random(f)
            px = img.load()
            # tearing + colour bleed
            for _ in range(int(8 + 30 * k)):
                y0 = rnd.randrange(H)
                h = rnd.randrange(4, 60)
                sh = rnd.randint(-120, 120)
                band = img.crop((0, y0, W, min(H, y0 + h)))
                img.paste(band, (sh, y0))
            d = ImageDraw.Draw(img)
            d.rectangle((0, 0, W, 44), fill=(0, 0, 0))
            wifi(d, W - 110, 30, max(bars, 0), (255, 80, 80) if bars <= 0 else (255, 255, 255))
            if bars <= 1:
                f_ = ImageFont.truetype(FONT, 30)
                msg = "NO CONNECTION"
                tw = d.textlength(msg, font=f_)
                d.rounded_rectangle(((W - tw) / 2 - 20, H / 2 - 40, (W + tw) / 2 + 20, H / 2 + 20), 12,
                                    fill=(20, 20, 20))
                d.text(((W - tw) / 2, H / 2 - 30), msg, font=f_, fill=(255, 90, 90))
            if k > 0.75:
                dark = Image.new("RGB", (W, H))
                img = Image.blend(img, dark, (k - 0.75) * 4)
            del px
        else:
            img = Image.new("RGB", (W, H), (0, 0, 0))
        img.save(f"{out}/{f + 1:04d}.png")


if __name__ == "__main__":
    main(sys.argv[1])
