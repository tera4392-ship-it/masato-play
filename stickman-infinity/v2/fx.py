"""White stick figures with readable faces, plus the attention effects
(zoom punches, speed lines, impact frames, pop stickers, emotes, grading)."""
import math
import os
import random
import sys

import skia

sys.path.insert(0, os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "anim"))
from engine import (FONT_TITLE, FONT_UI, FONT_SUB, H, W, Fig, clamp, ease, ease_out, infinity_ring, lerp,  # noqa
                    paint, poly, rect, text)

OUT = (26, 26, 32)          # outline
WHITE = (250, 250, 252)

# ------------------------------------------------------------------- faces
FACES = {
    #            eyes      brows(-angry .. +worried)  mouth
    "neutral": ("dot", 0.0, "flat"),
    "happy": ("arc", 0.15, "smile"),
    "grin": ("arc", 0.1, "grin"),
    "smug": ("half", -0.25, "smirk"),
    "shock": ("wide", 0.7, "o"),
    "huh": ("dot", 0.45, "wavy"),
    "sad": ("dot", 0.8, "frown"),
    "cry": ("shut", 0.9, "wail"),
    "teary": ("dot", 0.9, "wobble"),
    "angry": ("dot", -0.8, "teeth"),
    "mad_cry": ("shut", -0.6, "wail"),
    "determined": ("dot", -0.5, "flat"),
    "strain": ("x", -0.6, "teeth"),
    "empty": ("half", 0.0, "flat"),
    "soft": ("arc", 0.5, "small"),
    "sleep": ("shut", 0.0, "small"),
    "scared": ("wide", 0.9, "wobble"),
}


def face(cv, hx, hy, R, facing, expr, alpha=255, look=0.0, t=0.0):
    eyes, brow, mouth = FACES.get(expr, FACES["neutral"])
    ink = paint(OUT, alpha)
    st = lambda w: paint(OUT, alpha, stroke=w)  # noqa: E731
    cx = hx + facing * R * (0.18 + 0.1 * look)
    ey = hy - R * 0.12
    sep = R * 0.36
    blink = (t * 0.37) % 1 < 0.035 and eyes in ("dot", "wide")
    for k, ex in enumerate((cx - sep, cx + sep)):
        if blink:
            cv.drawLine(ex - R * 0.12, ey, ex + R * 0.12, ey, st(R * 0.08))
        elif eyes == "dot":
            cv.drawOval(skia.Rect.MakeXYWH(ex - R * 0.085, ey - R * 0.14, R * 0.17, R * 0.28), ink)
        elif eyes == "wide":
            cv.drawCircle(ex, ey, R * 0.2, paint(WHITE, alpha))
            cv.drawCircle(ex, ey, R * 0.2, st(R * 0.06))
            cv.drawCircle(ex, ey, R * 0.06, ink)
        elif eyes == "arc":
            cv.drawArc(skia.Rect.MakeXYWH(ex - R * 0.15, ey - R * 0.05, R * 0.3, R * 0.26), 180, 180, False,
                       st(R * 0.08))
        elif eyes == "half":
            cv.drawLine(ex - R * 0.16, ey - R * 0.02, ex + R * 0.16, ey - R * 0.02, st(R * 0.07))
            cv.drawArc(skia.Rect.MakeXYWH(ex - R * 0.12, ey - R * 0.12, R * 0.24, R * 0.24), 0, 180, True, ink)
        elif eyes == "shut":
            cv.drawArc(skia.Rect.MakeXYWH(ex - R * 0.15, ey - R * 0.18, R * 0.3, R * 0.26), 20, 140, False,
                       st(R * 0.08))
        elif eyes == "x":
            s = 1 if k == 0 else -1
            cv.drawLine(ex - R * 0.13, ey - R * 0.12 * s, ex + R * 0.13, ey, st(R * 0.08))
            cv.drawLine(ex + R * 0.13, ey, ex - R * 0.13, ey + R * 0.12 * s, st(R * 0.08))
        # brows: positive = worried (inner end up), negative = angry (inner end down)
        inner = 1 if (ex > cx) else -1
        bx0, bx1 = ex - R * 0.16 * inner, ex + R * 0.16 * inner
        by = ey - R * 0.33
        cv.drawLine(bx0, by + R * 0.08 * brow, bx1, by - R * 0.14 * brow, st(R * 0.075))
    my = hy + R * 0.42
    mw = R * 0.32
    if mouth == "flat":
        cv.drawLine(cx - mw * 0.6, my, cx + mw * 0.6, my, st(R * 0.07))
    elif mouth == "smile":
        cv.drawArc(skia.Rect.MakeXYWH(cx - mw, my - mw * 0.9, mw * 2, mw * 1.3), 20, 140, False, st(R * 0.08))
    elif mouth == "small":
        cv.drawArc(skia.Rect.MakeXYWH(cx - mw * 0.5, my - mw * 0.6, mw, mw * 0.8), 30, 120, False, st(R * 0.07))
    elif mouth == "grin":
        path = skia.Path()
        path.moveTo(cx - mw, my - mw * 0.2)
        path.quadTo(cx, my + mw * 1.4, cx + mw, my - mw * 0.2)
        path.close()
        cv.drawPath(path, ink)
    elif mouth == "smirk":
        cv.drawLine(cx - mw * 0.5, my + mw * 0.1, cx + mw * 0.6 * facing, my - mw * 0.15, st(R * 0.07))
    elif mouth == "o":
        cv.drawOval(skia.Rect.MakeXYWH(cx - mw * 0.35, my - mw * 0.3, mw * 0.7, mw * 0.9), ink)
    elif mouth == "wavy":
        p = skia.Path()
        p.moveTo(cx - mw * 0.6, my)
        p.cubicTo(cx - mw * 0.2, my - mw * 0.3, cx + mw * 0.2, my + mw * 0.3, cx + mw * 0.6, my)
        cv.drawPath(p, st(R * 0.07))
    elif mouth == "frown":
        cv.drawArc(skia.Rect.MakeXYWH(cx - mw * 0.7, my - mw * 0.1, mw * 1.4, mw * 0.9), 200, 140, False,
                   st(R * 0.08))
    elif mouth == "wobble":
        p = skia.Path()
        p.moveTo(cx - mw * 0.6, my + mw * 0.1)
        for i in range(1, 5):
            p.lineTo(cx - mw * 0.6 + i * mw * 0.3, my + (mw * 0.12 if i % 2 else -mw * 0.12))
        cv.drawPath(p, st(R * 0.06))
    elif mouth == "teeth":
        rect(cv, cx - mw * 0.7, my - mw * 0.25, mw * 1.4, mw * 0.5, WHITE, alpha)
        cv.drawRect(skia.Rect.MakeXYWH(cx - mw * 0.7, my - mw * 0.25, mw * 1.4, mw * 0.5), st(R * 0.06))
        cv.drawLine(cx - mw * 0.7, my, cx + mw * 0.7, my, st(R * 0.04))
    elif mouth == "wail":
        cv.drawOval(skia.Rect.MakeXYWH(cx - mw * 0.55, my - mw * 0.35, mw * 1.1, mw * 0.8), ink)
    if expr in ("cry", "mad_cry", "teary"):
        k = (t * 3) % 1
        for ex in (cx - sep, cx + sep):
            if expr == "teary":
                cv.drawCircle(ex + R * 0.05, ey + R * 0.2 + k * R * 0.5, R * 0.07, paint((90, 170, 240), alpha * (1 - k)))
            else:
                cv.drawLine(ex, ey + R * 0.1, ex + R * 0.05, ey + R * 0.9, paint((90, 170, 240), alpha * 0.9, stroke=R * 0.1))


class WFig(Fig):
    """White-bodied stick figure with a big expressive head."""

    def __init__(self, scale=1.0, kind="plain", body=WHITE, line=OUT, width=7.5, head_k=1.55):
        super().__init__(color=body, scale=scale, kind=kind, width=width)
        self.line, self.head_k = line, head_k

    def draw(self, cv, x, y, p, facing=1, rot=0.0, lift=0.0, alpha=255, expr="neutral", t=0.0, look=0.0,
             color=None, acc=None, blood=0.0, blush=0.0):
        J = self.joints(x, y, p, facing, rot, lift)
        s = self.scale
        w = self.width * s
        bones = (("hip", "kl"), ("kl", "fl"), ("hip", "kr"), ("kr", "fr"), ("hip", "chest"),
                 ("chest", "neck"), ("sh", "el"), ("el", "hl"), ("sh", "er"), ("er", "hr"))
        body = color or self.color
        po = paint(self.line, alpha, stroke=w + 6 * s)
        pi = paint(body, alpha, stroke=w)
        for a, b in bones:
            cv.drawLine(*J[a], *J[b], po)
        for a, b in bones:
            cv.drawLine(*J[a], *J[b], pi)
        R = 19 * s * self.head_k
        nx, ny = J["neck"]
        hx0, hy0 = J["head"]
        dx, dy = hx0 - nx, hy0 - ny
        L = math.hypot(dx, dy) or 1
        hx, hy = nx + dx / L * R * 0.92, ny + dy / L * R * 0.92
        J["head"] = (hx, hy)
        J["R"] = R
        self._accessory(cv, J, hx, hy, R, facing, alpha, acc or self.kind, back=True)
        cv.drawCircle(hx, hy, R, paint(body, alpha))
        cv.drawCircle(hx, hy, R, paint(self.line, alpha, stroke=4.5 * s))
        if blush:
            for d in (-0.42, 0.62):
                cv.drawOval(skia.Rect.MakeXYWH(hx + facing * R * d - R * 0.17, hy + R * 0.12, R * 0.34, R * 0.16),
                            paint((255, 140, 150), alpha * blush * 0.8))
        face(cv, hx, hy, R, facing, expr, alpha, look, t)
        if blood > 0:
            bx = hx + facing * R * 0.25
            cv.drawLine(bx, hy + R * 0.25, bx, hy + R * 0.25 + R * 0.6 * blood, paint((210, 20, 30), alpha, stroke=R * 0.09))
        self._accessory(cv, J, hx, hy, R, facing, alpha, acc or self.kind, back=False)
        return J

    def _accessory(self, cv, J, hx, hy, R, f, alpha, kind, back):
        s = self.scale
        ol = paint(self.line, alpha, stroke=3.5 * s)
        if kind == "cap" and not back:          # Ken
            r = skia.Rect.MakeXYWH(hx - R * 1.04, hy - R * 1.08, R * 2.08, R * 1.5)
            cv.drawArc(r, 180, 180, True, paint((245, 135, 35), alpha))
            cv.drawArc(r, 180, 180, True, ol)
            cv.drawLine(hx, hy - R * 0.33, hx + R * 1.7 * f, hy - R * 0.3, paint((245, 135, 35), alpha, stroke=7 * s))
        elif kind == "mom" and back:
            cv.drawCircle(hx - R * 0.85 * f, hy - R * 0.55, R * 0.5, paint((90, 70, 60), alpha))
        elif kind == "mom" and not back:
            cv.drawArc(skia.Rect.MakeXYWH(hx - R * 1.02, hy - R * 1.05, R * 2.04, R * 1.3), 185, 170, True,
                       paint((90, 70, 60), alpha))
            ch, hp = J["chest"], J["hip"]
            poly(cv, [(ch[0] - 14 * s, ch[1] + 20 * s), (ch[0] + 14 * s, ch[1] + 20 * s),
                      (hp[0] + 22 * s, hp[1] + 24 * s), (hp[0] - 22 * s, hp[1] + 24 * s)], (240, 200, 120), alpha)
        elif kind == "ribbon" and not back:     # Mio
            bx, by = hx - R * 0.6 * f, hy - R * 0.85
            for sgn in (-1, 1):
                poly(cv, [(bx, by), (bx + sgn * 16 * s, by - 11 * s), (bx + sgn * 16 * s, by + 11 * s)], (225, 35, 50), alpha)
        elif kind == "ribbon" and back:
            for sgn in (-1, 1):
                cv.drawLine(hx - R * 0.95 * f, hy - R * 0.2, hx - R * 1.15 * f, hy + R * 0.9, paint((60, 45, 40), alpha, stroke=9 * s))
        elif kind == "spiky" and back:          # bullies
            for k in range(6):
                a = math.radians(-75 + k * 30)
                poly(cv, [(hx + math.sin(a - 0.25) * R * 0.9, hy - math.cos(a - 0.25) * R * 0.9),
                          (hx + math.sin(a) * R * 1.5, hy - math.cos(a) * R * 1.5),
                          (hx + math.sin(a + 0.25) * R * 0.9, hy - math.cos(a + 0.25) * R * 0.9)], (250, 200, 50), alpha)
                cv.drawLine(hx + math.sin(a) * R * 0.9, hy - math.cos(a) * R * 0.9, hx + math.sin(a) * R * 1.5, hy - math.cos(a) * R * 1.5, ol)
        elif kind == "glasses" and not back:
            for d in (-0.18, 0.54):
                cv.drawCircle(hx + R * d * f, hy - R * 0.12, R * 0.24, ol)
        elif kind == "suit" and not back:
            ch = J["chest"]
            poly(cv, [(ch[0], ch[1] + 8), (ch[0] - 7, ch[1] + 32), (ch[0], ch[1] + 44), (ch[0] + 7, ch[1] + 32)],
                 (190, 30, 40), alpha)
        elif kind == "hair" and back:           # Sora: messy fringe
            for k in range(5):
                a = math.radians(-70 + k * 32)
                poly(cv, [(hx + math.sin(a - 0.3) * R * 0.95, hy - math.cos(a - 0.3) * R * 0.95),
                          (hx + math.sin(a + 0.1) * R * 1.32 - f * 6, hy - math.cos(a + 0.1) * R * 1.32),
                          (hx + math.sin(a + 0.3) * R * 0.95, hy - math.cos(a + 0.3) * R * 0.95)], OUT, alpha)


# ------------------------------------------------------------------ camera
def cam(cv, zoom=1.0, fx=W / 2, fy=H / 2, rot=0.0, dx=0.0, dy=0.0):
    cv.translate(fx + dx, fy + dy)
    if rot:
        cv.rotate(rot)
    cv.scale(zoom, zoom)
    cv.translate(-fx, -fy)


def punch(t, t0, amt=0.12, decay=7.0):
    """Zoom kick that decays after t0."""
    if t < t0:
        return 0.0
    return amt * math.exp(-(t - t0) * decay)


def shake_xy(t, amp, seed=1):
    if amp <= 0.2:
        return 0.0, 0.0
    r = random.Random(int(t * 48) + seed)
    return r.uniform(-amp, amp), r.uniform(-amp, amp)


def shake_amt(t, hits, amp=26, decay=6.0):
    return sum(amp * math.exp(-(t - h) * decay) for h in hits if t >= h)


# ----------------------------------------------------------------- effects
def speedlines(cv, cx, cy, t, a=1.0, rgb=(255, 255, 255), n=60, inner=360, seed=4):
    if a <= 0:
        return
    rnd = random.Random(int(t * 16) + seed)
    for i in range(n):
        ang = rnd.uniform(0, math.tau)
        r0 = inner * rnd.uniform(0.8, 1.4)
        wdt = rnd.uniform(0.006, 0.02)
        p = skia.Path()
        p.moveTo(cx + math.cos(ang) * r0, cy + math.sin(ang) * r0)
        p.lineTo(cx + math.cos(ang - wdt) * 2400, cy + math.sin(ang - wdt) * 2400)
        p.lineTo(cx + math.cos(ang + wdt) * 2400, cy + math.sin(ang + wdt) * 2400)
        p.close()
        cv.drawPath(p, paint(rgb, 200 * a))


def hlines(cv, t, a=1.0, rgb=(255, 255, 255), seed=2, y0=0, y1=H):
    """Horizontal motion streaks (dash / whip)."""
    if a <= 0:
        return
    rnd = random.Random(int(t * 24) + seed)
    for i in range(26):
        y = rnd.uniform(y0, y1)
        x = rnd.uniform(-200, W)
        rect(cv, x, y, rnd.uniform(200, 700), rnd.uniform(2, 6), rgb, 170 * a)


def impact(cv, t, t0, dur=0.1):
    """Two-frame manga impact: black frame with white burst."""
    if t0 <= t < t0 + dur:
        rect(cv, -50, -50, W + 100, H + 100, (10, 10, 12))
        return True
    return False


def shockwave(cv, x, y, age, rgb=(255, 255, 255), size=700, life=0.5, w=14):
    if 0 <= age < life:
        k = ease_out(age / life)
        cv.drawCircle(x, y, 40 + size * k, paint(rgb, 255 * (1 - k), stroke=w * (1 - k) + 2))


def burst(cv, x, y, age, rgb=(255, 230, 120), n=12, size=180, life=0.35):
    if 0 <= age < life:
        k = age / life
        for i in range(n):
            a = i * math.tau / n
            r0, r1 = size * 0.3 + size * k, size * 0.6 + size * 1.2 * k
            cv.drawLine(x + math.cos(a) * r0, y + math.sin(a) * r0, x + math.cos(a) * r1, y + math.sin(a) * r1,
                        paint(rgb, 255 * (1 - k), stroke=8 * (1 - k) + 2))


def blip(cv, x, y, age, rgb=(140, 210, 255)):
    """Teleport: ring collapses to a point, then sparkles."""
    if 0 <= age < 0.35:
        k = age / 0.35
        cv.drawCircle(x, y, 150 * (1 - k) + 6, paint(rgb, 255 * (1 - k * 0.5), stroke=7))
        for i in range(8):
            a = i * 0.785 + age * 4
            rr = 40 + 160 * k
            cv.drawCircle(x + math.cos(a) * rr, y + math.sin(a) * rr, 6 * (1 - k) + 1, paint((255, 255, 255), 255 * (1 - k)))


def sticker(cv, s, x, y, age, size=96, rgb=(255, 214, 40), rot=-6, life=2.2, outline=(20, 20, 24), sub=None,
            sub_rgb=(255, 255, 255)):
    """Bouncy pop-in caption sticker."""
    if not (0 <= age < life):
        return
    if age < 0.25:
        k = ease_out(age / 0.25)
        sc = 0.3 + 0.95 * k
    elif age < 0.38:
        sc = 1.25 - 0.25 * ease((age - 0.25) / 0.13)
    else:
        sc = 1.0
    a = 255 * clamp((life - age) / 0.2)
    cv.save()
    cv.translate(x, y)
    cv.rotate(rot + math.sin(age * 5) * 1.5)
    cv.scale(sc, sc)
    text(cv, s, 6, 6 + size * 0.35, size, (0, 0, 0), a * 0.4, path=FONT_TITLE)
    text(cv, s, 0, size * 0.35, size, rgb, a, path=FONT_TITLE, outline=12, outline_rgb=outline)
    if sub:
        text(cv, sub, 0, size * 0.35 + size * 0.55, size * 0.42, sub_rgb, a, path=FONT_SUB, outline=8,
             outline_rgb=outline)
    cv.restore()


def emote(cv, kind, x, y, age, s=1.0, life=1.6):
    """Manga marks over a head: '!', '?', '!?', sweat, vein, sparkle, zzz, gloom."""
    if not (0 <= age < life):
        return
    pop = 0.6 + 0.4 * ease_out(clamp(age / 0.15)) + 0.15 * math.exp(-age * 9) * math.sin(age * 40)
    a = 255 * clamp((life - age) / 0.2)
    cv.save()
    cv.translate(x, y - 10 * ease_out(clamp(age / 0.15)))
    cv.scale(pop * s, pop * s)
    if kind in ("!", "?", "!?", "?!", "!!"):
        text(cv, kind, 0, 30, 110, (240, 50, 40) if "!" in kind else (40, 120, 230), a, path=FONT_TITLE,
             outline=10, outline_rgb=(255, 255, 255))
    elif kind == "sweat":
        p = skia.Path()
        p.moveTo(0, -30)
        p.cubicTo(18, 0, 22, 18, 0, 26)
        p.cubicTo(-22, 18, -18, 0, 0, -30)
        cv.translate(0, age * 30)
        cv.drawPath(p, paint((120, 190, 245), a))
        cv.drawPath(p, paint(OUT, a, stroke=3))
    elif kind == "vein":
        for sx, sy in ((1, 1), (-1, 1), (1, -1), (-1, -1)):
            cv.drawArc(skia.Rect.MakeXYWH(sx * 6 - 16 + sx * 10, sy * 6 - 16 + sy * 10, 32, 32),
                       {(1, 1): 180, (-1, 1): 270, (1, -1): 90, (-1, -1): 0}[(sx, sy)], 90, False,
                       paint((230, 40, 40), a, stroke=7))
    elif kind == "sparkle":
        for i, (ox, oy, r) in enumerate(((0, 0, 30), (40, -30, 16), (-36, -20, 12))):
            rr = r * (0.7 + 0.3 * math.sin(age * 10 + i))
            poly(cv, [(ox, oy - rr), (ox + rr * 0.25, oy - rr * 0.25), (ox + rr, oy), (ox + rr * 0.25, oy + rr * 0.25),
                      (ox, oy + rr), (ox - rr * 0.25, oy + rr * 0.25), (ox - rr, oy), (ox - rr * 0.25, oy - rr * 0.25)],
                 (255, 220, 60), a)
    elif kind == "zzz":
        for i in range(3):
            text(cv, "z", i * 22, -i * 26 - (age * 20) % 20, 40 + i * 8, (80, 80, 100), a, path=FONT_TITLE)
    elif kind == "gloom":
        for i in range(5):
            x0 = -50 + i * 25
            cv.drawLine(x0, -10, x0, 50 + (i % 2) * 20, paint((90, 80, 140), a * 0.8, stroke=5))
    elif kind == "music":
        text(cv, "♪", math.sin(age * 6) * 10, -age * 40, 70, (60, 60, 80), a, path=FONT_SUB)
    cv.restore()


def arrow_label(cv, s, tx, ty, age, size=72, rgb=(255, 214, 40)):
    """Freeze-frame callout: arrow pointing at (tx, ty) with a label."""
    if age < 0:
        return
    k = ease_out(clamp(age / 0.2))
    lx, ly = tx + 260, ty - 200
    cv.drawLine(lerp(lx - 40, tx + 40, 0), lerp(ly + 30, ty, 0), lerp(lx - 40, tx + 40, k), lerp(ly + 30, ty, k),
                paint((255, 255, 255), 255, stroke=10))
    if k > 0.9:
        poly(cv, [(tx + 40, ty), (tx + 80, ty - 6), (tx + 56, ty - 38)], (255, 255, 255))
    sticker(cv, s, lx + 120, ly, age, size, rgb, rot=-4, life=99)


def grade_layer(cv, kind):
    """Call before drawing a shot; returns True if a layer was pushed (restore after)."""
    if not kind:
        return False
    if kind == "cold":
        m = [0.33, 0.45, 0.12, 0, -6,
             0.30, 0.48, 0.14, 0, -4,
             0.32, 0.46, 0.30, 0, 8,
             0, 0, 0, 1, 0]
    elif kind == "gray":
        m = [0.26, 0.6, 0.1, 0, -10] * 3 + [0, 0, 0, 1, 0]
    elif kind == "warm":
        m = [1.05, 0.05, 0, 0, 10, 0, 1.0, 0, 0, 4, 0, 0, 0.9, 0, -6, 0, 0, 0, 1, 0]
    elif kind == "pop":
        s = 1.25
        lr, lg, lb = 0.2126, 0.7152, 0.0722
        m = [lr * (1 - s) + s, lg * (1 - s), lb * (1 - s), 0, 0,
             lr * (1 - s), lg * (1 - s) + s, lb * (1 - s), 0, 0,
             lr * (1 - s), lg * (1 - s), lb * (1 - s) + s, 0, 0,
             0, 0, 0, 1, 0]
    else:
        return False
    m = [v / 255 if i % 5 == 4 else v for i, v in enumerate(m)]
    cv.saveLayer(None, skia.Paint(ColorFilter=skia.ColorFilters.Matrix(m)))
    return True


def ring(cv, J, t, strength=1.0, flicker=0.0, r=None, scale=1.5):
    cx = J["chest"][0] * 0.5 + J["hip"][0] * 0.5
    cy = J["chest"][1] * 0.5 + J["hip"][1] * 0.5 - 14
    r = r or 185 * scale / 1.5
    infinity_ring(cv, cx, cy, r, t, strength, flicker)
    return cx, cy, r


def contact(cv, x, y, age, strength=1.0):
    """Where Infinity stops something: soft blue bloom (no ping)."""
    if 0 <= age < 0.5:
        k = age / 0.5
        cv.drawCircle(x, y, 30 + 70 * k, paint((150, 215, 255), 200 * (1 - k) * strength, blur=10))
        cv.drawCircle(x, y, 20 + 90 * ease_out(k), paint((210, 240, 255), 230 * (1 - k) * strength, stroke=4))
