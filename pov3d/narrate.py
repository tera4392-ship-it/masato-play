"""ナレーション（英語）を作る。呪言の行（curse）は低い声＋エコー。

Supertonic 3（多言語TTS、日本語対応）の男性ボイスで、字幕1行ずつ音声を作り
out/voice/NN.wav と out/voice/durs.json（各行の秒数）を書き出す。
そのあと render.py を実行すると、映像のタイミングが音声の長さに合わせて組み直される。

使い方:
  SUPERTONIC_DIR=/path/to/model python narrate.py [声の番号 5-9] [速さ]
  例) python narrate.py 6 1.15

モデルの入手: npm の @3sln/donki-lle-voice-multi / -2 / -3 に分割して入っている
（README の「ナレーション」を参照）。
"""
import json, os, sys
import numpy as np
import sherpa_onnx as so
import soundfile as sf
from playwright.sync_api import sync_playwright
import render

MODEL = os.environ.get("SUPERTONIC_DIR", os.path.join(render.HERE, "..", ".supertonic"))
VOICE_DIR = os.path.join(render.OUT, "voice")

# TTSが読み間違えやすい語はひらがなで渡す（字幕の表示はそのまま）
YOMI_TTS = [
    ("無下限呪術", "むかげんじゅじゅつ"), ("無下限", "むかげん"), ("六眼", "りくがん"), ("里香", "りか"),
    ("天の逆鉾", "あまのさかほこ"), ("五条", "ごじょう"), ("呪術師", "じゅじゅつし"), ("呪力", "じゅりょく"),
    ("術式", "じゅつしき"), ("結界", "けっかい"), ("領域展開", "りょういきてんかい"), ("必中", "ひっちゅう"),
    ("底なし", "そこなし"), ("強制解除", "きょうせいかいじょ"), ("長期戦", "ちょうきせん"), ("原子", "げんし"),
    ("雷", "かみなり"), ("最強", "さいきょう"), ("縛られ", "しばられ"), ("尽きず", "つきず"), ("閉じず", "とじず"),
    ("触れられず", "ふれられず"), ("発動中", "はつどうちゅう"),
]


def tts_text(text):
    text = text.replace("\n", " ").strip()
    return text.replace(": ∞", " infinity").replace(":", ",").replace("—", "...")


def load_tts():
    m = lambda f: os.path.join(MODEL, f)
    cfg = so.OfflineTtsConfig(model=so.OfflineTtsModelConfig(
        supertonic=so.OfflineTtsSupertonicModelConfig(
            duration_predictor=m("duration_predictor.onnx"), text_encoder=m("text_encoder.onnx"),
            vector_estimator=m("vector_estimator.onnx"), vocoder=m("vocoder.onnx"), tts_json=m("tts.json"),
            unicode_indexer=m("unicode_indexer.bin"), voice_style=m("voice.bin")),
        num_threads=4))
    return so.OfflineTts(cfg)


def trim(w, sr, thr=0.012, pad=0.04):
    idx = np.where(np.abs(w) > thr)[0]
    if not len(idx): return w
    a = max(0, idx[0] - int(pad * sr)); b = min(len(w), idx[-1] + int(pad * sr))
    return w[a:b]


def curse_fx(w, sr):
    """呪言の声：低く（ピッチを下げる）、短いエコーを重ねる"""
    f = 0.8   # 0.8倍の速さで読み直す＝低く太い声
    w = np.interp(np.arange(0, len(w) - 1, f), np.arange(len(w)), w).astype(np.float32)
    out = np.zeros(len(w) + int(0.45 * sr), np.float32); out[: len(w)] += w
    for d, g in ((0.09, 0.45), (0.18, 0.28), (0.3, 0.15)):
        i = int(d * sr); out[i: i + len(w)] += g * w
    return out


def main():
    sid = int(sys.argv[1]) if len(sys.argv) > 1 else 5
    speed = float(sys.argv[2]) if len(sys.argv) > 2 else 1.2
    os.makedirs(VOICE_DIR, exist_ok=True)
    srv = render.serve()
    with sync_playwright() as p:
        b, pg = render.open_page(p, srv.server_address[1], durs=False)
        caps = pg.evaluate("window.TIMELINE.CAPS"); b.close()
    srv.shutdown()
    tts = load_tts()
    durs, lines = [], []
    for i, c in enumerate(caps):
        g = so.GenerationConfig(); g.sid = c.get("voice") or sid; g.speed = c.get("speed") or speed; g.num_steps = 16; g.extra = {"lang": "en"}
        a = tts.generate(tts_text(c["en"]), g)
        w = trim(np.array(a.samples, dtype=np.float32), a.sample_rate)
        if c.get("curse"): w = curse_fx(w, a.sample_rate)
        w = w / (np.abs(w).max() + 1e-9) * 0.9
        sf.write(os.path.join(VOICE_DIR, f"{i:02}.wav"), w, a.sample_rate)
        durs.append(round(len(w) / a.sample_rate + 0.05, 3))
        lines.append(tts_text(c["en"]))
        print(f"{i:02} {durs[-1]:.2f}s {lines[-1]}")
    json.dump({"sid": sid, "speed": speed, "durs": durs, "lines": lines},
              open(os.path.join(VOICE_DIR, "durs.json"), "w"), ensure_ascii=False, indent=1)
    print("total", round(sum(durs), 1), "s")


if __name__ == "__main__":
    main()
