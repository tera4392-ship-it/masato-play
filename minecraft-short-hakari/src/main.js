// 乙骨憂太 vs 秤金次(マイクラ風・縦1080x1920)。効果音は自作。
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { T, HITS, HIT1, HITA, HITB, HITC, tau, VID_DUR, END } from './timeline.js';
import { makeOkkotsu, makeHakari, setPose, worldOf, PX } from './chars.js';
import { buildWorld } from './world.js';
import { buildCasino } from './casino.js';

const q = new URLSearchParams(location.search);
const SC = parseFloat(q.get('s') ?? '1');
const W = Math.round(1080 * SC), H = Math.round(1920 * SC);
const V3 = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const PI = Math.PI;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, t) => a + (b - a) * t;
const smooth = t => t * t * (3 - 2 * t);
const easeOut = t => 1 - Math.pow(1 - t, 3);
const lin = t => t;
const rnd = s => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
function kf(t, keys, ease = smooth) {
  if (t <= keys[0][0]) return keys[0][1];
  for (let i = 1; i < keys.length; i++) if (t <= keys[i][0]) {
    const [t0, v0] = keys[i - 1], [t1, v1] = keys[i]; const u = ease(clamp((t - t0) / (t1 - t0)));
    return Array.isArray(v0) ? v0.map((a, j) => lerp(a, v1[j], u)) : lerp(v0, v1, u);
  }
  return keys[keys.length - 1][1];
}
const shake = (t, a) => V3((Math.sin(t * 47.3) + Math.sin(t * 31.7 + 1.3)) * 0.5 * a, (Math.sin(t * 53.1 + 2.1) + Math.sin(t * 37.9 + 0.4)) * 0.5 * a, Math.sin(t * 41.7 + 4.2) * 0.5 * a);
const V = a => V3(a[0], a[1], a[2]);

// ---------- renderer / scene ----------
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true });
renderer.setPixelRatio(1); renderer.setSize(W, H, false);
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x05060f);
scene.fog = new THREE.Fog(0x1a1430, 60, 330);
const camera = new THREE.PerspectiveCamera(50, W / H, 0.1, 900); scene.add(camera);
const hemi = new THREE.HemisphereLight(0x8090e0, 0x2a2038, 1.0); scene.add(hemi);
const moonL = new THREE.DirectionalLight(0xa0b8ff, 1.1); moonL.position.set(-20, 40, 30); scene.add(moonL);
const fxLight = new THREE.PointLight(0xffffff, 0, 40, 1.3); scene.add(fxLight);
const out2d = document.createElement('canvas'); out2d.width = W; out2d.height = H; document.body.appendChild(out2d);
const ctx2 = out2d.getContext('2d');
const BOX = new THREE.BoxGeometry(1, 1, 1);
const bas = (c, extra = {}) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false, ...extra });

// ---------- キャラ(乙骨・秤・リカ) ----------
const WORLD = buildWorld(scene); const ENV = WORLD.env; for (const n in ENV) ENV[n].g.visible = n === 'S';
const CAS = buildCasino(scene);
{ const e = ENV.S; scene.fog = new THREE.Fog(e.fog[0], e.fog[1], e.fog[2]); hemi.color.set(e.hemi[0]); hemi.groundColor.set(e.hemi[1]); }
scene.remove(moonL); const sunL = new THREE.DirectionalLight(0x9ab0ff, 0.65); sunL.position.set(-12, 40, 20); scene.add(sunL);
const O = makeOkkotsu(scene), HK = makeHakari(scene);
HK.mats.forEach((m, i) => { if (i < 18) m.emissive.set(0x4a2a18); }); O.mats.forEach((m, i) => { if (i < 18) m.emissive.set(0x202030); });
// ---- リカ(作り直し): 目を大きく光らせ、白い長い腕と黒い尾、背後に広がる触手の冠 ----
function makeRika2(scene) {
  const R = { root: new THREE.Group(), p: 1 }; scene.add(R.root); const S = 1.0;
  const white = new THREE.MeshLambertMaterial({ color: 0xece8f8, emissive: 0x7a7098 }), dark = new THREE.MeshLambertMaterial({ color: 0x14101c, emissive: 0x1c0c30 }), clawM = new THREE.MeshLambertMaterial({ color: 0xffffff, emissive: 0x9a90b8 });
  const mk = (w, h, d, mat, top = false) => { const g = new THREE.BoxGeometry(w, h, d); if (top) g.translate(0, -h / 2, 0); return new THREE.Mesh(g, mat); };
  // 尾(黒い胴の下半身がうねる)
  R.tail = []; let par = R.root; const segs = [[0.55, 0.7], [0.5, 0.7], [0.44, 0.7], [0.38, 0.7], [0.3, 0.7], [0.22, 0.7]]; segs.forEach(([w, h], i) => { const g = new THREE.Group(); g.position.y = i === 0 ? 0.2 : h; par.add(g); const m = mk(w, h, w * 0.8, dark); m.position.y = h / 2; g.add(m); R.tail.push(g); par = g; });
  R.hips = new THREE.Group(); R.hips.position.y = 2.2; R.root.add(R.hips); // 胴(白・あばら)
  const ribT = (() => { const c = document.createElement('canvas'); c.width = 32; c.height = 64; const x = c.getContext('2d'); x.fillStyle = '#ece8f8'; x.fillRect(0, 0, 32, 64); x.fillStyle = '#9a90b8'; for (let i = 0; i < 6; i++) { x.fillRect(4, 8 + i * 9, 24, 2); x.fillRect(15, 6, 2, 52); } const t = new THREE.CanvasTexture(c); t.magFilter = THREE.NearestFilter; t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const torso = mk(0.62, 1.25, 0.34, new THREE.MeshLambertMaterial({ map: ribT, emissive: 0x6a6088, emissiveMap: ribT })); torso.position.y = 0.55; R.hips.add(torso); R.torso = torso;
  const neck = new THREE.Group(); neck.position.y = 1.2; R.hips.add(neck); R.neck = neck;
  // 頭: 大きな顔。大きく光る目と、牙のならぶ口
  const faceT = (() => { const c = document.createElement('canvas'); c.width = 96; c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#ece8f8'; x.fillRect(0, 0, 96, 128);
    x.fillStyle = '#c8c0dc'; x.fillRect(0, 0, 96, 14); x.fillRect(0, 0, 8, 128); x.fillRect(88, 0, 8, 128);
    // 目(黒い縁+赤く光る虹彩+白い瞳孔)
    for (const ex of [14, 58]) { x.fillStyle = '#0a0610'; x.fillRect(ex - 4, 22, 32, 30); x.fillStyle = '#ff2a55'; x.fillRect(ex, 26, 24, 22); x.fillStyle = '#ffb0c8'; x.fillRect(ex + 6, 30, 12, 14); x.fillStyle = '#ffffff'; x.fillRect(ex + 9, 33, 6, 8); }
    // 口(縦長に裂けて、牙)
    x.fillStyle = '#16060c'; x.fillRect(20, 62, 56, 62); x.fillStyle = '#7a1020'; x.fillRect(30, 86, 36, 30);
    x.fillStyle = '#ffffff'; for (let i = 0; i < 7; i++) { x.fillRect(22 + i * 8, 62, 5, 10 + (i % 2) * 5); x.fillRect(22 + i * 8, 112 - (i % 2) * 5, 5, 12 + (i % 2) * 5); }
    const t = new THREE.CanvasTexture(c); t.magFilter = THREE.NearestFilter; t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const emT = (() => { const c = document.createElement('canvas'); c.width = 96; c.height = 128; const x = c.getContext('2d'); x.fillStyle = '#000'; x.fillRect(0, 0, 96, 128); for (const ex of [14, 58]) { x.fillStyle = '#ff2a55'; x.fillRect(ex, 26, 24, 22); x.fillStyle = '#ffffff'; x.fillRect(ex + 6, 30, 12, 14); } x.fillStyle = '#400010'; x.fillRect(30, 86, 36, 30); const t = new THREE.CanvasTexture(c); t.magFilter = THREE.NearestFilter; t.colorSpace = THREE.SRGBColorSpace; return t; })();
  const faceM = new THREE.MeshLambertMaterial({ map: faceT, emissive: 0xffffff, emissiveMap: emT, emissiveIntensity: 1.4 });
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.75, 1.0, 0.62), [white, white, white, white, faceM, white]); head.position.y = 0.55; neck.add(head); R.head = head;
  // 髪の触手(後頭部から放射)
  R.hair = []; for (let i = 0; i < 11; i++) { const a = -1.3 + (i / 10) * 2.6; const g = new THREE.Group(); g.position.set(0, 0.8, -0.3); g.rotation.z = a * 0.9; g.rotation.x = 2.4 + (i % 3) * 0.1; neck.add(g); const m = mk(0.11, 1.9 + (i % 3) * 0.4, 0.11, white, true); m.position.y = 0; g.add(m); g.userData.a = a; R.hair.push(g); }
  // 腕(長い)と手(爪)
  const mkArm = sx => { const sh = new THREE.Group(); sh.position.set(sx * 0.46, 1.05, 0); R.hips.add(sh); const up = mk(0.17, 1.4, 0.17, white, true); sh.add(up); const el = new THREE.Group(); el.position.y = -1.4; sh.add(el); const lo = mk(0.14, 1.5, 0.14, white, true); el.add(lo);
    const hand = new THREE.Group(); hand.position.y = -1.5; el.add(hand); const palm = mk(0.3, 0.38, 0.08, white); palm.position.y = -0.1; hand.add(palm); const fing = [];
    for (let f = 0; f < 4; f++) { const fg = new THREE.Group(); fg.position.set((f - 1.5) * 0.085, -0.28, 0); hand.add(fg); fg.add(mk(0.055, 0.7, 0.055, clawM, true)); fing.push(fg); }
    return { sh, el, hand, fing }; };
  R.armR = mkArm(-1); R.armL = mkArm(1);
  // 影
  const sh = new THREE.Mesh(new THREE.CircleGeometry(1.1, 20), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0.4, depthWrite: false })); sh.rotation.x = -PI / 2; sh.position.y = 0.02; R.root.add(sh); R.shadow = sh; return R;
}
function setRika2(R, s, t) {
  R.root.position.set(s.x, s.y, s.z); R.root.rotation.y = s.yaw; R.root.scale.setScalar(s.scale ?? 1); R.hips.rotation.set(s.lean, s.twist, 0); R.neck.rotation.x = s.headP;
  R.tail.forEach((g, i) => { g.rotation.z = Math.sin(t * 2.6 - i * 0.7) * 0.22 * (i + 1) * 0.4; g.rotation.x = 0.1 * (i > 0 ? 1 : 0) + Math.sin(t * 1.7 - i * 0.6) * 0.08; });
  for (const [A, f, ab, el, cu] of [[R.armR, s.Rf, s.Rab, s.Relb, s.Rcurl], [R.armL, s.Lf, s.Lab, s.Lelb, s.Lcurl]]) { A.sh.rotation.set(-f, 0, A === R.armR ? -ab : ab); A.el.rotation.x = -el; A.fing.forEach((fg, i) => { fg.rotation.x = -cu * (1 + 0.15 * i); }); }
  R.hair.forEach((g, i) => { const w = Math.sin(t * 3 + i * 0.9) * 0.1 * (s.wild ?? 1); g.rotation.x = 2.4 + (i % 3) * 0.1 + w + ((s.wild ?? 1) - 1) * 0.12; });
  R.root.visible = s.vis !== false && (s.scale ?? 1) > 0.02; R.shadow.visible = R.root.visible && s.y < 0.5;
}
// ---- ポーズ ----
const PRE = {
  idle: { Rf: .05, Rab: .1, Lf: .05, Lab: .1 },
  walkA: { Rf: -.5, Lf: .5, lr: .6, ll: -.6, Rab: .1, Lab: .1, lean: .08 },
  walkB: { Rf: .5, Lf: -.5, lr: -.6, ll: .6, Rab: .1, Lab: .1, lean: .08 },
  box: { Rf: 1.2, Rab: -.2, Lf: 1.3, Lab: -.2, lean: .25, lr: .5, ll: -.4, headP: .15 },
  wR: { Rf: -.4, Lf: 1.3, Lab: -.2, lean: -.25, twist: .6, lr: .4, ll: -.3, headP: .1 },
  wL: { Lf: -.4, Rf: 1.3, Rab: -.2, lean: -.25, twist: -.6, lr: -.3, ll: .4, headP: .1 },
  pR: { Rf: 1.57, Rab: 0, Lf: 1.1, Lab: -.2, lean: .65, lr: .9, ll: -.7, twist: -.5, headP: .1 },
  pL: { Lf: 1.57, Lab: 0, Rf: 1.1, Rab: -.2, lean: .65, lr: -.7, ll: .9, twist: .5, headP: .1 },
  hook: { Rf: 1.0, Rab: 1.1, Lf: 1.0, Lab: -.2, lean: .5, lr: .6, ll: -.5, twist: -.9 },
  guard: { Rf: 1.3, Rab: -.3, Lf: 1.3, Lab: -.3, lean: .25, lr: .4, ll: -.3 },
  parry: { Rf: 1.9, Rab: .3, Lf: .9, Lab: .2, lean: .2, lr: .5, ll: -.4, twist: .5 },
  hurt: { lean: -.7, Rf: -.4, Lf: -.4, Rab: .8, Lab: .8, lr: -.4, ll: .3, headP: -.5 },
  sword: { Rf: 1.45, Rab: .1, Lf: .8, Lab: .3, lean: .22, lr: .5, ll: -.4 },
  swing: { Rf: 1.5, Rab: 0, Lf: .4, Lab: .3, lean: .45, lr: .8, ll: -.6, twist: -.9 },
  swingB: { Rf: 1.5, Rab: 0, Lf: .4, Lab: .3, lean: .45, lr: .8, ll: -.6, twist: .9 },
  seal: { Rf: 1.6, Rab: -.1, Lf: 1.6, Lab: -.1, lean: .12, lr: .3, ll: -.3 },
  roar: { Rf: .8, Rab: 1.0, Lf: .8, Lab: 1.0, lean: -.45, headP: -.7, lr: .3, ll: -.3 },
  slashO: { Rf: 1.6, Rab: 0, Lf: 1.0, Lab: .2, lean: .6, lr: 1.0, ll: -.7, twist: -1.0, headP: .1 },
  tumble: { flip: -3.0, lean: -.2, Rf: -.8, Lf: -.8, Rab: .7, Lab: .7, lr: .4, ll: -.3 },
  ko: { ko: -1, Rf: .1, Lf: .1, Rab: .4, Lab: .4 },
  stand: { Rf: .15, Rab: .12, Lf: .15, Lab: .12 },
};
const POSEK = ['Rf', 'Rab', 'Lf', 'Lab', 'lr', 'll', 'lean', 'twist', 'headP', 'headY', 'ko', 'flip', 'spin', 'roll'];
const DEF = { Rf: .05, Rab: .1, Lf: .05, Lab: .1 };
function compile(keys) { let cur = { x: 0, y: 0, z: 0, yaw: 0 }; return keys.map(k => { const o = k[2] || {}; cur = { x: o.x ?? cur.x, y: o.y ?? cur.y, z: o.z ?? cur.z, yaw: o.yaw ?? cur.yaw }; const p = { ...DEF, ...PRE[k[1]] }; for (const n of POSEK) p[n] ??= 0; return { t: k[0], p, pos: { ...cur }, snap: o.e === 'snap' }; }); }
function evalActor(keys, t, bob) {
  let i = 0; while (i < keys.length - 1 && keys[i + 1].t <= t) i++; const a = keys[i], b = keys[Math.min(i + 1, keys.length - 1)]; const s = {}; const names = [...POSEK, 'x', 'y', 'z', 'yaw'];
  const val = (k, n) => (n === 'x' || n === 'y' || n === 'z' || n === 'yaw') ? k.pos[n] : k.p[n];
  if (a === b || b.snap) { for (const n of names) s[n] = val(a, n); }
  else { const h = b.t - a.t, u = clamp((t - a.t) / h), u2 = u * u, u3 = u2 * u; const prev = keys[i - 1], next = keys[i + 2]; const h00 = 2 * u3 - 3 * u2 + 1, h10 = u3 - 2 * u2 + u, h01 = -2 * u3 + 3 * u2, h11 = u3 - u2;
    for (const n of names) { const p0 = val(a, n), p1 = val(b, n), sl = (p1 - p0) / h; let m0 = (prev && !a.snap) ? (p1 - val(prev, n)) / (b.t - prev.t) : sl; let m1 = (next && !next.snap) ? (val(next, n) - p0) / (next.t - a.t) : sl; m0 *= 0.85; m1 *= 0.85; if (m0 * sl < 0) m0 = 0; if (m1 * sl < 0) m1 = 0;
      let v = h00 * p0 + h10 * h * m0 + h01 * p1 + h11 * h * m1; const lo = Math.min(p0, p1), hi = Math.max(p0, p1), ex = 0.18 * (hi - lo); s[n] = Math.min(hi + ex, Math.max(lo - ex, v)); } }
  const br = Math.sin(t * 2.4 + bob) * 0.02; s.lean = (s.lean ?? 0) + br; s.Rf += br; s.Lf += br; return s; }
// ---- 殴り合いの振り付け(連打を自動で組む) ----
const FIGHT = (hits, z0, drift, hakariFirst = true) => ({ hits, z0, drift });
const OK = [], HKK = [], RK = [];
const okAdd = (t, pose, o) => OK.push([t, pose, o]), hkAdd = (t, pose, o) => HKK.push([t, pose, o]);
function barrage(hits, zStart, drift, opt = {}) {
  let zO = zStart; const gap = opt.gap ?? 1.75;
  hits.forEach((t, i) => { const L = i % 2 === 0; zO -= drift; const hurt = i % 3 === 0, big = i === hits.length - 1;
    const pre = (opt.dt ?? 0.12) * 0.5;
    hkAdd(t - pre, L ? 'wR' : 'wL', { z: zO + gap + 0.5, x: (L ? 0.06 : -0.06) }); hkAdd(t, L ? 'pR' : 'pL', { z: zO + gap, x: 0 });
    okAdd(t - pre, hurt ? 'guard' : (i % 2 ? 'sword' : 'guard'), { z: zO + drift, x: 0 }); okAdd(t, hurt ? 'hurt' : (i % 2 ? 'parry' : 'swing'), { z: zO, x: hurt ? 0 : (L ? -0.12 : 0.12) });
    if (big) { hkAdd(t + 0.12, 'hook', { z: zO + gap }); okAdd(t + 0.12, 'hurt', { z: zO - 0.3 }); } });
  return zO;
}
// ---- 乙骨・秤のキー ----
okAdd(0, 'idle', { x: 0, y: 0, z: -5.2, yaw: 0 }); okAdd(1.8, 'idle'); okAdd(2.15, 'sword', { z: -4.4 }); hkAdd(0, 'walkA', { x: 0, y: 0, z: 26, yaw: PI });
[[0.6, 'walkB', 22], [1.2, 'walkA', 17], [1.8, 'walkB', 11], [2.2, 'box', 3.0]].forEach(([t, p, z]) => hkAdd(t, p, { z }));
let zEnd = barrage(HIT1, -3.3, 0.06, { dt: 0.2, gap: 1.9 });
okAdd(4.5, 'hurt', { z: zEnd - 0.5 }); okAdd(4.8, 'sword', { z: zEnd - 0.2 }); hkAdd(4.4, 'box', { z: zEnd + 1.5 }); hkAdd(4.6, 'seal', { z: -1.0 }); hkAdd(5.9, 'seal', { z: -1.0 });
okAdd(5.9, 'sword', { z: -4.4 });
zEnd = barrage(HITA, -4.0, 0.12, { dt: 0.15, gap: 1.8 }); okAdd(7.75, 'guard', { z: zEnd }); hkAdd(7.75, 'box', { z: zEnd + 1.9 }); okAdd(7.95, 'sword', { z: zEnd });
const zB = barrage(HITB, zEnd, 0.1, { dt: 0.12, gap: 1.8 }); okAdd(9.2, 'guard', { z: zB }); hkAdd(9.2, 'box', { z: zB + 2.6 }); okAdd(9.55, 'sword', { z: zB });
hkAdd(9.6, 'roar', { z: zB + 2.6 }); hkAdd(10.4, 'box', { z: zB + 2.0 });
const zC = barrage(HITC, zB, 0.16, { dt: 0.1, gap: 1.75 }); okAdd(12.65, 'hurt', { z: zC - 0.4 }); okAdd(12.85, 'guard', { z: zC }); hkAdd(12.7, 'pR', { z: zC + 1.5 }); hkAdd(13.3, 'pR', { z: zC + 1.5 });
okAdd(13.2, 'swingB', { z: zC }); okAdd(13.35, 'slashO', { z: zC + 0.3 }); okAdd(13.9, 'sword', { z: zC + 0.2 }); okAdd(14.7, 'sword'); okAdd(15.5, 'stand', { z: zC }); okAdd(19, 'stand');
hkAdd(13.38, 'hurt', { z: zC + 1.9 }); hkAdd(13.65, 'tumble', { z: zC + 6, y: 1.2 }); hkAdd(14.2, 'tumble', { z: zC + 14, y: 1.6 }); hkAdd(14.7, 'hurt', { z: zC + 18, y: 1.2 }); hkAdd(15.3, 'tumble', { z: zC + 40, y: 3 }); hkAdd(15.9, 'tumble', { z: zC + 55, y: 1 }); hkAdd(16.5, 'ko', { z: 60, y: 0 }); hkAdd(19, 'ko');
const OKK = compile(OK), HKK2 = compile(HKK);
const RIKA_Z = 2.3; const bodyOf = (C, y = 0.45) => worldOf(C.torso, [0, y, 0]); const handW = (C, side) => worldOf(side === 'R' ? C.armR : C.armL, [0, -12 * PX - 0.05, 0]);
const RK_ = new THREE.Group(); const RI = makeRika2(scene); let hkAura = makeHakari(scene); hkAura.mats.forEach(m => { m.transparent = true; m.opacity = 0.5; m.depthWrite = false; m.blending = THREE.AdditiveBlending; m.color.set(0xffd060); m.emissive.set(0xffb030); }); hkAura.root.visible = false; hkAura.shadow.visible = false;
const HOLE = { z: 40 };
// ---------- エフェクト基盤 ----------
const glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const x = c.getContext('2d'); const g = x.createRadialGradient(32, 32, 0, 32, 32, 32); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(0.25, 'rgba(255,255,255,0.55)'); g.addColorStop(1, 'rgba(255,255,255,0)'); x.fillStyle = g; x.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
const GLOWS = Array.from({ length: 40 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, blending: THREE.AdditiveBlending, depthWrite: false, transparent: true, toneMapped: false })); s.visible = false; scene.add(s); return s; }); let gi = 0;
const glow = (p, size, col, a = 1) => { if (gi >= GLOWS.length || a <= 0.01) return; const s = GLOWS[gi++]; s.visible = true; s.position.copy(p); s.scale.setScalar(size); s.material.color.set(col); s.material.opacity = Math.min(1, a); };
const SEGS = Array.from({ length: 220 }, () => { const m = new THREE.Mesh(BOX, bas(0xffffff, { transparent: true })); m.visible = false; scene.add(m); return m; }); let si = 0;
function seg(a, b, w, col, op = 1) { if (si >= SEGS.length) return; const m = SEGS[si++]; const d = b.clone().sub(a); const len = d.length(); if (len < 1e-4) return; m.visible = true; m.material.color.set(col); m.material.opacity = op; m.position.copy(a).addScaledVector(d, 0.5); m.scale.set(w, w, len); m.lookAt(b); }
function bolt(a, b, o) { const { n = 4, jit = 0.2, w = 0.05, color = 0xffffff, seed = 0 } = o; let prev = a.clone(); for (let i = 1; i <= n; i++) { const p = a.clone().lerp(b, i / n); if (i < n) p.add(V3((rnd(seed + i * 3.1) - .5) * jit, (rnd(seed + i * 5.3) - .5) * jit, (rnd(seed + i * 7.7) - .5) * jit)); seg(prev, p, w, color); prev = p; } }
const RINGS = Array.from({ length: 12 }, () => { const m = new THREE.Mesh(new THREE.RingGeometry(0.93, 1, 48), new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, toneMapped: false })); m.visible = false; scene.add(m); return m; }); let ri = 0;
function ringFx(c, r, col, op, axis = 'y') { if (ri >= RINGS.length || op <= 0.01 || r < 0.01) return; const m = RINGS[ri++]; m.visible = true; m.position.copy(c); m.scale.setScalar(r); m.rotation.set(axis === 'y' ? -PI / 2 : 0, 0, 0); m.material.color.set(col); m.material.opacity = op; }
// 破片(決定的な物理)
const NP = 2600; const PARTS = [];
const partsL = new THREE.InstancedMesh(BOX, new THREE.MeshLambertMaterial({ color: 0xffffff }), NP), partsG = new THREE.InstancedMesh(BOX, new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), NP);
[partsL, partsG].forEach(m => { m.frustumCulled = false; m.instanceMatrix.setUsage(THREE.DynamicDrawUsage); scene.add(m); });
function burst(t0, o, n, op = {}) {
  const { speed = 6, up = 2, life = 1.8, size = 0.3, g = 9, cols = [0xffffff], dir = null, spread = 1, seed = 1, tspan = 0, glowing = false, shrink = true } = op;
  for (let i = 0; i < n; i++) { const r = k => rnd(seed * 91.7 + i * k); let v;
    if (dir) v = V3(dir[0] + (r(1.3) - .5) * spread, dir[1] + (r(2.3) - .5) * spread, dir[2] + (r(3.3) - .5) * spread).normalize().multiplyScalar(speed * (0.4 + r(4.3)));
    else { const a = r(1.7) * PI * 2, e = r(2.9) * 2 - 1; v = V3(Math.cos(a) * Math.sqrt(1 - e * e), e, Math.sin(a) * Math.sqrt(1 - e * e)).multiplyScalar(speed * (0.3 + r(3.9))); v.y += up * r(5.1); }
    const org = Array.isArray(o) ? V3(...o) : o.clone(); PARTS.push({ t0: t0 + (tspan ? r(6.1) * tspan : 0), life: life * (0.7 + r(7.3) * 0.6), p: org.add(V3((r(8.1) - .5) * spread * .3, (r(8.7) - .5) * spread * .3, (r(9.3) - .5) * spread * .3)), v, g, size: size * (0.4 + r(10.3)), col: cols[Math.floor(r(11.3) * cols.length)], glow: glowing, shrink, sp: r(12.1) * 3 }); } }
const dummy = new THREE.Object3D(), col = new THREE.Color();
function updateParts(t) { let a = 0, b = 0; for (const p of PARTS) { const dt = t - p.t0; if (dt < 0 || dt > p.life) continue; const half = p.size / 2;
    let y = p.p.y + p.v.y * dt - 0.5 * p.g * dt * dt, x = p.p.x + p.v.x * dt, z = p.p.z + p.v.z * dt;
    if (p.g > 0 && y < half) { const d2 = p.v.y * p.v.y + 2 * p.g * (p.p.y - half); const th = (p.v.y + Math.sqrt(Math.max(0, d2))) / p.g; x = p.p.x + p.v.x * th * 0.6; z = p.p.z + p.v.z * th * 0.6; y = half; }
    const k = p.shrink ? 1 - smooth(clamp((dt - p.life * 0.6) / (p.life * 0.4))) : 1; dummy.position.set(x, y, z); dummy.rotation.set(dt * p.sp, dt * p.sp * 0.7, 0); dummy.scale.setScalar(p.size * k); dummy.updateMatrix(); col.set(p.col);
    if (p.glow) { if (b >= NP) continue; partsG.setMatrixAt(b, dummy.matrix); partsG.setColorAt(b, col); b++; } else { if (a >= NP) continue; partsL.setMatrixAt(a, dummy.matrix); partsL.setColorAt(a, col); a++; } }
  partsL.count = a; partsG.count = b; partsL.instanceMatrix.needsUpdate = partsG.instanceMatrix.needsUpdate = true; if (partsL.instanceColor) partsL.instanceColor.needsUpdate = true; if (partsG.instanceColor) partsG.instanceColor.needsUpdate = true; }
// 三日月の斬撃(水平)
const crescent = (() => { const N = 48, pos = [], aA = [], idx = []; for (let i = 0; i <= N; i++) { const u = i / N, a = -1.25 + u * 2.5, w = Math.sin(u * PI) ** 0.7; const ro = 1, ri = 1 - 0.34 * w; for (const r of [ro, ri]) { pos.push(Math.cos(a) * r, 0, Math.sin(a) * r); aA.push(u); } if (i < N) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('aA', new THREE.Float32BufferAttribute(aA, 1)); g.setIndex(idx);
  const m = new THREE.Mesh(g, new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.AdditiveBlending, toneMapped: false, uniforms: { rev: { value: 0 }, fade: { value: 1 }, tint: { value: new THREE.Vector3(1.0, 0.4, 0.8) } },
    vertexShader: 'attribute float aA; varying float vA; varying vec3 vP; void main(){ vA=aA; vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
    fragmentShader: 'uniform float rev,fade; uniform vec3 tint; varying float vA; varying vec3 vP; void main(){ if(vA>rev) discard; float e=length(vP.xz); float core=smoothstep(0.7,1.0,e); vec3 c=mix(tint,vec3(1.0),core); float tail=smoothstep(0.0,0.5,vA+ (1.0-rev)*0.0); gl_FragColor=vec4(c*(0.55+0.7*core)*fade*tail,1.0);}' })); m.visible = false; m.frustumCulled = false; scene.add(m); return m; })();

// ---------- 粒子の登録 ----------
const GOLD = [0xffc020, 0xffe060, 0xffa010, 0xff2ad0, 0xffffff], NEON = [0xff2ad0, 0x2ad8ff, 0xffc020, 0xa040ff, 0xffffff];
burst(T.domain, [0, 3, 0], 300, { speed: 14, up: 5, life: 2.4, size: 0.4, g: 6, cols: NEON, seed: 1, spread: 2, glowing: true });
burst(T.jackpot, [0, 1.5, 0], 650, { speed: 16, up: 10, life: 3.0, size: 0.3, g: 9, cols: GOLD, seed: 2, spread: 2, glowing: true });
burst(T.jackpot + 0.2, [0, 12, 0], 400, { speed: 6, up: 4, life: 3.4, size: 0.28, g: 7, cols: GOLD, seed: 3, spread: 30, glowing: true });
burst(T.rika, [0, 0.3, -6], 120, { speed: 7, up: 5, life: 1.8, size: 0.4, g: 9, cols: [0xece8f8, 0xb8b0d8, 0xff2a55, 0x14101c], seed: 4, spread: 3 });
burst(T.grab, [0, 1.4, -4], 70, { speed: 7, up: 3, life: 1.3, size: 0.3, g: 7, cols: GOLD, seed: 5, spread: 2, glowing: true });
burst(T.slash, [0, 1.4, -3], 90, { speed: 9, up: 3, life: 1.5, size: 0.35, g: 8, cols: [0xff2a55, 0xffffff, 0xffc020], seed: 6, spread: 2, glowing: true });
burst(T.beam + 0.9, [0, 3, 36], 420, { speed: 18, up: 6, life: 2.4, size: 0.8, g: 9, cols: [0x1a0830, 0x2a0a48, 0xff2ad0, 0xffc020, 0x2ad8ff], seed: 7, spread: 5 });
burst(T.shatter, [0, 10, 0], 500, { speed: 24, up: 8, life: 2.8, size: 0.9, g: 8, cols: NEON, seed: 8, spread: 16, glowing: true });

// ---------- 状態 ----------
let flashW = 0, invert = 0, shakeAmp = 0, caBoost = 0, bd = null; const SPEED = [[T.jackpot, 0.4], [T.slash, 0.3], [T.beam + 0.4, 0.4]];
const envAt = t => (t >= T.domain && t < T.shatter ? 'H' : 'S');
let rikaState = { z: -6, x: 0 };
function updateScene(t, tvid) {
  const env = envAt(t); ENV.S.g.visible = env === 'S'; CAS.g.visible = env === 'H'; const ds = clamp((t - T.dawn) / 2.4);
  if (env === 'S') { const e = ENV.S; scene.fog = new THREE.Fog(e.fog[0], e.fog[1], e.fog[2]); const sky = WORLD.anim.skyS.material.uniforms; sky.t.value.set(0x02030c).lerp(new THREE.Color(0x2a4a9a), smooth(ds)); sky.b.value.set(0x3a1f5a).lerp(new THREE.Color(0xffa070), smooth(ds)); scene.fog.color.set(0x1a1030).lerp(new THREE.Color(0xc88a80), smooth(ds)); hemi.color.set(e.hemi[0]); hemi.groundColor.set(e.hemi[1]); hemi.intensity = 0.95 + 0.4 * smooth(ds); sunL.color.set(0x9ab0ff); sunL.intensity = 0.65; WORLD.anim.blink.forEach(b => (b.m.visible = Math.sin(tvid * 3 + b.ph) > 0.2)); WORLD.anim.cut.forEach(c => { c.up.position.copy(c.base0); c.up.rotation.set(0, 0, 0); c.up.visible = true; c.edge.visible = false; }); }
  else { scene.fog = new THREE.Fog(CAS.fog[0], CAS.fog[1], CAS.fog[2]); hemi.color.set(CAS.hemi[0]); hemi.groundColor.set(CAS.hemi[1]); hemi.intensity = CAS.hemi[2]; sunL.color.set(0xff60d0); sunL.intensity = 0.6;
    const stops = t < 7.8 ? 0 : t < 8.6 ? 1 : t < T.jackpot ? 2 : 3; CAS.update(t, tvid, stops); }
  const op = evalActor(OKK, t, 0), hp = evalActor(HKK2, t, 1.7); setPose(O, op); setPose(HK, hp);
  // リカ: 乙骨の背後に現れる
  const k = smooth(clamp((t - T.rika) / 0.7)); const sc = 1.55 * k; const s = { x: O.root.position.x, y: -1.8 * (1 - k), z: O.root.position.z - 2.3, yaw: 0, scale: sc, lean: 0.1, twist: 0, headP: 0.08, wild: 1, Rf: 0.5, Rab: 0.55, Relb: 0.5, Rcurl: 0.5, Lf: 0.5, Lab: 0.55, Lelb: 0.5, Lcurl: 0.5, vis: t >= T.rika - 0.01 };
  s.lean += Math.sin(tvid * 2.2) * 0.04;
  for (let i = 0; i < HITS.length; i++) { const d = t - HITS[i]; if (HITS[i] < 6.5 || HITS[i] > 12.7 || d < -0.03 || d > 0.16) continue; const R = i % 2 === 1, a = 1 - Math.abs(d - 0.04) / 0.13; if (a <= 0) continue; if (R) { s.Rf = 0.5 + 1.1 * a; s.Relb = 0.5 - 0.4 * a; s.Rcurl = 0.5 + 0.6 * a; s.Rab = 0.55 - 0.4 * a; } else { s.Lf = 0.5 + 1.1 * a; s.Lelb = 0.5 - 0.4 * a; s.Lcurl = 0.5 + 0.6 * a; s.Lab = 0.55 - 0.4 * a; } }
  if (t >= 12.6 && t < 13.5) { const a = smooth(clamp((t - 12.6) / 0.25)) * (1 - smooth(clamp((t - 13.2) / 0.3))); s.Rf = 0.5 + 1.1 * a; s.Relb = 0.5 - 0.5 * a; s.Rcurl = 0.5 + 0.8 * a; s.Rab = 0.55 - 0.45 * a; s.z += 0.4 * a; }
  if (t >= 14.0 && t < 15.6) { const a = smooth(clamp((t - 14.0) / 0.5)); s.headP = 0.08 - 0.55 * a; s.wild = 1 + 2 * a; s.Rf = 0.9 * a + 0.5 * (1 - a); s.Lf = 0.9 * a + 0.5 * (1 - a); s.Rab = 0.9; s.Lab = 0.9; }
  setRika2(RI, s, tvid);
  // 秤のオーラ(ジャックポット中)
  const jp = t >= T.jackpot && t < 13.4; hkAura.root.visible = jp; if (jp) { setPose(hkAura, hp); hkAura.root.scale.setScalar(1.08 + 0.02 * Math.sin(tvid * 12)); hkAura.mats.forEach(m => (m.opacity = 0.4 + 0.15 * Math.sin(tvid * 13))); }
  const hmm = HK.mats[HK.mats.length - 1]; if (hmm) hmm.emissive.set(jp ? 0xffa020 : 0x2a1048);
}

// ---------- エフェクト ----------
function sparks(c, i, lf, cols) { for (let b = 0; b < 8; b++) { const dir = V3(rnd(b * 1.7 + i) - .5, rnd(b * 2.9 + i) - .3, rnd(b * 4.1 + i) - .5).normalize(); bolt(c, c.clone().addScaledVector(dir, 0.6 + rnd(b * 5) * 1.5), { n: 3, jit: .15, w: 0.05 * lf + 0.01, color: cols[b % cols.length], seed: b + i * 9 }); } }
function updateFx(t, tvid, frame) {
  flashW = 0; invert = 0; shakeAmp = 0; caBoost = 0; fxLight.intensity = 0; gi = 0; si = 0; ri = 0;
  GLOWS.forEach(s => (s.visible = false)); SEGS.forEach(s => (s.visible = false)); RINGS.forEach(r => (r.visible = false)); crescent.visible = false;
  O.root.updateMatrixWorld(true); HK.root.updateMatrixWorld(true); const oz = O.root.position.z, hz = HK.root.position.z, mid = V3(0, 1.3, (oz + hz) / 2); const cols = t >= T.domain ? [0xffffff, 0xffc020, 0xff2ad0] : [0xffffff, 0xffe070, 0x9ad0ff];
  // ---- 連打のヒット ----
  HITS.forEach((th, i) => { const d = t - th; if (d < 0 || d > 0.16) return; const lf = 1 - d / 0.16; const heavy = i % 4 === 3, rush = th >= 10.5 && th < 12.7; const c = V3((i % 2 ? 0.25 : -0.25), 1.25 + (i % 3) * 0.12, mid.z);
    sparks(c, i, lf, cols); ringFx(c, 0.4 + 1.4 * easeOut(d / 0.16), 0xffffff, 0.55 * lf, 'x'); flashW = Math.max(flashW, (heavy ? 0.2 : 0.07) * lf); shakeAmp = Math.max(shakeAmp, (heavy ? 0.9 : 0.35) * lf * (rush ? 1.2 : 1)); if (heavy && d < 0.025) invert = 1; if (t > 6) { fxLight.color.set(0xffc060); fxLight.position.copy(c); fxLight.intensity = 25 * lf; } });
  // ---- 領域展開(坐殺博徒) ----
  if (t >= T.seal && t < T.domain) { const k = (t - T.seal) / 0.4; const hh = V3(0, 1.4, hz); glow(hh, 1 + 3 * k, 0xffc020, 0.8); for (let b = 0; b < 6; b++) bolt(hh, hh.clone().add(V3(rnd(frame + b) - .5, rnd(frame * 3 + b) - .5, rnd(frame * 5 + b) - .5).normalize().multiplyScalar(0.8 + 1.4 * k)), { n: 3, jit: .2, w: 0.04, color: b % 2 ? 0xff2ad0 : 0xffe060, seed: frame * 3 + b }); shakeAmp = Math.max(shakeAmp, 0.1 + 0.2 * k); }
  { const d = t - T.domain; if (d >= 0 && d < 1.1) { const k = easeOut(clamp(d / 0.8)); ringFx(V3(0, 0.2, 0), 2 + 46 * k, 0xff2ad0, 0.9 * (1 - clamp(d / 0.9)), 'y'); ringFx(V3(0, 0.2, 0), 1 + 30 * k, 0x2ad8ff, 0.8 * (1 - clamp(d / 0.7)), 'y'); ringFx(V3(0, 6, 0), 2 + 40 * k, 0xffc020, 0.8 * (1 - clamp(d / 0.8)), 'x');
      flashW = Math.max(flashW, d < 0.05 ? 0.85 : 0.2 * (1 - clamp(d / 0.7))); if (d < 0.03) invert = 1; shakeAmp = Math.max(shakeAmp, 1.1 * (1 - clamp(d / 1.0))); caBoost = 0.012 * (1 - clamp(d / 0.8)); } }
  // ---- リカ出現 ----
  { const d = t - T.rika; if (d >= 0 && d < 1.2) { const c = V3(0, 0.3, oz - 2.3); ringFx(c, 1 + 9 * easeOut(clamp(d / 0.8)), 0xff2a55, 0.8 * (1 - clamp(d / 0.8)), 'y'); ringFx(V3(0, 2.5, oz - 2.3), 1 + 7 * easeOut(clamp(d / 0.7)), 0xffffff, 0.6 * (1 - clamp(d / 0.7)), 'x'); shakeAmp = Math.max(shakeAmp, 0.7 * (1 - clamp(d / 1.0))); flashW = Math.max(flashW, d < 0.04 ? 0.4 : 0); if (d < 0.02) invert = 1;
      const e1 = worldOf(RI.head, [-0.2, 0.5, 0.33]), e2 = worldOf(RI.head, [0.2, 0.5, 0.33]); glow(e1, 1.2, 0xff2a55, 0.9); glow(e2, 1.2, 0xff2a55, 0.9); } }
  if (t >= T.rika + 0.5) { const e1 = worldOf(RI.head, [-0.2, 0.5, 0.34]), e2 = worldOf(RI.head, [0.2, 0.5, 0.34]); const pu = 0.7 + 0.3 * Math.sin(tvid * 7); glow(e1, 0.9, 0xff4a70, pu); glow(e2, 0.9, 0xff4a70, pu); }
  // ---- ジャックポット ----
  { const d = t - T.jackpot; if (d >= 0 && d < 3.0) { const c = V3(0, 2.0, hz); ringFx(V3(0, 0.3, hz), 3 + 24 * easeOut(clamp(d / 0.9)), 0xffc020, 0.9 * (1 - clamp(d / 0.9)), 'y'); ringFx(c, 2 + 18 * easeOut(clamp(d / 0.7)), 0xffffff, 0.7 * (1 - clamp(d / 0.7)), 'x'); glow(c, 6 * (1 - clamp(d / 2.6)) + 1, 0xffc020, 0.7);
      flashW = Math.max(flashW, d < 0.06 ? 0.9 : 0.12 * Math.max(0, Math.sin(tvid * 18)) * (1 - clamp(d / 2.0))); if (d < 0.03) invert = 1; shakeAmp = Math.max(shakeAmp, 1.2 * (1 - clamp(d / 1.2))); caBoost = 0.01 * (1 - clamp(d / 1.0)); } }
  if (t >= T.jackpot && t < 13.4) glow(V3(0, 1.4, hz), 3.2, 0xffc020, 0.45);
  // ---- リカが拳を受け止め、乙骨が斬る ----
  { const d = t - T.grab; if (d >= 0 && d < 0.5) { const c = V3(0, 1.3, hz); ringFx(c, 0.5 + 4 * easeOut(clamp(d / 0.3)), 0xff2a55, 0.8 * (1 - clamp(d / 0.4)), 'x'); shakeAmp = Math.max(shakeAmp, 0.8 * (1 - d / 0.5)); flashW = Math.max(flashW, d < 0.04 ? 0.4 : 0); } }
  { const d = t - T.slash; if (d >= 0 && d < 1.0) { const rev = clamp(d / 0.08), fade = 1 - smooth(clamp((d - 0.2) / 0.8)); crescent.visible = true; crescent.position.set(0, 1.4, hz - 2.2); crescent.rotation.set(0, PI / 2, 0); crescent.scale.set(4.5, 1, 4.5); crescent.material.uniforms.rev.value = rev; crescent.material.uniforms.fade.value = fade; crescent.material.uniforms.tint.value.set(0.6, 0.9, 1.0);
      glow(V3(0, 1.4, hz), 5 * fade, 0x9ad8ff, 0.6 * fade); flashW = Math.max(flashW, d < 0.04 ? 0.6 : 0.06 * fade); if (d < 0.02) invert = 1; shakeAmp = Math.max(shakeAmp, 1.0 * (1 - clamp(d / 0.8))); } }
  // ---- リカの口から純愛ビーム ----
  if (t >= 14.0 && t < T.beam) { const m = worldOf(RI.head, [0, -0.2, 0.4]); const k = (t - 14.0) / 0.7; glow(m, 1 + 5 * k, 0xff80c0, 0.9); glow(m, 0.6 + 2.4 * k, 0xffffff, 0.9); for (let b = 0; b < 6; b++) bolt(m, m.clone().add(V3(rnd(frame + b) - .5, rnd(frame * 3 + b) - .5, rnd(frame * 5 + b) - .5).normalize().multiplyScalar(1 + 3 * k)), { n: 3, jit: .2, w: 0.05, color: b % 2 ? 0xffffff : 0xff60b0, seed: frame * 3 + b }); shakeAmp = Math.max(shakeAmp, 0.1 + 0.3 * k); caBoost = 0.006 * k; }
  { const d = t - (T.beam + 0.4); if (d >= 0 && d < 1.6) { const m = worldOf(RI.head, [0, -0.2, 0.4]); const L = 70 * easeOut(clamp(d / 0.3)); const fade = 1 - smooth(clamp((d - 0.9) / 0.7)); const e = V3(0, m.y, m.z + L);
      seg(m, e, 2.4 * fade + 0.05, 0xff40a0, 0.6 * fade); seg(m, e, 1.2 * fade + 0.03, 0xffb0e0, 0.85 * fade); seg(m, e, 0.5 * fade, 0xffffff, 1); glow(m, 7 * fade, 0xff60b0, 0.9 * fade);
      for (let k = 0; k < 5; k++) { const dd = d - k * 0.08; if (dd > 0 && dd < 1.2) ringFx(V3(0, m.y, m.z + dd * 40), 2 + dd * 3, 0xffc0e8, 0.6 * (1 - dd / 1.2), 'z'); }
      flashW = Math.max(flashW, d < 0.04 ? 0.8 : 0.12 * fade); if (d < 0.02) invert = 1; shakeAmp = Math.max(shakeAmp, 1.2 * (1 - clamp(d / 1.4))); caBoost = 0.012 * (1 - clamp(d / 1.0)); fxLight.color.set(0xff60b0); fxLight.position.set(0, m.y, m.z + 6); fxLight.intensity = 80 * fade; } }
  // ---- 領域の崩壊 ----
  { const d = t - T.shatter; if (d >= 0 && d < 0.6) { flashW = Math.max(flashW, 0.9 * (1 - d / 0.6)); if (d < 0.04) invert = 1; shakeAmp = Math.max(shakeAmp, 1.0 * (1 - d / 0.6)); } }
}

// ---------- カメラ ----------
const CYC = [[4.2, 0.6, -1.2, 48, 0.05], [-3.8, 1.2, 2.0, 44, -0.07], [0.6, 0.4, -5.0, 46, 0], [2.4, 2.6, 5.2, 50, 0.09], [-5.5, 0.3, 0.5, 50, -0.04], [0.0, 3.8, -3.0, 52, 0.0]];
function shot(t, tvid) {
  bd = null; if (q.has('cam')) { const c = q.get('cam').split(',').map(Number); camera.position.set(c[0], c[1], c[2]); camera.up.set(0, 1, 0); camera.lookAt(c[3], c[4], c[5]); camera.fov = c[6] || 50; camera.updateProjectionMatrix(); return; }
  let p, l, fov = 50, roll = 0, sh = 0; const oz = O.root.position.z, hz = HK.root.position.z, mid = V3(0, 1.3, (oz + hz) / 2); const hh = worldOf(HK.headPivot, [0, 4 * PX, 0]), oh = worldOf(O.headPivot, [0, 4 * PX, 0]);
  const cyc = (t0, per, off = 0) => { const k = Math.floor((t - t0) / per + off) % CYC.length; const c = CYC[(k + CYC.length) % CYC.length]; p = mid.clone().add(V3(c[0], c[1], c[2])); l = mid.clone(); fov = c[3]; roll = c[4]; sh = 0.02; };
  if (t < 2.2) { p = V(kf(t, [[0, [6, 12, -15]], [2.2, [1.5, 2.2, -9.3]]], easeOut)); l = V(kf(t, [[0, [0, 1, 4]], [2.2, [0, 1.5, 2.5]]], easeOut)); fov = kf(t, [[0, 52], [2.2, 46]], easeOut); sh = 0.01; roll = kf(t, [[0, 0.1], [2.2, 0]], easeOut); }
  else if (t < T.seal) cyc(2.2, 0.42);
  else if (t < T.domain) { p = V3(-0.9, 1.7, hz - 2.6); l = hh.clone(); fov = 34; sh = 0.03; }
  else if (t < T.domain + 1.0) { const a = (t - T.domain) / 1.0 * PI * 0.9; p = V3(Math.sin(a) * 15, kf(t, [[T.domain, 3], [T.domain + 1, 7]], smooth), -Math.cos(a) * 15 + 2); l = V3(0, 5, 0); fov = 62; sh = 0.04; roll = 0.06; }
  else if (t < T.rika + 0.9) { p = V3(3.2, 0.5, oz + 0.8); l = V3(0, 3.0, oz - 2.3); fov = 58; sh = 0.04; roll = -0.05; }
  else if (t < T.jackpot) cyc(T.rika + 0.9, t < 8.1 ? 0.5 : 0.4);
  else if (t < 10.5) { p = V3(1.8, 0.4, hz + 3.0); l = V3(0, hh.y + 0.2, hz); fov = 46; sh = 0.04; roll = 0.1; }
  else if (t < 12.6) cyc(10.5, 0.3, 2);
  else if (t < T.slash) { p = V3(4.2, 1.6, hz - 1.6); l = V3(0, 1.4, hz - 1.4); fov = 48; sh = 0.03; roll = -0.08; }
  else if (t < 14.0) { p = V3(7, 2.4, hz + 2); l = V3(0, 1.4, hz + 3); fov = 52; sh = 0.04; roll = 0.07; }
  else if (t < T.beam + 0.4) { const rh = worldOf(RI.head, [0, 0.3, 0]); p = V3(0.9, rh.y - 0.1, rh.z + 3.2); l = rh.clone(); fov = 36; sh = 0.015; }
  else if (t < T.shatter) { p = V3(9, 2.4, 10); l = V3(0, 2, 22); fov = 56; sh = 0.04; roll = -0.06; }
  else if (t < T.dawn) { p = V3(2.4, 1.8, oz - 5.5); l = V3(0, 2.2, oz); fov = 44; sh = 0.02; }
  else { p = V(kf(t, [[T.dawn, [2.4, 1.8, oz - 5.5]], [END, [8, 18, oz - 14]]], smooth)); l = V(kf(t, [[T.dawn, [0, 2.2, oz]], [END, [0, 3, 8]]], smooth)); fov = kf(t, [[T.dawn, 44], [END, 56]], smooth); sh = 0.008; }
  const total = Math.max(sh, shakeAmp); camera.up.set(0, 1, 0); camera.position.copy(p).add(shake(tvid, total)); camera.lookAt(l);
  if (roll) { const fwd = l.clone().sub(p).normalize(); camera.up.applyAxisAngle(fwd, roll); camera.lookAt(l); } camera.fov = fov; camera.updateProjectionMatrix();
}

// ---------- ポスト ----------
const composer = new EffectComposer(renderer); composer.setSize(W, H);
composer.addPass(new RenderPass(scene, camera)); const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 0.55, 0.6, 0.8); composer.addPass(bloom); composer.addPass(new OutputPass());
const post = new ShaderPass({ uniforms: { tDiffuse: { value: null }, uFlash: { value: 0 }, uInv: { value: 0 }, uFade: { value: 0 }, uCA: { value: 0.0007 }, uVig: { value: 0.4 } },
  vertexShader: 'varying vec2 vUv; void main(){vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
  fragmentShader: 'uniform sampler2D tDiffuse; uniform float uFlash,uInv,uFade,uCA,uVig; varying vec2 vUv; void main(){ vec2 d=vUv-.5; vec2 ca=d*uCA*(0.5+length(d))*6.0; vec3 col; col.r=texture2D(tDiffuse,vUv+ca).r; col.g=texture2D(tDiffuse,vUv).g; col.b=texture2D(tDiffuse,vUv-ca).b; float l=dot(col,vec3(.299,.587,.114)); col=mix(col,vec3(1.0-l*1.1),uInv); col+=uFlash; float v=1.0-smoothstep(0.5,1.1,length(d*vec2(1.0,.6))); col*=mix(1.0,v,uVig); col*=1.0-uFade; gl_FragColor=vec4(col,1.0);}' });
composer.addPass(post);
function updatePost(t, tvid) { const u = post.uniforms; u.uInv.value = invert; u.uFlash.value = flashW * (invert ? 0 : 1); u.uFade.value = kf(tvid, [[0, 1], [0.3, 0], [VID_DUR - 1.0, 0], [VID_DUR, 1]], lin); u.uCA.value = 0.0007 + caBoost; bloom.strength = 0.5 + Math.min(0.9, flashW * 0.8); }
function drawSpeed(c, t, tvid) { for (const [ts, dur] of SPEED) { const d = t - ts; if (d < 0 || d > dur) continue; const k = d / dur, fr = Math.floor(tvid * 24); c.save(); c.translate(W / 2, H * 0.5); c.strokeStyle = '#fff'; c.lineCap = 'round';
    for (let i = 0; i < 60; i++) { const a = rnd(i * 3.1 + fr) * PI * 2, r0 = (0.28 + rnd(i * 1.9 + fr * 0.3) * 0.2) * H, r1 = H * (0.7 + rnd(i * 7.3) * 0.2); c.globalAlpha = 0.45 * (1 - k); c.lineWidth = (2 + rnd(i * 5.5) * 6) * SC; c.beginPath(); c.moveTo(Math.cos(a) * r0, Math.sin(a) * r0 * 0.9); c.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); c.stroke(); } c.restore(); } }
let lastF = -1;
function renderAt(tvid) { const t = tau(tvid); const frame = Math.floor(tvid * 60); updateScene(t, tvid); updateFx(t, tvid, frame); updateParts(t); shot(t, tvid); updatePost(t, tvid); composer.render(); ctx2.drawImage(renderer.domElement, 0, 0, W, H); drawSpeed(ctx2, t, tvid); }
window.renderAt = renderAt; window.frameDataURL = () => out2d.toDataURL('image/jpeg', 0.93); window.VID_DUR = VID_DUR; window.READY = true;
if (q.has('t')) renderAt(parseFloat(q.get('t')));
