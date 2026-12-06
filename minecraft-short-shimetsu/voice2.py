# 低めの男性ナレーション: 低い声を作り、キーキー感(高域)を抑え、各行の長さは映像に合わせて元のまま
import ast, re, subprocess, wave, os, numpy as np, pyopenjtalk, sys
from pyopenjtalk import HTSEngine
ENG = HTSEngine(b'assets/male.htsvoice')
HT = float(sys.argv[1]) if len(sys.argv) > 1 else -1.0; RATE = float(sys.argv[2]) if len(sys.argv) > 2 else 0.96
src = open('script.py').read(); LINES = ast.literal_eval(re.search(r'LINES = (\[.*?\n\])', src, re.S).group(1))
tl = open('src/timeline.js').read(); LS = eval(re.search(r'export const LS = (\[.*?\]),', tl).group(1)); LE = eval(re.search(r'LE = (\[.*?\]);', tl).group(1))
os.makedirs('out/voice2', exist_ok=True); fs = []
for i, (cap, yomi) in enumerate(LINES):
    ENG.set_speed(1.0); ENG.add_half_tone(HT) if HT else None
    x = ENG.synthesize(pyopenjtalk.extract_fullcontext(yomi)); sr = ENG.get_sampling_frequency(); x = np.clip(x, -32768, 32767).astype(np.int16)
    raw = f'out/voice2/r{i:02d}.wav'; w = wave.open(raw, 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes(x.tobytes()); w.close()
    want = LE[i] - LS[i]; d1 = len(x) / sr / RATE   # 声を低くする(再生レートを落とす)と長くなる
    tempo = min(1.3, max(0.8, d1 / want))
    out = f'out/voice2/l{i:02d}.wav'
    subprocess.run(f'ffmpeg -y -loglevel error -i {raw} -af "asetrate={int(sr*RATE)},aresample=44100,atempo={tempo:.4f},highpass=f=60,lowpass=f=6500,equalizer=f=3200:t=q:w=1.0:g=-3,bass=g=5:f=140,acompressor=threshold=0.1:ratio=3:makeup=2,loudnorm=I=-16:TP=-2" {out}', shell=True, check=True); fs.append(out)
inputs = ''.join(f' -i {f}' for f in fs)
fc = ''.join(f'[{i}:a]aresample=44100,adelay={int(s*1000)}|{int(s*1000)}[a{i}];' for i, s in enumerate(LS)) + ''.join(f'[a{i}]' for i in range(len(LS))) + f'amix=inputs={len(LS)}:duration=longest:normalize=0,volume=1.5,alimiter=limit=0.95[o]'
subprocess.run(f'ffmpeg -y -loglevel error{inputs} -filter_complex "{fc}" -map "[o]" out/narration2.wav', shell=True, check=True)
print('ok', HT, RATE)
