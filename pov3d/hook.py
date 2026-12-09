"""冒頭フック：クライマックス1秒を先に見せる → 巻き戻し → 本編 → (サムネ)
python hook.py            # 全部
python hook.py minato     # 1本だけ
出力: out/VID/VID_final.mp4
"""
import json, subprocess, sys, pathlib, html as H
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path(__file__).resolve().parent
# vid: (クリップ開始秒, フック文言, サムネ秒 0=なし)
HOOKS = {
    'gojo':   (4.75, "They literally\nCAN'T TOUCH ME 💀", 0.3),
    'sukuna': (8.45, "Bro cut the WALL\nmaking dinner 💀", 0.3),
    'domain': (2.65, "DOMAIN EXPANSION\non my math test 💀", 0.3),
    'itachi': (2.85, "I put my teacher\nin a GENJUTSU 💀", 0.1),
    'minato': (5.4, "I used FLYING RAIJIN\nfor homework 💀", 0),
    'sasuke': (5.3, "I SWAPPED places with\nthe front of the line 💀", 0.1),
    'lee':    (5.5, "Took off my weights\nand did THIS 💀", 0),
}
HOOK_LEN, REW_LEN = 1.0, 0.4


def run(*a):
    subprocess.run(a, check=True)


def dur(p):
    return float(subprocess.check_output(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', str(p)]))


def word(w):
    caps = sum(c.isupper() for c in w) >= 2 and w.upper() == w
    return f'<span class="{"y" if caps else ""}">{H.escape(w)}</span>'


def overlays(page, vid, text):
    lines = ''.join(f'<div>{" ".join(word(w) for w in l.split(" "))}</div>' for l in text.split('\n'))
    doc = f"""<html><head><link rel="stylesheet" href="fonts/dela.css"><style>
    html,body{{margin:0;width:1080px;height:1920px;background:transparent}}
    .h{{position:absolute;top:600px;left:50%;padding:26px 40px;white-space:nowrap;text-align:center;font:400 82px/1.18 'Dela Gothic One','Noto Color Emoji',sans-serif;
       color:#fff;-webkit-text-stroke:16px #000;paint-order:stroke fill;background:rgba(0,0,0,.55);border-radius:28px;transform-origin:50% 0}}
    .y{{color:#ffd400}}
    .r{{position:absolute;top:760px;left:0;right:0;text-align:center;font:400 150px 'Dela Gothic One','Noto Color Emoji';color:#fff;
       -webkit-text-stroke:14px #000;paint-order:stroke fill}}
    </style></head><body>{{}}</body></html>"""
    out = []
    for name, body in (('hook', f'<div class="h">{lines}</div>'), ('rew', '<div class="r">⏪</div>')):
        f = ROOT / f'_ov_{name}.html'
        f.write_text(doc.replace('{}', body))
        page.goto(f.as_uri()); page.wait_for_timeout(400)
        page.evaluate("const h=document.querySelector('.h'); if(h){const k=Math.min(1,1020/h.offsetWidth); h.style.transform=`translateX(-50%) scale(${k}) rotate(-3deg)`;}")
        p = ROOT / 'out' / vid / f'_{name}.png'
        page.screenshot(path=str(p), omit_background=True); f.unlink(); out.append(p)
    return out


def build(page, vid):
    s, text, th = HOOKS[vid]
    d = ROOT / 'out' / vid
    src = d / f'{vid}.mp4'
    hook_png, rew_png = overlays(page, vid, text)
    e = s + HOOK_LEN
    f = e / REW_LEN  # 巻き戻し倍率
    inputs = ['-i', str(src), '-i', str(hook_png), '-i', str(rew_png)]
    fc = [
        # ① フック：パンチイン＋文字シェイク
        f"[0:v]trim={s}:{e},setpts=PTS-STARTPTS,scale=w='1080*(1+0.14*max(0\\,1-t/0.25)+0.03*t)':h=-2:eval=frame,crop=1080:1920,setsar=1[hv]",
        f"[hv][1:v]overlay=x='10*sin(t*70)*max(0\\,1-t/0.35)':y='8*cos(t*60)*max(0\\,1-t/0.35)':format=auto,format=yuv420p,fps=30[h]",
        f"[0:a]atrim={s}:{e},asetpts=PTS-STARTPTS,aresample=44100,volume=1.2[ha]",
        # ② 巻き戻し：0〜e を高速逆再生
        f"[0:v]trim=0:{e},setpts=PTS-STARTPTS,reverse,setpts=PTS/{f:.4f},fps=30,trim=0:{REW_LEN},setpts=PTS-STARTPTS,"
        f"eq=saturation=0.4:contrast=1.15,noise=alls=25:allf=t,setsar=1[rv0]",
        f"[rv0][2:v]overlay=0:0:format=auto,format=yuv420p[r]",
        f"[0:a]atrim=0:{e},asetpts=PTS-STARTPTS,areverse,asetrate=44100*{min(f, 8):.3f},aresample=44100,atrim=0:{REW_LEN},asetpts=PTS-STARTPTS,"
        f"volume=0.7,apad=whole_dur={REW_LEN}[ra]",
        # ③ 本編
        "[0:v]setsar=1,format=yuv420p,fps=30[m]", "[0:a]aresample=44100[ma]",
    ]
    segs = ['[h][ha]', '[r][ra]', '[m][ma]']
    if th:
        img = sorted((ROOT / 'thumbs').glob(f'{vid}.*'))[0]
        inputs += ['-loop', '1', '-framerate', '30', '-t', str(th), '-i', str(img)]
        fc += [f"[3:v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,setsar=1,format=yuv420p,fps=30[t]",
               f"anullsrc=r=44100:cl=stereo,atrim=0:{th}[ta]"]
        segs.append('[t][ta]')
    fc.append(f"{''.join(segs)}concat=n={len(segs)}:v=1:a=1[v][a]")
    out = d / f'{vid}_final.mp4'
    run('ffmpeg', '-loglevel', 'error', '-y', *inputs, '-filter_complex', ';'.join(fc), '-map', '[v]', '-map', '[a]',
        '-c:v', 'libx264', '-crf', '18', '-preset', 'medium', '-pix_fmt', 'yuv420p', '-c:a', 'aac', '-b:a', '192k',
        '-movflags', '+faststart', str(out))
    hook_png.unlink(); rew_png.unlink()
    print(vid, f'{dur(out):.2f}s', out)


if __name__ == '__main__':
    vids = sys.argv[1:] or list(HOOKS)
    with sync_playwright() as p:
        b = p.chromium.launch(executable_path="/opt/pw-browsers/chromium", args=["--no-sandbox"]); pg = b.new_page(viewport={'width': 1080, 'height': 1920})
        for v in vids:
            build(pg, v)
        b.close()
