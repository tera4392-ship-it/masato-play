// 伏黒甚爾 vs 両面宿儺(マイクラ風・縦1080x1920ショート)。効果音は自作、英語の字幕つき。
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { T, HITS, tau, VID_DUR, END } from './timeline.js';
import { makeSukuna, makeToji, setPose, worldOf, PX } from './chars.js';
import { buildWorld } from './world.js';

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

// ---------- 舞台とキャラ ----------
const WORLD = buildWorld(scene); const ENV = WORLD.env; ENV.S.g.visible = true;
const sunL = new THREE.DirectionalLight(0x9ab0ff, 0.8); sunL.position.set(-12, 40, 20); scene.add(sunL); scene.remove(moonL);
const camL = new THREE.PointLight(0xfff0e0, 2.0, 9, 1.6); camera.add(camL);
const TJ = makeToji(scene), SK = makeSukuna(scene);
const bodyOf = (C, y = 0.45) => worldOf(C.torso, [0, y, 0]); const headOf = C => worldOf(C.headPivot, [0, 4 * PX, 0]); const handW = (C, side) => worldOf(side === 'R' ? C.armR : C.armL, [0, -12 * PX - 0.05, 0]);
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
const swordMat = new THREE.MeshBasicMaterial({ color: 0xf2f6ff, toneMapped: false });
const KAT = new THREE.Group(); { const bl = new THREE.Mesh(BOX, swordMat); bl.scale.set(0.045, 1.15, 0.03); bl.position.y = -0.76; KAT.add(bl); const gd = new THREE.Mesh(BOX, new THREE.MeshLambertMaterial({ color: 0xd8b848 })); gd.scale.set(0.16, 0.04, 0.1); gd.position.y = -0.18; KAT.add(gd); const hl = new THREE.Mesh(BOX, new THREE.MeshLambertMaterial({ color: 0x1a1214 })); hl.scale.set(0.05, 0.3, 0.05); hl.position.y = -0.02; KAT.add(hl); KAT.position.y = -12 * PX; TJ.armR.add(KAT); KAT.visible = false; }
const SPEAR = new THREE.Group(); { const mk = (c, w, h, d, x, y, z = 0) => { const m = new THREE.Mesh(BOX, new THREE.MeshBasicMaterial({ color: c, toneMapped: false })); m.scale.set(w, h, d); m.position.set(x, y, z); SPEAR.add(m); return m; };
  /* 天逆鉾: 縄を巻いた柄 + 小さな鍔 + 幅広の板状の刃(根元に溝と鉤爪) */
  mk(0x1a1a22, 0.075, 1.0, 0.075, 0, -0.5); for (let k = 0; k < 6; k++) mk(0x08080c, 0.09, 0.05, 0.09, 0, -0.12 - k * 0.15);
  mk(0xb8b4c4, 0.16, 0.08, 0.13, 0, -1.02); mk(0x8a8696, 0.1, 0.05, 0.1, 0, -1.08);
  mk(0x9a96ac, 0.246, 0.62, 0.05, 0.138, -1.38); /* 刃の根元(右の帯) */
  mk(0x9a96ac, 0.145, 0.4, 0.05, -0.174, -1.24); mk(0x9a96ac, 0.232, 0.1, 0.05, -0.217, -1.5); /* 左の鉤爪(溝を挟む) */
  mk(0x15151c, 0.072, 0.42, 0.052, -0.051, -1.27); /* 溝 */
  mk(0x9a96ac, 0.522, 0.9, 0.05, 0, -2.0); /* 本体の板 */
  mk(0x9a96ac, 0.29, 0.55, 0.05, -0.116, -2.72); mk(0x9a96ac, 0.145, 0.25, 0.05, 0.189, -2.55); /* 斜めに切れた先端 */
  mk(0x6c6880, 0.043, 1.5, 0.056, 0.217, -2.0); mk(0x6c6880, 0.043, 0.8, 0.056, -0.217, -2.1); /* 刃の縁 */
  mk(0x6a6678, 0.07, 0.05, 0.06, 0.07, -1.02); /* 留め金 */
  SPEAR.position.y = -12 * PX; TJ.armR.add(SPEAR); SPEAR.visible = false; }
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

// ---------- 領域(赤黒のドームと床) ----------
const DOMEI = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 28), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { a: { value: 1 }, time: { value: 0 } },
  vertexShader: 'varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
  fragmentShader: 'uniform float a,time; varying vec3 vP; void main(){ float y=vP.y; vec3 c=mix(vec3(0.02,0.0,0.03),vec3(0.5,0.02,0.04),smoothstep(-0.2,0.9,y)); float w=0.5+0.5*sin(atan(vP.x,vP.z)*14.0+time*2.0)*sin(y*20.0-time*3.0); c+=vec3(0.5,0.05,0.05)*w*0.15; gl_FragColor=vec4(c,a);}' })); DOMEI.visible = false; scene.add(DOMEI);
const DFLOOR = new THREE.Mesh(new THREE.CircleGeometry(1, 64), new THREE.MeshBasicMaterial({ color: 0x120004 })); DFLOOR.rotation.x = -PI / 2; DFLOOR.position.y = 0.08; DFLOOR.visible = false; scene.add(DFLOOR);
const DRING = [0, 1, 2].map(i => { const m = new THREE.Mesh(new THREE.RingGeometry(0.96 - i * 0.28, 1 - i * 0.28, 64), new THREE.MeshBasicMaterial({ color: 0xff2a30, side: THREE.DoubleSide, toneMapped: false })); m.rotation.x = -PI / 2; m.position.y = 0.1; m.visible = false; scene.add(m); return m; });
// ---------- 場面 ----------
const SKIN_SLASH = 0xff3040;
const sparks = (c, i, lf, cols) => { for (let b = 0; b < 8; b++) { const dir = V3(rnd(b * 1.7 + i) - .5, rnd(b * 2.9 + i) - .3, rnd(b * 4.1 + i) - .5).normalize(); bolt(c, c.clone().addScaledVector(dir, 0.6 + rnd(b * 5) * 1.5), { n: 3, jit: .15, w: 0.05 * lf + 0.01, color: cols[b % cols.length], seed: b + i * 9 }); } };
const barrage = () => { const kT = [], kS = []; HITS.forEach((t, i) => { const A = i % 2 === 0; kT.push([t - 0.07, A ? 'slashR' : 'slashL', { z: 2.0 + 0.02 * i, x: A ? 0.1 : -0.1 }], [t, A ? 'slashL' : 'slashR', { z: 2.5 + 0.02 * i }]); kS.push([t - 0.06, 'guard', { z: 4.6 + 0.03 * i }], [t + 0.01, i % 3 === 2 ? 'swipe' : 'guard', { z: 4.5 + 0.03 * i, x: i % 2 ? 0.08 : -0.08 }]); }); return [kT, kS]; };
const [bT, bS] = barrage();
Object.assign(PRE, { run1: { Rf: -0.9, Lf: 1.5, Lab: 0.2, lean: 0.4, lr: 1.0, ll: -1.0, headP: -0.15 }, run2: { Rf: 1.5, Rab: 0.2, Lf: -0.9, lean: 0.4, lr: -1.0, ll: 1.0, headP: -0.15 }, guard: { Rf: 1.3, Rab: -0.3, Lf: 1.3, Lab: -0.3, lean: 0.25, lr: 0.4, ll: -0.3 }, walkB: { Rf: 0.5, Lf: -0.5, lr: -0.6, ll: 0.6, Rab: 0.1, Lab: 0.1, lean: 0.08 }, cross: { Rf: 1.15, Rab: -0.6, Lf: 1.15, Lab: -0.6, lean: -0.04, headP: 0.08 }, swipe: { Rf: 1.5, Rab: 0, Lf: 0.3, Lab: 0.3, twist: -1.0, lean: 0.3, lr: 0.7, ll: -0.6 }, raiseS: { Rf: 2.7, Rab: 0.2, Lf: 0.3, Lab: 0.3, lean: -0.2, headP: -0.1 }, roarS: { Rf: 0.8, Rab: 1.0, Lf: 0.8, Lab: 1.0, lean: -0.3, headP: -0.5, lr: 0.3, ll: -0.3 }, sealS: { Rf: 1.6, Rab: -0.3, Lf: 1.6, Lab: -0.3, lean: 0.12, headP: 0.2 } });
const TK = compile([
  [0, 'slashR', { x: 0, y: 0, z: -1.0, yaw: 0 }], [0.9, 'slashR'], [0.95, 'idle', { z: -7, e: 'snap' }], [3.1, 'idle', { z: -7 }],
  [3.45, 'crouch', { z: -7 }], [3.62, 'jumpT', { x: -1.3, y: 1.4, z: -6.4 }], [3.95, 'jumpT', { x: 1.2, y: 1.6, z: -5.8 }], [4.3, 'landing', { x: 0.4, y: 0, z: -4.6 }], [4.55, 'run1', { x: 0, z: -1.0 }], [4.75, 'slashR', { x: 0, z: 1.8 }],
  ...bT, [7.0, 'hurt', { z: 2.6 }], [7.25, 'tumble', { y: 1.6, z: -3 }], [7.65, 'tumble', { y: 1.2, z: -9.5 }], [8.05, 'landing', { y: 0, z: -13.5 }], [8.7, 'stern', { z: -13 }], [10.2, 'stern'],
  [10.55, 'crouch', { x: 0, z: -12 }], [10.9, 'run1', { x: -2, z: -10.5 }], [11.3, 'run2', { x: 2, z: -9.8 }], [11.7, 'jumpT', { x: -1.5, y: 1.1, z: -9.3 }], [12.1, 'run1', { x: 2, y: 0, z: -8.8 }], [12.6, 'stagger', { x: 0.4, z: -8.6 }], [13.0, 'crouch', { x: 0, z: -9 }], [13.6, 'spearUp', { x: 0, z: -9.2 }], [15.0, 'spearUp'], [15.2, 'spearCut', { z: -9 }], [15.7, 'idle', { z: -9 }],
  [16.3, 'run1', { z: -9 }], [16.6, 'run2', { z: -6.4 }], [16.95, 'run1', { z: -4.0 }], [17.3, 'run2', { z: -2.2 }], [17.65, 'slashR', { z: -1.0 }], [17.9, 'slashR', { z: -1.0 }], [30, 'slashR'],
]);
const SKK = compile([
  [0, 'swipe', { x: 0, y: 0, z: 1.0, yaw: PI }], [0.9, 'swipe'], [0.95, 'cross', { z: 5, e: 'snap' }], [3.0, 'cross'], [3.2, 'raiseS', { z: 5 }], [3.5, 'swipe'], [3.55, 'swipe'], [3.85, 'swipe', { x: 0.2 }], [4.15, 'swipe', { x: -0.2 }], [4.4, 'guard', { z: 4.8 }], [4.75, 'guard', { x: 0 }],
  ...bS, [6.95, 'kick', { z: 4.9 }], [7.3, 'idle', { z: 4.6 }], [8.5, 'idle'], [8.7, 'sealS', { z: 4.6 }], [9.4, 'sealS'], [9.7, 'roarS'], [10.5, 'roarS'], [10.7, 'swipe'], [11.0, 'raiseS'], [11.5, 'swipe'], [12.0, 'raiseS'], [12.5, 'swipe'], [13.0, 'raiseS'], [13.5, 'swipe'], [14.2, 'roarS'], [15.0, 'roarS'], [15.5, 'stagger', { z: 5.2 }], [16.0, 'guard', { z: 4.8 }], [17.0, 'guard', { z: 4.2 }], [17.35, 'guard', { z: 2.6 }], [17.65, 'swipe', { z: 1.0 }], [17.9, 'swipe', { z: 1.0 }], [30, 'swipe'],
]);
// ---------- 状態 ----------
let flashW = 0, invert = 0, shakeAmp = 0, caBoost = 0, bd = null; const SPEED = [[T.melee, 0.3], [T.kick, 0.3], [T.dash, 0.4], [T.clash, 0.2]];
const inDomain = t => t >= T.domain && t < T.shatter;
function updateScene(t, tvid) {
  const dm = inDomain(t) ? clamp((t - T.domain) / 0.7) : 0; ENV.S.g.visible = !inDomain(t) || dm < 0.4;
  const sky = WORLD.anim.skyS.material.uniforms; sky.t.value.set(0x03061e).lerp(new THREE.Color(0x200006), dm); sky.b.value.set(0x2a2078).lerp(new THREE.Color(0x6a0610), dm); scene.fog.color.set(0x14123c).lerp(new THREE.Color(0x2a0008), dm); hemi.intensity = 1.0 - 0.3 * dm; hemi.color.set(0x8090e0).lerp(new THREE.Color(0xff7060), dm * 0.7); sunL.color.set(0x9ab0ff).lerp(new THREE.Color(0xff5040), dm);
  WORLD.anim.blink.forEach(b => (b.m.visible = Math.sin(tvid * 3 + b.ph) > 0.2));
  WORLD.anim.cut.forEach(c => { const tt = t - T.bldCut; const sx = c.sx; if (tt < 0) { c.up.position.copy(c.base0); c.up.rotation.set(0, 0, 0); c.up.visible = true; c.edge.visible = false; return; } const e = easeOut(clamp(tt / 0.7)), fall = Math.max(0, tt - 0.7); c.up.position.set(c.base0.x - sx * (7 * e + 9 * fall * fall), c.base0.y + 0.5 * e - 16 * fall * fall, c.base0.z); c.up.rotation.set(0, 0, sx * (0.16 * e + 0.55 * fall)); c.up.visible = c.up.position.y > -70; c.edge.visible = tt < 0.7; });
  setPose(TJ, evalActor(TK, t, 0)); setPose(SK, evalActor(SKK, t, 1.7));
  TJ.shadow.visible = TJ.root.position.y < 0.5; SK.shadow.visible = SK.root.position.y < 0.5;
  KAT.visible = true; SPEAR.visible = t >= T.spearUp && t < T.shatter + 0.2; if (SPEAR.visible) KAT.visible = false;
  DOMEI.visible = dm > 0; if (dm > 0) { DOMEI.position.set(0, -1, 0); DOMEI.scale.setScalar(70 * easeOut(dm)); DOMEI.material.uniforms.time.value = tvid; }
  DFLOOR.visible = dm > 0.2; DFLOOR.scale.set(40 * easeOut(dm), 40 * easeOut(dm), 1); DRING.forEach((r, i) => { r.visible = dm > 0.2; r.scale.set(40 * easeOut(dm), 40 * easeOut(dm), 1); r.material.color.set(i === 1 ? 0xffd0c0 : 0xff2a30); });
}
// ---------- エフェクト ----------
const SLASHZ = T.slashes;
const burstAt = (t0, p, n, o) => burst(t0, p, n, o);
burst(0.0, [0, 1.4, 0], 90, { speed: 9, up: 3, life: 1.0, size: 0.14, g: 6, cols: [0xffffff, 0xff3040, 0x9ad0ff, 0xffd060], seed: 1, spread: 1.5, glowing: true });
burst(T.bldCut, [27, 36, 4], 160, { speed: 6, up: 3, life: 2.4, size: 0.9, g: 9, cols: [0x16243e, 0x9ad0ff, 0x3a3e4c], seed: 2, spread: 5 });
burst(T.kick, [0, 1.2, 3.5], 120, { speed: 10, up: 3, life: 1.4, size: 0.3, g: 8, cols: [0xffffff, 0xffd060, 0xff4040], seed: 3, spread: 2 });
burst(T.shatter, [0, 5, 0], 520, { speed: 24, up: 8, life: 2.6, size: 0.7, g: 6, cols: [0x120004, 0xff2a30, 0xffffff, 0x9a0a14], seed: 4, spread: 12, glowing: true });
burst(T.clash, [0, 1.4, 0], 320, { speed: 16, up: 3, life: 1.6, size: 0.3, g: 6, cols: [0xffffff, 0xffd060, 0xff3040, 0x9ad0ff], seed: 5, spread: 1.6, glowing: true });
function holdFx(t, tvid, frame) { // 冒頭とラストで同じ: 刀と宿儺の斬撃が真ん中でぶつかり続ける(ループ用)
  const c = V3(0, 1.4, 0); crescent.visible = true; crescent.position.set(0, 1.4, 0); crescent.rotation.set(0, PI / 2, 0.3); crescent.scale.set(2.8, 1, 2.8); crescent.material.uniforms.rev.value = 1; crescent.material.uniforms.fade.value = 0.8 + 0.2 * Math.sin(tvid * 40); crescent.material.uniforms.tint.value.set(1.0, 0.25, 0.3);
  for (let b = 0; b < 10; b++) { const dir = V3(rnd(b * 1.7 + frame) - .5, rnd(b * 2.9 + frame) - .3, rnd(b * 4.1 + frame) - .5).normalize(); bolt(c, c.clone().addScaledVector(dir, 1.8), { n: 4, jit: .3, w: 0.06, color: b % 2 ? 0xffffff : 0xffd060, seed: frame * 3 + b }); }
  ringFx(c, 1 + 3 * Math.sin(tvid * 18), 0xffffff, 0.5, 'x'); flashW = Math.max(flashW, 0.12 + 0.1 * Math.sin(tvid * 40)); shakeAmp = Math.max(shakeAmp, 0.5); glow(c, 3.2, 0xffe0b0, 0.5); if (t < 0.04) invert = 1; }
function updateFx(t, tvid, frame) {
  flashW = 0; invert = 0; shakeAmp = 0; caBoost = 0; fxLight.intensity = 0; gi = 0; si = 0; ri = 0;
  GLOWS.forEach(s => (s.visible = false)); SEGS.forEach(s => (s.visible = false)); RINGS.forEach(r => (r.visible = false)); crescent.visible = false;
  TJ.root.updateMatrixWorld(true); SK.root.updateMatrixWorld(true); const tj = TJ.root.position, sk = SK.root.position, mid = V3(0, 1.3, (tj.z + sk.z) / 2);
  if (t < 0.95 || t >= T.clash + 0.12) holdFx(t, tvid, frame);
  // 宿儺の斬撃(解): 赤い線が通りを横切る
  if (t >= T.dismantle && t < T.dismantle + 0.35) { const k = (t - T.dismantle) / 0.35; const hh = handW(SK, 'R'); glow(hh, 0.6 + 1.6 * k, 0xff3040, 0.8); for (let b = 0; b < 5; b++) bolt(hh, hh.clone().add(V3(rnd(frame + b) - .5, rnd(frame * 3 + b) - .5, rnd(frame * 5 + b) - .5).normalize().multiplyScalar(0.5 + 1.0 * k)), { n: 3, jit: .1, w: 0.02, color: 0xff4050, seed: frame * 3 + b }); shakeAmp = Math.max(shakeAmp, 0.1 + 0.2 * k); }
  SLASHZ.forEach((ts, i) => { const d = t - ts; if (d < 0 || d > 0.5) return; const k = clamp(d / 0.28); const z = 5 - 13.5 * k; for (let b = 0; b < 4; b++) { const y = 0.4 + rnd(b * 3.3 + i * 5) * 2.0, x = (rnd(b * 7.1 + i * 3) - 0.5) * 3.2; seg(V3(x, y, z + 3.5), V3(x, y, z), 0.06, b % 2 ? 0xffffff : 0xff3040, 1 - d / 0.5); } if (d > 0.2) { const c = V3((rnd(i) - .5) * 1.5, 0.1, -6.5); ringFx(c, 0.4 + 3 * easeOut((d - 0.2) / 0.3), 0xff3040, 0.7 * (1 - (d - 0.2) / 0.3), 'y'); shakeAmp = Math.max(shakeAmp, 0.5 * (1 - d / 0.5)); } });
  { const d = t - T.bldCut; if (d >= 0 && d < 0.9) { for (let b = 0; b < 3; b++) { const y = 30 + b * 4; seg(V3(-40, y, 4), V3(40, y, 4), 0.14 * (1 - d / 0.9), 0xff3040, 0.9 * (1 - d / 0.9)); } flashW = Math.max(flashW, d < 0.05 ? 0.35 : 0); shakeAmp = Math.max(shakeAmp, 0.9 * (1 - d / 0.9)); } }
  // 乱打
  HITS.forEach((th, i) => { const d = t - th; if (d < 0 || d > 0.16) return; const lf = 1 - d / 0.16; const c = V3((i % 2 ? 0.3 : -0.3), 1.1 + (i % 3) * 0.25, (tj.z + sk.z) / 2); sparks(c, i, lf, [0xffffff, 0xffe070, 0xff4050]); ringFx(c, 0.4 + 1.3 * easeOut(d / 0.16), 0xffffff, 0.5 * lf, 'x'); if (i % 3 === 2) { seg(c.clone().add(V3(-1.2, 0.8, 0)), c.clone().add(V3(1.2, -0.8, 0)), 0.07, 0xffffff, lf); seg(c.clone().add(V3(-1.2, 0.8, 0)), c.clone().add(V3(1.2, -0.8, 0)), 0.2, 0xff3040, 0.5 * lf); } flashW = Math.max(flashW, (i % 4 === 3 ? 0.22 : 0.07) * lf); shakeAmp = Math.max(shakeAmp, (i % 4 === 3 ? 0.9 : 0.35) * lf); if (i % 4 === 3 && d < 0.02) invert = 1; fxLight.color.set(0xffd080); fxLight.position.copy(c); fxLight.intensity = 25 * lf; });
  { const d = t - T.kick; if (d >= 0 && d < 0.6) { const c = V3(0, 1.0, tj.z + 0.8); ringFx(c, 0.5 + 6 * easeOut(clamp(d / 0.4)), 0xffffff, 0.8 * (1 - d / 0.6), 'x'); ringFx(V3(0, 0.15, 3.0), 1 + 8 * easeOut(clamp(d / 0.5)), 0xd8d0c0, 0.6 * (1 - d / 0.6), 'y'); flashW = Math.max(flashW, d < 0.05 ? 0.5 : 0); shakeAmp = Math.max(shakeAmp, 1.0 * (1 - d / 0.6)); if (d < 0.025) invert = 1; } }
  if (t >= T.kick && t < T.kick + 1.2) { const pts = []; for (let k = 1; k < 8; k++) { const p = evalActor(TK, Math.max(T.kick, t - k * 0.05), 0); pts.push(V3(p.x, p.y + 1.2, p.z)); } let pv = V3(tj.x, tj.y + 1.2, tj.z); pts.forEach((p, k) => { seg(pv, p, 0.3 * (1 - k / 8) + 0.03, 0xffffff, 0.45 * (1 - k / 8)); pv = p; }); }
  // 領域展開
  if (t >= T.seal && t < T.domain) { const k = (t - T.seal) / 1.0; const hh = handW(SK, 'R').add(handW(SK, 'L')).multiplyScalar(0.5); glow(hh, 0.4 + 1.6 * k, 0xff2a30, 0.8); for (let b = 0; b < 6; b++) bolt(hh, hh.clone().add(V3(rnd(frame + b) - .5, rnd(frame * 3 + b) - .5, rnd(frame * 5 + b) - .5).normalize().multiplyScalar(0.6 + 2 * k)), { n: 3, jit: .2, w: 0.03, color: b % 2 ? 0xffd0c0 : 0xff2a30, seed: frame * 3 + b }); shakeAmp = Math.max(shakeAmp, 0.1 + 0.3 * k); }
  { const d = t - T.domain; if (d >= 0 && d < 1.3) { const k = easeOut(clamp(d / 0.8)); ringFx(V3(0, 0.2, 0), 2 + 44 * k, 0xff2a30, 0.9 * (1 - clamp(d / 1.1)), 'y'); ringFx(V3(0, 0.2, 0), 1 + 28 * k, 0xffffff, 0.8 * (1 - clamp(d / 0.7)), 'y'); flashW = Math.max(flashW, d < 0.05 ? 0.85 : 0.12 * (1 - clamp(d / 0.7))); if (d < 0.03) invert = 1; shakeAmp = Math.max(shakeAmp, 1.2 * (1 - clamp(d / 1.2))); caBoost = 0.012 * (1 - clamp(d / 0.8)); } }
  if (t >= T.rain && t < T.shatter) { for (let b = 0; b < 4; b++) { const a = rnd(frame * 3 + b) * PI * 2, rr = 2 + rnd(b + frame) * 9; const px = tj.x + Math.cos(a) * rr * 0.6, pz = tj.z + Math.sin(a) * rr * 0.6; const dx = (rnd(b * 5 + frame) - .5) * 14, dz = (rnd(b * 7 + frame) - .5) * 14; seg(V3(px - dx, 1 + rnd(b * 9 + frame) * 3, pz - dz), V3(px + dx, 0.2 + rnd(b * 11 + frame) * 2, pz + dz), 0.05, b % 2 ? 0xffffff : 0xff3040, 0.9); } if (frame % 2 === 0) { const gx = tj.x + (rnd(frame) - .5) * 6, gz = tj.z + (rnd(frame * 2) - .5) * 6; seg(V3(gx - 3, 0.12, gz), V3(gx + 3, 0.12, gz + (rnd(frame * 3) - .5) * 4), 0.1, 0x050005, 1); ringFx(V3(gx, 0.15, gz), 0.5 + rnd(frame) * 1.5, 0xff3040, 0.6, 'y'); } shakeAmp = Math.max(shakeAmp, 0.18); }
  // 天逆鉾
  if (t >= T.spearUp && t < T.spearCut) { const k = (t - T.spearUp) / (T.spearCut - T.spearUp); const sp = worldOf(SPEAR, [0, -2.4, 0]); glow(sp, 0.5 + 1.6 * k, 0xff7ab0, 0.25); glow(worldOf(SPEAR, [0, -1.0, 0]), 0.6 + 1.0 * k, 0xffd860, 0.15); for (let b = 0; b < 5; b++) bolt(sp, sp.clone().add(V3(rnd(frame + b) - .5, rnd(frame * 3 + b) - .5, rnd(frame * 5 + b) - .5).normalize().multiplyScalar(0.8 + 2.5 * k)), { n: 3, jit: .2, w: 0.03, color: b % 2 ? 0xffd860 : 0xff7ab0, seed: frame * 3 + b }); shakeAmp = Math.max(shakeAmp, 0.1 + 0.3 * k); }
  { const d = t - T.spearCut; if (d >= 0 && d < 1.2) { crescent.visible = true; crescent.position.set(0, 3.0, -9 + 7); crescent.rotation.set(0.0, PI / 2, 0.0); crescent.scale.set(16, 1, 16); crescent.material.uniforms.rev.value = clamp(d / 0.07); crescent.material.uniforms.fade.value = 1 - smooth(clamp((d - 0.2) / 0.9)); crescent.material.uniforms.tint.value.set(1.0, 0.5, 0.8); flashW = Math.max(flashW, d < 0.04 ? 0.7 : 0.1 * (1 - clamp(d / 0.6))); if (d < 0.02) invert = 1; shakeAmp = Math.max(shakeAmp, 1.3 * (1 - clamp(d / 1.1))); } }
  { const d = t - T.shatter; if (d >= 0 && d < 1.2) { flashW = Math.max(flashW, 0.9 * (1 - d / 1.2)); if (d < 0.04) invert = 1; shakeAmp = Math.max(shakeAmp, 1.4 * (1 - d / 1.2)); caBoost = 0.012 * (1 - clamp(d / 0.8)); ringFx(V3(0, 0.3, 0), 2 + 44 * easeOut(clamp(d / 0.8)), 0xffffff, 0.9 * (1 - clamp(d / 0.8)), 'y'); } }
  // 突進と最後のぶつかり合い
  if (t >= T.dash && t < T.clash) { const pts = []; for (let k = 1; k < 10; k++) { const p = evalActor(TK, Math.max(T.dash, t - k * 0.04), 0); pts.push(V3(p.x, p.y + 1.3, p.z)); } let pv = V3(tj.x, tj.y + 1.3, tj.z); pts.forEach((p, k) => { seg(pv, p, 0.35 * (1 - k / 10) + 0.03, 0xffffff, 0.5 * (1 - k / 10)); pv = p; }); shakeAmp = Math.max(shakeAmp, 0.2); }
  { const d = t - T.clash; if (d >= 0 && d < 3.5) { const c = V3(0, 1.4, 0); const k = easeOut(clamp(d / 0.6)); ringFx(c, 1 + 10 * k, 0xffffff, 0.9 * (1 - clamp(d / 0.6)), 'x'); ringFx(c, 1 + 6 * k, 0xff3040, 0.8 * (1 - clamp(d / 0.8)), 'z'); ringFx(V3(0, 0.2, 0), 1 + 14 * k, 0xffd060, 0.7 * (1 - clamp(d / 0.9)), 'y'); glow(c, 2.4 * (1 - clamp(d / 1.5)) + 0.5, 0xffe0b0, 0.5); for (let b = 0; b < 10; b++) { const dir = V3(rnd(b * 1.7 + frame * 0.3) - .5, rnd(b * 2.9 + frame * 0.3) - .5, rnd(b * 4.1) - .5).normalize(); bolt(c, c.clone().addScaledVector(dir, 1.5 + 2.5 * rnd(b * 5)), { n: 4, jit: .4, w: 0.07 * (1 - clamp(d / 2.5)) + 0.01, color: b % 2 ? 0xffffff : 0xff3040, seed: b + Math.floor(tvid * 20) }); }
      flashW = Math.max(flashW, d < 0.05 ? 0.9 : 0.05 * (1 - clamp(d / 0.6))); if (d < 0.03) invert = 1; shakeAmp = Math.max(shakeAmp, 1.0 * (1 - clamp(d / 1.2))); caBoost = 0.01 * (1 - clamp(d / 1.0)); fxLight.color.set(0xffd0b0); fxLight.position.copy(c); fxLight.intensity = 80 * (1 - clamp(d / 1.0)); } }
}
// ---------- カメラ ----------
function shot(t, tvid) {
  bd = null; if (q.has('cam')) { const c = q.get('cam').split(',').map(Number); camera.position.set(c[0], c[1], c[2]); camera.up.set(0, 1, 0); camera.lookAt(c[3], c[4], c[5]); camera.fov = c[6] || 50; camera.updateProjectionMatrix(); return; }
  let p, l, fov = 44, roll = 0, sh = 0.01; const tj = TJ.root.position, sk = SK.root.position; const th = headOf(TJ), sh2 = headOf(SK); const mid = V3(0, 1.3, (tj.z + sk.z) / 2);
  const CY = [[4.2, 0.6, -1.2, 48, 0.05], [-3.8, 1.2, 2.0, 44, -0.07], [0.6, 0.4, -5.0, 46, 0], [2.4, 2.6, 5.2, 50, 0.09], [-5.5, 0.3, 0.5, 50, -0.04], [0.0, 3.8, -3.0, 52, 0.0]];
  const cyc = (t0, per, m, sc = 1) => { const k = Math.floor((t - t0) / per); const c = CY[((k % 6) + 6) % 6]; p = m.clone().add(V3(c[0] * sc, c[1], c[2] * sc)); l = m.clone(); fov = c[3]; roll = c[4]; sh = 0.02; };
  if (t < T.cut) { p = V3(5.6, 1.6, 0.6); l = V3(0, 1.4, 0); fov = 46; sh = 0.04; roll = 0.06; }
  else if (t < T.face1) { p = V(kf(t, [[T.cut, [-6.5, 1.9, -12.5]], [T.face1, [-6, 1.7, -8.6]]], lin)); l = V3(0, 1.4, tj.z + 0.5); fov = 50; roll = 0.04; }
  else if (t < T.face2) { p = V3(0.3, sh2.y + 0.02, sk.z - 1.9); l = sh2.clone(); fov = 22; sh = 0.004; }
  else if (t < T.dismantle) { p = V3(-0.4, th.y - 0.03, tj.z + 1.9); l = th.clone(); fov = 22; sh = 0.004; roll = 0.03; }
  else if (t < T.melee - 0.15) { p = V3(1.8, 1.7, tj.z - 3.8); l = V3(0, 1.5, tj.z + 4); fov = 56; sh = 0.03; roll = -0.05; }
  else if (t < T.kick - 0.05) cyc(T.melee, 0.3, V3(0, 1.3, (tj.z + sk.z) / 2), 0.75);
  else if (t < T.seal - 0.4) { p = V3(-9.2, 2.2, -6); l = V3(0, 1.5, -6); fov = 50; sh = 0.04; roll = 0.06; }
  else if (t < T.domain - 0.1) { p = V3(0.3, 1.45, sk.z - 1.9); l = V3(0, 1.45, sk.z); fov = 28; sh = 0.012; }
  else if (t < T.rain) { const a = (t - T.domain) / 0.9 * PI * 0.8 - 0.4; p = V3(Math.sin(a) * 18, kf(t, [[T.domain, 3], [T.domain + 1, 8]], smooth), -Math.cos(a) * 18 - 4); l = V3(0, 2.2, -2); fov = 60; sh = 0.05; roll = 0.06; }
  else if (t < 11.9) { p = V3(9, 2.0, tj.z + 2.6); l = V3(0, 1.4, tj.z); fov = 46; sh = 0.04; roll = -0.06; }
  else if (t < 12.8) { p = V3(-3.2, 1.0, tj.z + 4.4); l = th.clone(); fov = 40; sh = 0.04; roll = 0.1; }
  else if (t < T.spearUp) { p = V3(5.6, 3.2, tj.z - 4.6); l = V3(0, 1.4, tj.z + 1.0); fov = 50; sh = 0.04; roll = -0.08; }
  else if (t < T.spearCut) { p = V3(2.4, 2.6, tj.z + 2.6); l = worldOf(SPEAR, [0, -2.0, 0]); fov = 36; sh = 0.02; roll = 0.05; }
  else if (t < T.dash) { p = V3(0, 9, -26); l = V3(0, 3, 0); fov = 58; sh = 0.04; roll = 0.04; }
  else if (t < T.clash - 0.1) { p = V3(5.6, 1.3, tj.z - 3.0); l = V3(0, 1.4, tj.z + 3); fov = 52; sh = 0.05; roll = 0.1; }
  else { p = V3(5.6, 1.6, 0.6); l = V3(0, 1.4, 0); fov = 46; sh = 0.04; roll = 0.06; }
  const total = Math.max(sh, shakeAmp); camera.up.set(0, 1, 0); camera.position.copy(p).add(shake(tvid, total)); camera.lookAt(l);
  if (roll) { const fwd = l.clone().sub(p).normalize(); camera.up.applyAxisAngle(fwd, roll); camera.lookAt(l); } camera.fov = fov; camera.updateProjectionMatrix();
}
// ---------- 英語の字幕 ----------
function txt(c, s, x, y, size, fill, stroke = '#05060f', lw = 12) { c.font = `900 ${size}px "IPAGothic", sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = lw * SC; c.strokeStyle = stroke; c.strokeText(s, x, y); c.fillStyle = fill; c.fillText(s, x, y); }
function drawUI(c, t, tvid) {
  c.save(); const cap = (a0, a1, s, y, size, fill, st = '#05060f') => { if (t < a0 || t > a1) return; c.globalAlpha = clamp((t - a0) / 0.12) * (1 - clamp((t - (a1 - 0.2)) / 0.2)); txt(c, s, W / 2, H * y, size * SC, fill, st, 14); c.globalAlpha = 1; };
  cap(0.0, 3.1, 'What If Toji Fought Sukuna?', 0.08, 60, '#ffffff'); cap(0.15, 0.95, 'TOJI vs SUKUNA', 0.2, 120, '#ffd040');
  cap(T.face1, T.face2, 'KING OF CURSES', 0.8, 84, '#ff5060'); cap(T.face2, T.dismantle, 'ZERO CURSED ENERGY', 0.8, 70, '#ffffff');
  cap(T.domain, T.domain + 1.4, 'DOMAIN EXPANSION', 0.82, 76, '#ff3040'); cap(T.spearUp + 0.2, T.spearCut + 0.3, 'INVERTED SPEAR OF HEAVEN', 0.82, 60, '#ffd860');
  if (t >= 16.2 && t < T.clash) { const a = clamp((t - 16.2) / 0.2); c.globalAlpha = a; txt(c, 'WHO WINS?', W / 2, H * 0.16, 130 * SC, '#ffffff', '#05060f', 18); txt(c, '1 = TOJI    2 = SUKUNA', W / 2, H * 0.235, 58 * SC, '#ffd040', '#05060f', 12); c.globalAlpha = 1; }
  c.restore();
}
// ---------- ポスト ----------
const composer = new EffectComposer(renderer); composer.setSize(W, H);
composer.addPass(new RenderPass(scene, camera)); const bloom = new UnrealBloomPass(new THREE.Vector2(W, H), 0.55, 0.6, 0.8); composer.addPass(bloom); composer.addPass(new OutputPass());
const post = new ShaderPass({ uniforms: { tDiffuse: { value: null }, uFlash: { value: 0 }, uInv: { value: 0 }, uFade: { value: 0 }, uCA: { value: 0.0007 }, uVig: { value: 0.4 } },
  vertexShader: 'varying vec2 vUv; void main(){vUv=uv; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
  fragmentShader: 'uniform sampler2D tDiffuse; uniform float uFlash,uInv,uFade,uCA,uVig; varying vec2 vUv; void main(){ vec2 d=vUv-.5; vec2 ca=d*uCA*(0.5+length(d))*6.0; vec3 col; col.r=texture2D(tDiffuse,vUv+ca).r; col.g=texture2D(tDiffuse,vUv).g; col.b=texture2D(tDiffuse,vUv-ca).b; float l=dot(col,vec3(.299,.587,.114)); col=mix(col,vec3(1.0-l*1.1),uInv); col+=uFlash; float v=1.0-smoothstep(0.5,1.1,length(d*vec2(1.0,.6))); col*=mix(1.0,v,uVig); col*=1.0-uFade; gl_FragColor=vec4(col,1.0);}' });
composer.addPass(post);
function updatePost(t, tvid) { const u = post.uniforms; u.uInv.value = invert; u.uFlash.value = flashW * (invert ? 0 : 1); u.uFade.value = 0; /* ループのため、最初と最後の暗転はなし */ u.uCA.value = 0.0007 + caBoost; bloom.strength = 0.5 + Math.min(0.9, flashW * 0.8); }
function drawSpeed(c, t, tvid) { for (const [ts, dur] of SPEED) { const d = t - ts; if (d < 0 || d > dur) continue; const k = d / dur, fr = Math.floor(tvid * 24); c.save(); c.translate(W / 2, H * 0.5); c.strokeStyle = '#fff'; c.lineCap = 'round';
    for (let i = 0; i < 60; i++) { const a = rnd(i * 3.1 + fr) * PI * 2, r0 = (0.28 + rnd(i * 1.9 + fr * 0.3) * 0.2) * H, r1 = H * (0.7 + rnd(i * 7.3) * 0.2); c.globalAlpha = 0.45 * (1 - k); c.lineWidth = (2 + rnd(i * 5.5) * 6) * SC; c.beginPath(); c.moveTo(Math.cos(a) * r0, Math.sin(a) * r0 * 0.9); c.lineTo(Math.cos(a) * r1, Math.sin(a) * r1); c.stroke(); } c.restore(); } }
let lastF = -1;
function renderAt(tvid) { const t = tau(tvid); const frame = Math.floor(tvid * 60); updateScene(t, tvid); updateFx(t, tvid, frame); updateParts(t); shot(t, tvid); updatePost(t, tvid); composer.render(); ctx2.drawImage(renderer.domElement, 0, 0, W, H); drawSpeed(ctx2, t, tvid); }
window.renderAt = renderAt; window.frameDataURL = () => out2d.toDataURL('image/jpeg', 0.93); window.VID_DUR = VID_DUR; window.READY = true;
if (q.has('t')) renderAt(parseFloat(q.get('t')));
