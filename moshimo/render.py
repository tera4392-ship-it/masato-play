"""もしもショートの書き出し（pov3d の書き出し処理をもとにした別プロジェクト）。動画は環境変数 VID で選ぶ。
使い方:
  VID=gojo python render.py snap 3.2 10 25   # 指定秒の静止画を out/snap_*.png に保存
  VID=gojo python narrate.py 5 1.15           # 先にナレーションを作ると、映像がその長さに合わせて組み直される
  VID=gojo python render.py         # out/gojo/gojo.mp4 (1080x1920, 30fps) と字幕 out/gojo/gojo.srt
"""
import base64, functools, http.server, json, os, subprocess, sys, threading, wave
import numpy as np
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__))
VID = os.environ.get("VID", "quirk")         # 作る動画（VID.html）
OUT = os.path.join(HERE, "out", VID)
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
    pg.goto(f"http://127.0.0.1:{port}/{VID}.html")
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
    "ting": lambda: 0.35 * M(tone(2093, 1.0, 0.45), 0.6 * tone(3136, 0.8, 0.3), 0.4 * sweep(400, 80, 0.4, 0.2)),
    "hum": lambda: 0.25 * M(*[tone(f, 2.5, 2.0, 0.3) for f in (55, 110.5, 165)]),
    "rain": lambda: 0.22 * noise(1.8, 3.0, 0.25, 50) * np.minimum(1, np.linspace(0, 6, int(1.8 * SR))) * np.minimum(1, np.linspace(6, 0, int(1.8 * SR))),
    "splash": lambda: 0.25 * M(*[np.pad(noise(0.06, 0.02, 0.5, 51 + i), (int(i * 0.09 * SR), 0)) for i in range(10)]),
    "crowd": lambda: 0.25 * noise(2.5, 5.0, 0.03, 52) * np.minimum(1, np.linspace(0, 8, int(2.5 * SR))) * np.minimum(1, np.linspace(5, 0, int(2.5 * SR))),
    "push": lambda: M(0.4 * sweep(200, 90, 0.4, 0.2), 0.2 * noise(0.3, 0.1, 0.1, 53)),
    "wrap": lambda: 0.3 * noise(0.25, 0.08, 0.6, 54),
    "growl": lambda: 0.4 * tone(70, 1.2, 0.8) * (0.6 + 0.4 * np.sin(np.linspace(0, 40, int(1.2 * SR)))),
    "shing": lambda: 0.35 * M(sweep(3000, 6000, 0.18, 0.08), 0.5 * noise(0.12, 0.03, 0.7, 55)),
    "chop": lambda: 0.3 * M(*[np.pad(M(noise(0.04, 0.012, 0.6, 56 + i), 0.5 * tone(2400 + 200 * i, 0.04, 0.02)), (int(i * 0.045 * SR), 0)) for i in range(8)]),
    "thud": lambda: 0.5 * M(sweep(120, 50, 0.25, 0.08), 0.3 * noise(0.1, 0.03, 0.3, 57)),
    "bigslash": lambda: M(0.8 * sweep(90, 30, 1.4, 0.6), 0.4 * sweep(5000, 1500, 0.5, 0.25), 0.3 * noise(0.8, 0.3, 0.2, 58)),
    "crumble": lambda: 0.35 * noise(1.5, 0.7, 0.06, 59),
    "tick": lambda: 0.3 * M(*[np.pad(tone(3500, 0.02, 0.01), (int(i * 0.5 * SR), 0)) for i in range(4)]),
    "sign": lambda: M(0.4 * noise(0.05, 0.015, 0.7, 60), 0.3 * tone(1500, 0.1, 0.05)),
    "revcym": lambda: 0.3 * noise(0.8, 5.0, 0.0, 61)[::-1] * np.linspace(0, 1, int(0.8 * SR)) ** 2,
    "drop": lambda: M(0.9 * sweep(80, 28, 2.2, 1.0), 0.25 * M(*[tone(f, 2.5, 1.5, 0.2) for f in (220, 277, 330, 440)])),
    "heart": lambda: 0.6 * M(sweep(70, 40, 0.15, 0.06), np.pad(0.7 * sweep(70, 40, 0.15, 0.06), (int(0.22 * SR), 0))),
    "data": lambda: 0.08 * M(*[np.pad(tone(1000 + (i * 397) % 2400, 0.05, 0.03, kind="sq"), (int(i * 0.06 * SR), 0)) for i in range(25)]),
    "scribble": lambda: 0.25 * noise(1.2, 2.0, 0.5, 62) * (0.5 + 0.5 * np.sign(np.sin(np.linspace(0, 60, int(1.2 * SR))))),
    "shatter": lambda: M(0.5 * noise(0.9, 0.35, 0.6, 63), 0.3 * M(*[np.pad(tone(2500 + 700 * i, 0.3, 0.12), (int(i * 0.04 * SR), 0)) for i in range(6)])),
    "paper": lambda: 0.35 * noise(0.2, 0.06, 0.4, 64),
    "scratch": lambda: 0.4 * M(sweep(1200, 200, 0.35, 0.2, ), 0.4 * noise(0.35, 0.15, 0.3, 65)),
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
    "caw": lambda: 0.3 * M(*[np.pad(sweep(900, 600, 0.22, 0.12) * (0.6 + 0.4 * np.sign(np.sin(np.linspace(0, 90, int(0.22 * SR))))), (int(i * 0.27 * SR), 0)) for i in range(3)]),
    "wind": lambda: 0.3 * noise(2.6, 4.0, 0.03, 70) * (0.6 + 0.4 * np.sin(np.linspace(0, 9, int(2.6 * SR)))) * np.minimum(1, np.linspace(0, 4, int(2.6 * SR))),
    "flips": lambda: 0.22 * M(*[np.pad(noise(0.05, 0.02, 0.5, 71 + i), (int(SR * 2.9 * (1 - (1 - i / 60) ** 0.55)), 0)) for i in range(60)]),
    "pendrop": lambda: 0.4 * M(tone(1800, 0.08, 0.04), np.pad(0.6 * tone(2200, 0.06, 0.03), (int(0.11 * SR), 0)), np.pad(0.3 * tone(2000, 0.05, 0.02), (int(0.19 * SR), 0))),
    "pok": lambda: 0.6 * M(sweep(700, 300, 0.07, 0.03), 0.3 * noise(0.03, 0.01, 0.5, 72)),
    "zap": lambda: M(0.5 * noise(0.25, 0.08, 0.8, 73) * (0.5 + 0.5 * np.sign(np.sin(np.linspace(0, 300, int(0.25 * SR))))), 0.5 * sweep(2400, 300, 0.25, 0.1), 0.4 * sweep(150, 50, 0.3, 0.12)),
    "sigh": lambda: 0.3 * noise(0.9, 0.5, 0.15, 74) * np.sin(np.linspace(0, np.pi, int(0.9 * SR))) ** 2,
    "kiin": lambda: 0.25 * M(tone(3520, 1.4, 1.0, 0.25), 0.6 * tone(4186, 1.4, 1.0, 0.3), 0.3 * sweep(800, 3000, 1.0, 0.8)),
    "spark": lambda: 0.3 * M(*[np.pad(noise(0.03, 0.01, 0.9, 75 + i) * (0.5 + 0.5 * np.sign(np.sin(np.linspace(0, 60, int(0.03 * SR))))), (int(hash_ * SR), 0)) for i, hash_ in enumerate([0, .05, .09, .16, .2, .27, .33, .38, .46, .5, .57, .63, .7, .74, .81])]),
    "pant": lambda: 0.35 * M(*[np.pad(noise(0.28, 0.12, 0.2, 80 + i) * np.sin(np.linspace(0, np.pi, int(0.28 * SR))), (int(i * 0.42 * SR), 0)) for i in range(6)]),
    "step": lambda: 0.6 * M(sweep(90, 40, 0.18, 0.07), 0.2 * noise(0.06, 0.02, 0.2, 81)),
    "doorsmash": lambda: M(0.6 * noise(0.7, 0.25, 0.3, 82), 0.7 * sweep(160, 40, 0.5, 0.18), 0.3 * M(*[np.pad(noise(0.05, 0.02, 0.6, 83 + i), (int(i * 0.07 * SR), 0)) for i in range(8)])),
    "fire": lambda: 0.22 * noise(2.6, 4.0, 0.08, 84) * (0.7 + 0.3 * np.random.default_rng(1).random(int(2.6 * SR))) * np.minimum(1, np.linspace(0, 6, int(2.6 * SR))),
    "tick1": lambda: 0.4 * M(tone(3200, 0.05, 0.02), 0.5 * tone(1600, 0.05, 0.03)),
    "wah": lambda: 0.3 * M(*[np.pad(sweep(520, 760, 0.5, 0.35) * (0.6 + 0.4 * np.sign(np.sin(np.linspace(0, 140, int(0.5 * SR))))), (int(i * 0.62 * SR), 0)) for i in range(3)]),
    "whistle": lambda: 0.3 * tone(2900, 0.7, 0.6) * (0.7 + 0.3 * np.sign(np.sin(np.linspace(0, 160, int(0.7 * SR))))),
    "fanfare": lambda: 0.18 * M(*[np.pad(tone(f, 0.7, 0.35, kind="sq"), (int(i * 0.12 * SR), 0))
                                     for i, f in enumerate([523, 659, 784, 1046])]),
}


def addat(out, i, x):
    e = min(len(out), i + len(x))
    if e > i: out[i:e] += x[: e - i]


def bgm_chill(dur):
    """ゆったりしたローファイ（コード＋柔らかいキック）"""
    n = int(dur * SR); out = np.zeros(n); bt = 60 / 85
    chords = [[220, 277, 330, 415], [196, 247, 294, 370], [175, 220, 262, 330], [196, 247, 294, 349]]
    kick = sweep(110, 45, 0.3, 0.1); hat = 0.15 * noise(0.04, 0.012, 0.0, 31)
    for i, s0 in enumerate(np.arange(0, dur, bt)):
        j = int(s0 * SR)
        if i % 4 == 0:
            ch = M(*[tone(f, bt * 4, 1.2, 0.05) for f in chords[(i // 4) % 4]]); addat(out, j, 0.12 * ch)
        if i % 2 == 0: addat(out, j, 0.4 * kick)
        h = int((s0 + bt / 2) * SR); addat(out, h, hat)
    return 0.6 * out


def bgm_phonk(dur):
    """強いビート（808風の低音＋カウベル風）"""
    n = int(dur * SR); out = np.zeros(n); bt = 0.5
    kick = sweep(160, 40, 0.45, 0.2); snare = noise(0.2, 0.06, 0.5, 32); bell = M(tone(800, 0.15, 0.08, kind="sq"), tone(540, 0.15, 0.08, kind="sq"))
    notes = [880, 880, 784, 659, 880, 988, 784, 659]
    for i, s0 in enumerate(np.arange(0, dur, bt)):
        j = int(s0 * SR)
        for x, g, on in ((kick, 0.6, i % 2 == 0), (snare, 0.35, i % 2 == 1)):
            if on: addat(out, j, g * x)
        for k in (0, 0.25):
            h = int((s0 + k) * SR); b2 = tone(notes[(i * 2 + int(k * 4)) % 8], 0.12, 0.06, kind="sq"); addat(out, h, 0.07 * b2)
    return 0.55 * out


def bgm_epic(dur):
    """壮大なパッド（領域展開用）"""
    n = int(dur * SR); t = np.arange(n) / SR
    pad = sum(np.sin(2 * np.pi * f * t + np.sin(t * 0.7 + f)) for f in (55, 82.4, 110, 164.8, 220, 329.6)) / 6
    shimmer = np.sin(2 * np.pi * 880 * t) * (0.5 + 0.5 * np.sin(t * 3)) * 0.15
    return 0.22 * (pad + shimmer)


def bgm_pop(dur):
    """明るいポップ（C-G-Am-F・120BPM）"""
    n = int(dur * SR); out = np.zeros(n); bt = 0.5
    prog_ = [[261.6, 329.6, 392.0], [196.0, 246.9, 293.7], [220.0, 261.6, 329.6], [174.6, 220.0, 261.6]]
    kick = sweep(150, 45, 0.25, 0.08); clap_ = 0.5 * noise(0.15, 0.04, 0.5, 33); hat = 0.12 * noise(0.04, 0.01, 0.0, 34)
    for i, s0 in enumerate(np.arange(0, dur, bt)):
        j = int(s0 * SR); ch = prog_[(i // 8) % 4]
        addat(out, j, 0.45 * kick)
        if i % 2 == 1: addat(out, j, 0.35 * clap_)
        addat(out, int((s0 + bt / 2) * SR), hat)
        addat(out, j, 0.3 * tone(ch[0] / 2, bt * 0.9, 0.2))
        for k in range(2):
            f = ch[(i * 2 + k) % 3] * 2; addat(out, int((s0 + k * bt / 2) * SR), 0.07 * tone(f, 0.22, 0.09, kind="sq"))
    return 0.55 * out


def bgm(dur):
    n = int(dur * SR); out = np.zeros(n); bt = 0.5
    kick = sweep(150, 45, 0.25, 0.08); hat = 0.25 * noise(0.05, 0.015, 0.0, 30)
    bassN = [55, 55, 65.4, 73.4]
    for i, s0 in enumerate(np.arange(0, dur, bt)):
        j = int(s0 * SR)
        addat(out, j, 0.5 * kick)
        h = int((s0 + bt / 2) * SR); addat(out, h, hat)
        bs = tone(bassN[(i // 2) % 4], bt * 0.9, 0.18); addat(out, j, 0.35 * bs)
    t = np.arange(n) / SR
    fade = np.ones(n)   # ループ前提：フェードイン・アウトなし
    return 0.5 * out * fade


def build_audio(tl, path):
    dur = tl["DURATION"]; n = int(dur * SR) + SR
    mix = np.zeros(n)
    music = np.zeros(n)
    for seg in tl.get("bgm", [{"type": "beat", "t0": 0, "t1": dur}]):   # 区間ごとにBGMを切り替え
        fn = {"beat": bgm, "chill": bgm_chill, "phonk": bgm_phonk, "epic": bgm_epic, "pop": bgm_pop}[seg["type"]]
        a, b = int(seg["t0"] * SR), int(min(seg["t1"], dur) * SR); x = fn(b / SR - a / SR)[: b - a]
        k = int(0.04 * SR); x[:k] *= np.linspace(0, 1, k); x[-k:] *= np.linspace(1, 0, k)
        music[a:a + len(x)] += x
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
        srt(tl["CAPS"], os.path.join(OUT, f"{VID}.srt"))
        mp4 = os.path.join(OUT, f"{VID}.mp4")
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
