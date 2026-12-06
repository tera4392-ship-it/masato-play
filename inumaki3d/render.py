"""「POV: You Have Inumaki's Cursed Speech in Real Life」ショートの書き出し。
使い方:
  python render.py snap 3.2 10 25   # 指定秒の静止画を out/snap_*.png に保存
  python narrate.py 5 1.2           # 先にナレーションを作ると、映像がその長さに合わせて組み直される
  python render.py                  # out/inumaki3d.mp4 (1080x1920, 30fps, 効果音+BGM) と字幕 out/inumaki.srt を書き出す
"""
import base64, functools, http.server, json, os, subprocess, sys, threading, wave
import numpy as np
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "out")
FPS = 30
SR = 44100
os.makedirs(OUT, exist_ok=True)


def serve():
    class Q(http.server.SimpleHTTPRequestHandler):
        def log_message(self, *a): pass
    h = functools.partial(Q, directory=HERE)
    srv = http.server.ThreadingHTTPServer(("127.0.0.1", 0), h)
    threading.Thread(target=srv.serve_forever, daemon=True).start()
    return srv


VOICE_JSON = os.path.join(OUT, "voice", "durs.json")


def open_page(p, port, durs=True):
    b = p.chromium.launch(executable_path="/opt/pw-browsers/chromium",
                          args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"])
    pg = b.new_page(viewport={"width": 1080, "height": 1920})
    pg.add_init_script("window.EXPORT = true")
    if durs and os.path.exists(VOICE_JSON):   # ナレーションの長さに合わせて字幕・演出を配置
        pg.add_init_script(f"window.CAP_DURS = {json.dumps(json.load(open(VOICE_JSON))['durs'])}")
    pg.goto(f"http://127.0.0.1:{port}/index.html")
    pg.on("console", lambda m: m.type in ("error", "warning") and print("[page]", m.text))
    pg.on("pageerror", lambda e: print("[pageerror]", e))
    pg.evaluate("window.fontsReady")
    pg.wait_for_function("window.ready3d === true", timeout=60000)
    return b, pg


def grab(pg, t, fmt="image/jpeg", q=0.95):
    url = pg.evaluate(f"(()=>{{renderAt({t}); return document.getElementById('c').toDataURL('{fmt}', {q});}})()")
    return base64.b64decode(url.split(",", 1)[1])


# ---------------- 音（BGMと効果音をnumpyで合成） ----------------
def env(n, a=0.005, d=0.3):
    t = np.arange(n) / SR
    return np.minimum(1, t / a) * np.exp(-t / d)


def tone(f, dur, d=0.2, a=0.003, kind="sin"):
    n = int(dur * SR); t = np.arange(n) / SR
    w = np.sin(2 * np.pi * f * t) if kind == "sin" else np.sign(np.sin(2 * np.pi * f * t)) * 0.5
    return w * env(n, a, d)


def noise(dur, d=0.1, lp=0.0, seed=0):
    n = int(dur * SR); x = np.random.default_rng(seed).standard_normal(n)
    if lp:
        y = np.zeros(n); acc = 0.0
        for i in range(n):
            acc += lp * (x[i] - acc); y[i] = acc
        x = y / (np.abs(y).max() + 1e-9)
    return x * env(n, 0.002, d)


def sweep(f0, f1, dur, d=0.4):
    n = int(dur * SR); t = np.arange(n) / SR
    f = f0 * (f1 / f0) ** (t / dur)
    return np.sin(2 * np.pi * np.cumsum(f) / SR) * env(n, 0.002, d)


def M(*xs):
    """長さの違う音を足し合わせる"""
    n = max(len(x) for x in xs); out = np.zeros(n)
    for x in xs: out[: len(x)] += x
    return out


def clap():
    a = noise(0.18, 0.035, 0.55, 21); b = np.pad(noise(0.15, 0.03, 0.7, 22), (int(0.008 * SR), 0))
    return 0.9 * M(a, 0.7 * b, 0.25 * sweep(1800, 900, 0.05, 0.02))


def chirp(seed):
    out = []
    for i in range(3):
        f0 = 2800 + 600 * np.random.default_rng(seed + i).random()
        out.append(np.pad(0.2 * sweep(f0, f0 * 1.4, 0.07, 0.04), (int(i * 0.11 * SR), 0)))
    return M(*out)


SFX = {
    "clap": clap,
    "zip": lambda: 0.5 * noise(0.3, 0.3, 0.6, 40) * (0.6 + 0.4 * np.sign(np.sin(np.linspace(0, 70 * np.pi, int(0.3 * SR))))) * np.linspace(1, 0.4, int(0.3 * SR)),
    "zipup": lambda: 0.5 * noise(0.3, 0.3, 0.6, 41) * (0.6 + 0.4 * np.sign(np.sin(np.linspace(0, 90 * np.pi, int(0.3 * SR))))) * np.linspace(0.4, 1, int(0.3 * SR)),
    "curse": lambda: M(0.9 * sweep(110, 38, 1.0, 0.4), 0.35 * noise(0.5, 0.12, 0.08, 42), 0.18 * sweep(900, 300, 0.4, 0.2)),
    "freeze": lambda: 0.3 * M(tone(2637, 0.9, 0.4), 0.6 * tone(3520, 0.9, 0.3), 0.5 * tone(1760, 0.9, 0.5)),
    "cough": lambda: 0.5 * M(noise(0.12, 0.05, 0.25, 43), np.pad(noise(0.1, 0.04, 0.25, 44), (int(0.2 * SR), 0))),
    "spray": lambda: 0.35 * noise(0.25, 0.12, 0.0, 45),
    "chime": lambda: 0.22 * M(*[np.pad(tone(f, 0.9, 0.5), (int(i * 0.28 * SR), 0)) for i, f in enumerate([659, 523, 587, 392])]),
    "whine": lambda: 0.22 * sweep(1800, 5200, 0.12, 1.0),
    "vanish": lambda: M(0.7 * sweep(90, 30, 1.0, 0.5), 0.3 * noise(0.9, 0.4, 0.05, 46)),
    "bird": lambda: chirp(47),
    "swap": lambda: 0.35 * M(sweep(300, 1500, 0.22, 0.12), 0.3 * noise(0.22, 0.1, 0.2, 23)),
    "alarm": lambda: 0.22 * M(*[np.pad(tone(1760, 0.09, 0.05, kind="sq"), (int(i * 0.12 * SR), 0)) for i in range(6)]),
    "honk": lambda: 0.28 * M(tone(392, 0.6, 0.5, kind="sq"), tone(494, 0.6, 0.5, kind="sq")),
    "screech": lambda: 0.25 * M(sweep(2400, 1500, 0.6, 0.4), 0.3 * noise(0.6, 0.3, 0.5, 24)),
    "boing": lambda: 0.4 * sweep(220, 660, 0.35, 0.2),
    "boom": lambda: M(0.9 * sweep(140, 35, 1.2, 0.45), 0.25 * noise(0.6, 0.12, 0.08, 1)),
    "stamp": lambda: M(0.8 * sweep(180, 50, 0.5, 0.15), 0.4 * noise(0.25, 0.05, 0.3, 2)),
    "pop": lambda: 0.35 * sweep(500, 1100, 0.12, 0.05),
    "ding": lambda: 0.25 * (tone(1318, 0.8, 0.3) + 0.5 * tone(1976, 0.8, 0.2)),
    "coin": lambda: 0.25 * np.concatenate([tone(988, 0.08, 0.05), tone(1318, 0.6, 0.25)]),
    "buzz": lambda: 0.3 * tone(110, 0.7, 0.5, kind="sq") + 0.2 * tone(116, 0.7, 0.5, kind="sq"),
    "slash": lambda: 0.4 * noise(0.35, 0.08, 0.6, 3) * np.linspace(0.3, 1, int(0.35 * SR)),
    "whoosh": lambda: 0.18 * noise(0.5, 0.2, 0.05, 4) * np.sin(np.linspace(0, np.pi, int(0.5 * SR))),
    "sparkle": lambda: 0.12 * M(*[np.pad(tone(2000 + 300 * i, 0.3, 0.08), (int(i * 0.07 * SR), 0)) for i in range(8)]),
    "x": lambda: M(0.35 * sweep(300, 90, 0.25, 0.08), 0.2 * noise(0.15, 0.04, 0.4, 5)),
    "fanfare": lambda: 0.18 * M(*[np.pad(tone(f, 0.7, 0.35, kind="sq"), (int(i * 0.12 * SR), 0))
                                     for i, f in enumerate([523, 659, 784, 1046])]),
}


def bgm(dur):
    n = int(dur * SR); out = np.zeros(n); bt = 0.5
    kick = sweep(150, 45, 0.25, 0.08); hat = 0.25 * noise(0.05, 0.015, 0.0, 30)
    bassN = [55, 55, 65.4, 73.4]
    for i, s0 in enumerate(np.arange(0, dur, bt)):
        j = int(s0 * SR)
        for x, g in ((kick, 0.5), ):
            e = min(n, j + len(x)); out[j:e] += g * x[: e - j]
        h = int((s0 + bt / 2) * SR); e = min(n, h + len(hat)); out[h:e] += hat[: e - h]
        bs = tone(bassN[(i // 2) % 4], bt * 0.9, 0.18); e = min(n, j + len(bs)); out[j:e] += 0.35 * bs[: e - j]
    t = np.arange(n) / SR
    fade = np.ones(n)   # ループ前提：フェードイン・アウトなし
    return 0.5 * out * fade


def build_audio(tl, path):
    dur = tl["DURATION"]; n = int(dur * SR) + SR
    mix = np.zeros(n)
    music = np.zeros(n); music[: int(dur * SR)] += bgm(dur)
    # 校舎が消える瞬間〜青空はBGMを止めて無音に（鳥の声だけ）
    for a, b in tl.get("silent", []):
        ia, ib = int(a * SR), int(b * SR); music[ia:ib] = 0
        k = int(0.05 * SR); music[ib:ib + k] *= np.linspace(0, 1, len(music[ib:ib + k]))
    voice = np.zeros(n)
    if os.path.exists(VOICE_JSON):
        import soundfile as sf
        for i, c in enumerate(tl["CAPS"]):
            w, sr = sf.read(os.path.join(OUT, "voice", f"{i:02}.wav"), dtype="float32")
            if sr != SR: w = np.interp(np.arange(int(len(w) * SR / sr)) * sr / SR, np.arange(len(w)), w)
            a = int(c["t0"] * SR); j = min(n, a + len(w)); voice[a:j] += w[: j - a]
        # 声が出ている間はBGMを下げる（ダッキング）
        envl = np.convolve(np.abs(voice), np.ones(SR // 10) / (SR // 10), "same")
        duck = 1 - 0.6 * np.clip(envl / 0.05, 0, 1)
        duck = np.convolve(duck, np.ones(SR // 5) / (SR // 5), "same")
        music *= duck
        sf.write(os.path.join(OUT, "narration.wav"), voice[: int(dur * SR)], SR)
    mix += music + 1.0 * voice
    cache = {}
    for e in tl["sfx"]:
        s = cache.setdefault(e["type"], SFX[e["type"]]())
        g = 0.6 if os.path.exists(VOICE_JSON) else 1.0
        i = int(e["t"] * SR); j = min(n, i + len(s)); mix[i:j] += g * s[: j - i]
    mix = mix[: int(dur * SR)]
    mix = np.tanh(mix * 1.1) * 0.9
    data = (np.stack([mix, mix], 1) * 32767).astype(np.int16)
    with wave.open(path, "wb") as w:
        w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes(data.tobytes())


# CapCutの読み上げで読み間違えやすい語をひらがなに直す
YOMI = [("死滅回游", "しめつかいゆう"), ("羂索", "けんじゃく"), ("式神", "しきがみ"), ("術師", "じゅつし"),
        ("19日間", "じゅうくにちかん、"), ("19日", "じゅうくにち"), ("1000人", "せんにん"), ("10個", "じゅっこ"), ("100点", "ひゃくてん"),
        ("5点", "ごてん"), ("1点", "いってん"), ("1つ", "ひとつ")]


def yomi(text):
    for a, b in YOMI:
        text = text.replace(a, b)
    return text.replace(" ", "、")


def srt(caps, path, conv=None):
    f = lambda s: f"{int(s//3600):02}:{int(s%3600//60):02}:{int(s%60):02},{int(s*1000%1000):03}"
    with open(path, "w", encoding="utf-8") as o:
        for i, c in enumerate(caps, 1):
            txt = c["text"].replace("【", "").replace("】", "")
            if conv: txt = conv(txt.replace("\n", "、"))
            o.write(f"{i}\n{f(c['t0'])} --> {f(c['t1'])}\n{txt}\n\n")


def main():
    srv = serve(); port = srv.server_address[1]
    with sync_playwright() as p:
        b, pg = open_page(p, port)
        tl = pg.evaluate("window.TIMELINE")
        if len(sys.argv) > 1 and sys.argv[1] == "snap":
            for s in sys.argv[2:]:
                open(os.path.join(OUT, f"snap_{float(s):05.1f}.png"), "wb").write(grab(pg, float(s), "image/png"))
            print("duration", tl["DURATION"]); return
        wav = os.path.join(OUT, "audio.wav"); build_audio(tl, wav)
        srt(tl["CAPS"], os.path.join(OUT, "inumaki3d.srt"))
        srt(tl["CAPS"], os.path.join(OUT, "yomiage.srt"), yomi)
        with open(os.path.join(OUT, "yomiage.txt"), "w", encoding="utf-8") as o:
            for c in tl["CAPS"]:
                o.write(f"{c['t0']:5.1f}秒  {yomi(c['text'].replace('【', '').replace('】', '').replace(chr(10), '、'))}\n")
        mp4 = os.path.join(OUT, "inumaki3d.mp4")
        ff = subprocess.Popen(["ffmpeg", "-y", "-loglevel", "error", "-f", "image2pipe", "-framerate", str(FPS), "-c:v", "mjpeg",
                               "-i", "-", "-i", wav, "-c:v", "libx264", "-pix_fmt", "yuv420p", "-crf", "20", "-preset", "medium",
                               "-af", "loudnorm=I=-14:TP=-1.5:LRA=11", "-ar", "44100", "-c:a", "aac", "-b:a", "192k", "-shortest", "-movflags", "+faststart", mp4], stdin=subprocess.PIPE)
        total = int(tl["DURATION"] * FPS)
        for i in range(total):
            ff.stdin.write(grab(pg, i / FPS))
            if i % 300 == 0: print(f"{i}/{total}", flush=True)
        ff.stdin.close(); ff.wait(); b.close()
        print("wrote", mp4, tl["DURATION"])
    srv.shutdown()


if __name__ == "__main__":
    main()
