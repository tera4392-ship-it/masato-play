# Black Clover 3D Shorts — Blender パイプライン

`production-brief.md` の3本を、Blender（`bpy` 5.3・Cycles CPU）でプロシージャルに組み立てて書き出すスクリプト一式です。
モデル・エフェクト・カメラワーク・テロップ・効果音・BGMはすべてこのフォルダのコードで生成しています。外部の素材は使っていません。

> **キャラクターは代役モデルです。** ヤミ／アスタ役は、プリミティブで作った簡易モデル（トゥーンシェーダー＋アウトライン）です。
> 本番では自作のキャラクターモデルに差し替えてください（`short*_scene.py` の `build_hero` / `build_peek` / `short1_2d.py`）。

## 必要なもの

```bash
pip install bpy scipy numpy pillow    # bpy 5.3 は Python 3.13 用
apt-get install ffmpeg libegl1 fonts-bebas-neue
```

## 書き出し手順

```bash
cd black-clover-3d-shorts/blender
R=/path/to/work          # 中間フレームの保存先（数GBになります）

# 1本目：次元斬が画面を突き破る（12秒）
python3 short1_2d.py $R/s1/2d
python3 short1_scene.py --out $R/s1 --tex $R/s1/2d --pass main
python3 short1_scene.py --out $R/s1 --pass peek
python3 short1_post.py  $R/s1 ../videos/short1_dimension_slash.mp4

# 2本目：Level 1 vs 999（14秒）
python3 short2_scene.py --out $R/s2/main
python3 short2_post.py  $R/s2 ../videos/short2_level_1_vs_999.mp4

# 3本目：現実世界POV（12秒）
python3 short3_phone.py $R/s3/phone
python3 short3_scene.py --out $R/s3/main --phone $R/s3/phone
python3 short3_post.py  $R/s3 ../videos/short3_pov_anti_magic.mp4
```

- `--frames A B` を付けると、そのフレーム範囲だけをレンダリングします（複数台で分担するとき用）。
- レンダリング設定：720×1280、16サンプル＋OIDNデノイズ。仕上げの段階で1080×1920にアップスケールします。CPU 4コアで1フレームあたり約5〜8秒です。
- GPUがある環境では `bc.reset()` の `s.cycles.device` を `"GPU"` に変えると速くなります。

## ファイル構成

| ファイル | 役割 |
|---|---|
| `bc.py` | 共通部品：シーンの初期化、マテリアル（PBR／発光／トゥーン／アウトライン）、三日月形の斬撃メッシュ、稲妻、カメラシェイク |
| `post.py` | 2Dの仕上げ：ブルーム、テロップのポップイン、フラッシュ、色収差、グリッチ、ffmpegでのエンコード |
| `sfx.py` | 効果音とBGMをすべて合成：808キック、斬撃、ガラスの破砕、ライザー、フォンク／トラップ／チップチューン／エピック／ロックのBGM |
| `short1_*.py` | スマホの2Dアニメ → ガラスの割れ（ラジアルフラクチャ）→ 3D斬撃 → 画面が裂けて覗き込む → 逆再生で元に戻るループ |
| `short2_*.py` | Level 1 → 50 → 999。フレームごとに状態を計算するハンドラで、最後のフレームが冒頭と一致するように作っています |
| `short3_*.py` | 部屋のPOV → 魔導書・剣 → 飛行 → 公園 → 電子機器が全滅 → 暗転ループ |

## ループの作り方
- 映像：最後のフレームのカメラ位置とオブジェクトの状態が、冒頭のフレームと同じになるように作っています。
- 音：`sfx.Mix.write()` で、音声の末尾と冒頭を80msクロスフェードさせています。
