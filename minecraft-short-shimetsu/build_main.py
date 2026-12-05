rd = lambda f: open(f).read()
src = rd('frag/head.js') + rd('frag/fx.js') + rd('frag/scene.js') + rd('frag/scene2.js') + rd('frag/scene3.js') + rd('frag/post.js')
open('src/main.js', 'w').write(src); print('built', len(src))
