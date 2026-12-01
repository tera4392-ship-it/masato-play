# v7: 冒頭ナレーション付きコールドオープン + ドクロ編集5か所
import subprocess, math, wave, struct, random, os
from PIL import Image, ImageDraw
def sh(c):
    r = subprocess.run(c, shell=True, capture_output=True, text=True)
    if r.returncode: print(r.stderr[-1500:]); raise SystemExit(1)
# ---- ドクロ(ドクロ絵文字風)と、3連発のオーバーレイ動画 ----
W, H = 1080, 1920
def skull(S):
    im = Image.new('RGBA', (S, S), (0, 0, 0, 0)); d = ImageDraw.Draw(im); wh = (246, 246, 250, 255); bk = (8, 8, 14, 255)
    d.ellipse([S*.10, S*.03, S*.90, S*.70], fill=wh); d.rounded_rectangle([S*.27, S*.52, S*.73, S*.93], radius=int(S*.07), fill=wh)
    d.ellipse([S*.19, S*.29, S*.45, S*.57], fill=bk); d.ellipse([S*.55, S*.29, S*.81, S*.57], fill=bk)
    d.polygon([(S*.5, S*.56), (S*.44, S*.70), (S*.56, S*.70)], fill=bk)
    for i in range(5): x = S*(.355 + i*.073); d.rectangle([x - S*.007, S*.78, x + S*.007, S*.91], fill=bk)
    d.rectangle([S*.31, S*.775, S*.69, S*.79], fill=bk)
    return im
SK_IMG = skull(760); R = SK_IMG.split()[3]
tint = lambda c: Image.merge('RGBA', (Image.new('L', SK_IMG.size, c[0]), Image.new('L', SK_IMG.size, c[1]), Image.new('L', SK_IMG.size, c[2]), R))
SK_R, SK_C = tint((255, 40, 60)), tint((40, 230, 255))
HITS = [0.0, 0.23, 0.46]; HLEN = 0.2; WIN = 0.72; FPS = 60
os.makedirs('out/skf', exist_ok=True)
for f in os.listdir('out/skf'): os.remove('out/skf/' + f)
for fi in range(int(WIN * FPS)):
    t = fi / FPS; fr = Image.new('RGBA', (W, H), (0, 0, 0, 0)); k = None
    for h in HITS:
        if h <= t < h + HLEN: k = h
    if k is not None:
        u = (t - k) / HLEN; sc = 1.7 - 0.7 * (1 - (1 - min(1, u / 0.35)) ** 3); a = 1.0 if u < 0.75 else (1 - u) / 0.25
        S2 = int(760 * sc); sk = SK_IMG.resize((S2, S2)); rr = SK_R.resize((S2, S2)); cc = SK_C.resize((S2, S2)); cx, cy = W // 2, H // 2 - 30; j = int(18 * (1 - u))
        fr.alpha_composite(Image.new('RGBA', (W, H), (0, 0, 0, int(120 * a))))
        for im2, dx in ((rr, j), (cc, -j)):
            tmp = Image.new('RGBA', (W, H), (0, 0, 0, 0)); tmp.paste(im2, (cx - S2 // 2 + dx, cy - S2 // 2), im2); fr.alpha_composite(tmp)
        tmp = Image.new('RGBA', (W, H), (0, 0, 0, 0)); tmp.paste(sk, (cx - S2 // 2, cy - S2 // 2), sk)
        if a < 1: tmp.putalpha(tmp.split()[3].point(lambda p: int(p * a)))
        fr.alpha_composite(tmp)
        if (t - k) < 2 / FPS: fr.alpha_composite(Image.new('RGBA', (W, H), (255, 255, 255, 150)))
    fr.save(f'out/skf/f{fi:03d}.png')
sh(f'ffmpeg -y -loglevel error -framerate {FPS} -i out/skf/f%03d.png -c:v png -pix_fmt rgba out/skull_seq.mov')
# ---- コールドオープン: 溜めをスロー(2倍)にして、頭にナレーションを入れる ----
FS = 1.0333  # 紫の発射までの長さ(秒)
sh(f'ffmpeg -y -loglevel error -i out/cold.mp4 -filter_complex "[0:v]trim=0:{FS},setpts=2*(PTS-STARTPTS)[a];[0:v]trim={FS},setpts=PTS-STARTPTS[b];[a][b]concat=n=2:v=1:a=0,fps=60,fade=t=out:st=3.78:d=0.1:color=white" -c:v libx264 -crf 16 -pix_fmt yuv420p out/cold7.mp4')
COLD = 2 * FS + (2.75 - FS)   # 3.7833
sh('printf "file cold7.mp4\\nfile gojo_v4_noaudio.mp4\\n" > out/l7.txt && cd out && ffmpeg -y -loglevel error -f concat -i l7.txt -c copy full7_noaudio.mp4')
# ---- ドクロの位置(最終動画の秒) ----
# 冒頭の紫 / 紫と解の衝突 / 五条の領域展開 / 虎杖が腕を切る / 最後の紫
SK = [2 * FS, COLD + 12.040, COLD + 43.025, COLD + 25.320, COLD + 60.031]
PUL = [s + h for s in SK for h in HITS]   # ドクロの各発(5か所 x 3発)
def sm(f): return '+'.join(f(p) for p in PUL)
en = '+'.join(f'between(t,{s:.3f},{s + WIN:.3f})' for s in SK)   # ドクロの窓(白黒)
pz = sm(lambda p: f'between(t,{p:.3f},{p + 0.2:.3f})*exp(-(t-{p:.3f})*16)')  # 各発で減衰するパルス
fl = sm(lambda p: f'between(t,{p:.3f},{p + 0.034:.3f})')
inp = ''.join(f' -itsoffset {s:.3f} -i out/skull_seq.mov' for s in SK)
ent = en.replace('(t,', '(time,'); pzt = pz.replace('(t,', '(time,').replace('(t-', '(time-')
chain = (f"[0:v]hue=s='1-min(1,{en})',eq=contrast='1+0.8*min(1,{en})':brightness='-0.10*min(1,{en})+0.45*min(1,{fl})':eval=frame,"
         f"zoompan=z='1+min(1,{ent})*(0.06+0.14*({pzt}))':x='iw/2-(iw/zoom/2)+({pzt})*30*sin(time*160)':y='ih/2-(ih/zoom/2)+({pzt})*40*cos(time*140)':d=1:s=1080x1920:fps=60[v0];")
for i, s in enumerate(SK):
    chain += f"[v{i}][{i + 1}:v]overlay=0:0:eof_action=pass:enable='between(t,{s:.3f},{s + WIN:.3f})'[v{i + 1}];"
chain = chain.rstrip(';').replace(f'[v{len(SK)}]', '[vout]') if False else chain
chain = chain[:-1] if chain.endswith(';') else chain
sh(f'ffmpeg -y -loglevel error -i out/full7_noaudio.mp4{inp} -filter_complex "{chain}" -map "[v{len(SK)}]" -c:v libx264 -crf 18 -preset fast -pix_fmt yuv420p out/full8_skull.mp4')
# ---- 音 ----
V = 'assets/voice'
def D(a, b, g): return f"1-{g}*(clip((t-{a})/0.06,0,1)-clip((t-{b})/0.4,0,1))"
VC = "acompressor=threshold=0.08:ratio=4:attack=5:release=80:makeup=4,volume=1.25"
C = COLD
ms = lambda x: int(round(x * 1000))
# コールド部分の音: 溜め(59.0〜60.03)は0.5倍の遅さ、あとは等速
skd = lambda s: ms(s)
filt = f"""
[0:a]asplit=3[sa][sb][sm];
[sa]atrim=59.0:{59.0 + FS},asetpts=PTS-STARTPTS,atempo=0.5[ca];
[sb]atrim={59.0 + FS}:61.75,asetpts=PTS-STARTPTS[cb];
[ca][cb]concat=n=2:v=0:a=1,aresample=44100,volume='{D(0, 2.4, 0.8)}':eval=frame[cs];
[1:a]aresample=44100,{VC},adelay=0|0[intro];
[3:a]aresample=44100,{VC},adelay={ms(2 * FS + 0.03)}|{ms(2 * FS + 0.03)}[cm];
[cs][intro][cm]amix=inputs=3:duration=first:normalize=0[cold];
[sm]aresample=44100,volume='{D(49.0, 50.95, 0.7)}':eval=frame[y0];
[y0]volume='{D(51.34, 52.5, 0.7)}':eval=frame[y1];
[y1]volume='{D(58.45, 61.9, 0.85)}':eval=frame[ms];
[5:a]aresample=44100,{VC},adelay=49000|49000[a0];
[4:a]aresample=44100,{VC},adelay=51340|51340[a1];
[2:a]aresample=44100,{VC},adelay=58550|58550[a2];
[3:a]aresample=44100,{VC},adelay=59960|59960[a3];
[ms][a0][a1][a2][a3]amix=inputs=5:duration=first:normalize=0[main];
[cold][main]concat=n=2:v=0:a=1[base];
"""
sk = ''
filt += "[base]alimiter=limit=0.95[out]"
open('out/filt7.txt', 'w').write(filt.replace('\n', ''))
sh(f'ffmpeg -y -loglevel error -i out/se.wav -i {V}/intro.wav -i {V}/kyoshiki.wav -i {V}/murasaki2.wav -i {V}/aka.wav -i {V}/ao.wav -filter_complex_script out/filt7.txt -map "[out]" out/audio8.wav')
sh('ffmpeg -y -loglevel error -i out/full8_skull.mp4 -i out/audio8.wav -map 0:v -c:v libx264 -crf 22 -preset fast -pix_fmt yuv420p -map 1:a -c:a aac -b:a 192k -shortest out/gojo_vs_yuji_v8.mp4')
print('done', COLD, SK)
