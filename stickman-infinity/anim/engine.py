"""Tiny 2D animation engine for the stick-figure film (skia-python).

World units are pixels of a 1920x1080 frame at camera zoom 1.
"""
import math
import random

import skia

W, H = 1920, 1080
FPS = 24
FONT_SUB = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"
FONT_TITLE = "/usr/share/fonts/opentype/bebas-neue/BebasNeue-Bold.otf"
FONT_UI = "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"
_tf = {}


def typeface(path):
    if path not in _tf:
        _tf[path] = skia.Typeface.MakeFromFile(path)
    return _tf[path]


def font(size, path=FONT_SUB):
    return skia.Font(typeface(path), size)


# ------------------------------------------------------------------ helpers
def clamp(v, a=0.0, b=1.0):
    return a if v < a else b if v > b else v


def ease(t):
    t = clamp(t)
    return t * t * (3 - 2 * t)


def ease_out(t):
    t = clamp(t)
    return 1 - (1 - t) ** 3


def ease_in(t):
    t = clamp(t)
    return t ** 3


def lerp(a, b, t):
    return a + (b - a) * t


def seg(t, a, b):
    """0..1 progress of t through [a, b]."""
    return clamp((t - a) / (b - a)) if b > a else float(t >= b)


def col(rgb, a=255):
    return skia.Color(int(rgb[0]), int(rgb[1]), int(rgb[2]), int(clamp(a / 255) * 255))


def paint(rgb=(20, 20, 20), a=255, stroke=None, blur=0, cap=True):
    p = skia.Paint(AntiAlias=True, Color=col(rgb, a))
    if stroke:
        p.setStyle(skia.Paint.kStroke_Style)
        p.setStrokeWidth(stroke)
        if cap:
            p.setStrokeCap(skia.Paint.kRound_Cap)
            p.setStrokeJoin(skia.Paint.kRound_Join)
    if blur:
        p.setMaskFilter(skia.MaskFilter.MakeBlur(skia.kNormal_BlurStyle, blur))
    return p


def rect(cv, x, y, w, h, rgb, a=255, r=0):
    p = paint(rgb, a)
    if r:
        cv.drawRoundRect(skia.Rect.MakeXYWH(x, y, w, h), r, r, p)
    else:
        cv.drawRect(skia.Rect.MakeXYWH(x, y, w, h), p)


def poly(cv, pts, rgb, a=255, stroke=None):
    path = skia.Path()
    path.moveTo(*pts[0])
    for p in pts[1:]:
        path.lineTo(*p)
    path.close()
    cv.drawPath(path, paint(rgb, a, stroke))


def gradient_bg(cv, top, bottom, y0=0, y1=H, x0=-4000, x1=6000):
    p = skia.Paint(Shader=skia.GradientShader.MakeLinear(
        points=[(0, y0), (0, y1)], colors=[col(top), col(bottom)]))
    cv.drawRect(skia.Rect.MakeLTRB(x0, y0, x1, y1), p)


def text(cv, s, x, y, size, rgb=(255, 255, 255), a=255, path=FONT_SUB, align="center",
         outline=0, outline_rgb=(0, 0, 0)):
    f = font(size, path)
    w = f.measureText(s)
    if align == "center":
        x -= w / 2
    elif align == "right":
        x -= w
    if outline:
        cv.drawString(s, x, y, f, paint(outline_rgb, a, stroke=outline))
    cv.drawString(s, x, y, f, paint(rgb, a))
    return w


def wrap(s, size, maxw, path=FONT_SUB):
    f = font(size, path)
    words, lines, cur = s.split(), [], ""
    for wd in words:
        t = (cur + " " + wd).strip()
        if f.measureText(t) > maxw and cur:
            lines.append(cur)
            cur = wd
        else:
            cur = t
    if cur:
        lines.append(cur)
    return lines


# ------------------------------------------------------------- stick figures
POSES = {
    # torso lean, head tilt, arms (upper from straight down, + forward; fore bend +),
    # legs (thigh from down, + forward; shin bend, - = knee bends back)
    "stand": dict(torso=0, head=0, ua_l=8, fa_l=8, ua_r=-8, fa_r=8, th_l=5, sh_l=0, th_r=-5, sh_r=0),
    "relax": dict(torso=-2, head=-4, ua_l=-14, fa_l=30, ua_r=-14, fa_r=30, th_l=6, sh_l=0, th_r=-6, sh_r=0),
    "pockets": dict(torso=-3, head=-3, ua_l=-12, fa_l=40, ua_r=-12, fa_r=40, th_l=8, sh_l=0, th_r=-6, sh_r=0),
    "slump": dict(torso=22, head=30, ua_l=6, fa_l=4, ua_r=2, fa_r=4, th_l=6, sh_l=-4, th_r=-4, sh_r=-4),
    "sit": dict(torso=-4, head=0, ua_l=30, fa_l=50, ua_r=30, fa_r=50, th_l=88, sh_l=-88, th_r=84, sh_r=-84),
    "sit_slump": dict(torso=24, head=34, ua_l=40, fa_l=60, ua_r=36, fa_r=60, th_l=88, sh_l=-88, th_r=84, sh_r=-84),
    "kneel": dict(torso=4, head=10, ua_l=6, fa_l=10, ua_r=4, fa_r=10, th_l=4, sh_l=-92, th_r=0, sh_r=-92),
    "bow": dict(torso=72, head=22, ua_l=40, fa_l=30, ua_r=36, fa_r=30, th_l=92, sh_l=-176, th_r=88, sh_r=-176),
    "punch": dict(torso=12, head=6, ua_l=60, fa_l=100, ua_r=90, fa_r=0, th_l=30, sh_l=-12, th_r=-26, sh_r=-6),
    "kick": dict(torso=-16, head=-6, ua_l=50, fa_l=80, ua_r=-30, fa_r=40, th_l=95, sh_l=0, th_r=-8, sh_r=0),
    "windup": dict(torso=-12, head=-4, ua_l=60, fa_l=20, ua_r=-150, fa_r=-40, th_l=24, sh_l=-6, th_r=-20, sh_r=-4),
    "throw": dict(torso=18, head=8, ua_l=-30, fa_l=20, ua_r=100, fa_r=0, th_l=28, sh_l=-10, th_r=-26, sh_r=-8),
    "cheer": dict(torso=-4, head=-12, ua_l=165, fa_l=8, ua_r=170, fa_r=8, th_l=10, sh_l=0, th_r=-10, sh_r=0),
    "peace": dict(torso=-2, head=-6, ua_l=8, fa_l=8, ua_r=140, fa_r=30, th_l=6, sh_l=0, th_r=-6, sh_r=0),
    "point": dict(torso=4, head=0, ua_l=6, fa_l=6, ua_r=95, fa_r=0, th_l=6, sh_l=0, th_r=-6, sh_r=0),
    "shock": dict(torso=-10, head=-10, ua_l=120, fa_l=60, ua_r=125, fa_r=60, th_l=10, sh_l=0, th_r=-14, sh_r=0),
    "cry": dict(torso=14, head=26, ua_l=40, fa_l=130, ua_r=44, fa_r=128, th_l=4, sh_l=0, th_r=-4, sh_r=0),
    "cry_kneel": dict(torso=18, head=28, ua_l=40, fa_l=130, ua_r=44, fa_r=128, th_l=4, sh_l=-92, th_r=0, sh_r=-92),
    "reach": dict(torso=8, head=4, ua_l=6, fa_l=6, ua_r=105, fa_r=10, th_l=10, sh_l=0, th_r=-8, sh_r=0),
    "pat": dict(torso=4, head=4, ua_l=6, fa_l=6, ua_r=125, fa_r=55, th_l=6, sh_l=0, th_r=-6, sh_r=0),
    "highfive": dict(torso=0, head=-4, ua_l=8, fa_l=8, ua_r=158, fa_r=6, th_l=8, sh_l=0, th_r=-8, sh_r=0),
    "strain": dict(torso=10, head=14, ua_l=40, fa_l=120, ua_r=40, fa_r=120, th_l=20, sh_l=-20, th_r=-20, sh_r=-14),
    "guard": dict(torso=6, head=2, ua_l=70, fa_l=110, ua_r=80, fa_r=100, th_l=26, sh_l=-14, th_r=-22, sh_r=-8),
    "brace": dict(torso=14, head=0, ua_l=95, fa_l=20, ua_r=100, fa_r=16, th_l=34, sh_l=-30, th_r=-34, sh_r=-6),
    "blast": dict(torso=8, head=0, ua_l=90, fa_l=0, ua_r=92, fa_r=0, th_l=30, sh_l=-14, th_r=-30, sh_r=-6),
    "fall": dict(torso=-35, head=-20, ua_l=150, fa_l=30, ua_r=-60, fa_r=30, th_l=40, sh_l=-30, th_r=10, sh_r=-50),
    "lie": dict(torso=0, head=0, ua_l=20, fa_l=10, ua_r=-10, fa_r=10, th_l=4, sh_l=0, th_r=-4, sh_r=0),
    "float": dict(torso=-6, head=-6, ua_l=30, fa_l=30, ua_r=-20, fa_r=30, th_l=20, sh_l=-30, th_r=-6, sh_r=-20),
    "run_fwd": dict(torso=16, head=4, ua_l=-60, fa_l=90, ua_r=60, fa_r=90, th_l=55, sh_l=-30, th_r=-30, sh_r=-80),
    "hug_self": dict(torso=10, head=18, ua_l=60, fa_l=120, ua_r=60, fa_r=118, th_l=4, sh_l=0, th_r=-4, sh_r=0),
    "phone": dict(torso=6, head=24, ua_l=40, fa_l=110, ua_r=36, fa_r=110, th_l=4, sh_l=0, th_r=-4, sh_r=0),
    "fist_down": dict(torso=10, head=10, ua_l=8, fa_l=8, ua_r=40, fa_r=70, th_l=6, sh_l=0, th_r=-6, sh_r=0),
}


def mix(a, b, t):
    return {k: lerp(a[k], b[k], t) for k in a}


def pose(name_a, name_b=None, t=0.0, **over):
    p = dict(POSES[name_a]) if isinstance(name_a, str) else dict(name_a)
    if name_b is not None:
        b = POSES[name_b] if isinstance(name_b, str) else name_b
        p = mix(p, b, ease(t))
    p.update(over)
    return p


def walk(phase, speed=1.0, run=False):
    s = math.sin(phase * 2 * math.pi)
    c = math.cos(phase * 2 * math.pi)
    amp = 34 if run else 24
    p = dict(POSES["stand"])
    p.update(torso=(14 if run else 4), head=(4 if run else 0),
             th_l=amp * s, sh_l=-(20 + 30 * max(0, -c)) if run else -18 * max(0, -c),
             th_r=-amp * s, sh_r=-(20 + 30 * max(0, c)) if run else -18 * max(0, c),
             ua_l=-amp * s * 0.9, fa_l=(80 if run else 20), ua_r=amp * s * 0.9, fa_r=(80 if run else 20))
    return p


SIZES = dict(head=19, neck=8, spine=72, ua=40, fa=38, th=50, sh=50)


def limb(o, ang_deg, length, facing):
    a = math.radians(ang_deg)
    return (o[0] + math.sin(a) * length * facing, o[1] + math.cos(a) * length)


class Fig:
    def __init__(self, color=(22, 22, 26), scale=1.0, kind="plain", width=7.5):
        self.color, self.scale, self.kind, self.width = color, scale, kind, width

    def joints(self, x, y, p, facing=1, rot=0.0, lift=0.0):
        """Returns joint dict in world coords. (x, y) = ground point under hips."""
        s = self.scale
        S = {k: v * s for k, v in SIZES.items()}
        hip = (0.0, 0.0)
        kl = limb(hip, p["th_l"], S["th"], facing)
        fl = limb(kl, p["th_l"] + p["sh_l"], S["sh"], facing)
        kr = limb(hip, p["th_r"], S["th"], facing)
        fr = limb(kr, p["th_r"] + p["sh_r"], S["sh"], facing)
        lowest = max(kl[1], fl[1], kr[1], fr[1])
        tor = math.radians(p["torso"])
        chest = (math.sin(tor) * S["spine"] * facing, -math.cos(tor) * S["spine"])
        hd = math.radians(p["torso"] + p["head"])
        neck = (chest[0] + math.sin(hd) * S["neck"] * facing, chest[1] - math.cos(hd) * S["neck"])
        head = (neck[0] + math.sin(hd) * S["head"] * facing, neck[1] - math.cos(hd) * S["head"])
        sh = (chest[0] - math.sin(tor) * 6 * s * facing, chest[1] + math.cos(tor) * 6 * s)
        el = limb(sh, p["ua_l"] + p["torso"] * 0.3, S["ua"], facing)
        hl = limb(el, p["ua_l"] + p["fa_l"] + p["torso"] * 0.3, S["fa"], facing)
        er = limb(sh, p["ua_r"] + p["torso"] * 0.3, S["ua"], facing)
        hr = limb(er, p["ua_r"] + p["fa_r"] + p["torso"] * 0.3, S["fa"], facing)
        J = dict(hip=hip, kl=kl, fl=fl, kr=kr, fr=fr, chest=chest, neck=neck, head=head, sh=sh,
                 el=el, hl=hl, er=er, hr=hr)
        cr, sr = math.cos(math.radians(rot)), math.sin(math.radians(rot))
        oy = y - lowest - lift
        out = {}
        for k, (jx, jy) in J.items():
            rx, ry = jx * cr - jy * sr, jx * sr + jy * cr
            out[k] = (x + rx, oy + ry)
        return out

    def draw(self, cv, x, y, p, facing=1, rot=0.0, lift=0.0, alpha=255, color=None, acc=None):
        J = self.joints(x, y, p, facing, rot, lift)
        c = color or self.color
        w = self.width * self.scale
        pt = paint(c, alpha, stroke=w)
        for a, b in (("hip", "kl"), ("kl", "fl"), ("hip", "kr"), ("kr", "fr"), ("hip", "chest"),
                     ("chest", "neck"), ("sh", "el"), ("el", "hl"), ("sh", "er"), ("er", "hr")):
            cv.drawLine(*J[a], *J[b], pt)
        hx, hy = J["head"]
        r = SIZES["head"] * self.scale
        cv.drawCircle(hx, hy, r, paint(c, alpha))
        acc = acc or self.kind
        s = self.scale
        if acc == "cap":       # Ken: orange cap
            cv.drawArc(skia.Rect.MakeXYWH(hx - r * 1.05, hy - r * 1.1, r * 2.1, r * 1.6), 180, 180, True,
                       paint((240, 130, 30), alpha))
            cv.drawLine(hx, hy - r * 0.35, hx + r * 1.9 * facing, hy - r * 0.25, paint((240, 130, 30), alpha, stroke=6 * s))
        elif acc == "mom":     # bun + apron
            cv.drawCircle(hx - r * 0.9 * facing, hy - r * 0.6, r * 0.55, paint(c, alpha))
            ch, hp = J["chest"], J["hip"]
            poly(cv, [(ch[0] - 14 * s, ch[1] + 22 * s), (ch[0] + 14 * s, ch[1] + 22 * s),
                      (hp[0] + 22 * s, hp[1] + 26 * s), (hp[0] - 22 * s, hp[1] + 26 * s)], (235, 225, 200), alpha)
        elif acc == "ribbon":  # Mio: red ribbon
            bx, by = hx - r * 0.7 * facing, hy - r * 0.8
            poly(cv, [(bx, by), (bx - 14 * s, by - 10 * s), (bx - 14 * s, by + 10 * s)], (220, 30, 40), alpha)
            poly(cv, [(bx, by), (bx + 14 * s, by - 10 * s), (bx + 14 * s, by + 10 * s)], (220, 30, 40), alpha)
        elif acc == "spiky":   # bullies
            for k in range(5):
                a = math.radians(-60 + k * 30)
                cv.drawLine(hx + math.sin(a) * r, hy - math.cos(a) * r, hx + math.sin(a) * r * 1.6,
                            hy - math.cos(a) * r * 1.6, paint(c, alpha, stroke=5 * s))
        elif acc == "glasses":
            for d in (-0.35, 0.45):
                cv.drawCircle(hx + r * d * facing + r * 0.2 * facing, hy - 2, r * 0.32,
                              paint((250, 250, 250), alpha, stroke=3))
        elif acc == "suit":    # news anchor tie
            ch = J["chest"]
            poly(cv, [(ch[0], ch[1] + 8), (ch[0] - 6, ch[1] + 30), (ch[0], ch[1] + 40), (ch[0] + 6, ch[1] + 30)],
                 (180, 30, 40), alpha)
        return J


def infinity_ring(cv, cx, cy, r, t, strength=1.0, flicker=0.0, seed=0):
    """Sora's Infinity: faint ring + slowly orbiting arcs. flicker 0..1 makes it stutter."""
    if strength <= 0:
        return
    rnd = random.Random(int(t * 24) * 7 + seed)
    if flicker and rnd.random() < flicker * 0.6:
        strength *= rnd.uniform(0.0, 0.35)
    a = 255 * strength
    cv.drawCircle(cx, cy, r, paint((120, 200, 255), a * 0.18, stroke=10, blur=8))
    cv.drawCircle(cx, cy, r, paint((190, 230, 255), a * 0.45, stroke=2))
    for k in range(3):
        start = (t * 40 + k * 120) % 360
        cv.drawArc(skia.Rect.MakeXYWH(cx - r, cy - r, 2 * r, 2 * r), start, 40, False,
                   paint((210, 240, 255), a * 0.7, stroke=3))


def ripple(cv, x, y, age, strength=1.0, color=(170, 225, 255)):
    """Contact ripple where something is stopped by Infinity (age in seconds)."""
    for k in range(3):
        a = age - k * 0.08
        if a < 0 or a > 0.6:
            continue
        rr = 10 + a * 160
        cv.drawCircle(x, y, rr, paint(color, 255 * strength * (1 - a / 0.6), stroke=4 - k))


def rain(cv, t, seed=1, n=420, color=(200, 210, 230), alpha=150, ring=None, x0=0, x1=W, y0=-60, y1=H,
         speed=1500, length=26, wind=-0.15):
    """ring = (cx, cy, r): drops that reach the ring stop on its surface."""
    rnd = random.Random(seed)
    p = paint(color, alpha, stroke=2)
    dots = paint((220, 235, 255), 220)
    for i in range(n):
        x = rnd.uniform(x0, x1)
        ph = rnd.random()
        v = speed * rnd.uniform(0.8, 1.2)
        span = y1 - y0
        y = y0 + ((ph * span + v * t) % span)
        xx = x + wind * (y - y0)
        if ring:
            cx, cy, r = ring
            dx = xx - cx
            if abs(dx) < r:
                ystop = cy - math.sqrt(r * r - dx * dx)
                if y > ystop:
                    if y < cy + r:   # parked on the dome
                        cv.drawCircle(xx, ystop, 2.6, dots)
                    continue
        cv.drawLine(xx, y, xx + wind * length, y - length, p)


def flash(cv, amount, rgb=(255, 255, 255)):
    if amount > 0:
        cv.drawRect(skia.Rect.MakeLTRB(-10, -10, W + 10, H + 10), paint(rgb, 255 * clamp(amount)))


def vignette(cv, strength=0.55):
    p = skia.Paint(Shader=skia.GradientShader.MakeRadial(
        center=(W / 2, H / 2), radius=W * 0.75,
        colors=[col((0, 0, 0), 0), col((0, 0, 0), 255 * strength)], positions=[0.55, 1.0]))
    cv.drawRect(skia.Rect.MakeLTRB(0, 0, W, H), p)


def letterbox(cv, k):
    if k > 0:
        h = 110 * k
        rect(cv, 0, 0, W, h, (0, 0, 0))
        rect(cv, 0, H - h, W, h, (0, 0, 0))


def subtitle(cv, s, age, dur):
    """Burned-in English subtitle (bottom centre)."""
    a = 255 * min(clamp(age / 0.15), clamp((dur - age) / 0.15))
    lines = wrap(s, 46, 1500)
    y = H - 70 - (len(lines) - 1) * 58
    for ln in lines:
        text(cv, ln, W / 2, y, 46, (255, 255, 255), a, outline=9, outline_rgb=(0, 0, 0))
        y += 58


def card(cv, s, age, dur, size=78, y=H / 2, rgb=(240, 240, 240), path=FONT_SUB):
    a = 255 * min(clamp(age / 0.5), clamp((dur - age) / 0.5))
    text(cv, s, W / 2, y + size * 0.35, size, rgb, a, path=path)


# ------------------------------------------------------------------- props
def building(cv, x, w, h, ground, rgb=(60, 64, 76), win=(255, 220, 140), lit=0.3, seed=0, broken=0.0,
             win_rgb_off=(40, 44, 54)):
    rnd = random.Random(seed)
    top = ground - h
    if broken:
        pts = [(x, ground), (x, top + h * 0.2)]
        n = 6
        for k in range(n + 1):
            pts.append((x + w * k / n, top + rnd.uniform(0, h * broken)))
        pts += [(x + w, ground)]
        poly(cv, pts, rgb)
    else:
        rect(cv, x, top, w, h, rgb)
    cols = max(1, int(w // 34))
    rows = max(1, int(h // 42))
    for i in range(cols):
        for j in range(rows):
            wx = x + 12 + i * (w - 18) / cols
            wy = top + 16 + j * 42
            if broken and wy < top + h * broken:
                continue
            on = rnd.random() < lit
            rect(cv, wx, wy, 14, 20, win if on else win_rgb_off)


def kaiju(cv, x, ground, scale, t, facing=-1, eye=1.0, rgb=(18, 16, 22), mouth=0.0, arm=0.0, lean=0.0):
    """Big silhouette monster. (x, ground) = feet centre."""
    s = scale
    sw = math.sin(t * 1.3) * 6 * s
    cv.save()
    cv.translate(x, ground)
    cv.rotate(lean)
    cv.scale(facing * s, s)
    p = paint(rgb)
    body = skia.Path()
    body.moveTo(-120, 0)
    body.cubicTo(-150, -200, -120, -420 + sw, -40, -520 + sw)
    body.cubicTo(0, -600 + sw, 90, -600 + sw, 120, -520 + sw)
    body.cubicTo(160, -420, 170, -200, 130, 0)
    body.close()
    cv.drawPath(body, p)
    for k in range(7):  # back spikes
        bx = -120 + k * 14
        by = -180 - k * 52 + sw
        poly(cv, [(bx - 20, by + 10), (bx - 70, by - 25 - k * 4), (bx + 8, by - 10)], rgb)
    # tail
    tail = skia.Path()
    tail.moveTo(-110, -60)
    tail.cubicTo(-260, -40 + sw, -360, 20, -420, -20 + sw * 2)
    tail.lineTo(-380, 10)
    tail.cubicTo(-300, 40, -200, 40, -100, 0)
    tail.close()
    cv.drawPath(tail, p)
    # head + jaw
    jaw = 30 * mouth
    poly(cv, [(40, -500 + sw), (210, -470 + sw), (230, -440 + sw), (60, -430 + sw)], rgb)
    poly(cv, [(60, -430 + sw), (220, -430 + sw + jaw), (200, -405 + sw + jaw), (50, -400 + sw)], rgb)
    if mouth > 0.05:
        poly(cv, [(70, -432 + sw), (215, -438 + sw + jaw * 0.5), (70, -412 + sw)], (255, 80, 40), 200 * mouth)
    # arms
    a = math.radians(-20 + 110 * arm)
    ex, ey = 110 + math.sin(a) * 120, -330 + sw + math.cos(a) * 120
    cv.drawLine(100, -360 + sw, ex, ey, paint(rgb, stroke=46))
    for c in (-1, 0, 1):
        cv.drawLine(ex, ey, ex + math.sin(a + c * 0.4) * 60, ey + math.cos(a + c * 0.4) * 60, paint(rgb, stroke=12))
    # legs
    for lx in (-70, 60):
        cv.drawLine(lx, -120, lx + 10, 0, paint(rgb, stroke=70))
    if eye > 0:
        cv.drawCircle(150, -470 + sw, 12, paint((255, 40, 30), 255 * eye))
        cv.drawCircle(150, -470 + sw, 26, paint((255, 40, 30), 120 * eye, blur=12))
    cv.restore()
