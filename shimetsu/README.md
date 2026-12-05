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
