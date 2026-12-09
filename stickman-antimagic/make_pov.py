"""POV: summoned over a minor inconvenience (first-person, 11.5s, loops). 1080x1920, 30fps.
Original characters/motifs only (a wheel, a jagged sword, a stick-figure summoner).
usage: python3 make_pov.py OUTDIR [--stills 0.5,2,...]"""
import math, os, random, subprocess, sys
import numpy as np
import skia
HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
import make as M
import fx
from fx import WFig, emote, shockwave, shake_amt, shake_xy, cam
from engine import pose, paint, rect, poly, text, clamp, ease, ease_out, lerp, gradient_bg
import sfx
from sfx import SR, add

W, H, FPS, T = 1080, 1920, 30, 11.5
FONT = M.FONT
HIT = 8.75
CLICKS = [5.6, 6.5, 7.4]
STEPS = [5.9, 6.6, 7.3, 8.0]
WHEEL_C = (540, 900)
summoner = WFig(scale=2.0, kind="hair")
GOLD = (240, 200, 90)
KEYS = [(0, 1, 540, 1000), (2.3, 1, 540, 1000), (2.9, 1.5, 300, 1150), (3.8, 1.5, 300, 1150), (4.5, 1.6, 800, 1250),
        (5.5, 1.6, 800, 1250), (8.4, 2.3, 800, 1250), (8.74, 2.5, 800, 1250), (9.2, 1.1, 540, 1000), (11.5, 1.15, 540, 1000)]
rr = random.Random(8)
COLS, ROWS, WX0, WY0, BW, BH = 6, 5, 0, 120, 180, 188
BLOCKS = []
for r_ in range(ROWS):
    for c_ in range(COLS):
        cx, cy = WX0 + c_ * BW + BW / 2, WY0 + r_ * BH + BH / 2
        BLOCKS.append((c_ * BW, WY0 + r_ * BH, cx, cy, rr.uniform(-1, 1), rr.uniform(-1, 1), rr.uniform(-300, 300)))
CONF = [(rr.uniform(620, 960), rr.uniform(1080, 1330), rr.uniform(-900, 900), rr.uniform(-1300, -200), rr.uniform(-9, 9),
         rr.uniform(30, 90), rr.random() < 0.3) for _ in range(34)]
PLANKS = [(500 + i * 90, 1230, rr.uniform(-500, 500), rr.uniform(-900, -100), rr.uniform(-6, 6)) for i in range(7)]
VIG = skia.GradientShader.MakeRadial((540, 960), 1250, [skia.Color4f(0, 0, 0, 0), skia.Color4f(0, 0, 0, 0.62)], [0.5, 1.0])


def cam_state(t):
    for (t0, z0, x0, y0), (t1, z1, x1, y1) in zip(KEYS, KEYS[1:]):
        if t0 <= t <= t1:
            k = (t - t0) / (t1 - t0)
            k = ease_out(k) if t0 == 8.74 else ease(k)
            return lerp(z0, z1, k), lerp(x0, x1, k), lerp(y0, y1, k)
    return KEYS[-1][1:]


def wheel(cv, x, y, r, rot, glow=0.0, a=255):
    if glow > 0:
        cv.drawCircle(x, y, r * 1.5, paint((255, 230, 140), 150 * glow, blur=r * 0.35))
    cv.save(); cv.translate(x, y); cv.rotate(rot)
    for i in range(8):
        ang = i * 45
        cv.save(); cv.rotate(ang)
        cv.drawLine(0, 0, 0, -r, paint((20, 16, 10), a, stroke=r * 0.17)); cv.drawLine(0, 0, 0, -r, paint(GOLD, a, stroke=r * 0.1))
        cv.drawCircle(0, -r * 1.12, r * 0.14, paint((20, 16, 10), a)); cv.drawCircle(0, -r * 1.12, r * 0.1, paint(GOLD, a))
        cv.restore()
    cv.drawCircle(0, 0, r, paint((20, 16, 10), a, stroke=r * 0.14)); cv.drawCircle(0, 0, r, paint(GOLD, a, stroke=r * 0.08))
    cv.drawCircle(0, 0, r * 0.3, paint((20, 16, 10), a)); cv.drawCircle(0, 0, r * 0.22, paint(GOLD, a))
    cv.restore()


def wheel_rot(t):
    if t < 2.3:
        return 900 * ease(clamp((t - 0.25) / 1.8))
    rot = 900
    for c in CLICKS:
        if t >= c:
            k = clamp((t - c) / 0.3)
            rot += 45 * (ease_out(k) + 0.12 * math.sin(k * math.pi))
    return rot


def wheel_pose(t):
    if t < 2.0:
        return WHEEL_C[0], WHEEL_C[1], 320 * ease_out(clamp((t - 0.25) / 0.5))
    k = ease(clamp((t - 2.0) / 0.6))
    return lerp(540, 540, k), lerp(900, 170, k), lerp(320, 100, k)


def skull(cv, x, y, s):
    cv.drawCircle(x, y, 34 * s, paint((250, 250, 250))); rect(cv, x - 20 * s, y + 18 * s, 40 * s, 30 * s, (250, 250, 250), 255, 6 * s)
    for d in (-1, 1):
        cv.drawCircle(x + d * 14 * s, y - 2 * s, 9 * s, paint((20, 20, 24)))
    poly(cv, [(x, y + 8 * s), (x - 5 * s, y + 18 * s), (x + 5 * s, y + 18 * s)], (20, 20, 24))
    for i in range(3):
        cv.drawLine(x - 12 * s + i * 12 * s, y + 32 * s, x - 12 * s + i * 12 * s, y + 46 * s, paint((20, 20, 24), 255, stroke=3 * s))


def cryface(cv, x, y, s):
    cv.drawCircle(x, y, 38 * s, paint((255, 205, 55))); cv.drawCircle(x, y, 38 * s, paint((60, 40, 10), 255, stroke=3 * s))
    for d in (-1, 1):
        cv.drawArc(skia.Rect.MakeXYWH(x + d * 14 * s - 9 * s, y - 14 * s, 18 * s, 14 * s), 200, 140, False, paint((60, 40, 10), 255, stroke=4 * s))
        cv.drawLine(x + d * 14 * s, y, x + d * 20 * s, y + 34 * s, paint((90, 170, 240), 255, stroke=7 * s))
    cv.drawArc(skia.Rect.MakeXYWH(x - 14 * s, y + 12 * s, 28 * s, 20 * s), 200, 140, False, paint((60, 40, 10), 255, stroke=4 * s))


def caption(cv, lines, y, age, size=76, emoji=None):
    if age < 0:
        return
    sc = 1 + 0.15 * math.exp(-age * 12)
    cv.save(); cv.translate(540, y); cv.scale(sc, sc)
    wmax = 0
    for i, ln in enumerate(lines):
        w = text(cv, ln, 0, i * (size + 10), size, (255, 255, 255), 255, path=FONT, outline=16, outline_rgb=(8, 8, 12))
        if i == len(lines) - 1:
            wmax = w
    if emoji:
        ex, ey = wmax / 2 + size * 0.75, (len(lines) - 1) * (size + 10) - size * 0.3
        (skull if emoji == "skull" else cryface)(cv, ex, ey, size / 52)
    cv.restore()


def scene(cv, t):
    after = t >= HIT
    a = t - HIT
    # sky behind the wall
    gradient_bg(cv, (255, 200, 120), (255, 150, 90), 0, 1060, -10, 1100)
    cv.drawCircle(820, 330, 110, paint((255, 245, 200)))
    # wall blocks
    for (bx, by, cx, cy, rx, ry, rz) in BLOCKS:
        col = (214, 202, 180) if (int(bx / BW) + int(by / BH)) % 2 else (205, 192, 168)
        board = 150 < cx < 780 and 260 < cy < 640
        if board:
            col = (40, 90, 70)
        if not after:
            rect(cv, bx, by, BW, BH, col, 255)
            cv.drawRect(skia.Rect.MakeXYWH(bx, by, BW, BH), paint((120, 108, 90), 90, stroke=2))
        elif a < 1.6:
            dx, dy = (cx - 800) * 1.6 + rx * 200, (cy - 900) * 1.2 + ry * 150 - 250
            x, y = cx + dx * a, cy + dy * a + 1300 * a * a
            sc = 1 + a * 1.1
            cv.save(); cv.translate(x, y); cv.rotate(rz * a * 0.5); cv.scale(sc, sc)
            cv.drawRect(skia.Rect.MakeXYWH(-BW / 2, -BH / 2, BW, BH), paint(col, 255 * clamp((1.6 - a) / 0.4)))
            cv.drawRect(skia.Rect.MakeXYWH(-BW / 2, -BH / 2, BW, BH), paint((90, 80, 66), 200 * clamp((1.6 - a) / 0.4), stroke=3))
            cv.restore()
    if not after:
        for i in range(6):   # chalk scribbles
            cv.drawLine(190, 310 + i * 48, 190 + 260 + (i * 97) % 180, 310 + i * 48, paint((235, 235, 235), 150, stroke=5))
    # floor
    rect(cv, -20, 1060, W + 40, 900, (150, 112, 82))
    for i in range(10):
        yy = 1060 + (i * i) * 11 + i * 30
        cv.drawLine(-20, yy, W + 20, yy, paint((110, 80, 58), 140, stroke=3 + i * 0.6))
    # desk + paper
    if not after:
        poly(cv, [(470, 1180), (1060, 1180), (1120, 1440), (410, 1440)], (206, 166, 112))
        rect(cv, 410, 1440, 710, 240, (150, 112, 76))
        for lx in (440, 1060):
            rect(cv, lx, 1680, 40, 220, (110, 80, 56))
        poly(cv, [(640, 1120), (960, 1120), (1010, 1390), (600, 1390)], (252, 250, 244))
        cv.save(); cv.translate(800, 1290); cv.rotate(-5)
        text(cv, "MATH TEST", 0, -110, 38, (60, 60, 80), 255, path=FONT)
        text(cv, "0/100", 0, 40, 130, (225, 35, 45), 255, path=FONT, outline=0)
        cv.drawLine(-150, 80, 150, 80, paint((225, 35, 45), 255, stroke=6))
        cv.restore()
    else:
        for (x, y, vx, vy, vr, s, red) in CONF:
            if a < 1.7:
                cv.save(); cv.translate(x + vx * a, y + vy * a + 1400 * a * a); cv.rotate(vr * a * 40)
                rect(cv, -s / 2, -s / 3, s, s * 0.66, (225, 35, 45) if red else (252, 250, 244), 255 * clamp((1.7 - a) / 0.4))
                cv.restore()
        for (x, y, vx, vy, vr) in PLANKS:
            if a < 1.5:
                cv.save(); cv.translate(x + vx * a, y + vy * a + 1500 * a * a); cv.rotate(vr * a * 40)
                rect(cv, -40, -22, 120, 44, (190, 148, 100), 255 * clamp((1.5 - a) / 0.4)); cv.restore()
    # summoner
    sx, sy, rot, lift, expr, p = 250, 1330, -6, 3 * math.sin(t * 5.5), "teary", pose("sit_slump")
    if after:
        k = clamp(a / 0.5)
        sx = lerp(250, 110, ease_out(k)); rot = lerp(-6, -28, ease_out(k)); lift = 120 * math.sin(clamp(a / 0.6) * math.pi)
        expr, p = "scared", pose("sit_slump", "shock", clamp(a / 0.3))
        sx += math.sin(t * 40) * 4 * (1 if a > 0.6 else 0)
    elif 2.4 <= t < 3.9:
        expr = "cry"
    J = summoner.draw(cv, sx, sy, p, 1, rot, lift, 255, expr, t, 0.0, None, "hair", 0.6 if not after else 0.0)
    if after:
        emote(cv, "!!", J["head"][0], J["head"][1] - 110, a - 0.1, 1.5, 1.6)
        emote(cv, "sweat", J["head"][0] + 70, J["head"][1] - 70, a - 0.3, 1.5, 2.0)
    elif t >= 2.3:
        emote(cv, "gloom", J["head"][0], J["head"][1] - 100, t - 2.4, 1.4, 99)
    # dust
    if after:
        for i in range(26):
            r2 = random.Random(i)
            ang = r2.uniform(0, math.tau); sp = r2.uniform(150, 650)
            x = 800 + math.cos(ang) * sp * a * 1.4; y = 1000 + math.sin(ang) * sp * a * 0.9
            cv.drawCircle(x, y, 70 + a * 160 + r2.uniform(0, 70), paint((190, 160, 120), 170 * clamp(1.2 - a / 2.4), blur=30))


def arm(cv, t):
    """First-person arm (screen space) with a jagged black sword."""
    if t < 5.0 or t > 10.6:
        return
    hx, hy, ang = 830, 1500, -22
    slide = ease_out(clamp((t - 5.0) / 0.5))
    if 8.2 <= t < HIT - 0.01:      # wind-up
        k = ease(clamp((t - 8.2) / 0.5)); hx, hy, ang = lerp(830, 760, k), lerp(1500, 1420, k), lerp(-22, 16, k)
    elif HIT - 0.01 <= t < HIT + 0.16:   # swing
        k = ease_out(clamp((t - HIT + 0.01) / 0.16)); hx, hy, ang = lerp(760, 420, k), lerp(1420, 1250, k), lerp(16, -115, k)
    elif t >= HIT + 0.16:
        k = ease(clamp((t - HIT - 0.16) / 1.0)); hx, hy, ang = lerp(420, 830, k), lerp(1250, 1560, k), lerp(-115, -40, k)
    hy += (1 - slide) * 600 + (8 * math.sin(t * 6) if t < 8.2 else 0)
    for (px, col, w) in (((255, 255, 255), (22, 22, 26), 112), ((0, 0, 0), (232, 226, 218), 96)):
        pass
    cv.drawLine(1180, 2000, hx, hy, paint((22, 22, 26), 255, stroke=126))
    cv.drawLine(1180, 2000, hx, hy, paint((236, 230, 222), 255, stroke=104))
    cv.drawCircle(hx, hy, 62, paint((22, 22, 26))); cv.drawCircle(hx, hy, 54, paint((236, 230, 222)))
    M.sword(cv, (hx, hy), ang, 255, 1.25)
    cv.drawCircle(hx, hy + 6, 50, paint((236, 230, 222))); cv.drawCircle(hx, hy + 6, 50, paint((22, 22, 26), 255, stroke=6))


def frame(surf, t):
    cv = surf.getCanvas()
    cv.clear(skia.Color(0, 0, 0))
    wx, wy, wr = wheel_pose(t)
    if t >= 11.2:
        return
    z, fx_, fy_ = cam_state(t)
    sh = shake_amt(t, STEPS, 12, 9) + shake_amt(t, [HIT], 46, 6) + (6 if t >= 2.3 else 0) * 0
    dx, dy = shake_xy(t, sh)
    bobx = math.sin(t * 1.7) * 7 if t > 2.3 else 0
    boby = math.sin(t * 2.3) * 9 if t > 2.3 else 0
    stepz = sum(0.05 * math.exp(-(t - s) * 9) for s in STEPS if t >= s)
    if t >= 1.0:
        cv.save()
        if t < 2.4:
            p = skia.Path(); p.addCircle(WHEEL_C[0], WHEEL_C[1], 1900 * ease_out(clamp((t - 1.0) / 1.2)) + 1)
            cv.clipPath(p, doAntiAlias=True)
        cam(cv, z + stepz, fx_, fy_, 0, dx + bobx, dy + boby)
        scene(cv, t)
        cv.restore()
        if t < 2.4:
            rad = 1900 * ease_out(clamp((t - 1.0) / 1.2))
            cv.drawCircle(WHEEL_C[0], WHEEL_C[1], rad, paint((255, 245, 200), 220 * (1 - clamp((t - 1.0) / 1.2)), stroke=60 * (1 - clamp((t - 1.0) / 1.2)) + 4, blur=10))
        if 1.0 <= t < 1.45:
            cv.drawRect(skia.Rect.MakeWH(W, H), paint((255, 250, 230), 230 * (1 - (t - 1.0) / 0.45)))
    arm(cv, t)
    # click flashes + wheel
    glow = 0.5 + 0.4 * math.sin(t * 5)
    for c in CLICKS:
        if c <= t < c + 0.4:
            glow = 1.2 - (t - c) / 0.4 * 0.5
    if t > 0.25:
        wheel(cv, wx, wy, wr, wheel_rot(t), glow if t > 1.0 else 0.8)
    if t >= 2.3:
        cv.drawRect(skia.Rect.MakeWH(W, H), skia.Paint(Shader=VIG))
    # texts
    if 0.4 <= t < 2.75:
        caption(cv, ["POV: You get summoned", "over a minor inconvenience"], 380, t - 0.4, 68)
    elif 2.75 <= t < 5.5:
        caption(cv, ["Reason: 0/100", "on a math test"], 380, t - 2.75, 78, "skull")
    elif 5.5 <= t < 8.7:
        caption(cv, ["Adapting to", "bad grades..."], 380, t - 5.5, 80)
        k = clamp((t - 5.6) / 2.8)
        rect(cv, 240, 590, 600, 38, (10, 10, 14), 200, 19)
        rect(cv, 246, 596, 588 * k, 26, (240, 200, 90), 255, 13)
        text(cv, f"{int(k * 100)}%", 540, 664, 44, (255, 255, 255), 255, path=FONT, outline=10)
    elif 9.1 <= t < 11.2:
        caption(cv, ["Bro summoned a nuke", "for a pop quiz"], 380, t - 9.1, 74, "cry")
    # impact frames
    if HIT <= t < HIT + 0.09:
        cv.drawRect(skia.Rect.MakeWH(W, H), paint((255, 255, 255) if t < HIT + 0.045 else (10, 10, 12)))
        r2 = random.Random(int(t * 100))
        for i in range(14):
            ang = i * math.tau / 14 + r2.uniform(-0.1, 0.1)
            cv.drawLine(540 + math.cos(ang) * 150, 960 + math.sin(ang) * 150, 540 + math.cos(ang) * 1700, 960 + math.sin(ang) * 1700,
                        paint((10, 10, 12) if t < HIT + 0.045 else (255, 255, 255), 255, stroke=r2.uniform(8, 40)))
    if HIT <= t < HIT + 0.5:
        shockwave(cv, 540, 960, t - HIT, (255, 255, 255), 1500, 0.5, 30)


def audio(out):
    import audio2
    n = int(T * SR)
    f = np.zeros(n + 3 * SR)
    add(f, sfx.sub_boom(1.8, 100, 30) * 1.1, int(0.25 * SR))
    add(f, sfx.drone(2.4, 55, 1.0) * 0.5, 0)
    for i in range(16):                                        # wheel spin ticks, accelerating
        tt = 0.3 + 1.5 * (i / 16) ** 0.7
        add(f, sfx.cowbell(1700 + i * 40, 0.08) * 0.35, int(tt * SR))
    add(f, sfx.ding(2349, 1.8) * 0.55, int(0.9 * SR))
    add(f, sfx.riser(1.0) * 0.4, int(0.6 * SR))
    add(f, sfx.whoosh(1.6, 200, 1400, 0.3) * 0.5, int(2.4 * SR))
    for tt in (2.95, 3.75, 4.55):                                # ragged breathing
        nz = sfx.bandpass(sfx.noise(0.5), 300, 2200)
        add(f, nz * sfx.env(len(nz), 0.18, 0.3, 2.0) * 0.5, int(tt * SR))
    for c in CLICKS:                                             # adaptation clack-whir
        add(f, sfx.snare(0.08) * 0.6, int(c * SR))
        add(f, sfx.cowbell(1300, 0.12) * 0.45, int(c * SR))
        add(f, sfx.whoosh(0.35, 500, 3200, 0.4) * 0.35, int((c + 0.05) * SR))
    for s in STEPS:
        add(f, sfx.kick808(0.3, 95, 38, 2) * 0.95, int(s * SR))
        add(f, sfx.noise(0.05) * 0.3, int(s * SR))
    add(f, sfx.riser(0.75) * 0.5, int(8.0 * SR))
    add(f, sfx.slash(0.4) * 0.8, int((HIT - 0.04) * SR))
    add(f, sfx.sub_boom(2.0, 120, 28) * 1.2, int(HIT * SR))
    add(f, sfx.kick808(0.8, 170, 34, 3.5) * 1.1, int(HIT * SR))
    add(f, audio2.crash() * 0.9, int(HIT * SR))
    add(f, sfx.glass(1.2) * 0.4, int((HIT + 0.05) * SR))
    mix = np.tanh(f[:n] * 1.0) * 0.95
    cut = int(11.2 * SR)
    mix[cut - 600:cut] *= np.linspace(1, 0, 600); mix[cut:] = 0              # 0.3 s dead air before the loop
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
    final = os.path.join(HERE, "summon_pov_short.mp4")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", vid, "-i", wav, "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
                    "-shortest", "-movflags", "+faststart", final], check=True)
    print("final", final)
