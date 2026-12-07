"""Render UNTOUCHABLE: frames -> ffmpeg (H.264), soundtrack, EN/JA SRT files.

    python3 render.py OUT_DIR                 # full film
    python3 render.py OUT_DIR --stills 12,95  # PNG stills at those seconds
"""
import os
import subprocess
import sys

import skia

import engine as E
from scenes import SCENES, TOTAL

NAME_RGB = {"SORA": (120, 200, 255), "KEN": (255, 150, 50), "MOM": (240, 210, 150), "MIO": (255, 90, 100),
            "TEACHER": (200, 200, 200), "BULLY": (200, 200, 200), "VOICE": (200, 200, 200)}
NAME_JA = {"SORA": "ソラ", "KEN": "ケン", "MOM": "母", "MIO": "ミオ", "TEACHER": "先生", "BULLY": "不良", "VOICE": "声"}


def timeline():
    t = 0.0
    out = []
    for sc in SCENES:
        out.append((t, sc))
        t += sc["dur"]
    return out


def cues_abs():
    res = []
    for start, sc in timeline():
        for (a, b, who, en, ja) in sc["cues"]:
            res.append((start + a, start + b, who, en, ja))
    return sorted(res, key=lambda c: c[0])


def burn_subs(cv, t, cues):
    for a, b, who, en, ja in cues:
        if who == "SCREEN" or not (a <= t < b):
            continue
        age, dur = t - a, b - a
        alpha = 255 * min(E.clamp(age / 0.15), E.clamp((dur - age) / 0.15))
        lines = E.wrap(en, 46, 1400)
        y = E.H - 70 - (len(lines) - 1) * 58
        if who:   # speaker tag in the character's colour
            tag = who + "  "
            f = E.font(46)
            total = f.measureText(tag) + f.measureText(lines[0])
            x0 = E.W / 2 - total / 2
            E.text(cv, tag, x0, y, 46, NAME_RGB.get(who, (220, 220, 220)), alpha, align="left", outline=9)
            E.text(cv, lines[0], x0 + f.measureText(tag), y, 46, (255, 255, 255), alpha, align="left", outline=9)
            lines = lines[1:]
            y += 58
        for ln in lines:
            E.text(cv, ln, E.W / 2, y, 46, (255, 255, 255), alpha, outline=9)
            y += 58


def frame_at(surface, t, tl, cues):
    cv = surface.getCanvas()
    cv.clear(skia.Color(238, 234, 226))
    for start, sc in tl:
        if start <= t < start + sc["dur"]:
            cv.save()
            sc["fn"](cv, t - start, sc["dur"])
            cv.restore()
            # quick dip-to-black between scenes
            edge = min(t - start, start + sc["dur"] - t)
            if edge < 0.12:
                E.flash(cv, 1 - edge / 0.12, (0, 0, 0))
            break
    burn_subs(cv, t, cues)


def srt_time(s):
    ms = int(round(s * 1000))
    h, ms = divmod(ms, 3600000)
    m, ms = divmod(ms, 60000)
    sec, ms = divmod(ms, 1000)
    return f"{h:02d}:{m:02d}:{sec:02d},{ms:03d}"


def write_srt(path, lang):
    cues = cues_abs()
    with open(path, "w", encoding="utf-8") as f:
        for i, (a, b, who, en, ja) in enumerate(cues, 1):
            if lang == "en":
                body = f"[On screen] {en}" if who == "SCREEN" else (f"{who}: {en}" if who else en)
            else:
                body = ja if who == "SCREEN" or not who else f"{NAME_JA.get(who, who)}：{ja}"
            f.write(f"{i}\n{srt_time(a)} --> {srt_time(b)}\n{body}\n\n")


def render(out_dir, wav=None):
    os.makedirs(out_dir, exist_ok=True)
    tl, cues = timeline(), cues_abs()
    surface = skia.Surface(E.W, E.H)
    n = int(TOTAL * E.FPS)
    video = os.path.join(out_dir, "video_only.mp4")
    ff = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgba",
                           "-s", f"{E.W}x{E.H}", "-r", str(E.FPS), "-i", "-", "-c:v", "libx264", "-preset", "medium",
                           "-crf", "19", "-pix_fmt", "yuv420p", video], stdin=subprocess.PIPE)
    for i in range(n):
        frame_at(surface, i / E.FPS, tl, cues)
        ff.stdin.write(surface.makeImageSnapshot().toarray(colorType=skia.kRGBA_8888_ColorType).tobytes())
        if i % (E.FPS * 30) == 0:
            print(f"{i / E.FPS:6.1f}s / {TOTAL}s", flush=True)
    ff.stdin.close()
    ff.wait()
    return video


if __name__ == "__main__":
    out = sys.argv[1]
    os.makedirs(out, exist_ok=True)
    if "--stills" in sys.argv:
        tl, cues = timeline(), cues_abs()
        surf = skia.Surface(E.W, E.H)
        for s in sys.argv[sys.argv.index("--stills") + 1].split(","):
            frame_at(surf, float(s), tl, cues)
            surf.makeImageSnapshot().save(os.path.join(out, f"still_{float(s):07.2f}.png"), skia.kPNG)
        sys.exit()
    root = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..")
    subs = os.path.join(root, "subtitles")
    os.makedirs(subs, exist_ok=True)
    write_srt(os.path.join(subs, "untouchable.en.srt"), "en")
    write_srt(os.path.join(subs, "untouchable.ja.srt"), "ja")
    import audio
    wav = os.path.join(out, "sound.wav")
    audio.build(SCENES, wav)
    v = render(out)
    final = os.path.join(root, "videos", "untouchable_en.mp4")
    os.makedirs(os.path.dirname(final), exist_ok=True)
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", v, "-i", wav, "-c:v", "copy", "-c:a", "aac",
                    "-b:a", "192k", "-shortest", "-movflags", "+faststart", final], check=True)
    print("final:", final)
