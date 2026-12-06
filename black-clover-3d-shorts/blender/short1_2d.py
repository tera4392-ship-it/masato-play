"""Short 1: draws the flat '2D anime' frames shown inside the phone screen.

Animated on twos-ish (12 drawings per second) for a hand-drawn feel. The
swordsman is an original stand-in silhouette; swap in your own 2D render.
    python3 short1_2d.py OUT_DIR
"""
import math
import os
import random
import sys

from PIL import Image, ImageDraw, ImageFilter

W, H = 540, 1150            # matches the phone screen aspect (0.68 x 1.45)
FRAMES = 360
PURPLE = (123, 44, 255)
DEEP = (40, 10, 80)


def bg(d, k):
    img = Image.new("RGB", (W, H), (8, 4, 16))
    dr = ImageDraw.Draw(img)
    for r in range(700, 0, -20):
        t = r / 700
        c = tuple(int(DEEP[i] * (1 - t) * 1.6 + 8) for i in range(3))
        dr.ellipse((W / 2 - r, H * 0.55 - r, W / 2 + r, H * 0.55 + r), fill=c)
    rnd = random.Random(d)
    for _ in range(36):  # speed lines
        a = rnd.uniform(0, 2 * math.pi)
        r0 = rnd.uniform(330, 420)
        cx, cy = W / 2, H * 0.55
        dr.line((cx + math.cos(a) * r0, cy + math.sin(a) * r0,
                 cx + math.cos(a) * 900, cy + math.sin(a) * 900),
                fill=(60, 30, 110), width=rnd.choice([1, 2, 3]))
    return img


def flame(dr, cx, cy, rnd, scale, color):
    for _ in range(26):
        a = rnd.uniform(-math.pi, 0) if rnd.random() < 0.8 else rnd.uniform(0, math.pi)
        L = rnd.uniform(60, 200) * scale
        bx, by = cx + math.cos(a) * 110 * scale, cy + math.sin(a) * 230 * scale
        tip = (bx + math.cos(a) * L * 0.4, by - L)
        w = rnd.uniform(14, 34) * scale
        dr.polygon([(bx - w, by), tip, (bx + w, by)], fill=color)


def figure(dr, pose, eye):
    """pose 0 = idle (hand on hilt), 1 = iaido crouch with blade drawn."""
    cx, base = W / 2, H * 0.86
    crouch = 40 * pose
    ol = (235, 225, 255)
    coat = (18, 14, 26)
    # legs
    dr.polygon([(cx - 70, base - 330 + crouch), (cx - 120 - 40 * pose, base),
                (cx - 70 - 40 * pose, base), (cx - 10, base - 280 + crouch)],
               fill=coat, outline=ol, width=4)
    dr.polygon([(cx + 70, base - 330 + crouch), (cx + 120 + 30 * pose, base),
                (cx + 70 + 30 * pose, base), (cx + 10, base - 280 + crouch)],
               fill=coat, outline=ol, width=4)
    # torso / coat
    top = base - 620 + crouch
    dr.polygon([(cx - 95, top + 70), (cx + 95, top + 70), (cx + 120, base - 300 + crouch),
                (cx - 120, base - 300 + crouch)], fill=coat, outline=ol, width=5)
    # head + spiky hair + headband
    hx, hy = cx + 6 * pose, top + 10
    dr.ellipse((hx - 52, hy - 62, hx + 52, hy + 52), fill=(210, 170, 140), outline=ol, width=4)
    spikes = [(-60, -10), (-75, -55), (-40, -95), (0, -110), (40, -98), (78, -60), (62, -10)]
    pts = [(hx + x, hy + y) for x, y in spikes]
    dr.polygon(pts + [(hx + 50, hy - 30), (hx - 50, hy - 30)], fill=(15, 12, 18), outline=ol)
    dr.rectangle((hx - 54, hy - 36, hx + 54, hy - 22), fill=(235, 235, 235))
    # eyes: narrow slits, glint when charging
    for s in (-1, 1):
        ex = hx + s * 20
        dr.line((ex - 12, hy + 2, ex + 12, hy - 2 * s), fill=(20, 10, 20), width=5)
        if eye:
            dr.ellipse((ex - 6, hy - 6, ex + 6, hy + 6), fill=(255, 255, 255))
    # sword
    hilt = (cx + 90, base - 330 + crouch)
    if pose == 0:
        dr.line((hilt[0] - 10, hilt[1] - 30, hilt[0] - 190, hilt[1] + 110),
                fill=(30, 30, 40), width=16)            # sheath
        dr.line((hilt[0] - 10, hilt[1] - 30, hilt[0] + 40, hilt[1] - 70), fill=ol, width=10)
        arm_end = (hilt[0] + 30, hilt[1] - 60)
    else:
        tip = (hilt[0] - 330, hilt[1] - 230)
        dr.line((hilt[0] + 20, hilt[1] + 10, *tip), fill=(240, 240, 255), width=9)
        dr.line((hilt[0] + 20, hilt[1] + 10, hilt[0] + 70, hilt[1] + 50), fill=ol, width=11)
        arm_end = (hilt[0] + 50, hilt[1] + 30)
    dr.line((cx + 80, top + 100, *arm_end), fill=coat, width=36)
    dr.line((cx + 80, top + 100, *arm_end), fill=ol, width=4)


def main(out):
    os.makedirs(out, exist_ok=True)
    for f in range(FRAMES):
        d = int(f * 12 / 30)                 # drawing number (12 per second)
        ff = min(f, 119) if f < 330 else 0       # loop tail shows the opening drawing
        pose = 0 if ff < 55 else 1
        charge = max(0.0, (ff - 55) / 60)
        img = bg(d, ff)
        aura = Image.new("RGBA", (W, H), (0, 0, 0, 0))
        ad = ImageDraw.Draw(aura)
        rnd = random.Random(d * 7 + 1)
        scale = 1.0 + charge * 0.6
        flame(ad, W / 2, H * 0.6, rnd, scale, PURPLE + (220,))
        flame(ad, W / 2, H * 0.62, random.Random(d * 7 + 2), scale * 0.8, (10, 0, 20, 255))
        aura = aura.filter(ImageFilter.GaussianBlur(2))
        img.paste(aura, (0, 0), aura)
        dr = ImageDraw.Draw(img)
        figure(dr, pose, eye=ff >= 92)
        if ff >= 90:                         # screen darkens before the slash
            k = min(1.0, (ff - 90) / 20) * 0.65
            dark = Image.new("RGB", (W, H), (0, 0, 0))
            img = Image.blend(img, dark, k)
            if ff >= 92:
                ImageDraw.Draw(img)
                figure_eye = ImageDraw.Draw(img)
                hx, hy = W / 2 + 6, H * 0.86 - 620 + 40 + 10
                for s in (-1, 1):
                    figure_eye.ellipse((hx + s * 20 - 7, hy - 7, hx + s * 20 + 7, hy + 7),
                                       fill=(255, 240, 255))
        img.save(f"{out}/{f + 1:04d}.png")


if __name__ == "__main__":
    main(sys.argv[1])
