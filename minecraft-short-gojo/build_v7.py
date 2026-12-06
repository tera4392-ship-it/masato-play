# v7: 冒頭ナレーション付きコールドオープン + ドクロ編集5か所
import subprocess, math, wave, struct, random, os
from PIL import Image, ImageDraw
def sh(c): subprocess.run(c, shell=True, check=True)
# ---- ドクロ(ドット絵) ----
M = ["....XXXXXXXX....","..XXXXXXXXXXXX..",".XXXXXXXXXXXXXX.",".XXXXXXXXXXXXXX.","XXXXXXXXXXXXXXXX","XXX...XXXX...XXX","XX.....XX.....XX","XX.....XX.....XX","XXX...XXXX...XXX","XXXXXXX..XXXXXXX","XXXXXXX..XXXXXXX",".XXXXXXXXXXXXXX.","..XXXXXXXXXXXX..","..XX.X.XX.X.XX..","..XX.X.XX.X.XX..","...XXXXXXXXXX..."]
CELL = 54; W, H = 1080, 1920; img = Image.new('RGBA', (W, H), (0, 0, 0, 150)); d = ImageDraw.Draw(img)
ox, oy = (W - 16 * CELL) // 2, (H - 16 * CELL) // 2 - 40
for j, row in enumerate(M):
    for i, c in enumerate(row):
        if c == 'X': d.rectangle([ox + i * CELL, oy + j * CELL, ox + (i + 1) * CELL - 3, oy + (j + 1) * CELL - 3], fill=(245, 245, 250, 255))
img.save('out/skull.png')
# ---- ドクロの効果音 ----
SR = 44100; n = int(SR * 0.9); buf = [0.0] * n; random.seed(5); ph = 0
for i in range(n):
    t = i / SR; f = 38 + 120 * math.exp(-t * 14); ph += 2 * math.pi * f / SR
    v = math.sin(ph) * math.exp(-t * 4.5) * 0.9 + (random.random() * 2 - 1) * math.exp(-t * 40) * 0.5 + math.sin(2 * math.pi * 1200 * t) * math.exp(-t * 18) * 0.12
    buf[i] = max(-1, min(1, v))
with wave.open('assets/voice/skull_hit.wav', 'wb') as w:
    w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes(b''.join(struct.pack('<h', int(x * 32000)) for x in buf))
# ---- コールドオープン: 溜めをスロー(2倍)にして、頭にナレーションを入れる ----
FS = 1.0333  # 紫の発射までの長さ(秒)
sh(f'ffmpeg -y -loglevel error -i out/cold.mp4 -filter_complex "[0:v]trim=0:{FS},setpts=2*(PTS-STARTPTS)[a];[0:v]trim={FS},setpts=PTS-STARTPTS[b];[a][b]concat=n=2:v=1:a=0,fps=60,fade=t=out:st=3.78:d=0.1:color=white" -c:v libx264 -crf 16 -pix_fmt yuv420p out/cold7.mp4')
COLD = 2 * FS + (2.75 - FS)   # 3.7833
sh('printf "file cold7.mp4\\nfile gojo_v4_noaudio.mp4\\n" > out/l7.txt && cd out && ffmpeg -y -loglevel error -f concat -i l7.txt -c copy full7_noaudio.mp4')
# ---- ドクロの位置(最終動画の秒) ----
# 冒頭の紫 / 紫と解の衝突 / 五条の領域展開 / 虎杖が腕を切る / 最後の紫
SK = [2 * FS, COLD + 12.040, COLD + 43.025, COLD + 25.320, COLD + 60.031]
LEN = 0.32
en = '+'.join(f'between(t,{s:.3f},{s + LEN:.3f})' for s in SK)
fl = '+'.join(f'between(t,{s:.3f},{s + 0.06:.3f})' for s in SK)
vf = (f"[0:v]hue=s='1-min(1,{en})',eq=contrast='1+0.9*min(1,{en})':brightness='-0.12*min(1,{en})+0.5*min(1,{fl})':eval=frame,"
      f"scale=1123:1997,crop=1080:1920:x='21+min(1,{en})*16*sin(t*130)':y='38+min(1,{en})*22*cos(t*110)'[v];"
      f"[v][1:v]overlay=0:0:enable='{en}'")
sh(f'ffmpeg -y -loglevel error -i out/full7_noaudio.mp4 -loop 1 -i out/skull.png -filter_complex "{vf}" -t 99 -shortest -c:v libx264 -crf 18 -preset fast -pix_fmt yuv420p out/full7_skull.mp4')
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
KV = [0.35, 0.9, 0.9, 0.9, 0.35]  # 茈の声と重なる2か所は控えめ
sk = ''.join(f"[6:a]adelay={ms(s)}|{ms(s)},volume={KV[i]}[k{i}];" for i, s in enumerate(SK))
filt += sk + "[base]" + ''.join(f'[k{i}]' for i in range(len(SK))) + f"amix=inputs={1 + len(SK)}:duration=first:normalize=0,alimiter=limit=0.95[out]"
open('out/filt7.txt', 'w').write(filt.replace('\n', ''))
sh(f'ffmpeg -y -loglevel error -i out/se.wav -i {V}/intro.wav -i {V}/kyoshiki.wav -i {V}/murasaki2.wav -i {V}/aka.wav -i {V}/ao.wav -i {V}/skull_hit.wav -filter_complex_script out/filt7.txt -map "[out]" out/audio7.wav')
sh('ffmpeg -y -loglevel error -i out/full7_skull.mp4 -i out/audio7.wav -map 0:v -c:v libx264 -crf 22 -preset fast -pix_fmt yuv420p -map 1:a -c:a aac -b:a 192k -shortest out/gojo_vs_yuji_v7.mp4')
print('done', COLD, SK)
