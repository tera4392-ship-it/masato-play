// ============================================================
//  3Dステージ（three.js / トゥーン調）― POV: Inumaki's Cursed Speech
//  window.render3D(t, id) で、その時刻の3D絵を描いた canvas を返す（背景は透明）。
//  字幕・記号・衝撃波は index.html 側の2Dで重ねる。位置は window.ANCH[name]（画面座標）。
//  キャラはすべてオリジナルのデフォルメ造形（高い襟・淡い髪・口元の紋様）。
// ============================================================
import * as THREE from './vendor/three.module.js';

const W = 1080, H = 1920;
const T = window.T, ZIP_UP = window.ZIP_UP, DURATION = window.DURATION;
const glc = document.createElement('canvas'); glc.width = W; glc.height = H;
const renderer = new THREE.WebGLRenderer({ canvas: glc, alpha: true, antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H, false); renderer.setClearColor(0x000000, 0);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(40, W / H, 0.05, 400);
camera.setViewOffset(W, H, 0, 60, W, H);

// ---------- 光 ----------
scene.add(new THREE.HemisphereLight(0xffffff, 0x8a7a70, 1.6));
const key = new THREE.DirectionalLight(0xfff4e6, 2.4);
key.position.set(6, 12, 8); key.castShadow = true; key.shadow.mapSize.set(1024, 1024);
Object.assign(key.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 50 });
scene.add(key); scene.add(key.target);
const curseLight = new THREE.PointLight(0xb44dff, 0, 4, 2); scene.add(curseLight);

// ---------- 材質 ----------
const grad = (() => { const d = new Uint8Array([90, 90, 90, 255, 175, 175, 175, 255, 255, 255, 255, 255]); const tx = new THREE.DataTexture(d, 3, 1); tx.minFilter = tx.magFilter = THREE.NearestFilter; tx.needsUpdate = true; return tx; })();
const toon = (c, extra = {}) => new THREE.MeshToonMaterial({ color: c, gradientMap: grad, ...extra });
const OUTLINE = new THREE.MeshBasicMaterial({ color: 0x15111a, side: THREE.BackSide });
const basic = (c, extra = {}) => new THREE.MeshBasicMaterial({ color: c, ...extra });
function mesh(geo, mat, { outline = 0.05, shadow = true } = {}){
  const g = new THREE.Group();
  const m = new THREE.Mesh(geo, mat); m.castShadow = shadow; m.receiveShadow = shadow; g.add(m);
  if (outline) { const o = new THREE.Mesh(geo, OUTLINE); o.scale.setScalar(1 + outline); g.add(o); }
  g.userData.main = m; return g;
}
function box(w, h, d, c, opt){ return mesh(new THREE.BoxGeometry(w, h, d), toon(c), { outline: 0.02, ...opt }); }
function canvasTex(w, h, draw){ const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; return tx; }

// ---------- 汎用 ----------
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const eOut = k => 1 - Math.pow(1 - clamp(k), 3);
const eIn = k => Math.pow(clamp(k), 3);
const eInOut = k => { k = clamp(k); return k < .5 ? 4*k*k*k : 1 - Math.pow(-2*k+2, 3)/2; };
const prog = (t, a, d) => clamp((t - a) / d);
const hash = n => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
const V = (x, y, z) => new THREE.Vector3(x, y, z);

const ANCH = {}; window.ANCH = ANCH;
const vtmp = new THREE.Vector3();
function anchor(name, obj, off = [0, 0, 0]){
  if (obj.isVector3) vtmp.copy(obj); else obj.getWorldPosition(vtmp);
  vtmp.add(V(...off)).project(camera);
  ANCH[name] = [(vtmp.x + 1) / 2 * W, (1 - vtmp.y) / 2 * H];
}
function cam(p, tg){ camera.position.copy(p); camera.lookAt(tg); camera.updateMatrixWorld(); }

// ---------- 呪言の紋様（蛇の目）のテクスチャ ----------
const sealTex = canvasTex(128, 128, (g) => {
  g.strokeStyle = '#fff'; g.fillStyle = '#fff'; g.lineWidth = 9; g.lineCap = 'round';
  g.beginPath(); g.arc(48, 64, 26, 0, 7); g.stroke();
  g.beginPath(); g.ellipse(48, 64, 7, 15, 0, 0, 7); g.fill();
  g.beginPath(); g.moveTo(76, 54); g.quadraticCurveTo(100, 42, 118, 56); g.stroke();
  g.beginPath(); g.moveTo(76, 74); g.quadraticCurveTo(100, 86, 118, 72); g.stroke();
});

// ---------- 主人公（オリジナル：高い襟・淡い髪） ----------
const SKIN = 0xf6dcc8, NAVY = 0x1f2747;
function makeHero(){
  const c = new THREE.Group(); const body = new THREE.Group(); c.add(body);
  const torso = mesh(new THREE.CapsuleGeometry(0.42, 0.5, 8, 16), toon(NAVY)); torso.position.y = 0.95; body.add(torso);
  const hips = new THREE.Group(); hips.position.y = 0.62; body.add(hips);
  const legs = [];
  for (const s of [-1, 1]) { const piv = new THREE.Group(); piv.position.set(0.19 * s, 0, 0); const l = mesh(new THREE.CapsuleGeometry(0.15, 0.36, 6, 10), toon(0x161a2c)); l.position.y = -0.3; piv.add(l); const shoe = mesh(new THREE.SphereGeometry(0.17, 12, 8), toon(0x2b2b33)); shoe.scale.set(1, 0.6, 1.4); shoe.position.set(0, -0.58, 0.07); piv.add(shoe); hips.add(piv); legs.push(piv); }
  const arms = [];
  for (const s of [-1, 1]) {
    const piv = new THREE.Group(); piv.position.set(0.52 * s, 1.28, 0);
    const a = mesh(new THREE.CapsuleGeometry(0.12, 0.42, 6, 10), toon(NAVY)); a.position.y = -0.3; piv.add(a);
    const hand = mesh(new THREE.SphereGeometry(0.13, 12, 10), toon(SKIN)); hand.position.y = -0.62; piv.add(hand);
    piv.userData.hand = hand; body.add(piv); arms.push(piv);
  }
  const head = new THREE.Group(); head.position.y = 1.95; body.add(head);
  head.add(mesh(new THREE.SphereGeometry(0.6, 32, 24), toon(SKIN)));
  // 髪（淡い色・前髪のとがり）
  const hairM = toon(0xe6e0f0);
  const cap = mesh(new THREE.SphereGeometry(0.66, 32, 16, 0, Math.PI * 2, 0, Math.PI * 0.52), hairM, { outline: 0.04 }); cap.rotation.x = -0.3; cap.position.set(0, 0.03, -0.04); head.add(cap);
  for (let i = 0; i < 5; i++) { const sp = mesh(new THREE.ConeGeometry(0.13, 0.36, 8), hairM, { outline: 0.06 }); const a = -0.55 + i * 0.275; sp.position.set(Math.sin(a) * 0.5, 0.26 - Math.abs(a) * 0.1, Math.cos(a) * 0.42); sp.rotation.set(2.2, 0, -a * 0.8); head.add(sp); }
  for (let i = 0; i < 6; i++) { const sp = mesh(new THREE.ConeGeometry(0.16, 0.4, 8), hairM, { outline: 0.05 }); const a = i / 6 * Math.PI * 2; sp.position.set(Math.sin(a) * 0.45, 0.48, Math.cos(a) * 0.35 - 0.1); sp.rotation.set(-0.5 * Math.cos(a), 0, 0.5 * Math.sin(a)); head.add(sp); }
  // 目
  const eyes = [];
  for (const s of [-1, 1]) {
    const e = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 12), basic(0x2a2440)); e.scale.set(0.85, 1.3, 0.5); e.position.set(0.21 * s, 0.04, 0.55); head.add(e); eyes.push(e);
    const hl = new THREE.Mesh(new THREE.SphereGeometry(0.033, 8, 6), basic(0xffffff)); hl.position.set(0.21 * s + 0.03, 0.1, 0.6); head.add(hl);
  }
  // 口（開くと見える）と紋様
  const mouth = new THREE.Mesh(new THREE.SphereGeometry(0.1, 16, 12), basic(0x3a0f1e)); mouth.scale.set(1, 0.25, 0.4); mouth.position.set(0, -0.24, 0.56); head.add(mouth);
  const seals = [];
  for (const s of [-1, 1]) {
    const m = new THREE.Mesh(new THREE.PlaneGeometry(0.2, 0.2), basic(0x15111a, { map: sealTex, transparent: true, depthWrite: false }));
    m.position.set(0.24 * s, -0.24, 0.53); m.lookAt(0.6 * s, -0.24, 2.2); if (s < 0) m.scale.x = -1; head.add(m); seals.push(m);
  }
  // 高い襟（口元を覆う。ジッパーで下がる）
  const collar = new THREE.Group(); head.add(collar);
  const colM = toon(NAVY);
  const col = mesh(new THREE.CylinderGeometry(0.63, 0.6, 1, 32, 1, true), colM, { outline: 0.03 }); col.children.forEach(o => o.material.side = THREE.DoubleSide); collar.add(col);
  OUTLINE.side = THREE.BackSide;
  const zip = new THREE.Mesh(new THREE.BoxGeometry(0.04, 1, 0.02), basic(0xc9c9d6)); zip.position.z = 0.63; collar.add(zip);
  const pull = mesh(new THREE.BoxGeometry(0.08, 0.13, 0.03), toon(0xdcdce6), { outline: 0.08 }); collar.add(pull);
  Object.assign(c.userData, { body, head, arms, legs, eyes, mouth, seals, collar, col, zip, pull, hips });
  return c;
}
// open: 0=襟が閉じて口元を覆う〜1=開いて口と紋様が見える
function setCollar(h, open){
  const u = h.userData;
  const top = lerp(-0.08, -0.52, open), bot = -0.8;   // 頭の中心からの高さ
  const hh = top - bot;
  u.col.scale.y = hh; u.col.position.y = (top + bot) / 2;
  u.zip.scale.y = hh; u.zip.position.y = (top + bot) / 2;
  u.pull.position.set(0, top - 0.05, 0.66);
  u.mouth.visible = open > 0.4; u.seals.forEach(s => s.visible = open > 0.4);
}
function setCurse(h, glow, shout){
  const u = h.userData;
  u.seals.forEach(s => s.material.color.setRGB(lerp(0.08, 0.85, glow), lerp(0.07, 0.45, glow), lerp(0.1, 1.0, glow)));
  u.mouth.scale.set(shout ? 1.3 : 1, shout ? 1.1 : 0.25, 0.4);
}
// ポーズ
function pose(h, t, o = {}){
  const u = h.userData;
  u.body.position.set(0, Math.sin(t * 3) * 0.02, 0); u.body.rotation.set(0, 0, 0); u.head.rotation.set(0, 0, 0);
  u.arms[0].rotation.set(0, 0, -0.15); u.arms[1].rotation.set(0, 0, 0.15);
  u.legs[0].rotation.set(0, 0, 0); u.legs[1].rotation.set(0, 0, 0); u.hips.position.y = 0.62;
  if (o.walk !== undefined) { const s = Math.sin(o.walk) * 0.6; u.arms[0].rotation.x = s; u.arms[1].rotation.x = -s; u.legs[0].rotation.x = -s; u.legs[1].rotation.x = s; u.body.position.y = Math.abs(Math.cos(o.walk)) * 0.08; }
  if (o.point) { u.arms[1].rotation.x = -1.5 * o.point; u.arms[1].rotation.z = 0.15; u.body.rotation.x = -0.05 * o.point; }
  if (o.up) { u.arms[0].rotation.z = -2.6 * o.up; u.arms[1].rotation.z = 2.6 * o.up; }
  if (o.mouth) { u.arms[1].rotation.set(-2.35 * o.mouth, 0, -0.55 * o.mouth); }
  if (o.desk) { u.arms[0].rotation.x = -1.1; u.arms[1].rotation.x = -1.1; u.arms[0].rotation.z = 0.15; u.arms[1].rotation.z = -0.15; }
  if (o.head) { u.arms[0].rotation.set(-0.4, 0, -2.6); u.arms[1].rotation.set(-0.4, 0, 2.6); }
  if (o.sit) { u.legs[0].rotation.x = u.legs[1].rotation.x = -1.5; u.body.position.y = -0.12; }
  if (o.lookUp) u.head.rotation.x = -0.25 * o.lookUp;
  if (o.cough) { u.body.rotation.x = 0.18 * Math.abs(Math.sin(t * 25)); u.head.rotation.x = 0.2; }
  const big = o.bigEyes ? 1.35 : 1, smug = o.smug ? 0.35 : 1;
  for (const e of u.eyes) e.scale.set(0.85 * big, 1.3 * big * smug, 0.5);
}

const hero = makeHero(); scene.add(hero);
// アップ専用の手（ジッパーをつまむ）
const zipHand = mesh(new THREE.SphereGeometry(0.15, 16, 12), toon(SKIN), { outline: 0.06 }); scene.add(zipHand);
const zipArm = mesh(new THREE.CapsuleGeometry(0.11, 0.9, 6, 10), toon(NAVY)); scene.add(zipArm);

// ---------- 部屋 ----------
const room = new THREE.Group(); scene.add(room);
{
  const floor = mesh(new THREE.PlaneGeometry(12, 10), toon(0xd9b382), { outline: 0 }); floor.rotation.x = -Math.PI / 2; room.add(floor);
  const back = mesh(new THREE.PlaneGeometry(12, 6), toon(0xfde4cf), { outline: 0 }); back.position.set(0, 3, -2.5); room.add(back);
  const side = mesh(new THREE.PlaneGeometry(10, 6), toon(0xf7d6bf), { outline: 0 }); side.position.set(-4, 3, 2.5); side.rotation.y = Math.PI / 2; room.add(side);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 1.4), basic(0xbde0fe)); win.position.set(-1.6, 3, -2.48); room.add(win);
  const wf = new THREE.Mesh(new THREE.PlaneGeometry(1.95, 1.55), basic(0x7f5539)); wf.position.set(-1.6, 3, -2.49); room.add(wf);
  const bed = box(2.4, 0.6, 1.6, 0xa3c4f3); bed.position.set(-2.6, 0.3, 0.2); room.add(bed);
  const pillow = box(0.7, 0.2, 1.0, 0xffffff); pillow.position.set(-3.4, 0.7, 0.2); room.add(pillow);
}
const shelf = new THREE.Group(); room.add(shelf); shelf.position.set(2.1, 0, -2.0);
{
  const frame = box(2.2, 3.0, 0.7, 0xb08968); frame.position.y = 1.5; shelf.add(frame);
  for (let i = 0; i < 3; i++) { const b = box(2.0, 0.08, 0.72, 0x7f5539); b.position.set(0, 0.6 + i * 0.85, 0.05); shelf.add(b); }
}
const ITEM_DEF = [ // 種類, 色, 床の位置, 棚の段, 棚の中の位置
  ['shirt', 0xe63946, [-0.8, 0.06, 1.6], 0, -0.6], ['book', 0x4dabf7, [0.3, 0.06, 1.2], 1, -0.7], ['book', 0xffb703, [1.4, 0.06, 1.9], 1, -0.45],
  ['shirt', 0x2a9d8f, [2.6, 0.06, 1.0], 0, 0.1], ['book', 0x8338ec, [-1.6, 0.06, 2.4], 1, -0.2], ['sock', 0xf4a261, [0.9, 0.06, 2.6], 2, -0.5],
  ['sock', 0xadb5bd, [-0.2, 0.06, 2.9], 2, -0.2], ['book', 0xe76f51, [2.0, 0.06, 2.3], 1, 0.05], ['shirt', 0xffd166, [3.2, 0.06, 2.2], 0, 0.6],
];
const items = ITEM_DEF.map(([kind, col]) => {
  let m;
  if (kind === 'book') m = box(0.18, 0.55, 0.42, col);
  else if (kind === 'shirt') { m = box(0.6, 0.08, 0.55, col); }
  else m = box(0.18, 0.12, 0.35, col);
  room.add(m); return m;
});
// ---------- 通り ----------
const street = new THREE.Group(); scene.add(street);
{
  const road = mesh(new THREE.PlaneGeometry(9, 80), toon(0x5c5f66), { outline: 0 }); road.rotation.x = -Math.PI / 2; road.position.z = -30; street.add(road);
  for (const s of [-1, 1]) { const sw = mesh(new THREE.BoxGeometry(6, 0.2, 80), toon(0xd6ccc2), { outline: 0 }); sw.position.set(s * 7.5, 0.1, -30); street.add(sw); }
  for (let i = 0; i < 8; i++) { const st = mesh(new THREE.BoxGeometry(0.55, 0.02, 3.2), toon(0xf8f9fa), { outline: 0 }); st.position.set(-3.85 + i * 1.1, 0.01, 0); street.add(st); }
  for (let i = 0; i < 12; i++) { const ln = mesh(new THREE.BoxGeometry(0.15, 0.02, 1.6), toon(0xf8f9fa), { outline: 0 }); ln.position.set(0, 0.01, -4 - i * 4); street.add(ln); }
  const cols = [0xffcad4, 0xcdeac0, 0xfde4cf, 0xcfbaf0, 0xa3c4f3, 0xffe5a0];
  for (let i = 0; i < 12; i++) {
    const s = i % 2 ? 1 : -1, hgt = 3 + hash(i) * 6;
    const b = box(4.5, hgt, 5, cols[i % 6]); b.position.set(s * 9.5, hgt / 2 + 0.2, -3 - Math.floor(i / 2) * 6.5); street.add(b);
    for (let r = 0; r < Math.floor(hgt / 1.4); r++) for (let k = 0; k < 2; k++) { const w = new THREE.Mesh(new THREE.PlaneGeometry(0.8, 0.7), basic(0xdff1ff)); w.position.set(s * 9.5 - s * 2.26, 1.3 + r * 1.4, -3 - Math.floor(i / 2) * 6.5 - 1.2 + k * 2.4); w.rotation.y = -s * Math.PI / 2; street.add(w); }
  }
}
const lightPole = new THREE.Group(); street.add(lightPole); lightPole.position.set(5.2, 0.2, 2.2);
const lamps = [];
{
  const p = mesh(new THREE.CylinderGeometry(0.08, 0.08, 3.4, 10), toon(0x495057)); p.position.y = 1.7; lightPole.add(p);
  const h = box(0.5, 1.3, 0.4, 0x343a40); h.position.y = 3.8; lightPole.add(h);
  [0xe63946, 0xffb703, 0x2ecc71].forEach((c, i) => { const l = new THREE.Mesh(new THREE.SphereGeometry(0.15, 16, 12), basic(0x222222)); l.position.set(0, 4.2 - i * 0.4, 0.2); l.userData.on = c; lightPole.add(l); lamps.push(l); });
  lightPole.rotation.y = -0.5;
}
function makeTruck(){
  const g = new THREE.Group();
  const cargo = box(2.3, 2.2, 4.2, 0xf1f3f5); cargo.position.set(0, 1.6, -0.6); g.add(cargo);
  const cab = box(2.2, 1.7, 1.6, 0x4dabf7); cab.position.set(0, 1.35, 2.3); g.add(cab);
  const glass = new THREE.Mesh(new THREE.PlaneGeometry(1.8, 0.7), basic(0xd0ebff)); glass.position.set(0, 1.75, 3.11); g.add(glass);
  for (const [x, z] of [[-1.05, -1.8], [1.05, -1.8], [-1.05, 0.3], [1.05, 0.3], [-1.05, 2.4], [1.05, 2.4]]) { const w = mesh(new THREE.CylinderGeometry(0.45, 0.45, 0.35, 20), toon(0x222222)); w.rotation.z = Math.PI / 2; w.position.set(x, 0.45, z); g.add(w); }
  const aura = new THREE.Mesh(new THREE.BoxGeometry(2.8, 3.0, 6.6), basic(0xb44dff, { transparent: true, opacity: 0, side: THREE.BackSide, depthWrite: false })); aura.position.set(0, 1.5, 0); g.add(aura);
  g.userData.aura = aura; return g;
}
const truck = makeTruck(); street.add(truck);
const can = new THREE.Group(); scene.add(can);
{ const b = mesh(new THREE.CylinderGeometry(0.09, 0.09, 0.42, 16), toon(0xff6b6b)); can.add(b); const n = mesh(new THREE.BoxGeometry(0.08, 0.1, 0.08), toon(0xffffff)); n.position.y = 0.26; can.add(n); }
const puffs = [];
for (let i = 0; i < 10; i++) { const p = new THREE.Mesh(new THREE.SphereGeometry(0.12, 12, 8), basic(0xffffff, { transparent: true, opacity: 0.8, depthWrite: false })); scene.add(p); puffs.push(p); }

// ---------- 教室 ----------
const cls = new THREE.Group(); scene.add(cls);
const boardTex = canvasTex(1024, 512, (g, w, h) => {
  g.fillStyle = '#2d6a4f'; g.fillRect(0, 0, w, h);
  g.fillStyle = '#fff'; g.font = '900 110px sans-serif'; g.textAlign = 'center'; g.fillText('TEST: CH. 1–9', w / 2, 200);
  g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 10; g.beginPath(); g.moveTo(180, 320); g.lineTo(860, 320); g.moveTo(180, 400); g.lineTo(700, 400); g.stroke();
});
const clsParts = [];   // 消えるもの（位置と大きさの記録つき）
function addCls(o, sz){ cls.add(o); clsParts.push({ o, sz }); return o; }
{
  const floor = mesh(new THREE.PlaneGeometry(14, 14), toon(0xd4a373), { outline: 0 }); floor.rotation.x = -Math.PI / 2; addCls(floor, [14, 0.1, 14]);
  const back = mesh(new THREE.PlaneGeometry(14, 6), toon(0xe9f5db), { outline: 0 }); back.position.set(0, 3, -5); addCls(back, [14, 6, 0.1]);
  const left = mesh(new THREE.PlaneGeometry(14, 6), toon(0xdff0cc), { outline: 0 }); left.position.set(-5, 3, 2); left.rotation.y = Math.PI / 2; addCls(left, [0.1, 6, 14]);
  const right = mesh(new THREE.PlaneGeometry(14, 6), toon(0xdff0cc), { outline: 0 }); right.position.set(5, 3, 2); right.rotation.y = -Math.PI / 2; addCls(right, [0.1, 6, 14]);
  const ceil = mesh(new THREE.PlaneGeometry(14, 14), toon(0xf4f1e8), { outline: 0 }); ceil.position.y = 6; ceil.rotation.x = Math.PI / 2; addCls(ceil, [14, 0.1, 14]);
  const board = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 2.6), basic(0xffffff, { map: boardTex })); board.position.set(0, 3.2, -4.88); addCls(board, [5.2, 2.6, 0.1]);
  const frame = box(5.5, 2.9, 0.08, 0x7f5539); frame.position.set(0, 3.2, -4.99); addCls(frame, [5.5, 2.9, 0.1]);
  const clock = mesh(new THREE.CylinderGeometry(0.35, 0.35, 0.06, 24), toon(0xffffff)); clock.rotation.x = Math.PI / 2; clock.position.set(3.6, 4.3, -4.95); addCls(clock, [0.7, 0.7, 0.1]);
}
function makeDesk(){
  const g = new THREE.Group();
  const top = box(1.3, 0.08, 0.8, 0xc08552); top.position.y = 1.05; g.add(top);
  for (const [x, z] of [[-0.58, -0.33], [0.58, -0.33], [-0.58, 0.33], [0.58, 0.33]]) { const l = box(0.06, 1.0, 0.06, 0x868e96); l.position.set(x, 0.5, z); g.add(l); }
  const seat = box(0.6, 0.06, 0.55, 0xc08552); seat.position.set(0, 0.62, 0.85); g.add(seat);
  const backr = box(0.6, 0.6, 0.06, 0xc08552); backr.position.set(0, 1.0, 1.12); g.add(backr);
  for (const [x, z] of [[-0.25, 0.62], [0.25, 0.62], [-0.25, 1.08], [0.25, 1.08]]) { const l = box(0.05, 0.6, 0.05, 0x868e96); l.position.set(x, 0.3, z); g.add(l); }
  return g;
}
for (const [x, z] of [[-2.6, -2.2], [0, -2.2], [2.6, -2.2], [-2.6, 0.6], [2.6, 0.6], [-2.6, 3.4], [2.6, 3.4]]) { const d = makeDesk(); d.position.set(x, 0, z); addCls(d, [1.3, 1.2, 1.2]); }
const myDesk = makeDesk(); scene.add(myDesk);
const paper = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.56), basic(0xffffff)); paper.rotation.x = -Math.PI / 2; paper.rotation.z = 0.15; scene.add(paper);
// 草原（消えたあと）
const field = new THREE.Group(); scene.add(field);
{
  const g = mesh(new THREE.CircleGeometry(220, 64), toon(0x95d5b2), { outline: 0 }); g.rotation.x = -Math.PI / 2; field.add(g);
  for (let i = 0; i < 160; i++) { const r = 2 + hash(i) * 60, a = hash(i + 7) * Math.PI * 2; const tuft = new THREE.Mesh(new THREE.ConeGeometry(0.12, 0.35, 5), toon(0x52b788)); tuft.position.set(Math.cos(a) * r, 0.17, Math.sin(a) * r); field.add(tuft); }
}
const farTruck = makeTruck(); scene.add(farTruck);
// 消える粒
const N = 500;
const dust = new THREE.InstancedMesh(new THREE.BoxGeometry(0.22, 0.22, 0.22), basic(0xffffff, { transparent: true, opacity: 1 }), N);
const dustCol = [];
for (let i = 0; i < N; i++) { const c = new THREE.Color([0xffffff, 0xe3c8ff, 0xe9f5db, 0xd4a373][i % 4]); dust.setColorAt(i, c); }
scene.add(dust);
const dustSeed = [];
for (let i = 0; i < N; i++) {
  // 教室の壁・床・天井の上に散らばる
  const f = i % 5, u = hash(i * 3.1) * 2 - 1, v = hash(i * 7.7);
  let p;
  if (f === 0) p = V(u * 5, 0.1, (hash(i) * 2 - 1) * 5 + 1);
  else if (f === 1) p = V(u * 5, v * 6, -5);
  else if (f === 2) p = V(-5, v * 6, u * 6 + 1);
  else if (f === 3) p = V(5, v * 6, u * 6 + 1);
  else p = V(u * 5, 6, (hash(i + 3) * 2 - 1) * 6 + 1);
  dustSeed.push({ p, vel: V((hash(i + 1) - 0.5) * 3, 2 + hash(i + 2) * 5, (hash(i + 5) - 0.5) * 3), d: hash(i + 9) * 0.25 });
}

// ---------- 場面 ----------
const GROUPS = [room, street, cls, field, farTruck, myDesk, paper, can, dust, zipHand, zipArm, ...puffs, ...items];
function hideAll(){ GROUPS.forEach(g => g.visible = false); }
const m4 = new THREE.Matrix4(), q4 = new THREE.Quaternion(), e4 = new THREE.Euler(), s4 = new THREE.Vector3();

function closeUp(t, open, glow, shout){
  hero.position.set(0, 0, 0); hero.rotation.set(0, 0, 0);
  pose(hero, t, { bigEyes: !shout && open > 0.5 && t > T.close });
  hero.userData.body.position.y = 0;
  setCollar(hero, open); setCurse(hero, glow, shout);
  // 手：ジッパーの引き手をつまむ（引き手の位置＝襟の上端）
  const pw = new THREE.Vector3(); hero.userData.pull.getWorldPosition(pw);
  zipHand.visible = zipArm.visible = true;
  zipHand.position.set(pw.x + 0.1, pw.y - 0.1, pw.z + 0.12);
  const elbow = V(0.9, pw.y - 1.1, 0.9);
  zipArm.position.copy(zipHand.position).lerp(elbow, 0.5);
  zipArm.lookAt(elbow); zipArm.rotateX(Math.PI / 2);
  curseLight.position.set(0, 1.7, 1.2); curseLight.intensity = glow * 4;
  cam(V(0, 1.75, 4.1), V(0, 1.62, 0));
  anchor('mouth', hero.userData.mouth);
}

const UPDATE = [
  // 0: アップ → 部屋（CLEAN UP）
  (t) => {
    if (t < T.room) { closeUp(t, eInOut(prog(t, T.unzip, 0.35)), prog(t, T.curse1 - 0.15, 0.15), t >= T.curse1); return; }
    room.visible = true; items.forEach(i => i.visible = true);
    hero.position.set(-0.6, 0, 0.6); hero.rotation.y = 0.75;
    const done = t > T.fly + 1.0;
    pose(hero, t, done ? { up: eOut(prog(t, T.fly + 1.0, 0.3)), smug: true } : { point: 1, bigEyes: true });
    setCollar(hero, 1); setCurse(hero, 1 - prog(t, T.room, 0.6), !done);
    ITEM_DEF.forEach(([kind, , fp, row, sx], i) => {
      const k = eInOut(prog(t, T.fly + i * 0.06, 0.6));
      const p0 = V(...fp), p1 = V(shelf.position.x + sx, 0.6 + row * 0.85 + 0.06 + (kind === 'book' ? 0.27 : 0.05), shelf.position.z + 0.05);
      const p = p0.clone().lerp(p1, k); p.y += Math.sin(k * Math.PI) * 1.8;
      const it = items[i]; it.position.copy(p);
      const spin = Math.sin(k * Math.PI) * 4 * (i % 2 ? 1 : -1);
      if (kind === 'book') it.rotation.set(lerp(Math.PI / 2, 0, k) + spin * 0.3, lerp(0.7 * i, 0, k) + spin, 0);
      else it.rotation.set(spin * 0.4, lerp(i, 0, k), spin * 0.2);
    });
    curseLight.position.set(-0.4, 1.8, 1.4); curseLight.intensity = (1 - prog(t, T.room, 0.5)) * 6;
    const k = t - T.room;
    cam(V(1.0 + k * 0.15, 3.4, 11.8 - k * 0.4), V(0.7, 1.5, 0.2));
    anchor('mouth', hero.userData.mouth); anchor('shelf', shelf, [0.3, 3.4, 0]);
  },
  // 1: 通学路（STOP）→ 喉スプレー
  (t) => {
    street.visible = true;
    if (t < T.cough - 0.1) {
      // 信号
      lamps.forEach((l, i) => l.material.color.set((i === 2 && t < T.yellow) || (i === 1 && t >= T.yellow) ? l.userData.on : 0x222222));
      // トラック：奥から迫る → 宙に浮いて止まる
      const fz = t >= T.freeze;
      const tz = fz ? -4.2 : lerp(-38, -4.2, eIn(prog(t, T.yellow - 0.2, T.freeze - T.yellow + 0.2)));
      const lift = fz ? eOut(prog(t, T.freeze, 0.45)) * 1.3 + Math.sin(t * 3) * 0.06 : 0;
      truck.position.set(1.8, lift, tz); truck.rotation.set(fz ? -0.12 * eOut(prog(t, T.freeze, 0.45)) : 0, Math.PI, fz ? 0.06 : 0);
      truck.userData.aura.material.opacity = fz ? 0.35 + Math.sin(t * 8) * 0.08 : 0;
      // 自分：横断歩道を渡る
      const wk = prog(t, T.walk, 1.6);
      hero.position.set(lerp(-5.2, 0.6, eInOut(wk)), 0.0, 0.3); hero.rotation.y = t < T.walk ? 0.7 : Math.PI / 2 - 0.25;
      const shout = t > T.curse2 - 0.05 && t < T.curse2 + 0.6;
      pose(hero, t, t > T.walk && wk < 1 ? { walk: t * 11 } : (t > T.curse2 - 0.2 && t < T.walk ? { point: 1, bigEyes: true } : { bigEyes: t > T.yellow }));
      setCollar(hero, t > T.curse2 - 0.3 ? 1 : eInOut(prog(t, T.curse2 - 0.45, 0.15)));
      setCurse(hero, prog(t, T.curse2 - 0.1, 0.1) * (1 - prog(t, T.curse2 + 0.5, 0.4)), shout);
      curseLight.position.copy(hero.position).add(V(0.4, 1.9, 0.6)); curseLight.intensity = (shout ? 6 : 0);
      const hx = hero.position.x;
      cam(V(hx - 2.6, 3.0, 9.0), V(hx + 1.9, 1.6, -2.6));
      anchor('mouth', hero.userData.mouth); anchor('truck', truck, [0, 3.4, 0]);
      return;
    }
    // 喉スプレー
    truck.visible = false;
    hero.position.set(0, 0, 0); hero.rotation.y = 0.15;
    const coughing = t < T.spray[0] - 0.05;
    pose(hero, t, { mouth: 1, cough: coughing, bigEyes: coughing, smug: !coughing });
    setCollar(hero, 1); setCurse(hero, 0, false);
    hero.userData.mouth.scale.set(coughing ? 0.8 : 1, coughing ? 0.8 : 0.25, 0.4);
    can.visible = true; hero.userData.arms[1].userData.hand.getWorldPosition(can.position); can.position.add(V(0.05, 0.12, 0.1)); can.rotation.set(0.9, 0, 0.5);
    puffs.forEach((p, i) => {
      const sp = T.spray[i % 2], k = prog(t, sp + (i >> 1) * 0.02, 0.5);
      p.visible = k > 0 && k < 1;
      p.position.copy(can.position).add(V(-0.15 - k * 0.6 - (i >> 1) * 0.05, 0.25 + Math.sin(i) * 0.1, 0.25 + k * 0.2)); p.scale.setScalar(0.6 + k * 1.6); p.material.opacity = 0.85 * (1 - k);
    });
    const k = t - T.cough;
    cam(V(1.1 - k * 0.1, 2.3, 6.2 - k * 0.2), V(0, 1.55, 0));
    anchor('mouth', hero.userData.mouth); anchor('can', can);
  },
  // 2: 教室 → 校舎が消える → 青空の下に机だけ
  (t) => {
    const vanished = t >= T.vanish;
    const v = prog(t, T.vanish, 0.7);
    cls.visible = !vanished; field.visible = vanished;
    myDesk.visible = true; myDesk.position.set(0, 0, 0);
    paper.visible = t < T.vanish; paper.position.set(0.05, 1.1, 0.1);
    hero.position.set(0, 0, 0.85); hero.rotation.y = Math.PI;
    const shout = t > T.curse3 - 0.05 && t < T.curse3 + 0.6;
    pose(hero, t, t > T.field ? { sit: true, head: true, bigEyes: true, lookUp: 0.6 } : { sit: true, desk: true, bigEyes: t > T.cls + 0.4 });
    setCollar(hero, t > T.unzip3 ? eInOut(prog(t, T.unzip3, 0.12)) : 0);
    setCurse(hero, prog(t, T.curse3 - 0.1, 0.1) * (1 - prog(t, T.vanish, 0.5)), shout);
    if (t > T.field) { hero.userData.mouth.visible = true; hero.userData.mouth.scale.set(0.7, 0.7, 0.4); }
    curseLight.position.set(0, 2, -0.5); curseLight.intensity = shout ? 6 : 0;
    // 粒
    dust.visible = vanished && v < 1;
    if (dust.visible) {
      for (let i = 0; i < N; i++) {
        const d = dustSeed[i], k = clamp((v - d.d) / (1 - d.d));
        e4.set(t * 3 + i, t * 2, 0); q4.setFromEuler(e4); s4.setScalar(Math.max(0.001, (1 - k) * (0.6 + hash(i) * 0.9)));
        m4.compose(d.p.clone().addScaledVector(d.vel, k * 1.2), q4, s4); dust.setMatrixAt(i, m4);
      }
      dust.instanceMatrix.needsUpdate = true;
    }
    farTruck.visible = t > T.field; farTruck.rotation.set(-0.12, 0.9, 0.06); farTruck.userData.aura.material.opacity = 0.3;
    // カメラ：教室では後ろ斜め上 → 消えたあとは大きく引いて広さを見せる
    const pull = eInOut(prog(t, T.vanish + 0.2, 1.6));
    const k = t - T.cls;
    const p = V(3.0 + k * 0.05, 3.6, 7.6).lerp(V(4.6, 3.6, 10.5), pull);
    const tg = V(0, 2.4, -1.5).lerp(V(0, 2.2, -2.0), pull);
    if (t > T.unzip3 - 0.1 && t < T.vanish) { p.set(1.2, 2.3, -2.6); tg.set(0, 1.9, 0.85); }   // 呪言の瞬間は正面から顔に寄る   // 呪言の瞬間は顔に寄る
    cam(p, tg);
    // 遠くの空に、止めたままのトラック（画面の右上・地平線の少し上に置く）
    const dir = V(0.5, 0.29 + Math.sin(t * 2) * 0.01, 0.5).unproject(camera).sub(camera.position).normalize();
    farTruck.position.copy(camera.position).addScaledVector(dir, 85);
    anchor('mouth', hero.userData.mouth);
  },
  // 3: ラスト（アップでジッパーを上げる＝冒頭の1フレーム目）
  (t) => { closeUp(t, 1 - eInOut(prog(t, T.zipUp, ZIP_UP - 1 / 30)), 0, false); },
];

window.render3D = (t, id) => {
  hideAll(); truck.visible = true;
  hero.userData.mouth.visible = true; curseLight.intensity = 0;
  for (const k in ANCH) delete ANCH[k];
  UPDATE[id](t);
  renderer.render(scene, camera);
  return glc;
};
window.ready3d = true;
