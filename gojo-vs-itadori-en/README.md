# Gojo vs Itadori(海外向け再編集版)
元動画 `minecraft-short-gojo/out/gojo_vs_yuji_v6_small.mp4`(別ブランチ ccr-5d4ef0a2-jmrxhj)を、海外ショート向けのアドバイスに沿って編集し直したもの。
- 約71秒 → 約31秒(見せ場だけをつなぐ。区間は build.py の SEG)
- 対峙(WHO WINS)・証印を結ぶところ・黒閃の殴り合い・蒼のカウンターは1.4倍速
- 0〜2.75秒: いきなり紫 + 「GOJO vs ITADORI?!」(紫の玉にかぶらないよう画面の下)/ 2.75〜5.75秒: 「WHO WINS?! 👀」
- ループ: ラストの紫は映さず、溜めの直前(元動画61.75秒=冒頭の1フレーム目と同じ絵)で切って冒頭の紫につなぐ。英語の問いかけは説明文へ
- タイトル・説明文・タグ案は meta.txt

書き出し: `python build.py <gojo_vs_yuji_v6_small.mp4>` → out/gojo_vs_itadori_en.mp4
