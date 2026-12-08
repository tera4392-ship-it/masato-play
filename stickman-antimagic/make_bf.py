"""POV: perfect timing (red-black spark) x claw machine. 1080x1920, 30fps.
usage: python3 make_bf.py OUTDIR [--stills 0.5,2,...]"""
import math, os, random, subprocess, sys
import numpy as np
import skia
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import make as M            # reuses paths, fonts, subtitle/wrap helpers
import fx
from fx import WFig, sticker, emote, speedlines, shockwave, punch, shake_amt, shake_xy, cam
from engine import pose, paint, rect, poly, text, clamp, ease, ease_out, lerp, gradient_bg
import sfx
from sfx import SR, add

W, H, FPS, T = 1080, 1920, 30, 11.6
GROUND, FX_ = 1400, 230
HIT = 6.0
LINES = [(0.5, "Luck? Odds? Doesn't matter. It's all about timing."),
         (4.0, "Wait for it..."),
         (8.3, "Okay... maybe I overdid it.")]
SPOKEN = ["Luck? Odds? Doesn't matter. It's all about timing.", "Wait for it.", "Okay. Maybe I overdid it."]
SUBDUR = [3.4, 1.6, 2.4]
hero = WFig(scale=2.4, kind="cap")
BTN = hero.joints(FX_, GROUND, pose("reach"), 1)["hr"]
CX0, CX1, CY0, CY1 = 440, 1010, 560, 1330      # cabinet
GL = (470, 690, 970, 1230)                      # glass rect
TARGET = (760, 1150)
RED, BLK = (225, 25, 40), (10, 8, 12)
rnd = random.Random(5)
SHARDS = [(rnd.uniform(GL[0], GL[2]), rnd.uniform(GL[1], GL[3]), rnd.uniform(25, 70), rnd.uniform(-700, 700),
           rnd.uniform(-900, 200), rnd.uniform(-8, 8), rnd.uniform(0, 6)) for _ in range(46)]
PILE = [(540, 1250, 52, (255, 130, 170)), (640, 1262, 48, (120, 190, 255)), (880, 1255, 52, (150, 230, 150)),
        (950, 1258, 46, (200, 150, 255)), (700, 1180, 46, (255, 160, 90)), (850, 1190, 48, (255, 120, 120)),
        (580, 1190, 44, (140, 220, 220))]


def bolt(cv, x0, y0, x1, y1, seed, w=10, col=RED):
    r = random.Random(seed)
    n = 7
    pts = [(lerp(x0, x1, i / n) + (r.uniform(-1, 1) * 34 if 0 < i < n else 0),
            lerp(y0, y1, i / n) + (r.uniform(-1, 1) * 34 if 0 < i < n else 0)) for i in range(n + 1)]
    p = skia.Path(); p.moveTo(*pts[0])
    for q in pts[1:]:
        p.lineTo(*q)
    cv.drawPath(p, paint(col, 255, stroke=w * 2.2)); cv.drawPath(p, paint(BLK, 255, stroke=w))


def sparks(cv, x, y, t, R=90, n=5, big=1.0):
    s0 = int(t * 22)
    for i in range(n):
        a = random.Random(s0 * 7 + i).uniform(0, math.tau)
        a2 = a + random.Random(s0 + i).uniform(-0.6, 0.6)
        bolt(cv, x + math.cos(a) * R * 0.3, y + math.sin(a) * R * 0.3, x + math.cos(a2) * R * big * 1.4,
             y + math.sin(a2) * R * big * 1.4, s0 * 13 + i, 7 * big)


def plush(cv, x, y, r, rot, rgb):
    cv.save(); cv.translate(x, y); cv.rotate(rot)
    for s in (-1, 1):
        cv.drawCircle(s * r * 0.7, -r * 0.8, r * 0.34, paint(rgb)); cv.drawCircle(s * r * 0.7, -r * 0.8, r * 0.34, paint((30, 25, 30), 255, stroke=4))
    cv.drawCircle(0, 0, r, paint(rgb)); cv.drawCircle(0, 0, r, paint((30, 25, 30), 255, stroke=5))
    for s in (-1, 1):
        cv.drawCircle(s * r * 0.35, -r * 0.1, r * 0.09, paint((30, 25, 30)))
    cv.drawArc(skia.Rect.MakeXYWH(-r * 0.2, r * 0.05, r * 0.4, r * 0.3), 20, 140, False, paint((30, 25, 30), 255, stroke=4))
    cv.restore()


def claw_pos(t):
    if t < 3.3:
        return 640 + 220 * (0.5 + 0.5 * math.sin(t * 2.1 - 1.2)), 840
    if t < HIT:
        k = ease(clamp((t - 3.3) / 0.6))
        x = lerp(640 + 220 * (0.5 + 0.5 * math.sin(3.3 * 2.1 - 1.2)), TARGET[0], k)
        return x + math.sin(t * 30) * (1.5 if t > 5.0 else 0), 840 + (t - 3.5) * 14 if t > 3.9 else 840
    return TARGET[0], 840


def machine(cv, t):
    dead = t >= HIT + 0.05
    body = (40, 36, 60) if not dead else (30, 28, 40)
    rect(cv, CX0, CY0, CX1 - CX0, CY1 - CY0, body, 255, 26)
    rect(cv, CX0 + 14, CY0 - 90, CX1 - CX0 - 28, 110, (255, 80, 150) if not dead else (60, 40, 60), 255, 20)
    text(cv, "CLAW KING", (CX0 + CX1) / 2, CY0 - 10, 70, (255, 255, 255) if not dead or int(t * 10) % 3 == 0 else (90, 80, 90), 255, path=M.FONT)
    for i in range(9):
        if not dead:
            cv.drawCircle(CX0 + 50 + i * 62, CY0 - 100, 7, paint((255, 230, 90) if (int(t * 6) + i) % 2 else (255, 120, 60)))
    rect(cv, GL[0], GL[1] - 120, GL[2] - GL[0], GL[3] - GL[1] + 120, (160, 120, 200) if not dead else (50, 46, 64), 255, 8)
    rect(cv, GL[0], GL[1] - 120, GL[2] - GL[0], 14, (120, 120, 140))       # rail
    for (x, y, r, c) in PILE:
        plush(cv, x, y, r, 0, c)
    if t < HIT + 0.05:
        plush(cv, TARGET[0], TARGET[1], 58, 0, (255, 205, 60))
    # claw
    if t < HIT + 0.04:
        cx, cy = claw_pos(t)
        if t >= HIT:
            cy = lerp(cy, TARGET[1] - 70, 1)
        cv.drawLine(cx, GL[1] - 110, cx, cy, paint((200, 200, 210), 255, stroke=8))
        cv.drawCircle(cx, cy, 24, paint((190, 190, 205)))
        for s in (-1, 0, 1):
            cv.drawLine(cx, cy, cx + s * 52, cy + 62, paint((215, 215, 230), 255, stroke=11))
    else:
        age = t - HIT
        cv.drawLine(GL[2] - 300, GL[1] - 110, GL[2] - 300 + math.sin(age * 8) * 30, GL[1] + 30, paint((200, 200, 210), 255, stroke=8))
        a = age - 0.04      # claw flies off
        cx, cy = TARGET[0] + 400 * a, 840 - 700 * a + 1400 * a * a
        cv.save(); cv.translate(cx, cy); cv.rotate(a * 900)
        for s in (-1, 0, 1):
            cv.drawLine(0, 0, s * 52, 62, paint((215, 215, 230), 255, stroke=11))
        cv.drawCircle(0, 0, 24, paint((190, 190, 205))); cv.restore()
    # glass
    if t < HIT + 0.05:
        rect(cv, GL[0], GL[1] - 120, GL[2] - GL[0], GL[3] - GL[1] + 120, (200, 235, 255), 40, 8)
        cv.drawLine(GL[0] + 40, GL[1] - 100, GL[0] + 150, GL[3] - 20, paint((255, 255, 255), 60, stroke=18))
    else:
        age = t - HIT - 0.05
        for (x, y, s, vx, vy, vr, ph) in SHARDS:
            px, py = x + vx * age, y + vy * age + 1500 * age * age
            if py > H + 100:
                continue
            cv.save(); cv.translate(px, py); cv.rotate(vr * age * 60)
            poly(cv, [(-s, s * 0.6), (s * 0.8, s * 0.4), (0, -s)], (205, 235, 255), 200)
            cv.drawLine(-s, s * 0.6, 0, -s, paint((255, 255, 255), 230, stroke=3)); cv.restore()
        r2 = random.Random(3)
        for i in range(9):          # cracks on body
            x, y = r2.uniform(CX0 + 20, CX1 - 20), r2.uniform(CY0 + 30, CY1 - 30)
            cv.drawLine(x, y, x + r2.uniform(-90, 90), y + r2.uniform(-90, 90), paint((255, 255, 255), 130, stroke=4))
        for i in range(14):         # smoke
            sx = (CX0 + CX1) / 2 + math.sin(i * 2.7) * 230
            sy = GL[1] + 120 - ((age * (90 + 9 * i)) % 520)
            cv.drawCircle(sx, sy, 40 + 16 * math.sin(i) + age * 18, paint((80, 78, 90), 120 * clamp(1.4 - age / 4), blur=18))
    # panel + button
    rect(cv, BTN[0] - 70, BTN[1] + 20, CX0 - BTN[0] + 90, 90, (60, 55, 85), 255, 14)
    pressed = HIT <= t < HIT + 0.3
    cv.drawCircle(BTN[0] + 8, BTN[1] + 14 + (8 if pressed else 0), 38, paint((230, 40, 55)))
    cv.drawCircle(BTN[0] + 8, BTN[1] + 14 + (8 if pressed else 0), 38, paint((255, 255, 255), 255, stroke=4))


def plush_state(t):
    """flying target plush after the hit: returns (x, y, rot) or None."""
    if t < HIT + 0.05:
        return None
    a = t - HIT - 0.05
    if a < 1.1:
        k = a / 1.1
        x = lerp(TARGET[0], FX_ + 30, k)
        y = lerp(TARGET[1], 820, k) - 700 * math.sin(k * math.pi)
        return x, y, a * 520
    b = a - 1.1
    if b < 0.35:
        k = b / 0.35
        return FX_ + 30, lerp(820, GROUND - 58, k * k), 570 + b * 200
    bounce = 0 if b > 0.6 else 40 * math.sin((b - 0.35) / 0.25 * math.pi) * (1 if b > 0.35 else 0)
    return FX_ + 30, GROUND - 58 - bounce, 640


def frame(surf, t):
    cv = surf.getCanvas()
    cv.clear(skia.Color(0, 0, 0))
    cv.save()
    sh = shake_amt(t, [HIT], 44, 6)
    dx, dy = shake_xy(t, sh)
    z = 1 + punch(t, HIT, .16)
    zf = (540, 1100)
    if 3.6 <= t < HIT:
        k = ease((t - 3.6) / 2.4); z += 0.22 * k; zf = (lerp(540, 440, k), lerp(1000, 1250, k))
    cam(cv, z, zf[0], zf[1], 0, dx, dy)
    gradient_bg(cv, (52, 40, 100), (200, 110, 150), 0, GROUND, -10, 1100)
    rect(cv, -20, GROUND, W + 40, H - GROUND + 20, (50, 36, 84))
    rect(cv, -20, GROUND, W + 40, 10, (255, 255, 255), 60)
    machine(cv, t)
    # hero
    if t < 3.0:
        p = pose("pockets"); expr = "smug"
        p = pose("pockets", "reach", clamp((t - 2.4) / 0.6)) if t > 2.4 else p
    elif t < HIT:
        p = pose("reach"); expr = "determined"
    elif t < HIT + 0.35:
        p = pose("reach", "punch", 0.8); expr = "angry"
    else:
        p = pose("reach", "shock", clamp((t - HIT - 0.35) / 0.3)); expr = "shock"
        if t > 8.0:
            p = pose("shock", "slump", clamp((t - 8.0) / 0.8)); expr = "huh" if t < 8.3 else "teary"
    J = hero.draw(cv, FX_, GROUND, p, 1, 0, 0, 255, expr, t, 0.0, None, "cap")
    ps = plush_state(t)
    if ps:
        plush(cv, ps[0], ps[1], 58, ps[2], (255, 205, 60))
    # spark on the hand: hook + charge + hit
    hx, hy = J["hr"]
    if t < 3.0:
        sparks(cv, hx, hy, t, 70, 4, 0.8)
    elif t < HIT:
        sparks(cv, hx, hy, t, 80 + 50 * (t - 3) / 3, 4 + int((t - 3) * 1.5), 1.0 + 0.3 * (t - 3))
    elif t < HIT + 0.6:
        a = t - HIT
        sparks(cv, BTN[0] + 40, BTN[1] + 20, t, 160 + 260 * a, 9, 1.4)
        shockwave(cv, BTN[0] + 200, BTN[1], a, RED, 1300, 0.5, 20)
        speedlines(cv, BTN[0] + 200, BTN[1], t, 1 - a / 0.6, (255, 60, 70), 60, 300)
    cv.restore()
    # focus vignette while charging
    if 3.6 <= t < HIT:
        k = ease((t - 3.6) / 1.2)
        cv.drawRect(skia.Rect.MakeWH(W, H), paint((0, 0, 8), 110 * k))
    # black-flash impact frames
    if HIT <= t < HIT + 0.12:
        cv.drawRect(skia.Rect.MakeWH(W, H), paint(RED if t < HIT + 0.06 else BLK))
        r2 = random.Random(int(t * 100))
        for i in range(7):
            bolt(cv, W / 2 + r2.uniform(-120, 120), H / 2 + r2.uniform(-120, 120), r2.uniform(-100, W + 100),
                 r2.choice([-80, H + 80]) if i % 2 else r2.uniform(0, H), i + int(t * 90), 26,
                 BLK if t < HIT + 0.06 else RED)
    # texts
    if t < 3.0:
        sticker(cv, "POV: YOUR TIMING IS", 540, 190, t + 0.45, 90, (255, 255, 255), -3, 3.4)
        sticker(cv, "PERFECT", 540, 330, t + 0.45, 170, (255, 70, 80), 2, 3.4)
    if HIT + 0.1 <= t < HIT + 1.6:
        sticker(cv, "PERFECT HIT!", 540, 260, t - HIT - 0.1, 140, (255, 70, 80), -5, 1.5)
    if t >= 9.0:
        sticker(cv, "PRIZE: WON", 540, 190, t - 9.0, 120, (255, 214, 40), -3, 99)
        sticker(cv, "MACHINE: GONE", 540, 320, t - 9.15, 120, (255, 255, 255), 2, 99)
    for (t0, s), d in zip(LINES, SUBDUR):
        M.subtitle(cv, M.wrap(s), 1560, t - t0, d)


def audio(out):
    import audio2, voice
    n = int(T * SR)
    m = audio2.pop_music(T, 120)[:n]
    mus = np.zeros(n); mus[:len(m)] = m * 0.30
    mus[int(3.6 * SR):int(HIT * SR)] *= 0.12          # tension: music drops
    mus[int(HIT * SR):int((HIT + 0.3) * SR)] *= 0.0
    mus[int(8.2 * SR):] *= 0.4
    tail = int((T - 0.5) * SR); mus[tail:] *= np.linspace(1, 0, n - tail)
    vo = np.zeros(n + SR)
    for (t0, _), line in zip(LINES, SPOKEN):
        add(vo, voice.line("SORA", line), int(t0 * SR))
    vo = vo[:n]
    envv = np.convolve(np.abs(vo), np.ones(2400) / 2400, "same")
    mus *= 1 - 0.6 * np.clip(envv * 8, 0, 1)
    f = np.zeros(n + 2 * SR)
    for i, tt in enumerate((0.05, 0.9, 1.7, 2.5)):
        add(f, sfx.zap(0.18, i) * 0.5, int(tt * SR))
    add(f, audio2.popfx() * 0.8, int(0.0 * SR))
    for tt in (4.2, 4.85, 5.4, 5.75):
        add(f, sfx.heartbeat() * 0.9, int(tt * SR))
    add(f, sfx.riser(1.2) * 0.35, int(4.8 * SR))
    add(f, sfx.zap(0.3, 9) * 1.0, int(HIT * SR))
    add(f, sfx.kick808(0.8, 160, 36, 3) * 1.0, int(HIT * SR))
    add(f, sfx.sub_boom(1.2) * 0.8, int(HIT * SR))
    add(f, sfx.glass(1.4) * 0.9, int((HIT + 0.05) * SR))
    add(f, sfx.power_down(1.0, 700, 50) * 0.4, int((HIT + 0.3) * SR))
    add(f, audio2.plop() * 0.9, int((HIT + 1.5) * SR))
    add(f, audio2.plop() * 0.6, int((HIT + 1.95) * SR))
    add(f, sfx.ding(1175, 0.6) * 0.5, int(9.0 * SR))
    add(f, sfx.ding(1568, 0.8) * 0.5, int(9.25 * SR))
    mix = np.tanh((mus + vo + f[:n] * 0.9) * 1.1) * 0.95
    import wave
    with wave.open(out, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((mix * 32767).astype("<i2").tobytes())


if __name__ == "__main__":
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    surf = skia.Surface(W, H)
    if "--stills" in sys.argv:
        for s in sys.argv[sys.argv.index("--stills") + 1].split(","):
            frame(surf, float(s)); surf.makeImageSnapshot().save(os.path.join(out, f"s_{float(s):05.2f}.png"), skia.kPNG)
        sys.exit()
    wav = os.path.join(out, "snd.wav"); audio(wav); print("audio ok", flush=True)
    vid = os.path.join(out, "v.mp4")
    ff = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgba", "-s", f"{W}x{H}",
                           "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-crf", "18", "-pix_fmt", "yuv420p", vid], stdin=subprocess.PIPE)
    for i in range(int(T * FPS)):
        frame(surf, i / FPS)
        ff.stdin.write(surf.makeImageSnapshot().toarray(colorType=skia.kRGBA_8888_ColorType).tobytes())
    ff.stdin.close(); ff.wait()
    final = os.path.join(HERE, "blackflash_claw_short.mp4")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", vid, "-i", wav, "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
                    "-shortest", "-movflags", "+faststart", final], check=True)
    print("final", final)
