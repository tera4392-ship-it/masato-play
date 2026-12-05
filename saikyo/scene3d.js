// ============================================================
//  3Dステージ（three.js / トゥーン調）― 最強の呪術師
//  window.render3D(t, sc) で、その時刻の3D絵を描いた canvas を返す。
//  文字（字幕・ラベル・スタンプ）は index.html 側の2Dで重ねる。
//  ラベル位置は window.ANCH[name] に画面座標で書き出す。
// ============================================================
import * as THREE from './vendor/three.module.js';

const W = 1080, H = 1920;
const glc = document.createElement('canvas');
glc.width = W; glc.height = H;
const renderer = new THREE.WebGLRenderer({ canvas: glc, alpha: true, antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H, false);
renderer.setClearColor(0x000000, 0);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
scene.fog = new THREE.Fog(0x0a0a0f, 30, 70);
const camera = new THREE.PerspectiveCamera(42, W / H, 0.1, 200);
camera.setViewOffset(W, H, 0, 110, W, H);   // 被写体を画面の少し上（字幕とボードの間）に置く

// ---------- 光 ----------
scene.add(new THREE.HemisphereLight(0xfff1e6, 0x2a0d18, 1.3));
const key = new THREE.DirectionalLight(0xffffff, 2.2);
key.position.set(5, 10, 8); key.castShadow = true;
key.shadow.mapSize.set(1024, 1024);
Object.assign(key.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 40 });
scene.add(key);
const rim = new THREE.PointLight(0xff2a3d, 40, 30, 1.6); rim.position.set(0, 4, -6); scene.add(rim);

// ---------- 材質 ----------
const grad = (() => {
  const d = new Uint8Array([70, 70, 70, 255, 160, 160, 160, 255, 255, 255, 255, 255]);
  const tx = new THREE.DataTexture(d, 3, 1); tx.minFilter = tx.magFilter = THREE.NearestFilter; tx.needsUpdate = true; return tx;
})();
const toon = (c, extra = {}) => new THREE.MeshToonMaterial({ color: c, gradientMap: grad, ...extra });
const OUTLINE = new THREE.MeshBasicMaterial({ color: 0x050308, side: THREE.BackSide });
const basic = (c, extra = {}) => new THREE.MeshBasicMaterial({ color: c, ...extra });

function mesh(geo, mat, { outline = 0.06, shadow = true } = {}){
  const g = new THREE.Group();
  const m = new THREE.Mesh(geo, mat); m.castShadow = shadow; m.receiveShadow = shadow;
  g.add(m);
  if (outline) { const o = new THREE.Mesh(geo, OUTLINE); o.scale.setScalar(1 + outline); g.add(o); }
  g.userData.main = m;
  return g;
}

// 結界の膜（ふちが光るフレネル）
function barrierMat(color = 0xff2a3d){
  return new THREE.ShaderMaterial({
    uniforms: { uColor: { value: new THREE.Color(color) }, uPow: { value: 1 }, uTime: { value: 0 } },
    vertexShader: `varying vec3 vN; varying vec3 vV; varying vec3 vP;
      void main(){ vec4 wp = modelMatrix * vec4(position,1.); vP = position;
        vN = normalize(mat3(modelMatrix) * normal); vV = normalize(cameraPosition - wp.xyz);
        gl_Position = projectionMatrix * viewMatrix * wp; }`,
    fragmentShader: `uniform vec3 uColor; uniform float uPow; uniform float uTime; varying vec3 vN; varying vec3 vV; varying vec3 vP;
      void main(){ float f = pow(1. - abs(dot(normalize(vN), vV)), 2.2);
        float lat = abs(sin(vP.y * 9.0 - uTime * 1.5)); float lon = abs(sin(atan(vP.z, vP.x) * 12.0));
        float grid = smoothstep(0.97, 1.0, lat) * 0.35 + smoothstep(0.985, 1.0, lon) * 0.35;
        float a = (0.06 + f * 0.85 + grid) * uPow;
        gl_FragColor = vec4(uColor * (0.6 + f * 1.2 + grid), a); }`,
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending,
  });
}
function makeDome(r){
  const g = new THREE.Group();
  const mat = barrierMat();
  g.add(new THREE.Mesh(new THREE.SphereGeometry(r, 64, 32, 0, Math.PI * 2, 0, Math.PI / 2), mat));
  const ring = new THREE.Mesh(new THREE.RingGeometry(r * 0.97, r * 1.03, 64), basic(0xff2a3d, { transparent: true, opacity: 0.9, side: THREE.DoubleSide }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = 0.02; g.add(ring);
  g.userData.mat = mat;
  return g;
}

// ---------- キャラクター（オリジナル） ----------
const SKIN = 0xf4d4bc;
function makeChar({ shirt = 0xe8e4dc, hair = 0x2b2230, pants = 0x2a2833, hairStyle = 0 } = {}){
  const c = new THREE.Group();
  const mats = [];
  const M = col => { const m = toon(col); m.userData.base = new THREE.Color(col); mats.push(m); return m; };
  const body = new THREE.Group(); c.add(body);
  // 胴
  const torso = mesh(new THREE.CapsuleGeometry(0.42, 0.5, 8, 16), M(shirt)); torso.position.y = 0.95; body.add(torso);
  // 脚
  const legs = [];
  for (const s of [-1, 1]) { const l = mesh(new THREE.CapsuleGeometry(0.15, 0.32, 6, 10), M(pants)); l.position.set(0.19 * s, 0.33, 0); body.add(l); legs.push(l); }
  // 腕（肩を支点に振る）
  const arms = [];
  for (const s of [-1, 1]) {
    const piv = new THREE.Group(); piv.position.set(0.52 * s, 1.28, 0);
    const a = mesh(new THREE.CapsuleGeometry(0.12, 0.42, 6, 10), M(shirt)); a.position.y = -0.3; piv.add(a);
    const hand = mesh(new THREE.SphereGeometry(0.13, 12, 10), M(SKIN)); hand.position.y = -0.6; piv.add(hand);
    piv.rotation.z = 0.18 * s; body.add(piv); arms.push(piv);
  }
  // 頭
  const head = new THREE.Group(); head.position.y = 1.95; body.add(head);
  head.add(mesh(new THREE.SphereGeometry(0.6, 32, 24), M(SKIN)));
  const hairM = M(hair);
  const cap = mesh(new THREE.SphereGeometry(0.65, 32, 16, 0, Math.PI * 2, 0, Math.PI * (hairStyle ? 0.42 : 0.5)), hairM, { outline: 0.04 });
  cap.rotation.x = -0.35; cap.position.set(0, 0.04, -0.03); head.add(cap);
  if (hairStyle === 1) { const tail = mesh(new THREE.SphereGeometry(0.26, 16, 12), hairM); tail.position.set(0, 0.05, -0.62); head.add(tail); }
  // 目
  const eyes = [];
  for (const s of [-1, 1]) {
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 12), basic(0x15101a));
    e.scale.set(0.85, 1.35, 0.5); e.position.set(0.21 * s, 0.02, 0.55); head.add(e); eyes.push(e);
    const hl = new THREE.Mesh(new THREE.SphereGeometry(0.035, 8, 6), basic(0xffffff)); hl.position.set(0.21 * s + 0.03, 0.08, 0.6); head.add(hl);
  }
  const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.07, 0.018, 6, 16, Math.PI), basic(0x6a2a2a));
  mouth.position.set(0, -0.2, 0.57); mouth.rotation.z = Math.PI; head.add(mouth);
  const cheek = [];
  for (const s of [-1, 1]) { const ch = new THREE.Mesh(new THREE.CircleGeometry(0.08, 16), basic(0xff8a8a, { transparent: true, opacity: 0.5 })); ch.position.set(0.36 * s, -0.12, 0.5); ch.lookAt(0.6 * s, -0.12, 2); head.add(ch); cheek.push(ch); }
  Object.assign(c.userData, { body, head, arms, legs, eyes, mouth, mats });
  return c;
}
const tmpC = new THREE.Color();
function tint(c, col, k){ for (const m of c.userData.mats) m.color.copy(m.userData.base).lerp(tmpC.set(col), k); }
// ポーズ: walk=歩行位相, fear=震え, fall=倒れ(0-1), cheer=腕上げ(0-1), slump=しょんぼり(0-1)
function pose(c, t, o = {}){
  const u = c.userData;
  const w = o.walk ?? null, bob = o.bob ?? 1;
  u.body.position.set(0, 0, 0); u.body.rotation.set(0, 0, 0); u.head.rotation.set(0, 0, 0);
  const idle = Math.sin(t * 3 + (o.seed || 0)) * 0.03 * bob;
  u.body.position.y = idle;
  let swing = 0;
  if (w !== null) { swing = Math.sin(w) * 0.7; u.body.position.y = Math.abs(Math.sin(w)) * 0.12; }
  u.arms[0].rotation.set(swing, 0, -0.18); u.arms[1].rotation.set(-swing, 0, 0.18);
  u.legs[0].rotation.x = -swing * 0.6; u.legs[1].rotation.x = swing * 0.6;
  if (o.fear) { u.body.position.x = Math.sin(t * 45 + (o.seed || 0)) * 0.04 * o.fear; u.arms[0].rotation.z = -0.9 * o.fear; u.arms[1].rotation.z = 0.9 * o.fear; u.arms[0].rotation.x = u.arms[1].rotation.x = -1.2 * o.fear; }
  if (o.cheer) { u.arms[0].rotation.z = -0.18 - 2.4 * o.cheer; u.arms[1].rotation.z = 0.18 + 2.4 * o.cheer; u.body.position.y += Math.abs(Math.sin(t * 9)) * 0.25 * o.cheer; }
  if (o.angry) { u.arms[0].rotation.z = -1.2; u.arms[1].rotation.z = 1.2; u.arms[0].rotation.x = u.arms[1].rotation.x = -0.4 + Math.sin(t * 20) * 0.3; u.body.position.x = Math.sin(t * 30) * 0.03; }
  if (o.throwArm) { u.arms[1].rotation.x = -2.6 * o.throwArm; }
  if (o.lunge) { u.body.rotation.x = 0.35 * o.lunge; u.arms[0].rotation.x = u.arms[1].rotation.x = -1.4 * o.lunge; }
  if (o.slump) { u.head.rotation.x = 0.5 * o.slump; u.body.rotation.x = 0.15 * o.slump; u.arms[0].rotation.z = -0.05; u.arms[1].rotation.z = 0.05; }
  if (o.crouch) { u.body.scale.y = 1 - 0.18 * o.crouch; } else u.body.scale.y = 1;
  if (o.fall) { u.body.rotation.z = -1.45 * o.fall; u.body.position.y = 0.25 * o.fall; u.body.position.x = 0.9 * o.fall; }
  const blink = (Math.sin(t * 1.7 + (o.seed || 0) * 3) > 0.985) || o.fall > 0.5 ? 0.1 : 1;
  for (const e of u.eyes) e.scale.y = 1.35 * blink * (o.fear ? 1.25 : 1);
  u.mouth.rotation.z = (o.fear || o.angry || o.slump || o.fall) ? 0 : Math.PI;
}

// 黒幕（フードの影。顔は見せない）
function makeBoss(){
  const g = new THREE.Group();
  const pts = [[0, 0], [1.25, 0], [1.1, 1.2], [0.9, 2.3], [0.75, 2.9], [0.55, 3.25], [0, 3.45]].map(([x, y]) => new THREE.Vector2(x, y));
  const mat = toon(0x15111a, { transparent: true });
  const cloak = mesh(new THREE.LatheGeometry(pts, 40), mat, { outline: 0.03 }); g.add(cloak);
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.45, 32), basic(0x000000, { transparent: true }));
  face.position.set(0, 2.75, 0.68); face.rotation.x = -0.15; g.add(face);
  const eyeM = basic(0xff2a3d, { transparent: true });
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.075, 12, 8), eyeM); e.position.set(0.17 * s, 2.8, 0.74); g.add(e); }
  const glow = new THREE.PointLight(0xff2a3d, 8, 6); glow.position.set(0, 2.6, 1.5); g.add(glow);
  g.userData = { mats: [mat, face.material, eyeM, cloak.children[1].material], glow };
  return g;
}
function bossFade(b, a){
  b.traverse(o => { if (o.material && o.material !== OUTLINE) { o.material.transparent = true; o.material.opacity = a; } });
  b.children.forEach(o => { if (o.children[1]) o.children[1].visible = a > 0.95; });
  b.userData.glow.intensity = 8 * a;
}

// 式神（オリジナルの金色のマスコット）
function makeShiki(){
  const g = new THREE.Group();
  const gold = toon(0xf5c542, { emissive: 0x5a3a00 });
  g.add(mesh(new THREE.SphereGeometry(0.42, 24, 18), gold));
  for (const s of [-1, 1]) {
    const ear = mesh(new THREE.ConeGeometry(0.13, 0.3, 12), gold, { outline: 0.05 }); ear.position.set(0.22 * s, 0.42, 0); ear.rotation.z = -0.3 * s; g.add(ear);
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.06, 10, 8), basic(0x15101a)); e.scale.set(1, 1.4, 0.6); e.position.set(0.14 * s, 0.05, 0.39); g.add(e);
    const wing = mesh(new THREE.SphereGeometry(0.25, 16, 8), toon(0xfff3c4), { outline: 0.05 }); wing.scale.set(1, 0.5, 0.12);
    const piv = new THREE.Group(); piv.position.set(0.38 * s, 0.1, -0.05); wing.position.x = 0.2 * s; piv.add(wing); g.add(piv);
    g.userData['w' + s] = piv;
  }
  const light = new THREE.PointLight(0xf5c542, 3, 4); light.position.set(0, 0, 0.8); g.add(light);
  return g;
}

function makeHouse(){
  const g = new THREE.Group();
  const wall = mesh(new THREE.BoxGeometry(2, 1.5, 1.6), toon(0x2f2b38), { outline: 0.03 }); wall.position.y = 0.75; g.add(wall);
  const roof = mesh(new THREE.ConeGeometry(1.65, 1, 4), toon(0x4a2330), { outline: 0.03 }); roof.position.y = 2; roof.rotation.y = Math.PI / 4; g.add(roof);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.45), basic(0xffc66b)); win.position.set(-0.45, 0.9, 0.81); g.add(win);
  const door = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.85), basic(0x15111a)); door.position.set(0.45, 0.43, 0.81); g.add(door);
  return g;
}

// エネルギーの糸（a→b、流れる光の粒つき）
function makeLink(a, b, color = 0xff2a3d){
  const mid = a.clone().lerp(b, 0.5); mid.y += 1.2;
  const curve = new THREE.QuadraticBezierCurve3(a, mid, b);
  const g = new THREE.Group();
  const tube = new THREE.Mesh(new THREE.TubeGeometry(curve, 40, 0.035, 6), basic(color, { transparent: true, opacity: 0.55 }));
  g.add(tube);
  const dots = [0, 1, 2].map(() => { const d = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 8), basic(color)); g.add(d); return d; });
  g.userData = { curve, dots, tube };
  return g;
}
function flowLink(l, t, color){
  l.userData.dots.forEach((d, i) => d.position.copy(l.userData.curve.getPoint(((t * 0.8) + i / 3) % 1)));
  if (color !== undefined) { l.userData.tube.material.color.set(color); l.userData.dots.forEach(d => d.material.color.set(color)); }
}

// 地面
const ground = new THREE.Mesh(new THREE.CircleGeometry(30, 64), toon(0x17141e));
ground.rotation.x = -Math.PI / 2; ground.receiveShadow = true; scene.add(ground);
const gridH = new THREE.GridHelper(60, 60, 0x3a1a26, 0x24161e); gridH.position.y = 0.005; scene.add(gridH);


// ---------- 画面座標 ----------
const ANCH = {};
window.ANCH = ANCH;
const vtmp = new THREE.Vector3();
function anchor(name, obj, off = [0, 0, 0]){
  if (obj.isVector3) vtmp.copy(obj); else obj.getWorldPosition(vtmp);
  vtmp.add(V(...off)).project(camera);
  ANCH[name] = [(vtmp.x + 1) / 2 * W, (1 - vtmp.y) / 2 * H];
}
const DIST = 1.95;   // 縦長画面なので、各カメラ位置を注視点から少し引く
function cam(px, py, pz, tx, ty, tz){
  camera.position.set(tx + (px - tx) * DIST, ty + (py - ty) * DIST, tz + (pz - tz) * DIST);
  camera.lookAt(tx, ty, tz); camera.updateMatrixWorld();
}

// ---------- 汎用 ----------
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const eOut = k => 1 - Math.pow(1 - clamp(k), 3);
const eInOut = k => { k = clamp(k); return k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
const eBack = k => { k = clamp(k); const c = 1.9; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
const prog = (t, a, d) => clamp((t - a) / d);
function domePulse(d, t, k = 1){ d.userData.mat.uniforms.uTime.value = t; d.userData.mat.uniforms.uPow.value = k * (0.85 + 0.15 * Math.sin(t * 4)); }


// ============================================================
//  最強の呪術師：登場物
// ============================================================
function glowTex(rgb){
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  const g = x.createRadialGradient(64, 64, 2, 64, 64, 64);
  g.addColorStop(0, `rgba(${rgb},1)`); g.addColorStop(0.35, `rgba(${rgb},0.45)`); g.addColorStop(1, `rgba(${rgb},0)`);
  x.fillStyle = g; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c);
}
const glowSprite = (tex, s) => { const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending })); sp.scale.set(s, s, 1); return sp; };
const TEX = { cyan: glowTex('120,220,255'), purple: glowTex('170,110,255'), gold: glowTex('255,220,120'), white: glowTex('255,255,255') };

const V = (x, y, z) => new THREE.Vector3(x, y, z);

// 主人公（オリジナル）
const hero = makeChar({ shirt: 0x1f2336, pants: 0x161a28, hair: 0x1a1622 });
scene.add(hero);

// ① 無下限：体を包む青い膜
const infMat = barrierMat(0x6fd3ff);
const inf = new THREE.Mesh(new THREE.SphereGeometry(1.55, 48, 32), infMat);
scene.add(inf);

// ② 六眼：目が光る
const eyeGlow = hero.userData.eyes.map(e => { const s = glowSprite(TEX.cyan, 0.5); s.position.copy(e.position).add(V(0, 0, 0.08)); hero.userData.head.add(s); return s; });
const eyeLight = new THREE.PointLight(0x7fd6ff, 0, 4); eyeLight.position.set(0, 0, 1); hero.userData.head.add(eyeLight);
const EYE_BASE = new THREE.Color(0x15101a), EYE_ON = new THREE.Color(0x8fe6ff);

// ③ 里香：背後の巨大な守護霊（オリジナルデザイン）
const spirit = new THREE.Group();
{
  const sm = toon(0x3b2f55, { emissive: 0x160b2a, transparent: true, opacity: 0.92 });
  const pts = [[0, 0], [0.4, 0.2], [1.3, 1.2], [1.5, 2.4], [1.2, 3.2], [0, 3.4]].map(([x, y]) => new THREE.Vector2(x, y));
  const body = mesh(new THREE.LatheGeometry(pts, 32), sm, { outline: 0.02 }); body.position.y = 0.4; spirit.add(body);
  const head = mesh(new THREE.SphereGeometry(1.05, 32, 24), sm); head.position.y = 4.4; spirit.add(head);
  for (const s of [-1, 1]) {
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8), basic(0xffffff)); e.scale.set(1, 0.6, 0.5); e.position.set(0.38 * s, 4.5, 0.95); spirit.add(e);
    const eg = glowSprite(TEX.purple, 0.9); eg.position.copy(e.position); spirit.add(eg);
    const hand = new THREE.Group(); hand.position.set(2.0 * s, 2.4, 0.6); spirit.add(hand);
    hand.add(mesh(new THREE.SphereGeometry(0.55, 20, 14), sm));
    for (let f = 0; f < 3; f++) { const cl = mesh(new THREE.ConeGeometry(0.12, 0.6, 8), toon(0xe8e0ff), { outline: 0.05 }); cl.position.set((f - 1) * 0.28, 0.55, 0.25); cl.rotation.x = -0.4; hand.add(cl); }
    spirit.userData['h' + s] = hand;
  }
  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.9, 0.05, 8, 48), basic(0xc9a0ff)); halo.position.y = 5.65; halo.rotation.x = Math.PI / 2; spirit.add(halo);
  const aura = glowSprite(TEX.purple, 7); aura.position.y = 2.8; aura.material.opacity = 0.6; spirit.add(aura);
  spirit.userData.mat = sm;
}
scene.add(spirit);

// ④ 雷：体のまわりを走る稲妻
const boltMat = basic(0xfff3a0, { transparent: true, blending: THREE.AdditiveBlending, depthWrite: false });
const boltMatW = basic(0xffd54a, { transparent: true, opacity: 0.35, blending: THREE.AdditiveBlending, depthWrite: false });
function boltGeo(a, b, seed, r, jag){
  let s = seed >>> 0; const rnd = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296 - 0.5; };
  const pts = []; const n = 9;
  for (let i = 0; i <= n; i++) { const p = a.clone().lerp(b, i / n); if (i && i < n) p.add(V(rnd() * jag, rnd() * jag, rnd() * jag)); pts.push(p); }
  return new THREE.TubeGeometry(new THREE.CatmullRomCurve3(pts, false, 'catmullrom', 0.1), 40, r, 5);
}
const bolts = Array.from({ length: 7 }, () => { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.BufferGeometry(), boltMat)); g.add(new THREE.Mesh(new THREE.BufferGeometry(), boltMatW)); scene.add(g); return g; });
let boltStep = -1;
function setBolt(g, a, b, seed, r = 0.025, jag = 0.35){
  g.children[0].geometry.dispose(); g.children[1].geometry.dispose();
  g.children[0].geometry = boltGeo(a, b, seed, r, jag); g.children[1].geometry = boltGeo(a, b, seed, r * 3, jag);
}
const boltLight = new THREE.PointLight(0xffe066, 0, 8); scene.add(boltLight);

// ⑤ 閉じない領域：地面に広がる紋
const domTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 1024; const x = c.getContext('2d');
  x.translate(512, 512); x.strokeStyle = 'rgba(255,200,90,0.95)'; x.fillStyle = 'rgba(255,200,90,0.9)';
  [500, 470, 330, 300, 160].forEach((r, i) => { x.lineWidth = i % 2 ? 4 : 10; x.beginPath(); x.arc(0, 0, r, 0, Math.PI * 2); x.stroke(); });
  for (let i = 0; i < 72; i++) { x.save(); x.rotate(i / 72 * Math.PI * 2); x.lineWidth = 6; x.beginPath(); x.moveTo(0, -470); x.lineTo(0, i % 6 ? -440 : -330); x.stroke(); x.restore(); }
  let s = 3; const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  for (let i = 0; i < 24; i++) { x.save(); x.rotate(i / 24 * Math.PI * 2); x.lineWidth = 7;
    x.beginPath(); x.moveTo(-14, -400); x.lineTo(14, -400); x.moveTo(0, -415 + r() * 10); x.lineTo(0, -385); x.moveTo(-10, -372); x.lineTo(10, -360); x.stroke(); x.restore(); }
  for (let i = 0; i < 6; i++) { x.save(); x.rotate(i / 6 * Math.PI * 2); x.lineWidth = 5; x.beginPath(); x.moveTo(0, -160); x.lineTo(0, -300); x.stroke(); x.restore(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
})();
const domain = new THREE.Mesh(new THREE.CircleGeometry(1, 96), new THREE.MeshBasicMaterial({ map: domTex, color: 0xff6a3a, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false }));
domain.rotation.x = -Math.PI / 2; domain.position.y = 0.03; scene.add(domain);

// ⑥ 天の逆鉾（オリジナル造形の槍）
const spear = new THREE.Group();
{
  const shaft = mesh(new THREE.CylinderGeometry(0.045, 0.045, 2.6, 10), toon(0x2a2230), { outline: 0.04 }); shaft.rotation.x = Math.PI / 2; spear.add(shaft);
  const gold = toon(0xf5c542, { emissive: 0x3a2600 });
  const tip = mesh(new THREE.ConeGeometry(0.11, 0.75, 4), gold, { outline: 0.05 }); tip.rotation.x = Math.PI / 2; tip.position.z = 1.65; spear.add(tip);
  for (const s of [-1, 1]) { const side = mesh(new THREE.ConeGeometry(0.07, 0.45, 4), gold, { outline: 0.05 }); side.position.set(0.16 * s, 0, 1.35); side.rotation.set(Math.PI / 2, 0, -0.5 * s); spear.add(side); }
  const guard = mesh(new THREE.TorusGeometry(0.14, 0.04, 8, 20), gold, { outline: 0.05 }); guard.position.z = 1.25; spear.add(guard);
  const sg = glowSprite(TEX.gold, 1.2); sg.position.z = 1.6; spear.add(sg); spear.userData.glow = sg;
}
hero.userData.arms[1].add(spear); spear.position.set(0, -0.62, 0.05);

// 呪霊（オリジナルの敵）
const enemy = new THREE.Group();
{
  const em = toon(0x5b3a8a);
  const body = mesh(new THREE.SphereGeometry(0.95, 32, 24), em); body.scale.set(1, 1.1, 0.95); body.position.y = 1.1; enemy.add(body);
  const eye = mesh(new THREE.SphereGeometry(0.4, 24, 16), toon(0xf6f1ff), { outline: 0.05 }); eye.position.set(0, 1.35, 0.72); enemy.add(eye);
  const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.17, 16, 12), basic(0x120a18)); pupil.position.set(0, 1.35, 1.08); enemy.add(pupil);
  for (const s of [-1, 1]) {
    const horn = mesh(new THREE.ConeGeometry(0.16, 0.6, 10), toon(0xd9c9ff), { outline: 0.05 }); horn.position.set(0.5 * s, 2.15, 0); horn.rotation.z = -0.4 * s; enemy.add(horn);
    const arm = mesh(new THREE.CapsuleGeometry(0.16, 0.5, 6, 10), em); arm.position.set(1.0 * s, 0.9, 0.1); arm.rotation.z = 0.6 * s; enemy.add(arm);
  }
  const mouth = new THREE.Mesh(new THREE.TorusGeometry(0.22, 0.04, 6, 20, Math.PI), basic(0x120a18)); mouth.position.set(0, 0.75, 0.86); enemy.add(mouth);
  enemy.userData = { mat: em, pupil };
}
scene.add(enemy);
const shots = [0, 1, 2].map(() => { const g = new THREE.Group(); g.add(new THREE.Mesh(new THREE.SphereGeometry(0.2, 16, 12), basic(0xd0a0ff))); g.add(glowSprite(TEX.purple, 1.3)); scene.add(g); return g; });

// 領域（ドーム）
function domeC(r, color){ const m = barrierMat(color); const d = new THREE.Mesh(new THREE.SphereGeometry(r, 64, 32, 0, Math.PI * 2, 0, Math.PI / 2), m); d.userData.mat = m; scene.add(d); return d; }
const myDome = domeC(2.8, 0x6fd3ff), enDome = domeC(2.8, 0x9b5cff);
const enShards = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(0.22), basic(0xb48cff), 40); scene.add(enShards);

// 拘束の輪
const binds = [0.55, 1.05, 1.55].map(y => { const m = new THREE.Mesh(new THREE.TorusGeometry(1, 0.06, 10, 48), basic(0xb48cff, { transparent: true })); m.position.y = y; m.rotation.x = Math.PI / 2; scene.add(m); return m; });

// 蒸気（オーバーヒート）
const steam = Array.from({ length: 10 }, () => { const s = glowSprite(TEX.white, 0.6); s.material.blending = THREE.NormalBlending; scene.add(s); return s; });

// ---------- 能力のON/OFF ----------
function powers(t, p){
  // p: {inf, eyes, spirit, bolt, domain, spear} それぞれ 0〜1
  const inf_ = p.inf || 0;
  inf.visible = inf_ > 0; inf.scale.setScalar(Math.max(0.001, eBack(inf_)));
  inf.position.copy(hero.position).add(V(0, 1.15, 0));
  infMat.uniforms.uTime.value = t; infMat.uniforms.uPow.value = 0.8 * clamp(inf_ * 2);
  const ey = p.eyes || 0;
  hero.userData.eyes.forEach(e => e.material.color.copy(EYE_BASE).lerp(EYE_ON, ey));
  eyeGlow.forEach(s => { s.visible = ey > 0; s.material.opacity = ey * (0.8 + 0.2 * Math.sin(t * 7)); });
  eyeLight.intensity = 3 * ey;
  const sp = p.spirit || 0;
  spirit.visible = sp > 0;
  spirit.position.set(hero.position.x, -4.5 * (1 - eOut(sp)) + Math.sin(t * 1.5) * 0.1, hero.position.z - 1.6);
  spirit.rotation.y = hero.rotation.y * 0.3;
  spirit.scale.setScalar(0.45 + 0.33 * eOut(sp));
  spirit.userData.mat.opacity = 0.92 * clamp(sp * 1.5);
  spirit.userData['h-1'].position.y = 2.4 + Math.sin(t * 2) * 0.15; spirit.userData['h1'].position.y = 2.4 + Math.sin(t * 2 + 1) * 0.15;
  const bo = p.bolt || 0;
  const step = Math.floor(t * 18);
  bolts.forEach((g, i) => {
    const on = bo > 0 && i < Math.ceil(7 * bo) && ((step + i) % 3 !== 0);
    g.visible = on;
    if (on && step !== boltStep) {
      const c = hero.position.clone().add(V(0, 1.1, 0));
      let s = step * 31 + i * 7; const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296 - 0.5; };
      const a = c.clone().add(V(r() * 0.8, r() * 1.4, r() * 0.8)), b = c.clone().add(V(r() * 3.2, r() * 2.6 + 0.3, r() * 2.2));
      setBolt(g, a, b, step * 13 + i);
    }
  });
  if (bo > 0) boltStep = step;
  boltLight.position.copy(hero.position).add(V(0, 1.4, 1)); boltLight.intensity = bo * (6 + 4 * Math.sin(t * 50));
  const dm = p.domain || 0;
  domain.visible = dm > 0; domain.scale.setScalar(0.001 + 7.5 * eOut(dm));
  domain.position.x = hero.position.x; domain.position.z = hero.position.z; domain.rotation.z = t * 0.3;
  domain.material.opacity = 0.85 * clamp(dm * 3);
  const spr = p.spear || 0;
  spear.visible = spr > 0; spear.scale.setScalar(Math.max(0.001, eBack(spr)));
  spear.userData.glow.material.opacity = 0.6 + 0.4 * Math.sin(t * 6);
}
const NONE = {};
const ALL = { inf: 1, eyes: 1, spirit: 1, bolt: 1, domain: 0, spear: 1 };

function hideExtras(){
  enemy.visible = false; shots.forEach(s => s.visible = false);
  myDome.visible = enDome.visible = enShards.visible = false;
  binds.forEach(b => b.visible = false); steam.forEach(s => s.visible = false);
}
function enemyIdle(t, x, z){
  enemy.visible = true; enemy.position.set(x, Math.sin(t * 3) * 0.12, z); enemy.rotation.set(0, -0.55, 0); enemy.scale.setScalar(0.85);
  enemy.userData.mat.color.set(0x5b3a8a); enemy.userData.mat.emissive.set(0x000000);
}

// ============================================================
//  シーンの動き
// ============================================================
const UPDATE = [
  // 0: フック（完成形をチラ見せ）
  (t, [c0, c1], sc) => {
    const k = t - sc.t0;
    hero.position.set(0, 0, 0); hero.rotation.y = Math.sin(k * 0.8) * 0.25;
    pose(hero, t, { cheer: prog(t, c1, 0.4) * 0.6 });
    powers(t, { inf: 1, eyes: 1, spirit: 1, bolt: 1, domain: eOut(prog(t, c1, 0.6)), spear: 1 });
    cam(Math.sin(k * 0.6) * 2.2, 2.6, 8.2 - k * 0.5, 0, 2.2, 0);
    anchor('hero', hero, [0, 3, 0]);
  },
  // 1: 無下限呪術
  (t, [c0, c1, c2], sc) => {
    hero.position.set(-1.3, 0, 0.2); hero.rotation.y = 0.55;
    enemyIdle(t, 2.3, -0.4);
    const hitT = c0 + 0.55, hit = t > hitT && t < c1 ? 1 - prog(t, hitT + 0.15, 0.6) : 0;
    pose(hero, t, { fear: hit * 0.5, seed: 1 });
    hero.userData.body.rotation.z = hit * 0.35;
    tint(hero, 0xff4040, hit * 0.5);
    powers(t, { inf: prog(t, c1, 0.5) });
    // 1発目：当たる
    const s0 = shots[0];
    if (t < c1) {
      const f = prog(t, c0 + 0.25, 0.3);
      s0.visible = f > 0 && f < 1;
      s0.position.lerpVectors(V(1.6, 1.4, -0.2), V(-1.2, 1.3, 0.2), f);
    } else {
      // 無限：近づくほど遅くなって止まる
      shots.forEach((s, i) => {
        const st = c2 + i * 0.25; if (t < st) { s.visible = false; return; }
        s.visible = true;
        const edge = -1.3 + 1.55 + 0.2, from = 1.6;
        const x = edge + (from - edge) * Math.exp(-(t - st) * 3.2);
        s.position.set(x, 1.6 + (i - 1) * 0.55, 0.2 - i * 0.1);
      });
    }
    cam(0.2, 3, 9.5 - (t - sc.t0) * 0.2, 0.3, 1.4, 0);
    anchor('hero', hero, [0, 3.2, 0]); anchor('enemy', enemy, [0, 2.9, 0]); anchor('shot', shots[0], [0, 0, 0]);
  },
  // 2: 六眼
  (t, [c0, c1, c2], sc) => {
    hero.position.set(0, 0, 0); hero.rotation.y = 0;
    const heat = t < c1 ? eOut(prog(t, c0 + 0.1, 1.2)) : 1 - prog(t, c1 + 0.2, 0.5);
    pose(hero, t, { fear: heat > 0.5 ? heat * 0.6 : 0, seed: 2 });
    hero.userData.head.rotation.z = heat > 0.5 ? Math.sin(t * 30) * 0.06 * heat : 0;
    tint(hero, 0xff3a3a, heat * 0.35);
    powers(t, { inf: 1, eyes: prog(t, c1, 0.35) });
    steam.forEach((s, i) => {
      s.visible = heat > 0.3;
      const ph = (t * 0.9 + i / 10) % 1;
      s.position.set(Math.sin(i * 2.3) * 0.5, 2.5 + ph * 1.4, Math.cos(i * 1.7) * 0.3);
      s.material.opacity = heat * (1 - ph) * 0.7; s.scale.setScalar(0.4 + ph * 0.8);
    });
    const zoom = eInOut(prog(t, c1 - 0.1, 0.5));
    cam(0, lerp(2.6, 2.2, zoom), lerp(7.5, 5.2, zoom), 0, lerp(1.6, 1.9, zoom), 0);
    anchor('hero', hero, [0, 3.1, 0]); anchor('eyes', V(0, 2.85, 0));
  },
  // 3: 里香
  (t, [c0, c1, c2], sc) => {
    hero.position.set(0, 0, 0.6); hero.rotation.y = 0;
    const tired = t < c1 ? prog(t, c0 + 0.3, 0.6) : 1 - prog(t, c1 + 0.4, 0.4);
    pose(hero, t, { slump: tired, cheer: t > c2 ? prog(t, c2, 0.3) * 0.4 : 0, seed: 3 });
    powers(t, { inf: 1, eyes: 1, spirit: prog(t, c1 + 0.1, 0.9) });
    cam(0, 3.4, 11 - (t - sc.t0) * 0.25, 0, 2.4, 0);
    anchor('hero', hero, [0, 3.2, 0]); anchor('spirit', spirit, [1.7, 3.2, 0]);
  },
  // 4: 雷
  (t, [c0, c1, c2], sc) => {
    hero.position.set(-1.5, 0, 0.2); hero.rotation.y = 0.9;
    enemyIdle(t, 2.0, -0.3);
    let o = { seed: 4 };
    if (t < c1) {
      const sl = prog(t, c0 + 0.2, 1.0); o.lunge = sl;
      hero.position.x = -1.5 + sl * 0.8;
      const dodge = eOut(prog(t, c0 + 0.6, 0.25)); enemy.position.z = -0.3 - dodge * 1.4; enemy.position.x = 2.0 + dodge * 0.4;
    }
    const strike = t >= c2 ? prog(t, c2 + 0.2, 0.1) : 0;
    if (t >= c2) { o.throwArm = 1 - prog(t, c2 + 0.6, 0.4); }
    pose(hero, t, o);
    powers(t, { inf: 1, eyes: 1, spirit: 1, bolt: t >= c1 ? 0.6 + 0.4 * prog(t, c1, 0.4) : 0 });
    // 必中の一撃
    const g = bolts[6];
    if (t >= c2 + 0.2 && t < c2 + 0.75) {
      g.visible = true;
      setBolt(g, hero.position.clone().add(V(0.6, 1.6, 0.2)), enemy.position.clone().add(V(0, 1.2, 0.3)), Math.floor(t * 30), 0.06, 0.6);
      const hitK = 1 - prog(t, c2 + 0.3, 0.6);
      enemy.userData.mat.emissive.set(0xffe066).multiplyScalar(hitK); enemy.position.x += Math.sin(t * 60) * 0.06 * hitK;
    }
    spirit.position.x = hero.position.x;
    cam(0.2, 3.2, 10 - (t - sc.t0) * 0.2, 0.3, 1.6, 0);
    anchor('hero', hero, [0, 3.1, 0]); anchor('enemy', enemy, [0, 2.9, 0]); anchor('enemyTop', enemy, [0, 3.6, 0]);
  },
  // 5: 閉じない領域
  (t, [c0, c1, c2], sc) => {
    hero.position.set(-2.2, 0, 0.6); hero.rotation.y = 0.6;
    enemyIdle(t, 2.6, -0.6);
    pose(hero, t, { lunge: t < c1 ? 0.3 + Math.sin(t * 8) * 0.1 : 0, cheer: t >= c1 ? 0.35 : 0, seed: 5 });
    const push = Math.sin(t * 9) * 0.06;
    myDome.visible = t < c1 + 0.3;
    myDome.position.set(-2.2, 0, 0.6); myDome.scale.setScalar(Math.max(0.001, (1 + push) * (t < c1 ? eBack(prog(t, sc.t0, 0.4)) : 1 - prog(t, c1, 0.3))));
    myDome.userData.mat.uniforms.uTime.value = t; myDome.userData.mat.uniforms.uPow.value = 1;
    const crack = prog(t, c2 + 0.5, 0.6);
    enDome.visible = crack < 1;
    enDome.position.set(2.6, 0, -0.6);
    enDome.scale.setScalar(Math.max(0.001, (1 - push) * eBack(prog(t, sc.t0, 0.4)) * (1 - crack)));
    enDome.userData.mat.uniforms.uTime.value = t; enDome.userData.mat.uniforms.uPow.value = t > c2 + 0.2 ? (Math.floor(t * 20) % 2 ? 1.4 : 0.3) : 1;
    // 破片
    enShards.visible = crack > 0 && crack < 1;
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    for (let i = 0; i < 40; i++) {
      const a = i * 2.4, k = crack, r0 = 2.8;
      e.set(t * 4 + i, t * 3, 0); q.setFromEuler(e);
      const dir = V(Math.cos(a) * Math.sin(i), Math.abs(Math.cos(i * 1.3)), Math.sin(a) * Math.sin(i)).normalize();
      m4.compose(V(2.6, 0, -0.6).add(dir.multiplyScalar(r0 + k * 3)).add(V(0, -k * k * 3, 0)), q, V(1, 1, 1).multiplyScalar(1 - k));
      enShards.setMatrixAt(i, m4);
    }
    enShards.instanceMatrix.needsUpdate = true;
    powers(t, { inf: 1, eyes: 1, spirit: 1, bolt: 0.3, domain: t >= c1 ? prog(t, c1 + 0.1, 0.9) : 0 });
    cam(0, 5.2, 12.5 - (t - sc.t0) * 0.2, 0.2, 1.2, 0);
    anchor('edome', V(2.6, 3.3, -0.6)); anchor('mydom', t < c1 ? V(-2.2, 3.4, 0.6) : V(-2.2, 0, 3.0)); anchor('clash', V(0.2, 3.3, 0));
  },
  // 6: 天の逆鉾
  (t, [c0, c1, c2], sc) => {
    hero.position.set(-1.2, 0, 0.3); hero.rotation.y = 0.7;
    enemyIdle(t, 2.3, -0.5);
    const stab = prog(t, c2 + 0.25, 0.2), back = prog(t, c2 + 0.9, 0.4);
    const o = { seed: 6 };
    if (t < c2) o.fear = t > c0 + 0.3 ? 0.5 : 0;
    else { o.lunge = stab * (1 - back); o.throwArm = stab * (1 - back) * 0.6; }
    pose(hero, t, o);
    powers(t, { inf: 1, eyes: 1, spirit: 1, bolt: 0.3, spear: prog(t, c1 + 0.1, 0.4) });
    const tight = eOut(prog(t, c0 + 0.2, 0.6)), brk = prog(t, c2 + 0.4, 0.5);
    binds.forEach((b, i) => {
      b.visible = t > c0 + 0.2 && brk < 1;
      const r = lerp(1.7, 0.7, tight) * (1 + brk * 1.5);
      b.scale.set(r, r, 1); b.position.set(hero.position.x, [0.55, 1.05, 1.55][i] + brk * (i - 1) * 0.5, hero.position.z);
      b.rotation.z = t * (i % 2 ? 2 : -2); b.material.opacity = 1 - brk;
    });
    cam(0.2, 3.2, 9.5 - (t - sc.t0) * 0.2, 0.3, 1.5, 0);
    anchor('hero', hero, [0, 3.2, 0]); anchor('enemy', enemy, [0, 2.9, 0]); anchor('bind', V(hero.position.x, 2.4, hero.position.z));
    const tip = new THREE.Vector3(); spear.children[1].getWorldPosition(tip); anchor('spear', tip.add(V(0, 0.6, 0)));
  },
  // 7: 完成
  (t, [c0, c1, c2, c3], sc) => {
    const k = t - sc.t0;
    hero.position.set(0, 0, 0); hero.rotation.y = 0;
    pose(hero, t, { cheer: t >= c2 ? prog(t, c2, 0.4) : 0.25, seed: 7 });
    powers(t, { inf: 1, eyes: 1, spirit: 1, bolt: 1, domain: 1, spear: 1 });
    const ang = Math.sin(k * 0.6) * 0.75;
    cam(Math.sin(ang) * 6.5, 3.4, Math.cos(ang) * 6.5 + 2.5, 0, 2.3, 0);
    anchor('hero', hero, [0, 3.2, 0]);
  },
];

window.render3D = (t, sc) => {
  hideExtras(); tint(hero, 0xffffff, 0); hero.userData.body.rotation.set(0, 0, 0); hero.userData.head.rotation.z = 0;
  bolts.forEach(b => b.visible = false);
  for (const k in ANCH) delete ANCH[k];
  UPDATE[sc.id](t, sc.cues, sc);
  renderer.render(scene, camera);
  return glc;
};
window.ready3d = true;
