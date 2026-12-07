"""COURT OF EXCUSES: 13-second vertical stick-figure short (1080x1920, 30 fps).

Hook: mom shoves a 0% test at you (POV) -> you summon a gavel and open a domain.
Middle: courtroom domain, a giant blindfolded judge spirit, "the dog ate my homework" -> GUILTY.
Payoff: domain ends, mom leaves blank-faced, you celebrate... and your phone dissolves.

Reuses the UNTOUCHABLE engine (stickman-infinity/anim + v2) in portrait mode.

    python3 short.py OUT_DIR               # MP4 + EN/JA SRT
    python3 short.py OUT_DIR --stills 1,5  # PNG stills (seconds)
"""
import math
import os
import random
import subprocess
import sys

HERE = os.path.dirname(os.path.abspath(__file__))
ROOT = os.path.join(HERE, "..", "..", "stickman-infinity")
sys.path.insert(0, os.path.join(ROOT, "v2"))
sys.path.insert(0, os.path.join(ROOT, "anim"))

import engine  # noqa: E402

engine.W, engine.H = 1080, 1920          # portrait: patch before anything imports W/H
import skia  # noqa: E402
from engine import (FONT_TITLE, FONT_UI, H, W, clamp, ease, ease_in, ease_out, flash, gradient_bg, lerp,  # noqa
                    paint, poly, pose, rect, text, vignette, walk)
from fx import (WFig, burst, cam, emote, grade_layer, hlines, impact, punch, shake_amt, shake_xy,  # noqa: E402
                shockwave, speedlines, sticker)
import voice  # noqa: E402

FPS = 30
INK = (24, 24, 28)
voice.VOICES["HERO"] = ("am_puck", 1.12, 1.0)      # same voice family as Sora
voice.VOICES["JUDGE"] = ("bm_george", 1.02, 0.84)   # slow, low

MOM = WFig(3.4, "mom")
MOM_Y = 1240
MOM_S = WFig(1.7, "mom")
KID = WFig(1.7, "hair")

# (id, who, en, ja)
LINES = [
    ("L1", "HERO", "Wait... Domain open: Supreme Court of Excuses!", "待って…領域、開廷！　言い訳最高裁！"),
    ("L2", "HERO", "The dog ate my homework, Your Honor!", "裁判長、宿題は犬が食べました！"),
    ("L3", "JUDGE", "Guilty.", "有罪。"),
    ("L3b", "JUDGE", "Confiscation!", "没収！"),
    ("L4", "HERO", "Yes, it worked!", "よっしゃ、効いた！"),
    ("L5", "HERO", "...Wait, where did my phone go?!", "…待って、スマホどこ行った！？"),
]
SCREEN = [  # (start, end, en, ja)
    (0.1, None, "MOM FOUND MY 0% TEST...", "母に0点のテストが見つかった…"),
]

T = {}        # line start times (filled by layout)
E = {}
CLIPS = {}
P = {}        # phase boundaries


def layout():
    """Voice lengths drive the edit; target ~13 s."""
    for lid, who, en, _ in LINES:
        CLIPS[lid] = voice.line(who, en)
    d = {k: len(v) / 48000 for k, v in CLIPS.items()}
    T["L1"] = 0.75
    E["L1"] = T["L1"] + d["L1"]
    P["court"] = E["L1"] + 0.15                   # domain opens right after the incantation
    T["L2"] = P["court"] + 0.95
    E["L2"] = T["L2"] + d["L2"]
    P["slam"] = E["L2"] + 0.3
    T["L3"] = P["slam"] + 0.05
    E["L3"] = T["L3"] + d["L3"]
    T["L3b"] = E["L3"] + 0.12
    E["L3b"] = T["L3b"] + d["L3b"]
    P["conf"] = T["L3b"] + 0.05
    P["home"] = E["L3b"] + 0.65                    # domain collapses
    T["L4"] = P["home"] + 0.55
    E["L4"] = T["L4"] + d["L4"]
    P["look"] = E["L4"] + 0.15                    # glance at the desk
    T["L5"] = P["look"] + 1.0
    E["L5"] = T["L5"] + d["L5"]
    P["end"] = E["L5"] + 0.8
    SCREEN[0] = (0.1, P["court"] - 0.1) + SCREEN[0][2:]
    SCREEN.append((P["slam"], P["home"] - 0.05, "GUILTY! CONFISCATION!", "有罪！　没収！"))
    SCREEN.append((T["L5"], P["end"] - END_CARD, "WAIT... MY PHONE?!", "待って…スマホは！？"))
    return P["end"]


# ------------------------------------------------------------------ pieces
def pov_hands(cv, t, mode="idle", k=0.0):
    """Two arms reaching in from the bottom edge. mode: idle / gavel / fist."""
    bob = math.sin(t * 3) * 8
    if mode == "fist":
        hands = [(250, 1180 - 140 * k + bob), (830, 1180 - 140 * k - bob)]
        roots = [(120, H + 40), (960, H + 40)]
    else:
        hands = [(300, 1640 + bob), (790, 1600 - bob)]
        roots = [(120, H + 60), (980, H + 60)]
    for (rx, ry), (hx, hy) in zip(roots, hands):
        cv.drawLine(rx, ry, hx, hy, paint(INK, 255, stroke=92))
        cv.drawLine(rx, ry, hx, hy, paint((250, 250, 252), 255, stroke=74))
        cv.drawCircle(hx, hy, 62, paint(INK))
        cv.drawCircle(hx, hy, 52, paint((250, 250, 252)))
    if mode == "gavel":
        gavel(cv, hands[1][0], hands[1][1] - 20, -35, s=1.0 + 0.6 * (1 - k), alpha=255 * k)
    return hands


def gavel(cv, x, y, rot=0.0, s=1.0, alpha=255, glow=True):
    cv.save()
    cv.translate(x, y)
    cv.rotate(rot)
    cv.scale(s, s)
    if glow:
        cv.drawCircle(0, -200, 210, paint((255, 210, 120), 70 * alpha / 255, blur=40))
    rect(cv, -18, -260, 36, 290, (150, 95, 50), alpha, r=10)
    rect(cv, -110, -340, 220, 110, (120, 72, 36), alpha, r=22)
    rect(cv, -120, -330, 24, 90, (230, 190, 90), alpha, r=6)
    rect(cv, 96, -330, 24, 90, (230, 190, 90), alpha, r=6)
    cv.drawRRect(skia.RRect.MakeRectXY(skia.Rect.MakeXYWH(-110, -340, 220, 110), 22, 22), paint(INK, alpha, stroke=8))
    cv.restore()


def test_paper(cv, x, y, rot, s=1.0):
    cv.save()
    cv.translate(x, y)
    cv.rotate(rot)
    cv.scale(s, s)
    rect(cv, -300, -390, 600, 780, (40, 40, 46), 120, r=8)
    rect(cv, -290, -400, 580, 780, (252, 252, 248), r=6)
    for i in range(9):
        cv.drawLine(-240, -230 + i * 62, 240, -230 + i * 62, paint((170, 190, 220), 255, stroke=4))
    for i in range(9):   # red crosses down the margin
        yy = -230 + i * 62 - 26
        cv.drawLine(-262, yy - 14, -232, yy + 14, paint((220, 30, 40), 255, stroke=6))
        cv.drawLine(-232, yy - 14, -262, yy + 14, paint((220, 30, 40), 255, stroke=6))
    text(cv, "MATH TEST", -240, -300, 60, INK, path=FONT_TITLE, align="left")
    text(cv, "0%", 30, 20, 330, (225, 30, 40), path=FONT_TITLE)
    cv.drawCircle(170, -300, 82, paint((225, 30, 40), 255, stroke=12))
    text(cv, "F", 170, -258, 130, (225, 30, 40), path=FONT_TITLE)
    cv.restore()


def room_bg(cv, t):
    rect(cv, -200, -200, W + 400, H + 400, (238, 226, 206))
    rect(cv, 640, 160, 360, 420, (170, 215, 245), r=6)                       # window
    cv.drawRect(skia.Rect.MakeXYWH(640, 160, 360, 420), paint((120, 90, 60), 255, stroke=18, cap=False))
    cv.drawLine(820, 160, 820, 580, paint((120, 90, 60), 255, stroke=12))
    rect(cv, 80, 260, 260, 340, (255, 120, 150), r=8)                        # poster
    text(cv, "GAMER", 210, 470, 80, (255, 255, 255), path=FONT_TITLE)
    rect(cv, -200, 1480, W + 400, H, (196, 160, 120))                        # floor


def judge_spirit(cv, x, y, s, t, alpha=255):
    """Original design: hooded giant in black robes, a white blindfold, scales in one hand."""
    sway = math.sin(t * 1.3) * 10
    cv.save()
    cv.translate(x, y + sway)
    cv.scale(s, s)
    cv.drawCircle(0, -120, 420, paint((160, 80, 255), 70 * alpha / 255, blur=60))       # aura
    poly(cv, [(-380, 520), (-170, -160), (170, -160), (380, 520)], (20, 16, 30), alpha)  # robe
    poly(cv, [(-200, -120), (0, -470), (200, -120)], (30, 24, 44), alpha)                # hood
    cv.drawCircle(0, -230, 120, paint((236, 236, 244), alpha))                           # face
    rect(cv, -130, -270, 260, 54, (250, 250, 255), alpha)                                # blindfold
    cv.drawLine(-130, -243, 130, -243, paint(INK, alpha, stroke=4))
    for k in (-1, 1):                                                                    # glow through the cloth
        cv.drawCircle(k * 50, -243, 16, paint((200, 140, 255), alpha * (0.6 + 0.4 * math.sin(t * 6)), blur=6))
    cv.drawLine(-60, -150, 60, -150, paint(INK, alpha, stroke=10))                       # stern mouth
    # left arm with scales
    cv.drawLine(-200, -40, -380, 60, paint((20, 16, 30), alpha, stroke=70))
    cv.drawLine(-380, 60, -380, -120, paint((210, 170, 70), alpha, stroke=10))
    tilt = math.sin(t * 2) * 8
    cv.drawLine(-470, -120 + tilt, -290, -120 - tilt, paint((210, 170, 70), alpha, stroke=10))
    for kx, ky in ((-470, -120 + tilt), (-290, -120 - tilt)):
        poly(cv, [(kx - 50, ky + 90), (kx + 50, ky + 90), (kx, ky)], (210, 170, 70), alpha * 0.8)
    cv.restore()


def judge_arm(cv, x, y, s, t, arm=0.0, alpha=255):
    """Drawn after the bench so the slam lands on top of it (arm: 0 raised, 1 slammed)."""
    sway = math.sin(t * 1.3) * 10
    cv.save()
    cv.translate(x, y + sway)
    cv.scale(s, s)
    k = ease_in(arm)
    ang = lerp(-1.0, 1.52, k)
    ln = lerp(300, 115, k)
    sx, sy = 150, -180
    ex, ey = sx + math.cos(ang) * ln, sy + math.sin(ang) * ln
    cv.drawLine(sx, sy, ex, ey, paint((20, 16, 30), alpha, stroke=70))
    gavel(cv, ex, ey, math.degrees(ang) + 90, s=1.0, alpha=alpha, glow=False)
    cv.restore()


def court_bg(cv, t):
    gradient_bg(cv, (30, 10, 50), (90, 40, 110))
    for i in range(5):                                       # columns
        x = 60 + i * 240
        rect(cv, x, 380, 80, 900, (70, 40, 90))
        rect(cv, x - 20, 360, 120, 40, (90, 56, 110))
    rect(cv, -200, 1280, W + 400, H, (70, 42, 30))           # floor
    for i in range(12):
        cv.drawLine(-200 + i * 140, 1280, -600 + i * 240, H, paint((50, 30, 20), 255, stroke=4))


def bench(cv):
    rect(cv, 140, 1000, 800, 300, (110, 64, 34), r=10)
    rect(cv, 120, 980, 840, 50, (140, 86, 46), r=10)
    text(cv, "SUPREME COURT OF EXCUSES", W / 2, 1075, 54, (230, 190, 90), path=FONT_TITLE)


def envelope(cv, x, y, rot):
    cv.save()
    cv.translate(x, y)
    cv.rotate(rot)
    rect(cv, -110, -80, 220, 160, (220, 180, 110), r=8)
    poly(cv, [(-110, -80), (0, 0), (110, -80)], (200, 160, 90))
    text(cv, "EVIDENCE", 0, 50, 40, (150, 30, 30), path=FONT_TITLE)
    cv.restore()


def phone_obj(cv, x, y, a=255):
    rect(cv, x - 70, y - 130, 140, 260, (30, 30, 36), a, r=20)
    rect(cv, x - 58, y - 112, 116, 214, (90, 170, 255), a, r=10)


# ------------------------------------------------------------------ phases
def hook(cv, t):
    summon = T["L1"] + 0.5
    z = 1.0 + 0.05 * t + punch(t, 0.05, 0.12) + punch(t, summon, 0.08)
    dx, dy = shake_xy(t, shake_amt(t, [0.05], 18))
    cv.save()
    cam(cv, z, W / 2, 900, dx=dx, dy=dy)
    room_bg(cv, t)
    MOM.draw(cv, W / 2 - 40, MOM_Y, pose("point", ua_r=80, fa_r=10), facing=1, expr="angry", t=t)
    k = ease_out(clamp(t / 0.3))
    test_paper(cv, W / 2 + 30, lerp(1700, 1270, k), -6 + 4 * math.sin(t * 9) * (t < 0.3), s=lerp(0.6, 1.0, k))
    cv.restore()
    emote(cv, "vein", 700, 420, t - 0.2, s=2.0, life=99)
    kk = ease_out(clamp((t - summon) / 0.35))
    pov_hands(cv, t, "gavel" if t >= summon else "idle", kk)
    if t >= summon:
        burst(cv, 790, 1350, t - summon, (255, 220, 120), n=16, size=320)
        speedlines(cv, W / 2, 900, t, a=0.6 * clamp((t - summon) * 2), rgb=(255, 255, 255), n=50, inner=420)
    a, b, en, _ = SCREEN[0]
    sticker(cv, en, W / 2, 200, t - a, size=86, rgb=(255, 255, 255), rot=-3, life=99, outline=(220, 30, 40))
    # charge-up darkening into the domain
    dark = clamp((t - (P["court"] - 0.6)) / 0.6)
    rect(cv, -10, -10, W + 20, H + 20, (30, 0, 50), 200 * dark)


def court(cv, t):
    lt = t - P["court"]
    slam = P["slam"]
    arm = clamp((t - (slam - 0.18)) / 0.18)
    z = 1.0 + 0.04 * lt + punch(t, slam, 0.12) + punch(t, T["L2"] + 0.4, 0.06)
    dx, dy = shake_xy(t, shake_amt(t, [P["court"], slam], 30))
    cv.save()
    cam(cv, z, W / 2, 900, dx=dx, dy=dy)
    court_bg(cv, t)
    rise = ease_out(clamp((lt - 0.1) / 0.7))
    jy = lerp(1300, 760, rise)
    judge_spirit(cv, W / 2, jy, 1.05, t, alpha=255 * rise)
    bench(cv)
    judge_arm(cv, W / 2, jy, 1.05, t, arm=arm, alpha=255 * rise)
    pointing = t >= T["L2"]
    KID.draw(cv, 250, 1540, pose("point" if pointing else "stand", ua_r=130 if pointing else -8), facing=1,
             expr="determined" if t < slam else "shock", t=t)
    if pointing:
        ek = ease_out(clamp((t - T["L2"]) / 0.3))
        envelope(cv, lerp(290, 440, ek), lerp(1380, 1290, ek), -8)
    MOM_S.draw(cv, 870, 1540, pose("relax"), facing=-1, expr="angry" if t < slam else "smug", t=t)
    cv.restore()
    if lt < 0.6:                                   # domain opening: shockwave + title
        shockwave(cv, W / 2, 900, lt, (200, 140, 255), size=1400, life=0.6, w=24)
        shockwave(cv, W / 2, 900, lt - 0.1, (255, 255, 255), size=1100, life=0.6)
    if 0.15 <= lt < T["L2"] - P["court"] + 0.4:
        a = 255 * clamp((lt - 0.15) / 0.15)
        text(cv, "DOMAIN OPEN", W / 2, 300, 90, (230, 190, 90), a, path=FONT_TITLE, outline=8)
    if impact(cv, t, P["court"], 0.1):
        return
    if t >= slam:
        if impact(cv, t, slam, 0.08):
            return
        shockwave(cv, W / 2, 1000, t - slam, (255, 230, 120), size=1200)
        sticker(cv, "GUILTY!", W / 2, 250, t - slam, size=230, rgb=(225, 30, 40), rot=-6, life=99)
        sticker(cv, "CONFISCATION!", W / 2, 600, t - P["conf"], size=120, rgb=(255, 214, 40), rot=4, life=99,
                sub="(= TAKEN AWAY!)")
    # collapse back to reality
    if t >= P["home"] - 0.25:
        flash(cv, clamp((t - (P["home"] - 0.25)) / 0.25))


def home(cv, t):
    lt = t - P["home"]
    look = ease(clamp((t - P["look"]) / 0.45))
    z = 1.0 + punch(t, T["L4"], 0.08) + punch(t, T["L5"], 0.14) + 0.25 * look
    cv.save()
    cam(cv, z, W / 2, lerp(900, 1500, look))
    room_bg(cv, t)
    walk_k = clamp(lt / 1.6)
    mx = lerp(520, 1500, ease_in(walk_k))
    if mx < 1400:
        MOM.draw(cv, mx, 1470, walk(lt * 2.2), facing=1, expr="empty", t=t)
    rect(cv, 60, 1440, 960, 70, (150, 100, 60), r=10)       # desk top
    rect(cv, 100, 1510, 40, 400, (120, 80, 50))
    rect(cv, 940, 1510, 40, 400, (120, 80, 50))
    # the phone: glows, then dissolves into rising particles right after the verdict
    gone = clamp((t - (P["look"] + 0.35)) / 1.0)
    px, py = 620, 1330
    if gone < 1:
        phone_obj(cv, px, py, 255 * (1 - gone))
    rnd = random.Random(9)
    for i in range(60):
        st = rnd.uniform(0, 0.9)
        age = t - (P["look"] + 0.35 + st)
        if 0 <= age < 1.2:
            x = px + rnd.uniform(-70, 70) + math.sin(age * 5 + i) * 20
            y = py + rnd.uniform(-130, 130) - age * rnd.uniform(200, 420)
            cv.drawCircle(x, y, 7, paint((190, 230, 255), 255 * (1 - age / 1.2), blur=2))
    cv.restore()
    if t < P["look"]:
        fk = ease_out(clamp((t - T["L4"]) / 0.25))
        pov_hands(cv, t, "fist" if t >= T["L4"] else "idle", fk)
        if t >= T["L4"]:
            sticker(cv, "YES!!", W / 2, 420, t - T["L4"], size=170, rgb=(110, 230, 120), rot=-6, life=99)
            emote(cv, "sparkle", 230, 1000, t - T["L4"], s=2.0, life=99)
    if t >= T["L5"]:
        _, _, en, _ = SCREEN[2]
        sticker(cv, en, W / 2, 330, t - T["L5"], size=120, rgb=(255, 255, 255), rot=4, life=99, outline=(40, 120, 230))
        emote(cv, "!?", 860, 560, t - T["L5"], s=2.4, life=99)
        speedlines(cv, W / 2, 1000, t, a=0.5, rgb=(20, 20, 30), n=60, inner=380)
    if lt < 0.25:
        flash(cv, 1 - lt / 0.25)


END_CARD = 0.3     # seconds: the creator's thumbnail art closes the video
_card = None


def frame(surface, t):
    global _card
    cv = surface.getCanvas()
    cv.clear(skia.Color(0, 0, 0))
    n = int(P["end"] * FPS)
    if t >= (n - round(END_CARD * FPS) - 0.5) / FPS:
        if _card is None:
            _card = skia.Image.open(os.path.join(HERE, "end_card.png"))
        cv.drawImageRect(_card, skia.Rect.MakeWH(W, H))
        return
    if t < P["court"]:
        hook(cv, t)
    elif t < P["home"]:
        court(cv, t)
    else:
        home(cv, t)
    burn(cv, t)


# ------------------------------------------------------------------ subtitles / audio / render
def cues():
    out = [(T[l], E[l] + 0.15, who, en, ja) for l, who, en, ja in LINES]
    return sorted(out)


def burn(cv, t):
    for a, b, who, en, _ in cues():
        if not (a <= t < b):
            continue
        alpha = 255 * min(clamp((t - a) / 0.08), clamp((b - t) / 0.08))
        lines = engine.wrap(en, 58, 960)
        y = 1620
        for ln in lines:
            text(cv, ln, W / 2, y, 58, (255, 255, 255) if who != "JUDGE" else (255, 200, 120), alpha, outline=12)
            y += 70


def srt(path, lang):
    def ts(s):
        ms = int(round(s * 1000))
        h, ms = divmod(ms, 3600000)
        m, ms = divmod(ms, 60000)
        sec, ms = divmod(ms, 1000)
        return f"{h:02d}:{m:02d}:{sec:02d},{ms:03d}"
    rows = [(a, b, en, ja) for a, b, _, en, ja in cues()]
    rows += [(a, b, "[On screen] " + en, ja) for a, b, en, ja in SCREEN]
    rows.sort()
    with open(path, "w", encoding="utf-8") as f:
        for i, (a, b, en, ja) in enumerate(rows, 1):
            f.write(f"{i}\n{ts(a)} --> {ts(b)}\n{en if lang == 'en' else ja}\n\n")


def soundtrack(total, path):
    import audio2
    shots = [
        dict(lines=[LINES[0]], clips=[CLIPS["L1"]], T=[T["L1"]], E=[E["L1"]], start=0.0, dur=P["court"],
             music="tension", sfx=[(0.05, "knock", 1), (0.1, "huh", 0.6), (T["L1"] + 0.5, "sparkle", 1),
                                   (P["court"] - 1.2, "charge", 0.8)]),
        dict(lines=LINES[1:4], clips=[CLIPS["L2"], CLIPS["L3"], CLIPS["L3b"]],
             T=[T["L2"] - P["court"], T["L3"] - P["court"], T["L3b"] - P["court"]],
             E=[E["L2"] - P["court"], E["L3"] - P["court"], E["L3b"] - P["court"]], start=P["court"], dur=P["home"] - P["court"],
             music="battle", sfx=[(0.0, "boom", 1), (0.0, "sub_hit", 1), (P["slam"] - P["court"], "bonk", 1.4),
                                  (P["slam"] - P["court"], "sub_hit", 1.2), (P["conf"] - P["court"] - 0.05, "bonk", 1.1), (P["conf"] - P["court"], "pop", 1)]),
        dict(lines=LINES[4:], clips=[CLIPS["L4"], CLIPS["L5"]], T=[T["L4"] - P["home"], T["L5"] - P["home"]],
             E=[E["L4"] - P["home"], E["L5"] - P["home"]], start=P["home"], dur=total - P["home"],
             music="pop", sfx=[(0.0, "flashpop", 1), (0.2, "sparkle", 1), (T["L4"] - P["home"], "pop", 1),
                               (T["L5"] - P["home"], "scratch", 1), (T["L5"] - P["home"] + 0.1, "huh", 0.8)]),
    ]
    audio2.build(shots, total, path)


def main():
    out = sys.argv[1]
    os.makedirs(out, exist_ok=True)
    total = layout()
    print(f"total {total:.2f}s", {k: round(v, 2) for k, v in P.items()})
    surf = skia.Surface(W, H)
    if "--stills" in sys.argv:
        for s in sys.argv[sys.argv.index("--stills") + 1].split(","):
            frame(surf, float(s))
            surf.makeImageSnapshot().save(os.path.join(out, f"still_{float(s):05.2f}.png"), skia.kPNG)
        return
    srt(os.path.join(HERE, "court_of_excuses.en.srt"), "en")
    srt(os.path.join(HERE, "court_of_excuses.ja.srt"), "ja")
    wav = os.path.join(out, "court.wav")
    soundtrack(total, wav)
    vid = os.path.join(out, "court_video.mp4")
    ff = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", f"{W}x{H}",
                           "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "medium", "-crf", "19",
                           "-pix_fmt", "yuv420p", vid], stdin=subprocess.PIPE)
    for i in range(int(total * FPS)):
        frame(surf, i / FPS)
        ff.stdin.write(surf.makeImageSnapshot().toarray(colorType=skia.kRGBA_8888_ColorType).tobytes())
    ff.stdin.close()
    ff.wait()
    final = os.path.join(HERE, "court_of_excuses.mp4")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", vid, "-i", wav, "-c:v", "copy", "-c:a", "aac",
                    "-b:a", "192k", "-shortest", "-movflags", "+faststart", final], check=True)
    print("final:", final)


if __name__ == "__main__":
    main()
