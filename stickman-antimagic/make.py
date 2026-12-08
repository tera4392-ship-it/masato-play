"""POV: Anti-Magic in real life. 1080x1920, 14s, 30fps. Stick-figure short.
usage: python3 make.py OUTDIR [--stills 0.5,2,6]"""
import math, os, subprocess, sys
import numpy as np
import skia

HERE = os.path.dirname(os.path.abspath(__file__))
V2 = os.path.join(HERE, "..", "stickman-infinity", "v2")
sys.path[:0] = [V2, os.path.join(V2, "..", "anim"), os.path.join(HERE, "..", "black-clover-3d-shorts", "blender")]
import fx
from fx import WFig, sticker, emote, speedlines, shockwave, burst, impact, punch, shake_amt, shake_xy, cam
from engine import pose, walk, paint, rect, poly, text, clamp, ease, ease_out, lerp, gradient_bg
import sfx
from sfx import SR, add

FONT = "/usr/share/fonts/opentype/inter/InterDisplay-Bold.otf"
fx.FONT_TITLE = FONT
W, H, FPS, T = 1080, 1920, 30, 14.0
GROUND = 1340
FX_, FY_ = 280, GROUND
PX, PY, PW, PH = 600, 740, 330, 600          # phone
SLASH_T, SPLIT_T = 6.0, 7.7
LINES = [(1.0, "Screen time limit reached?! No way!"),
         (3.9, "Not yet! I'm not done!"),
         (9.0, "...Wait. That's just a regular heavy sword.")]
SPOKEN = ["Screen time limit reached?! No way!", "Not yet! I'm not done!",
          "Wait. That's just a regular, heavy sword."]
hero = WFig(scale=2.5, kind="hair")


def stk(cv, rgb, a=255, w=1):
    return paint(rgb, a, stroke=w)


def padlock(cv, x, y, s, rgb=(255, 255, 255)):
    cv.drawArc(skia.Rect.MakeXYWH(x - 38 * s, y - 80 * s, 76 * s, 90 * s), 180, 180, False, stk(cv, rgb, 255, 14 * s))
    cv.drawLine(x - 38 * s, y - 36 * s, x - 38 * s, y - 4 * s, stk(cv, rgb, 255, 14 * s))
    cv.drawLine(x + 38 * s, y - 36 * s, x + 38 * s, y - 4 * s, stk(cv, rgb, 255, 14 * s))
    rect(cv, x - 60 * s, y - 6 * s, 120 * s, 96 * s, rgb, 255, 14 * s)
    cv.drawCircle(x, y + 34 * s, 12 * s, paint((200, 30, 40)))


def phone_body(cv, state, t):
    rect(cv, PX - 14, PY - 14, PW + 28, PH + 28, (20, 20, 26), 255, 46)
    if state == "lock":
        rect(cv, PX, PY, PW, PH, (190, 30, 45), 255, 34)
        padlock(cv, PX + PW / 2, PY + 190, 1.3)
        text(cv, "SCREEN TIME", PX + PW / 2, PY + 400, 46, path=FONT)
        text(cv, "LIMIT REACHED", PX + PW / 2, PY + 452, 46, path=FONT)
        rect(cv, PX + 60, PY + 500, PW - 120, 54, (255, 255, 255), 60, 27)
        text(cv, "Ask for more time", PX + PW / 2, PY + 538, 26, (255, 255, 255), 200, path=FONT)
    elif state == "ok":
        rect(cv, PX, PY, PW, PH, (30, 170, 90), 255, 34)
        p = skia.Path(); p.moveTo(PX + 90, PY + 200); p.lineTo(PX + 145, PY + 260); p.lineTo(PX + 245, PY + 140)
        cv.drawPath(p, stk(cv, (255, 255, 255), 255, 22))
        text(cv, "LIMIT", PX + PW / 2, PY + 400, 58, path=FONT)
        text(cv, "REMOVED!", PX + PW / 2, PY + 462, 58, path=FONT)
    else:
        rect(cv, PX, PY, PW, PH, (8, 8, 10), 255, 34)
        if int(t * 12) % 2 == 0:
            text(cv, "ERROR", PX + PW / 2, PY + 320, 56, (255, 60, 60), 200, path=FONT)


def phone(cv, t):
    state = "lock" if t < SLASH_T + 0.1 else ("ok" if t < SPLIT_T else "dead")
    if t < SPLIT_T:
        cv.save(); cv.translate(PX + PW / 2, GROUND); cv.scale(1, 1)
        cv.translate(-(PX + PW / 2), -GROUND)
        if t < 1.0:
            pass
        phone_body(cv, state, t)
        cv.restore()
        return
    k = ease_out(clamp((t - SPLIT_T) / 0.5))
    ya, yb = PY + PH * 0.30, PY + PH * 0.62
    for half in (0, 1):
        cv.save()
        path = skia.Path()
        if half == 0:
            path.addPoly([skia.Point(PX - 60, PY - 60), skia.Point(PX + PW + 60, PY - 60),
                          skia.Point(PX + PW + 60, yb), skia.Point(PX - 60, ya)], True)
            cv.translate(-34 * k, -22 * k); cv.rotate(-4 * k, PX, PY + PH * 0.3)
        else:
            path.addPoly([skia.Point(PX - 60, ya), skia.Point(PX + PW + 60, yb),
                          skia.Point(PX + PW + 60, PY + PH + 60), skia.Point(PX - 60, PY + PH + 60)], True)
            cv.translate(36 * k, 6 * k); cv.rotate(5 * k, PX + PW, PY + PH * 0.7)
        cv.clipPath(path, doAntiAlias=True)
        phone_body(cv, "dead", t)
        cv.restore()
    # sparks + smoke
    age = t - SPLIT_T
    for i in range(16):
        sx = PX + PW / 2 + math.sin(i * 2.4) * (40 + age * 90)
        sy = PY + PH * 0.46 - 20 - ((age * (110 + 14 * i)) % 300)
        r = 22 + 14 * math.sin(i) + age * 22
        cv.drawCircle(sx, sy, r, paint((70, 70, 78), 150 * clamp(1.2 - age / 4), blur=16))
    if age < 0.5:
        for i in range(10):
            a = i * 0.63
            cv.drawLine(PX + PW / 2, PY + PH * 0.46, PX + PW / 2 + math.cos(a) * 200 * age * 2,
                        PY + PH * 0.46 + math.sin(a) * 200 * age * 2, paint((255, 220, 90), 255 * (1 - age * 2), stroke=6))


def grimoire(cv, x, y, t, a=255):
    cv.save(); cv.translate(x, y); cv.rotate(math.sin(t * 3) * 5)
    flap = math.sin(t * 14) * 0.18
    for s in (-1, 1):
        p = skia.Path()
        p.moveTo(0, -70); p.lineTo(s * 105, -60 - 40 * flap * s); p.lineTo(s * 105, 70); p.lineTo(0, 80); p.close()
        cv.drawPath(p, paint((245, 240, 220), a)); cv.drawPath(p, paint((30, 25, 20), a, stroke=6))
    rect(cv, -9, -76, 18, 160, (60, 40, 25), a)
    for s in (-1, 1):   # glowing star-clover mark
        for k in range(3):
            cv.drawLine(s * 25, -35 + k * 30, s * 85, -35 + k * 30, paint((60, 40, 25), a * 0.5, stroke=5))
    cv.drawCircle(0, 0, 150, paint((120, 200, 255), 70 + 40 * math.sin(t * 6), blur=30))
    cv.restore()


def headband(cv, J, t, facing=1):
    hx, hy = J["head"]; R = J["R"]
    y = hy - R * 0.5
    cv.drawLine(hx - R * 0.97, y, hx + R * 0.97, y, paint((20, 20, 24), 255, stroke=R * 0.3))
    cv.drawLine(hx - R * 0.97, y, hx + R * 0.97, y, paint((235, 235, 235), 255, stroke=R * 0.2))
    bx = hx - R * 0.97 * facing
    for k, (dy, L) in enumerate(((0, 1.8), (0.15, 1.4))):
        wav = math.sin(t * 11 + k * 1.5) * R * 0.25
        p = skia.Path(); p.moveTo(bx, y + dy * R)
        p.quadTo(bx - facing * R * L * 0.5, y + dy * R + wav, bx - facing * R * L, y + dy * R + wav * 1.6)
        cv.drawPath(p, paint((235, 235, 235), 255, stroke=R * 0.17))


def sword(cv, hand, ang, a=255, s=1.0):
    cv.save(); cv.translate(*hand); cv.rotate(ang); cv.scale(s, s)
    L = 560
    p = skia.Path(); p.moveTo(-34, 0); p.lineTo(-40, -L * 0.88); p.lineTo(-6, -L - 24); p.lineTo(46, -L * 0.82); p.lineTo(34, 0); p.close()
    cv.drawPath(p, paint((14, 14, 18), a)); cv.drawPath(p, paint((120, 120, 135), a, stroke=5))
    for i in range(6):   # jagged anti-magic edge
        yy = -60 - i * 78
        poly(cv, [(40, yy), (60, yy - 26), (38, yy - 50)], (14, 14, 18), a)
    cv.drawLine(-60, 14, 70, 14, paint((60, 50, 40), a, stroke=16))
    cv.drawLine(0, 14, 0, 150, paint((50, 36, 28), a, stroke=22))
    cv.restore()


def subtitle(cv, s, y, age, dur):
    if not (0 <= age < dur):
        return
    sc = 1 + 0.12 * math.exp(-age * 14)
    cv.save(); cv.translate(540, y); cv.scale(sc, sc)
    lines = s.split("\n")
    for i, ln in enumerate(lines):
        text(cv, ln, 0, i * 78, 66, (255, 255, 255), 255, path=FONT, outline=14, outline_rgb=(10, 10, 14))
    cv.restore()


def wrap(s):
    if len(s) < 24:
        return s
    w = s.split(" "); h = len(w) // 2 + (1 if len(w) > 4 else 0)
    return " ".join(w[:h]) + "\n" + " ".join(w[h:])


def frame(surf, t):
    cv = surf.getCanvas()
    cv.clear(skia.Color(0, 0, 0))
    cv.save()
    sh = shake_amt(t, [SLASH_T, SPLIT_T], 30, 7) + (10 if 1.0 <= t < 1.2 else 0)
    dx, dy = shake_xy(t, sh)
    z = 1 + punch(t, 1.0, .06) + punch(t, SLASH_T, .12) + punch(t, 9.0, .05)
    if 3.6 <= t < 5.8:   # slow push-in while charging
        z += 0.07 * (t - 3.6) / 2.2
    cam(cv, z, 540, 1000, 0, dx, dy)
    # background: bright, pop
    gradient_bg(cv, (74, 58, 150), (170, 110, 190), 0, GROUND, -10, 1100)
    rect(cv, -20, GROUND, W + 40, H - GROUND + 20, (58, 44, 96))
    rect(cv, -20, GROUND, W + 40, 10, (255, 255, 255), 60)
    phone(cv, t)
    # --- hero
    p = pose("stand")
    expr, look = "grin", 0.0
    lift = 0
    if t < 1.0:
        p = pose("stand", "peace", clamp(t / 0.5)); expr = "grin"
    elif t < 3.6:
        k = clamp((t - 1.0) / 0.25)
        p = pose("stand", "shock", k); expr = "shock" if t < 2.6 else "scared"
        lift = 22 * math.exp(-(t - 1.0) * 6) * math.sin((t - 1.0) * 14) if t - 1 < 0.6 else 0
    elif t < SLASH_T:
        p = pose("shock", "windup", ease(clamp((t - 3.6) / 0.5))); expr = "determined"
        if t > 5.3:
            p = pose("windup", "windup", 0); expr = "angry"
    elif t < 6.4:
        p = pose("windup", "throw", clamp((t - SLASH_T) / 0.12)); expr = "angry"
    elif t < 9.0:
        p = pose("throw", "relax", clamp((t - 6.5) / 0.6)); expr = "grin" if t < SPLIT_T else "huh"
    else:
        p = pose("relax", "slump", clamp((t - 9.0) / 1.2)); expr = "empty"
    if SLASH_T + 0.1 <= t < SPLIT_T:
        expr = "grin"
    J = hero.draw(cv, FX_, FY_, p, 1, 0, lift, 255, expr, t, look, None, "hair")
    headband(cv, J, t)
    # sword
    if 3.6 <= t < 11.6:
        if t < 5.4:
            ang = lerp(-170, -150, ease(clamp((t - 3.6) / 0.4))) + math.sin(t * 10) * 2
        elif t < SLASH_T:
            ang = -150 - 12 * ease((t - 5.4) / 0.6)
        elif t < SLASH_T + 0.14:
            ang = lerp(-162, 60, ease_out((t - SLASH_T) / 0.14))
        else:
            ang = 60 + 6 * math.sin(t * 2) * 0 - 20 * ease(clamp((t - SLASH_T - 0.14) / 1.5))
        a = 255 if t < 11.0 else 255 * (11.6 - t) / 0.6
        sc = 0.3 + 0.7 * ease_out(clamp((t - 3.6) / 0.25))
        sword(cv, J["hr"], ang, a, sc)
        if t < 3.9:
            burst(cv, J["hr"][0], J["hr"][1], t - 3.6, (255, 255, 255), 12, 160)
    # grimoire hook
    if t < 3.4:
        ga = 255 * (1 - clamp((t - 3.0) / 0.4))
        gy = 640 + math.sin(t * 4) * 18 - (0 if t > 0.25 else (0.25 - t) * -800)
        grimoire(cv, 560, gy - 60 if False else 560 + 0, t, ga) if False else grimoire(cv, 370, 620 + math.sin(t * 4) * 16, t, ga)
    # slash trail
    if SLASH_T <= t < SLASH_T + 0.35:
        k = (t - SLASH_T) / 0.35
        cv.drawLine(PX - 120, PY - 120, PX + PW + 140, PY + PH * 0.75, paint((255, 255, 255), 255 * (1 - k), stroke=34 * (1 - k) + 4))
        shockwave(cv, PX + PW / 2, PY + PH * 0.4, t - SLASH_T, (255, 255, 255), 600, 0.4)
        speedlines(cv, PX + PW / 2, PY + PH * 0.4, t, 0.8 * (1 - k), n=50, inner=260)
    # emotes
    emote(cv, "!?", FX_ - 20 + 0, FY_ - 540, t - 1.0, 1.6, 1.4)
    emote(cv, "sweat", FX_ + 120, FY_ - 560, t - 2.0, 1.8, 1.4)
    emote(cv, "sweat", FX_ + 120, FY_ - 560, t - 9.6, 1.8, 3.0)
    emote(cv, "gloom", FX_, FY_ - 560, t - 10.0, 2.4, 3.5)
    cv.restore()
    if SLASH_T <= t < SLASH_T + 0.07:
        cv.drawRect(skia.Rect.MakeWH(W, H), paint((10, 10, 12)))
        cv.drawLine(0, 0, W, H, paint((255, 255, 255), 255, stroke=40))
    # --- screen-space overlays
    if t < 3.2:
        sticker(cv, "POV: YOU HAVE", 540, 230, t, 86, (255, 255, 255), -3, 3.2, sub=None)
        sticker(cv, "ANTI-MAGIC", 540, 340, t - 0.12, 140, (255, 214, 40), 2, 3.1)
    if SPLIT_T + 0.2 <= t < 11.8:
        sticker(cv, "JUST A SWORD.", 540, 330, t - SPLIT_T - 0.2 - 1.4, 130, (255, 90, 80), -4, 3.0) if t > SPLIT_T + 1.6 else None
    if t >= 11.8:
        sticker(cv, "ANTI-MAGIC", 540, 300, t - 11.8, 120, (255, 214, 40), 0, 99)
        sticker(cv, "CAN'T FIX YOUR WI-FI", 540, 430, t - 12.0, 78, (255, 255, 255), 0, 99)
    for i, (t0, s) in enumerate(LINES):
        subtitle(cv, wrap(s), 1500, t - t0, {0: 2.5, 1: 2.4, 2: 4.2}[i])
    if 12.8 <= t:
        cv.drawRect(skia.Rect.MakeWH(W, H), paint((0, 0, 0), 255 * clamp((t - 13.6) / 0.4)))


def audio(out):
    import audio2, voice
    n = int(T * SR)
    mus = audio2.pop_music(T, 124)[:n] * 0.0
    mus = np.zeros(n)
    m = audio2.pop_music(T, 124)[:n]
    mus[:len(m)] = m * 0.32
    mus[int(7.6 * SR):] *= 0.35                       # drop under the punchline
    mus[int(13.0 * SR):] *= np.linspace(1, 0, len(mus[int(13.0 * SR):]))
    vo = np.zeros(n + SR)
    for (t0, _), line in zip(LINES, SPOKEN):
        a = voice.line("SORA", line)
        add(vo, a * 1.0, int(t0 * SR))
    vo = vo[:n]
    # duck music under voice
    envv = np.convolve(np.abs(vo), np.ones(2400) / 2400, "same")
    mus *= 1 - 0.6 * np.clip(envv * 8, 0, 1)
    fxb = np.zeros(n + 2 * SR)
    for tt in (0.15, 0.45, 0.75):
        add(fxb, sfx.hat(0.08) * 0.8, int(tt * SR))
    add(fxb, sfx.ding(1320, 0.5) * 0.5, int(0.05 * SR))
    add(fxb, audio2.popfx() * 0.8, int(1.0 * SR))
    add(fxb, sfx.riser(1.8) * 0.4, int(4.2 * SR))
    add(fxb, audio2.popfx() * 0.7, int(3.6 * SR))
    add(fxb, sfx.slash(0.5) * 0.9, int((SLASH_T - 0.05) * SR))
    add(fxb, sfx.kick808(0.6, 130, 40, 2) * 0.8, int(SLASH_T * SR))
    add(fxb, sfx.ding(1568, 0.7) * 0.5, int(6.3 * SR))
    add(fxb, sfx.glass(1.2) * 0.9, int(SPLIT_T * SR))
    add(fxb, sfx.power_down(1.0, 900, 60) * 0.5, int((SPLIT_T + 0.1) * SR))
    for k, (f, d) in enumerate(((392, 0.45), (370, 0.45), (349, 0.45), (311, 1.0))):   # sad trombone
        tt = np.arange(int(d * SR)) / SR
        fr = f * (1 + 0.04 * np.sin(tt * 40)) * (0.93 if k == 3 else 1)
        x = np.sin(2 * np.pi * np.cumsum(fr) / SR) + 0.5 * np.sin(4 * np.pi * np.cumsum(fr) / SR)
        add(fxb, x * np.minimum(1, np.minimum(tt * 30, (d - tt) * 12 + 0.01)) * 0.22, int((10.7 + k * 0.5) * SR) if False else int((11.0 + k * 0.45) * SR))
    mix = mus + vo * 1.0 + fxb[:n] * 0.9
    mix = np.tanh(mix * 1.1) * 0.95
    pcm = (mix * 32767).astype("<i2")
    import wave
    with wave.open(out, "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(pcm.tobytes())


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
    final = os.path.join(HERE, "antimagic_pov_short.mp4")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", vid, "-i", wav, "-c:v", "copy", "-c:a", "aac", "-b:a", "192k",
                    "-shortest", "-movflags", "+faststart", final], check=True)
    print("final", final)
