"""UNTOUCHABLE (5-min cut). Voice-driven shots: each shot lists its voiced lines;
line timings come from the generated voice, so the edit is always tight.

@shot(lines=[(who, en, ja[, at])], ...) registers fn(cv, t, d, T, E):
T[i]/E[i] = start/end of line i inside the shot. who "N" = Sora narrating.
"""
import math
import os
import random
import sys

import skia

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(HERE, "..", "anim"))

from engine import (FONT_TITLE, FONT_UI, H, W, building, clamp, ease, ease_in, ease_out, flash, gradient_bg,  # noqa
                    infinity_ring, kaiju, lerp, paint, poly, pose, rain, rect, seg, text, vignette, walk)
from scenes import (bg_class, bg_dining, bg_gym, bg_hall, bg_room, bg_street, chair, city_skyline, clock,  # noqa
                    footage, sea_window, shelter, stone, bg_memorial, fight_bg, bg_ruins)
from fx import (WFig, arrow_label, blip, burst, cam, contact, emote, grade_layer, hlines, impact, punch,  # noqa
                ring, shake_amt, shake_xy, shockwave, speedlines, sticker)

SHOTS = []


def shot(lines=(), pre=0.25, gap=0.28, post=0.6, min_dur=0.0, sfx=(), grade=None, music=None, screen=()):
    def deco(fn):
        SHOTS.append(dict(name=fn.__name__, fn=fn, lines=list(lines), pre=pre, gap=gap, post=post,
                          min_dur=min_dur, sfx=list(sfx), grade=grade, music=music, screen=list(screen)))
        return fn
    return deco


GROUND = 900
S = 1.5
SORA = WFig(S, "hair")
KEN = WFig(S, "cap")
MOM = WFig(S * 0.95, "mom")
MIO = WFig(S * 0.62, "ribbon")
BULLY = WFig(S, "spiky")
TEACH = WFig(S, "glasses")
CROWD = WFig(S * 0.8, body=(232, 232, 238))
TINY = WFig(0.75, "hair")
BIG = WFig(2.3, "hair")
INK = (24, 24, 28)


def sora(cv, x, y, p, t, expr="neutral", facing=1, ring_s=1.0, flicker=0.0, fig=SORA, blood=0.0, rot=0.0,
         lift=0.0, look=0.0, blush=0.0):
    J = fig.draw(cv, x, y, p, facing, rot=rot, lift=lift, expr=expr, t=t, blood=blood, look=look, blush=blush)
    rg = ring(cv, J, t, ring_s, flicker, scale=fig.scale) if ring_s > 0 else None
    return J, rg


def head_mark(J, dy=-1.6):
    return J["head"][0], J["head"][1] + J["R"] * dy


def fist(cv, x, y, s=1.0, rgb=(40, 32, 44), rim=(255, 120, 80)):
    cv.drawLine(x + 60 * s, y - 60 * s, x + 900 * s, y - 900 * s, paint(rim, 200, stroke=246 * s))
    cv.drawLine(x + 60 * s, y - 60 * s, x + 900 * s, y - 900 * s, paint(rgb, stroke=230 * s))
    cv.drawCircle(x, y, 150 * s + 7, paint(rim, 220))
    cv.drawCircle(x, y, 150 * s, paint(rgb))
    for k in range(4):
        cv.drawCircle(x - 105 * s + k * 70 * s, y + 118 * s, 52 * s + 5, paint(rim, 220))
    for k in range(4):
        cv.drawCircle(x - 105 * s + k * 70 * s, y + 118 * s, 52 * s, paint(rgb))


def night_city(cv, t, lit=0.5):
    gradient_bg(cv, (14, 16, 34), (60, 46, 70))
    city_skyline(cv, GROUND - 20, t, lit=lit, night=True, seed=3)
    rect(cv, -400, GROUND - 20, W + 800, H, (36, 36, 46))


def phone(cv, x, y, items, t, flip=None, title="#SORA"):
    rect(cv, x - 260, y - 420, 520, 840, (20, 20, 26), r=40)
    rect(cv, x - 240, y - 380, 480, 760, (246, 246, 250), r=22)
    rect(cv, x - 240, y - 380, 480, 70, (40, 120, 230), r=22)
    text(cv, title, x, y - 330, 40, (255, 255, 255), path=FONT_TITLE)
    for i, (s, rgb) in enumerate(items):
        yy = y - 280 + i * 92
        if yy > y + 340:
            break
        rect(cv, x - 220, yy, 440, 76, (rgb[0], rgb[1], rgb[2]), r=14)
        text(cv, s, x - 200, yy + 50, 32, (30, 30, 36), path=FONT_UI, align="left")


def glitch(cv, t, amt=1.0, seed=0):
    """VHS-style tear: colour-shifted strips and dropouts."""
    if amt <= 0:
        return
    rnd = random.Random(int(t * 30) + seed)
    for _ in range(int(6 * amt)):
        y = rnd.uniform(0, H)
        h = rnd.uniform(4, 40)
        rect(cv, rnd.uniform(-200, 200), y, W, h, rnd.choice([(255, 40, 120), (40, 230, 255), (255, 255, 255)]),
             rnd.uniform(40, 120) * amt)
    if rnd.random() < 0.15 * amt:
        rect(cv, 0, 0, W, H, (0, 0, 0), 200)


@shot(lines=[("N", "If you'd told me how this would end...", "もし、あの時の僕に、こうなるって教えてやれたら…", 1.6),
             ("N", "I wouldn't have believed you.", "きっと、信じなかったと思う。")],
      pre=1.6, gap=0.6, post=1.6, music="omen",
      sfx=[(0.0, "rain", 1), (0.2, "heartbeat", 1), ("E0+0.1", "sub_hit", 1), ("E0+0.1", "heartbeat", 1),
           ("E1+0.2", "heartbeat", 1), ("E1+0.9", "rewind", 1)])
def s00_omen(cv, t, d, T, E):
    rew = E[1] + 0.9
    flashes = [(E[0] + 0.1, "37"), (T[1] + 0.5, "mio"), (E[1] + 0.3, "beam")]
    cv.save()
    pushed = grade_layer(cv, "cold")
    cam(cv, 1.0 + 0.18 * ease(clamp(t / rew)), W / 2, 640)
    bg_ruins(cv, t)
    J, rg = sora(cv, W / 2, GROUND, pose("slump", head=26), t, "empty", facing=-1)
    rain(cv, t, seed=2, n=520, ring=rg, alpha=140)
    if pushed:
        cv.restore()
    cv.restore()
    vignette(cv, 0.75)
    for ft, kind in flashes:           # subliminal flash-forwards (4 frames)
        if ft <= t < ft + 0.14:
            rect(cv, -10, -10, W + 20, H + 20, (8, 6, 10))
            if kind == "37":
                text(cv, "DEATH TOLL: 37", W / 2, H / 2 + 50, 150, (220, 30, 40), path=FONT_TITLE)
            elif kind == "mio":
                WFig(S * 1.6, "ribbon").draw(cv, W / 2, 1100, pose("cry"), facing=1, expr="mad_cry", t=t)
            else:
                cv.drawLine(0, 520, W, 560, paint((230, 240, 255), 255, stroke=260, blur=20))
                shelter(cv, 760, 900, w=420, h=360, alpha=120)
            glitch(cv, t, 1.0, seed=3)
    if t >= rew:                       # tape rewind into the story
        k = seg(t, rew, d)
        glitch(cv, t, 1.5)
        hlines(cv, t * 3, 1.0, (255, 255, 255))
        text(cv, "◀◀ REWIND", 160, 120, 70, (255, 255, 255), 255 * (0.5 + 0.5 * math.sin(t * 20)), path=FONT_UI,
             align="left", outline=6)
        flash(cv, k * 0.3)
    elif int(t * 1.5) % 2 == 0:
        text(cv, "● REC", 140, 110, 44, (230, 40, 40), 200, path=FONT_UI, align="left")


# ======================================================================= HOOK
FIST_HIT = 0.55


def hook_frame(cv, t, freeze=False):
    night_city(cv, t)
    hit = FIST_HIT
    z = 1.0 + 0.04 * t + punch(t, hit, 0.18, 6)
    dx, dy = shake_xy(t, shake_amt(t, [hit], 40, 5))
    cv.save()
    cam(cv, z, 760, 640, dx=dx, dy=dy)
    kaiju(cv, 1650, GROUND + 40, 1.25, t, facing=-1, mouth=0.4, eye=1)
    J, rg = sora(cv, 760, GROUND, pose("pockets", head=-6), t, "empty" if t < 2.2 else "smug", facing=1)
    cx, cy, r = rg
    k = ease_in(clamp(t / hit))
    fx_, fy_ = lerp(1600, cx + 40, k), lerp(-400, cy - r - 205, k)
    if t >= hit:
        fx_ += math.sin(t * 50) * 3 * math.exp(-(t - hit) * 3)
    fist(cv, fx_, fy_, 0.85)
    if t >= hit:
        contact(cv, cx, cy - r, (t - hit) % 0.9)
        shockwave(cv, cx, cy, t - hit, size=900)
        shockwave(cv, cx, cy, t - hit - 0.1, (160, 220, 255), size=700)
        for i in range(10):   # dust & cracks on the ground
            a = random.Random(i).uniform(-1, 1)
            cv.drawLine(760 + a * 60, GROUND, 760 + a * 420 * clamp((t - hit) * 4), GROUND + 6 + i * 3, paint(INK, 220, stroke=4))
    cv.restore()
    if not freeze:
        speedlines(cv, 760, 520, t, a=clamp(1 - (t - hit) * 2.5) if t >= hit else 0)
        if impact(cv, t, hit, 0.09):
            burst(cv, 900, 330, 0.05, (255, 255, 255), n=20, size=400)


@shot(lines=[("N", "This fist weighs about forty thousand tons.", "この拳、だいたい4万トン。", 1.0),
             ("N", "And it's still not going to touch me.", "それでも、僕には届かない。")],
      pre=1.0, post=0.15, music="tension",
      sfx=[(0.0, "fall", 1), (FIST_HIT, "stop_big", 1), (FIST_HIT, "debris", 1)])
def s01_hook(cv, t, d, T, E):
    hook_frame(cv, t)


@shot(lines=[("N", "Yep. That's me. Sora. Sixteen.", "そう、これが僕。ソラ、16歳。", 0.5),
             ("N", "Nothing can touch me. Literally nothing.", "何も僕に触れられない。マジで何も。"),
             ("N", "And at first?", "で、最初はどうだったかっていうと…")],
      pre=0.5, post=0.1, music="stop", sfx=[(0.0, "scratch", 1), (0.5, "pop", 1), ("T1", "pop", 1)])
def s02_freeze(cv, t, d, T, E):
    pushed = grade_layer(cv, "gray")
    hook_frame(cv, FIST_HIT + 1.6, freeze=True)
    if pushed:
        cv.restore()
    rect(cv, 0, 0, W, H, (0, 0, 0), 70)
    arrow_label(cv, "ME", 830, 420, t - 0.5, size=110)
    sticker(cv, "SORA, 16", 1250, 380, t - 0.9, size=64, rgb=(255, 255, 255), life=99)
    sticker(cv, "NOTHING CAN TOUCH ME", W / 2, 900, t - T[1], size=90, rgb=(140, 210, 255), rot=-3, life=99)


@shot(lines=[("N", "It was the best thing that ever happened to me.", "人生で最高の出来事だった。", 0.35)],
      pre=0.35, post=0.6, music="pop", sfx=[(0.0, "drop", 1), (0.3, "sparkle", 1)])
def s03_best(cv, t, d, T, E):
    rect(cv, -10, -10, W + 20, H + 20, (255, 214, 60))
    for i in range(18):     # rotating sunburst
        a0 = i * math.tau / 18 + t * 0.4
        poly(cv, [(W / 2, H / 2 + 60), (W / 2 + math.cos(a0) * 2400, H / 2 + math.sin(a0) * 2400),
                  (W / 2 + math.cos(a0 + 0.17) * 2400, H / 2 + math.sin(a0 + 0.17) * 2400)], (255, 236, 130))
    z = 1 + punch(t, 0.0, 0.25, 5)
    cv.save()
    cam(cv, z, W / 2, 700)
    J, rg = sora(cv, W / 2, 930, pose("peace"), t, "grin", facing=1, look=0.6, blush=0.5, fig=BIG)
    cv.restore()
    emote(cv, "sparkle", J["head"][0] + 150, J["head"][1] - 80, t - 0.2, life=9)
    sticker(cv, "UNTOUCHABLE", W / 2, 180, t - 0.05, size=170, rgb=(255, 255, 255), rot=-4, life=99,
            outline=(40, 90, 200))


# ======================================================================= ACT 1 – POP
@shot(lines=[("N", "One random Tuesday, I overslept.", "ある火曜日、寝坊した。", 0.2),
             ("N", "Jumped out of bed, knocked my water over, and...", "飛び起きて、水をこぼして…"),
             ("SORA", "...Huh?", "…え？")],
      post=0.7, grade="pop",
      sfx=[(0.0, "alarm", 1), ("T1", "boing", 1), ("T1+0.9", "knock", 1), ("T1+1.25", "stop_soft", 1),
           ("T2", "huh", 1)])
def s04_wake(cv, t, d, T, E):
    jump = T[1]
    knock = T[1] + 0.9
    freeze = knock + 0.35
    z = 1 + punch(t, jump, 0.08) + 0.25 * ease(seg(t, freeze, freeze + 0.4))
    dx, dy = shake_xy(t, 10 if t < jump else 0)
    cv.save()
    cam(cv, z, 1100, 520, dx=dx, dy=dy)
    bg_room(cv)
    clock(cv, 1630, 300, 70, 8, 12)
    if t < jump:
        J, rg = sora(cv, 520, 785, pose("lie"), t, "sleep", facing=1, rot=-90, ring_s=0.6)
        emote(cv, "zzz", 560, 640, t, life=9)
        sticker(cv, "RRRING!!", 1630, 180, t, size=70, rgb=(255, 80, 60), rot=8, life=jump)
    else:
        k = seg(t, jump, jump + 0.45)
        x = lerp(520, 1000, ease(k))
        lift = math.sin(math.pi * k) * 260
        p = pose("cheer") if k < 1 else pose("reach", "stand", seg(t, knock, knock + 0.4))
        if t >= freeze:
            p = pose("shock")
        J, rg = sora(cv, x, GROUND, p, t, "shock" if t > jump + 0.05 and t < freeze else ("huh" if t >= freeze else "shock"),
                     facing=1, lift=lift)
        if k < 1:
            hlines(cv, t, 0.8, (255, 255, 255), y0=200, y1=900)
        emote(cv, "!", J["head"][0], J["head"][1] - J["R"] * 2, t - jump, life=0.8)
        # glass + water flying into his face, frozen in the air
        gx, gy = 1250, 690
        if t < knock:
            rect(cv, gx, gy - 50, 34, 50, (170, 215, 240), 220)
        else:
            kk = ease_out(seg(t, knock, freeze))
            hx, hy = J["head"]
            sx_, sy_ = hx + 110, hy + 20
            cx_ = lerp(gx + 17, sx_, kk)
            cy_ = lerp(gy - 25, sy_, kk)
            for i in range(16):
                a = i * 0.41
                cv.drawCircle(cx_ + math.cos(a) * (14 + i * 3.6) * kk, cy_ + math.sin(a) * (10 + i * 2.4) * kk, 8 - i * 0.35,
                              paint((90, 170, 235), 230))
            cv.save()
            cv.translate(cx_, cy_)
            cv.rotate(-70 * kk)
            rect(cv, -17, -25, 34, 50, (170, 215, 240), 220)
            cv.restore()
            if t >= freeze:
                contact(cv, sx_ - 20, sy_, (t - freeze) % 1.2)
                emote(cv, "?", hx - 30, hy - J["R"] * 2, t - T[2], life=9)
    cv.restore()
    if freeze <= t < freeze + 0.25:
        flash(cv, 0.5 * (1 - (t - freeze) / 0.25))


@shot(lines=[("N", "I tried to turn it off.", "止めようとした。", 0.1),
             ("N", "It does not turn off. Like, ever.", "止まらない。一生、止まらない。"),
             ("N", "So I stopped trying.", "だから、もう諦めた。")],
      post=0.5, grade="pop", sfx=[(0.1, "strain", 1), ("T1", "buzzer", 1), ("T2", "ding", 1)])
def s05_cantoff(cv, t, d, T, E):
    relax = T[2]
    trying = t < relax
    z = 1.25 if trying else 1.0 + 0.25 * (1 - ease(seg(t, relax, relax + 0.3)))
    wob = math.sin(t * 60) * 4 if trying else 0
    cv.save()
    cam(cv, z, W / 2, 560, dx=wob)
    bg_room(cv)
    p = pose("strain", head=14) if trying else pose("strain", "relax", seg(t, relax, relax + 0.3))
    J, rg = sora(cv, W / 2, GROUND, p, t, "strain" if trying else "happy", facing=1,
                 ring_s=1.0 + 0.4 * math.sin(t * 25) * trying)
    if trying:
        emote(cv, "vein", J["head"][0] - 50, J["head"][1] - 60, t, life=99, s=1.2)
        emote(cv, "sweat", J["head"][0] + 70, J["head"][1] - 20, (t % 1.0), life=1.0)
    else:
        emote(cv, "sparkle", J["head"][0] + 90, J["head"][1] - 60, t - relax, life=9)
    cv.restore()
    if trying:
        speedlines(cv, W / 2, 500, t, 0.35, (255, 255, 255), n=40, inner=420)
    sticker(cv, "OFF?", 420, 260, t - 0.2, size=120, rgb=(255, 255, 255), life=T[1] - 0.2)
    sticker(cv, "NOPE.", 420, 260, t - T[1], size=150, rgb=(255, 70, 60), rot=-8, life=relax - T[1])
    sticker(cv, "FINE.", 1500, 260, t - relax - 0.2, size=130, rgb=(255, 214, 40), rot=6, life=9)


@shot(lines=[("N", "School starts at eight thirty.", "学校は8時30分から。", 0.2),
             ("N", "I leave home at eight twenty-nine.", "僕が家を出るのは、8時29分。"),
             ("TEACHER", "...How?!", "…どうやって！？", None)],
      post=0.6, grade="pop", sfx=[("E1-0.1", "blip", 1), ("E1+0.6", "blip", 1), ("E1+0.8", "bell", 1), ("E1+0.9", "boing", 1)])
def s06_late(cv, t, d, T, E):
    go = E[1] - 0.1
    arrive = E[1] + 0.6
    if t < go + 0.3:
        bg_room(cv)
        clock(cv, 1350, 400, 230, 8, 29)
        sticker(cv, "8:29", 1350, 780, t - 0.1, size=130, rgb=(255, 70, 60), life=99)
        if t < go:
            J, rg = sora(cv, 560, GROUND, pose("pockets", head=-6), t, "smug", facing=1)
        blip(cv, 560, GROUND - 200, t - go)
        return
    z = 1 + punch(t, arrive, 0.1)
    cv.save()
    cam(cv, z, 1200, 600)
    bg_class(cv)
    clock(cv, 1000, 110, 60, 8, 29, ss=59)
    tt = t - arrive
    turn = seg(tt, 0.15, 0.3)
    TEACH.draw(cv, 620, GROUND, pose("point", "stand", turn, head=-10 * turn), facing=-1 if turn < 0.5 else 1,
               expr="neutral" if turn < 1 else "shock", t=t)
    chair(cv, 1560, facing=-1)
    if tt >= 0:
        J, rg = sora(cv, 1560, GROUND, pose("sit", head=-5, ua_r=70, fa_r=40), t, "smug", facing=-1)
        blip(cv, 1560, GROUND - 200, tt)
    cv.restore()
    emote(cv, "!?", 600, 380, tt - 0.3, life=9)
    sticker(cv, "NEVER LATE", W / 2, 170, tt - 0.4, size=130, rgb=(110, 230, 120), life=9, sub="(8:29:59)")


@shot(lines=[("BULLY", "Hey. Hero boy.", "おい、ヒーロー気取り。", 0.2),
             ("BULLY", "Why can't I hit him?!", "なんで当たらねえんだよ！", None),
             ("SORA", "You done?", "…もういい？")],
      post=0.6, grade="pop",
      sfx=[("E0+0.3", "stop_soft", 1), ("E0+0.55", "stop_soft", 1), ("E0+0.8", "stop_soft", 1), ("E0+1.05", "stop_soft", 1),
           ("E0+1.3", "stop_soft", 1), ("E0+1.55", "stop_soft", 1), ("T2", "yawn_ding", 1)])
def s07_bullies(cv, t, d, T, E):
    hits = [E[0] + 0.3 + i * 0.25 for i in range(6)]
    T[1] = max(T[1], hits[-1] + 0.2)
    z = 1 + sum(punch(t, h, 0.05, 10) for h in hits)
    cv.save()
    cam(cv, z, 1080, 560)
    bg_hall(cv)
    J, rg = sora(cv, 1080, GROUND, pose("pockets", head=-6), t, "smug" if t < T[2] else "empty", facing=-1)
    cx, cy, r = rg
    tired = t > T[1]
    for i, bx in enumerate((520, 700, 1500)):
        f = 1 if bx < cx else -1
        expr = "angry" if not tired else ("mad_cry" if i == 1 else "huh")
        if tired and i != 1:
            p = pose("stand", "slump", seg(t, T[1], T[1] + 0.4))
        else:
            act = [h for h in hits if (hits.index(h) % 3) == i and h - 0.2 <= t < h + 0.25]
            p = pose("punch" if i != 1 else "kick") if act else pose("guard")
        BULLY.draw(cv, bx if bx > 1000 else bx + 140 * (i == 1), GROUND, p, facing=f, expr=expr, t=t)
    for k, h in enumerate(hits):
        side = 1 if k % 3 == 2 else -1
        contact(cv, cx + side * r * 0.95, cy - 20 + (k % 2) * 40, t - h)
    if tired:
        emote(cv, "sweat", 880, 430, t - T[1], life=9)
    cv.restore()
    sticker(cv, "DAMAGE: 0", 1500, 200, t - hits[2], size=110, rgb=(255, 255, 255), rot=5, life=9, outline=(200, 30, 30))


@shot(lines=[("N", "Dodgeball? I don't dodge.", "ドッジボール？　よけないよ。", 1.4)],
      pre=1.4, post=1.0, grade="pop",
      sfx=[(0.3, "stop_soft", 1), (0.6, "stop_soft", 1), (0.9, "stop_soft", 1), (1.2, "stop_soft", 1),
           ("E0+0.2", "plop", 1), ("E0+0.35", "plop", 1), ("E0+0.5", "ding", 1)])
def s08_dodge(cv, t, d, T, E):
    bg_gym(cv)
    J, rg = sora(cv, 760, GROUND, pose("pockets", head=-4), t, "smug", facing=1)
    cx, cy, r = rg
    drop = E[0] + 0.2
    for i in range(4):
        t0 = 0.3 * i
        k = ease_out(seg(t, t0 - 0.25, t0))
        bx = lerp(W + 100, cx + r + 34, k)
        by = cy - 120 + i * 70
        if t > drop:
            fall = min(1, (t - drop - i * 0.05) * 2.5)
            by = lerp(by, GROUND - 34 - (i % 2) * 6, ease_in(clamp(fall)))
            bx += i * 30 * clamp(fall)
        cv.drawCircle(bx, by, 34, paint((220, 60, 60)))
        cv.drawCircle(bx, by, 34, paint(INK, 255, stroke=4))
        if t0 <= t < t0 + 0.5:
            contact(cv, cx + r, by, t - t0)
    for i, x in enumerate((1500, 1650, 1800)):
        CROWD.draw(cv, x, GROUND, pose("throw" if t < 1.4 else "shock"), facing=-1, expr="angry" if t < 1.4 else "shock", t=t)
    sticker(cv, "UNDEFEATED", W / 2, 180, t - E[0] - 0.4, size=130, rgb=(255, 214, 40), life=9)


@shot(lines=[("KEN", "Want to share?", "傘、入ってく？", 0.3),
             ("SORA", "Nah. Don't need it.", "いや、いらない。"),
             ("KEN", "Lucky. Up top!", "いいなー。ほら、ハイタッチ！"),
             ("KEN", "Ha! Can't even high-five, huh?", "ハハ、ハイタッチもできねえのかよ。", None)],
      post=0.8, grade="pop", sfx=[(0, "rain", 1), ("E2+0.35", "stop_soft", 1), ("T3", "laugh", 1)])
def s09_ken(cv, t, d, T, E):
    hf = E[2] + 0.35
    T[3] = max(T[3], hf + 0.25)
    bg_street(cv, rainy=True, t=t)
    up = ease(seg(t, T[2] + 0.2, hf))
    J, rg = sora(cv, 860, GROUND, pose("pockets", "highfive", up), t,
                 "happy" if t < T[3] + 0.6 else ("neutral" if t < T[3] + 1.4 else "happy"), facing=1)
    KEN.draw(cv, 1240, GROUND, pose("highfive", "stand", 0, ua_l=150, fa_l=60) if t < T[2] else pose("highfive"),
             facing=-1, expr="happy" if t < T[3] else "grin", t=t)
    # umbrella in Ken's left hand
    ux, uy = 1280, 520
    cv.drawArc(skia.Rect.MakeXYWH(ux - 170, uy - 110, 340, 220), 180, 180, True, paint((60, 140, 220)))
    cv.drawLine(ux, uy, ux, uy + 260, paint(INK, 255, stroke=6))
    rain(cv, t, seed=3, n=380, ring=rg, alpha=150, x0=0, x1=W)
    if t >= hf:
        contact(cv, lerp(J["hr"][0], 1200, 0.5) + 20, J["hr"][1] - 10, (t - hf) % 1.4)
    if t >= T[3]:
        emote(cv, "!", J["head"][0], J["head"][1] - 110, t - T[3] - 0.7, life=0.5, s=0.6)


@shot(lines=[("N", "Mom couldn't pat my head anymore.", "母さんは、もう僕の頭をなでられない。", 1.2),
             ("N", "I told myself it was fine.", "大丈夫だって、自分に言い聞かせた。")],
      pre=1.2, post=0.8, grade="warm", sfx=[(0.5, "stop_soft", 0.6), (0, "clock_tick", 1)])
def s10_mom(cv, t, d, T, E):
    bg_dining(cv)
    chair(cv, 820, facing=1)
    J, rg = sora(cv, 820, GROUND, pose("sit", head=4, ua_r=60, fa_r=70), t, "happy" if t < T[1] else "soft", facing=1)
    reach = ease(seg(t, 0.2, 0.6))
    MOM.draw(cv, 1080, GROUND, pose("stand", "pat", reach), facing=-1, expr="happy" if t < T[0] + 0.6 else "sad", t=t)
    if t > 0.55:
        hx, hy = J["head"]
        contact(cv, hx + 40, hy - 120, (t - 0.55) % 1.6, 0.6)
    z = 1 + 0.12 * ease(seg(t, 0, d))
    _ = z


@shot(lines=[("N", "Big stuff costs me, though.", "でも、デカいものを止めると、反動がくる。", None),
             ("N", "Good thing big stuff never happens, right?", "まあ、そんなデカいこと、起きないよね。")],
      post=0.5, grade="pop",
      sfx=[(0.0, "horn", 1), (1.0, "blip", 1), (1.3, "stop_big", 1), (1.35, "crash", 1), ("T1", "boing", 1)])
def s11_truck(cv, t, d, T, E):
    hit = 1.3
    T[0] = max(T[0], hit + 0.8)
    if T[1] < T[0] + 1.6:
        T[1] = T[0] + 1.6
    dx, dy = shake_xy(t, shake_amt(t, [hit], 34, 5))
    cv.save()
    cam(cv, 1 + punch(t, hit, 0.15), 1150, 600, dx=dx, dy=dy)
    bg_street(cv, t=t)
    MIO.draw(cv, 960, GROUND, pose("shock") if t > 0.5 else walk(t * 1.6, run=True), facing=1, expr="scared", t=t, acc="none")
    cv.drawCircle(1100, GROUND - 22, 22, paint((60, 140, 220)))
    stop_x = 1240
    tx = lerp(W + 500, stop_x, ease_in(seg(t, 0.0, hit))) if t < hit else stop_x
    cr = 30 * seg(t, hit, hit + 0.15)
    rect(cv, tx + cr, GROUND - 330, 520, 300, (225, 225, 215), r=10)
    rect(cv, tx - 10 + cr, GROUND - 260, 150, 230, (230, 70, 60), r=10)
    rect(cv, tx + 10 + cr, GROUND - 240, 90, 80, (190, 220, 240))
    for wx in (tx + 80, tx + 400):
        cv.drawCircle(wx + cr, GROUND - 20, 46, paint(INK))
    if t > 1.0:
        flick = clamp((t - hit) * 3) * 0.9 if t > hit else 0
        J, rg = sora(cv, 1060, GROUND, pose("brace"), t, "strain" if t < T[1] else "huh", facing=1, flicker=flick,
                     blood=seg(t, hit + 0.3, hit + 1.0))
        blip(cv, 1060, GROUND - 200, t - 1.0)
        if t >= hit:
            contact(cv, rg[0] + rg[2], rg[1], t - hit)
            shockwave(cv, rg[0] + rg[2], rg[1], t - hit, size=500)
        sticker(cv, "HP ▼▼", 1060, 180, t - T[0], size=110, rgb=(255, 70, 60), life=T[1] - T[0] + 0.1)
        if t >= T[1]:
            emote(cv, "sweat", J["head"][0] - 60, J["head"][1] - 40, t - T[1], life=9)
    cv.restore()
    if impact(cv, t, hit, 0.08):
        burst(cv, 1200, 600, 0.05, (255, 255, 255), n=18, size=300)


# ======================================================================= ACT 2 – HERO
@shot(lines=[("VOICE", "Emergency. Evacuate immediately.", "緊急避難警報。直ちに避難してください。", 1.8),
             ("SORA", "Finally. Something big.", "やっと来た。デカいの。")],
      pre=1.8, post=0.5, music="stop",
      sfx=[(0.0, "scratch", 1), (0.2, "rumble", 1), (1.0, "roar", 1), (1.6, "siren", 1)],
      screen=[(1.8, 4.5, "EVACUATE IMMEDIATELY", "直ちに避難せよ")])
def s12_kaiju(cv, t, d, T, E):
    rise = ease(seg(t, 0.2, 1.6))
    dx, dy = shake_xy(t, 8 * seg(t, 0.2, 0.6) * (1 - seg(t, 2.5, 3.5)) + 6)
    cv.save()
    cam(cv, 1.0 + 0.1 * ease(seg(t, T[1] - 0.3, T[1] + 0.3)), 1500, 600, dx=dx, dy=dy)
    bg_class(cv, window_fn=lambda c, tt: sea_window(c, tt, rise), t=t)
    for i, x in enumerate((420, 640, 900, 1120)):
        CROWD.draw(cv, x - max(0, t - 1.4) * 500, GROUND, walk(t * 2 + i * 0.3, run=True) if t > 1.4 else pose("shock"),
                   facing=-1, expr="scared", t=t)
    chair(cv, 1560, facing=1)
    J, rg = sora(cv, 1560, GROUND, pose("sit", head=-10), t, "huh" if t < T[1] else "smug", facing=1, look=0.8)
    cv.restore()
    if t > 1.6:
        text(cv, "EVACUATE IMMEDIATELY", W / 2, 150, 90, (230, 30, 30), 255 * (0.55 + 0.45 * math.sin(t * 9)),
             path=FONT_TITLE, outline=10, outline_rgb=(255, 255, 255))


@shot(lines=[("N", "Everyone ran. I walked.", "みんな逃げた。僕は歩いた。", 0.8)],
      pre=0.8, post=0.9, music="hype", sfx=[(0.0, "crowd", 1)])
def s13_walk(cv, t, d, T, E):
    fight_bg(cv, t)
    kaiju(cv, 1500, 880, 0.9, t, facing=-1, mouth=0.3)
    for i in range(9):
        x = W + 200 - ((t * 700 + i * 260) % (W + 600))
        CROWD.draw(cv, x, GROUND + 40 + (i % 3) * 30, walk(t * 2.4 + i * 0.37, run=True), facing=-1, expr="scared", t=t)
    sx = 300 + t * 120
    cv.save()
    cam(cv, 1.0 + 0.06 * t, sx, 700)
    J, rg = sora(cv, sx, GROUND + 60, walk(t * 0.9), t, "determined", facing=1)
    cv.restore()
    hlines(cv, t, 0.25, (255, 255, 255))


@shot(lines=[("N", "Nothing it did could reach me.", "何をされても、届かない。", 4.2)],
      pre=4.2, post=1.6,
      sfx=[(0.6, "swing", 1), (1.0, "stop_big", 1), (2.0, "beam", 1), (2.3, "stop_big", 0.8),
           (4.3, "blip", 1), (4.55, "punch", 1), (5.9, "blip", 1), (6.1, "punch", 1), (6.3, "roar", 0.8)])
def s14_fight(cv, t, d, T, E):
    hits = [1.0, 2.3, 4.55, 6.1]
    dx, dy = shake_xy(t, shake_amt(t, hits, 30, 6))
    cv.save()
    cam(cv, 1 + sum(punch(t, h, 0.1) for h in hits), 900, 560, dx=dx, dy=dy)
    fight_bg(cv, t)
    kx = 1280
    arm = math.sin(math.pi * seg(t, 0.4, 1.3)) if t < 1.3 else 0
    lean = -8 * seg(t, 4.55, 4.8) * (1 - seg(t, 5.4, 5.9)) + 10 * seg(t, 6.1, 6.3) * (1 - seg(t, 7.0, 7.8))
    kaiju(cv, kx, 880, 0.95, t, facing=-1, mouth=seg(t, 1.6, 2.0) * (1 - seg(t, 3.2, 3.6)), arm=arm, lean=lean)
    sx, sy = 560, 650
    if 4.3 < t < 5.4:
        sx, sy = 1060, 430
    elif 5.9 < t < 7.2:
        sx, sy = 1000, 640
    ex = "determined" if t < 4.3 else "angry"
    fp = pose("punch") if (4.45 < t < 5.1 or 6.0 < t < 6.6) else pose("float", head=-10)
    J, rg = sora(cv, sx, sy, fp, t, ex, facing=1, fig=TINY)
    for tp in (4.3, 5.4, 5.9, 7.2):
        blip(cv, sx, sy - 70, t - tp)
    if t >= 1.0:
        contact(cv, rg[0] + rg[2], rg[1] - 20, t - 1.0)
    if 2.0 < t < 3.6:
        a = 255 * (1 - seg(t, 3.0, 3.6))
        mx, my = kx - 220, 470
        cv.drawLine(mx, my, rg[0] + rg[2], rg[1], paint((255, 90, 40), a, stroke=34, blur=4))
        cv.drawLine(mx, my, rg[0] + rg[2], rg[1], paint((255, 230, 180), a, stroke=12))
        for side in (-1, 1):
            cv.drawLine(rg[0] + rg[2], rg[1], rg[0] - 300, rg[1] + side * 260, paint((255, 120, 60), a * 0.6, stroke=16))
    for h in (4.55, 6.1):
        burst(cv, sx + 60, sy - 70, t - h, (255, 240, 160), size=220)
    cv.restore()
    for h in (4.55, 6.1):
        if impact(cv, t, h, 0.08):
            burst(cv, 1100, 450, 0.05, (255, 255, 255), n=20, size=380)
    sticker(cv, "BAM!", 1150, 250, t - 4.55, size=150, rgb=(255, 214, 40), rot=-10, life=1.0)
    sticker(cv, "POW!", 1250, 520, t - 6.1, size=150, rgb=(255, 120, 60), rot=8, life=1.0)


@shot(lines=[("SORA", "Maximum... output!", "最大…出力！", 0.4)],
      pre=0.4, post=3.2, music="stop",
      sfx=[(0.0, "charge", 1), ("E0+0.15", "blast", 1), ("E0+0.15", "boom", 1), ("E0+1.5", "debris", 1)])
def s15_blast(cv, t, d, T, E):
    fire = E[0] + 0.15
    gone = (6, 7, 8, 9) if t > fire + 0.6 else ()
    fight_bg(cv, t, gone=gone, dust=seg(t, fire + 0.6, fire + 4))
    if t < fire + 0.6:
        kaiju(cv, 1280, 880, 0.95, t, facing=-1, mouth=0.6)
    z = 1 + 0.3 * ease(seg(t, 0, fire)) * (t < fire) + punch(t, fire, 0.2, 4)
    cv.save()
    cam(cv, z, 560, 620, *shake_xy(t, 6 * (t < fire) + shake_amt(t, [fire], 40, 3)))
    J, rg = sora(cv, 560, 650, pose("blast"), t, "angry" if t < fire + 1.2 else "empty", facing=1, fig=TINY)
    hx, hy = J["hr"]
    if t < fire:
        r = 10 + 90 * ease(seg(t, 0.2, fire))
        cv.drawCircle(hx + 30, hy, r * 1.8, paint((180, 220, 255), 120, blur=30))
        cv.drawCircle(hx + 30, hy, r, paint((245, 250, 255)))
        speedlines(cv, hx + 30, hy, t, 0.5, (190, 230, 255), n=40, inner=200)
    elif t < fire + 1.0:
        k = seg(t, fire, fire + 1.0)
        cv.drawLine(hx, hy, W + 400, hy - 80, paint((200, 230, 255), 255 * (1 - k), stroke=260 * (1 - k * 0.5), blur=20))
        cv.drawLine(hx, hy, W + 400, hy - 80, paint((255, 255, 255), 255 * (1 - k), stroke=120))
    cv.restore()
    flash(cv, (1 - seg(t, fire, fire + 1.4)) if t >= fire else 0)


@shot(lines=[("N", "And just like that... I was a hero.", "そして、一瞬で…僕はヒーローになった。", 2.6)],
      pre=2.6, post=1.6, music="hero",
      sfx=[(0.0, "cheer", 1), (0.4, "flashpop", 1), (1.1, "flashpop", 1), (1.9, "flashpop", 1)])
def s16_hero(cv, t, d, T, E):
    fight_bg(cv, t, gone=(6, 7, 8, 9), dust=0.3)
    for i in range(12):
        x = 140 + i * 150
        CROWD.draw(cv, x, GROUND + 120 + (i % 2) * 40, pose("cheer", head=-10 + math.sin(t * 8 + i) * 6),
                   facing=1 if x < W / 2 else -1, expr="grin", t=t, lift=abs(math.sin(t * 6 + i)) * 30)
    cv.save()
    cam(cv, 1 + 0.08 * t / d, W / 2, 560)
    J, rg = sora(cv, W / 2, 760, pose("peace"), t, "grin", facing=1, look=0.8, blush=0.4)
    cv.restore()
    for k, tf in enumerate((0.4, 1.1, 1.9, 2.8, 3.5)):
        if tf <= t < tf + 0.12:
            flash(cv, 0.7 * (1 - (t - tf) / 0.12))
    sticker(cv, "HERO", W / 2, 200, t - 0.3, size=200, rgb=(255, 214, 40), rot=-5, life=99)
    for k, s_ in enumerate(("GOAT 🐐".replace(" 🐐", ""), "HE SAVED US ALL", "LEGEND")):
        sticker(cv, s_, (360, 1560, 420)[k], (420, 420, 650)[k], t - 1.0 - k * 0.5, size=60,
                rgb=(255, 255, 255), rot=(-8, 6, 4)[k], life=99, outline=(40, 120, 230))
    emote(cv, "sparkle", J["head"][0] + 140, J["head"][1] - 60, t - 0.4, life=99)


# ======================================================================= ACT 3 – COST
def tv(cv, inner, t, chyron, sub=""):
    rect(cv, -200, -100, W + 400, H + 200, (40, 36, 34))
    rect(cv, 260, 110, 1400, 800, (18, 18, 20), r=24)
    cv.save()
    cv.clipRect(skia.Rect.MakeXYWH(300, 150, 1320, 720))
    inner(cv, t)
    rect(cv, 300, 740, 1320, 130, (170, 20, 30))
    rect(cv, 300, 740, 220, 130, (250, 250, 250))
    text(cv, "BREAKING", 410, 822, 44, (170, 20, 30), path=FONT_TITLE)
    text(cv, chyron, 550, 830, 62, (255, 255, 255), path=FONT_TITLE, align="left")
    if sub:
        rect(cv, 300, 690, 1320, 50, (20, 20, 24), 220)
        text(cv, sub, 320, 727, 30, (230, 230, 230), path=FONT_UI, align="left")
    cv.restore()


def anchor_bg(cv, t):
    gradient_bg(cv, (40, 60, 110), (20, 30, 60))
    WFig(1.4, "suit").draw(cv, 960, 700, pose("stand", head=math.sin(t * 3) * 4, ua_r=30, fa_r=60), expr="sad", t=t)
    rect(cv, 600, 560, 720, 200, (30, 40, 70))


@shot(lines=[("ANCHOR", "The death toll from yesterday's battle has risen to thirty-seven.", "昨日の戦闘による死者は、37人に増えました。", 0.6),
             ("ANCHOR", "Most of them were inside an evacuation shelter.", "その多くが、避難所の中にいました。")],
      pre=0.6, post=0.4, sfx=[(0.0, "news_sting", 1)], screen=[(0.6, 7.5, "DEATH TOLL: 37", "死者：37人")])
def s17_news(cv, t, d, T, E):
    n = 12 if t < T[0] + 1.6 else (24 if t < T[0] + 2.6 else 37)
    tv(cv, anchor_bg, t, f"DEATH TOLL: {n}", "Shelter hit during kaiju battle")
    for tc in (T[0] + 1.6, T[0] + 2.6):
        if tc <= t < tc + 0.15:
            rect(cv, 300, 740, 1320, 130, (255, 255, 255), 160)


@shot(lines=[("N", "It was behind the monster.", "怪獣の、うしろにあった。", 1.2),
             ("N", "Right where my attack went.", "僕の技が、飛んでいった先に。")],
      pre=1.2, post=0.2, music="sad", grade="cold", sfx=[(0.0, "tv_hum", 1), (1.6, "tv_blast", 1)])
def s18_footage(cv, t, d, T, E):
    tv(cv, lambda c, tt: footage(c, tt + 4.4), t, "SHELTER DESTROYED", "Amateur footage")


@shot(lines=[], pre=0.0, post=0.0, min_dur=4.2, grade="cold", sfx=[(0.3, "heartbeat", 1), (1.6, "heartbeat", 1)])
def s19_face(cv, t, d, T, E):
    rect(cv, -10, -10, W + 20, H + 20, (30, 34, 46))
    z = 3.0 + 0.5 * ease(t / d)
    J0 = SORA.joints(W / 2, 980, pose("stand"))
    hy = J0["neck"][1] - 19 * S * SORA.head_k * 0.92
    cv.save()
    cv.translate(0, H / 2 - hy)
    cam(cv, z, W / 2, hy)
    J, rg = sora(cv, W / 2, 980, pose("stand"), t, "shock" if t < 2.2 else "empty", facing=1, ring_s=0, look=0.6)
    cv.restore()
    vignette(cv, 0.7)


@shot(lines=[("VOICE", "Murderer.", "人殺し。", 1.6),
             ("BULLY", "Some hero.", "何がヒーローだよ。"),
             ("ANCHOR", "Monster.", "化け物。")],
      pre=1.6, gap=0.1, post=0.7, grade="cold", sfx=[(0.0, "notif_storm", 1)])
def s20_sns(cv, t, d, T, E):
    rect(cv, -10, -10, W + 20, H + 20, (14, 14, 20))
    good = [("HERO!!", (220, 240, 255)), ("GOAT", (220, 240, 255)), ("he saved us all", (220, 240, 255)),
            ("LEGEND", (220, 240, 255)), ("thank you Sora", (220, 240, 255)), ("HERO!!!", (220, 240, 255)),
            ("best day ever", (220, 240, 255))]
    bad = [("MURDERER", (255, 215, 215)), ("37 PEOPLE.", (255, 215, 215)), ("MONSTER", (255, 215, 215)),
           ("he didn't even look back", (255, 215, 215)), ("ARREST HIM", (255, 215, 215)),
           ("my sister was in there", (255, 215, 215)), ("some hero", (255, 215, 215))]
    flipped = int(clamp((t - 1.0) / 2.6) * len(bad))
    items = bad[:flipped] + good[flipped:]
    cv.save()
    cam(cv, 1 + 0.15 * t / d, W / 2, H / 2, *shake_xy(t, 2 * clamp(t - 1.5)))
    phone(cv, W / 2, H / 2 + 20, items, t)
    cv.restore()
    for k, tt in enumerate(T):
        s_ = ("MURDERER", "SOME HERO", "MONSTER")[k]
        sticker(cv, s_, (420, 1500, 480)[k], (300, 640, 820)[k], t - tt, size=110, rgb=(255, 60, 60),
                rot=(-8, 6, 3)[k], life=99, outline=(255, 255, 255))


@shot(lines=[("VOICE", "He won't even bleed!", "あいつ、血も出ねえのかよ！", 1.9),
             ("N", "I couldn't even be punished.", "罰を受けることすら、できなかった。")],
      pre=1.9, post=0.6, grade="cold",
      sfx=[(0.4, "stop_soft", 0.6), (0.8, "stop_soft", 0.6), (1.1, "stop_soft", 0.6), (1.5, "stop_soft", 0.6),
           ("T1", "drop_stones", 1), (0, "street_night", 1)])
def s21_stones(cv, t, d, T, E):
    bg_street(cv, night=True, t=t)
    J, rg = sora(cv, 820, GROUND, pose("slump", head=24), t, "sad", facing=1)
    cx, cy, r = rg
    throws = [0.4, 0.8, 1.1, 1.5, 1.8, 2.3]
    for i, x in enumerate((1260, 1420, 1580, 1740)):
        thr = any(h - 0.3 <= t < h for h in throws[i::4])
        CROWD.draw(cv, x, GROUND, pose("throw" if thr else "point"), facing=-1, expr="angry", t=t)
    for k, h in enumerate(throws):
        kk = ease_out(seg(t, h - 0.3, h))
        sx_ = lerp(1300 + k * 70, cx + r + 10, kk)
        sy_ = lerp(560, cy - 100 + (k % 4) * 60, kk)
        if t > T[1]:
            sy_ = lerp(sy_, GROUND - 10, ease_in(clamp((t - T[1] - k * 0.05) * 2.5)))
        if t >= h - 0.3:
            if k % 3 == 2:
                cv.drawOval(skia.Rect.MakeXYWH(sx_ - 14, sy_ - 18, 28, 36), paint((245, 240, 225)))
            else:
                stone(cv, sx_, sy_, 14)
        if h <= t < h + 0.5:
            contact(cv, cx + r, sy_, t - h, 0.7)
    emote(cv, "gloom", J["head"][0], J["head"][1] - 70, t - T[1], life=99)


@shot(lines=[("N", "I saved thousands of people.", "何千人も、救ったんだ。", 0.6),
             ("N", "...Right?", "…そうだよね？", None)],
      pre=0.6, post=1.3, grade="cold", sfx=[(0.0, "room_night", 1)])
def s22_home(cv, t, d, T, E):
    T[1] = max(T[1], E[0] + 1.1)
    bg_room(cv, night=True)
    rect(cv, 0, 0, W, H, (0, 0, 20), 60)
    z = 1.0 + 0.35 * ease(t / d)
    cv.save()
    cam(cv, z, 560, 700)
    J, rg = sora(cv, 520, 785, pose("lie"), t, "empty" if t < T[1] else "teary", facing=1, rot=-90, look=-1)
    cv.restore()
    vignette(cv, 0.6)


# ======================================================================= ACT 4 – MIO
@shot(lines=[("N", "Her dad was in that shelter.", "その子のお父さんは、あの避難所にいた。", 0.5),
             ("MIO", "Why won't it hit you?!", "なんで当たらないの！？", None),
             ("MIO", "My daddy couldn't dodge!", "パパは、よけられなかったのに！")],
      pre=0.5, post=0.5, music="night", grade="cold",
      sfx=[("E0+0.5", "stop_soft", 0.7), ("E0+1.0", "stop_soft", 0.7), ("E0+1.45", "stop_soft", 0.7), ("T2", "sob", 1)])
def s23_mio(cv, t, d, T, E):
    throws = [E[0] + 0.5, E[0] + 1.0, E[0] + 1.45]
    T[1] = max(T[1], throws[-1] + 0.15)
    bg_memorial(cv, t)
    z = 1 + 0.15 * ease(seg(t, T[2] - 0.3, T[2] + 0.4))
    cv.save()
    cam(cv, z, 760, 700)
    J, rg = sora(cv, 1300, GROUND, pose("stand", head=10), t, "sad" if t < T[2] else "teary", facing=-1)
    cx, cy, r = rg
    thr = any(h - 0.3 <= t < h for h in throws)
    MIO.draw(cv, 640, GROUND, pose("throw" if thr else ("cry" if t > T[2] else "stand")), facing=1,
             expr="mad_cry" if t > E[0] else "sad", t=t)
    for k, h in enumerate(throws):
        if t >= h - 0.3:
            kk = ease_out(seg(t, h - 0.3, h))
            stone(cv, lerp(690, cx - r - 12, kk), lerp(GROUND - 160, cy - 60 + k * 50, kk), 12)
        contact(cv, cx - r, cy - 60 + k * 50, t - h, 0.8)
    cv.restore()


@shot(lines=[("N", "I wanted it to hit me.", "当たってほしかった。", 0.3),
             ("N", "It wouldn't let me.", "でも、それすら許されなかった。")],
      pre=0.3, post=0.5, grade="cold", sfx=[(0.2, "strain", 1)])
def s24_try(cv, t, d, T, E):
    bg_memorial(cv, t)
    wob = math.sin(t * 60) * 5
    cv.save()
    cam(cv, 1.55, 1300, 560, dx=wob)
    J, rg = sora(cv, 1300, GROUND, pose("strain", head=14), t, "strain", facing=-1,
                 ring_s=1.0 + 0.4 * math.sin(t * 30), blood=seg(t, 0.8, 2.0))
    cx, cy, r = rg
    for k in range(3):
        stone(cv, cx - r - 12, cy - 60 + k * 50, 12)
    cv.restore()
    vignette(cv, 0.5)


@shot(lines=[("SORA", "...I'm sorry.", "…ごめんなさい。", 2.4)],
      pre=2.4, post=1.4, grade="cold", sfx=[(0.5, "grab", 1), (1.2, "kneel", 1), ("E0+0.3", "run_away", 1)])
def s25_sorry(cv, t, d, T, E):
    bg_memorial(cv, t)
    grab = ease(seg(t, 0.2, 0.6))
    kneel = ease(seg(t, 1.0, 2.0))
    p = pose("reach", "bow", kneel) if t > 0.6 else pose("stand", "reach", grab, head=10)
    J, rg = sora(cv, 1150, GROUND, p, t, "sad" if t < 1.0 else "teary", facing=-1)
    cx, cy, r = rg
    if t < 0.55:
        for k in range(3):
            stone(cv, cx - r - 12 if k else lerp(cx - r - 12, J["hr"][0], grab), cy - 60 + k * 50, 12)
    else:
        stone(cv, J["hr"][0], J["hr"][1], 12)
    mx = 640 if t < E[0] + 0.3 else 640 - (t - E[0] - 0.3) * 600
    MIO.draw(cv, mx, GROUND, pose("cry") if t < E[0] + 0.3 else walk(t * 2, run=True),
             facing=1 if t < E[0] + 0.3 else -1, expr="cry", t=t)


# ======================================================================= ACT 5 – CHOICE
def shelter_scene(cv, t, kx, mouth=0.0, arm=0.0, lean=0.0, night=False):
    fight_bg(cv, t)
    shelter(cv, 140, 880, w=560, h=440, t=t)
    kaiju(cv, kx, 880, 0.9, t, facing=-1, rgb=(30, 14, 18), mouth=mouth, arm=arm, lean=lean, eye=1)


@shot(lines=[("N", "A week later, a second one came.", "1週間後、2体目が来た。", 0.6),
             ("N", "Heading straight for a shelter.", "まっすぐ、避難所に向かって。")],
      pre=0.6, post=0.4, music="tension", sfx=[(0.0, "siren", 1), (0.3, "roar", 1), (0.0, "stomps", 1)],
      screen=[(0.3, 4.0, "EVACUATION SHELTER", "避難所")])
def s26_second(cv, t, d, T, E):
    cv.save()
    cam(cv, 1 + 0.08 * t / d, 600, 600, *shake_xy(t, 5 + 10 * (abs(math.sin(t * 2.2)) > 0.97)))
    shelter_scene(cv, t, lerp(1750, 1450, t / d), mouth=0.4)
    cv.restore()


@shot(lines=[("N", "No big attacks this time.", "今度は、大技は使えない。", 0.4),
             ("N", "So I used the only shield I had.", "だから、使える盾はひとつだけ。"),
             ("N", "Me.", "僕だ。", None)],
      pre=0.4, post=0.5, music="tension")
def s27_stand(cv, t, d, T, E):
    T[2] = max(T[2], E[1] + 0.5)
    shelter_scene(cv, t, 1450, mouth=0.3)
    cv.save()
    cam(cv, 1 + 0.5 * ease(seg(t, T[2] - 0.2, T[2] + 0.3)), 860, 620)
    J, rg = sora(cv, 860, GROUND, pose("guard"), t, "determined", facing=1)
    cv.restore()
    if T[0] < t < E[0] + 0.2:   # thought bubble: big attack = shelter gone
        rect(cv, 1250, 140, 520, 300, (255, 255, 255), 240, r=30)
        cv.drawLine(1300, 300, 1720, 280, paint((200, 230, 255), 255, stroke=50, blur=6))
        cv.drawLine(1320, 180, 1700, 400, paint((230, 30, 30), 255, stroke=22))
        cv.drawLine(1700, 180, 1320, 400, paint((230, 30, 30), 255, stroke=22))


@shot(lines=[("SORA", "Not... this time!", "今度は…させない！", 3.2)],
      pre=3.2, post=1.4, music="battle",
      sfx=[(0.3, "blip", 1), (0.5, "stop_big", 1), (1.2, "blip", 1), (1.4, "stop_big", 1), (2.1, "blip", 1),
           (2.3, "stop_big", 1), (2.9, "stop_big", 1), ("E0+0.2", "blip", 1), ("E0+0.4", "stop_big", 1)])
def s28_block(cv, t, d, T, E):
    hits = [0.5, 1.4, 2.3, 2.9, E[0] + 0.4]
    spots = [(820, GROUND), (720, 620), (930, 760), (930, 760), (820, GROUND)]
    dx, dy = shake_xy(t, shake_amt(t, hits, 28, 6))
    cv.save()
    cam(cv, 1 + sum(punch(t, h, 0.12) for h in hits), 820, 620, dx=dx, dy=dy)
    arm = sum(math.sin(math.pi * seg(t, h - 0.5, h + 0.2)) for h in hits)
    shelter_scene(cv, t, 1400, mouth=0.5, arm=min(1, arm), lean=-4 * min(1, arm))
    idx = max([i for i, h in enumerate(hits) if t >= h - 0.2] or [0])
    sx, sy = spots[idx]
    used = idx / len(hits)
    flick = 0.3 + 0.6 * used
    J, rg = sora(cv, sx, sy, pose("brace"), t, "strain" if t < T[0] else "angry", facing=1, flicker=flick,
                 blood=clamp(used * 1.5), lift=0 if sy == GROUND else 10)
    for h in hits:
        blip(cv, sx, sy - 160, t - h + 0.2)
        contact(cv, rg[0] + rg[2], rg[1], t - h)
        shockwave(cv, rg[0] + rg[2], rg[1], t - h, size=500)
    cv.restore()
    for h in hits:
        if impact(cv, t, h, 0.07):
            burst(cv, 1000, 600, 0.05, (255, 255, 255), n=18, size=320)
    speedlines(cv, 900, 600, t, 0.35, (255, 255, 255), n=30, inner=480)


@shot(lines=[("SORA", "Everything I've got!", "ありったけ、全部！", 1.6),
             ("N", "I used every last drop.", "最後の一滴まで、使い切った。", None)],
      pre=1.6, post=0.6, music="stop",
      sfx=[(0.2, "blip", 1), (0.9, "charge", 1), ("E0+0.1", "blast", 1), ("E0+0.1", "boom", 1),
           ("E0+0.9", "shatter", 1)])
def s29_sea(cv, t, d, T, E):
    fire = E[0] + 0.1
    T[1] = max(T[1], fire + 1.8)
    gradient_bg(cv, (40, 50, 80), (120, 120, 140))
    rect(cv, -200, 760, W + 400, 400, (40, 70, 110))
    for i in range(8):
        cv.drawLine(i * 280 - (t * 60) % 280, 800 + i * 30, i * 280 + 120 - (t * 60) % 280, 800 + i * 30,
                    paint((200, 220, 240), 120, stroke=3))
    if t < fire + 0.5:
        kaiju(cv, 1300, 1000, 0.9, t, facing=-1, rgb=(30, 14, 18), mouth=0.6, lean=-0.1)
    cv.save()
    cam(cv, 1 + 0.25 * ease(seg(t, 0.4, fire)) * (t < fire) + punch(t, fire, 0.2, 3), 600, 500,
        *shake_xy(t, 8 * (t < fire) * (t > 0.9) + shake_amt(t, [fire], 40, 3)))
    J, rg = sora(cv, 600, 560, pose("blast"), t, "angry" if t < fire + 0.8 else "soft", facing=1, fig=TINY,
                 flicker=0.9, ring_s=1.0 if t < fire + 0.9 else 0, blood=1.0)
    blip(cv, 600, 500, t - 0.2)
    hx, hy = J["hr"]
    if t < fire:
        r = 10 + 100 * ease(seg(t, 0.9, fire))
        cv.drawCircle(hx + 30, hy, r * 1.8, paint((180, 220, 255), 120, blur=30))
        cv.drawCircle(hx + 30, hy, r, paint((245, 250, 255)))
    elif t < fire + 1.0:
        k = seg(t, fire, fire + 1.0)
        cv.drawLine(hx, hy, W + 400, hy + 100, paint((200, 230, 255), 255 * (1 - k), stroke=300, blur=20))
        cv.drawLine(hx, hy, W + 400, hy + 100, paint((255, 255, 255), 255 * (1 - k), stroke=140))
    if fire + 0.9 <= t < fire + 1.8:   # the ring shatters
        rg = rg or (J["chest"][0] * 0.5 + J["hip"][0] * 0.5, J["chest"][1] * 0.5 + J["hip"][1] * 0.5 - 14, 92)
        k = seg(t, fire + 0.9, fire + 1.8)
        rnd = random.Random(5)
        for i in range(26):
            a = rnd.uniform(0, math.tau)
            rr = rg[2] + 200 * ease_out(k) * rnd.uniform(0.5, 1.3)
            x, y = rg[0] + math.cos(a) * rr, rg[1] + math.sin(a) * rr + 300 * k * k
            poly(cv, [(x, y), (x + 14, y + 4), (x + 4, y + 18)], (200, 235, 255), 255 * (1 - k))
    cv.restore()
    flash(cv, (1 - seg(t, fire, fire + 1.2)) if t >= fire else 0)


@shot(lines=[("SORA", "...Cold.", "…冷たい。", 2.2),
             ("N", "The first thing to touch me in a year... was the rain.", "1年ぶりに僕に触れたのは…雨だった。")],
      pre=2.2, post=1.0, music="finale", sfx=[(0.0, "waves", 1), (0.6, "rain", 1), (1.6, "drip", 1)])
def s30_beach(cv, t, d, T, E):
    gradient_bg(cv, (90, 100, 120), (150, 150, 160))
    rect(cv, -200, 640, W + 400, 200, (70, 90, 120))
    rect(cv, -200, 820, W + 400, 400, (200, 186, 160))
    z = 1.0 + 1.0 * ease(seg(t, 0.8, 2.4))
    cv.save()
    cam(cv, z, 900, 820)
    J, rg = sora(cv, 900, 870, pose("lie"), t, "empty" if t < 1.6 else ("shock" if t < T[0] + 0.6 else "soft"), facing=1,
                 rot=-90, ring_s=0, blood=0.6, look=-1)
    hx, hy = J["head"]
    rnd = random.Random(int(t * 6))
    if t > 1.6:   # drops land on his face
        for i in range(3):
            cv.drawCircle(hx + rnd.uniform(-30, 30), hy + rnd.uniform(-30, 30), 4, paint((150, 200, 240), 230))
    cv.restore()
    rain(cv, t, seed=8, n=int(400 * clamp((t - 0.4) / 1.5)), alpha=140)
    if 1.6 <= t < 2.0:
        sticker(cv, "!", hx * z - 900 * (z - 1) + 60, 300, t - 1.6, size=120, rgb=(140, 210, 255), life=0.8)


@shot(lines=[("MIO", "...Thank you.", "…ありがとう。", 2.6),
             ("MIO", "This time.", "今度は。")],
      pre=2.6, post=1.2, music=None, sfx=[(1.8, "tap", 1), (2.2, "tap", 0.7), ("T0", "sob", 0.6)])
def s31_fist(cv, t, d, T, E):
    gradient_bg(cv, (90, 100, 120), (150, 150, 160))
    rect(cv, -200, 640, W + 400, 200, (70, 90, 120))
    rect(cv, -200, 820, W + 400, 400, (200, 186, 160))
    cv.save()
    cam(cv, 1.25, 900, 760)
    J, rg = sora(cv, 860, 860, pose("lie"), t, "teary" if t > 1.8 else "soft", facing=1, rot=-90, ring_s=0, blood=0.6,
                 look=-1)
    run = ease_out(seg(t, 0.0, 1.2))
    mx = lerp(1700, 1040, run)
    hitting = 1.6 < t < 2.5
    MIO.draw(cv, mx, 880, pose("kneel", ua_r=60 + 40 * math.sin(t * 14) * hitting, fa_r=30) if t > 1.2 else walk(t * 2, run=True),
             facing=-1, expr="mad_cry" if t < T[0] else "cry", t=t)
    for h in (1.8, 2.2):
        if h <= t < h + 0.3:
            burst(cv, 930, 800, t - h, (255, 230, 160), n=8, size=60)
    cv.restore()
    sticker(cv, "tap.", 980, 520, t - 1.8, size=80, rgb=(255, 255, 255), life=1.2, rot=-4)
    rain(cv, t, seed=8, n=300, alpha=110)


@shot(lines=[("MOM", "...There you are.", "…おかえり。", 1.2),
             ("KEN", "Up top!", "ハイタッチ！")],
      pre=1.2, post=2.2, sfx=[(0.6, "pat", 1), ("E1+0.4", "clap", 1), (0.0, "monitor", 1)])
def s32_hospital(cv, t, d, T, E):
    clap = E[1] + 0.4
    rect(cv, -200, -100, W + 400, GROUND + 100, (226, 234, 236))
    rect(cv, -200, GROUND, W + 400, H, (190, 200, 202))
    rect(cv, 1400, 200, 300, 220, (200, 225, 245))
    rect(cv, 520, 760, 640, 40, (245, 245, 245))
    for lx in (540, 1140):
        rect(cv, lx, 800, 14, 100, INK)
    cv.save()
    cam(cv, 1 + punch(t, clap, 0.2, 5), 960, 560, *shake_xy(t, shake_amt(t, [clap], 18, 8)))
    up = ease(seg(t, T[1] + 0.2, clap))
    J, rg = sora(cv, 900, 837, pose("sit", "highfive", up, th_l=88, sh_l=-88, th_r=84, sh_r=-84), t,
                 "teary" if t < clap else "grin", facing=1, ring_s=0)
    pat = ease(seg(t, 0.2, 0.6))
    MOM.draw(cv, 700, GROUND, pose("stand", "pat", pat), facing=1, expr="cry" if t > 0.8 else "sad", t=t)
    kin = ease_out(seg(t, 0.6, 1.6))
    KEN.draw(cv, lerp(1700, 1140, kin), GROUND, pose("stand", "highfive", up) if kin >= 1 else walk(t * 1.4),
             facing=-1, expr="grin", t=t)
    if t >= clap:
        hx = (J["hr"][0] + 1100) / 2
        burst(cv, hx, J["hr"][1] - 10, t - clap, (255, 220, 80), n=14, size=160)
    cv.restore()
    sticker(cv, "CLAP!", 1020, 200, t - clap, size=190, rgb=(255, 214, 40), rot=-8, life=99)


@shot(lines=[("N", "It came back three days later.", "3日後、能力は戻った。", 0.8),
             ("N", "But I remember what it felt like...", "でも、僕は覚えてる。"),
             ("N", "to be touched.", "…触れられた感覚を。")],
      pre=0.8, post=1.0, music="end", sfx=[(0.0, "rain", 1)])
def s33_after(cv, t, d, T, E):
    bg_street(cv, rainy=True, t=t)
    J, rg = sora(cv, 860, GROUND, walk(t * 0.6), t, "soft", facing=1)
    KEN.draw(cv, 1080, GROUND, walk(t * 0.6 + 0.5), facing=1, expr="happy", t=t)
    ux, uy = 960, 480
    cv.drawArc(skia.Rect.MakeXYWH(ux - 220, uy - 130, 440, 260), 180, 180, True, paint((60, 140, 220)))
    cv.drawLine(ux, uy, 1060, 700, paint(INK, 255, stroke=6))
    rain(cv, t, seed=3, n=380, ring=(ux, uy + 10, 220), alpha=150)


@shot(lines=[], pre=0, post=0, min_dur=5.0, music=None, sfx=[(0.3, "ring_soft", 1)],
      screen=[(0.5, 5.0, "UNTOUCHABLE", "UNTOUCHABLE（触れられない僕）")])
def s34_title(cv, t, d, T, E):
    rect(cv, -10, -10, W + 20, H + 20, (6, 8, 14))
    k = ease(seg(t, 0.3, 1.5)) * (1 - ease(seg(t, 4.2, 5.0)))
    infinity_ring(cv, W / 2, H / 2 - 20, 260, t, k)
    text(cv, "UNTOUCHABLE", W / 2, H / 2 + 40, 170, (235, 240, 250), 255 * k, path=FONT_TITLE)


# ======================================================================= EXTRA BEATS
@shot(lines=[("N", "Mosquitoes? Blocked.", "蚊？　ブロック。", 0.2),
             ("N", "Bird poop? Blocked.", "鳥のフン？　ブロック。"),
             ("N", "Mom's slipper? Blocked.", "母さんのスリッパ？　ブロック。"),
             ("N", "Pop quiz?", "抜き打ちテスト？"),
             ("N", "...Yeah, that one still got me.", "…うん、それはさすがに食らった。")],
      gap=0.35, post=0.8, grade="pop",
      sfx=[("T0+0.6", "stop_soft", 1), ("T0+0.7", "pop", 1), ("T1+0.6", "stop_soft", 1), ("T1+0.7", "pop", 1),
           ("T2+0.5", "stop_soft", 1), ("T2+0.6", "pop", 1), ("T4", "buzzer", 1)])
def s05b_perks(cv, t, d, T, E):
    seg_i = max([i for i in range(4) if t >= T[i] - 0.25] or [0])
    tt = t - T[seg_i]
    z = 1.18 + punch(tt, 0.6, 0.08)
    cv.save()
    cam(cv, z, W / 2, 600)
    if seg_i == 0:
        bg_room(cv)
        J, rg = sora(cv, W / 2, GROUND, pose("relax"), t, "smug", facing=1)
        cx, cy, r = rg
        k = ease_out(clamp(tt / 0.6))
        mx_, my_ = lerp(1500, cx + r + 6, k) + math.sin(t * 40) * 6 * (k < 1), lerp(300, cy - 60, k)
        cv.drawCircle(mx_, my_, 7, paint(INK))
        for sgn in (-1, 1):
            cv.drawOval(skia.Rect.MakeXYWH(mx_ - 4 + sgn * 8, my_ - 16 + math.sin(t * 90) * 3, 12, 8), paint((200, 220, 240), 200))
        contact(cv, cx + r, cy - 60, tt - 0.6, 0.6)
        lbl = "BLOCKED"
    elif seg_i == 1:
        bg_street(cv, t=t)
        J, rg = sora(cv, W / 2, GROUND, pose("relax"), t, "smug" if tt < 0.6 else "huh", facing=1, look=0.8)
        cx, cy, r = rg
        bx = W / 2 + 300 - tt * 300
        poly(cv, [(bx - 30, 160), (bx, 140), (bx + 30, 160), (bx, 150)], INK)
        k = ease_in(clamp((tt - 0.1) / 0.5))
        py = lerp(170, cy - r - 6, k)
        cv.drawCircle(W / 2 + 20, py, 10, paint((245, 245, 240)))
        cv.drawCircle(W / 2 + 20, py, 10, paint(INK, 255, stroke=3))
        contact(cv, W / 2 + 20, cy - r, tt - 0.6, 0.6)
        lbl = "BLOCKED"
    elif seg_i == 2:
        bg_dining(cv)
        J, rg = sora(cv, 800, GROUND, pose("relax"), t, "grin", facing=1)
        cx, cy, r = rg
        MOM.draw(cv, 1500, GROUND, pose("throw" if tt < 0.3 else "point"), facing=-1, expr="angry", t=t)
        k = ease_out(clamp(tt / 0.5))
        sx_, sy_ = lerp(1450, cx + r + 30, k), lerp(520, cy - 30, k)
        cv.save()
        cv.translate(sx_, sy_)
        cv.rotate(tt * 900 if k < 1 else 30)
        rect(cv, -36, -14, 72, 28, (230, 90, 120), r=12)
        cv.restore()
        contact(cv, cx + r, cy - 30, tt - 0.5, 0.6)
        emote(cv, "vein", 1460, 360, tt, life=9)
        lbl = "BLOCKED"
    else:
        bg_class(cv)
        chair(cv, 1000, facing=1)
        J, rg = sora(cv, 1000, GROUND, pose("sit", ua_r=70, fa_r=40), t, "neutral" if t < T[4] else "shock", facing=1)
        if t >= T[4]:
            rect(cv, 1080, 640, 160, 200, (250, 250, 250))
            text(cv, "12", 1160, 760, 90, (220, 30, 30), path=FONT_TITLE)
            emote(cv, "sweat", J["head"][0] + 70, J["head"][1] - 30, t - T[4], life=9)
        lbl = None
    cv.restore()
    if lbl:
        sticker(cv, lbl, W / 2 + 420, 220, tt - 0.6, size=110, rgb=(110, 230, 120), rot=-6, life=1.6)
    if seg_i == 3 and t >= T[4]:
        sticker(cv, "12/100", W / 2 - 400, 220, t - T[4], size=130, rgb=(255, 70, 60), rot=5, life=99)


@shot(lines=[("KEN", "Dude. You're literally a cheat code.", "お前、マジでチートじゃん。", 0.2),
             ("SORA", "I know.", "知ってる。")],
      post=0.7, grade="pop", sfx=[("T1", "sparkle", 1)])
def s06b_ken(cv, t, d, T, E):
    bg_hall(cv)
    cv.save()
    cam(cv, 1.2 + punch(t, T[1], 0.1), 960, 600)
    KEN.draw(cv, 1200, GROUND, pose("point"), facing=-1, expr="shock" if t < T[1] else "grin", t=t)
    J, rg = sora(cv, 760, GROUND, pose("peace") if t >= T[1] else pose("pockets"), t,
                 "smug" if t < T[1] else "grin", facing=1)
    cv.restore()
    emote(cv, "sparkle", 640, 300, t - T[1], life=9)


@shot(lines=[("N", "My dodgeball clip went viral.", "ドッジボールの動画がバズった。", 0.3),
             ("N", "Two million views.", "200万回再生。")],
      post=0.6, grade="pop", sfx=[(0.2, "notif_storm", 1), ("T1", "drop", 1)])
def s08b_viral(cv, t, d, T, E):
    rect(cv, -10, -10, W + 20, H + 20, (255, 120, 160))
    for i in range(14):
        a0 = i * math.tau / 14 - t * 0.3
        poly(cv, [(W / 2, H / 2), (W / 2 + math.cos(a0) * 2400, H / 2 + math.sin(a0) * 2400),
                  (W / 2 + math.cos(a0 + 0.2) * 2400, H / 2 + math.sin(a0 + 0.2) * 2400)], (255, 150, 185))
    views = int(2_000_000 * ease(clamp(t / max(0.1, T[1] + 0.3))))
    items = [(f"▶ {views:,} views", (230, 240, 255)), ("he's INVINCIBLE", (230, 240, 255)), ("bro is built different", (230, 240, 255)),
             ("HOW", (230, 240, 255)), ("cheat code irl", (230, 240, 255)), ("marry me", (230, 240, 255))]
    cv.save()
    cam(cv, 1 + punch(t, T[1], 0.1), W / 2, H / 2)
    phone(cv, 560, H / 2 + 40, items, t, title="TRENDING")
    J, rg = sora(cv, 1300, GROUND, pose("peace"), t, "grin", facing=-1, blush=0.6)
    cv.restore()
    sticker(cv, "VIRAL", 1300, 170, t - T[1], size=170, rgb=(255, 255, 255), rot=-6, life=99, outline=(200, 40, 90))


@shot(lines=[("SORA", "Hey, big guy. Over here.", "おーい、デカいの。こっちだ。", 0.3)],
      post=2.2, sfx=[("E0+0.1", "roar", 1.1), ("E0+0.1", "rumble", 1)])
def s13b_taunt(cv, t, d, T, E):
    roar = E[0] + 0.1
    dx, dy = shake_xy(t, 10 * (roar <= t < roar + 1.8))
    cv.save()
    cam(cv, 1.0 + 0.1 * ease(seg(t, 0, roar)), 900, 500, dx=dx, dy=dy)
    gradient_bg(cv, (120, 140, 170), (220, 200, 180))
    kaiju(cv, 1450, 1500, 2.1, t, facing=-1, mouth=ease(seg(t, roar - 0.2, roar + 0.2)) * (1 - seg(t, roar + 1.8, roar + 2.1)))
    J, rg = sora(cv, 700, 700, pose("float", head=-6), t, "smug" if t < roar else "empty", facing=1, fig=SORA)
    cx, cy, r = rg
    if roar <= t < roar + 1.8:
        for i in range(10):
            y = cy - r + i * (2 * r / 9)
            x0 = 1500 - ((t * 2200 + i * 160) % 600)
            cv.drawLine(x0, y, max(cx + r * 0.9, x0 - 180), y, paint((240, 240, 250), 160, stroke=5))
        contact(cv, cx + r, cy, (t - roar) % 0.3, 0.7)
    cv.restore()
    sticker(cv, "...", 640, 260, t - roar - 1.0, size=140, rgb=(255, 255, 255), life=99)


@shot(lines=[("VOICE", "How does it feel to be a hero?", "ヒーローになった気分は？", 0.3),
             ("SORA", "Honestly? Easy.", "正直？　楽勝。")],
      post=0.8, sfx=[(0.1, "flashpop", 1), (0.6, "flashpop", 1), ("T1", "flashpop", 1), (0, "cheer", 0.6)])
def s16b_interview(cv, t, d, T, E):
    fight_bg(cv, t, gone=(6, 7, 8, 9), dust=0.2)
    cv.save()
    cam(cv, 1.35, 900, 560)
    J, rg = sora(cv, 900, GROUND, pose("pockets"), t, "smug" if t < T[1] else "grin", facing=1, look=0.5)
    for i, (mx_, my_) in enumerate(((1200, 560), (1260, 640), (640, 600))):
        cv.drawLine(mx_ + (300 if mx_ > 900 else -300), my_ + 80, mx_, my_, paint(INK, 255, stroke=10))
        cv.drawCircle(mx_, my_, 22, paint((60, 60, 70)))
    cv.restore()
    for tf in (0.1, 0.6, T[1]):
        if tf <= t < tf + 0.1:
            flash(cv, 0.6)


@shot(lines=[("KEN", "...Did you even look behind it?", "…あの後ろ、見てたのかよ。", 1.6)],
      pre=1.6, post=2.0, grade="cold", sfx=[(0.0, "class_quiet", 1)])
def s21b_class(cv, t, d, T, E):
    bg_class(cv)
    chair(cv, 980, facing=1)
    cv.save()
    cam(cv, 1.0 + 0.25 * ease(t / d), 1050, 620)
    J, rg = sora(cv, 980, GROUND, pose("sit_slump"), t, "sad", facing=1)
    rect(cv, 1030, 770, 300, 16, (150, 110, 70))
    text(cv, "MURDERER", 1180, 765, 34, (200, 30, 30), path=FONT_TITLE)
    KEN.draw(cv, 1500, GROUND, pose("stand", head=8), facing=-1 if t < E[0] + 0.8 else 1, expr="angry", t=t)
    cv.restore()
    for i, x in enumerate((200, 420, 640)):
        CROWD.draw(cv, x, GROUND, pose("stand", head=-6), facing=1, expr="empty", t=t, alpha=200)


@shot(lines=[("MOM", "...Dinner's ready.", "…ご飯、できてるよ。", 1.8),
             ("N", "She never said anything else. That was worse.", "母さんは、それ以上何も言わなかった。それが一番つらかった。")],
      pre=1.8, post=0.9, grade="cold", sfx=[(0.0, "clock_tick", 1), (0.6, "scrub", 1)])
def s21c_mom(cv, t, d, T, E):
    rect(cv, -10, -10, W + 20, H + 20, (52, 56, 76))
    rect(cv, 700, 220, 520, 680, (120, 90, 70))
    cv.drawCircle(1160, 580, 12, paint((220, 200, 120)))
    fade = 1 - 0.35 * ease(seg(t, 0.4, 3.0))
    text(cv, "LEAVE", 960, 520, 190, (220, 30, 40), 255 * fade, path=FONT_TITLE)
    text(cv, "MURDERER", 960, 680, 90, (220, 30, 40), 200 * fade, path=FONT_TITLE)
    rect(cv, -200, GROUND, W + 400, H, (40, 40, 54))
    MOM.draw(cv, 640, GROUND, pose("pat", ua_r=110 + 20 * math.sin(t * 10), fa_r=40), facing=1, expr="sad", t=t)
    J, rg = sora(cv, 1400, GROUND, pose("slump", head=20), t, "sad", facing=-1)


@shot(lines=[("MIO", "...It's him.", "…あの人だ。", 1.4)],
      pre=1.4, post=1.0, music="tension", sfx=[(0.0, "rumble", 1)])
def s26b_window(cv, t, d, T, E):
    dx, dy = shake_xy(t, 6 * (abs(math.sin(t * 2.2)) > 0.9))
    rect(cv, -10, -10, W + 20, H + 20, (60, 56, 52))
    rect(cv, 560, 160, 800, 560, (170, 150, 130))
    cv.save()
    cv.clipRect(skia.Rect.MakeXYWH(580, 180, 760, 520))
    cv.translate(dx, dy)
    gradient_bg(cv, (120, 140, 170), (220, 200, 180), 180, 700, 580, 1340)
    kaiju(cv, 1250, 820, 0.5, t, facing=-1, rgb=(30, 14, 18), mouth=0.3)
    TINY.draw(cv, 900, 700, pose("guard"), facing=1, expr="determined", t=t)
    infinity_ring(cv, 900, 640, 80, t, 1.0)
    cv.restore()
    cv.drawLine(960, 160, 960, 720, paint((90, 80, 70), 255, stroke=12))
    cv.drawRect(skia.Rect.MakeXYWH(560, 160, 800, 560), paint((90, 80, 70), 255, stroke=24, cap=False))
    WFig(S * 1.0, "ribbon").draw(cv, 860, 1120, pose("stand", head=-8), facing=1, expr="scared", t=t)
    WFig(S * 1.3, "mom").draw(cv, 480, 1200, pose("pat", head=-6), facing=1, expr="scared", t=t)


@shot(lines=[("N", "I was running out.", "もう、限界だった。", 0.5),
             ("SORA", "Just... one more.", "あと…一回だけ。")],
      pre=0.5, post=0.6, music="tension", sfx=[(0.2, "heartbeat", 1), (1.4, "heartbeat", 1), (2.6, "heartbeat", 1)])
def s28b_flicker(cv, t, d, T, E):
    shelter_scene(cv, t, 1400, mouth=0.6, arm=ease(seg(t, 0, d)))
    cv.save()
    cam(cv, 1.5, 820, 640)
    J, rg = sora(cv, 820, GROUND, pose("kneel", head=10), t, "strain" if t < T[1] else "determined", facing=1,
                 flicker=0.95, blood=1.0)
    cv.restore()
    rect(cv, 0, 0, W, H, (120, 0, 0), 40 + 30 * math.sin(t * 6))
    vignette(cv, 0.7)


@shot(lines=[("KEN", "You're an idiot.", "…バカだな、お前。", 0.6),
             ("SORA", "Yeah.", "うん。")],
      pre=0.6, post=1.6, sfx=[(0.3, "pat", 1)])
def s32b_hug(cv, t, d, T, E):
    rect(cv, -200, -100, W + 400, GROUND + 100, (226, 234, 236))
    rect(cv, -200, GROUND, W + 400, H, (190, 200, 202))
    cv.save()
    cam(cv, 1.4, 960, 600)
    hug = dict(torso=8, head=8, ua_l=80, fa_l=70, ua_r=86, fa_r=66, th_l=6, sh_l=0, th_r=-6, sh_r=0)
    J, rg = sora(cv, 870, GROUND, pose(hug), t, "teary" if t < T[1] else "soft", facing=1, ring_s=0)
    KEN.draw(cv, 1050, GROUND, pose(hug, head=12), facing=-1, expr="cry", t=t)
    cv.restore()
    emote(cv, "sparkle", 960, 280, t - 0.4, life=99)


@shot(lines=[("N", "Teleporting took some practice.", "瞬間移動は、ちょっと練習が必要だった。", 0.2),
             ("N", "A lot of practice.", "けっこう、練習が必要だった。", None)],
      post=0.6, grade="pop", sfx=[(0.3, "blip", 1), (0.5, "splash", 1), (1.5, "blip", 1), (1.7, "boing", 1),
                                  ("T1", "blip", 1), ("T1+0.2", "bonk", 1)])
def s05c_practice(cv, t, d, T, E):
    T[1] = max(T[1], 2.6)
    k = 0 if t < 1.5 else (1 if t < T[1] else 2)
    st = (0.3, 1.5, T[1])[k]
    tt = t - st
    cv.save()
    cam(cv, 1.15 + punch(tt, 0.2, 0.1), W / 2, 600)
    if k == 0:   # into a pond
        gradient_bg(cv, (150, 210, 240), (200, 230, 200))
        rect(cv, -200, GROUND - 40, W + 400, H, (90, 170, 90))
        cv.drawOval(skia.Rect.MakeXYWH(560, 820, 800, 160), paint((70, 140, 210)))
        J, rg = sora(cv, W / 2, GROUND + 30, pose("shock"), t, "shock", facing=1, look=0.5)
        burst(cv, W / 2, GROUND - 40, tt - 0.2, (120, 190, 250), n=12, size=160)
        sticker(cv, "SPLASH", W / 2 + 380, 260, tt - 0.2, size=120, rgb=(120, 200, 255), life=9)
    elif k == 1:  # on top of a tree
        gradient_bg(cv, (150, 210, 240), (220, 240, 220))
        rect(cv, -200, GROUND, W + 400, H, (90, 170, 90))
        rect(cv, 920, 500, 80, 400, (120, 80, 50))
        cv.drawCircle(960, 430, 260, paint((70, 150, 70)))
        J, rg = sora(cv, 960, 210, pose("shock"), t, "scared", facing=1)
        emote(cv, "sweat", J["head"][0] + 70, J["head"][1] - 30, tt, life=9)
    else:         # face into a fridge
        bg_room(cv)
        rect(cv, 800, 300, 320, 600, (235, 240, 245), r=16)
        cv.drawRect(skia.Rect.MakeXYWH(800, 300, 320, 600), paint(INK, 255, stroke=6, cap=False))
        J, rg = sora(cv, 1000, GROUND, pose("fall"), t, "strain", facing=-1)
        emote(cv, "!?", 1150, 300, tt - 0.2, life=9)
    cv.restore()
    if k >= 1:
        sticker(cv, "FAIL x" + str(k + 1), 360, 220, tt, size=110, rgb=(255, 70, 60), rot=-8, life=9)


@shot(lines=[("KEN", "So what are you gonna do with it?", "で、その力、どうすんの？", 0.4),
             ("SORA", "Save the world. Obviously.", "世界を救う。決まってんじゃん。")],
      pre=0.4, post=0.8, grade="pop", sfx=[("T1", "sparkle", 1), (0, "wind", 1)])
def s08c_roof(cv, t, d, T, E):
    gradient_bg(cv, (255, 170, 110), (255, 220, 170))
    city_skyline(cv, 760, t, lit=0.2, seed=9)
    rect(cv, -200, 760, W + 400, 400, (150, 150, 160))
    rect(cv, -200, 740, W + 400, 30, (120, 120, 130))
    cv.save()
    cam(cv, 1.1 + 0.1 * ease(seg(t, T[1], T[1] + 0.4)), 900, 600)
    KEN.draw(cv, 1150, 900, pose("sit", head=-6), facing=-1, expr="happy" if t < T[1] else "grin", t=t)
    J, rg = sora(cv, 760, 900, pose("cheer") if t >= T[1] else pose("sit", head=-10), t,
                 "happy" if t < T[1] else "grin", facing=1)
    cv.restore()
    emote(cv, "sparkle", 700, 260, t - T[1], life=99)


@shot(lines=[("N", "It threw a building at me.", "ビルを投げてきた。", 1.8),
             ("N", "Rude.", "失礼なやつ。")],
      pre=1.8, post=0.6, sfx=[(0.3, "swing", 1), (1.3, "stop_big", 1), (1.3, "debris", 1)])
def s14b_building(cv, t, d, T, E):
    hit = 1.3
    dx, dy = shake_xy(t, shake_amt(t, [hit], 30, 5))
    cv.save()
    cam(cv, 1 + punch(t, hit, 0.12), 700, 600, dx=dx, dy=dy)
    fight_bg(cv, t, gone=(9,))
    kaiju(cv, 1450, 880, 0.95, t, facing=-1, arm=1 - ease(seg(t, 0.2, 0.8)), mouth=0.4)
    J, rg = sora(cv, 560, 650, pose("float", head=-6), t, "empty" if t < T[1] else "smug", facing=1, fig=TINY)
    cx, cy, r = rg
    k = ease_out(seg(t, 0.3, hit))
    bx, by = lerp(1300, cx + r, k), lerp(300, cy - 150, k)
    cv.save()
    cv.translate(bx, by)
    cv.rotate(-60 * k)
    building(cv, 0, 150, 340, 0, rgb=(96, 104, 124), lit=0.3, seed=4)
    cv.restore()
    if t >= hit:
        contact(cv, cx + r, cy, t - hit)
        shockwave(cv, cx + r, cy, t - hit, size=500)
    cv.restore()
    if impact(cv, t, hit, 0.08):
        burst(cv, 900, 450, 0.05, (255, 255, 255), n=18, size=320)
    sticker(cv, "RUDE.", 1300, 240, t - T[1], size=130, rgb=(255, 214, 40), rot=6, life=99)


@shot(lines=[("MOM", "I can't even hold you.", "…抱きしめることも、できないのね。", 1.5)],
      pre=1.5, post=2.2, grade="cold", sfx=[(0.6, "stop_soft", 0.5), ("E0+0.2", "sob_soft", 1)])
def s21d_hug(cv, t, d, T, E):
    bg_dining(cv)
    rect(cv, 0, 0, W, H, (0, 0, 30), 70)
    cv.save()
    cam(cv, 1.35 + 0.15 * ease(t / d), 960, 600)
    J, rg = sora(cv, 880, GROUND, pose("slump", head=18), t, "sad" if t < E[0] else "teary", facing=1)
    cx, cy, r = rg
    k = ease(seg(t, 0.2, 0.7))
    MOM.draw(cv, lerp(1250, cx + r + 70, k), GROUND, pose("stand", "reach", k, ua_l=100 * k, fa_l=40 * k), facing=-1,
             expr="sad" if t < T[0] else "cry", t=t)
    if t > 0.6:
        contact(cv, cx + r, cy - 40, (t - 0.6) % 1.4, 0.6)
    cv.restore()


@shot(lines=[("N", "I kept the stone.", "あの石は、ずっと持ってた。", 1.0)],
      pre=1.0, post=1.6, grade="cold", sfx=[(0.0, "room_night", 1)])
def s25b_stone(cv, t, d, T, E):
    gradient_bg(cv, (14, 16, 34), (40, 40, 60))
    city_skyline(cv, 820, t, lit=0.15, night=True, seed=12)
    rect(cv, -200, 820, W + 400, 400, (30, 30, 40))
    cv.save()
    cam(cv, 1.3 + 0.2 * ease(t / d), 960, 640)
    J, rg = sora(cv, 960, 900, pose("sit_slump", ua_r=80, fa_r=60), t, "empty", facing=1)
    stone(cv, J["hr"][0] + 6, J["hr"][1] - 6, 12)
    cv.restore()
    vignette(cv, 0.6)


@shot(lines=[("N", "I can't be touched.", "僕は、触れられない。", 0.3),
             ("N", "But I can still grab.", "でも、自分からは掴める。")],
      pre=0.3, post=0.4, music="battle", sfx=[("T1", "blip", 1), ("T1+0.3", "grab_big", 1)])
def s28c_grab(cv, t, d, T, E):
    g = T[1] + 0.3
    shelter_scene(cv, t, 1300, mouth=0.6, arm=0.9)
    cv.save()
    cam(cv, 1.4 + punch(t, g, 0.12), 1000, 520)
    pos = (820, GROUND) if t < T[1] else (1080, 560)
    J, rg = sora(cv, pos[0], pos[1], pose("brace") if t < g else pose("reach", ua_r=150), t,
                 "strain" if t < T[1] else "angry", facing=1, flicker=0.9, blood=1.0, lift=0)
    blip(cv, pos[0], pos[1] - 160, t - T[1])
    if t >= g:
        burst(cv, J["hr"][0], J["hr"][1], t - g, (255, 230, 120), n=12, size=120)
    cv.restore()
    sticker(cv, "GOT YOU.", 1450, 220, t - g - 0.1, size=120, rgb=(255, 255, 255), rot=-6, life=99, outline=(200, 30, 30))


@shot(lines=[("MIO", "He's not coming back up...", "あの人、浮かんでこない…", 1.4)],
      pre=1.4, post=0.8, music="stop", sfx=[(0.0, "waves", 1)])
def s29b_watch(cv, t, d, T, E):
    gradient_bg(cv, (60, 66, 90), (120, 120, 140))
    rect(cv, -200, 700, W + 400, 400, (50, 80, 120))
    cv.drawCircle(1400, 640, 200 * (1 - seg(t, 0, d)) + 40, paint((230, 240, 255), 80, blur=40))
    cv.save()
    cam(cv, 1.3, 600, 760)
    MIO.draw(cv, 560, 960, pose("reach", head=-8), facing=1, expr="scared", t=t)
    MOM.draw(cv, 360, 960, pose("stand"), facing=1, expr="sad", t=t, acc="plain")
    cv.restore()


# ======================================================================= EXTRA BEATS (5-min extension)
@shot(lines=[("N", "Rain? Never got wet.", "雨？　一度も濡れなかった。", 0.3),
             ("N", "Haircuts, though?", "でも、散髪は？", None),
             ("N", "...I cut it myself. Badly.", "…自分で切った。ひどい出来で。", None)],
      gap=0.3, post=0.8, grade="pop",
      sfx=[(0.0, "rain", 0.8), ("T0+0.5", "sparkle", 1), ("T1+0.5", "stop_soft", 1), ("T1+0.6", "pop", 1),
           ("T2", "boing", 1), ("T2+0.3", "laugh", 0.7)])
def s05e_rain(cv, t, d, T, E):
    T[1] = max(T[1], E[0] + 0.6)
    k = 0 if t < T[1] - 0.2 else (1 if t < T[2] - 0.2 else 2)
    st = (0.0, T[1], T[2])[k]
    tt = t - st
    cv.save()
    cam(cv, 1.15 + punch(tt, 0.5 if k else 0.4, 0.09), W / 2, 600)
    if k == 0:    # everyone soaked, Sora bone dry
        bg_street(cv, rainy=True, t=t)
        for i, x in enumerate((360, 1560)):
            CROWD.draw(cv, x, GROUND, pose("hug_self"), facing=1 if i == 0 else -1, expr="sad", t=t)
            emote(cv, "sweat", x + 40, 430, 0.3, life=9)
        J, rg = sora(cv, W / 2, GROUND, pose("pockets", head=-8), t, "smug", facing=1)
        rain(cv, t, seed=7, n=480, ring=rg, alpha=170)
    elif k == 1:  # barber's scissors stop at the ring
        rect(cv, -10, -10, W + 20, H + 20, (230, 236, 246))
        for i in range(8):
            rect(cv, -10 + i * 260, 0, 120, GROUND, (210, 220, 236))
        rect(cv, 560, 160, 800, 380, (200, 225, 245), r=20)                 # mirror
        rect(cv, -200, GROUND, W + 400, H, (180, 150, 120))
        chair(cv, 900, facing=1, rgb=(200, 40, 50))
        J, rg = sora(cv, 900, GROUND, pose("sit"), t, "huh", facing=1, look=0.5)
        cx, cy, r = rg
        TEACH.draw(cv, 1340, GROUND, pose("reach"), facing=-1, expr="strain" if tt > 0.5 else "neutral", t=t)
        kk = ease_out(clamp(tt / 0.5))
        sx_ = lerp(1240, cx + r + 10, kk) + (math.sin(t * 60) * 4 if tt > 0.5 else 0)
        sy_ = cy - r * 0.6
        for a in (-0.35, 0.35):     # scissors
            cv.drawLine(sx_, sy_, sx_ - 90, sy_ + 90 * a * (1 + 0.5 * math.sin(t * 30)), paint((150, 150, 160), 255, stroke=9))
            cv.drawCircle(sx_ + 24, sy_ - 24 * a * 2, 16, paint(INK, 255, stroke=6))
        contact(cv, cx + r, sy_, tt - 0.5, 0.7)
        emote(cv, "sweat", 1400, 360, tt - 0.6, life=9)
    else:         # self-cut disaster
        bg_room(cv)
        J, rg = sora(cv, W / 2, GROUND, pose("peace"), t, "grin", facing=1, blush=0.4)
        hx, hy = J["head"]
        R = J["R"]
        rnd = random.Random(4)
        for i in range(11):         # wild uneven tufts
            a = math.pi * (1.05 + 0.9 * i / 10)
            ln = R * rnd.uniform(0.3, 1.1)
            x0, y0 = hx + math.cos(a) * R, hy + math.sin(a) * R
            cv.drawLine(x0, y0, x0 + math.cos(a) * ln, y0 + math.sin(a) * ln, paint(INK, 255, stroke=10))
    cv.restore()
    if k == 0:
        sticker(cv, "100% DRY", W / 2 + 430, 230, tt - 0.5, size=120, rgb=(140, 210, 255), life=99)
    elif k == 1:
        sticker(cv, "ACCESS DENIED", W / 2, 180, tt - 0.5, size=110, rgb=(255, 70, 60), rot=4, life=99)
    else:
        sticker(cv, "10/10", W / 2 + 380, 230, tt - 0.1, size=130, rgb=(255, 214, 40), rot=-8, life=99,
                sub="(it was not)")


CHALLENGE = [  # (kind, from_x, from_y, launch, rest_angle_deg)
    ("pillow", -100, 520, 0.0, 200), ("balloon", 2020, 420, 0.25, -20), ("pie", 2020, 760, 0.5, 15),
    ("pillow", -100, 300, 0.7, 230), ("ball", 960, -120, 0.85, 270), ("balloon", -100, 820, 1.0, 160),
    ("pie", 2020, 260, 1.15, -50), ("ball", 2020, 600, 1.3, 5), ("pillow", 1400, -120, 1.4, 300),
    ("balloon", 500, -120, 1.5, 245), ("pie", -100, 680, 1.6, 180), ("ball", -100, 420, 1.7, 195),
]


def thing(cv, kind, x, y, spin):
    cv.save()
    cv.translate(x, y)
    cv.rotate(spin)
    if kind == "pillow":
        rect(cv, -60, -36, 120, 72, (250, 240, 250), r=26)
        cv.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(-60, -36, 120, 72), 26, 26), paint(INK, 255, stroke=5))
    elif kind == "balloon":
        cv.drawCircle(0, 0, 38, paint((90, 170, 255)))
        cv.drawCircle(-12, -12, 10, paint((220, 240, 255)))
    elif kind == "pie":
        cv.drawOval(skia.Rect.MakeXYWH(-56, -22, 112, 44), paint((250, 250, 245)))
        rect(cv, -56, 0, 112, 20, (210, 160, 90), r=6)
    else:
        cv.drawCircle(0, 0, 32, paint((240, 80, 70)))
        cv.drawCircle(0, 0, 32, paint(INK, 255, stroke=5))
    cv.restore()


@shot(lines=[("KEN", "Touch Sora Challenge! Go!", "ソラに触れたら勝ちチャレンジ！　スタート！", 0.2),
             ("N", "Thirty people. Zero hits.", "30人がかり。命中、ゼロ。", 2.7),
             ("KEN", "...Respect.", "…リスペクト。")],
      post=0.7, grade="pop",
      sfx=[("E0", "whistle", 1)] + [(f"E0+{c[3] + 0.45:.2f}", "stop_soft", 0.45) for c in CHALLENGE]
          + [("T1", "drop", 1), ("T2", "sparkle", 1)])
def s08d_challenge(cv, t, d, T, E):
    T[1] = max(T[1], E[0] + 2.4)
    go = E[0]
    bg_gym(cv)
    cv.save()
    cam(cv, 1.05 + 0.08 * ease(clamp((t - go) / 2.2)) + punch(t, T[1], 0.1), W / 2, 560)
    for i, x in enumerate((160, 320, 1640, 1790)):
        CROWD.draw(cv, x, GROUND, pose("throw" if (t - go) % 0.8 < 0.3 else "cheer"), facing=1 if x < W / 2 else -1,
                   expr="grin" if t < T[1] else "shock", t=t + i)
    J, rg = sora(cv, W / 2, GROUND, pose("pockets") if t < T[1] else pose("peace"), t,
                 "smug" if t < T[1] else "grin", facing=1)
    cx, cy, r = rg
    for kind, fx0, fy0, l, ang in CHALLENGE:
        age = t - go - l
        if age < 0:
            continue
        a = math.radians(ang)
        tx_, ty_ = cx + math.cos(a) * (r + 40), cy + math.sin(a) * (r + 40)
        k = ease_out(clamp(age / 0.45))
        x_, y_ = lerp(fx0, tx_, k), lerp(fy0, ty_, k) - 120 * math.sin(math.pi * k)
        thing(cv, kind, x_, y_, age * 400 if k < 1 else ang)
        contact(cv, cx + math.cos(a) * r, cy + math.sin(a) * r, age - 0.45, 0.6)
    KEN.draw(cv, 1430, GROUND, pose("phone"), facing=-1, expr="grin" if t < T[2] else "shock", t=t)
    cv.restore()
    rect(cv, 60, 60, 300, 80, (230, 40, 50), r=16)
    text(cv, "● LIVE", 210, 118, 50, (255, 255, 255), path=FONT_UI)
    if t >= go:
        hits = min(len(CHALLENGE), sum(1 for c in CHALLENGE if t - go - c[3] > 0.45)) * 2 + (6 if t >= T[1] else 0)
        text(cv, f"THROWN: {min(hits, 30)}", W - 80, 120, 60, (255, 255, 255), path=FONT_UI, align="right", outline=6)
        speedlines(cv, cx, cy, t, a=0.35 if t < T[1] else 0, rgb=(255, 255, 255))
    if t >= T[1]:
        sticker(cv, "0 HITS", W / 2, 230, t - T[1], size=170, rgb=(110, 230, 120), rot=-5, life=99)
    if t >= T[2]:
        emote(cv, "sparkle", W / 2 - 160, 330, t - T[2], life=9)


@shot(lines=[("N", "Two months.", "2か月。", 1.0),
             ("N", "No rain. No wind. No hands.", "雨も、風も、人の手も。", None),
             ("N", "I was forgetting what warm felt like.", "温かいって、どんな感じだったか、忘れかけてた。", None)],
      pre=1.0, gap=0.6, post=1.4, grade="cold", sfx=[(0.0, "rain", 0.6), ("T1+0.4", "heartbeat", 0.8)])
def s22b_glass(cv, t, d, T, E):
    rect(cv, -10, -10, W + 20, H + 20, (24, 28, 44))
    rect(cv, 360, 120, 1200, 760, (34, 44, 70))                 # window
    rain(cv, t, seed=11, n=300, x0=360, x1=1560, y0=120, y1=880, alpha=120, wind=0.0)
    for i in range(14):                                         # drops running down the glass
        rnd = random.Random(i)
        x = rnd.uniform(400, 1520)
        y = 140 + ((rnd.random() * 700 + t * rnd.uniform(40, 120)) % 720)
        cv.drawCircle(x, y, 7, paint((170, 200, 240), 140))
    cv.drawRect(skia.Rect.MakeXYWH(360, 120, 1200, 760), paint((90, 80, 70), 255, stroke=28, cap=False))
    cv.drawLine(960, 120, 960, 880, paint((90, 80, 70), 255, stroke=20))
    z = 1.0 + 0.5 * ease(clamp(t / d))
    cv.save()
    cam(cv, z, 1240, 560)
    reach = ease(clamp((t - 0.4) / 1.4))
    hx_, hy_ = lerp(1500, 1262, reach), 560         # the hand stops a finger's width from the glass
    cv.drawLine(1700, 720, hx_ + 40, hy_ + 30, paint((60, 60, 70), 255, stroke=58))
    cv.drawLine(1700, 720, hx_ + 40, hy_ + 30, paint((235, 235, 240), 255, stroke=44))
    cv.drawCircle(hx_ + 10, hy_, 46, paint((235, 235, 240)))
    cv.drawCircle(hx_ + 10, hy_, 46, paint((60, 60, 70), 255, stroke=7))
    if reach >= 1:
        k = 0.5 + 0.5 * math.sin(t * 2.0)
        cv.drawLine(1236, hy_ - 70, 1236, hy_ + 70, paint((150, 215, 255), 120 + 80 * k, stroke=5, blur=4))
    cv.restore()
    vignette(cv, 0.7)
    if t >= T[1]:
        sticker(cv, "1 cm", 1240, 380, t - T[1], size=70, rgb=(150, 215, 255), rot=0, life=99)


@shot(lines=[("N", "Talk shows. Billboards.", "トーク番組。看板。", 0.3),
             ("N", "My face on a cereal box.", "シリアルの箱に、僕の顔。", None)],
      gap=0.3, post=0.9, grade="pop", sfx=[(0.3, "flashpop", 1), ("T0+0.8", "flashpop", 1), ("T1", "pop", 1),
                                           ("T1+0.2", "sparkle", 1)])
def s16c_fame(cv, t, d, T, E):
    T[1] = max(T[1], E[0] + 0.5)
    k = 0 if t < T[1] - 0.1 else 1
    tt = t - (0.0 if k == 0 else T[1])
    rect(cv, -10, -10, W + 20, H + 20, (255, 200, 60) if k == 0 else (120, 200, 255))
    for i in range(16):
        a0 = i * math.tau / 16 + t * 0.25
        poly(cv, [(W / 2, H / 2), (W / 2 + math.cos(a0) * 2400, H / 2 + math.sin(a0) * 2400),
                  (W / 2 + math.cos(a0 + 0.18) * 2400, H / 2 + math.sin(a0 + 0.18) * 2400)],
             (255, 220, 110) if k == 0 else (160, 220, 255))
    cv.save()
    cam(cv, 1.1 + punch(tt, 0.1, 0.1), W / 2, H / 2)
    if k == 0:   # billboard
        rect(cv, 360, 140, 1200, 560, (30, 30, 40), r=12)
        rect(cv, 380, 160, 1160, 520, (250, 250, 252), r=8)
        text(cv, "OUR HERO", 1200, 380, 120, (230, 40, 50), path=FONT_TITLE)
        text(cv, "#UNTOUCHABLE", 1200, 500, 60, (40, 120, 230), path=FONT_UI)
        BIG.draw(cv, 640, 1020, pose("peace"), facing=1, expr="grin", t=t)
        rect(cv, 900, 700, 40, 400, (60, 60, 70))
    else:        # cereal box
        rect(cv, 660, 90, 600, 760, (240, 80, 60), r=18)
        cv.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(660, 90, 600, 760), 18, 18), paint(INK, 255, stroke=10))
        text(cv, "SORA", 960, 220, 140, (255, 230, 60), path=FONT_TITLE, outline=8)
        text(cv, "FLAKES", 960, 325, 100, (255, 255, 255), path=FONT_TITLE, outline=8)
        cv.drawCircle(960, 560, 200, paint((255, 240, 200)))
        WFig(1.1, "hair").draw(cv, 960, 740, pose("peace"), facing=1, expr="smug", t=t)
        text(cv, "UNTOUCHABLY CRUNCHY", 960, 815, 40, (255, 255, 255), path=FONT_UI)
    cv.restore()
    if k == 1:
        sticker(cv, "SOLD OUT", 1540, 260, tt - 0.2, size=100, rgb=(255, 255, 255), rot=8, life=99, outline=(230, 40, 50))
    for tf in (0.3, T[0] + 0.8):
        if tf <= t < tf + 0.1:
            flash(cv, 0.6 * (1 - (t - tf) / 0.1))


@shot(lines=[("N", "Ken kept texting.", "ケンは、ずっとメッセージをくれた。", 1.6),
             ("N", "I never answered.", "僕は、一度も返さなかった。", None)],
      pre=1.6, gap=0.7, post=1.2, grade="cold", sfx=[(0.3, "blip", 0.6), (0.9, "blip", 0.6), (1.5, "blip", 0.6),
                                                       ("T1+0.6", "blip", 0.6)])
def s25c_texts(cv, t, d, T, E):
    T[1] = max(T[1], E[0] + 0.9)
    rect(cv, -10, -10, W + 20, H + 20, (16, 18, 28))
    msgs = [("KEN: you ok?", (225, 232, 245)), ("KEN: answer me", (225, 232, 245)),
            ("KEN: sorry for what i said", (225, 232, 245)), ("KEN: idiot", (225, 232, 245)),
            ("KEN: i'm outside", (225, 232, 245))]
    n = sum(1 for tf in (0.3, 0.9, 1.5, T[1] + 0.3, T[1] + 0.6) if t >= tf)
    cv.save()
    cam(cv, 1.0 + 0.15 * ease(clamp(t / d)), W / 2, H / 2)
    phone(cv, W / 2, H / 2 + 20, msgs[:n], t, title="KEN")
    cv.restore()
    vignette(cv, 0.7)
    if t >= T[1]:
        text(cv, "Read", W / 2 + 200, H / 2 + 400, 30, (160, 160, 170), 200, path=FONT_UI)


@shot(lines=[("N", "All that teleport practice?", "あの瞬間移動の練習？", 0.3),
             ("N", "This time, I didn't miss once.", "今度は、一回も外さなかった。", None)],
      gap=0.2, post=0.4, music="tension",
      sfx=[(0.35, "blip", 1), (0.8, "blip", 1), (1.25, "blip", 1), ("T1", "blip", 1), ("T1+0.45", "blip", 1),
           ("E1", "stop_soft", 0.8)])
def s26c_dash(cv, t, d, T, E):
    T[1] = max(T[1], 1.6)
    hops = [0.35, 0.8, 1.25, T[1], T[1] + 0.45]
    i = sum(1 for h in hops if t >= h)
    gradient_bg(cv, (40, 44, 70), (150, 110, 100))
    xs = [1800, 1500, 1220, 960, 740, 560]
    cv.save()
    cam(cv, 1.0 + punch(t - (hops[i - 1] if i else 0), 0.0, 0.07), W / 2, 600)
    city_skyline(cv, GROUND - 20, t, lit=0.2, seed=8)
    rect(cv, -400, GROUND - 20, W + 800, H, (60, 60, 72))
    shelter(cv, 170, 880, w=360, h=300, t=t)
    x = xs[min(i, len(xs) - 1)]
    y = GROUND - 300 + 60 * math.sin(i * 1.7)
    for j in range(i):        # after-images along the path
        a = 90 * (1 - (t - hops[j]) / 0.4)
        if a > 0:
            WFig(S).draw(cv, xs[j], GROUND - 300 + 60 * math.sin(j * 1.7), pose("run_fwd"), facing=-1, alpha=a,
                         expr="determined", t=t)
    J, rg = sora(cv, x, y, pose("run_fwd"), t, "determined", facing=-1)
    if i:
        blip(cv, x, y - 150, t - hops[i - 1])
    cv.restore()
    hlines(cv, t * 2, 0.5, (255, 255, 255))
    if t >= T[1]:
        sticker(cv, "0 MISSES", W / 2 + 300, 220, t - T[1], size=120, rgb=(110, 230, 120), rot=-6, life=99)


ORDER = ["s00_omen", "s01_hook", "s02_freeze", "s03_best", "s04_wake", "s05_cantoff", "s05b_perks", "s05c_practice", "s06_late", "s06b_ken", "s05e_rain",
         "s07_bullies", "s08_dodge", "s08b_viral", "s08d_challenge", "s08c_roof", "s09_ken", "s10_mom", "s11_truck", "s12_kaiju", "s13_walk",
         "s13b_taunt", "s14_fight", "s14b_building", "s15_blast", "s16_hero", "s16c_fame", "s16b_interview", "s17_news", "s18_footage", "s19_face",
         "s20_sns", "s21_stones", "s21b_class", "s21c_mom", "s21d_hug", "s22_home", "s22b_glass", "s23_mio", "s24_try", "s25_sorry", "s25b_stone", "s25c_texts",
         "s26_second", "s26b_window", "s26c_dash", "s27_stand", "s28_block", "s28b_flicker", "s28c_grab", "s29_sea", "s29b_watch", "s30_beach", "s31_fist",
         "s32_hospital", "s32b_hug", "s33_after", "s34_title"]
SHOTS.sort(key=lambda s: ORDER.index(s["name"]))


# ----------------------------------------------------------------- layout
def layout(voice_fn):
    """Fill each shot's T/E/dur from real voice lengths. voice_fn(who, en) -> samples@48k."""
    t0 = 0.0
    for sh in SHOTS:
        T, E, clips = [], [], []
        cur = sh["pre"]
        for ln in sh["lines"]:
            who, en = ln[0], ln[1]
            at = ln[3] if len(ln) > 3 and ln[3] is not None else None
            st = max(cur, at) if at is not None else cur
            a = voice_fn(who, en) if en else None
            dur = len(a) / 48000 if a is not None else 0.0
            T.append(st)
            E.append(st + dur)
            clips.append(a)
            cur = st + dur + sh["gap"]
        sh["T0"], sh["E0"], sh["clips"] = list(T), list(E), clips
        sh["start"] = t0
        t0 += 0  # set after a dry draw (shots may push T)
    return SHOTS


def finalize():
    """Shots may push T[i] later inside fn (e.g. wait for an action). Run each fn once at t=0
    on a scratch canvas to collect those pushes, then compute durations and starts."""
    surf = skia.Surface(64, 36)
    cv = surf.getCanvas()
    t0 = 0.0
    for sh in SHOTS:
        T, E = list(sh["T0"]), list(sh["E0"])
        d_guess = 30.0
        cv.save()
        sh["fn"](cv, 0.0, d_guess, T, E)
        cv.restore()
        # re-flow lines after any pushes so nothing overlaps
        for i in range(len(T)):
            if i:
                T[i] = max(T[i], E[i - 1] + sh["gap"])
            E[i] = T[i] + (sh["E0"][i] - sh["T0"][i])
        end = (E[-1] if E else 0.0) + sh["post"]
        sh["T"], sh["E"] = T, E
        sh["dur"] = max(sh["min_dur"], end)
        sh["start"] = t0
        t0 += sh["dur"]
    return t0
