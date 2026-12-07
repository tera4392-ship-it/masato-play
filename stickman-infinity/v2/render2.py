"""Render the 5-min UNTOUCHABLE: voices -> layout -> frames + soundtrack -> MP4, EN/JA SRT.

    python3 render2.py OUT_DIR                 # full film
    python3 render2.py OUT_DIR --stills 3,12   # PNG stills (seconds)
    python3 render2.py OUT_DIR --sheet         # one still per shot
"""
import os
import subprocess
import sys

import skia

HERE = os.path.dirname(os.path.abspath(__file__))
sys.path.insert(0, HERE)
sys.path.insert(0, os.path.join(HERE, "..", "anim"))
import engine as E  # noqa: E402
import film  # noqa: E402
from fx import grade_layer  # noqa: E402
from voice import line as voice_line  # noqa: E402

FPS = 30
NAME_RGB = {"SORA": (120, 200, 255), "KEN": (255, 160, 60), "MOM": (240, 200, 140), "MIO": (255, 110, 120),
            "TEACHER": (210, 210, 210), "BULLY": (250, 210, 70), "VOICE": (210, 210, 210), "ANCHOR": (210, 210, 210)}
NAME_JA = {"SORA": "ソラ", "KEN": "ケン", "MOM": "母", "MIO": "ミオ", "TEACHER": "先生", "BULLY": "不良",
           "VOICE": "声", "ANCHOR": "キャスター"}


def prepare():
    film.layout(voice_line)
    return film.finalize()


def cues():
    out = []
    for sh in film.SHOTS:
        s0 = sh["start"]
        for ln, a, b in zip(sh["lines"], sh["T"], sh["E"]):
            if ln[1]:
                out.append((s0 + a, s0 + b + 0.15, ln[0], ln[1], ln[2]))
        for a, b, en, ja in sh["screen"]:
            out.append((s0 + a, s0 + b, "SCREEN", en, ja))
    return sorted(out, key=lambda c: c[0])


def burn(cv, t, cs):
    for a, b, who, en, ja in cs:
        if who == "SCREEN" or not (a <= t < b):
            continue
        alpha = 255 * min(E.clamp((t - a) / 0.08), E.clamp((b - t) / 0.08))
        size = 56
        lines = E.wrap(en, size, 1500)
        y = E.H - 80 - (len(lines) - 1) * 68
        f = E.font(size)
        if who not in ("N", None):
            tag = who + "  "
            total = f.measureText(tag) + f.measureText(lines[0])
            x0 = E.W / 2 - total / 2
            E.text(cv, tag, x0, y, size, NAME_RGB.get(who, (220, 220, 220)), alpha, align="left", outline=11)
            E.text(cv, lines[0], x0 + f.measureText(tag), y, size, (255, 255, 255), alpha, align="left", outline=11)
            lines, y = lines[1:], y + 68
        for ln in lines:
            E.text(cv, ln, E.W / 2, y, size, (255, 255, 255), alpha, outline=11)
            y += 68


def frame(surface, t, cs):
    cv = surface.getCanvas()
    cv.clear(skia.Color(0, 0, 0))
    for sh in film.SHOTS:
        if sh["start"] <= t < sh["start"] + sh["dur"]:
            cv.save()
            pushed = grade_layer(cv, sh["grade"])
            sh["fn"](cv, t - sh["start"], sh["dur"], list(sh["T"]), list(sh["E"]))
            if pushed:
                cv.restore()
            cv.restore()
            break
    burn(cv, t, cs)


def srt_time(s):
    ms = int(round(s * 1000))
    h, ms = divmod(ms, 3600000)
    m, ms = divmod(ms, 60000)
    sec, ms = divmod(ms, 1000)
    return f"{h:02d}:{m:02d}:{sec:02d},{ms:03d}"


def write_srt(path, lang, cs):
    with open(path, "w", encoding="utf-8") as f:
        for i, (a, b, who, en, ja) in enumerate(cs, 1):
            if lang == "en":
                body = f"[On screen] {en}" if who == "SCREEN" else (en if who == "N" else f"{who}: {en}")
            else:
                body = ja if who in ("SCREEN", "N") else f"{NAME_JA.get(who, who)}：{ja}"
            f.write(f"{i}\n{srt_time(a)} --> {srt_time(b)}\n{body}\n\n")


def render(out_dir, total, cs):
    surface = skia.Surface(E.W, E.H)
    n = int(total * FPS)
    video = os.path.join(out_dir, "video_only.mp4")
    ff = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "rawvideo", "-pix_fmt", "rgba",
                           "-s", f"{E.W}x{E.H}", "-r", str(FPS), "-i", "-", "-c:v", "libx264", "-preset", "medium",
                           "-crf", "19", "-pix_fmt", "yuv420p", video], stdin=subprocess.PIPE)
    for i in range(n):
        frame(surface, i / FPS, cs)
        ff.stdin.write(surface.makeImageSnapshot().toarray(colorType=skia.kRGBA_8888_ColorType).tobytes())
        if i % (FPS * 20) == 0:
            print(f"{i / FPS:6.1f}s / {total:.1f}s", flush=True)
    ff.stdin.close()
    ff.wait()
    return video


if __name__ == "__main__":
    out = sys.argv[1]
    os.makedirs(out, exist_ok=True)
    total = prepare()
    cs = cues()
    print(f"total {total:.1f}s, {len(film.SHOTS)} shots")
    for sh in film.SHOTS:
        print(f"  {sh['start']:6.1f}  {sh['dur']:5.1f}  {sh['name']}")
    surf = skia.Surface(E.W, E.H)
    if "--stills" in sys.argv:
        for s in sys.argv[sys.argv.index("--stills") + 1].split(","):
            frame(surf, float(s), cs)
            surf.makeImageSnapshot().save(os.path.join(out, f"still_{float(s):07.2f}.png"), skia.kPNG)
        sys.exit()
    if "--sheet" in sys.argv:
        for sh in film.SHOTS:
            tm = sh["start"] + (sh["T"][-1] + 0.4 if sh["T"] else sh["dur"] * 0.6)
            tm = min(tm, sh["start"] + sh["dur"] - 0.05)
            frame(surf, tm, cs)
            surf.makeImageSnapshot().save(os.path.join(out, f"sheet_{sh['name']}.png"), skia.kPNG)
        sys.exit()
    root = os.path.join(HERE, "..")
    subs = os.path.join(root, "subtitles")
    os.makedirs(subs, exist_ok=True)
    write_srt(os.path.join(subs, "untouchable_5min.en.srt"), "en", cs)
    write_srt(os.path.join(subs, "untouchable_5min.ja.srt"), "ja", cs)
    import audio2
    wav = os.path.join(out, "sound5.wav")
    audio2.build(film.SHOTS, total, wav)
    print("audio done", flush=True)
    v = render(out, total, cs)
    final = os.path.join(root, "videos", "untouchable_5min_en.mp4")
    subprocess.run(["ffmpeg", "-y", "-loglevel", "error", "-i", v, "-i", wav, "-c:v", "copy", "-c:a", "aac",
                    "-b:a", "192k", "-shortest", "-movflags", "+faststart", final], check=True)
    print("final:", final)
