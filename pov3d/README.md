# POV トゥーン3Dショート

| 動画 | ファイル | 長さ | BGM |
|---|---|---|---|
| POV: You Have Gojo's Infinity in Real Life | out/gojo/gojo.mp4 | 約11.8秒 | chill |
| POV: You Have Sukuna's Powers in the Kitchen | out/sukuna/sukuna.mp4 | 約11.6秒 | phonk |
| POV: You Used Domain Expansion on a Test | out/domain/domain.mp4 | 約12.2秒 | epic |
| POV: Itachi Puts His Teacher in a Genjutsu | out/itachi/itachi.mp4 | 約11.4秒 | chill→epic |
| POV: You Have Minato's Flying Raijin in Real Life | out/minato/minato.mp4 | 約11.4秒 | beat→chill |
| POV: Sasuke Uses Amenotejikara to Skip the Line | out/sasuke/sasuke.mp4 | 約11.4秒 | phonk |
| POV: Taking Off Rock Lee's Weights When You're Late | out/lee/lee.mp4 | 約11.7秒 | chill→phonk→chill |

どれも最後のコマが最初のコマにつながるループ構成。英語ナレーション＋英日字幕（`out/*/*.srt` もあり）。

## 作り方

```
# ナレーション（Supertonic TTS、声5・1.15倍速）
VID=sukuna SUPERTONIC_DIR=/path/to/model python narrate.py 5 1.15
# 書き出し（1080x1920 / 30fps）
VID=sukuna python render.py
# 確認用の静止画
VID=sukuna python render.py snap 2.8 8.6 11.0
```

- `common2d.js`：字幕・タイトル・記号・プレビュー（各HTMLの `CFG` を読む）
- `common3d.js`：three.js のトゥーン素材、自分の腕（カメラに固定）、人物
- `<VID>.html`：台本（字幕の時刻・効果音・BGM・2D演出）、`<VID>.js`：3Dシーン

## 冒頭フック
`python hook.py [VID...]` → `out/VID/VID_final.mp4`
クライマックス1秒（パンチイン＋フック文字）→ ⏪巻き戻し0.4秒 → 本編 → サムネ（設定がある動画のみ）。
クリップ位置・文言・サムネ秒数は `hook.py` の `HOOKS`。
