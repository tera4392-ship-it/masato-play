# 死滅回游の作り方（縦型ショート）

「〇〇の作り方」型の解説ショート。問題 → 対策を重ねるたびに、下の「総則」ボードが1行ずつ増えていく構成。

- `index.html` … アニメーション本体（ブラウザで開くとプレビュー再生・シーク可）
- `render.py` … 書き出し。`python render.py` で `out/shimetsu.mp4`（1080x1920 / 30fps / 約63秒、BGM・効果音入り）と `out/shimetsu.srt` を作る
  - `python render.py snap 12 30` で指定秒の静止画を `out/` に保存
- `fonts/` … Noto Sans JP Black / Dela Gothic One（SIL OFL）

## ナレーション収録用タイミング

字幕は早口（約7.5字/秒）想定で自動配置。`out/shimetsu.srt` に秒数入りで出力される。
読む速さが違う場合は `index.html` の `CPS`（字/秒）を変えて書き出し直すと、映像と効果音がまとめてずれる。

台本は `index.html` の `SCRIPT`。【】で囲んだ部分は金色の強調になる。

## 概要欄に入れる表記（推奨）

> ファンによる非公式の解説動画です。原作・アニメの映像は使用していません。

## CapCutの「テキスト読み上げ」で声を入れる

- `out/yomiage.srt` … 読み上げ用の字幕（読み間違えやすい語をひらがなにしたもの。秒数は動画と同じ）
- `out/yomiage.txt` … 同じ内容を「秒数＋1行」で並べたもの（スマホ版でコピペする用）

読み上げ用テキストは画面に出さない（動画に字幕が焼き込み済み）。音声を作ったらテキストクリップは削除してOK。

## ナレーション（イケボ・自動生成）

`narrate.py` が Supertonic 3（多言語TTS・日本語対応）の男性ボイスで字幕を1行ずつ読み上げ、`out/voice/` に保存する。
そのあと `render.py` を回すと、字幕・演出・効果音のタイミングが音声の長さに合わせて組み直され、声入りの `out/shimetsu.mp4` ができる（BGMは声の間だけ自動で下がる）。

```
# モデル（約145MB）は npm の3パッケージに分割されている
npm pack @3sln/donki-lle-voice-multi @3sln/donki-lle-voice-multi-2 @3sln/donki-lle-voice-multi-3
# → 各 c/*.js（base64）を voice.js の files 定義どおりに結合して onnx 等に戻し、SUPERTONIC_DIR に置く
pip install sherpa-onnx soundfile
SUPERTONIC_DIR=/path/to/model python narrate.py 5 1.2    # 声の番号(5〜9が男性) と 速さ
python render.py
```

- 声は 5 番（明るめの男性ボイス）、速さ 1.2。前の低い声に戻すなら `narrate.py 6 1.05`
- 字幕の間は `index.html` の `GAP`、場面の切り替えの間は `t += 0.12` で調整（短いほどテンポが速い）
- 読み間違え対策で、結界・術式・剥奪・羂索などは `narrate.py` の `YOMI_TTS` でひらがなにして渡している（画面の字幕は漢字のまま）
- `out/narration.wav` … 声だけのトラック（CapCutで差し替えたいとき用）
- モデルのライセンスは Supertonic（OpenRAIL-M 系）に従う
