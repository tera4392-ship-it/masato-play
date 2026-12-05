# -*- coding: utf-8 -*-
"""
死滅回游 解説ショート ナレーション生成 (VOICEVOX / 青山龍星 ノーマル)

使い方 (PCで):
  1. VOICEVOX を起動しておく
  2. このファイルがあるフォルダで:  python make_narration.py
  3. narration/ フォルダに次のファイルができる
       scene01.wav ... scene09.wav  … 場面ごと(長さ = 場面の秒数ぴったり)
       narration_full.wav          … 59秒ぶんの全部入り(動画にそのまま重ねられる)
       timing.txt                  … 各セリフが何秒〜何秒で鳴るかの一覧

Python 3 標準ライブラリだけで動く (pip install 不要)。
"""
import json
import os
import struct
import sys
import urllib.parse
import urllib.request
import wave

HOST = "http://127.0.0.1:50021"
SPEAKER_NAME = "青山龍星"
STYLE_NAME = "ノーマル"
FALLBACK_SPEAKER_ID = 13      # 青山龍星 ノーマル
RATE = 48000                  # 動画編集向けに 48kHz
TOTAL_SEC = 59.0
MAX_SPEED = 1.6               # これ以上は速くしない(聞き取れなくなるので)
LEAD = 0.10                   # 場面の頭から声が出るまでの間
TAIL = 0.25                   # 次の場面(締め切り)までに残す余白

# 読み間違えやすい言葉は、読み上げる時だけカタカナにする(テロップには関係なし)
READINGS = {
    "死滅回游": "しめつかいゆう",
    "日本中": "にほんじゅう",
    "羂索": "ケンジャク",
    "術師": "ジュツシ",
}

# (場面番号, 場面開始秒, 場面終了秒, [ (声を出し始める秒, 言い終わる締め切り秒, セリフ), ... ])
SCENES = [
    (1, 0, 3, [(0.0, 3.0, "術師同士を殺し合わせる、最強のデスゲームの作り方。")]),
    (2, 3, 8, [(3.0, 8.0, "まず1000人の術式を目覚めさせて、日本中に結界を10個張る。")]),
    # 場面3: テロップ「剥奪＝死」が 12.6秒 に出るので、「剥奪はつまり、死。」をそこに合わせる
    (3, 8, 15, [
        (8.0, 12.6, "でもこれだと、みんな怖がって家から出てこない。そこで、19日以内に結界で参加を宣誓しないと、術式を剥奪。"),
        (12.6, 15.0, "剥奪はつまり、死。"),
    ]),
    (4, 15, 22, [(15.0, 22.0, "参加だけして隠れるやつもいる。だから、19日間点が動かなかったら、また剥奪。")]),
    (5, 22, 29, [(22.0, 29.0, "戦う理由も必要。相手を殺せば点が入る。術師は5点、一般人は1点。")]),
    (6, 29, 35, [(29.0, 35.0, "外から助けに来る人がいたら? 結界に入った瞬間、その人もプレイヤー。")]),
    (7, 35, 43, [(35.0, 43.0, "ルールに不満が出たら? 100点払えば、新しいルールを一つ追加できる。ただし、ゲームを終わらせるルールは却下。")]),
    (8, 43, 52, [(43.0, 52.0, "最後に、黒幕を倒されたら止まる問題。運営は羂索本人じゃなくプログラムにして、窓口は式神のコガネ。黒幕を倒しても、ゲームは止まらない。")]),
    # 場面9: 58.2秒から暗転なので、それまでに言い終える
    (9, 52, 59, [(52.0, 58.2, "逃げても、隠れても、助けに来ても終われない。これが、死滅回游。")]),
]


def http(method, path, params=None, body=None):
    url = HOST + path
    if params:
        url += "?" + urllib.parse.urlencode(params)
    data = None
    headers = {}
    if body is not None:
        data = json.dumps(body).encode("utf-8")
        headers["Content-Type"] = "application/json"
    req = urllib.request.Request(url, data=data, headers=headers, method=method)
    with urllib.request.urlopen(req, timeout=120) as r:
        return r.read()


def find_speaker_id():
    try:
        speakers = json.loads(http("GET", "/speakers"))
    except Exception:
        return FALLBACK_SPEAKER_ID
    for sp in speakers:
        if sp.get("name") == SPEAKER_NAME:
            for st in sp.get("styles", []):
                if st.get("name") == STYLE_NAME:
                    return st["id"]
    return FALLBACK_SPEAKER_ID


def to_reading(text):
    for k, v in READINGS.items():
        text = text.replace(k, v)
    return text


def synth(text, speaker, speed):
    q = json.loads(http("POST", "/audio_query", {"text": to_reading(text), "speaker": speaker}))
    q["speedScale"] = speed
    q["prePhonemeLength"] = 0.05
    q["postPhonemeLength"] = 0.05
    q["outputSamplingRate"] = RATE
    q["outputStereo"] = False
    wav_bytes = http("POST", "/synthesis", {"speaker": speaker}, q)
    path = os.path.join(OUT, "_tmp.wav")
    with open(path, "wb") as f:
        f.write(wav_bytes)
    with wave.open(path, "rb") as w:
        assert w.getframerate() == RATE and w.getsampwidth() == 2 and w.getnchannels() == 1
        frames = w.readframes(w.getnframes())
    os.remove(path)
    return list(struct.unpack("<%dh" % (len(frames) // 2), frames))


def fit(text, speaker, limit_sec):
    """締め切りに収まるように、必要なら少しだけ速くする"""
    samples = synth(text, speaker, 1.0)
    length = len(samples) / RATE
    speed = 1.0
    for _ in range(4):
        if length <= limit_sec:
            break
        speed = min(MAX_SPEED, speed * (length / limit_sec) * 1.02)
        samples = synth(text, speaker, speed)
        length = len(samples) / RATE
        if speed >= MAX_SPEED:
            break
    return samples, speed, length


def write_wav(path, samples):
    with wave.open(path, "wb") as w:
        w.setnchannels(1)
        w.setsampwidth(2)
        w.setframerate(RATE)
        w.writeframes(struct.pack("<%dh" % len(samples), *samples))


def place(track, samples, start_sec):
    i0 = int(round(start_sec * RATE))
    for i, s in enumerate(samples):
        j = i0 + i
        if j >= len(track):
            break
        track[j] = max(-32768, min(32767, track[j] + s))


def main():
    try:
        ver = http("GET", "/version").decode()
    except Exception as e:
        sys.exit("VOICEVOX につながりません。起動しているか確認してください (%s)" % e)
    speaker = find_speaker_id()
    print("VOICEVOX %s / 話者ID %d (%s %s)" % (ver, speaker, SPEAKER_NAME, STYLE_NAME))

    full = [0] * int(TOTAL_SEC * RATE)
    report = []
    for num, s0, s1, lines in SCENES:
        scene = [0] * int(round((s1 - s0) * RATE))
        prev_end = 0.0
        for start, deadline, text in lines:
            # 前のセリフが長引いたら、重ならないようにその後ろから始める
            begin = max(start + LEAD, prev_end + 0.08)
            samples, speed, length = fit(text, speaker, deadline - begin - TAIL)
            end = begin + length
            prev_end = end
            warn = "  ※締め切り超え!" if end > deadline else ""
            report.append("場面%d  %5.2f〜%5.2f秒 (速さ x%.2f)%s  %s" % (num, begin, end, speed, warn, text))
            print(report[-1])
            place(scene, samples, begin - s0)
            place(full, samples, begin)
        write_wav(os.path.join(OUT, "scene%02d.wav" % num), scene)

    write_wav(os.path.join(OUT, "narration_full.wav"), full)
    with open(os.path.join(OUT, "timing.txt"), "w", encoding="utf-8") as f:
        f.write("\n".join(report) + "\n")
    print("できました → %s" % OUT)


OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "narration")
os.makedirs(OUT, exist_ok=True)

if __name__ == "__main__":
    main()
