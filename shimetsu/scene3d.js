// ============================================================
//  3Dステージ（three.js / トゥーン調）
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

// ---------- 日本のジオラマ ----------
const ISL = window.ISLANDS;
const mp = (lo, la) => [(lo - 137.7) * 0.82 * 0.55, -(la - 38.3) * 0.55];
function makeMap(dotColor){
  const g = new THREE.Group();
  const landM = toon(0x2b2735);
  for (const isl of ISL) {
    const sh = new THREE.Shape(isl.map(([lo, la]) => { const [x, z] = mp(lo, la); return new THREE.Vector2(x, -z); }));
    const geo = new THREE.ExtrudeGeometry(sh, { depth: 0.25, bevelEnabled: true, bevelSize: 0.05, bevelThickness: 0.05, bevelSegments: 2 });
    geo.rotateX(-Math.PI / 2);
    g.add(mesh(geo, landM, { outline: 0.0 }));
  }
  // 1000人の点
  const inside = (x, z) => ISL.some(isl => {
    let ins = false; const P = isl.map(([lo, la]) => mp(lo, la));
    for (let i = 0, j = P.length - 1; i < P.length; j = i++) {
      const [xi, zi] = P[i], [xj, zj] = P[j];
      if ((zi > z) !== (zj > z) && x < (xj - xi) * (z - zi) / (zj - zi) + xi) ins = !ins;
    }
    return ins;
  });
  let s = 7; const r = () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
  const pts = [];
  while (pts.length < 1000) { const x = -4.5 + r() * 9, z = -4.5 + r() * 9; if (inside(x, z)) pts.push([x, z, r()]); }
  const dots = new THREE.InstancedMesh(new THREE.SphereGeometry(0.045, 8, 6), basic(0xffffff), 1000);
  const m4 = new THREE.Matrix4(), col = new THREE.Color();
  pts.forEach(([x, z, q], i) => { m4.makeTranslation(x, 0.35, z); dots.setMatrixAt(i, m4); dots.setColorAt(i, col.set(q < 0.15 ? 0xf5c542 : dotColor)); });
  g.add(dots);
  const DOMES = [[139.75, 35.68], [139.45, 35.88], [140.87, 38.27], [130.65, 31.59], [135.77, 35.0], [141.35, 43.06], [136.9, 35.18], [132.46, 34.4], [139.03, 37.9], [130.4, 33.6]];
  const domes = DOMES.map(([lo, la]) => { const [x, z] = mp(lo, la); const d = makeDome(0.38); d.position.set(x, 0.3, z); g.add(d); return d; });
  g.userData = { dots, domes, pts };
  return g;
}

// ============================================================
//  シーンごとのセット
// ============================================================
const sets = [];
function newSet(){ const g = new THREE.Group(); g.visible = false; scene.add(g); sets.push(g); return g; }
const V = (x, y, z) => new THREE.Vector3(x, y, z);

// S0 冒頭フック
const S0 = newSet();
const boss0 = makeBoss(); S0.add(boss0);
const domes0 = [[-3.4, -3], [0, -4.5], [3.4, -3]].map(([x, z]) => { const d = makeDome(1.5); d.position.set(x, 0, z); S0.add(d); return d; });
const links0 = domes0.map(d => { const l = makeLink(V(0, 2.5, -1), d.position.clone().add(V(0, 1.5, 0))); S0.add(l); return l; });
const shards0 = new THREE.InstancedMesh(new THREE.TetrahedronGeometry(0.18), basic(0x2a1020), 40); S0.add(shards0);

// S1 / S8 ジオラマ
const S1 = newSet(); const map1 = makeMap(0xffd9a8); S1.add(map1);
const S8 = newSet(); const map8 = makeMap(0xff7a86); S8.add(map8);

// S2 家から出ない
const S2 = newSet();
const houses2 = [-3.3, 0, 3.3].map(x => { const h = makeHouse(); h.position.set(x, 0, 0); S2.add(h); return h; });
const ppl2 = [0xe8e4dc, 0x9fc6e8, 0xf0b6c8].map((c, i) => { const p = makeChar({ shirt: c, hairStyle: i === 2 ? 1 : 0, hair: [0x2b2230, 0x5a3a28, 0x1d1a2a][i] }); p.scale.setScalar(0.62); S2.add(p); return p; });
const dome2 = makeDome(2.6); dome2.position.set(0, 0, -6); S2.add(dome2);

// S3 隠れる
const S3 = newSet();
const dome3 = makeDome(5.5); dome3.position.set(0, 0, -1.5); S3.add(dome3);
const f3 = [makeChar({ shirt: 0xe07a5f }), makeChar({ shirt: 0x81b29a, hair: 0x5a3a28 })]; f3.forEach(p => { p.scale.setScalar(0.7); S3.add(p); });
const wall3 = mesh(new THREE.BoxGeometry(0.7, 1.9, 1.4), toon(0x3b3745), { outline: 0.03 }); wall3.position.set(1.4, 0.95, 0.4); S3.add(wall3);
const hider3 = makeChar({ shirt: 0xf2cc8f, hairStyle: 1 }); hider3.scale.setScalar(0.62); S3.add(hider3);

// S4 戦う理由
const S4 = newSet();
const a4 = makeChar({ shirt: 0xe07a5f }), b4 = makeChar({ shirt: 0x9fc6e8, hair: 0x5a3a28 });
[a4, b4].forEach(p => { p.scale.setScalar(0.8); S4.add(p); });
const sorc4 = makeChar({ shirt: 0x24304a, pants: 0x1a2236 }), civ4 = makeChar({ shirt: 0xf2cc8f, hairStyle: 1, hair: 0x5a3a28 });
[sorc4, civ4].forEach(p => { p.scale.setScalar(0.85); S4.add(p); });
const peds4 = [-1.9, 1.9].map(x => { const p = mesh(new THREE.CylinderGeometry(1, 1.1, 0.35, 40), toon(0x2b2735), { outline: 0.02 }); p.position.set(x, 0.17, 0); S4.add(p); return p; });
const aura4 = new THREE.Sprite(new THREE.SpriteMaterial({ map: (() => {
  const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d');
  const gr = x.createRadialGradient(64, 64, 4, 64, 64, 64); gr.addColorStop(0, 'rgba(180,110,255,0.9)'); gr.addColorStop(1, 'rgba(120,60,255,0)');
  x.fillStyle = gr; x.fillRect(0, 0, 128, 128); return new THREE.CanvasTexture(c); })(), transparent: true, depthWrite: false, blending: THREE.AdditiveBlending }));
aura4.scale.set(3.6, 4.2, 1); S4.add(aura4);
const auraL4 = new THREE.PointLight(0xa05aff, 12, 6); S4.add(auraL4);

// S5 外から助け
const S5 = newSet();
const dome5 = makeDome(6.5); dome5.position.set(5.2, 0, -1.5); S5.add(dome5);
const in5 = [makeChar({ shirt: 0xe07a5f }), makeChar({ shirt: 0x81b29a, hairStyle: 1 })]; in5.forEach(p => { p.scale.setScalar(0.65); S5.add(p); });
const resc5 = makeChar({ shirt: 0x7fd6ff, hair: 0x3a2a20 }); resc5.scale.setScalar(0.75); S5.add(resc5);

// S6 ルール追加
const S6 = newSet();
const ch6 = makeChar({ shirt: 0xe07a5f }); ch6.scale.setScalar(0.85); S6.add(ch6);
const coin6 = mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.1, 40), toon(0xf5c542, { emissive: 0x4a3000 }), { outline: 0.05 }); S6.add(coin6);

// S7 運営プログラム
const S7 = newSet();
const boss7 = makeBoss(); S7.add(boss7);
const domes7 = [[-3.4, 1.4], [0, 2.4], [3.4, 1.4]].map(([x, z]) => { const d = makeDome(1.3); d.position.set(x, 0, z); S7.add(d); return d; });
const scrC = document.createElement('canvas'); scrC.width = 512; scrC.height = 256;
const scrT = new THREE.CanvasTexture(scrC); scrT.colorSpace = THREE.SRGBColorSpace;
const term7 = new THREE.Group();
term7.add(mesh(new THREE.BoxGeometry(2.8, 1.6, 0.25), toon(0x1a1d24), { outline: 0.03 }));
const scr = new THREE.Mesh(new THREE.PlaneGeometry(2.55, 1.35), new THREE.MeshBasicMaterial({ map: scrT })); scr.position.z = 0.13; term7.add(scr);
const stand = mesh(new THREE.CylinderGeometry(0.12, 0.12, 1.2, 12), toon(0x2a2e38)); stand.position.y = -1.3; term7.add(stand);
const baseS = mesh(new THREE.CylinderGeometry(0.6, 0.7, 0.15, 24), toon(0x2a2e38)); baseS.position.y = -1.9; term7.add(baseS);
const termL = new THREE.PointLight(0x7fd6ff, 10, 6); termL.position.set(0, 0, 1.4); term7.add(termL);
S7.add(term7);
const links7 = domes7.map(d => { const l = makeLink(V(0, 1.2, -1.2), d.position.clone().add(V(0, 1.3, 0))); S7.add(l); return l; });
const shiki7 = domes7.map(() => { const s = makeShiki(); S7.add(s); return s; });

// ---------- 画面座標 ----------
const ANCH = {};
window.ANCH = ANCH;
const vtmp = new THREE.Vector3();
function anchor(name, obj, off = [0, 0, 0]){
  if (obj.isVector3) vtmp.copy(obj); else obj.getWorldPosition(vtmp);
  vtmp.add(V(...off)).project(camera);
  ANCH[name] = [(vtmp.x + 1) / 2 * W, (1 - vtmp.y) / 2 * H];
}
const DIST = 1.45;   // 縦長画面なので、各カメラ位置を注視点から少し引く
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
//  シーンの動き
// ============================================================
const UPDATE = [
  // 0: 黒幕を倒しても終わらない
  (t, [c0, c1, c2], sc) => {
    const slashT = c0 + 0.45, gone = prog(t, slashT + 0.15, 0.55);
    cam(0, 3.4 + (t - sc.t0) * 0.05, 11.5 - (t - sc.t0) * 0.35, 0, 2.0, -1.5);
    boss0.position.set(0, -gone * 1.2, 0); boss0.rotation.z = gone * 0.15; boss0.visible = gone < 1;
    if (gone > 0) boss0.position.x = Math.sin(t * 70) * 0.06 * (1 - gone);
    bossFade(boss0, 1 - gone);
    // 破片
    const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e = new THREE.Euler();
    shards0.visible = gone > 0 && gone < 1;
    for (let i = 0; i < 40; i++) {
      const a = i * 2.4, sp = 1.5 + (i % 7) * 0.5, k = gone;
      e.set(t * 5 + i, t * 3, 0); q.setFromEuler(e);
      m4.compose(V(Math.cos(a) * sp * k, 1.8 + Math.sin(i) * 1.2 + k * 2 - k * k * 3, Math.sin(a) * sp * k * 0.6 + 0.5), q, V(1, 1, 1).multiplyScalar(1 - k));
      shards0.setMatrixAt(i, m4);
    }
    shards0.instanceMatrix.needsUpdate = true;
    domes0.forEach((d, i) => domePulse(d, t + i, t > c1 ? 1.4 : 1));
    links0.forEach(l => { l.visible = t > c1; flowLink(l, t * 1.6); });
    anchor('boss', boss0, [0, -0.5, 0]);
    anchor('slashA', V(-2.2, 4.2, 0)); anchor('slashB', V(2.2, 0.4, 0));
    anchor('core', V(0, 2.6, -1));
  },
  // 1: 1000人と10の結界
  (t, [c0, c1], sc) => {
    const k = t - sc.t0;
    cam(Math.sin(k * 0.15) * 1.2, 13.5, 6.5 - k * 0.15, 0.2, 0, 0.6);
    const dotK = prog(t, c0 + 0.2, 1.6), domeK = prog(t, c1 + 0.05, 1.2);
    map1.userData.dots.count = Math.floor(1000 * eOut(dotK));
    map1.userData.domes.forEach((d, i) => { const s = eBack(clamp(domeK * 10 - i)); d.scale.setScalar(Math.max(0.001, s)); domePulse(d, t + i); });
  },
  // 2: 誰も家から出てこない
  (t, [c0, c1, c2], sc) => {
    cam(0, 4.6, 12 - (t - sc.t0) * 0.25, 0, 1.2, -1.8);
    const fear = t < c1 + 0.4 ? 1 : 0;
    const walk = eInOut(prog(t, c1 + 0.4, 1.0));
    const dK = eBack(prog(t, c1, 0.5)); dome2.scale.setScalar(Math.max(0.001, dK)); domePulse(dome2, t);
    ppl2.forEach((p, i) => {
      const hx = [-3.3, 0, 3.3][i];
      if (i < 2) {
        p.position.set(lerp(hx, i ? 0.8 : -0.8, walk), 0, lerp(1.3, -5.2, walk));
        p.rotation.y = walk > 0 && walk < 1 ? Math.atan2((i ? 0.8 : -0.8) - hx, -6.5) : (walk >= 1 ? Math.PI : 0);
        pose(p, t, walk > 0 && walk < 1 ? { walk: t * 14 } : { fear: fear, seed: i });
      } else {
        const out = prog(t, c2, 0.5);
        p.position.set(hx, 0, 1.3); p.rotation.y = 0;
        pose(p, t, { fear: out ? 0 : 1, fall: eOut(out), seed: i });
        tint(p, 0x55525c, out * 0.85);
      }
    });
    houses2.forEach((h, i) => { h.position.x = [-3.3, 0, 3.3][i] + (fear ? Math.sin(t * 40 + i) * 0.03 : 0); });
    anchor('dome', V(0, 3.2, -6)); anchor('stay', ppl2[2], [0, 1.9, 0]);
  },
  // 3: 隠れるやつ
  (t, [c0, c1, c2], sc) => {
    cam(0, 3.4, 10.5 - (t - sc.t0) * 0.2, 0.3, 1.1, -0.5);
    domePulse(dome3, t);
    f3[0].position.set(-2.6, 0, 0.6); f3[0].rotation.y = 1.2; pose(f3[0], t, { lunge: (Math.sin(t * 6) + 1) * 0.3, seed: 1 });
    f3[1].position.set(-1.2, 0, 0.6); f3[1].rotation.y = -1.2; pose(f3[1], t, { lunge: (Math.sin(t * 6 + 2) + 1) * 0.3, seed: 2 });
    const out = prog(t, c2, 0.4);
    hider3.position.set(2.15 + Math.sin(t * 2.5) * 0.12, 0, 0.1); hider3.rotation.y = -0.5;
    pose(hider3, t, { crouch: 1, fear: out ? 0 : 0.4, fall: out ? eOut(out) * 0.0 : 0, slump: out, seed: 3 });
    tint(hider3, 0x55525c, out * 0.85);
    anchor('hider', hider3, [0, 1.75, 0]);
  },
  // 4: 戦う理由 → 点数
  (t, [c0, c1, c2], sc) => {
    const two = t >= c2;
    [a4, b4].forEach(p => p.visible = !two);
    [sorc4, civ4, aura4, ...peds4].forEach(p => p.visible = two); auraL4.visible = two;
    if (!two) {
      cam(0, 3, 9.5 - (t - sc.t0) * 0.3, 0, 1.3, 0);
      const lunge = eOut(prog(t, c1 + 0.15, 0.25)), hit = prog(t, c1 + 0.38, 0.45);
      a4.position.set(lerp(-1.8, -0.3, lunge), 0, 0); a4.rotation.y = Math.PI / 2; pose(a4, t, { lunge, seed: 1 });
      b4.position.set(1.8, 0, 0); b4.rotation.y = -Math.PI / 2; pose(b4, t, { fall: eOut(hit), fear: t < c1 ? 0.3 : 0, seed: 2 });
      b4.rotation.z = 0; tint(b4, 0x55525c, hit * 0.8);
      anchor('mid', V(0, 2.6, 0)); anchor('a4', a4, [0, 2.3, 0]);
    } else {
      cam(0, 3.2, 10.5 - (t - c2) * 0.3, 0, 1.6, 0);
      const k1 = eBack(prog(t, c2, 0.4)), k2 = eBack(prog(t, c2 + 0.4, 0.4));
      sorc4.position.set(-1.9, 0.35, 0); sorc4.scale.setScalar(0.85 * Math.max(0.001, k1)); pose(sorc4, t, { seed: 1 });
      civ4.position.set(1.9, 0.35, 0); civ4.scale.setScalar(0.85 * Math.max(0.001, k2)); pose(civ4, t, { seed: 2 });
      aura4.position.set(-1.9, 1.6, -0.3); aura4.material.opacity = k1 * (0.75 + 0.25 * Math.sin(t * 6));
      auraL4.position.set(-1.9, 1.8, 1.2); auraL4.intensity = 12 * k1;
      anchor('sorc', sorc4, [0, 2.75, 0]); anchor('civ', civ4, [0, 2.75, 0]);
      anchor('sorcF', V(-1.9, -0.2, 0.8)); anchor('civF', V(1.9, -0.2, 0.8));
    }
  },
  // 5: 外から助けが来る
  (t, [c0, c1], sc) => {
    cam(0.5, 3.4, 11.5 - (t - sc.t0) * 0.2, 0.5, 1.2, -0.5);
    domePulse(dome5, t);
    in5[0].position.set(3.2, 0, 0.3); in5[0].rotation.y = -0.6; pose(in5[0], t, { seed: 1 });
    in5[1].position.set(4.6, 0, -1.2); in5[1].rotation.y = -0.4; pose(in5[1], t, { seed: 2 });
    tint(in5[0], 0xff4a5a, 0.35); tint(in5[1], 0xff4a5a, 0.35);
    const wk = prog(t, c0 + 0.2, c1 - c0 + 0.1);
    const x = lerp(-4.6, 0.4, eInOut(wk));
    resc5.position.set(x, 0, 0.8); resc5.rotation.y = Math.PI / 2 * 0.85;
    const crossed = x > -1.25;
    pose(resc5, t, wk > 0 && wk < 1 ? { walk: t * 13 } : { fear: crossed ? 0.6 : 0, seed: 3 });
    tint(resc5, 0xff2a3d, crossed ? 0.6 : 0);
    ANCH.crossed = crossed;
    anchor('resc', resc5, [0, 2.1, 0]); anchor('outside', V(-3.6, 4.4, 0)); anchor('inside', V(3.8, 4.4, 0));
  },
  // 6: ルール追加
  (t, [c0, c1, c2], sc) => {
    cam(1.2, 3, 10.5, 1.2, 1.4, 0);
    const rejT = window.capEnd(6, 2) - 0.45;
    ch6.position.set(-1.9, 0, 0.6); ch6.rotation.y = 0.45;
    const throwK = prog(t, c1 + 0.05, 0.3);
    const o = { seed: 1 };
    if (t < c1) o.angry = 1;
    else if (t < c2) { o.throwArm = 1 - prog(t, c1 + 0.35, 0.4) ; }
    else if (t < rejT) o.cheer = prog(t, c2, 0.3);
    else o.slump = prog(t, rejT, 0.3);
    pose(ch6, t, o);
    tint(ch6, 0x6a7bd0, t >= rejT ? prog(t, rejT, 0.4) * 0.45 : 0);
    // コイン：手元から右のパネルへ飛ぶ
    const fly = prog(t, c1 + 0.2, 0.6);
    coin6.visible = t >= c1 && fly < 1;
    const p0 = V(-1.3, 2.4, 0.8), p1 = V(2.0, 2.1, 0.6);
    coin6.position.lerpVectors(p0, p1, eInOut(fly)); coin6.position.y += Math.sin(fly * Math.PI) * 1.4;
    coin6.rotation.set(Math.PI / 2, t * 8, 0);
    anchor('ch6', ch6, [0, 2.45, 0]);
  },
  // 7: 運営はプログラム、窓口は式神
  (t, [c0, c1, c2, c3], sc) => {
    cam(0, 4.6, 13 - (t - sc.t0) * 0.15, 0, 1.6, -0.5);
    const prg = t >= c1;
    const bk = eInOut(prog(t, c1, 0.6));
    const gone = prog(t, c3 + 0.3, 0.6);
    boss7.position.set(0, -gone * 1.2, lerp(-1.6, -5.5, bk)); boss7.scale.setScalar(lerp(1, 1.15, bk));
    boss7.visible = gone < 1; bossFade(boss7, 1 - gone);
    const tk = eBack(prog(t, c1, 0.45));
    term7.visible = prg; term7.position.set(0, 2.1, -0.6); term7.scale.setScalar(Math.max(0.001, tk));
    // 画面の表示
    const x = scrC.getContext('2d');
    x.fillStyle = '#04141a'; x.fillRect(0, 0, 512, 256);
    x.strokeStyle = '#7fd6ff33'; for (let i = 0; i < 256; i += 8) { x.beginPath(); x.moveTo(0, i); x.lineTo(512, i); x.stroke(); }
    x.font = "900 58px 'Noto Sans JP'"; x.fillStyle = '#7fd6ff'; x.textAlign = 'center'; x.textBaseline = 'middle';
    x.fillText('運営プログラム', 256, 100);
    x.font = "900 38px 'Noto Sans JP'"; x.fillStyle = Math.floor(t * 2) % 2 ? '#4ee08a' : '#2a8a55'; x.fillText('● 稼働中', 256, 180);
    scrT.needsUpdate = true;
    termL.intensity = 10 * tk;
    domes7.forEach((d, i) => domePulse(d, t + i));
    links7.forEach((l, i) => {
      const src = prg ? V(0, 1.4, -0.6) : V(0, 2.5, -1.2);
      const dst = domes7[i].position.clone().add(V(0, 1.3, 0));
      const mid = src.clone().lerp(dst, 0.5); mid.y += 1.0;
      l.userData.curve.v0.copy(src); l.userData.curve.v1.copy(mid); l.userData.curve.v2.copy(dst);
      l.remove(l.userData.tube); l.userData.tube.geometry.dispose();
      l.userData.tube = new THREE.Mesh(new THREE.TubeGeometry(l.userData.curve, 30, 0.035, 6), l.userData.tube.material); l.add(l.userData.tube);
      flowLink(l, t * 1.4 + i * 0.2, prg ? 0x7fd6ff : 0xff2a3d);
    });
    shiki7.forEach((s, i) => {
      const k = eBack(prog(t, c2 + i * 0.15, 0.4));
      s.visible = t >= c2; s.scale.setScalar(Math.max(0.001, k) * 0.85);
      const d = domes7[i].position;
      s.position.set(d.x, 2.15 + Math.sin(t * 4 + i) * 0.15, d.z + 0.3);
      s.rotation.y = Math.sin(t * 2 + i) * 0.3;
      s.userData['w-1'].rotation.y = Math.sin(t * 22 + i) * 0.6; s.userData['w1'].rotation.y = -Math.sin(t * 22 + i) * 0.6;
    });
    anchor('boss', boss7, [0, -0.4, 0]); anchor('shiki', V(0, 1.2, 3.4));
    anchor('slashA', boss7.position.clone().add(V(-2, 4, 0))); anchor('slashB', boss7.position.clone().add(V(2, 0.4, 0)));
  },
  // 8: 完成
  (t, [c0, c1, c2], sc) => {
    const k = t - sc.t0;
    cam(Math.sin(k * 0.3) * 4, 12 - k * 0.2, 7 + Math.cos(k * 0.3) * 1.5, 0.2, 0, 0.4);
    map8.userData.dots.count = 1000;
    map8.userData.domes.forEach((d, i) => { d.scale.setScalar(1); domePulse(d, t + i, 1.5); });
  },
];

const SET_OF = [S0, S1, S2, S3, S4, S5, S6, S7, S8];
window.render3D = (t, sc) => {
  SET_OF.forEach((g, i) => g.visible = i === sc.id);
  ground.visible = gridH.visible = sc.id !== 1 && sc.id !== 8;
  for (const k in ANCH) delete ANCH[k];
  UPDATE[sc.id](t, sc.cues, sc);
  renderer.render(scene, camera);
  return glc;
};
window.ready3d = true;
