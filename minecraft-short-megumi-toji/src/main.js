// 伏黒恵 vs 伏黒甚爾(マイクラ風・横1920x1080)。効果音は自作。
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { T, HB, HT, HC, tau, VID_DUR, END } from './timeline.js';
import { makeMegumi, makeToji, setPose, worldOf, PX } from './chars.js';
import { buildWorld } from './world.js';
import { mahoraga, tamainu, gama } from './models.js';

const q = new URLSearchParams(location.search);
const SC = parseFloat(q.get('s') ?? '1');
const LAND = q.has('land');
const W = Math.round((LAND ? 1920 : 1080) * SC), H = Math.round((LAND ? 1080 : 1920) * SC);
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

// ---------- キャラ(伏黒恵・伏黒甚爾)・舞台 ----------
const WORLD = buildWorld(scene); const ENV = WORLD.env; for (const n in ENV) ENV[n].g.visible = n === 'S';
{ const e = ENV.S; scene.fog = new THREE.Fog(e.fog[0], e.fog[1], e.fog[2]); hemi.color.set(e.hemi[0]); hemi.groundColor.set(e.hemi[1]); }
scene.remove(moonL); const sunL = new THREE.DirectionalLight(0x9ab0ff, 0.7); sunL.position.set(-12, 40, 20); scene.add(sunL);
const MG = makeMegumi(scene), TJ = makeToji(scene);
renderer.localClippingEnabled = true;
const camL = new THREE.PointLight(0xfff0e0, 2.4, 9, 1.6); camera.add(camL); // アップで顔が暗くならないように、カメラの近くを照らす
// ---- 脱兎(白いウサギ・赤い目) ----
const rbW = new THREE.MeshLambertMaterial({ color: 0xf4f4f8, emissive: 0x5a5a66 }), rbP = new THREE.MeshLambertMaterial({ color: 0xf0a0b0, emissive: 0x402028 }), rbR = new THREE.MeshBasicMaterial({ color: 0xe02030 });
function makeRabbit() { const g = new THREE.Group(); const b = (w, h, d, m, x, y, z, rx = 0, rz = 0) => { const me = new THREE.Mesh(BOX, m); me.scale.set(w, h, d); me.position.set(x, y, z); me.rotation.set(rx, 0, rz); g.add(me); return me; };
  b(0.3, 0.28, 0.5, rbW, 0, 0.3, 0); b(0.24, 0.22, 0.24, rbW, 0, 0.42, 0.3); [-1, 1].forEach(s => { b(0.07, 0.32, 0.05, rbW, s * 0.07, 0.68, 0.26, -0.25, s * 0.12); b(0.035, 0.24, 0.02, rbP, s * 0.07, 0.68, 0.285, -0.25, s * 0.12); b(0.05, 0.05, 0.04, rbR, s * 0.07, 0.46, 0.43); b(0.1, 0.12, 0.2, rbW, s * 0.1, 0.1, 0.12); b(0.12, 0.2, 0.22, rbW, s * 0.12, 0.14, -0.14); }); b(0.1, 0.1, 0.1, rbW, 0, 0.34, -0.28); scene.add(g); return g; }
const RB = Array.from({ length: 76 }, (_, i) => { const g = makeRabbit(); g.visible = false; return { g, i, a: rnd(i * 3.1) * PI * 2, r: Math.sqrt(rnd(i * 5.7)) * 1.5, y: 0.1 + rnd(i * 7.3) * 2.2, t0: 4.95 + i * 0.016, sx: (rnd(i * 2.3) - 0.5) * 0.8 }; });
// ---- 満象(ピンクの大きな象・赤い布・金の模様) ----
function makeEle() { const g = new THREE.Group(); scene.add(g); const pk = new THREE.MeshLambertMaterial({ color: 0xf0b6c0, emissive: 0x4a2a32 }), pk2 = new THREE.MeshLambertMaterial({ color: 0xe6a4b0, emissive: 0x402228 }), rd = new THREE.MeshLambertMaterial({ color: 0xc01820, emissive: 0x300408 }), gd = new THREE.MeshLambertMaterial({ color: 0xd8b030, emissive: 0x4a3808 }), iv = new THREE.MeshLambertMaterial({ color: 0xf4f0e8, emissive: 0x504c44 }), bk = new THREE.MeshBasicMaterial({ color: 0x14141c });
  const b = (w, h, d, m, x, y, z, rx = 0, ry = 0, rz = 0, par = g) => { const me = new THREE.Mesh(BOX, m); me.scale.set(w, h, d); me.position.set(x, y, z); me.rotation.set(rx, ry, rz); par.add(me); return me; };
  b(4.2, 2.6, 2.4, pk, 0, 3.1, 0); b(4.4, 0.35, 2.6, rd, 0, 4.5, -0.1); b(0.35, 1.7, 2.6, rd, 2.2, 3.7, -0.1); b(0.35, 1.7, 2.6, rd, -2.2, 3.7, -0.1);
  [[-1.4, 1], [1.4, 1], [-1.4, -1], [1.4, -1]].forEach(([x, zs]) => { b(0.95, 2.0, 0.95, pk2, x, 1.0, zs * 0.8); [0.6, 1.0, 1.4].forEach(y => b(1.0, 0.1, 1.0, gd, x, y, zs * 0.8)); b(1.0, 0.25, 1.0, iv, x, 0.12, zs * 0.8); });
  const hd = new THREE.Group(); hd.position.set(2.5, 3.6, 0); g.add(hd); b(1.9, 1.9, 1.8, pk, 0, 0, 0, 0, 0, 0, hd); b(1.9, 0.4, 1.9, rd, 0.1, 1.05, 0, 0, 0, 0, hd); b(0.1, 1.0, 1.0, gd, 1.0, 0.2, 0, 0, 0, 0, hd); [-1, 1].forEach(s => { b(0.18, 0.18, 0.04, bk, 0.96, 0.25, s * 0.55, 0, 0, 0, hd); b(0.35, 1.8, 1.5, pk2, -0.2, 0.2, s * 1.1, 0, s * -0.25, 0, hd); b(0.1, 1.8, 0.2, rd, -0.2, 0.2, s * 0.45, 0, s * -0.25, 0, hd); b(1.7, 0.2, 0.2, iv, 1.5, -0.55, s * 0.55, 0, 0, -0.35, hd); });
  const tr = []; let par = hd; for (let i = 0; i < 5; i++) { const t = new THREE.Group(); t.position.set(i ? 0 : 1.0, i ? -0.55 : -0.2, 0); par.add(t); b(0.55 - i * 0.05, 0.62, 0.55 - i * 0.05, i % 2 ? pk2 : pk, 0, -0.3, 0, 0, 0, 0, t); b(0.6 - i * 0.05, 0.08, 0.6 - i * 0.05, gd, 0, -0.1, 0, 0, 0, 0, t); tr.push(t); par = t; }
  b(0.2, 1.2, 0.2, pk2, -2.2, 3.0, 0, 0, 0, 0.3); g.userData.trunk = tr; return g; }
const EL = makeEle(), EL2 = makeEle(), EL2a = makeEle(), EL2b = makeEle(); EL2.visible = EL2a.visible = EL2b.visible = false;
// ---- ウサギ印(恵の両手) ----
const SIGN = (() => { const g = new THREE.Group(); const sk = new THREE.MeshLambertMaterial({ color: 0xf2cdb0, emissive: 0x403028 }); [-1, 1].forEach(s => { const f = new THREE.Mesh(BOX, sk); f.scale.set(0.12, 0.1, 0.1); f.position.set(s * 0.1, 0, 0); g.add(f); for (const k of [-1, 1]) { const e = new THREE.Mesh(BOX, sk); e.scale.set(0.035, 0.16, 0.035); e.position.set(s * 0.1 + k * 0.03, 0.12, 0); e.rotation.z = k * -0.22; g.add(e); } }); g.visible = false; scene.add(g); return g; })();
const shadowEl = new THREE.Mesh(new THREE.CircleGeometry(1, 32), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0.5, depthWrite: false })); shadowEl.rotation.x = -PI / 2; shadowEl.position.y = 0.06; shadowEl.visible = false; scene.add(shadowEl);
// ---- ポーズ ----
const PRE = {
  idle: { Rf: .05, Rab: .1, Lf: .05, Lab: .1 },
  walkA: { Rf: -.5, Lf: .5, lr: .6, ll: -.6, Rab: .1, Lab: .1, lean: .08 }, walkB: { Rf: .5, Lf: -.5, lr: -.6, ll: .6, Rab: .1, Lab: .1, lean: .08 },
  stern: { Rf: .1, Rab: .1, Lf: .1, Lab: .1, headP: .05, lean: .08 },
  seal: { Rf: 1.5, Rab: -.4, Lf: 1.5, Lab: -.4, lean: .1, headP: .1, lr: .2, ll: -.2 },
  look: { headP: -.5, Rf: .1, Lf: .1, lean: -.15 },
  stagger: { lean: -.5, Rf: -.4, Lf: .5, lr: -.4, ll: .4, headP: -.4 },
  brace: { Rf: 3.0, Lf: 3.0, Rab: .15, Lab: .15, lean: -.1, lr: .7, ll: .7, headP: -.4 },
  strain: { Rf: 3.05, Lf: 3.05, Rab: .1, Lab: .1, lean: -.25, lr: 1.0, ll: 1.0, headP: -.5 },
  push: { Rf: 3.1, Lf: 3.1, Rab: .3, Lab: .3, lean: -.45, lr: .6, ll: -.2, headP: -.5 },
  windT: { Rf: 2.6, Lf: 2.2, Rab: .7, Lab: .7, lean: .1, twist: 1.1, lr: .6, ll: -.3 },
  throwT: { Rf: 1.9, Lf: 1.9, Rab: .5, Lab: .5, lean: .5, twist: -1.2, lr: .8, ll: -.6 },
  dust: { Rf: .5, Rab: .5, Lf: .9, Lab: .3, lean: .1, headP: .15 },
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
const MZ = 9.4, TZ = -5.0; // 恵(+z側・-zを向く)、甚爾(-z側・+zを向く)
const bodyOf = (C, y = 0.45) => worldOf(C.torso, [0, y, 0]); const headOf = C => worldOf(C.headPivot, [0, 4 * PX, 0]); const handW = (C, side) => worldOf(side === 'R' ? C.armR : C.armL, [0, -12 * PX - 0.05, 0]);


// ================= ここから後半(鵺・玉犬・蝦蟇・魔虚羅・領域) =================
// ---- 甚爾の釈魂刀と天逆鉾 ----
const swordMat = new THREE.MeshBasicMaterial({ color: 0xf2f6ff, toneMapped: false });
const KAT = new THREE.Group(); { const bl = new THREE.Mesh(BOX, swordMat); bl.scale.set(0.045, 1.15, 0.03); bl.position.y = -0.76; KAT.add(bl); const gd = new THREE.Mesh(BOX, new THREE.MeshLambertMaterial({ color: 0xd8b848 })); gd.scale.set(0.16, 0.04, 0.1); gd.position.y = -0.18; KAT.add(gd); const hl = new THREE.Mesh(BOX, new THREE.MeshLambertMaterial({ color: 0x1a1214 })); hl.scale.set(0.05, 0.3, 0.05); hl.position.y = -0.02; KAT.add(hl); KAT.position.y = -12 * PX; TJ.armR.add(KAT); KAT.visible = false; }
const SPEAR = new THREE.Group(); { const sh = new THREE.Mesh(BOX, new THREE.MeshBasicMaterial({ color: 0xffd860, toneMapped: false })); sh.scale.set(0.07, 2.2, 0.07); sh.position.y = -1.0; SPEAR.add(sh); const bl = new THREE.Mesh(BOX, new THREE.MeshBasicMaterial({ color: 0xff7ab0, toneMapped: false })); bl.scale.set(0.3, 0.8, 0.05); bl.position.y = -2.4; SPEAR.add(bl); for (let k = 0; k < 4; k++) { const pr = new THREE.Mesh(BOX, new THREE.MeshBasicMaterial({ color: 0xffd860, toneMapped: false })); pr.scale.set(0.35, 0.05, 0.05); pr.position.y = -2.0 - k * 0.1; SPEAR.add(pr); } SPEAR.position.y = -12 * PX; TJ.armR.add(SPEAR); SPEAR.visible = false; }
// ---- 鵺(橙の大きな鳥・翼・長い尾・電気) ----
function makeNue() { const g = new THREE.Group(); scene.add(g); const or = new THREE.MeshLambertMaterial({ color: 0xe88a30, emissive: 0x6a3008 }), or2 = new THREE.MeshLambertMaterial({ color: 0xc86a1c, emissive: 0x4a2004 }), yl = new THREE.MeshBasicMaterial({ color: 0xffd860, toneMapped: false }), wh = new THREE.MeshLambertMaterial({ color: 0xf4eee0, emissive: 0x504a40 });
  const b = (w, h, d, m, x, y, z, rx = 0, ry = 0, rz = 0, par) => { const me = new THREE.Mesh(BOX, m); me.scale.set(w, h, d); me.position.set(x, y, z); me.rotation.set(rx, ry, rz); par.add(me); return me; };
  const front = new THREE.Group(), back = new THREE.Group(); g.add(front, back);
  b(1.0, 0.9, 1.2, or, 0, 0, 0.7, 0, 0, 0, front); b(0.7, 0.7, 0.7, or2, 0, 0.35, 1.7, 0, 0, 0, front); b(0.28, 0.2, 0.5, yl, 0, 0.3, 2.2, 0.2, 0, 0, front); [-1, 1].forEach(s => { b(0.12, 0.12, 0.06, new THREE.MeshBasicMaterial({ color: 0x14141c }), s * 0.22, 0.5, 2.06, 0, 0, 0, front); b(0.3, 0.2, 0.3, wh, s * 0.22, 0.85, 1.6, 0, 0, s * 0.3, front); });
  b(0.9, 0.8, 1.4, or2, 0, 0, -0.6, 0, 0, 0, back); b(0.5, 0.4, 2.4, or, 0, -0.1, -2.3, 0.1, 0, 0, back); b(0.9, 0.3, 1.4, or2, 0, -0.1, -3.9, 0.15, 0, 0, back); [-1, 1].forEach(s => { b(0.14, 1.1, 0.14, yl, s * 0.28, -0.85, -0.4, 0.2, 0, 0, back); [-1, 0, 1].forEach(c => b(0.05, 0.05, 0.35, yl, s * 0.28 + c * 0.1, -1.4, -0.2, 0, 0, 0, back)); });
  const wings = [-1, 1].map(s => { const w = new THREE.Group(); w.position.set(s * 0.5, 0.3, 0.7); front.add(w); b(2.0, 0.12, 1.1, or, s * 1.0, 0, 0, 0, 0, 0, w); const o = new THREE.Group(); o.position.set(s * 2.0, 0, 0); w.add(o); b(2.2, 0.1, 0.9, or2, s * 1.1, 0, -0.1, 0, 0, 0, o); b(1.2, 0.08, 0.5, yl, s * 1.8, 0.02, -0.3, 0, 0, 0, o); return { w, o, s }; });
  g.userData = { front, back, wings }; return g; }
function flapNue(N, t, amp = 0.7) { N.userData.wings.forEach(({ w, o, s }) => { const a = Math.sin(t * 11) * amp; w.rotation.z = -s * a; o.rotation.z = -s * a * 0.6; }); }
const NUE = makeNue(), NUE_A = makeNue(), NUE_B = makeNue(); NUE.visible = NUE_A.visible = NUE_B.visible = false;
// ---- 玉犬(渾) ----
function makeDog(s = 0.17) { const d = tamainu(); d.scale.setScalar(s); d.rotation.order = 'YXZ'; const w = new THREE.Group(); w.add(d); scene.add(w); w.userData.model = d; return w; }
const DOG = makeDog(0.17);
// ---- 蝦蟇(羽つき) ----
function makeToad(s = 0.13) { const t = gama(); t.scale.setScalar(s); const w = new THREE.Group(); w.add(t); const wm = new THREE.MeshLambertMaterial({ color: 0xc8e8d0, emissive: 0x405048, side: THREE.DoubleSide }); const wings = [-1, 1].map(sg => { const g = new THREE.Group(); g.position.set(sg * 0.5, 1.0, -0.2); const wi = new THREE.Mesh(BOX, wm); wi.scale.set(1.5, 0.05, 0.9); wi.position.set(sg * 0.75, 0, 0); g.add(wi); w.add(g); return { g, sg }; }); w.userData = { wings, model: t }; scene.add(w); return w; }
const TOADS = Array.from({ length: 4 }, () => makeToad(0.14)); TOADS.forEach(t => (t.visible = false));
// ---- 魔虚羅 ----
const MH = mahoraga(); MH.scale.setScalar(0.082); const MHW = new THREE.Group(); MHW.add(MH); scene.add(MHW); MHW.visible = false; const MR = MH.userData.rig, MHALO = MH.userData.halo;
function poseM(s) { MHW.position.set(s.x, s.y, s.z); MHW.rotation.y = s.yaw; MR.hips.rotation.set(s.flip ?? 0, 0, s.roll ?? 0); MR.torso.rotation.set(s.lean ?? 0, s.twist ?? 0, 0); MR.neck.rotation.x = s.headP ?? 0;
  MR.arms[0].rotation.set(-(s.Rf ?? 0.05), 0, -(s.Rab ?? 0.1)); MR.arms[1].rotation.set(-(s.Lf ?? 0.05), 0, (s.Lab ?? 0.1)); MR.legs[0].rotation.x = -(s.lr ?? 0); MR.legs[1].rotation.x = -(s.ll ?? 0); MR.hips.position.y = 13 * Math.cos(Math.max(Math.abs(s.lr ?? 0), Math.abs(s.ll ?? 0))); }
// ---- 影の円盤(召喚・領域) ----
const SHD = new THREE.Mesh(new THREE.CircleGeometry(1, 48), new THREE.MeshBasicMaterial({ color: 0x07103a, transparent: true, opacity: 0.94, depthWrite: false })); SHD.rotation.x = -PI / 2; SHD.position.y = 0.07; SHD.visible = false; scene.add(SHD);
const SHM = new THREE.Mesh(new THREE.CircleGeometry(1, 48), new THREE.MeshBasicMaterial({ color: 0x07103a, transparent: true, opacity: 0.94, depthWrite: false })); SHM.rotation.x = -PI / 2; SHM.position.y = 0.07; SHM.visible = false; scene.add(SHM);
const DOM = new THREE.Mesh(new THREE.CircleGeometry(1, 64), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { time: { value: 0 }, a: { value: 1 } },
  vertexShader: 'varying vec2 vU; void main(){ vU=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
  fragmentShader: 'uniform float time,a; varying vec2 vU; void main(){ float r=length(vU); float w=0.5+0.5*sin(r*38.0-time*5.0)*sin(atan(vU.y,vU.x)*7.0+time*1.5); vec3 c=mix(vec3(0.01,0.02,0.1),vec3(0.06,0.16,0.62),w*0.5*(1.0-r)); c+=vec3(0.2,0.6,1.0)*pow(max(0.0,1.0-abs(r-0.97)*30.0),2.0)*1.4; gl_FragColor=vec4(c,a*(0.96-0.1*r));}' }));
DOM.rotation.x = -PI / 2; DOM.position.y = 0.08; DOM.visible = false; scene.add(DOM);
// ---- 鎖(万里ノ鎖) ----
const CHAIN = Array.from({ length: 36 }, () => { const m = new THREE.Mesh(BOX, new THREE.MeshBasicMaterial({ color: 0xdfe6f0, toneMapped: false })); m.visible = false; scene.add(m); return m; });
// ---- 血(恵の額から) ----
const BLOOD = new THREE.Mesh(BOX, new THREE.MeshBasicMaterial({ color: 0xb01020 })); BLOOD.scale.set(0.05, 0.28, 0.02); BLOOD.position.set(-0.06, 0.12, 0.245); MG.head.add(BLOOD); BLOOD.visible = false; const BLOOD2 = BLOOD.clone(); BLOOD2.scale.set(0.04, 0.2, 0.02); BLOOD2.position.set(0.04, 0.16, 0.245); MG.head.add(BLOOD2); BLOOD2.visible = false;
// ---- 第2波の脱兎・玉犬・蝦蟇・満象・鵺(領域から無限に出てくる式神) ----
const RB2 = Array.from({ length: 64 }, (_, i) => { const g = makeRabbit(); g.visible = false; return { g, i, ang: rnd(i * 4.3) * PI * 2, rad: 11 + rnd(i * 6.1) * 8, tIn: 63.2 + i * 0.07, tHit: 64.4 + rnd(i * 3.9) * 5.4 }; });
const DG2 = Array.from({ length: 5 }, (_, i) => ({ g: makeDog(0.13), i, ang: i * 1.26 + 0.4, rad: 14, tIn: 63.4 + i * 0.5, tHit: 65.0 + i * 0.9 }));
const TD2 = Array.from({ length: 5 }, (_, i) => ({ g: makeToad(0.11), i, ang: i * 1.26 + 1.0, rad: 13, tIn: 63.6 + i * 0.5, tHit: 65.4 + i * 0.9 }));
const EL3 = [makeEle(), makeEle()]; const EL3S = EL3.map((e, i) => ({ g: e, ang: i ? 2.4 : 5.2, rad: 15, tIn: 64.0 + i * 1.2, tHit: 66.8 + i * 1.6 })); EL3.forEach(e => { e.visible = false; e.scale.setScalar(0.7); });
const NU3 = [makeNue(), makeNue(), makeNue()]; const NU3S = NU3.map((n, i) => ({ g: n, ang: i * 2.1, tIn: 64.6 + i * 0.5, tHit: 67.4 + i * 0.9 })); NU3.forEach(n => { n.visible = false; n.scale.setScalar(0.8); });
// ---- ポーズ(後半の追加) ----
Object.assign(PRE, {
  summon: { Rf: 1.5, Rab: 0.3, Lf: 0.6, Lab: 0.4, lean: 0.1, headP: -0.2 },
  hang: { Rf: 3.1, Lf: 3.1, Rab: 0.1, Lab: 0.1, lr: 0.2, ll: -0.2, lean: 0.05 },
  tumble: { flip: -3.0, lean: -0.2, Rf: -0.8, Lf: -0.8, Rab: 0.7, Lab: 0.7, lr: 0.4, ll: -0.3 },
  landing: { lean: 0.9, lr: 1.1, ll: 0.6, Rf: 1.0, Lf: 0.5, headP: -0.2 },
  crouch: { Rf: 0.9, Lf: 0.6, lean: 0.55, lr: 0.9, ll: 0.9, headP: -0.2 },
  jumpT: { Rf: 2.6, Lf: 1.2, Rab: 0.3, Lab: 0.4, lean: -0.1, lr: 1.1, ll: 0.1, headP: -0.2 },
  dive: { Rf: 3.0, Lf: 1.4, Rab: 0.2, Lab: 0.5, lean: 0.6, lr: 0.3, ll: 0.5, headP: 0.2 },
  slashDive: { Rf: 2.2, Lf: 0.8, Rab: 0.1, Lab: 0.4, lean: 1.0, lr: 0.9, ll: -0.4, twist: -0.6 },
  slashR: { Rf: 1.7, Rab: 0, Lf: 0.4, Lab: 0.3, lean: 0.5, lr: 0.9, ll: -0.7, twist: -1.0, headP: 0.1 },
  slashL: { Rf: 1.7, Rab: 0, Lf: 0.4, Lab: 0.3, lean: 0.5, lr: -0.7, ll: 0.9, twist: 1.0, headP: 0.1 },
  slashV: { Rf: 3.0, Lf: 1.0, lean: 0.7, lr: 0.8, ll: -0.5, twist: 0.2 },
  bound: { Rf: 0.5, Rab: 1.35, Lf: 0.5, Lab: 1.35, lr: -0.45, ll: 0.45, lean: 0.05, headP: 0.1 },
  hurt: { lean: -0.8, Rf: -0.6, Lf: -0.6, Rab: 0.9, Lab: 0.9, lr: -0.5, ll: 0.3, headP: -0.5 },
  kickW: { lean: 0.2, lr: -0.9, ll: 0.3, Rf: 0.8, Lf: 0.2 },
  kick: { lr: 1.5, ll: -0.3, lean: -0.3, Rf: 0.9, Lf: 0.2, Lab: 0.6 },
  punchR: { Rf: 1.57, Rab: 0, Lf: 1.1, Lab: -0.2, lean: 0.65, lr: 0.9, ll: -0.7, twist: -0.5, headP: 0.1 },
  punchL: { Lf: 1.57, Lab: 0, Rf: 1.1, Rab: -0.2, lean: 0.65, lr: -0.7, ll: 0.9, twist: 0.5, headP: 0.1 },
  windR: { Rf: -0.4, Lf: 1.3, Lab: -0.2, lean: -0.25, twist: 0.6, lr: 0.4, ll: -0.3, headP: 0.1 },
  windL: { Lf: -0.4, Rf: 1.3, Rab: -0.2, lean: -0.25, twist: -0.6, lr: -0.3, ll: 0.4, headP: 0.1 },
  sit: { lr: 1.4, ll: 1.4, lean: -0.15, Rf: 0.3, Lf: 0.3, headP: 0.5 },
  sealM: { Rf: 1.6, Rab: -0.3, Lf: 1.6, Lab: -0.3, lean: 0.1, headP: 0.2 },
  caught: { Rf: 2.4, Lf: 0.4, Rab: 0.5, lean: -0.3, lr: 0.3, ll: -0.3, headP: -0.2 },
  flung: { flip: -1.2, lean: -0.3, Rf: -0.6, Lf: -0.6, Rab: 0.8, Lab: 0.8, lr: 0.4, ll: -0.3 },
  chainT: { Rf: 1.9, Lf: 0.5, Rab: 0.4, lean: 0.4, twist: -0.8, lr: 0.9, ll: -0.5 },
  grapple: { Rf: 1.55, Lf: 1.55, Rab: -0.1, Lab: -0.1, lean: 0.45, lr: 0.9, ll: -0.5, headP: 0.1 },
  stab: { Rf: 3.14, Lf: 1.0, lean: 0.3, lr: 0.3, ll: 0.3, headP: 0.2 },
  urge: { Rf: 1.0, Rab: 0.6, Lf: 0.4, Lab: 0.3, lean: 0.05, headP: 0.1 },
  sealD: { Rf: 1.6, Rab: -0.3, Lf: 1.6, Lab: -0.3, lean: 0.15, headP: 0.3 },
  spearUp: { Rf: 3.14, Lf: 1.4, lean: -0.2, lr: 0.4, ll: -0.2, headP: -0.2 },
  spearCut: { Rf: 2.0, Lf: 1.0, lean: 0.9, lr: 1.0, ll: -0.6, twist: -0.9 },
  surrender: { Rf: 3.1, Lf: 3.1, Rab: 0.3, Lab: 0.3, lean: 0.05, headP: 0.3 },
  kneel: { Rf: 3.1, Lf: 3.1, Rab: 0.3, Lab: 0.3, lr: 1.3, ll: -0.5, lean: 0.35, headP: 0.4 },
});
// ---- キー: 恵と甚爾(全編) ----
const arc = (t0, t1, p0, p1, h, n, pose, yb0 = 0, yb1 = 0) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n; return [t0 + (t1 - t0) * u, pose, { x: p0.x + (p1.x - p0.x) * u, z: p0.z + (p1.z - p0.z) * u, y: yb0 + (yb1 - yb0) * u + 4 * h * u * (1 - u) }]; });
const barrageKeys = (hits, zT, zM, drift = 0) => { const kT = [], kM = []; hits.forEach((t, i) => { const L = i % 2 === 0; kM.push([t - 0.06, L ? 'windR' : 'windL', { z: zM + 0.4 - drift * i, x: L ? 0.05 : -0.05 }], [t, L ? 'punchR' : 'punchL', { z: zM - drift * i }]); kT.push([t - 0.06, 'bound', { z: zT }], [t + 0.02, 'hurt', { z: zT + 0.1 + 0.02 * (i % 3) }]); }); return [kT, kM]; };
const [bkT, bkM] = barrageKeys(HB, 12.6, 14.5);
const MK = compile([
  [0, 'idle', { x: 0, y: 0, z: MZ, yaw: PI }], [2.2, 'stern'], [3.8, 'stern'], [4.0, 'seal'], [4.9, 'seal'], [5.3, 'stern'], [7.4, 'stern'], [7.8, 'look'], [9.6, 'look'], [9.9, 'stagger', { z: MZ + 0.7 }], [10.6, 'stern'], [16.3, 'stern'],
  [16.6, 'summon'], [17.2, 'summon', { y: 0.2 }], [17.45, 'hang', { z: 9.6 }], [21.0, 'hang'], [21.15, 'tumble', { y: 19, z: 17.8 }], [22.0, 'tumble', { y: 3.5, z: 18 }], [22.4, 'landing', { y: 0, z: 18 }], [23.0, 'stern'], [23.35, 'summon'], [24.2, 'stern'], [26.2, 'stern'], [26.4, 'summon'], [27.3, 'stern', { z: 18 }], [28.2, 'stern', { z: 16.5 }],
  ...bkM, [31.4, 'stern', { z: 14.0 }], [33.0, 'stern'], [35.9, 'stern'], [36.2, 'hurt', { y: 0.3, z: 14.3 }], [36.5, 'tumble', { y: 2.0, z: 20 }], [36.8, 'hurt', { y: 1.8, z: 24.4 }], [37.3, 'sit', { y: 0, z: 24.3 }], [37.9, 'sit'], [38.0, 'sealM'], [39.9, 'sealM'], [40.6, 'sealM', { y: -2.4, z: 24.3 }], [58.8, 'sealM', { y: -2.4, z: 14 }], [59.3, 'stern', { y: 0, z: 14 }], [60.8, 'stern'], [61.2, 'sealD'], [62.0, 'sealD'], [62.5, 'sealD', { y: -2.4 }], [73.0, 'sealD', { y: -2.4, z: 14 }], [73.5, 'surrender', { y: 0, z: 14 }], [74.5, 'kneel'], [80.5, 'kneel'],
]);
const TK = compile([
  [0, 'walkA', { x: 0, y: 0, z: -15, yaw: 0 }], [0.6, 'walkB', { z: -12.4 }], [1.2, 'walkA', { z: -10 }], [1.8, 'walkB', { z: -7.4 }], [2.4, 'idle', { z: TZ }], [9.0, 'idle'], [9.5, 'brace'], [9.8, 'strain', { y: -0.18 }], [10.2, 'strain', { y: -0.25 }], [11.0, 'strain', { y: -0.2 }], [11.25, 'push', { y: 0 }], [11.7, 'windT'], [12.0, 'throwT'], [12.6, 'idle'], [13.4, 'idle'], [14.0, 'dust'], [14.9, 'dust'], [15.6, 'idle'], [17.8, 'idle'],
  [18.6, 'crouch', { y: -0.22 }], [19.0, 'jumpT', { y: 0.5, z: -4.2 }], ...arc(19.0, 20.4, { x: 0, z: -4.2 }, { x: 0, z: 16 }, 6, 6, 'jumpT', 0.5, 28), [20.8, 'dive', { x: 0, y: 24.6, z: 17 }], [21.0, 'slashDive', { y: 21.5, z: 17.3 }], [21.3, 'dive', { y: 16.5, z: 15.4 }], [21.9, 'dive', { y: 6.5, z: 12.4 }], [22.3, 'landing', { y: 0.2, z: 10.5 }], [22.8, 'idle', { y: 0, z: 10 }], [24.0, 'walkA', { z: 10.3 }], [24.6, 'walkB', { z: 11 }], [25.2, 'walkA', { z: 11.6 }], [25.8, 'walkB', { z: 12.2 }], [26.4, 'idle', { z: 12.6 }], [27.3, 'bound', { z: 12.6 }],
  ...bkT, [31.5, 'bound'], [32.9, 'bound'], [33.05, 'hurt', { z: 13.8 }], [33.6, 'idle', { z: 13.4 }], [33.9, 'slashR'], [34.0, 'slashR'], [34.15, 'idle'], [34.25, 'slashL'], [34.3, 'slashL'], [34.45, 'idle'], [34.55, 'slashR'], [34.6, 'slashR'], [35.0, 'idle'], [35.2, 'slashV'], [35.4, 'slashV'], [35.8, 'idle'], [36.0, 'kickW', { z: 13.4 }], [36.2, 'kick', { z: 13.8 }], [36.6, 'idle', { z: 13.4 }], [38.0, 'idle', { z: 12.4 }], [41.0, 'idle', { z: 12.4 }],
  [44.8, 'idle', { z: 3 }], [45.0, 'caught', { y: 1.0, z: 3.2 }], [45.2, 'flung', { y: 1.6, z: 0 }], [45.6, 'tumble', { y: 1.0, z: -5 }], [45.95, 'landing', { y: 0, z: -8.5 }], [46.2, 'chainT', { z: -8.5 }], [46.8, 'chainT'], [47.2, 'throwT', { z: -8.5 }], [47.6, 'idle', { z: -8 }], [48.2, 'idle', { z: -6 }], [48.6, 'grapple', { z: -1.3 }], [49.9, 'grapple', { z: -1.9 }], [50.0, 'flung', { y: 1.5, z: -3 }], [50.4, 'flung', { y: 2.8, z: -13 }], [50.8, 'flung', { y: 3.0, z: -25 }],
  [53.9, 'dive', { x: 0, y: 44, z: 2.4 }], [54.3, 'stab', { y: 3.6, z: 2.3 }], [54.55, 'stab', { y: 3.6, z: 2.3 }], [58.2, 'idle', { y: 0, z: 2.5 }], [58.5, 'idle'], [59.8, 'urge', { z: 3.0 }], [60.8, 'urge'], [61.4, 'idle'], [62.4, 'idle', { z: 4 }], [69.4, 'idle'], [70.2, 'spearUp'], [71.8, 'spearUp'], [72.4, 'spearCut'], [73.2, 'idle', { z: 4 }], [80.5, 'idle'],
]);

// 空の月(四角い光る月)
{ const mm = new THREE.Mesh(new THREE.BoxGeometry(16, 16, 2), new THREE.MeshBasicMaterial({ color: 0xcfe0ff, toneMapped: false, fog: false })); mm.position.set(-70, 95, -190); mm.rotation.set(0, 0.5, 0.3); scene.add(mm); const mg2 = new THREE.Mesh(new THREE.BoxGeometry(26, 26, 1), new THREE.MeshBasicMaterial({ color: 0x5a78d0, transparent: true, opacity: 0.25, toneMapped: false, fog: false })); mg2.position.copy(mm.position).add(V3(0, 0, 2)); mg2.rotation.copy(mm.rotation); scene.add(mg2); }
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
const DUST = [0x8a8678, 0x6a665a, 0x4a463c, 0xc8c4b8], WHITE = [0xffffff, 0xe8e8f0, 0xf4f0ff], PINK = [0xf0b6c0, 0xe6a4b0, 0xc01820, 0xd8b030], ORG = [0xe88a30, 0xc86a1c, 0xffd860, 0xfff0a0], LAV = [0x9c94cc, 0x8c84c0, 0xaaa2d6, 0xe8c040, 0x1c1428], DARK = [0x14101c, 0x2a2a38, 0x6a3aa0];
burst(T.swarm, [0, 0.3, MZ - 0.5], 160, { speed: 6, up: 2, life: 1.4, size: 0.18, g: 5, cols: [0x14141c, 0x2a2a38, 0xffffff], seed: 1, spread: 3, tspan: 1.2 });
burst(T.impact, [0, 0.3, TZ], 280, { speed: 12, up: 5, life: 1.8, size: 0.4, g: 11, cols: DUST, seed: 2, spread: 4 });
burst(T.impact, [0, 2.4, TZ], 200, { speed: 9, up: 4, life: 1.5, size: 0.22, g: 4, cols: WHITE, seed: 3, spread: 2, glowing: true });
burst(T.push, [0, 0.2, TZ], 80, { speed: 6, up: 3, life: 1.2, size: 0.3, g: 9, cols: DUST, seed: 4, spread: 3 });
burst(T.throw, [0, 3.2, TZ], 120, { speed: 8, up: 3, life: 1.2, size: 0.3, g: 6, cols: DUST, seed: 5, spread: 3 });
burst(T.crash, [19, 3, 1.5], 380, { speed: 16, up: 6, life: 2.4, size: 0.8, g: 9, cols: [0x16243e, 0x9ad0ff, 0xffe2a8, 0x3a3e4c, 0x6a6a78, 0xf0b6c0], seed: 6, dir: [-1, 0.25, 0], spread: 2.4 });
burst(T.crash, [19, 1, 1.5], 160, { speed: 7, up: 3, life: 2.0, size: 0.5, g: 8, cols: DUST, seed: 7, spread: 6 });
burst(T.nue, [0, 20, 22], 60, { speed: 5, up: 2, life: 1.0, size: 0.2, g: 0, cols: ORG, seed: 8, spread: 3, glowing: true });
burst(T.slashNue, [0, 21, 18], 360, { speed: 16, up: 3, life: 2.2, size: 0.5, g: 8, cols: ORG, seed: 9, spread: 3, glowing: true });
burst(T.slashNue, [0, 21, 18], 160, { speed: 10, up: 2, life: 1.8, size: 0.3, g: 7, cols: [0xe88a30, 0xc86a1c, 0xf4eee0], seed: 10, spread: 3 });
burst(T.land, [0, 0.3, 18], 160, { speed: 8, up: 4, life: 1.6, size: 0.35, g: 10, cols: DUST, seed: 11, spread: 3 });
burst(22.3, [0, 0.3, 10.2], 120, { speed: 7, up: 3, life: 1.5, size: 0.35, g: 10, cols: DUST, seed: 12, spread: 3 });
burst(T.dogUp, [1.8, 0.3, 17.2], 100, { speed: 5, up: 3, life: 1.4, size: 0.2, g: 5, cols: DARK, seed: 13, spread: 2, glowing: true });
burst(T.toads, [0, 0.3, 12.6], 140, { speed: 6, up: 3, life: 1.4, size: 0.2, g: 5, cols: [0x9ad8a0, 0xffffff, 0x14101c], seed: 14, spread: 6 });
burst(T.eleHit, [0, 0.5, 11.4], 240, { speed: 11, up: 5, life: 1.8, size: 0.4, g: 10, cols: DUST, seed: 15, spread: 3 });
burst(T.dogKill[2], [0, 0.8, 14.3], 220, { speed: 10, up: 4, life: 1.8, size: 0.3, g: 8, cols: [0x2a2a36, 0x3a3a4a, 0xe02030, 0xf0eef4], seed: 16, spread: 2 });
burst(T.eleSplit, [0, 3, 11.4], 320, { speed: 12, up: 4, life: 2.0, size: 0.45, g: 9, cols: PINK, seed: 17, spread: 3 });
burst(T.wall, [0, 2, 24.2], 300, { speed: 12, up: 4, life: 2.2, size: 0.5, g: 9, cols: [0x16243e, 0x9ad0ff, 0xffe2a8, 0x3a3e4c, 0x6a6a78], seed: 18, dir: [0, 0.1, -1], spread: 2.6 });
burst(T.maho, [0, 0.3, 6], 260, { speed: 9, up: 5, life: 1.8, size: 0.4, g: 9, cols: DARK, seed: 19, spread: 4, glowing: true });
burst(T.mahoThrown + 0.6, [8, 0.3, 10], 140, { speed: 8, up: 4, life: 1.5, size: 0.4, g: 10, cols: DUST, seed: 20, spread: 4 });
burst(T.thru, [0, 3, -24.2], 340, { speed: 14, up: 4, life: 2.4, size: 0.6, g: 9, cols: [0x16243e, 0x9ad0ff, 0xffe2a8, 0x3a3e4c, 0x6a6a78], seed: 21, dir: [0, 0.1, 1], spread: 2.4 });
burst(54.3, [0, 3.4, 2.3], 200, { speed: 9, up: 3, life: 1.6, size: 0.35, g: 8, cols: LAV, seed: 22, spread: 2.4, glowing: true });
burst(T.vanish, [0, 2, 2], 520, { speed: 16, up: 6, life: 2.8, size: 0.5, g: 8, cols: LAV, seed: 23, spread: 3 });
burst(T.vanish, [0, 4, 2], 200, { speed: 12, up: 5, life: 2.6, size: 0.35, g: 6, cols: [0xe8c040, 0xffe060, 0xffffff], seed: 24, spread: 3, glowing: true });
burst(T.domain, [0, 0.5, 4], 300, { speed: 14, up: 3, life: 2.0, size: 0.3, g: 6, cols: DARK, seed: 25, spread: 8, glowing: true });
burst(T.shatter, [0, 4, 4], 600, { speed: 24, up: 8, life: 2.8, size: 0.8, g: 8, cols: [0x050510, 0x18105a, 0x2ad8ff, 0xa040ff, 0xffffff], seed: 26, spread: 14, glowing: true });
// 領域で倒される式神たちの散り(各個体の最期の位置は決定的に計算)
const SW_C = V3(0, 0, 4); const swDeathPos = (ang, d = 1.1) => V3(Math.cos(ang) * d, 0.8, 4 + Math.sin(ang) * d);
RB2.forEach(r => burst(r.tHit, swDeathPos(r.ang).toArray(), 14, { speed: 4, up: 2, life: 0.9, size: 0.18, g: 6, cols: WHITE, seed: 100 + r.i, spread: 1, glowing: true }));
DG2.forEach(d => burst(d.tHit, swDeathPos(d.ang).toArray(), 40, { speed: 7, up: 3, life: 1.2, size: 0.3, g: 8, cols: [0x2a2a36, 0x3a3a4a, 0xe02030], seed: 200 + d.i, spread: 1.4 }));
TD2.forEach(d => burst(d.tHit, swDeathPos(d.ang).toArray(), 40, { speed: 7, up: 3, life: 1.2, size: 0.3, g: 8, cols: [0x8cc46a, 0x6ea850, 0xffffff], seed: 300 + d.i, spread: 1.4 }));
EL3S.forEach((e, i) => burst(e.tHit, swDeathPos(e.ang, 2.4).toArray(), 90, { speed: 10, up: 4, life: 1.6, size: 0.4, g: 9, cols: PINK, seed: 400 + i, spread: 2 }));
NU3S.forEach((n, i) => burst(n.tHit, swDeathPos(n.ang, 1.6).toArray().map((v, k) => k === 1 ? 2.4 : v), 90, { speed: 10, up: 3, life: 1.6, size: 0.3, g: 7, cols: ORG, seed: 500 + i, spread: 2, glowing: true }));

// ---------- 状態 ----------
let flashW = 0, invert = 0, shakeAmp = 0, caBoost = 0, bd = null; const SPEED = [[T.impact, 0.3], [T.throw, 0.3], [T.crash, 0.25], [T.slashNue, 0.3], [T.eleHit, 0.3], [T.thru, 0.3], [T.dropStab, 0.3], [T.cut, 0.3]];
const clipify = (root, plane) => root.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.clippingPlanes = [plane]; o.material.clipShadows = true; } });
const PLNA = new THREE.Plane(), PLNB = new THREE.Plane(), PLEA = new THREE.Plane(), PLEB = new THREE.Plane(); clipify(NUE_A, PLNA); clipify(NUE_B, PLNB); clipify(EL2a, PLEA); clipify(EL2b, PLEB);
const elPos = t => { const e = { x: 0, y: 40, z: TZ, rx: 0, ry: 0, rz: 0, vis: t >= T.drop - 0.2 };
  if (t < T.impact) { const k = clamp((t - T.drop) / (T.impact - T.drop)); e.y = 2.8 + (40 - 2.8) * (1 - k * k); e.rz = 0.15 * (1 - k); }
  else if (t < T.push) { e.y = 2.8 - 0.12 * Math.sin((t - T.impact) * 9) * 0.5 - 0.25 * smooth(clamp((t - T.impact) / 0.3)) * (1 - smooth(clamp((t - T.impact - 0.8) / 0.6))); e.rz = 0.05 * Math.sin((t - T.impact) * 14); }
  else if (t < T.throw) { const k = smooth(clamp((t - T.push) / (T.throw - T.push))); e.y = 2.8 + 1.8 * k; e.rz = 0.5 * k; e.x = 0.6 * k; }
  else { const d = t - T.throw; const v = 19.5, g = 6; const tt = Math.min(d, 1.1); e.x = 0.6 + v * tt; e.z = TZ + 6.2 * tt; e.y = 4.6 + 2.2 * tt - g * tt * tt * 0.5; e.rz = 0.5 + 5.2 * tt; e.ry = 0.5 * tt; if (d >= 1.1) { const f = clamp((d - 1.1) / 0.9); e.x = 0.6 + v * 1.1 - 2.4 * f; e.z = TZ + 6.2 * 1.1; e.y = Math.max(0.0, 4.6 + 2.2 * 1.1 - g * 1.21 * 0.5 - 9 * f * f); e.rz = 5.2 * 1.1 + 0.5 + 0.6 * f; e.vis = d < 1.9 || true; } }
  if (t > T.crash + 1.6) e.vis = false; return e; };
const nuePos = t => { const p = { x: 0, y: 22, z: 18, yaw: 0, roll: 0, vis: t >= T.nue && t < T.slashNue };
  if (t < 17.45) { const k = clamp((t - T.nue) / (17.45 - T.nue)); const e = k * k; p.x = 3 * (1 - e); p.y = 26 + (2.6 - 26) * e; p.z = 26 + (9.6 - 26) * e; p.yaw = PI; p.roll = 0.3 * (1 - k); }
  else { const u = (t - 17.45); p.x = 0; p.y = u < 1 ? 2.6 + 7.4 * smooth(u) : 10 + 12 * smooth(clamp((u - 1) / 2.0)); p.z = u < 1 ? 9.6 + 3.4 * u : 13 + 5 * smooth(clamp((u - 1) / 2.0)); p.yaw = PI * (1 - smooth(clamp(u / 0.8))); p.roll = 0.2 * Math.sin(u * 3); }
  return p; };
const TOADP = [[-3.2, 11.4], [3.2, 11.4], [-3.2, 14.2], [3.2, 14.2]];
const mahoState = t => { const s = { x: 0, y: 0, z: 6, yaw: PI, vis: t >= T.maho && t < T.vanish, Rf: 0.05, Lf: 0.05, Rab: 0.1, Lab: 0.1, lean: 0, twist: 0, lr: 0, ll: 0, flip: 0, roll: 0, headP: 0 };
  if (t < 41.4) { const k = smooth(clamp((t - T.maho) / 1.4)); s.y = -3.2 * (1 - k); }
  else if (t < 44.4) { const sw = Math.sin(t * 17) * 0.12; s.lean = -0.18 + sw; s.Rf = 0.3 + 0.3 * Math.sin(t * 9); s.Lf = 0.3 - 0.3 * Math.sin(t * 9); s.twist = 0.25 * Math.sin(t * 13); }
  else if (t < 45.0) { s.Rf = 1.2; s.Lf = 1.2; s.lean = 0.1; }
  else if (t < 45.4) { s.Rf = 2.0; s.Rab = 0.1; s.lr = 1.4; s.lean = 0.2; s.z = 5.4; }
  else if (t < T.chain) { s.z = 5.4; }
  else if (t < T.mahoThrown) { s.z = 5.4; s.Rf = 0.05; s.Lf = 0.05; s.Rab = 0.1; s.lean = 0.2 * Math.sin(t * 20); }
  else if (t < 47.8) { const k = clamp((t - T.mahoThrown) / 0.6); s.x = 8 * easeOut(k); s.z = 5.4 + 4.6 * easeOut(k); s.y = 1.8 * Math.sin(k * PI); s.roll = 5.0 * k; s.flip = 0.0; s.Rf = 0.6; s.Lf = 0.6; }
  else if (t < 48.2) { s.x = 8; s.z = 10; s.lean = 0.2; }
  else if (t < 48.6) { const k = smooth(clamp((t - 48.2) / 0.4)); s.x = 8 * (1 - k); s.z = 10 + (0.9 - 10) * k; s.lr = 0.4 * Math.sin(t * 14); s.ll = -s.lr; }
  else if (t < T.tojiThrown) { s.x = 0; s.z = 0.9 + 0.5 * Math.sin((t - 48.6) * 3.2); s.Rf = 1.55; s.Lf = 1.55; s.Rab = -0.1; s.Lab = -0.1; s.lean = 0.45; s.lr = 0.6; s.ll = -0.3; }
  else if (t < 50.6) { const k = clamp((t - T.tojiThrown) / 0.3); s.z = 0.9; s.Rf = 1.5 - 1.0 * k; s.Lf = 1.5 - 1.0 * k; s.twist = -1.0 + 2.0 * k; s.lean = 0.5; }
  else if (t < T.dropStab) { const k = smooth(clamp((t - T.victory) / 0.6)); s.z = 1.8; s.Rf = 0.05 + 3.0 * k; s.Lf = 0.05 + 3.0 * k; s.Rab = 0.3; s.Lab = 0.3; s.headP = -0.4 * k; s.lean = -0.2 * k; }
  else if (t < T.vanish) { s.z = 2.2; const fl = (t - 54.3); s.Rf = 3.0 - 2.0 * smooth(clamp(fl / 0.3)); s.Lf = s.Rf; s.lean = -0.1 + 0.18 * Math.sin(t * 21); s.twist = 0.3 * Math.sin(t * 17); s.headP = 0.3; if (t > 54.3 && t < 54.4) s.y = -0.3; }
  return s; };
function updateScene(t, tvid) {
  const sky = WORLD.anim.skyS.material.uniforms; const dm = t >= T.domain && t < T.shatter ? clamp((t - T.domain) / 0.6) : 0; sky.t.value.set(0x040a2c).lerp(new THREE.Color(0x060c30), dm); sky.b.value.set(0x1e2e78).lerp(new THREE.Color(0x101a58), dm); scene.fog.color.set(0x0e1a44).lerp(new THREE.Color(0x070d30), dm); hemi.intensity = 0.95 - 0.35 * dm;
  WORLD.anim.blink.forEach(b => (b.m.visible = Math.sin(tvid * 3 + b.ph) > 0.2)); WORLD.anim.cut.forEach(c => { c.up.position.copy(c.base0); c.up.rotation.set(0, 0, 0); c.up.visible = true; c.edge.visible = false; });
  const mp = evalActor(MK, t, 0); let tp = evalActor(TK, t, 1.7);
  // ---- 甚爾の瞬間移動(魔虚羅への連続斬り・みじん切り) ----
  let tojiVis = true; const mS = mahoState(t); const mc = V3(mS.x, 0, mS.z);
  const tele = (list, lo, hi, rad) => { let r = null; list.forEach((tm, i) => { if (t > tm - 0.07 && t < tm + 0.13) { const a = rnd(i * 7.7 + rad) * PI * 2; const px = mc.x + Math.cos(a) * rad, pz = mc.z + Math.sin(a) * rad; const yy = (i % 3 === 0 ? 0 : i % 3 === 1 ? 1.4 : 2.6) * 1.0; r = { x: px, y: yy, z: pz, yaw: Math.atan2(mc.x - px, mc.z - pz), pose: ['slashR', 'slashL', 'slashV'][i % 3], i }; } }); return r; };
  let tel = null; if (t >= 41.4 && t < 44.5) { tel = tele(HT, 0, 0, 3.0); tojiVis = !!tel; } if (t >= 54.5 && t < T.vanish - 0.1) { tel = tele(HC, 0, 0, 2.3); tojiVis = !!tel; }
  if (tel) { const base = { ...DEF, ...PRE[tel.pose] }; for (const n of POSEK) base[n] ??= 0; tp = { ...base, x: tel.x, y: tel.y, z: tel.z, yaw: tel.yaw }; }
  if (t >= 50.9 && t < 53.9) tojiVis = false;       // ビルの中
  if (t >= 40.6 && t < 41.4) tojiVis = true;
  if (t >= 62.5 && t < 63.0) tojiVis = true;
  setPose(TJ, tp); TJ.root.visible = tojiVis;
  // 恵: 鵺に吊られる/影に沈む
  const mgp = { ...mp }; if (t >= 17.45 && t < T.slashNue) { const n = nuePos(t); mgp.x = n.x; mgp.y = n.y - 1.95; mgp.z = n.z - (t < 18.2 ? 0.1 : 0.7) * Math.cos(n.yaw); mgp.yaw = PI; }
  setPose(MG, mgp); MG.root.visible = !((t > 40.7 && t < 58.8) || (t > 62.6 && t < 73.0)); MG.shadow.visible = MG.root.position.y < 0.3;
  BLOOD.visible = BLOOD2.visible = t >= 36.9 && t < 40.6; if (BLOOD.visible) { const k = clamp((t - 36.9) / 1.6); BLOOD.scale.y = 0.15 + 0.4 * k; BLOOD2.scale.y = 0.1 + 0.3 * k; }
  // 刀・槍
  KAT.visible = t >= T.nue - 1 && !(t >= 70.5 && t < T.shatter + 0.4); SPEAR.visible = t >= T.spear && t < T.shatter + 0.5; KAT.rotation.set(0, 0, 0);
  // 満象(第1)
  const e = elPos(t); EL.visible = e.vis && t < T.crash + 1.8; EL.position.set(e.x, e.y, e.z); EL.rotation.set(e.rx, e.ry, e.rz); EL.userData.trunk.forEach((g, i) => { g.rotation.z = Math.sin(tvid * 3 + i * 0.7) * 0.18 - 0.1 * i * (t > T.impact ? 1 : 0.3); });
  shadowEl.visible = t >= T.shadow && t < T.throw + 0.3; if (shadowEl.visible) { const k = clamp((t - T.shadow) / (T.impact - T.shadow)); shadowEl.position.set(0, 0.06, TZ); shadowEl.scale.set(0.3 + 3.0 * k, 0.3 + 3.0 * k, 1); shadowEl.material.opacity = 0.15 + 0.4 * k; if (t >= T.impact) { shadowEl.scale.set(3.4, 3.4, 1); shadowEl.material.opacity = 0.5; } }
  RB.forEach(r => { const g = r.g; const d = t - r.t0; if (d < 0 || t >= T.impact + 0.05) { g.visible = false; return; } g.visible = true; const dur = 1.5, k = clamp(d / dur);
    const sx = r.sx, sz = MZ - 0.9, tx = Math.cos(r.a) * r.r, tz = TZ + Math.sin(r.a) * r.r;
    if (k < 1) { const e2 = easeOut(k); g.position.set(sx + (tx - sx) * e2, Math.abs(Math.sin(d * 11 + r.i)) * 0.4 * (1 - e2 * 0.2), sz + (tz - sz) * e2); g.rotation.set(0, Math.atan2(tx - sx, tz - sz), 0); }
    else { const j = d - dur; const rise = clamp(j / 0.4); g.position.set(tx + Math.sin(tvid * 9 + r.i) * 0.05, r.y * smooth(rise) + Math.abs(Math.sin(tvid * 8 + r.i * 2)) * 0.12, tz); g.rotation.set(0.3 * Math.sin(tvid * 7 + r.i), Math.atan2(-tx, -(tz - TZ)) + r.i, 0); } });
  SIGN.visible = t >= T.sign + 0.05 && t < T.release + 0.15; if (SIGN.visible) { MG.root.updateMatrixWorld(true); SIGN.position.copy(worldOf(MG.torso, [0, 0.7, 0.42])); SIGN.rotation.set(0, PI, 0); SIGN.scale.setScalar(1.2); }
  TJ.shadow.visible = tp.y > -0.3 && tp.y < 0.6;
  // ---- 鵺 ----
  const n = nuePos(t); NUE.visible = n.vis; if (n.vis) { NUE.position.set(n.x, n.y, n.z); NUE.rotation.set(0.15 * Math.sin(t * 4), n.yaw, n.roll); flapNue(NUE, tvid, 0.6); }
  const ns = t - T.slashNue; NUE_A.visible = NUE_B.visible = ns >= 0 && ns < 1.6; if (ns >= 0) { const k = easeOut(clamp(ns / 0.6)), f = Math.max(0, ns - 0.3); const base = nuePos(T.slashNue - 0.01);
    NUE_A.position.set(base.x + 2.2 * k, base.y + 0.8 * k - 5 * f * f, base.z); NUE_A.rotation.set(0.5 * k, 0, -0.7 * k - 0.3 * f); NUE_B.position.set(base.x - 2.2 * k, base.y + 0.3 * k - 7 * f * f, base.z); NUE_B.rotation.set(-0.3 * k, 0, 0.7 * k + 0.3 * f);
    PLNA.set(V3(1, 0, 0), -(base.x + 2.2 * k - 0.0)); PLNB.set(V3(-1, 0, 0), (base.x - 2.2 * k)); flapNue(NUE_A, tvid, 0.3); flapNue(NUE_B, tvid, 0.3); }
  // ---- 玉犬(渾) ----
  { const dd = t - T.dogUp; DOG.visible = dd >= 0 && t < T.dogKill[2]; if (DOG.visible) { const k = smooth(clamp(dd / 0.8)); let z = 17.2, x = 1.8, y = -1.8 * (1 - k) + 0.04 * Math.sin(tvid * 6); let lunge = 0;
      if (t >= 28.3 && t < 31.5) { const ph = (t - 28.4) / 0.26; lunge = Math.abs(Math.sin(ph * PI)); z = 17.2 - 3.4 * smooth(clamp((t - 28.2) / 0.6)) - 0.5 * lunge; x = 1.8 - 1.0 * smooth(clamp((t - 28.2) / 0.6)); y += 0.5 * lunge; } else if (t >= 31.5) { z = 13.7; x = 0.8; }
      DOG.position.set(x, y, z); DOG.rotation.set(0, PI + Math.sin(tvid * 3) * 0.04 + (t > 31 ? 0.2 : 0), 0); DOG.userData.model.rotation.x = -0.3 * lunge; } }
  // ---- 蝦蟇(羽つき4体) ----
  TOADS.forEach((td, i) => { const dd = t - (T.toads + i * 0.12); td.visible = dd >= 0 && t < T.eleHit; if (!td.visible) return; const k = smooth(clamp(dd / 0.5)); td.position.set(TOADP[i][0], -1.2 * (1 - k) + 0.25 * Math.abs(Math.sin(tvid * 3 + i)), TOADP[i][1]); td.rotation.y = Math.atan2(-TOADP[i][0], 12.6 - TOADP[i][1]) + 0.0; td.userData.wings.forEach(({ g, sg }) => { g.rotation.z = sg * (0.4 + 0.5 * Math.sin(tvid * 14 + i)); }); });
  // 影の円盤(玉犬の召喚・魔虚羅の召喚・恵の潜る影)
  SHD.visible = (t >= T.dogUp - 0.2 && t < T.dogUp + 1.2) || (t >= T.maho - 0.5 && t < T.maho + 2.4); if (SHD.visible) { if (t < 25) { SHD.position.set(1.8, 0.07, 17.2); const k = clamp((t - (T.dogUp - 0.2)) / 0.6); SHD.scale.set(1.9 * k, 1.9 * k, 1); SHD.material.opacity = 0.9 * (1 - clamp((t - T.dogUp - 0.6) / 0.6)); } else { SHD.position.set(0, 0.07, 6); const k = clamp((t - (T.maho - 0.5)) / 0.8); SHD.scale.set(4.2 * k, 4.2 * k, 1); SHD.material.opacity = 0.9 * (1 - clamp((t - T.maho - 1.4) / 1.0)); } }
  SHM.visible = (t >= 40.0 && t < 41.8) || (t >= 58.2 && t < 60.0) || (t >= 62.0 && t < 62.8) || (t >= 72.6 && t < 74.0); if (SHM.visible) { const z = t < 50 ? 24.3 : 14; SHM.position.set(0, 0.07, z); const k = t < 41 ? clamp((t - 40.0) / 0.4) * (1 - clamp((t - 41.0) / 0.8)) : t < 60 ? clamp((t - 58.2) / 0.4) * (1 - clamp((t - 59.4) / 0.6)) : t < 63 ? clamp((t - 62.0) / 0.3) * (1 - clamp((t - 62.4) / 0.4)) : clamp((t - 72.6) / 0.4) * (1 - clamp((t - 73.4) / 0.6)); SHM.scale.set(1.6 * k + 0.01, 1.6 * k + 0.01, 1); SHM.material.opacity = 0.9; }
  // ---- 魔虚羅 ----
  MHW.visible = mS.vis; if (mS.vis) { poseM(mS); MHALO.rotation.z = tvid * (t >= T.adapt1 && t < 45.4 ? 14 : (t >= T.mahoThrown + 0.6 && t < 48.2 ? 14 : 1.4)); } 
  // ---- 魔虚羅に追い付けない: 満象2・玉犬の死・満象の一刀両断 ----
  { const d = t - T.eleCharge; const vis = d >= 0 && t < T.eleSplit; EL2.visible = vis; if (vis) { const k = clamp(d / (T.eleHit - T.eleCharge)); const z = t < T.eleHit ? -12 + 23.8 * k * k : 11.8 + 0.05 * Math.sin(t * 20); EL2.position.set(0, 0.2 * Math.abs(Math.sin(tvid * 9)) * (t < T.eleHit ? 1 : 0), z); EL2.rotation.set(0, -PI / 2, 0.04 * Math.sin(tvid * 9)); EL2.userData.trunk.forEach((g, i) => { g.rotation.z = Math.sin(tvid * 6 + i * 0.7) * 0.25 - 0.12 * i; }); } }
  { const sd = t - T.eleSplit; EL2a.visible = EL2b.visible = sd >= 0 && sd < 1.8; if (sd >= 0) { const k = easeOut(clamp(sd / 0.7)), f = Math.max(0, sd - 0.4); const cx = 0; EL2a.position.set(1.5 * k + 0.0, 0 + 0.6 * k - 2 * f * f, 11.8); EL2a.rotation.set(0, -PI / 2, -0.5 * k - 0.3 * f); EL2b.position.set(-1.5 * k, 0 + 0.3 * k - 1.2 * f * f, 11.8); EL2b.rotation.set(0, -PI / 2, 0.5 * k + 0.3 * f); PLEA.set(V3(1, 0, 0), -(1.5 * k)); PLEB.set(V3(-1, 0, 0), -1.5 * k); EL2a.userData.trunk.forEach((g, i) => { g.rotation.z = -0.1 * i; }); EL2b.userData.trunk.forEach((g, i) => { g.rotation.z = -0.1 * i; }); } }
  // ---- 領域: 影の海と、無限の式神 ----
  DOM.visible = t >= T.domain && t < T.shatter; if (DOM.visible) { const k = easeOut(clamp((t - T.domain) / 0.9)); DOM.position.set(0, 0.08, 4); DOM.scale.set(26 * k + 0.01, 26 * k + 0.01, 1); DOM.material.uniforms.time.value = tvid; DOM.material.uniforms.a.value = 1; }
  const rise = tt => smooth(clamp((t - tt) / 0.5)); const inDom = t >= T.domain && t < T.cut + 0.05;
  RB2.forEach(r => { const g = r.g; g.visible = inDom && t >= r.tIn && t < r.tHit; if (!g.visible) return; const k = clamp((t - r.tIn - 0.4) / (r.tHit - r.tIn - 0.4)); const rd = r.rad * (1 - k) + 1.1 * k; g.position.set(Math.cos(r.ang) * rd, -1.4 * (1 - rise(r.tIn)) + Math.abs(Math.sin(tvid * 11 + r.i)) * 0.35, 4 + Math.sin(r.ang) * rd); g.rotation.set(0, Math.atan2(-Math.cos(r.ang), -Math.sin(r.ang)), 0); });
  DG2.forEach(r => { const g = r.g; g.visible = inDom && t >= r.tIn && t < r.tHit; if (!g.visible) return; const k = clamp((t - r.tIn - 0.5) / (r.tHit - r.tIn - 0.5)); const rd = r.rad * (1 - k) + 1.4 * k; g.position.set(Math.cos(r.ang) * rd, -1.8 * (1 - rise(r.tIn)), 4 + Math.sin(r.ang) * rd); g.rotation.y = Math.atan2(-Math.cos(r.ang), -Math.sin(r.ang)); });
  TD2.forEach(r => { const g = r.g; g.visible = inDom && t >= r.tIn && t < r.tHit; if (!g.visible) return; const k = clamp((t - r.tIn - 0.5) / (r.tHit - r.tIn - 0.5)); const rd = r.rad * (1 - k) + 1.4 * k; g.position.set(Math.cos(r.ang) * rd, -1.4 * (1 - rise(r.tIn)) + 0.4 * Math.abs(Math.sin(tvid * 5 + r.i)), 4 + Math.sin(r.ang) * rd); g.rotation.y = Math.atan2(-Math.cos(r.ang), -Math.sin(r.ang)); g.userData.wings.forEach(({ g: w, sg }) => { w.rotation.z = sg * (0.4 + 0.5 * Math.sin(tvid * 14 + r.i)); }); });
  EL3S.forEach((r, i) => { const g = r.g; g.visible = inDom && t >= r.tIn && t < r.tHit; if (!g.visible) return; const k = clamp((t - r.tIn - 0.6) / (r.tHit - r.tIn - 0.6)); const rd = r.rad * (1 - k) + 2.4 * k; g.position.set(Math.cos(r.ang) * rd, -2.6 * (1 - rise(r.tIn)), 4 + Math.sin(r.ang) * rd); g.rotation.set(0, Math.atan2(-Math.sin(r.ang), Math.cos(r.ang)) + PI * 0 - PI / 2 * 0 + (Math.atan2(Math.sin(r.ang), Math.cos(r.ang)) * 0), 0); g.rotation.y = -Math.atan2(-Math.sin(r.ang), -Math.cos(r.ang)); g.userData.trunk.forEach((tg, j) => { tg.rotation.z = Math.sin(tvid * 6 + j) * 0.2 - 0.1 * j; }); });
  NU3S.forEach((r, i) => { const g = r.g; g.visible = inDom && t >= r.tIn && t < r.tHit; if (!g.visible) return; const k = clamp((t - r.tIn) / (r.tHit - r.tIn)); const rd = 14 * (1 - k) + 1.6 * k; const yy = 3 + 8 * (1 - k) + Math.sin(tvid * 2 + i) * 1.2; g.position.set(Math.cos(r.ang + k * 2) * rd, yy, 4 + Math.sin(r.ang + k * 2) * rd); g.rotation.set(0.2, -(r.ang + k * 2) - PI / 2, 0); flapNue(g, tvid, 0.7); });
}
function tipOf() { return worldOf(KAT, [0, -1.3, 0]); }

// ---------- エフェクト ----------
function sparks(c, i, lf, cols) { for (let b = 0; b < 8; b++) { const dir = V3(rnd(b * 1.7 + i) - .5, rnd(b * 2.9 + i) - .3, rnd(b * 4.1 + i) - .5).normalize(); bolt(c, c.clone().addScaledVector(dir, 0.6 + rnd(b * 5) * 1.5), { n: 3, jit: .15, w: 0.05 * lf + 0.01, color: cols[b % cols.length], seed: b + i * 9 }); } }
const slashFx = (c, i, big, col = 0xffffff, vertical = false) => { const a = rnd(i * 5.1) * PI; const dv = vertical ? V3(0, 1, 0) : V3(Math.cos(a), Math.sin(a) * 0.4, Math.sin(a)).normalize(); const L = big ? 3.2 : 1.8; seg(c.clone().addScaledVector(dv, -L), c.clone().addScaledVector(dv, L), 0.08, col, 1); seg(c.clone().addScaledVector(dv, -L * 0.8), c.clone().addScaledVector(dv, L * 0.8), 0.22, 0x9ad0ff, 0.5); };
function updateFx(t, tvid, frame) {
  flashW = 0; invert = 0; shakeAmp = 0; caBoost = 0; fxLight.intensity = 0; gi = 0; si = 0; ri = 0;
  GLOWS.forEach(s => (s.visible = false)); SEGS.forEach(s => (s.visible = false)); RINGS.forEach(r => (r.visible = false)); crescent.visible = false; CHAIN.forEach(c => (c.visible = false));
  const mS = mahoState(t); MG.root.updateMatrixWorld(true); TJ.root.updateMatrixWorld(true); const tj = TJ.root.position, mg = MG.root.position, tb = bodyOf(TJ), mb = bodyOf(MG);
  // ===== 1〜4 =====
  if (t >= T.release - 0.2 && t < T.swarm + 2.2) { const k = clamp((t - (T.release - 0.2)) / 0.6); ringFx(V3(0, 0.1, MZ - 0.6), 0.5 + 5 * k, 0x14101c, 0.8 * (1 - clamp((t - T.swarm - 1.2) / 1.0)), 'y'); ringFx(V3(0, 0.12, MZ - 0.6), 0.3 + 3 * k, 0x6a3aa0, 0.6 * (1 - clamp((t - T.swarm - 1.2) / 1.0)), 'y'); shakeAmp = Math.max(shakeAmp, 0.05); }
  if (t >= T.sign + 0.05 && t < T.release) { const p = SIGN.position; glow(p, 0.2 + 0.35 * ((t - T.sign) / 0.9), 0x7a4ad0, 0.45); for (let b = 0; b < 4; b++) bolt(p, p.clone().add(V3(rnd(frame + b) - .5, rnd(frame * 3 + b) - .5, rnd(frame * 5 + b) - .5).normalize().multiplyScalar(0.4)), { n: 3, jit: .1, w: 0.012, color: 0xa070ff, seed: frame * 3 + b }); }
  if (t >= T.drop && t < T.impact) { const e = elPos(t); const k = clamp((t - T.drop) / (T.impact - T.drop)); glow(V3(0, e.y, TZ), 3 * k, 0xffd0d8, 0.12 * k); shakeAmp = Math.max(shakeAmp, 0.05 + 0.25 * k * k); for (let b = 0; b < 3; b++) { const x = (rnd(b * 3 + frame) - .5) * 4; seg(V3(x, e.y + 3, TZ + (rnd(b) - .5) * 2), V3(x, e.y + 6 + rnd(b + frame) * 6, TZ), 0.03, 0xffffff, 0.5); } }
  { const d = t - T.impact; if (d >= 0 && d < 1.6) { const c = V3(0, 0.15, TZ); const k = easeOut(clamp(d / 0.9)); ringFx(c, 1 + 16 * k, 0xd8d0c0, 0.9 * (1 - clamp(d / 0.9)), 'y'); ringFx(c, 0.6 + 9 * k, 0xffffff, 0.8 * (1 - clamp(d / 0.5)), 'y'); ringFx(V3(0, 1.6, TZ), 1 + 7 * k, 0xffffff, 0.5 * (1 - clamp(d / 0.4)), 'z');
      for (let b = 0; b < 12; b++) { const a = (b / 12) * PI * 2 + rnd(b) * 0.3; const e2 = c.clone().add(V3(Math.cos(a) * 9 * k, 0.03, Math.sin(a) * 9 * k)); bolt(c, e2, { n: 5, jit: 0.4, w: 0.07 * (1 - d / 1.6) + 0.01, color: 0x14101a, seed: b * 7 }); }
      flashW = Math.max(flashW, d < 0.05 ? 0.5 : 0.08 * (1 - clamp(d / 0.6))); shakeAmp = Math.max(shakeAmp, 1.1 * (1 - clamp(d / 1.2))); if (d < 0.025) invert = 1; fxLight.color.set(0xfff0d8); fxLight.position.set(0, 2.2, TZ); fxLight.intensity = 50 * (1 - clamp(d / 0.8)); } }
  if (t >= T.impact + 0.5 && t < T.push) { shakeAmp = Math.max(shakeAmp, 0.12); if (frame % 4 === 0) glow(handW(TJ, 'R'), 0.4, 0xffffff, 0.25); }
  { const d = t - T.throw; if (d >= 0 && d < 0.5) { ringFx(V3(0, 3, TZ), 1 + 8 * easeOut(clamp(d / 0.4)), 0xffffff, 0.7 * (1 - d / 0.5), 'z'); flashW = Math.max(flashW, d < 0.04 ? 0.35 : 0); shakeAmp = Math.max(shakeAmp, 0.6 * (1 - d / 0.5)); } }
  if (t >= T.throw && t < T.crash) { const e = elPos(t); const pts = []; for (let k = 1; k < 9; k++) pts.push(elPos(Math.max(T.throw, t - k * 0.05))); let pv = V3(e.x, e.y + 1.5, e.z); pts.forEach((p, k) => { const q2 = V3(p.x, p.y + 1.5, p.z); seg(pv, q2, 0.5 * (1 - k / 9) + 0.04, 0xffffff, 0.45 * (1 - k / 9)); pv = q2; }); }
  { const d = t - T.crash; if (d >= 0 && d < 1.4) { const c = V3(19, 3, 1.5); ringFx(c, 1 + 14 * easeOut(clamp(d / 0.6)), 0xffffff, 0.85 * (1 - clamp(d / 0.6)), 'x'); ringFx(V3(19, 0.2, 1.5), 1 + 12 * easeOut(clamp(d / 0.9)), 0xd8d0c0, 0.7 * (1 - clamp(d / 0.9)), 'y');
      for (let b = 0; b < 14; b++) { const dir = V3(-(0.3 + rnd(b * 1.7) * 0.7), rnd(b * 2.9) - .3, rnd(b * 4.1) - .5).normalize(); bolt(c, c.clone().addScaledVector(dir, (3 + 6 * rnd(b * 5)) * easeOut(clamp(d / 0.25))), { n: 5, jit: .5, w: 0.1 * (1 - clamp(d / 1.0)) + 0.01, color: b % 2 ? 0xffffff : 0xffe0a0, seed: frame * 3 + b }); }
      flashW = Math.max(flashW, d < 0.04 ? 0.7 : 0.15 * (1 - clamp(d / 0.6))); shakeAmp = Math.max(shakeAmp, 1.3 * (1 - clamp(d / 1.1))); if (d < 0.02) invert = 1; fxLight.color.set(0xffe0b0); fxLight.position.copy(c); fxLight.intensity = 90 * (1 - clamp(d / 0.9)); caBoost = 0.01 * (1 - clamp(d / 0.8)); } }
  // ===== 5〜6: 鵺 =====
  { const n = nuePos(t); if (n.vis) { const c = V3(n.x, n.y, n.z); for (let b = 0; b < 4; b++) bolt(c.clone().add(V3((rnd(frame + b) - .5) * 3, (rnd(frame * 3 + b) - .5) * 1.4, (rnd(frame * 5 + b) - .5) * 4)), c.clone().add(V3((rnd(frame * 7 + b) - .5) * 4, (rnd(frame * 2 + b) - .5) * 2, (rnd(frame * 9 + b) - .5) * 5)), { n: 4, jit: .3, w: 0.05, color: b % 2 ? 0xffd860 : 0xffffff, seed: frame * 3 + b }); glow(c, 3.5, 0xffd860, 0.25); if (t < 17.5) shakeAmp = Math.max(shakeAmp, 0.15 * clamp((t - T.nue) / 0.8)); } }
  if (t >= T.crouch && t < T.jump + 0.3) { ringFx(V3(0, 0.1, -4.4), 1 + 3 * clamp((t - T.crouch) / 0.6), 0xd8d0c0, 0.4, 'y'); shakeAmp = Math.max(shakeAmp, 0.15); }
  if (t >= T.jump && t < 20.4) { const pts = []; for (let k = 1; k < 10; k++) { const p = evalActor(TK, Math.max(T.jump, t - k * 0.05), 0); pts.push(V3(p.x, p.y + 1.4, p.z)); } let pv = V3(tj.x, tj.y + 1.4, tj.z); pts.forEach((p, k) => { seg(pv, p, 0.35 * (1 - k / 10) + 0.03, 0xffffff, 0.5 * (1 - k / 10)); pv = p; }); shakeAmp = Math.max(shakeAmp, 0.1); }
  { const d = t - T.slashNue; if (d >= 0 && d < 1.2) { const c = V3(0, 21.5, 17.6); crescent.visible = true; crescent.position.set(0, 21.3, 12.0); crescent.rotation.set(0, PI / 2, 0.5); crescent.scale.set(6, 1, 6); crescent.material.uniforms.rev.value = clamp(d / 0.07); crescent.material.uniforms.fade.value = 1 - smooth(clamp((d - 0.15) / 0.7)); crescent.material.uniforms.tint.value.set(0.7, 0.9, 1.0);
      for (let b = 0; b < 8; b++) { const a = (b / 8) * PI * 2; bolt(c, c.clone().add(V3(Math.cos(a) * 4, Math.sin(a) * 3, (rnd(b) - .5) * 3)), { n: 4, jit: .5, w: 0.07 * (1 - d / 1.2) + 0.01, color: b % 2 ? 0xffd860 : 0xffffff, seed: frame * 3 + b }); }
      ringFx(c, 1 + 8 * easeOut(clamp(d / 0.5)), 0xffd860, 0.8 * (1 - clamp(d / 0.5)), 'x'); flashW = Math.max(flashW, d < 0.04 ? 0.7 : 0.1 * (1 - clamp(d / 0.6))); if (d < 0.02) invert = 1; shakeAmp = Math.max(shakeAmp, 1.1 * (1 - clamp(d / 1.1))); } }
  if (t >= 21.0 && t < 22.4) { const hz = mg.y; if (frame % 2 === 0) seg(V3(mg.x, mg.y + 2, mg.z), V3(mg.x, mg.y + 6, mg.z), 0.04, 0xffffff, 0.4); }
  { const d = t - T.land; if (d >= 0 && d < 1.0) { ringFx(V3(0, 0.15, 18), 1 + 10 * easeOut(clamp(d / 0.6)), 0xd8d0c0, 0.8 * (1 - clamp(d / 0.6)), 'y'); shakeAmp = Math.max(shakeAmp, 0.7 * (1 - d)); flashW = Math.max(flashW, d < 0.04 ? 0.2 : 0); } }
  { const d = t - 22.3; if (d >= 0 && d < 0.8) { ringFx(V3(0, 0.15, 10.4), 1 + 8 * easeOut(clamp(d / 0.6)), 0xd8d0c0, 0.7 * (1 - d / 0.8), 'y'); shakeAmp = Math.max(shakeAmp, 0.6 * (1 - d / 0.8)); } }
  // ===== 7〜10: 玉犬・蝦蟇・猛攻 =====
  { const d = t - T.dogUp; if (d >= 0 && d < 1.2) { ringFx(V3(1.8, 0.1, 17.2), 0.5 + 3 * easeOut(clamp(d / 0.7)), 0x6a3aa0, 0.7 * (1 - clamp(d / 1.2)), 'y'); shakeAmp = Math.max(shakeAmp, 0.15 * (1 - d / 1.2)); } }
  { const d = t - T.toads; if (d >= 0 && d < 0.7) { TOADP.forEach(([x, z]) => ringFx(V3(x, 0.1, z), 0.4 + 2 * easeOut(d / 0.7), 0x14101c, 0.7 * (1 - d / 0.7), 'y')); } }
  if (t >= T.toads + 0.35 && t < T.eleHit) { const grow = smooth(clamp((t - (T.toads + 0.35)) / 0.9)); const hnd = [handW(TJ, 'R'), handW(TJ, 'L'), worldOf(TJ.legR, [0, -0.7, 0]), worldOf(TJ.legL, [0, -0.7, 0])]; TOADS.forEach((td, i) => { if (!td.visible) return; const m0 = td.position.clone().add(V3(0, 0.6, 0)); const m1 = m0.clone().lerp(hnd[i], grow); const mid = m0.clone().lerp(hnd[i], grow * 0.5).add(V3(0, 0.3 * Math.sin(grow * PI), 0)); seg(m0, mid, 0.09, 0xf0709a, 1); seg(mid, m1, 0.09, 0xf0709a, 1);
      if (grow > 0.9) { for (let c = 0; c < 3; c++) { const p = hnd[i].clone().add(V3(Math.cos(c * 2.1 + i) * 0.14, 0.05 + c * 0.04, Math.sin(c * 2.1 + i) * 0.14)); seg(p, p.clone().add(V3(0.1, 0.05, -0.1)), 0.1, 0xf0709a, 1); } } }); }
  { const d = t - T.bind; if (d >= 0 && d < 0.5) { flashW = Math.max(flashW, d < 0.04 ? 0.25 : 0); shakeAmp = Math.max(shakeAmp, 0.4 * (1 - d / 0.5)); } }
  HB.forEach((th, i) => { const d = t - th; if (d < 0 || d > 0.15) return; const lf = 1 - d / 0.15; const c = V3((i % 2 ? 0.2 : -0.2), 1.2 + (i % 3) * 0.15, (tj.z + mg.z) / 2 - 0.4); sparks(c, i, lf, [0xffffff, 0xffe070, 0xff6050]); ringFx(c, 0.4 + 1.3 * easeOut(d / 0.15), 0xffffff, 0.5 * lf, 'x'); flashW = Math.max(flashW, (i % 5 === 4 ? 0.2 : 0.07) * lf); shakeAmp = Math.max(shakeAmp, (i % 5 === 4 ? 0.9 : 0.35) * lf); if (i % 5 === 4 && d < 0.02) invert = 1; fxLight.color.set(0xffd080); fxLight.position.copy(c); fxLight.intensity = 25 * lf; });
  // ===== 11〜13: 満象の突進・玉犬と満象を斬る・蹴り =====
  if (t >= T.eleCharge && t < T.eleHit) { const k = clamp((t - T.eleCharge) / (T.eleHit - T.eleCharge)); shakeAmp = Math.max(shakeAmp, 0.1 + 0.4 * k * k); const z = -12 + 23.8 * k * k; for (let b = 0; b < 3; b++) seg(V3((rnd(b + frame) - .5) * 4, 0.5 + rnd(b * 3) * 2, z - 3), V3((rnd(b + frame) - .5) * 4, 0.5 + rnd(b * 3) * 2, z - 8 - rnd(b) * 6), 0.04, 0xffffff, 0.4); }
  { const d = t - T.eleHit; if (d >= 0 && d < 1.2) { const c = V3(0, 0.15, 11.8); ringFx(c, 1 + 12 * easeOut(clamp(d / 0.7)), 0xd8d0c0, 0.9 * (1 - clamp(d / 0.7)), 'y'); ringFx(V3(0, 1.8, 12.2), 1 + 6 * easeOut(clamp(d / 0.4)), 0xffffff, 0.7 * (1 - clamp(d / 0.4)), 'x'); flashW = Math.max(flashW, d < 0.04 ? 0.6 : 0.1 * (1 - clamp(d / 0.5))); shakeAmp = Math.max(shakeAmp, 1.2 * (1 - clamp(d / 1.0))); if (d < 0.02) invert = 1; caBoost = 0.008 * (1 - clamp(d / 0.6)); } }
  T.dogKill.forEach((tk, i) => { const d = t - tk; if (d >= 0 && d < 0.3) { const c = V3(0, 1.3, 14.3); slashFx(c, i + 3, i === 2, 0xffffff); sparks(c, i + 30, 1 - d / 0.3, [0xffffff, 0xe02030]); flashW = Math.max(flashW, d < 0.03 ? 0.4 : 0); shakeAmp = Math.max(shakeAmp, 0.7 * (1 - d / 0.3)); if (i === 2 && d < 0.02) invert = 1; } });
  { const d = t - T.eleSplit; if (d >= 0 && d < 1.0) { const c = V3(0, 2.4, 11.8); crescent.visible = true; crescent.position.set(0, 2.4, 11.8 + 0.0); crescent.rotation.set(PI / 2, 0, 0); crescent.scale.set(4.4, 1, 4.4); crescent.material.uniforms.rev.value = clamp(d / 0.08); crescent.material.uniforms.fade.value = 1 - smooth(clamp((d - 0.15) / 0.7)); crescent.material.uniforms.tint.value.set(1.0, 0.5, 0.7); slashFx(c, 9, true, 0xffffff, true); flashW = Math.max(flashW, d < 0.04 ? 0.6 : 0); if (d < 0.02) invert = 1; shakeAmp = Math.max(shakeAmp, 1.0 * (1 - clamp(d / 0.9))); } }
  { const d = t - T.kick; if (d >= 0 && d < 0.6) { ringFx(V3(0, 1.1, 14.4), 0.5 + 4 * easeOut(clamp(d / 0.3)), 0xffffff, 0.8 * (1 - d / 0.6), 'x'); flashW = Math.max(flashW, d < 0.04 ? 0.4 : 0); shakeAmp = Math.max(shakeAmp, 0.9 * (1 - d / 0.6)); } }
  if (t >= T.kick && t < T.wall) { const pts = []; for (let k = 1; k < 7; k++) { const p = evalActor(MK, Math.max(T.kick, t - k * 0.05), 0); pts.push(V3(p.x, p.y + 1.2, p.z)); } let pv = V3(mg.x, mg.y + 1.2, mg.z); pts.forEach((p, k) => { seg(pv, p, 0.3 * (1 - k / 7) + 0.03, 0xffffff, 0.45 * (1 - k / 7)); pv = p; }); }
  { const d = t - T.wall; if (d >= 0 && d < 1.2) { const c = V3(0, 2, 24.6); ringFx(c, 1 + 13 * easeOut(clamp(d / 0.6)), 0xffffff, 0.85 * (1 - clamp(d / 0.6)), 'z'); flashW = Math.max(flashW, d < 0.04 ? 0.7 : 0.12 * (1 - clamp(d / 0.6))); shakeAmp = Math.max(shakeAmp, 1.3 * (1 - clamp(d / 1.0))); if (d < 0.02) invert = 1; fxLight.color.set(0xffe0b0); fxLight.position.copy(c); fxLight.intensity = 70 * (1 - clamp(d / 0.8)); } }
  // ===== 14: 詠唱と魔虚羅の召喚 =====
  if (t >= T.chant && t < T.maho) { const k = (t - T.chant) / (T.maho - T.chant); const hh = handW(MG, 'R').add(handW(MG, 'L')).multiplyScalar(0.5); glow(hh, 0.3 + 0.8 * k, 0x6a3aa0, 0.6); for (let b = 0; b < 5; b++) bolt(hh, hh.clone().add(V3(rnd(frame + b) - .5, rnd(frame * 3 + b) - .5, rnd(frame * 5 + b) - .5).normalize().multiplyScalar(0.5 + 1.5 * k)), { n: 3, jit: .2, w: 0.02, color: 0xa070ff, seed: frame * 3 + b }); shakeAmp = Math.max(shakeAmp, 0.05 + 0.2 * k); }
  { const d = t - T.maho; if (d >= 0 && d < 1.6) { ringFx(V3(0, 0.15, 6), 1 + 10 * easeOut(clamp(d / 0.8)), 0x6a3aa0, 0.8 * (1 - clamp(d / 1.2)), 'y'); ringFx(V3(0, 0.2, 6), 0.5 + 6 * easeOut(clamp(d / 0.8)), 0xe8c040, 0.7 * (1 - clamp(d / 1.0)), 'y'); flashW = Math.max(flashW, d < 0.05 ? 0.5 : 0.06 * (1 - d / 1.6)); shakeAmp = Math.max(shakeAmp, 0.9 * (1 - clamp(d / 1.4))); if (d < 0.025) invert = 1; fxLight.color.set(0xe8c040); fxLight.position.set(0, 4, 6); fxLight.intensity = 60 * (1 - clamp(d / 1.2)); } }
  if (mS.vis) { const hc = V3(mS.x, mS.y + 3.4, mS.z); glow(hc, 1.8, 0xe8c040, 0.18 + 0.1 * Math.sin(tvid * 6)); }
  // ===== 15: 瞬間移動の連続斬り =====
  const teleFx = (list, big) => list.forEach((tm, i) => { const d = t - tm; if (d < -0.07 || d > 0.2) return; const mc = V3(mS.x, 1.6, mS.z); const lf = 1 - clamp((d + 0.07) / 0.27); const a = rnd(i * 7.7 + (big ? 3.0 : 2.3)) * PI * 2; const rad = big ? 3.0 : 2.3; const px = mS.x + Math.cos(a) * rad, pz = mS.z + Math.sin(a) * rad;
    if (d < 0.05) { ringFx(V3(px, 0.1, pz), 0.4 + 1.5 * clamp((d + 0.07) / 0.12), 0xbfe0ff, 0.6 * lf, 'y'); seg(V3(px, 1.2, pz), mc, 0.04, 0xffffff, 0.7 * lf); } if (d > -0.02) { slashFx(mc, i + (big ? 40 : 0), i % 4 === 3, i % 2 ? 0xffffff : 0xbfe0ff, i % 3 === 2); sparks(mc, i + 60, lf, [0xffffff, 0xffd860, 0x9ad0ff]); flashW = Math.max(flashW, 0.08 * lf); shakeAmp = Math.max(shakeAmp, (i % 4 === 3 ? 0.9 : 0.4) * lf); if (i % 4 === 3 && d < 0.0 && d > -0.03) invert = 1; fxLight.color.set(0xbfe0ff); fxLight.position.copy(mc); fxLight.intensity = 30 * lf; } });
  teleFx(HT, false); teleFx(HC, true);
  // ===== 16〜18: 法輪・掴み・鎖・組み合い =====
  { const d = t - T.adapt1; if (d >= 0 && d < 1.2) { const hc = V3(mS.x, mS.y + 3.4, mS.z); ringFx(hc, 1 + 5 * easeOut(clamp(d / 0.6)), 0xe8c040, 0.9 * (1 - clamp(d / 0.9)), 'y'); glow(hc, 4 * (1 - clamp(d / 1.2)), 0xffe060, 0.6); flashW = Math.max(flashW, d < 0.05 ? 0.35 : 0.05 * (1 - d / 1.2)); shakeAmp = Math.max(shakeAmp, 0.5 * (1 - d / 1.2)); } }
  { const d = t - (T.mahoThrown + 0.6); if (d >= 0 && d < 1.0) { const hc = V3(8, 3.4, 10); ringFx(hc, 1 + 5 * easeOut(clamp(d / 0.6)), 0xe8c040, 0.9 * (1 - clamp(d / 0.9)), 'y'); ringFx(V3(8, 0.2, 10), 1 + 9 * easeOut(clamp(d / 0.7)), 0xd8d0c0, 0.8 * (1 - clamp(d / 0.7)), 'y'); flashW = Math.max(flashW, d < 0.05 ? 0.4 : 0); shakeAmp = Math.max(shakeAmp, 1.0 * (1 - d)); if (d < 0.02) invert = 1; } }
  { const d = t - 45.0; if (d >= 0 && d < 0.5) { const c = V3(0, 1.6, 3.4); ringFx(c, 0.5 + 4 * easeOut(clamp(d / 0.3)), 0xffffff, 0.8 * (1 - d / 0.5), 'x'); flashW = Math.max(flashW, d < 0.04 ? 0.5 : 0); shakeAmp = Math.max(shakeAmp, 0.9 * (1 - d / 0.5)); if (d < 0.02) invert = 1; } }
  if (t >= 45.0 && t < 45.95) { const pts = []; for (let k = 1; k < 8; k++) { const p = evalActor(TK, Math.max(45.0, t - k * 0.05), 0); pts.push(V3(p.x, p.y + 1.3, p.z)); } let pv = V3(tj.x, tj.y + 1.3, tj.z); pts.forEach((p, k) => { seg(pv, p, 0.3 * (1 - k / 8) + 0.03, 0xffffff, 0.45 * (1 - k / 8)); pv = p; }); }
  if (t >= T.chain && t < T.mahoThrown + 0.35) { const hand = handW(TJ, 'R'); const prog = clamp((t - T.chain) / 0.7); const throwK = clamp((t - T.mahoThrown) / 0.35); const center = V3(mS.x, 0, mS.z); const N = 22; let pv = hand.clone(); for (let k = 0; k < N * prog; k++) { const u = k / N; const a = u * 11 + tvid * 3; const p = center.clone().add(V3(Math.cos(a) * 0.9, 0.2 + u * 3.0, Math.sin(a) * 0.9)); seg(pv, p, 0.06, 0xdfe6f0, 1); const m = CHAIN[k % CHAIN.length]; m.visible = true; m.position.copy(p); m.scale.set(0.16, 0.08, 0.08); m.rotation.set(a, 0, 0); pv = p; } if (prog < 1) { glow(hand, 0.8, 0xffffff, 0.3); } shakeAmp = Math.max(shakeAmp, 0.15 + 0.5 * throwK); }
  if (t >= T.grapple + 0.4 && t < T.tojiThrown) { const c = V3(0, 1.6, 0.0); if (frame % 3 === 0) sparks(c, frame, 0.6, [0xffffff, 0xffd860]); shakeAmp = Math.max(shakeAmp, 0.2 + 0.2 * Math.sin(tvid * 22)); ringFx(V3(0, 0.1, 0), 1.5 + 0.8 * Math.sin(tvid * 8), 0xd8d0c0, 0.3, 'y'); }
  { const d = t - T.tojiThrown; if (d >= 0 && d < 0.5) { ringFx(V3(0, 1.6, 0), 0.5 + 5 * easeOut(clamp(d / 0.3)), 0xffffff, 0.8 * (1 - d / 0.5), 'x'); flashW = Math.max(flashW, d < 0.04 ? 0.5 : 0); shakeAmp = Math.max(shakeAmp, 1.0 * (1 - d / 0.5)); if (d < 0.02) invert = 1; } }
  if (t >= T.tojiThrown && t < T.thru) { const pts = []; for (let k = 1; k < 9; k++) { const p = evalActor(TK, Math.max(T.tojiThrown, t - k * 0.05), 0); pts.push(V3(p.x, p.y + 1.3, p.z)); } let pv = V3(tj.x, tj.y + 1.3, tj.z); pts.forEach((p, k) => { seg(pv, p, 0.4 * (1 - k / 9) + 0.03, 0xffffff, 0.5 * (1 - k / 9)); pv = p; }); }
  { const d = t - T.thru; if (d >= 0 && d < 1.4) { const c = V3(0, 3, -25); ringFx(c, 1 + 14 * easeOut(clamp(d / 0.6)), 0xffffff, 0.85 * (1 - clamp(d / 0.6)), 'z'); ringFx(V3(0, 0.2, -24), 1 + 12 * easeOut(clamp(d / 0.9)), 0xd8d0c0, 0.7 * (1 - clamp(d / 0.9)), 'y'); flashW = Math.max(flashW, d < 0.04 ? 0.7 : 0.12 * (1 - clamp(d / 0.6))); shakeAmp = Math.max(shakeAmp, 1.3 * (1 - clamp(d / 1.1))); if (d < 0.02) invert = 1; fxLight.color.set(0xffe0b0); fxLight.position.copy(c); fxLight.intensity = 80 * (1 - clamp(d / 0.9)); caBoost = 0.01 * (1 - clamp(d / 0.8)); } }
  // 勝ち誇る魔虚羅の輪
  if (t >= T.victory && t < T.dropStab) { const hc = V3(0, 3.5, 1.8); glow(hc, 3 + 0.5 * Math.sin(tvid * 8), 0xffe060, 0.4); if (frame % 6 === 0) ringFx(hc, 1.5 + (tvid * 2) % 2, 0xe8c040, 0.4, 'y'); }
  // ===== 19〜20: 上から刺す・みじん切り =====
  if (t >= 53.9 && t < 54.3) { const p = TK.length ? evalActor(TK, t, 0) : null; seg(V3(0, 44, 2.4), V3(0, 4, 2.3), 0.2, 0xffffff, 0.2 + (t - 53.9)); shakeAmp = Math.max(shakeAmp, 0.4 * ((t - 53.9) / 0.4)); }
  { const d = t - 54.3; if (d >= 0 && d < 0.9) { const c = V3(0, 3.2, 2.3); ringFx(c, 1 + 8 * easeOut(clamp(d / 0.5)), 0xffffff, 0.8 * (1 - clamp(d / 0.5)), 'y'); ringFx(V3(0, 0.2, 2.3), 1 + 11 * easeOut(clamp(d / 0.7)), 0xd8d0c0, 0.7 * (1 - clamp(d / 0.7)), 'y'); seg(V3(0, 5.5, 2.3), V3(0, 1.2, 2.3), 0.16 * (1 - d), 0xffffff, 1); flashW = Math.max(flashW, d < 0.04 ? 0.7 : 0.1 * (1 - d / 0.9)); shakeAmp = Math.max(shakeAmp, 1.3 * (1 - clamp(d / 0.9))); if (d < 0.02) invert = 1; } }
  { const d = t - T.vanish; if (d >= 0 && d < 1.6) { const c = V3(0, 2.4, 2); ringFx(c, 1 + 16 * easeOut(clamp(d / 0.8)), 0xe8c040, 0.9 * (1 - clamp(d / 0.8)), 'x'); ringFx(V3(0, 0.2, 2), 1 + 14 * easeOut(clamp(d / 0.9)), 0x9c94cc, 0.8 * (1 - clamp(d / 0.9)), 'y'); glow(c, 14 * (1 - clamp(d / 1.0)), 0xe8c040, 0.7); flashW = Math.max(flashW, d < 0.05 ? 0.9 : 0.15 * (1 - clamp(d / 0.7))); if (d < 0.03) invert = 1; shakeAmp = Math.max(shakeAmp, 1.4 * (1 - clamp(d / 1.3))); caBoost = 0.012 * (1 - clamp(d / 0.9)); fxLight.color.set(0xffe090); fxLight.position.copy(c); fxLight.intensity = 120 * (1 - clamp(d / 1.1)); } }
  { const d = t - T.megOut; if (d >= 0 && d < 1.4) { ringFx(V3(0, 0.12, 14), 0.5 + 4 * easeOut(clamp(d / 0.8)), 0x6a3aa0, 0.8 * (1 - clamp(d / 1.2)), 'y'); shakeAmp = Math.max(shakeAmp, 0.3 * (1 - d / 1.4)); } }
  // ===== 21〜24: 領域展開・無限の式神・天逆鉾 =====
  if (t >= T.seal && t < T.domain) { const k = (t - T.seal) / 1.0; const hh = handW(MG, 'R').add(handW(MG, 'L')).multiplyScalar(0.5); glow(hh, 0.3 + 1.0 * k, 0x6a3aa0, 0.7); for (let b = 0; b < 6; b++) bolt(hh, hh.clone().add(V3(rnd(frame + b) - .5, rnd(frame * 3 + b) - .5, rnd(frame * 5 + b) - .5).normalize().multiplyScalar(0.6 + 2 * k)), { n: 3, jit: .2, w: 0.025, color: 0xa070ff, seed: frame * 3 + b }); shakeAmp = Math.max(shakeAmp, 0.1 + 0.3 * k); }
  { const d = t - T.domain; if (d >= 0 && d < 1.4) { const k = easeOut(clamp(d / 0.9)); ringFx(V3(0, 0.2, 4), 2 + 40 * k, 0x6a3aa0, 0.9 * (1 - clamp(d / 1.2)), 'y'); ringFx(V3(0, 0.2, 4), 1 + 26 * k, 0x2ad8ff, 0.8 * (1 - clamp(d / 0.9)), 'y'); flashW = Math.max(flashW, d < 0.05 ? 0.8 : 0.1 * (1 - clamp(d / 0.6))); if (d < 0.03) invert = 1; shakeAmp = Math.max(shakeAmp, 1.2 * (1 - clamp(d / 1.1))); caBoost = 0.012 * (1 - clamp(d / 0.8)); } }
  if (t >= T.swarm2 && t < T.cut) { for (let b = 0; b < 3; b++) { const a = rnd(frame * 3 + b) * PI * 2, r = 4 + rnd(b + frame) * 12; const p = V3(Math.cos(a) * r, 0.1, 4 + Math.sin(a) * r); bolt(p, p.clone().add(V3(0, 2 + rnd(b * 3 + frame) * 3, 0)), { n: 3, jit: .3, w: 0.04, color: b % 2 ? 0x2ad8ff : 0xa070ff, seed: frame * 3 + b }); } }
  { const evs = SWT; SWT.forEach((te, i) => { const d = t - te; if (d < 0 || d > 0.12) return; const c = V3(0, 1.2, 4); slashFx(c, i + 100, i % 5 === 0, 0xffffff, i % 4 === 3); sparks(c, i + 200, 1 - d / 0.12, [0xffffff, 0x9ad0ff]); flashW = Math.max(flashW, 0.05); shakeAmp = Math.max(shakeAmp, 0.3); }); }
  if (t >= T.spear && t < T.cut) { const k = (t - T.spear) / (T.cut - T.spear); const sp = worldOf(SPEAR, [0, -2.4, 0]); glow(sp, 0.8 + 3.0 * k, 0xff7ab0, 0.8); glow(worldOf(SPEAR, [0, -1.0, 0]), 1 + 2 * k, 0xffd860, 0.5); for (let b = 0; b < 5; b++) bolt(sp, sp.clone().add(V3(rnd(frame + b) - .5, rnd(frame * 3 + b) - .5, rnd(frame * 5 + b) - .5).normalize().multiplyScalar(0.8 + 2.5 * k)), { n: 3, jit: .2, w: 0.03, color: b % 2 ? 0xffd860 : 0xff7ab0, seed: frame * 3 + b }); shakeAmp = Math.max(shakeAmp, 0.05 + 0.3 * k); }
  { const d = t - T.cut; if (d >= 0 && d < 1.2) { crescent.visible = true; crescent.position.set(0, 3.0, 4 - 7); crescent.rotation.set(0.0, PI / 2, 0.0); crescent.scale.set(14, 1, 14); crescent.material.uniforms.rev.value = clamp(d / 0.07); crescent.material.uniforms.fade.value = 1 - smooth(clamp((d - 0.2) / 0.9)); crescent.material.uniforms.tint.value.set(1.0, 0.5, 0.8); ringFx(V3(0, 0.2, 4), 2 + 30 * easeOut(clamp(d / 0.6)), 0xff7ab0, 0.8 * (1 - clamp(d / 0.6)), 'y'); flashW = Math.max(flashW, d < 0.04 ? 0.8 : 0.15 * (1 - clamp(d / 0.6))); if (d < 0.02) invert = 1; shakeAmp = Math.max(shakeAmp, 1.3 * (1 - clamp(d / 1.1))); } }
  { const d = t - T.shatter; if (d >= 0 && d < 1.2) { flashW = Math.max(flashW, 0.9 * (1 - d / 1.2)); if (d < 0.04) invert = 1; shakeAmp = Math.max(shakeAmp, 1.4 * (1 - d / 1.2)); caBoost = 0.012 * (1 - clamp(d / 0.8)); ringFx(V3(0, 0.3, 4), 2 + 40 * easeOut(clamp(d / 0.8)), 0xffffff, 0.9 * (1 - clamp(d / 0.8)), 'y'); } }
}

// ---------- カメラ ----------
const CYCS = [[4.2, 0.6, -1.2, 48, 0.05], [-3.8, 1.2, 2.0, 44, -0.07], [0.6, 0.4, -5.0, 46, 0], [2.4, 2.6, 5.2, 50, 0.09], [-5.5, 0.3, 0.5, 50, -0.04], [0.0, 3.8, -3.0, 52, 0.0]];
function shot(t, tvid) {
  bd = null; if (q.has('cam')) { const c = q.get('cam').split(',').map(Number); camera.position.set(c[0], c[1], c[2]); camera.up.set(0, 1, 0); camera.lookAt(c[3], c[4], c[5]); camera.fov = c[6] || 50; camera.updateProjectionMatrix(); return; }
  let p, l, fov = 40, roll = 0, sh = 0; const tz = TJ.root.position.z, tjp = TJ.root.position, mgp = MG.root.position; const e = elPos(t); const th = headOf(TJ), mh = headOf(MG); const nu = nuePos(t); const mS = mahoState(t); const mhc = V3(mS.x, mS.y + 1.6, mS.z);
  const cyc = (c0, per, mid, scale = 1, off = 0) => { const k = Math.floor((t - c0) / per + off); const c = CYCS[((k % CYCS.length) + CYCS.length) % CYCS.length]; p = mid.clone().add(V3(c[0] * scale, c[1], c[2] * scale)); l = mid.clone(); fov = c[3]; roll = c[4]; sh = 0.02; };
  const mid2 = V3(0, 1.3, (tjp.z + mgp.z) / 2); const front = (C, dist, dy = 0, dx = 0) => { const yaw = C.root.rotation.y; const hp = headOf(C); return V3(hp.x + Math.sin(yaw) * dist + dx, hp.y + dy, hp.z + Math.cos(yaw) * dist); };
  if (t < T.cuM) { p = V(kf(t, [[0, [-17, 15, 24]], [T.cuM, [-9.5, 3.0, 8.0]]], easeOut)); l = V(kf(t, [[0, [0, 1.5, 0]], [T.cuM, [0, 1.6, 2.2]]], easeOut)); fov = kf(t, [[0, 42], [T.cuM, 38]], easeOut); sh = 0.01; roll = kf(t, [[0, 0.08], [T.cuM, 0]], easeOut); }
  else if (t < T.cuT) { p = V3(0.55, mh.y + 0.0, mgp.z - 1.5); l = mh.clone().add(V3(0, -0.02, 0)); fov = 22; sh = 0.004; }
  else if (t < T.sign) { p = V3(-0.5, th.y - 0.05, tz + 1.9); l = th.clone(); fov = 22; sh = 0.004; roll = 0.03; }
  else if (t < T.release) { const k = (t - T.sign) / 0.9; p = V3(0.9 - 0.2 * k, mh.y - 0.45, mgp.z - 1.4 + 0.2 * k); l = V3(0, mh.y - 0.4, mgp.z - 0.3); fov = 26; sh = 0.006; }
  else if (t < 5.8) { p = V3(0.5, 0.55, mgp.z + 3.4); l = V3(0, 0.7, tz); fov = 50; sh = 0.03; roll = 0.04; }
  else if (t < T.hidden) { p = V3(-9.5, 1.6, 2.0); l = V3(0, 1.0, -1.0); fov = 44; sh = 0.03; }
  else if (t < T.look) { p = V3(2.6, 1.5, tz + 3.3); l = V3(0, 1.3, tz); fov = 40; sh = 0.03; roll = -0.04; }
  else if (t < T.shadow + 0.5) { p = V3(-0.5, mh.y, mgp.z - 1.3); l = mh.clone().add(V3(0, 0.0, 0.1)); fov = 20; sh = 0.004; }
  else if (t < T.impact - 0.15) { p = V3(3.6, 0.5, TZ + 1.6); l = V3(0, Math.max(3.5, e.y), TZ); fov = 62; sh = 0.03; roll = kf(t, [[T.shadow + 0.5, 0.1], [T.impact, -0.05]], smooth); }
  else if (t < 10.3) { p = V3(-10.5, 2.6, TZ + 0.4); l = V3(0, 2.4, TZ); fov = 38; sh = 0.03; roll = 0.03; }
  else if (t < 10.95) { p = V3(0.3, th.y + 0.15, TZ + 1.9); l = th.clone(); fov = 22; sh = 0.012; }
  else if (t < T.push + 0.2) { p = V3(1.7, 2.7, TZ + 1.9); l = V3(0, 2.7, TZ); fov = 30; sh = 0.04; roll = 0.06; }
  else if (t < T.throw + 0.2) { p = V3(-9.5, 2.8, TZ + 0.3); l = V3(0, 3.0, TZ); fov = 44; sh = 0.03; roll = -0.04; }
  else if (t < T.crash - 0.2) { p = V3(e.x - 10, Math.max(2.2, e.y + 0.4), e.z - 6.5); l = V3(e.x + 1.5, e.y, e.z); fov = 50; sh = 0.05; roll = 0.06; }
  else if (t < T.dust) { p = V3(7, 3.0, -3.0); l = V3(19, 3, 1.5); fov = 46; sh = 0.04; roll = -0.05; }
  else if (t < T.wide) { p = V3(1.7, th.y - 0.2, TZ + 2.4); l = V3(0, th.y - 0.35, TZ); fov = 32; sh = 0.008; }
  else if (t < 16.95) { p = V3(-0.5, mh.y, mgp.z - 1.3); l = mh.clone(); fov = 20; sh = 0.004; }
  // ---- 鵺・跳躍・一刀両断 ----
  else if (t < 17.55) { p = V3(-6.5, 3.0, 5.5); l = V3(nu.x, nu.y, nu.z); fov = 40; sh = 0.04; roll = 0.06; }
  else if (t < T.crouch) { p = V3(9, Math.max(3, nu.y), nu.z - 10); l = V3(nu.x, nu.y - 1.0, nu.z); fov = 44; sh = 0.03; roll = -0.05; }
  else if (t < T.jump) { p = V3(2.3, 1.2, -2.8); l = V3(0, 1.0, TZ); fov = 30; sh = 0.012; }
  else if (t < 20.4) { p = V3(3.0, 0.5, tjp.z - 3.0); l = V3(0, tjp.y + 1, tjp.z + 1); fov = 56; sh = 0.04; roll = 0.07; }
  else if (t < 20.9) { p = V3(11, 17, 6); l = V3(0, 22, 17); fov = 46; sh = 0.03; roll = -0.05; }
  else if (t < 21.5) { p = V3(7.5, 20.5, 17.5); l = V3(0, 21.5, 17.6); fov = 30; sh = 0.04; roll = 0.07; }
  else if (t < T.land) { p = V3(6, Math.max(2, mgp.y + 1), 12); l = V3(0, mgp.y + 1, mgp.z); fov = 46; sh = 0.04; roll = -0.06; }
  else if (t < 22.9) { p = V3(3, 1.0, 14.5); l = V3(0, 0.9, 18); fov = 36; sh = 0.04; }
  else if (t < T.dogUp) { p = front(TJ, 1.9, -0.0, 0.4); l = th.clone(); fov = 24; sh = 0.004; }
  else if (t < T.walk) { p = V3(5, 0.7, 13.5); l = V3(1.8, 1.0, 17.2); fov = 38; sh = 0.03; roll = 0.05; }
  else if (t < 25.2) { p = V3(-9, 2.2, 13); l = V3(0, 1.5, 12); fov = 40; sh = 0.012; }
  else if (t < T.toads) { p = front(TJ, 1.9, 0, 0.4); l = th.clone(); fov = 22; sh = 0.005; }
  else if (t < 27.1) { p = V3(-9, 3, 12.6); l = V3(0, 1.8, 12.6); fov = 46; sh = 0.04; roll = 0.04; }
  else if (t < 27.7) { p = V3(2.0, 1.9, tz + 1.8); l = handW(TJ, 'R'); fov = 28; sh = 0.015; }
  else if (t < T.bind + 1.1) { p = front(MG, 1.3, 0, -0.4); l = mh.clone(); fov = 20; sh = 0.004; }
  else if (t < 31.4) cyc(28.4, 0.34, mid2, 0.7);
  else if (t < T.eleCharge) { p = front(TJ, 1.7, 0.0, 0.2); l = th.clone(); fov = 20; sh = 0.006; }
  else if (t < T.eleHit - 0.05) { const z = -12 + 23.8 * Math.pow(clamp((t - T.eleCharge) / (T.eleHit - T.eleCharge)), 2); p = V3(3.2, 1.0, z - 9); l = V3(0, 1.6, z + 5); fov = 56; sh = 0.05 + 0.1 * clamp((t - T.eleCharge) / 1.2); roll = 0.05; }
  else if (t < 33.7) { p = V3(-10.5, 2.0, 12); l = V3(0, 2.0, 12); fov = 42; sh = 0.03; roll = -0.03; }
  else if (t < 35.3) { const k = Math.floor((t - 33.7) / 0.4); const o = [[4, 1.4, -2.5, 36], [-3.5, 1.0, 3.0, 40], [0.5, 1.5, 4.5, 34], [3, 2.2, 3, 40]][k % 4]; p = V3(o[0], o[1], 14.3 + o[2]); l = V3(0, 1.2, 14.3); fov = o[3]; sh = 0.03; roll = (k % 2 ? 0.07 : -0.07); }
  else if (t < 35.95) { p = V3(-8, 2.6, 11.8); l = V3(0, 2.6, 11.8); fov = 40; sh = 0.04; }
  else if (t < 36.45) { p = V3(3.2, 1.0, 12.2); l = V3(0, 1.0, 13.8); fov = 34; sh = 0.04; roll = 0.06; }
  else if (t < T.wall - 0.1) { p = V3(-9, Math.max(2, mgp.y + 1), mgp.z - 3); l = V3(0, mgp.y + 1, mgp.z); fov = 46; sh = 0.05; roll = 0.06; }
  else if (t < 37.5) { p = V3(8, 3, 19); l = V3(0, 2, 24.5); fov = 44; sh = 0.05; roll = -0.05; }
  else if (t < T.chant) { p = V3(0.3, 1.0, 22.6); l = V3(0, 1.0, 24.3); fov = 22; sh = 0.006; }
  else if (t < 39.0) { p = V3(-0.5, 1.2, 23.0); l = handW(MG, 'R').add(handW(MG, 'L')).multiplyScalar(0.5); fov = 26; sh = 0.01; }
  else if (t < T.maho) { p = V3(0.4, 1.1, 22.8); l = V3(0, 1.05, 24.3); fov = 20; sh = 0.012 + 0.04 * clamp((t - 39) / 1.0); }
  else if (t < 41.6) { p = V3(5.2, 0.5, 1.0); l = V3(0, mS.y + 2.6, 6); fov = 56; sh = 0.04; roll = 0.04; }
  else if (t < 44.4) cyc(41.6, 0.42, mhc.clone().add(V3(0, 0.2, 0)), 1.0);
  else if (t < 45.0) { p = V3(1.2, 3.8, mS.z - 3.3); l = V3(mS.x, mS.y + 3.4, mS.z); fov = 36; sh = 0.04; roll = 0.05; }
  else if (t < 45.95) { p = V3(9, 2.0, tjp.z + 1); l = V3(0, tjp.y + 1.3, tjp.z); fov = 46; sh = 0.05; roll = 0.05; }
  else if (t < T.mahoThrown) { p = V3(-8, 2.4, -1.5); l = V3(0, 1.6, -1.5); fov = 46; sh = 0.04; roll = -0.04; }
  else if (t < 48.2) { p = V3(-5, 2.5, 3); l = V3(mS.x, 1.5, mS.z); fov = 50; sh = 0.05; roll = 0.06; }
  else if (t < T.grapple + 1.0) { p = V3(1.6, 1.6, 0.0); l = V3(0, 1.5, 0.05); fov = 24; sh = 0.02; roll = 0.04; }
  else if (t < T.tojiThrown) { const k = Math.floor((t - 49.2) / 0.4); p = k % 2 ? V3(-1.0, tjp.y + 1.7, tjp.z + 1.5) : V3(0.6, 3.6, 1.2); l = k % 2 ? th.clone() : mhc.clone().add(V3(0, 1.0, 0)); fov = 22; sh = 0.02; }
  else if (t < T.thru - 0.2) { p = V3(0, tjp.y + 1.0, tjp.z + 6); l = V3(0, 3, -25); fov = 50; sh = 0.05; roll = 0.04; }
  else if (t < T.victory) { p = V3(8, 3, -14); l = V3(0, 3, -25); fov = 46; sh = 0.05; roll = -0.05; }
  else if (t < T.dropStab - 0.5) { const k = clamp((t - T.victory) / 2.0); p = V3(4.5 - 1.5 * k, 0.4, 6.5); l = V3(0, 2.4, 1.8); fov = 50; sh = 0.012; roll = 0.04 * Math.sin(t); }
  else if (t < 54.25) { p = V3(3.0, 1.0, 5.2); l = V3(0, tjp.y, 2.4); fov = 62; sh = 0.04; roll = 0.07; }
  else if (t < 54.6) { p = V3(3.2, 3.9, 4.6); l = V3(0, 3.6, 2.3); fov = 28; sh = 0.05; roll = -0.05; }
  else if (t < T.vanish) cyc(54.6, 0.28, mhc.clone().add(V3(0, 0.6, 0)), 0.8, 1);
  else if (t < T.megOut - 0.2) { p = V3(-9, 3, 6); l = V3(0, 2, 2); fov = 55; sh = 0.05; roll = 0.06; }
  else if (t < T.urge) { p = V3(0.6, 1.5, 12.4); l = V3(0, 1.4, 14); fov = 30; sh = 0.02; }
  else if (t < T.seal) { p = front(TJ, 1.8, 0, 0.3); l = th.clone(); fov = 22; sh = 0.005; roll = 0.03; }
  else if (t < T.domain) { p = V3(0.5, 1.3, 12.5); l = V3(0, 1.3, 14); fov = 22; sh = 0.02; }
  else if (t < T.swarm2) { const a = (t - T.domain) / 1.0 * PI * 0.8 - 0.4; p = V3(Math.sin(a) * 22, kf(t, [[T.domain, 4], [T.domain + 1, 9]], smooth), 4 - Math.cos(a) * 22); l = V3(0, 2, 4); fov = 58; sh = 0.05; roll = 0.06; }
  else if (t < 69.4) cyc(T.swarm2, 0.36, V3(0, 1.4, 4), 1.4, 0);
  else if (t < T.spear) { p = front(TJ, 1.9, -0.1, 0.3); l = th.clone(); fov = 22; sh = 0.012; }
  else if (t < T.cut) { p = V3(2.2, 2.6, tjp.z + 2.4); l = worldOf(SPEAR, [0, -2.0, 0]); fov = 36; sh = 0.015; roll = 0.04; }
  else if (t < 73.2) { p = V3(-12, 6.5, 4); l = V3(0, 3, 4); fov = 52; sh = 0.04; roll = 0.06; }
  else if (t < 74.4) { p = V3(0.5, 1.5, 12.2); l = V3(0, 1.5, 14); fov = 28; sh = 0.012; }
  else if (t < 76.0) { p = front(TJ, 1.9, 0, 0.3); l = th.clone(); fov = 22; sh = 0.006; }
  else { p = V(kf(t, [[76, [-6, 2.6, 6]], [END, [-12, 11, -6]]], smooth)); l = V3(0, 2, 10); fov = kf(t, [[76, 40], [END, 52]], smooth); sh = 0.008; }
  const total = Math.max(sh, shakeAmp); camera.up.set(0, 1, 0); camera.position.copy(p).add(shake(tvid, total)); camera.lookAt(l);
  if (roll) { const fwd = l.clone().sub(p).normalize(); camera.up.applyAxisAngle(fwd, roll); camera.lookAt(l); } camera.fov = fov; camera.updateProjectionMatrix();
}
const SWT = [...RB2.map(r => r.tHit), ...DG2.map(r => r.tHit), ...TD2.map(r => r.tHit), ...EL3S.map(r => r.tHit), ...NU3S.map(r => r.tHit)].sort((a, b) => a - b);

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
