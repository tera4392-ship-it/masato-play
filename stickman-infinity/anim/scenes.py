"""UNTOUCHABLE — every scene of the film, with its subtitle cues.

Each scene: SC(duration, cues)(draw_fn). draw_fn(cv, t, d) draws one frame at
local time t (seconds) of a scene lasting d seconds.
Cue = (t0, t1, who, en, ja). who=None is narration; who="SCREEN" marks text
already drawn inside the picture (not burned again; CC files only).
"""
import math
import random

import skia

from engine import (FONT_TITLE, FONT_UI, H, W, Fig, building, clamp, ease, ease_in, ease_out, flash,
                    gradient_bg, infinity_ring, kaiju, lerp, paint, poly, pose, rain, rect, ripple, seg,
                    text, vignette, walk)

SCENES = []


def SC(dur, cues=(), sfx=()):
    def deco(fn):
        SCENES.append(dict(name=fn.__name__, dur=dur, fn=fn, cues=list(cues), sfx=list(sfx)))
        return fn
    return deco


INK = (24, 24, 28)
PAPER = (238, 234, 226)
NIGHT_INK = (215, 220, 232)
GROUND = 900
S = 1.5                      # character scale
SORA = Fig(scale=S)
KEN = Fig(scale=S, kind="cap")
MOM = Fig(scale=S * 0.95, kind="mom")
MIO = Fig(scale=S * 0.62, kind="ribbon")
BULLY = Fig(scale=S, kind="spiky")
TEACH = Fig(scale=S, kind="glasses")
CROWD = Fig(scale=S * 0.8)


def sora(cv, x, y, p, t, facing=1, ring=1.0, flicker=0.0, color=INK, rot=0.0, lift=0.0, fig=SORA, blood=0.0):
    J = fig.draw(cv, x, y, p, facing, rot=rot, lift=lift, color=color)
    if blood > 0:
        hx, hy = J["head"]
        r = 19 * fig.scale
        cv.drawLine(hx + r * 0.55 * facing, hy + r * 0.2, hx + r * 0.6 * facing, hy + r * 0.2 + 26 * blood,
                    paint((200, 20, 30), 255, stroke=4))
    cx, cy = J["chest"][0] * 0.5 + J["hip"][0] * 0.5, J["chest"][1] * 0.5 + J["hip"][1] * 0.5 - 10
    infinity_ring(cv, cx, cy, 175 * fig.scale / 1.5, t, ring, flicker)
    return J, (cx, cy, 175 * fig.scale / 1.5)


def pop(cv, x, y, age, rgb=(150, 210, 255)):
    """Teleport burst."""
    if 0 <= age < 0.45:
        k = age / 0.45
        cv.drawCircle(x, y, 20 + 160 * k, paint(rgb, 255 * (1 - k), stroke=6))
        for i in range(10):
            a = i * 0.628 + 0.3
            r0, r1 = 40 + 140 * k, 80 + 200 * k
            cv.drawLine(x + math.cos(a) * r0, y + math.sin(a) * r0, x + math.cos(a) * r1, y + math.sin(a) * r1,
                        paint(rgb, 255 * (1 - k), stroke=4))


def shake(cv, t, amp, seed=1):
    if amp > 0:
        r = random.Random(int(t * 48) + seed)
        cv.translate(r.uniform(-amp, amp), r.uniform(-amp, amp))


def ground_line(cv, y=GROUND, rgb=INK, a=255):
    cv.drawLine(-200, y, W + 200, y, paint(rgb, a, stroke=4))


def chair(cv, x, facing=1, rgb=(110, 80, 50), y=GROUND):
    """Chair whose seat sits under a 'sit' pose figure drawn at (x, y)."""
    seat = y - 74
    rect(cv, x - 50, seat + 6, 100, 12, rgb)
    rect(cv, x - 44, seat + 18, 10, y - seat - 18, rgb)
    rect(cv, x + 34, seat + 18, 10, y - seat - 18, rgb)
    bx = x - 50 * facing
    rect(cv, bx - 5, seat - 120, 10, 126, rgb)


def stone(cv, x, y, r=12, rgb=(110, 104, 98)):
    poly(cv, [(x - r, y), (x - r * 0.4, y - r * 0.9), (x + r * 0.7, y - r * 0.7), (x + r, y + r * 0.2),
              (x + r * 0.2, y + r * 0.9), (x - r * 0.8, y + r * 0.6)], rgb)


def bubble_text(cv, s, x, y, size=34, rgb=INK):
    text(cv, s, x, y, size, rgb, path=FONT_UI)


# ------------------------------------------------------------ backgrounds
def bg_ruins(cv, t, push=0.0):
    gradient_bg(cv, (40, 46, 62), (88, 94, 110))
    rnd = random.Random(3)
    x = -100
    while x < W + 100:
        w = rnd.uniform(140, 260)
        building(cv, x, w, rnd.uniform(260, 620), GROUND, rgb=(52, 56, 70), lit=0.0, seed=int(x),
                 broken=rnd.uniform(0.2, 0.6), win_rgb_off=(42, 46, 58))
        x += w + rnd.uniform(10, 60)
    rect(cv, -200, GROUND, W + 400, H - GROUND + 50, (60, 62, 72))
    for i in range(14):  # rubble
        rx = rnd.uniform(0, W)
        stone(cv, rx, GROUND + rnd.uniform(10, 120), rnd.uniform(14, 40), (74, 76, 86))


def bg_room(cv, night=False):
    wall = (226, 220, 206) if not night else (52, 56, 76)
    rect(cv, -200, -100, W + 400, GROUND + 100, wall)
    rect(cv, -200, GROUND, W + 400, H, (196, 176, 150) if not night else (40, 40, 54))
    # window
    rect(cv, 1180, 170, 420, 330, (170, 210, 240) if not night else (20, 26, 52))
    cv.drawRect(skia.Rect.MakeXYWH(1180, 170, 420, 330), paint(INK, 255, stroke=8, cap=False))
    cv.drawLine(1390, 170, 1390, 500, paint(INK, 255, stroke=6))
    # bed
    rect(cv, 200, 760, 700, 140, (120, 140, 190) if not night else (60, 70, 100), r=14)
    rect(cv, 210, 720, 180, 60, (245, 245, 245) if not night else (150, 150, 170), r=20)
    rect(cv, 180, 640, 26, 260, INK)
    # desk
    rect(cv, 1150, 700, 420, 22, INK)
    rect(cv, 1170, 722, 18, 178, INK)
    rect(cv, 1530, 722, 18, 178, INK)


def clock(cv, x, y, r, hh, mm, ss=None):
    cv.drawCircle(x, y, r, paint((250, 250, 250)))
    cv.drawCircle(x, y, r, paint(INK, 255, stroke=6))
    for k in range(12):
        a = k * math.pi / 6
        cv.drawLine(x + math.sin(a) * r * 0.82, y - math.cos(a) * r * 0.82, x + math.sin(a) * r * 0.92,
                    y - math.cos(a) * r * 0.92, paint(INK, 255, stroke=4))
    ah = (hh % 12 + mm / 60) * math.pi / 6
    am = mm * math.pi / 30
    cv.drawLine(x, y, x + math.sin(ah) * r * 0.5, y - math.cos(ah) * r * 0.5, paint(INK, 255, stroke=8))
    cv.drawLine(x, y, x + math.sin(am) * r * 0.78, y - math.cos(am) * r * 0.78, paint(INK, 255, stroke=5))
    if ss is not None:
        a = ss * math.pi / 30
        cv.drawLine(x, y, x + math.sin(a) * r * 0.85, y - math.cos(a) * r * 0.85, paint((210, 40, 40), 255, stroke=3))


def bg_class(cv, quake=0.0, window_fn=None, t=0.0):
    rect(cv, -200, -100, W + 400, GROUND + 100, (214, 222, 214))
    rect(cv, -200, GROUND, W + 400, H, (170, 150, 120))
    rect(cv, 140, 160, 760, 360, (40, 70, 60))                    # blackboard
    cv.drawRect(skia.Rect.MakeXYWH(140, 160, 760, 360), paint((120, 90, 60), 255, stroke=14, cap=False))
    for i, ln in enumerate(("x² + 2x - 8 = 0", "(x + 4)(x - 2) = 0")):
        text(cv, ln, 300 + i * 40, 280 + i * 90, 48, (230, 230, 220), 200, path=FONT_UI, align="left")
    rect(cv, 1150, 150, 600, 380, (176, 214, 240))                # window
    if window_fn:
        cv.save()
        cv.clipRect(skia.Rect.MakeXYWH(1150, 150, 600, 380))
        window_fn(cv, t)
        cv.restore()
    cv.drawRect(skia.Rect.MakeXYWH(1150, 150, 600, 380), paint(INK, 255, stroke=10, cap=False))
    cv.drawLine(1450, 150, 1450, 530, paint(INK, 255, stroke=8))
    for dx in (300, 800, 1300):                                    # desks
        rect(cv, dx, 780, 260, 16, (150, 110, 70))
        rect(cv, dx + 20, 796, 14, 104, (120, 90, 60))
        rect(cv, dx + 226, 796, 14, 104, (120, 90, 60))


def bg_hall(cv):
    rect(cv, -200, -100, W + 400, GROUND + 100, (220, 214, 200))
    rect(cv, -200, GROUND, W + 400, H, (150, 140, 128))
    for i in range(12):
        x = -60 + i * 175
        rect(cv, x, 380, 160, 520, (120, 150, 170))
        cv.drawRect(skia.Rect.MakeXYWH(x, 380, 160, 520), paint(INK, 255, stroke=4, cap=False))
        for k in range(3):
            rect(cv, x + 50, 420 + k * 16, 60, 6, INK)


def bg_gym(cv):
    rect(cv, -200, -100, W + 400, GROUND + 100, (232, 216, 186))
    rect(cv, -200, GROUND, W + 400, H, (206, 168, 110))
    for i in range(9):
        cv.drawLine(-200 + i * 300, 0, -200 + i * 300, GROUND, paint((200, 182, 150), 255, stroke=6))
    cv.drawLine(W / 2, GROUND, W / 2, H, paint((250, 250, 250), 255, stroke=8))


def bg_street(cv, night=False, rainy=False, t=0.0, scroll=0.0):
    if night:
        gradient_bg(cv, (18, 22, 40), (54, 58, 80))
    elif rainy:
        gradient_bg(cv, (120, 128, 140), (170, 174, 180))
    else:
        gradient_bg(cv, (150, 200, 240), (230, 236, 240))
    rnd = random.Random(11)
    x = -300 - scroll % 1200
    for i in range(14):
        w = rnd.uniform(160, 280)
        h = rnd.uniform(300, 620)
        building(cv, x, w, h, GROUND - 40, rgb=(90, 98, 116) if not night else (40, 44, 60),
                 lit=0.5 if night else 0.15, seed=i, win=(255, 220, 140) if night else (200, 220, 240),
                 win_rgb_off=(70, 76, 92) if not night else (30, 34, 46))
        x += w + rnd.uniform(20, 60)
    rect(cv, -400, GROUND - 40, W + 800, 40, (150, 150, 150) if not night else (60, 62, 74))
    rect(cv, -400, GROUND, W + 800, H, (70, 72, 78) if not night else (30, 32, 40))
    for i in range(10):
        rect(cv, -200 + i * 260 - scroll % 260, GROUND + 80, 140, 12, (230, 230, 230), 200)


def bg_dining(cv, night=True):
    rect(cv, -200, -100, W + 400, GROUND + 100, (210, 186, 150) if night else (230, 214, 190))
    rect(cv, -200, GROUND, W + 400, H, (150, 116, 80))
    cv.drawCircle(W / 2, 120, 60, paint((255, 230, 170), 180, blur=30))
    cv.drawLine(W / 2, 0, W / 2, 90, paint(INK, 255, stroke=4))
    poly(cv, [(W / 2 - 70, 140), (W / 2 + 70, 140), (W / 2 + 40, 90), (W / 2 - 40, 90)], INK)
    rect(cv, 620, 720, 680, 22, (110, 70, 40))
    rect(cv, 660, 742, 20, 158, (90, 60, 34))
    rect(cv, 1240, 742, 20, 158, (90, 60, 34))
    for bx in (800, 1100):
        cv.drawOval(skia.Rect.MakeXYWH(bx - 50, 700, 100, 26), paint((245, 245, 245)))


def city_skyline(cv, ground, t, lit=0.25, gone=(), dust=0.0, seed=5, night=False):
    rnd = random.Random(seed)
    x = -300
    i = 0
    while x < W + 300:
        w = rnd.uniform(120, 220)
        h = rnd.uniform(240, 560)
        if i not in gone:
            building(cv, x, w, h, ground, rgb=(96, 104, 124) if not night else (40, 44, 58),
                     lit=lit, seed=i + seed * 100, win=(255, 225, 150),
                     win_rgb_off=(80, 88, 104) if not night else (32, 36, 48))
        elif dust > 0:
            cv.drawCircle(x + w / 2, ground - 60, 160 * dust + 40, paint((200, 196, 186), 220 * (1 - dust * 0.6), blur=30))
        x += w + rnd.uniform(10, 40)
        i += 1


def bg_tv(cv, inner_fn, t, chyron, sub=""):
    rect(cv, -200, -100, W + 400, H + 200, (60, 50, 44))
    rect(cv, 260, 110, 1400, 800, (18, 18, 20), r=24)
    cv.save()
    cv.clipRect(skia.Rect.MakeXYWH(300, 150, 1320, 720))
    inner_fn(cv, t)
    rect(cv, 300, 740, 1320, 130, (170, 20, 30))
    rect(cv, 300, 740, 220, 130, (250, 250, 250))
    text(cv, "BREAKING", 410, 822, 44, (170, 20, 30), path=FONT_TITLE)
    text(cv, chyron, 550, 830, 62, (255, 255, 255), path=FONT_TITLE, align="left")
    if sub:
        rect(cv, 300, 690, 1320, 50, (20, 20, 24), 220)
        text(cv, sub, 320, 727, 30, (230, 230, 230), path=FONT_UI, align="left")
    cv.restore()
    rect(cv, 900, 910, 120, 60, (18, 18, 20))


def news_anchor(cv, t):
    gradient_bg(cv, (40, 60, 110), (20, 30, 60))
    for i in range(8):
        cv.drawLine(300 + i * 180, 150, 300 + i * 180, 900, paint((60, 90, 150), 120, stroke=2))
    rect(cv, 600, 560, 720, 200, (30, 40, 70))
    Fig(color=(235, 235, 240), scale=1.4, kind="suit").draw(cv, 960, 700, pose("stand", head=math.sin(t * 3) * 4, ua_r=30, fa_r=60))
    rect(cv, 600, 560, 720, 200, (30, 40, 70))


def shelter(cv, x, ground, w=520, h=430, people=True, label="EVACUATION SHELTER", t=0.0, alpha=255):
    rect(cv, x, ground - h, w, h, (150, 140, 124), alpha)
    rect(cv, x + w / 2 - 70, ground - 150, 140, 150, (70, 60, 50), alpha)
    rect(cv, x + 30, ground - h + 30, w - 60, 70, (40, 120, 60), alpha)
    text(cv, label, x + w / 2, ground - h + 82, 46, (255, 255, 255), alpha, path=FONT_TITLE)
    for i in range(4):
        wx = x + 40 + i * (w - 80) / 4
        rect(cv, wx, ground - h + 140, 80, 90, (250, 230, 170), alpha)
        if people:
            Fig(scale=0.45).draw(cv, wx + 40, ground - h + 230, pose("stand", ua_r=150 if i % 2 else -8), alpha=alpha)


# ================================================================ PROLOGUE
@SC(30, cues=[
    (3.0, 7.0, None, "Nothing could ever touch me.", "僕には、何も触れられなかった。"),
    (8.5, 11.5, None, "Not the rain.", "雨も。"),
    (13.0, 16.0, None, "Not a fist.", "拳も。"),
    (18.0, 23.5, None, "Not anyone's hand.", "…誰の手も。"),
], sfx=[(0, "rain_bed", 30), (18.0, "ripple", 1)])
def p1_ruins(cv, t, d):
    z = 1 + 0.12 * ease(t / d)
    cv.save()
    cv.translate(W / 2, H / 2)
    cv.scale(z, z)
    cv.translate(-W / 2, -H / 2)
    bg_ruins(cv, t)
    for i, x in enumerate((260, 380, 1560, 1700)):
        CROWD.draw(cv, x, GROUND + 20, pose("stand", head=-6), facing=1 if x < W / 2 else -1, color=(30, 32, 40))
    # a small hand reaching, stopped
    reach = ease(seg(t, 15.5, 18.0))
    MIO.draw(cv, 760, GROUND + 10, pose("stand", "reach", reach), facing=1, color=(30, 32, 40), acc="none")
    J, ring = sora(cv, W / 2, GROUND, pose("slump", head=20), t, facing=-1, color=(18, 18, 22))
    if t > 18.0:
        ripple(cv, ring[0] - ring[2] * 0.9, ring[1] - 30, (t - 18.0) % 1.6)
    rain(cv, t, seed=2, n=520, ring=ring, alpha=140)
    cv.restore()
    vignette(cv, 0.6)


@SC(10, cues=[(1.5, 9.0, "SCREEN", "UNTOUCHABLE", "UNTOUCHABLE（触れられない僕）")], sfx=[(0.8, "theme", 1)])
def p3_title(cv, t, d):
    cv.clear(skia.Color(6, 8, 14))
    k = ease(seg(t, 0.8, 3.0)) * (1 - ease(seg(t, 8.4, 10)))
    infinity_ring(cv, W / 2, H / 2 - 20, 260, t, k)
    text(cv, "UNTOUCHABLE", W / 2, H / 2 + 40, 170, (235, 240, 250), 255 * k, path=FONT_TITLE)


# ================================================================ ACT 1
@SC(15, cues=[
    (1.0, 4.5, None, "It started on a Tuesday.", "始まりは、ある火曜日だった。"),
    (8.5, 13.5, None, "One morning, nothing could reach me anymore.", "その朝から、何も僕に届かなくなった。"),
], sfx=[(0, "room_bed", 15), (5.2, "glass_knock", 1), (5.6, "ripple", 1)])
def a1_morning(cv, t, d):
    bg_room(cv)
    clock(cv, 1630, 300, 70, 7, 10 + int(t))
    # Sora sits on bed edge, knocks a glass off the desk
    p = pose("sit", "sit", 0, head=10 + 6 * math.sin(t))
    if t > 4.6:
        p = pose("sit", "reach", seg(t, 4.6, 5.0))
    sx = 820
    J, ring = sora(cv, sx, 760 + 77, p, t, facing=1, lift=0)
    # glass + water flying toward face, frozen
    gx, gy = 1180, 700
    if t < 5.2:
        rect(cv, gx, gy - 50, 34, 50, (180, 220, 240), 200)
    else:
        k = ease_out(seg(t, 5.2, 5.55))
        hx, hy = J["head"]
        stop = (hx + 70, hy + 10)
        cx = lerp(gx + 17, stop[0], k)
        cy = lerp(gy - 25, stop[1], k)
        for i in range(14):
            a = i * 0.45
            cv.drawCircle(cx + math.cos(a) * (10 + i * 3) * k, cy + math.sin(a) * (8 + i * 2) * k, 7 - i * 0.3,
                          paint((120, 180, 230), 220))
        rect(cv, cx - 17, cy - 25, 34, 50, (180, 220, 240), 200)
        if t > 5.5:
            ripple(cv, stop[0] - 10, stop[1], t - 5.5)
            text(cv, "?", hx - 10, hy - 50, 60, INK, 255 * seg(t, 6, 6.4), path=FONT_TITLE)


@SC(13, cues=[
    (0.5, 3.8, None, "I tried to turn it off.", "止めようとした。"),
    (5.0, 8.4, None, "It never turned off. Not once.", "一度も、止まらなかった。"),
    (9.6, 12.6, None, "So I stopped trying.", "だから、諦めた。"),
], sfx=[(0, "room_bed", 13), (1.0, "strain", 1), (5.5, "strain", 1)])
def a1_strain(cv, t, d):
    bg_room(cv)
    trying = t < 9.0
    wob = math.sin(t * 40) * 3 if trying else 0
    p = pose("strain", head=14 + wob) if trying else pose("strain", "relax", seg(t, 9.0, 9.8))
    J, ring = sora(cv, W / 2 + wob, GROUND, p, t, facing=1, ring=1.0 + 0.3 * math.sin(t * 20) * trying)
    if trying:
        for k in range(6):
            a = k * 1.05 + t * 2
            hx, hy = J["head"]
            cv.drawLine(hx + math.cos(a) * 40, hy + math.sin(a) * 40, hx + math.cos(a) * 60, hy + math.sin(a) * 60,
                        paint(INK, 160, stroke=3))
    else:
        text(cv, "...", J["head"][0] + 60, J["head"][1] - 40, 60, INK, 255 * seg(t, 10, 10.5), path=FONT_TITLE)


@SC(17, cues=[
    (11.5, 14.5, "TEACHER", "...How?", "…どうやって？"),
], sfx=[(0, "room_bed", 4.0), (3.2, "teleport", 1), (4.0, "class_bed", 13), (8.9, "teleport", 1), (10.2, "bell", 1)])
def a1_teleport(cv, t, d):
    if t < 4.0:
        bg_room(cv)
        clock(cv, W / 2, 380, 220, 8, 29)
        text(cv, "8:29", W / 2, 720, 110, (200, 30, 30), path=FONT_TITLE)
        if t < 3.2:
            sora(cv, 400, GROUND, pose("pockets", head=-8 + math.sin(t * 2) * 3), t, facing=1)
        pop(cv, 400, GROUND - 160, t - 3.2)
        return
    tt = t - 4.0
    bg_class(cv)
    clock(cv, 1000, 110, 60, 8, 29, ss=min(59, 52 + int(tt * 1.4)))
    turn = seg(tt, 6.0, 6.3) - seg(tt, 6.6, 6.9) + seg(tt, 7.1, 7.3)
    TEACH.draw(cv, 620, GROUND, pose("point", "stand", turn, head=-10 * turn), facing=-1 if turn < 0.5 else 1)
    if tt > 4.9:
        chair(cv, 1560, facing=-1)
        sora(cv, 1560, GROUND, pose("sit", head=-5, ua_r=70, fa_r=40), tt, facing=-1)
        pop(cv, 1560, GROUND - 200, tt - 4.9)
    else:
        chair(cv, 1560, facing=-1)
    if tt > 6.2:
        text(cv, "!?", 560, 470, 70, (200, 30, 30), 255 * seg(tt, 6.2, 6.4), path=FONT_TITLE)


@SC(20, cues=[
    (1.0, 3.5, "BULLY", "Hey. Hero boy.", "おい、ヒーロー気取り。"),
    (11.0, 14.0, "BULLY", "Why can't I hit him?!", "なんで当たらねえんだよ！"),
    (16.0, 18.5, "SORA", "You done?", "…もういい？"),
], sfx=[(0, "hall_bed", 20), (4.2, "stop_hit", 1), (5.6, "stop_hit", 1), (6.6, "stop_hit", 1), (7.4, "stop_hit", 1),
        (8.3, "stop_hit", 1), (9.0, "stop_hit", 1), (9.6, "stop_hit", 1), (10.2, "stop_hit", 1)])
def a1_bullies(cv, t, d):
    bg_hall(cv)
    J, ring = sora(cv, W / 2 + 120, GROUND, pose("pockets", head=-6), t, facing=-1)
    cx, cy, r = ring
    hits = [4.2, 5.6, 6.6, 7.4, 8.3, 9.0, 9.6, 10.2]
    for i, bx in enumerate((W / 2 - 330, W / 2 - 520, W / 2 + 560)):
        face = 1 if bx < W / 2 else -1
        local = [h for h in hits if (hits.index(h) % 3) == i]
        p = pose("stand", head=-4)
        for h in local:
            if h - 0.3 <= t < h + 0.4:
                p = pose("punch" if i != 1 else "kick")
        if t > 12.5:
            p = pose("stand", "sit_slump", seg(t, 12.5, 13.5))
        dx = 0 if t < 3.8 else (cx - face * (r + 150) - bx) * ease(seg(t, 3.0, 4.0))
        BULLY.draw(cv, bx + dx, GROUND, p, facing=face, lift=0)
    for h in hits:
        if h <= t < h + 0.7:
            side = -1 if hits.index(h) % 3 != 2 else 1
            ripple(cv, cx + side * r * 0.95, cy - 40, t - h)


@SC(15, cues=[
    (9.5, 12.5, "KEN", "That's so unfair, man!", "ずりーよ、それ！"),
], sfx=[(0, "gym_bed", 15), (2.0, "whistle", 1), (3.0, "stop_hit", 1), (3.5, "stop_hit", 1), (4.1, "stop_hit", 1),
        (4.6, "stop_hit", 1), (5.1, "stop_hit", 1), (6.0, "thud", 1)])
def a1_dodgeball(cv, t, d):
    bg_gym(cv)
    J, ring = sora(cv, 1450, GROUND, pose("pockets", head=-4), t, facing=-1)
    cx, cy, r = ring
    for i, x in enumerate((200, 360, 520, 680)):
        throwing = 2.6 + i * 0.5
        p = pose("windup", "throw", seg(t, throwing - 0.3, throwing)) if t < throwing + 0.6 else pose("shock")
        CROWD.draw(cv, x, GROUND, p, facing=1)
    for i in range(5):
        t0 = 2.7 + i * 0.5
        if t < t0:
            continue
        k = seg(t, t0, t0 + 0.3)
        ty = cy - 60 + i * 30
        tx = cx - r * math.sqrt(max(0.0, 1 - ((ty - cy) / r) ** 2)) - 26
        bx = lerp(300, tx, k)
        if t > 5.6:
            fall = ease_in(seg(t, 5.6, 6.1))
            by = lerp(ty, GROUND - 26, fall)
        else:
            by = ty
        cv.drawCircle(bx, by, 26, paint((210, 60, 50)))
        if t0 + 0.3 <= t < t0 + 1.0:
            ripple(cv, tx + 20, ty, t - t0 - 0.3)
    KEN.draw(cv, 1000, GROUND, pose("cheer" if 9 < t < 13 else "stand"), facing=1)


@SC(18, cues=[
    (8.0, 11.5, None, "Big things cost me.", "大きいものを止めると、力を使う。"),
    (12.0, 16.5, None, "When I ran low... the ring flickered.", "使いすぎると…輪が、ちらついた。"),
], sfx=[(0, "street_bed", 18), (1.5, "horn", 1), (3.0, "teleport", 1), (3.6, "crash_stop", 1), (4.0, "heartbeat", 1)])
def a1_truck(cv, t, d):
    cv.save()
    shake(cv, t, 14 * (1 - seg(t, 3.6, 4.4)) if t > 3.6 else 0)
    bg_street(cv)
    # child chasing a ball
    MIO.draw(cv, 980, GROUND + 20, pose("shock") if t > 2.0 else walk(t * 1.6, run=True), facing=1, acc="none")
    cv.drawCircle(1100, GROUND, 22, paint((60, 140, 220)))
    # truck from the right
    stop_x = 1240
    tx = lerp(W + 500, stop_x, ease_out(seg(t, 1.0, 3.6))) if t < 3.6 else stop_x
    crumple = 30 * seg(t, 3.6, 3.8)
    rect(cv, tx + crumple, GROUND - 330, 520, 300, (220, 220, 210), r=10)
    rect(cv, tx - 10 + crumple, GROUND - 260, 150, 230, (60, 110, 180), r=10)
    rect(cv, tx + 10 + crumple, GROUND - 240, 90, 80, (190, 220, 240))
    for wx in (tx + 80, tx + 400):
        cv.drawCircle(wx + crumple, GROUND - 20, 46, paint(INK))
    if t > 3.0:
        flick = seg(t, 3.6, 4.0) * 0.9 * (1 - seg(t, 11, 18) * 0.7)
        J, ring = sora(cv, 1050, GROUND, pose("brace") if t < 7 else pose("brace", "slump", seg(t, 7, 8)), t,
                       facing=1, flicker=flick, blood=seg(t, 4.5, 6.0))
        pop(cv, 1050, GROUND - 160, t - 3.0)
        if 3.6 <= t < 4.6:
            ripple(cv, ring[0] + ring[2], ring[1], t - 3.6, 1.0)
    cv.restore()


@SC(16, cues=[
    (1.0, 3.6, "KEN", "Want to share?", "入ってく？"),
    (4.0, 6.2, "SORA", "Don't need it.", "いらない。"),
    (6.6, 8.6, "KEN", "Lucky.", "いいなー。"),
    (11.4, 15.0, "KEN", "Can't even high-five, huh?", "ハイタッチもできねえのかよ。"),
], sfx=[(0, "rain_bed", 16), (10.4, "stop_hit", 1), (11.0, "laugh", 1)])
def a1_rain_ken(cv, t, d):
    bg_street(cv, rainy=True, scroll=t * 30)
    hf = seg(t, 9.8, 10.4) - seg(t, 12.8, 13.4)
    kp = pose("stand", "highfive", hf) if t > 9.5 else walk(t * 0.9)
    sp = pose("stand", "highfive", hf) if t > 9.5 else walk(t * 0.9 + 0.5)
    KEN.draw(cv, 760, GROUND, kp, facing=1)
    # umbrella held by Ken
    ux, uy = 800, GROUND - 430
    cv.drawArc(skia.Rect.MakeXYWH(ux - 170, uy - 80, 340, 160), 180, 180, True, paint((40, 110, 180)))
    cv.drawLine(ux, uy, ux - 20, uy + 200, paint(INK, 255, stroke=5))
    J, ring = sora(cv, 1110, GROUND, sp, t, facing=-1)
    rain(cv, t, seed=5, n=380, ring=ring, alpha=130, color=(210, 214, 226))
    if 10.4 <= t < 11.2:
        ripple(cv, ring[0] - ring[2] * 0.7, ring[1] - ring[2] * 0.7, t - 10.4)


@SC(16, cues=[
    (1.0, 4.5, "MOM", "You look tired. Good job today.", "疲れてるね。今日もえらかったね。"),
    (10.0, 14.5, None, "I didn't notice her smile.", "母さんの笑い方に、僕は気づかなかった。"),
], sfx=[(0, "dining_bed", 16), (6.2, "ripple", 1)])
def a1_dinner(cv, t, d):
    bg_dining(cv)
    chair(cv, 1360, facing=-1)
    J, ring = sora(cv, 1360, GROUND, pose("sit", ua_r=70, fa_r=80 + 20 * math.sin(t * 4), head=14), t, facing=-1)
    reach = seg(t, 5.0, 6.2)
    hx, hy = J["head"]
    p = pose("stand", "pat", reach) if t < 9 else pose("pat", "stand", seg(t, 9, 10))
    MOM.draw(cv, 1150, GROUND, p, facing=1)
    if 6.2 <= t < 9:
        ripple(cv, hx - 40, hy - ring[2] * 0.75 + 70, (t - 6.2) % 1.2, 0.8)
    if 7 < t < 9.5:   # tiny sad smile marker
        text(cv, "…", 1190, 520, 50, INK, 200, path=FONT_TITLE)


# ================================================================ ACT 2
def sea_window(cv, t, k=0.0):
    gradient_bg(cv, (176, 214, 240), (200, 226, 240), 150, 530, 1150, 1750)
    rect(cv, 1150, 430, 600, 100, (60, 110, 160))
    if k > 0:
        kaiju(cv, 1500, 480 + 260 * (1 - k), 0.32, t, facing=-1, eye=k)


@SC(18, cues=[
    (13.0, 17.0, "SCREEN", "SIREN: EVACUATE IMMEDIATELY", "［警報］直ちに避難してください"),
], sfx=[(0, "class_bed", 4), (3.0, "rumble", 10), (8.0, "roar", 1), (10.0, "siren", 8)])
def a2_kaiju_rises(cv, t, d):
    cv.save()
    shake(cv, t, 6 * seg(t, 3, 5) + 10 * seg(t, 8, 8.5) * (1 - seg(t, 9, 12)))
    rise = ease(seg(t, 4.0, 10.0))
    bg_class(cv, window_fn=lambda c, tt: sea_window(c, tt, rise), t=t)
    for i, x in enumerate((420, 560, 920, 1060, 1300)):
        if t < 9:
            p = pose("sit", head=-4)
            chair(cv, x, facing=1, y=GROUND)
            CROWD.draw(cv, x, GROUND, p, facing=1)
        else:
            CROWD.draw(cv, x - (t - 9) * 300, GROUND, walk(t * 2 + i * 0.3, run=True), facing=-1)
    chair(cv, 1560, facing=1)
    sora(cv, 1560, GROUND, pose("sit", head=-20 * seg(t, 5, 6)), t, facing=1)
    if t > 10:
        text(cv, "EVACUATE IMMEDIATELY", W / 2, 120, 80, (220, 30, 30), 255 * (0.5 + 0.5 * math.sin(t * 8)), path=FONT_TITLE)
    cv.restore()


@SC(14, cues=[(7.0, 11.5, None, "Everyone ran away from it. I walked toward it.", "みんなが逃げる方へ、僕だけが逆に歩いた。")],
    sfx=[(0, "siren", 14), (0, "crowd_panic", 14)])
def a2_against_flow(cv, t, d):
    bg_street(cv, scroll=-t * 60)
    for i in range(14):
        x = (W + 200 - ((t * 420 + i * 230) % (W + 600)))
        CROWD.draw(cv, x, GROUND + (i % 3) * 14, walk(t * 2.2 + i * 0.37, run=True), facing=-1)
    sora(cv, 520 + t * 30, GROUND, walk(t * 0.7), t, facing=1)


def fight_bg(cv, t, gone=(), dust=0.0, night=False):
    gradient_bg(cv, (120, 140, 170), (220, 200, 180))
    rect(cv, -400, 760, W + 800, 340, (70, 110, 150))
    city_skyline(cv, 860, t, gone=gone, dust=dust)
    rect(cv, -400, 860, W + 800, 300, (90, 92, 98))


@SC(36, cues=[
    (2.0, 5.0, None, "Nothing it did could reach me.", "怪獣の攻撃も、僕には届かなかった。"),
], sfx=[(0, "battle_bed", 36), (5.0, "swipe", 1), (5.6, "stop_hit_big", 1), (12.0, "beam", 1), (12.4, "stop_hit_big", 1),
        (19.0, "teleport", 1), (19.4, "punch_big", 1), (23.0, "collapse", 1), (27.0, "teleport", 1), (27.3, "punch_big", 1),
        (31.0, "roar", 1)])
def a2_fight(cv, t, d):
    cv.save()
    sh = 0
    for h in (5.6, 12.4, 19.4, 27.3):
        if h <= t < h + 0.5:
            sh = 16 * (1 - (t - h) / 0.5)
    shake(cv, t, sh)
    fight_bg(cv, t)
    kx = 1280
    arm = 0.0
    if 4.2 < t < 6.5:
        arm = math.sin(math.pi * seg(t, 4.2, 6.5))
    mouth = seg(t, 10.5, 12.0) * (1 - seg(t, 14, 15)) + seg(t, 30, 31) * (1 - seg(t, 33, 34))
    lean = -6 * seg(t, 19.4, 20) * (1 - seg(t, 22, 24)) + 8 * seg(t, 27.3, 28) * (1 - seg(t, 30, 32))
    kaiju(cv, kx, 880, 0.95, t, facing=-1, mouth=mouth, arm=arm, lean=lean)
    # Sora floating in front, small
    sx, sy = 560, 650
    if 18.6 < t < 22.0:
        sx, sy = 1020, 420
    elif 26.6 < t < 30.0:
        sx, sy = 980, 640
    fp = pose("float", head=-10) if not (19.2 < t < 20.0 or 27.1 < t < 27.8) else pose("punch")
    J, ring = sora(cv, sx, sy, fp, t, facing=1, fig=Fig(scale=0.7), color=INK)
    for tp in (18.6, 22.0, 26.6, 30.0):
        pop(cv, sx, sy - 70, t - tp)
    if 5.4 < t < 6.4:
        ripple(cv, ring[0] + ring[2], ring[1] - 20, t - 5.4)
    if 11.8 < t < 15.0:   # beam splitting around the ring
        a = 255 * (1 - seg(t, 14.2, 15))
        mx, my = kx - 220, 470
        cv.drawLine(mx, my, ring[0] + ring[2], ring[1], paint((255, 90, 40), a, stroke=34, blur=4))
        cv.drawLine(mx, my, ring[0] + ring[2], ring[1], paint((255, 230, 180), a, stroke=12))
        for side in (-1, 1):
            cv.drawLine(ring[0] + ring[2], ring[1], ring[0] - 300, ring[1] + side * 260, paint((255, 120, 60), a * 0.6, stroke=16))
        ripple(cv, ring[0] + ring[2], ring[1], (t - 12.4) % 0.6)
    if 23.0 < t < 30:     # a building crumbling behind (collateral foreshadow)
        k = seg(t, 23.0, 26.0)
        cv.drawCircle(1600, 760, 120 + 140 * k, paint((200, 196, 186), 200 * (1 - k * 0.5), blur=30))
    cv.restore()


@SC(14, cues=[(0.5, 3.0, None, "I used everything.", "全力で撃った。")],
    sfx=[(0, "charge", 1), (3.6, "blast", 1), (3.6, "sub_boom", 1), (6.0, "debris", 1)])
def a2_blast(cv, t, d):
    gone = (6, 7, 8, 9) if t > 4.2 else ()
    fight_bg(cv, t, gone=gone, dust=seg(t, 4.2, 12))
    if t < 4.2:
        kaiju(cv, 1280, 880, 0.95, t, facing=-1, mouth=0.6)
    J, ring = sora(cv, 560, 650, pose("blast"), t, facing=1, fig=Fig(scale=0.7))
    hx, hy = J["hr"]
    if t < 3.6:
        r = 10 + 90 * ease(seg(t, 0.3, 3.4))
        cv.drawCircle(hx + 30, hy, r * 1.8, paint((180, 220, 255), 120, blur=30))
        cv.drawCircle(hx + 30, hy, r, paint((245, 250, 255)))
    elif t < 4.6:
        k = seg(t, 3.6, 4.6)
        cv.drawLine(hx, hy, W + 400, hy - 80, paint((200, 230, 255), 255 * (1 - k), stroke=260 * (1 - k * 0.5), blur=20))
        cv.drawLine(hx, hy, W + 400, hy - 80, paint((255, 255, 255), 255 * (1 - k), stroke=120))
    flash(cv, (1 - seg(t, 3.6, 5.0)) if t >= 3.6 else 0)
    # the gap in the skyline lingers a moment; easy to miss
    if 6.5 < t < 9.5:
        cv.drawRect(skia.Rect.MakeXYWH(1330, 560, 460, 310), paint((255, 255, 255), 60 * math.sin(math.pi * seg(t, 6.5, 9.5)), stroke=3, cap=False))


@SC(28, cues=[
    (3.0, 7.0, "SCREEN", "HERO!! / GOAT / He saved us all", "［画面］英雄！！／最強／みんなを救ってくれた"),
    (15.0, 19.0, None, "For one day, I was a hero.", "その日だけ、僕は英雄だった。"),
], sfx=[(0, "cheer", 26), (1.0, "camera_flash", 1), (3.0, "camera_flash", 1), (5.5, "camera_flash", 1), (8.0, "notif", 6), (0, "hero_theme", 28)])
def a2_cheers(cv, t, d):
    fight_bg(cv, t, gone=(6, 7, 8, 9), dust=0.9)
    rect(cv, -200, 860, W + 400, 300, (90, 92, 98))
    for i in range(16):
        x = 120 + i * 115
        j = abs(math.sin(t * 5 + i)) * 20
        CROWD.draw(cv, x, GROUND + 120 - j, pose("cheer" if (i + int(t * 2)) % 3 else "point"), facing=1 if x < W / 2 else -1)
    sora(cv, W / 2, 760, pose("peace") if t > 6 else pose("stand"), t, facing=1)
    for k in range(6):
        ft = (t * 1.3 + k * 0.37) % 2.0
        if ft < 0.12:
            cv.drawCircle(200 + k * 300, 640 + (k % 2) * 80, 60, paint((255, 255, 255), 230, blur=10))
    comments = ["HERO!!", "GOAT", "He saved us all", "Absolute legend", "best day ever", "SORA SORA SORA"]
    for i, c in enumerate(comments):
        tt = t - 2.5 - i * 0.9
        if tt > 0:
            x = W + 100 - tt * 260
            y = 120 + (i % 3) * 80
            rect(cv, x - 20, y - 50, 40 + len(c) * 24, 66, (255, 255, 255), 220, r=14)
            text(cv, c, x, y, 40, (30, 120, 220), path=FONT_UI, align="left")


# ================================================================ ACT 3
@SC(20, cues=[
    (1.0, 19.5, "SCREEN", "KAIJU ATTACK: 12 DEAD → 24 DEAD → 37 DEAD", "［ニュース］怪獣襲撃：死者12人 → 24人 → 37人"),
], sfx=[(0, "tv_bed", 20), (6.0, "news_sting", 1), (12.0, "news_sting", 1), (16.0, "spoon_drop", 1)])
def a3_news(cv, t, d):
    n = 12 if t < 6 else 24 if t < 12 else 37
    bg_tv(cv, news_anchor, t, f"KAIJU ATTACK: {n} DEAD", "Search continues downtown")
    # Sora at the table in the foreground (silhouette)
    rect(cv, 0, 980, W, 120, (40, 30, 26))
    Fig(scale=2.2, color=(10, 10, 12)).draw(cv, 260, 1260, pose("sit", ua_r=60, fa_r=90 if t < 16 else 20, head=4), facing=1)


def footage(cv, t):
    gradient_bg(cv, (150, 160, 170), (200, 190, 180))
    city_skyline(cv, 740, t, lit=0.1, seed=8)
    k = seg(t, 6.0, 7.0)
    if k < 1:
        shelter(cv, 860, 740, w=420, h=360, alpha=255 * (1 - k))
    if 5.6 < t < 7.6:
        a = 255 * (1 - seg(t, 6.8, 7.6))
        cv.drawLine(0, 520, W, 560, paint((230, 240, 255), a, stroke=220, blur=20))
        cv.drawLine(0, 520, W, 560, paint((255, 255, 255), a, stroke=90))
    if t > 7.0:
        cv.drawCircle(1070, 640, 180, paint((200, 196, 186), 200 * (1 - seg(t, 9, 16) * 0.6), blur=40))
    text(cv, "● REC  AMATEUR FOOTAGE", 330, 200, 30, (255, 60, 60), path=FONT_UI, align="left")


@SC(18, cues=[(1.0, 17.0, "SCREEN", "SHELTER HIT BY 'HERO'S' ATTACK", "［ニュース］避難所、「英雄」の攻撃で消失")],
    sfx=[(0, "tv_bed", 18), (5.6, "blast_tv", 1)])
def a3_footage(cv, t, d):
    bg_tv(cv, footage, t, "SHELTER HIT BY 'HERO'S' ATTACK", "Footage from Tuesday's battle")


@SC(22, cues=[
    (2.0, 20.5, "SCREEN", "HERO → MURDERER / MONSTER / 37 PEOPLE / He didn't even look back / ARREST HIM",
     "［SNS］英雄 → 人殺し／化け物／37人／振り返りもしなかった／逮捕しろ"),
], sfx=[(0, "notif_storm", 22)])
def a3_sns(cv, t, d):
    rect(cv, -200, -100, W + 400, H + 200, (20, 20, 24))
    rect(cv, 660, 40, 600, 1000, (250, 250, 252), r=40)
    rect(cv, 660, 40, 600, 90, (30, 120, 220), r=40)
    text(cv, "#SORA", 960, 105, 48, (255, 255, 255), path=FONT_TITLE)
    good = ["HERO!!", "GOAT", "He saved us all"]
    bad = ["MURDERER", "MONSTER", "37 PEOPLE.", "He didn't even look back", "ARREST HIM", "He's no better than the kaiju",
           "my sister was in that shelter", "MONSTER", "Why is he still at school??", "RESIGN FROM BEING HUMAN"]
    flip = seg(t, 3.0, 3.6)
    y = 180
    for i, c in enumerate(good):
        a = 255 * (1 - flip)
        rect(cv, 690, y, 540, 80, (235, 244, 255), a, r=16)
        text(cv, c, 720, y + 52, 36, (30, 120, 220), a, path=FONT_UI, align="left")
        y += 96
    for i, c in enumerate(bad):
        tt = t - 3.2 - i * 1.4
        if tt < 0:
            continue
        yy = 180 + (i % 9) * 96 - max(0, (t - 3.2 - 9 * 1.4)) * 60 * (i < 9)
        rect(cv, 690, yy, 540, 80, (255, 232, 232), 255 * seg(tt, 0, 0.2), r=16)
        text(cv, c[:26], 720, yy + 52, 34, (200, 20, 30), 255 * seg(tt, 0, 0.2), path=FONT_UI, align="left")
    Fig(scale=3.2, color=(240, 240, 240)).draw(cv, 1500, 1800, pose("phone"), facing=-1)


@SC(20, cues=[
    (11.0, 13.0, "KEN", "Sora, I...", "ソラ、俺…"),
    (14.0, 18.5, None, "Even Ken didn't know what to say.", "ケンでさえ、何も言えなかった。"),
], sfx=[(0, "silence_room", 20), (2.0, "door", 1)])
def a3_class_silence(cv, t, d):
    bg_class(cv)
    rect(cv, 1300, 780, 260, 16, (150, 110, 70))
    text(cv, "MURDERER", 1430, 772, 34, (200, 20, 30), path=FONT_TITLE)
    for i, x in enumerate((360, 520, 860)):
        chair(cv, x, facing=-1)
        CROWD.draw(cv, x, GROUND, pose("sit", head=-8), facing=-1)
    kp = pose("sit") if t < 9.5 else pose("stand", "reach", seg(t, 10, 11)) if t < 13 else pose("reach", "sit", seg(t, 13, 14))
    chair(cv, 1100, facing=1)
    KEN.draw(cv, 1100, GROUND, kp, facing=1)
    sx = lerp(W + 200, 1460, ease(seg(t, 2, 6)))
    chair(cv, 1460, facing=-1)
    if t < 6:
        sora(cv, sx, GROUND, walk(t), t, facing=-1)
    else:
        sora(cv, 1460, GROUND, pose("sit_slump"), t, facing=-1)


@SC(22, cues=[
    (8.0, 10.5, "VOICE", "Monster!", "化け物！"),
    (12.0, 15.5, "VOICE", "He won't even bleed!", "血も出ねえのかよ！"),
    (17.0, 21.0, None, "I couldn't even be punished.", "僕は、罰を受けることすらできなかった。"),
], sfx=[(0, "street_night_bed", 22)] + [(2.0 + i * 1.1, "stop_hit", 1) for i in range(12)])
def a3_stones(cv, t, d):
    bg_street(cv, night=True, scroll=t * 40)
    J, ring = sora(cv, W / 2, GROUND, walk(t * 0.6, run=False) if t < 16 else pose("slump"), t, facing=1,
                   color=NIGHT_INK)
    cx, cy, r = ring
    for i, x in enumerate((180, 360, 1560, 1740)):
        face = 1 if x < W / 2 else -1
        ph = (t * 0.9 + i * 0.25) % 1
        p = pose("windup", "throw", seg(ph, 0.5, 0.7))
        CROWD.draw(cv, x, GROUND, p, facing=face, color=(150, 150, 170))
    rnd = random.Random(4)
    for i in range(12):
        t0 = 1.6 + i * 1.1
        if t < t0:
            continue
        side = -1 if i % 2 == 0 else 1
        ang = rnd.uniform(-0.8, 0.5)
        tx, ty = cx + side * r * math.cos(ang), cy + r * math.sin(ang)
        k = seg(t, t0, t0 + 0.4)
        sx0 = 300 if side < 0 else 1620
        x = lerp(sx0, tx, k)
        y = lerp(GROUND - 260, ty, k) - math.sin(math.pi * k) * 120
        if i % 4 == 3:
            cv.drawOval(skia.Rect.MakeXYWH(x - 14, y - 18, 28, 36), paint((250, 246, 236)))
        else:
            stone(cv, x, y, 14, (160, 154, 146))
        if t0 + 0.4 <= t < t0 + 1.0:
            ripple(cv, tx, ty, t - t0 - 0.4)


@SC(28, cues=[
    (0.5, 6.0, "SCREEN", "LEAVE", "［張り紙］出ていけ"),
    (19.0, 22.5, None, "I saved thousands of people.", "僕は、何千人も救った。"),
    (24.0, 27.0, None, "...Right?", "…そうだろ？"),
], sfx=[(0, "silence_room", 28), (8.0, "plates", 1)])
def a3_home(cv, t, d):
    if t < 7:
        rect(cv, -200, -100, W + 400, H + 200, (70, 66, 60))
        rect(cv, 660, 120, 600, 900, (130, 96, 64))
        cv.drawCircle(1180, 600, 18, paint((220, 200, 120)))
        rect(cv, 790, 380, 340, 220, (250, 250, 245))
        text(cv, "LEAVE", 960, 540, 140, (200, 20, 30), path=FONT_TITLE)
        return
    if t < 16:
        tt = t - 7
        bg_dining(cv)
        MOM.draw(cv, lerp(820, 1100, ease(seg(tt, 0, 1.5))), GROUND, pose("reach", "stand", seg(tt, 1.6, 2.4), head=14), facing=1)
        chair(cv, 1360, facing=-1)
        sora(cv, 1360, GROUND, pose("sit_slump"), tt, facing=-1)
        return
    bg_room(cv, night=True)
    rect(cv, 200, 760, 700, 140, (60, 70, 100), r=14)
    sora(cv, 560, 790, pose("lie", head=0), t, facing=1, rot=-90, color=NIGHT_INK)


# ================================================================ ACT 4
def bg_memorial(cv, t):
    gradient_bg(cv, (10, 12, 24), (34, 36, 52))
    for i in range(30):
        x = 200 + (i * 53) % 1500
        cv.drawCircle(x, 80 + (i * 37) % 260, 1.6, paint((220, 220, 240), 160))
    rect(cv, -200, GROUND, W + 400, H, (28, 28, 36))
    rect(cv, 820, 700, 280, 200, (60, 58, 66))
    for k in range(7):
        x = 740 + k * 70
        cv.drawCircle(x, GROUND - 10, 30, paint((255, 190, 90), 60, blur=14))
        rect(cv, x - 6, GROUND - 30, 12, 26, (240, 236, 220))
        cv.drawCircle(x, GROUND - 38 + math.sin(t * 6 + k) * 2, 5, paint((255, 210, 120)))
    for k in range(5):
        x = 860 + k * 46
        rect(cv, x - 18, 730, 36, 46, (230, 230, 230))
        cv.drawCircle(x, 748, 9, paint((60, 60, 70)))
    for k in range(9):
        x = 760 + k * 50
        cv.drawCircle(x, GROUND - 4, 12, paint((240, 240, 255) if k % 2 else (230, 120, 150)))


@SC(15, cues=[(4.0, 9.0, None, "Her father had been in that shelter.", "その子の父親は、あの避難所にいた。")],
    sfx=[(0, "night_bed", 15)])
def a4_memorial(cv, t, d):
    bg_memorial(cv, t)
    MIO.draw(cv, 960, GROUND, pose("cry_kneel"), facing=1, color=NIGHT_INK)
    sx = lerp(W + 150, 1460, ease(seg(t, 3, 11)))
    sora(cv, sx, GROUND, walk(t * 0.5) if t < 11 else pose("slump"), t, facing=-1, color=NIGHT_INK)


@SC(20, sfx=[(0, "night_bed", 20)] + [(4.0 + i * 2.6, "stop_hit", 1) for i in range(6)])
def a4_mio_throws(cv, t, d):
    bg_memorial(cv, t)
    J, ring = sora(cv, 1360, GROUND, pose("slump"), t, facing=-1, color=NIGHT_INK)
    cx, cy, r = ring
    throws = [3.6 + i * 2.6 for i in range(6)]
    p = pose("stand", head=6)
    for th in throws:
        if th - 0.6 <= t < th:
            p = pose("stand", "windup", seg(t, th - 0.6, th - 0.2))
        elif th <= t < th + 0.5:
            p = pose("windup", "throw", seg(t, th, th + 0.15))
    MIO.draw(cv, 860, GROUND, p, facing=1, color=NIGHT_INK)
    for i, th in enumerate(throws):
        if t < th + 0.1:
            continue
        k = seg(t, th + 0.1, th + 0.5)
        ty = cy - 40 + (i % 3) * 30
        tx = cx - r * math.sqrt(max(0, 1 - ((ty - cy) / r) ** 2))
        x = lerp(890, tx - 12, k)
        y = lerp(GROUND - 220, ty, k) - math.sin(math.pi * k) * 90
        stone(cv, x, y, 11, (170, 164, 156))
        if th + 0.5 <= t < th + 1.1:
            ripple(cv, tx, ty, t - th - 0.5)


@SC(15, cues=[
    (1.0, 5.5, "MIO", "Why won't it hit you?!", "なんで…当たらないの！？"),
    (7.0, 12.5, "MIO", "Daddy couldn't dodge...", "パパは…よけられなかったのに…"),
], sfx=[(0, "night_bed", 15), (1.0, "sob", 1), (7.0, "sob", 1)])
def a4_mio_words(cv, t, d):
    bg_memorial(cv, t)
    J, ring = sora(cv, 1360, GROUND, pose("slump", head=34), t, facing=-1, color=NIGHT_INK)
    cx, cy, r = ring
    for i in range(6):   # her stones still hang in the air
        ty = cy - 40 + (i % 3) * 30
        tx = cx - r * math.sqrt(max(0, 1 - ((ty - cy) / r) ** 2))
        stone(cv, tx - 12 + i * 2, ty + math.sin(t + i) * 2, 11, (170, 164, 156))
    MIO.draw(cv, 860, GROUND, pose("throw", "cry", seg(t, 0, 1.5)) if t < 6.5 else pose("cry_kneel"),
             facing=1, color=NIGHT_INK)


@SC(15, cues=[
    (2.0, 6.0, None, "I wanted it to hit me.", "当たってほしかった。"),
    (8.0, 12.5, None, "It wouldn't let me.", "それすら、許されなかった。"),
], sfx=[(0, "night_bed", 15), (1.0, "strain", 1), (5.0, "strain", 1), (9.0, "heartbeat", 1)])
def a4_cant_off(cv, t, d):
    bg_memorial(cv, t)
    wob = math.sin(t * 40) * 3
    J, ring = sora(cv, 1360 + wob, GROUND, pose("strain", head=20 + wob), t, facing=-1, color=NIGHT_INK,
                   ring=1.0 + 0.3 * abs(math.sin(t * 9)), blood=seg(t, 6, 8))
    cx, cy, r = ring
    for i in range(6):
        ty = cy - 40 + (i % 3) * 30
        tx = cx - r * math.sqrt(max(0, 1 - ((ty - cy) / r) ** 2))
        stone(cv, tx - 12 + i * 2, ty, 11, (170, 164, 156))
    MIO.draw(cv, 860, GROUND, pose("cry_kneel"), facing=1, color=NIGHT_INK)


@SC(15, cues=[(6.5, 9.5, "SORA", "I'm sorry.", "…ごめん。")],
    sfx=[(0, "night_bed", 15), (2.0, "stone_grab", 1), (11.0, "run_away", 1)])
def a4_sorry(cv, t, d):
    bg_memorial(cv, t)
    grab = seg(t, 1.0, 2.0)
    p = pose("slump", "reach", grab) if t < 3.5 else pose("reach", "bow", seg(t, 3.5, 5.5))
    J, ring = sora(cv, 1360, GROUND, p, t, facing=-1, color=NIGHT_INK)
    cx, cy, r = ring
    if t < 2.0:
        stone(cv, cx - r + 8, cy - 10, 11, (170, 164, 156))
    else:
        hx, hy = J["hr"]
        stone(cv, hx, hy, 11, (170, 164, 156))
    if t < 10.5:
        MIO.draw(cv, 860, GROUND, pose("cry"), facing=1, color=NIGHT_INK)
    else:
        MIO.draw(cv, 860 - (t - 10.5) * 320, GROUND, walk(t * 2.2, run=True), facing=-1, color=NIGHT_INK)


# ================================================================ ACT 5
def bg_city_shelter(cv, t, dmg=0.0):
    gradient_bg(cv, (70, 74, 96), (150, 130, 120))
    rect(cv, -400, 700, W + 800, 200, (60, 90, 120))
    city_skyline(cv, 820, t, lit=0.2, seed=12)
    rect(cv, -400, 820, W + 800, 300, (80, 80, 88))
    shelter(cv, 80, 900, w=520, h=430, t=t)


@SC(12, cues=[(4.0, 9.0, None, "A few days later, another one came.", "数日後、もう一体が現れた。")],
    sfx=[(0, "siren", 12), (2.0, "roar", 1), (2.0, "rumble", 8)])
def a5_second(cv, t, d):
    cv.save()
    shake(cv, t, 8 * seg(t, 2, 3) * (1 - seg(t, 5, 8)))
    bg_city_shelter(cv, t)
    kaiju(cv, lerp(2300, 1500, ease(seg(t, 0, 10))), 900, 0.9, t, facing=-1, mouth=seg(t, 1.6, 2.4) * (1 - seg(t, 4, 5)))
    cv.restore()


@SC(13, cues=[
    (1.0, 5.0, None, "I couldn't use it here.", "ここでは、あれは撃てない。"),
    (6.0, 11.5, None, "If I missed... the shelter would vanish too.", "外せば…避難所ごと消える。"),
], sfx=[(0, "rumble", 13), (8.0, "teleport", 1)])
def a5_stand(cv, t, d):
    bg_city_shelter(cv, t)
    kaiju(cv, 1500, 900, 0.9, t, facing=-1)
    if t > 8.0:
        sora(cv, 760, GROUND, pose("guard"), t, facing=1)
        pop(cv, 760, GROUND - 160, t - 8.0)


@SC(25, cues=[
    (12.0, 16.0, None, "I couldn't protect them. Only stand between.", "誰かを守ることはできない。間に立つことしかできない。"),
], sfx=[(0, "battle_bed2", 25)] + [(h, "stop_hit_big", 1) for h in (3.0, 7.0, 10.5, 14.5, 18.0, 21.0)]
    + [(h - 0.4, "teleport", 1) for h in (3.0, 7.0, 10.5, 14.5, 18.0, 21.0)] + [(16.0, "heartbeat", 1)])
def a5_block(cv, t, d):
    hits = [3.0, 7.0, 10.5, 14.5, 18.0, 21.0]
    cv.save()
    sh = 0
    for h in hits:
        if h <= t < h + 0.4:
            sh = 18 * (1 - (t - h) / 0.4)
    shake(cv, t, sh)
    bg_city_shelter(cv, t)
    arm = 0.0
    for h in hits:
        if h - 1.2 <= t < h + 0.3:
            arm = math.sin(math.pi * seg(t, h - 1.2, h + 0.3))
    kaiju(cv, 1500, 900, 0.9, t, facing=-1, arm=arm, mouth=0.5 if int(t) % 7 == 3 else 0)
    # positions Sora jumps to (always between the attack and the shelter)
    spots = [(760, GROUND), (680, 560), (820, 420), (700, 700), (760, 500), (720, GROUND)]
    idx = sum(1 for h in hits if t >= h - 0.4) - 1
    sx, sy = spots[max(idx, 0)]
    drain = seg(t, 2, 24)
    J, ring = sora(cv, sx, sy, pose("brace") if idx >= 0 else pose("guard"), t, facing=1,
                   flicker=0.15 + 0.85 * drain, blood=seg(t, 8, 12), fig=SORA if sy >= GROUND else Fig(scale=1.2),
                   ring=1.0)
    for h in hits:
        pop(cv, sx, sy - 120, t - h + 0.4)
        if h <= t < h + 0.7:
            ripple(cv, ring[0] + ring[2], ring[1], t - h, 1.0, (255, 200, 200) if drain > 0.6 else (170, 225, 255))
            cv.drawLine(1300, 520, ring[0] + ring[2], ring[1], paint((255, 90, 40), 200 * (1 - (t - h) / 0.7), stroke=30, blur=6))
    cv.restore()


@SC(15, cues=[(8.0, 12.0, None, "Everything I had left.", "残っていた力を、全部。")],
    sfx=[(0.5, "teleport", 1), (1.0, "sea_bed", 14), (3.0, "charge", 1), (7.0, "blast", 1), (7.0, "sub_boom", 1), (9.0, "ring_break", 1)])
def a5_sea(cv, t, d):
    if t < 1.0:
        bg_city_shelter(cv, t)
        kaiju(cv, 1500, 900, 0.9, t, facing=-1)
        sora(cv, 1260, 520, pose("reach"), t, facing=1, fig=Fig(scale=1.0), flicker=0.9)
        flash(cv, seg(t, 0.6, 1.0))
        return
    gradient_bg(cv, (10, 12, 30), (40, 40, 70))
    rect(cv, -200, 760, W + 400, 400, (20, 30, 60))
    for i in range(20):
        cv.drawLine(i * 110 + math.sin(t + i) * 20, 800 + (i % 5) * 50, i * 110 + 60, 800 + (i % 5) * 50,
                    paint((80, 110, 170), 150, stroke=3))
    if t < 7.6:
        kaiju(cv, 1350, 900, 0.85, t, facing=-1, mouth=0.4)
    alive = 1 - seg(t, 8.5, 10.5)
    J, ring = sora(cv, 560, 600, pose("blast"), t, facing=1, fig=Fig(scale=1.0, color=NIGHT_INK),
                   color=NIGHT_INK, flicker=1.0, ring=alive, blood=1.0)
    hx, hy = J["hr"]
    if 2.5 < t < 7.0:
        r = 10 + 120 * ease(seg(t, 2.5, 6.8))
        cv.drawCircle(hx + 30, hy, r * 1.8, paint((180, 220, 255), 120, blur=30))
        cv.drawCircle(hx + 30, hy, r, paint((245, 250, 255)))
    if 7.0 <= t < 8.2:
        k = seg(t, 7.0, 8.2)
        cv.drawLine(hx, hy, W + 400, hy, paint((255, 255, 255), 255 * (1 - k), stroke=300 * (1 - k * 0.5), blur=10))
    flash(cv, (1 - seg(t, 7.0, 8.6)) if t >= 7.0 else 0)
    if 9.0 <= t < 10.0:  # the ring shatters into specks
        k = seg(t, 9.0, 10.0)
        for i in range(18):
            a = i * 0.35
            cv.drawCircle(ring[0] + math.cos(a) * ring[2] * (1 + k), ring[1] + math.sin(a) * ring[2] * (1 + k), 4,
                          paint((190, 230, 255), 255 * (1 - k)))


def bg_beach(cv, t):
    gradient_bg(cv, (24, 28, 40), (60, 64, 80))
    rect(cv, -200, 640, W + 400, 200, (40, 50, 76))
    rect(cv, -200, 820, W + 400, 400, (120, 110, 96))
    for i in range(6):
        y = 820 + math.sin(t * 1.2 + i) * 6
        cv.drawLine(-200, y + i * 3, W + 200, y + i * 3, paint((200, 210, 230), 90, stroke=2))


@SC(17, cues=[
    (5.0, 7.0, None, "Cold.", "冷たい。"),
    (8.0, 10.0, None, "Wet.", "濡れてる。"),
    (11.0, 16.0, None, "The first thing that touched me in a year.", "一年ぶりに、何かが僕に触れた。"),
], sfx=[(0, "rain_bed", 17), (4.5, "drip", 1), (5.5, "drip", 1), (6.2, "drip", 1), (0, "piano_soft", 17)])
def a5_beach_rain(cv, t, d):
    z = 1 + 0.25 * ease(seg(t, 0, 12))
    cv.save()
    cv.translate(W / 2, 760)
    cv.scale(z, z)
    cv.translate(-W / 2, -760)
    bg_beach(cv, t)
    J = Fig(scale=S, color=NIGHT_INK).draw(cv, W / 2, 900, pose("lie", head=-10), facing=1, rot=-90)
    hx, hy = J["head"]
    cv.drawLine(hx + 10, hy + 6, hx + 12, hy + 26, paint((200, 20, 30), 255, stroke=4))
    rain(cv, t, seed=9, n=480, alpha=140, color=(200, 210, 230))
    for i, dt in enumerate((4.5, 5.5, 6.2, 7.0, 7.5, 8.1)):
        if t > dt:   # drops landing on his face
            k = seg(t, dt, dt + 0.5)
            cv.drawCircle(hx - 14 + i * 7, hy - 16 + (i % 2) * 8, 10 * k, paint((200, 225, 255), 255 * (1 - k), stroke=2))
            cv.drawCircle(hx - 14 + i * 7, hy - 16 + (i % 2) * 8, 3, paint((210, 230, 255), 200))
    cv.restore()
    vignette(cv, 0.5)


@SC(18, cues=[
    (5.5, 8.0, "SORA", "...I'm sorry.", "…ごめん。"),
    (12.0, 14.5, "MIO", "...Thank you.", "…ありがとう。"),
    (15.0, 17.5, "MIO", "This time.", "今度は。"),
], sfx=[(0, "rain_bed", 18), (8.6, "thump", 1), (9.6, "thump", 1), (10.4, "thump", 1), (9.0, "sob", 1), (0, "piano_soft", 18)])
def a5_mio(cv, t, d):
    bg_beach(cv, t)
    for i, x in enumerate((180, 300, 1660, 1760)):
        CROWD.draw(cv, x, 880, pose("stand", head=6), facing=1 if x < W / 2 else -1, color=(110, 116, 134))
    J = Fig(scale=S, color=NIGHT_INK).draw(cv, 1120, 900, pose("sit_slump", head=10), facing=-1)
    mx = lerp(300, 900, ease(seg(t, 0.5, 5.0)))
    hits = (8.4, 9.4, 10.2)
    p = walk(t) if t < 5 else pose("stand", head=10)
    for h in hits:
        if h - 0.3 <= t < h + 0.25:
            p = pose("fist_down", ua_r=lerp(40, 85, seg(t, h - 0.3, h)))
    if t > 11:
        p = pose("cry")
    MIO.draw(cv, mx, 900, p, facing=1, color=NIGHT_INK)
    for h in hits:   # her fist lands: small dull impact, no ripple
        if h <= t < h + 0.3:
            cv.drawCircle(J["chest"][0] - 10, J["chest"][1] + 30, 14 * (1 - (t - h) / 0.3), paint((240, 240, 255), 200, stroke=3))
    rain(cv, t, seed=12, n=420, alpha=130, color=(200, 210, 230))
    vignette(cv, 0.45)


@SC(18, cues=[
    (8.5, 11.0, "KEN", "Took you long enough.", "おせーよ。"),
    (12.1, 13.3, "SCREEN", "CLAP!", "［効果音］パチン！"),
], sfx=[(0, "hospital_bed", 18), (4.0, "sob_soft", 1), (12.1, "clap", 1), (0, "piano_theme_full", 18)])
def a5_hospital(cv, t, d):
    rect(cv, -200, -100, W + 400, H + 200, (226, 234, 236))
    rect(cv, -200, GROUND, W + 400, H, (190, 200, 204))
    rect(cv, 1300, 180, 380, 300, (190, 216, 236))
    rect(cv, 500, 700, 760, 120, (250, 250, 252), r=20)
    rect(cv, 500, 820, 18, 80, INK)
    rect(cv, 1242, 820, 18, 80, INK)
    sora(cv, 900, 777, pose("sit", head=8), t, facing=-1, ring=0)
    J = SORA.joints(900, 777, pose("sit", head=8), -1)
    hx, hy = J["head"]
    rect(cv, hx - 28, hy - 22, 56, 10, (250, 250, 250))
    pat = seg(t, 1.5, 3.0) * (1 - seg(t, 9.0, 10.0))
    MOM.draw(cv, 770, GROUND, pose("stand", "pat", pat, ua_r=lerp(-8, 120, pat), fa_r=lerp(8, 50, pat)), facing=1)
    if 4 < t < 9:
        text(cv, "…", 820, 470, 50, INK, 200, path=FONT_TITLE)
    if t > 6:
        kx = lerp(W + 200, 1110, ease(seg(t, 6.0, 8.5)))
        hf = seg(t, 11.0, 12.1)
        kp = walk(t) if t < 8.5 else pose("stand", "stand", 0, ua_r=lerp(-8, 128, hf), fa_r=lerp(8, 0, hf))
        JK = KEN.draw(cv, kx, GROUND, kp, facing=-1)
        if t > 10.6:   # Sora turns to Ken and raises his hand
            rect(cv, 820, 560, 180, 140, (226, 234, 236))
            sp = pose("sit", head=-4, ua_r=lerp(8, 128, hf), fa_r=lerp(8, 0, hf))
            JS = SORA.draw(cv, 900, 777, sp, facing=1)
            if 12.1 <= t < 12.7:
                k = seg(t, 12.1, 12.7)
                mx = (JS["hr"][0] + JK["hr"][0]) / 2
                my = (JS["hr"][1] + JK["hr"][1]) / 2
                cv.drawCircle(mx, my, 20 + 60 * k, paint((255, 200, 60), 255 * (1 - k), stroke=6))
                text(cv, "CLAP!", mx, my - 80, 70, (240, 140, 20), 255 * (1 - k), path=FONT_TITLE)


@SC(12, cues=[(5.0, 10.0, None, "He held it over me anyway.", "それでもケンは、傘を差しかけてくれた。")],
    sfx=[(0, "rain_bed", 12), (0, "piano_soft", 12)])
def a5_after(cv, t, d):
    bg_street(cv, rainy=True, scroll=t * 30)
    KEN.draw(cv, 820, GROUND, walk(t * 0.9), facing=1)
    J, ring = sora(cv, 1000, GROUND, walk(t * 0.9 + 0.5), t, facing=1)
    ux, uy = 910, GROUND - 440
    cv.drawArc(skia.Rect.MakeXYWH(ux - 190, uy - 80, 380, 160), 180, 180, True, paint((40, 110, 180)))
    cv.drawLine(ux, uy, ux - 60, uy + 210, paint(INK, 255, stroke=5))
    rain(cv, t, seed=5, n=380, ring=ring, alpha=130, color=(210, 214, 226))


@SC(10, cues=[
    (0.5, 3.6, None, "It came back three days later.", "三日後、それは戻ってきた。"),
    (4.0, 6.0, None, "But I remember.", "でも、覚えている。"),
    (6.4, 9.6, None, "What it felt like to be touched.", "誰かに触れられた、あの感覚を。"),
], sfx=[(0, "rain_bed", 10), (0, "theme_end", 10)])
def a5_end(cv, t, d):
    cv.clear(skia.Color(6, 8, 14))
    rain(cv, t, seed=2, n=300, alpha=90 * (1 - seg(t, 7, 10)), color=(180, 190, 210))
    k = ease(seg(t, 7.0, 9.0))
    text(cv, "UNTOUCHABLE", W / 2, H / 2 + 40, 140, (235, 240, 250), 255 * k * (1 - seg(t, 9.4, 10)), path=FONT_TITLE)


TOTAL = sum(s["dur"] for s in SCENES)
