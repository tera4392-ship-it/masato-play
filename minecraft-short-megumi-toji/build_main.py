# 使い方: python3 build_main.py full  → src/main.js と src/timeline.js を組み立てる
import sys, shutil
part = sys.argv[1] if len(sys.argv) > 1 else 'full'
rd = lambda f: open(f).read()
if part == 'full':
    src = rd('full/head.js') + rd('full/full_a.js') + rd('frag/fx.js') + rd('full/full_b.js') + rd('frag/post.js'); shutil.copy('full/timeline.js', 'src/timeline.js')
else:
    src = rd('frag/head.js') + rd(f'frag/{part}_a.js') + rd('frag/fx.js') + rd(f'frag/{part}_b.js') + rd('frag/post.js'); shutil.copy(f'{part}/timeline.js', 'src/timeline.js')
open('src/main.js', 'w').write(src); print('built', part, len(src))
