"""五条 vs 虎杖(v6)を海外ショート向けに再編集する。
- 約71秒 → 約41秒(見せ場だけをつなぐ)
- 冒頭0〜3秒: いきなり紫 + 「GOJO vs ITADORI?!」、続けて「WHO WINS?!」
- ラスト: 日本語の呼びかけをやめ、英語の問いかけ「Who should Gojo fight next? Comment below」
使い方: python build.py <元動画 gojo_vs_yuji_v6_small.mp4>
"""
import os, subprocess, sys
from playwright.sync_api import sync_playwright

HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.path.join(HERE, "out"); os.makedirs(OUT, exist_ok=True)
SRC = sys.argv[1]
HOLD = 1.0   # 最後のカットの最終フレームを止めて問いかけを読ませる秒数
# 元動画から使う区間(秒)。境目はすべて元動画のカットの切り替わり位置
# 3つ目の値は再生速度(省略時は等速)
SEG = [
    (0.00, 2.75),    # 紫のコールドオープン(フック)
    (5.75, 8.75, 1.4),    # 五条と虎杖の対峙(WHO WINS)… 1.4倍速
    (12.15, 19.07),  # 解と紫の溜め → 激突
    (20.37, 22.45, 1.4),  # 証印を結ぶ … 1.4倍速
    (22.45, 26.75),  # 領域の押し合い → 割れる
    (27.45, 29.60),  # 腕を断つ斬撃
    (29.60, 34.48, 1.4),  # 黒閃の連打(殴り合い)… 1.4倍速
    (40.18, 43.48, 1.4),  # 蒼のカウンター → 白目 … 1.4倍速
    (45.90, 48.18),  # 五条の領域展開
    (53.35, 56.20),  # 蒼で引き寄せ → 赫 → 虎杖の領域が潰れる
    (61.05, 66.30),  # 瞬間移動 → 至近距離の紫 → 決着
]

PAGE = """<html><head><link rel=stylesheet href="fonts/dela.css"><link rel=stylesheet href="fonts/noto900.css"><style>
body{margin:0;width:1080px;height:1920px;background:transparent;font-family:'Dela Gothic One','Noto Color Emoji';color:#fff;text-align:center}
.t{position:absolute;left:0;right:0;-webkit-text-stroke:14px #000;paint-order:stroke fill;text-shadow:0 10px 0 #000,0 0 40px rgba(0,0,0,.6);line-height:1.05}
</style></head><body>%s</body></html>"""
OVL = {
    "hook": '<div class=t style="top:250px;font-size:150px">GOJO<div style="font-size:90px;color:#ffd84a">vs</div><span style="color:#ff4a5a;font-size:118px">ITADORI?!</span></div>',
    "who": '<div class=t style="top:300px;font-size:140px;color:#ffd84a">WHO<br>WINS?! 👀</div>',
    "cta": '<div class=t style="top:250px;font-size:96px">Who should<br>Gojo fight<br><span style="color:#ffd84a">next?</span></div>'
           '<div class=t style="top:1350px;font-size:78px;color:#7fe3ff">Comment below 👇</div>',
}


def sh(cmd):
    r = subprocess.run(cmd, shell=True, capture_output=True, text=True)
    if r.returncode: print(r.stderr[-2000:]); raise SystemExit(1)


def overlays():
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path="/opt/pw-browsers/chromium"); pg = b.new_page(viewport={"width": 1080, "height": 1920})
        for k, html in OVL.items():
            open(os.path.join(HERE, "_o.html"), "w").write(PAGE % html)
            pg.goto("file://" + os.path.join(HERE, "_o.html")); pg.evaluate("document.fonts.ready")
            pg.screenshot(path=os.path.join(OUT, f"ovl_{k}.png"), omit_background=True)
        b.close()
    os.remove(os.path.join(HERE, "_o.html"))


def main():
    overlays()
    # 区間ごとの開始位置(新しい動画での秒)
    starts, t = [], 0.0
    SEG[:] = [(x[0], x[1], x[2] if len(x) > 2 else 1.0) for x in SEG]
    for a, b, sp in SEG: starts.append(t); t += (b - a) / sp
    total = t + HOLD
    f = []
    for i, (a, b, sp) in enumerate(SEG):
        f.append(f"[0:v]trim={a}:{b},setpts=(PTS-STARTPTS)/{sp}[v{i}]")
        d = (b - a) / sp   # 切れ目のプツッという音を消すため、区間の端を短くフェード
        f.append(f"[0:a]atrim={a}:{b},asetpts=PTS-STARTPTS,atempo={sp},afade=t=in:d=0.02,afade=t=out:st={d - 0.03:.3f}:d=0.03[a{i}]")
    n = len(SEG)
    f.append("".join(f"[v{i}][a{i}]" for i in range(n)) + f"concat=n={n}:v=1:a=1[vc][ac]")
    f.append(f"[vc]tpad=stop_mode=clone:stop_duration={HOLD}[vp]")
    f.append(f"[ac]apad=pad_dur={HOLD},afade=t=out:st={total - 0.8:.3f}:d=0.8,loudnorm=I=-14:TP=-1.5:LRA=11[ap]")
    # テロップ: 出る瞬間に少し大きく → 元の大きさ(ポップ)
    def pop(idx, t0, t1, tag, prev):
        f.append(f"[{idx}:v]format=rgba,scale=w='1080*(1+0.15*min(1,max(0,1-(t-{t0})/0.12)))':h=-2:eval=frame[{tag}]")
        f.append(f"[{prev}][{tag}]overlay=x='(W-w)/2':y='(H-h)/2':enable='between(t,{t0},{t1})':eval=frame[{tag}o]")
        return f"{tag}o"
    cta0 = starts[-1] + (64.3 - SEG[-1][0])
    cur = pop(1, 0.0, starts[1] - 0.02, "h", "vp")
    cur = pop(2, starts[1], starts[2] - 0.02, "w", cur)
    cur = pop(3, cta0, total, "c", cur)
    f.append(f"[{cur}]null[vout]")
    open(os.path.join(OUT, "filter.txt"), "w").write(";\n".join(f))
    o = lambda k: f"-loop 1 -framerate 60 -t {total:.3f} -i {OUT}/ovl_{k}.png"
    mp4 = os.path.join(OUT, "gojo_vs_itadori_en.mp4")
    sh(f"ffmpeg -y -loglevel error -i {SRC} {o('hook')} {o('who')} {o('cta')} -filter_complex_script {OUT}/filter.txt "
       f"-map [vout] -map [ap] -r 60 -c:v libx264 -crf 21 -preset medium -pix_fmt yuv420p "
       f"-ar 44100 -c:a aac -b:a 192k -movflags +faststart -t {total:.3f} {mp4}")
    print("wrote", mp4, round(total, 2), "s; starts", [round(s, 2) for s in starts])


if __name__ == "__main__":
    main()
