# POV: You Have Inumaki's Cursed Speech in Real Life（3D版・約15秒・ループ）
2D版（../inumaki）と同じ台本・ナレーション・タイミングを、three.js のトゥーン調3Dで作ったもの。
- キャラはオリジナルのデフォルメ造形（高い襟・淡い髪・口元の蛇の目の紋様）
- 冒頭: 口元のアップでジッパーを下ろす → CLEAN UP（物が棚へ飛ぶ）→ STOP（トラックが宙に浮いて止まる）→ 喉スプレー → 教室 → DISAPPEAR（校舎が光の粒になって消え、草原に机だけ。遠くの空に止めたトラック）→ アップでジッパーを上げる → 冒頭へループ
- 字幕・呪言の大きな文字・衝撃波は2Dで重ねる（index.html）、3Dは scene3d.js

書き出し: `python render.py` → out/inumaki3d.mp4（ナレーションは out/voice/。作り直すときは narrate.py）
