# 死滅回遊の解説: 原稿 → 音声(1行ずつ)→ タイムライン(音声の長さに合わせる)を作る
import pyopenjtalk, numpy as np, wave, json, os, subprocess
LINES = [  # (字幕, 読み上げ用の読み)
 ('結界に人を閉じ込めると、\nそれはもう立派なデスゲームです。', 'けっかいにひとを とじこめると、それはもう りっぱな デスゲームです。'),
 ('まず1000人の術式を目覚めさせて、\n日本中に結界を10個張ります。', 'まず せんにんの じゅつしきを めざめさせて、にほんじゅうに けっかいを じゅっこ はります。'),
 ('でもこれだと、\nみんな怖がって家から出てこない。', 'でも これだと、みんな こわがって いえから でてこない。'),
 ('そこで19日以内に結界で参加を宣誓しないと、\n術式を剥奪。つまり死にます。', 'そこで じゅうくにち いないに けっかいで さんかを せんせい しないと、じゅつしきを はくだつ。つまり しにます。'),
 ('でもそれだと、\n参加だけして隠れるやつもいる。', 'でも それだと、さんかだけして かくれる やつも いる。'),
 ('だから19日間、点が動かなかったら剥奪。', 'だから じゅうくにちかん、てんが うごかなかったら はくだつ。'),
 ('でもそれだと、戦う理由がありません。', 'でも それだと、たたかう りゆうが ありません。'),
 ('そこで相手を殺せば点が入る。\n術師は5点、一般人は1点。', 'そこで あいてを ころせば てんが はいる。じゅつしは ごてん、いっぱんじんは いってん。'),
 ('外から助けに来る人がいたら、\n結界に入った瞬間、その人もプレイヤー。', 'そとから たすけに くる ひとが いたら、けっかいに はいった しゅんかん、その ひとも プレイヤー。'),
 ('でもそれだと、ルールに不満が出ます。', 'でも それだと、ルールに ふまんが でます。'),
 ('そこで100点払えば、新しいルールを1つ追加できる。\nただし、ゲームを終わらせるルールは却下。', 'そこで ひゃくてん はらえば、あたらしい ルールを ひとつ ついか できる。ただし、ゲームを おわらせる ルールは きゃっか。'),
 ('最後に、黒幕を倒されたら止まる問題。', 'さいごに、くろまくを たおされたら とまる もんだい。'),
 ('運営は羂索本人じゃなくプログラムにして、\n窓口は式神の小金。', 'うんえいは けんじゃく ほんにん じゃなく プログラムに して、まどぐちは しきがみの こがね。'),
 ('黒幕を倒しても、ゲームは終わらない。', 'くろまくを たおしても、ゲームは おわらない。'),
 ('おめでとうございます。\n逃げても隠れても助けに来ても終われない。\n死滅回遊の完成です。', 'おめでとう ございます。にげても かくれても たすけに きても おわれない。しめつ かいゆうの かんせいです。'),
]
os.makedirs('out/voice', exist_ok=True); T0 = 0.9; GAP = 0.45; starts = []; ends = []; t = T0
for i, (cap, yomi) in enumerate(LINES):
    x, sr = pyopenjtalk.tts(yomi, speed=1.12, half_tone=-1); x = np.clip(x, -32768, 32767).astype(np.int16)
    w = wave.open(f'out/voice/l{i:02d}.wav', 'wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(sr); w.writeframes(x.tobytes()); w.close()
    d = len(x) / sr; starts.append(round(t, 3)); ends.append(round(t + d, 3)); t += d + GAP + (0.35 if i in (0, 2, 5, 8, 10, 13) else 0)
END = round(t + 1.6, 2)
caps = [c for c, _ in LINES]
js = f"""// 自動生成(script.py): 死滅回遊の解説のタイムライン(音声の長さに合わせてある)
export const END = {END};
export const LINES = {json.dumps(caps, ensure_ascii=False)};
export const LS = {json.dumps(starts)}, LE = {json.dumps(ends)};
export const T = {{ L: LS }};
export const tau = t => t; export const tv = x => x; export const VID_DUR = END;
const hit = (t, k, g = 1) => [t, k, g];
export const SE = [
  [0.0, 'drone', 0.8], hit(LS[0] + 1.6, 'boom', 1.2), hit(LS[1] + 0.2, 'charge', 0.9), ...Array.from({{ length: 10 }}, (_, i) => hit(LS[1] + 1.0 + i * 0.3, 'zap', 0.8)),
  hit(LS[2] + 0.4, 'heart', 0.9), hit(LS[2] + 1.0, 'heart', 1.0), hit(LS[3] + 0.4, 'sign', 1.0), ...Array.from({{ length: 5 }}, (_, i) => hit(LS[3] + 1.2 + i * 0.7, 'heart', 0.9)), hit(LS[3] + 4.0, 'fall', 1.1),
  hit(LS[4] + 0.6, 'step', 0.7), hit(LS[5] + 0.3, 'sign', 0.8), hit(LS[5] + 2.0, 'fall', 1.0), hit(LS[6] + 0.5, 'drone', 0.8),
  hit(LS[7] + 0.6, 'hit', 1.2), hit(LS[7] + 1.6, 'sign', 1.2), hit(LS[7] + 2.6, 'sign', 1.0), hit(LS[8] + 0.9, 'whoosh', 1.0), hit(LS[8] + 1.8, 'zap', 1.1),
  hit(LS[9] + 0.5, 'drone', 0.8), hit(LS[10] + 0.8, 'sign', 1.1), hit(LS[10] + 3.4, 'impact', 1.4), hit(LS[11] + 0.7, 'drone', 0.8),
  hit(LS[12] + 0.8, 'zap', 0.9), hit(LS[12] + 1.9, 'pop', 1.0), hit(LS[13] + 0.9, 'hit', 1.4), hit(LS[13] + 1.2, 'crack', 1.0), hit(LS[14] + 0.2, 'win', 0.9), hit(LS[14] + 2.6, 'boom', 1.3), hit(LS[14] + 3.2, 'mega', 1.3),
];
"""
open('src/timeline.js', 'w').write(js)
# 音声を1本につなげる
inputs = ''.join(f' -i out/voice/l{i:02d}.wav' for i in range(len(LINES)))
fc = ''.join(f'[{i}:a]aresample=44100,adelay={int(s*1000)}|{int(s*1000)}[a{i}];' for i, s in enumerate(starts)) + ''.join(f'[a{i}]' for i in range(len(LINES))) + f'amix=inputs={len(LINES)}:duration=longest:normalize=0,volume=1.6,alimiter=limit=0.95[o]'
subprocess.run(f'ffmpeg -y -loglevel error{inputs} -filter_complex "{fc}" -map "[o]" out/narration.wav', shell=True, check=True)
print('END', END, starts)
