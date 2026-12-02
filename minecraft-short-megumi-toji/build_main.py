# 使い方: python3 build_main.py part1  → src/main.js と src/timeline.js を組み立てる
import sys, shutil
part = sys.argv[1] if len(sys.argv) > 1 else 'part1'
rd = lambda f: open(f).read()
src = rd('frag/head.js') + rd(f'frag/{part}_a.js') + rd('frag/fx.js') + rd(f'frag/{part}_b.js') + rd('frag/post.js')
open('src/main.js', 'w').write(src); shutil.copy(f'{part}/timeline.js', 'src/timeline.js'); print('built', part, len(src))
