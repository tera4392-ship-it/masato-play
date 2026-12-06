rd = lambda f: open(f).read()
src = rd('frag/head.js') + rd('frag/main_scene.js') + rd('frag/pose.js') + rd('frag/weap.js') + rd('frag/fx.js') + rd('frag/main_scene2.js') + rd('frag/post.js')
open('src/main.js', 'w').write(src); print('built', len(src))
