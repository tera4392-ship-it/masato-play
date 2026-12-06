# POV: You Have Inumaki's Cursed Speech in Real Life（2D・棒人間・約15秒・ループ）
- 構成: ジッパーを下ろす → CLEAN UP（部屋が片付く）→ STOP（トラックが宙で止まる）→ 喉スプレー → テスト → DISAPPEAR（校舎が消えて青空に机だけ）→ 口元のアップでジッパーを上げる → 冒頭へループ
- 呪言の行（CLEAN UP / STOP / DISAPPEAR）は低い声＋エコー、紫の大きな文字、口元の蛇の目の紋様、衝撃波
- 最後の「Next time I'll just say—」が冒頭の「CLEAN UP.」に続く。最後のフレーム＝冒頭の1フレーム目（ジッパーが閉じた口元のアップ）
- タイトル・説明文・ピン留めコメント案は meta.txt

書き出し:
  SUPERTONIC_DIR=<モデル> python narrate.py 5 1.15   # 英語ナレーション（out/voice/）
  python render.py                                   # out/inumaki.mp4 と字幕 out/inumaki.srt
