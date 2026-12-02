// 伏黒恵 vs 伏黒甚爾(マイクラ風・横1920x1080)。効果音は自作。
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { T, tau, VID_DUR, END } from './timeline.js';
import { makeMegumi, makeToji, setPose, worldOf, PX } from './chars.js';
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

// ---------- キャラ(伏黒恵・伏黒甚爾)・舞台 ----------
const WORLD = buildWorld(scene); const ENV = WORLD.env; for (const n in ENV) ENV[n].g.visible = n === 'S';
{ const e = ENV.S; scene.fog = new THREE.Fog(e.fog[0], e.fog[1], e.fog[2]); hemi.color.set(e.hemi[0]); hemi.groundColor.set(e.hemi[1]); }
scene.remove(moonL); const sunL = new THREE.DirectionalLight(0x9ab0ff, 0.7); sunL.position.set(-12, 40, 20); scene.add(sunL);
const MG = makeMegumi(scene), TJ = makeToji(scene);
const camL = new THREE.PointLight(0xfff0e0, 2.4, 9, 1.6); camera.add(camL); // アップで顔が暗くならないように、カメラの近くを照らす
// ---- 脱兎(白いウサギ・赤い目) ----
const rbW = new THREE.MeshLambertMaterial({ color: 0xf4f4f8, emissive: 0x5a5a66 }), rbP = new THREE.MeshLambertMaterial({ color: 0xf0a0b0, emissive: 0x402028 }), rbR = new THREE.MeshBasicMaterial({ color: 0xe02030 });
function makeRabbit() { const g = new THREE.Group(); const b = (w, h, d, m, x, y, z, rx = 0, rz = 0) => { const me = new THREE.Mesh(BOX, m); me.scale.set(w, h, d); me.position.set(x, y, z); me.rotation.set(rx, 0, rz); g.add(me); return me; };
  b(0.3, 0.28, 0.5, rbW, 0, 0.3, 0); b(0.24, 0.22, 0.24, rbW, 0, 0.42, 0.3); [-1, 1].forEach(s => { b(0.07, 0.32, 0.05, rbW, s * 0.07, 0.68, 0.26, -0.25, s * 0.12); b(0.035, 0.24, 0.02, rbP, s * 0.07, 0.68, 0.285, -0.25, s * 0.12); b(0.05, 0.05, 0.04, rbR, s * 0.07, 0.46, 0.43); b(0.1, 0.12, 0.2, rbW, s * 0.1, 0.1, 0.12); b(0.12, 0.2, 0.22, rbW, s * 0.12, 0.14, -0.14); }); b(0.1, 0.1, 0.1, rbW, 0, 0.34, -0.28); scene.add(g); return g; }
const RB = Array.from({ length: 76 }, (_, i) => { const g = makeRabbit(); g.visible = false; return { g, i, a: rnd(i * 3.1) * PI * 2, r: Math.sqrt(rnd(i * 5.7)) * 1.5, y: 0.1 + rnd(i * 7.3) * 2.2, t0: 4.95 + i * 0.016, sx: (rnd(i * 2.3) - 0.5) * 0.8 }; });
// ---- 満象(ピンクの大きな象・赤い布・金の模様) ----
const EL = (() => { const g = new THREE.Group(); scene.add(g); const pk = new THREE.MeshLambertMaterial({ color: 0xf0b6c0, emissive: 0x4a2a32 }), pk2 = new THREE.MeshLambertMaterial({ color: 0xe6a4b0, emissive: 0x402228 }), rd = new THREE.MeshLambertMaterial({ color: 0xc01820, emissive: 0x300408 }), gd = new THREE.MeshLambertMaterial({ color: 0xd8b030, emissive: 0x4a3808 }), iv = new THREE.MeshLambertMaterial({ color: 0xf4f0e8, emissive: 0x504c44 }), bk = new THREE.MeshBasicMaterial({ color: 0x14141c });
  const b = (w, h, d, m, x, y, z, rx = 0, ry = 0, rz = 0, par = g) => { const me = new THREE.Mesh(BOX, m); me.scale.set(w, h, d); me.position.set(x, y, z); me.rotation.set(rx, ry, rz); par.add(me); return me; };
  b(4.2, 2.6, 2.4, pk, 0, 3.1, 0); b(4.4, 0.35, 2.6, rd, 0, 4.5, -0.1); b(0.35, 1.7, 2.6, rd, 2.2, 3.7, -0.1); b(0.35, 1.7, 2.6, rd, -2.2, 3.7, -0.1);
  [[-1.4, 1], [1.4, 1], [-1.4, -1], [1.4, -1]].forEach(([x, zs]) => { b(0.95, 2.0, 0.95, pk2, x, 1.0, zs * 0.8); [0.6, 1.0, 1.4].forEach(y => b(1.0, 0.1, 1.0, gd, x, y, zs * 0.8)); b(1.0, 0.25, 1.0, iv, x, 0.12, zs * 0.8); });
  const hd = new THREE.Group(); hd.position.set(2.5, 3.6, 0); g.add(hd); b(1.9, 1.9, 1.8, pk, 0, 0, 0, 0, 0, 0, hd); b(1.9, 0.4, 1.9, rd, 0.1, 1.05, 0, 0, 0, 0, hd); b(0.1, 1.0, 1.0, gd, 1.0, 0.2, 0, 0, 0, 0, hd); [-1, 1].forEach(s => { b(0.18, 0.18, 0.04, bk, 0.96, 0.25, s * 0.55, 0, 0, 0, hd); b(0.35, 1.8, 1.5, pk2, -0.2, 0.2, s * 1.1, 0, s * -0.25, 0, hd); b(0.1, 1.8, 0.2, rd, -0.2, 0.2, s * 0.45, 0, s * -0.25, 0, hd); b(1.7, 0.2, 0.2, iv, 1.5, -0.55, s * 0.55, 0, 0, -0.35, hd); });
  const tr = []; let par = hd; for (let i = 0; i < 5; i++) { const t = new THREE.Group(); t.position.set(i ? 0 : 1.0, i ? -0.55 : -0.2, 0); par.add(t); b(0.55 - i * 0.05, 0.62, 0.55 - i * 0.05, i % 2 ? pk2 : pk, 0, -0.3, 0, 0, 0, 0, t); b(0.6 - i * 0.05, 0.08, 0.6 - i * 0.05, gd, 0, -0.1, 0, 0, 0, 0, t); tr.push(t); par = t; }
  b(0.2, 1.2, 0.2, pk2, -2.2, 3.0, 0, 0, 0, 0.3); g.userData.trunk = tr; return g; })();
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
const MK = compile([[0, 'idle', { x: 0, y: 0, z: MZ, yaw: PI }], [2.2, 'stern'], [3.8, 'stern'], [4.0, 'seal'], [4.9, 'seal'], [5.3, 'stern'], [7.4, 'stern'], [7.8, 'look'], [9.6, 'look'], [9.9, 'stagger', { z: MZ + 0.7 }], [10.6, 'stern'], [16.6, 'stern']]);
const TK = compile([[0, 'walkA', { x: 0, y: 0, z: -15, yaw: 0 }], [0.6, 'walkB', { z: -12.4 }], [1.2, 'walkA', { z: -10 }], [1.8, 'walkB', { z: -7.4 }], [2.4, 'idle', { z: TZ }], [9.0, 'idle'], [9.5, 'brace'], [9.8, 'strain', { y: -0.18 }], [10.2, 'strain', { y: -0.25 }], [11.0, 'strain', { y: -0.2 }], [11.25, 'push', { y: 0 }], [11.7, 'windT'], [12.0, 'throwT'], [12.6, 'idle'], [13.4, 'idle'], [14.0, 'dust'], [14.9, 'dust'], [15.6, 'idle'], [16.6, 'idle']]);
const bodyOf = (C, y = 0.45) => worldOf(C.torso, [0, y, 0]); const headOf = C => worldOf(C.headPivot, [0, 4 * PX, 0]); const handW = (C, side) => worldOf(side === 'R' ? C.armR : C.armL, [0, -12 * PX - 0.05, 0]);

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
const DUST = [0x8a8678, 0x6a665a, 0x4a463c, 0xc8c4b8], WHITE = [0xffffff, 0xe8e8f0, 0xf4f0ff];
burst(T.swarm, [0, 0.3, MZ - 0.5], 160, { speed: 6, up: 2, life: 1.4, size: 0.18, g: 5, cols: [0x14141c, 0x2a2a38, 0xffffff], seed: 1, spread: 3, tspan: 1.2 });
burst(T.impact, [0, 0.3, TZ], 280, { speed: 12, up: 5, life: 1.8, size: 0.4, g: 11, cols: DUST, seed: 2, spread: 4 });
burst(T.impact, [0, 2.4, TZ], 200, { speed: 9, up: 4, life: 1.5, size: 0.22, g: 4, cols: WHITE, seed: 3, spread: 2, glowing: true });
burst(T.push, [0, 0.2, TZ], 80, { speed: 6, up: 3, life: 1.2, size: 0.3, g: 9, cols: DUST, seed: 4, spread: 3 });
burst(T.throw, [0, 3.2, TZ], 120, { speed: 8, up: 3, life: 1.2, size: 0.3, g: 6, cols: DUST, seed: 5, spread: 3 });
burst(T.crash, [19, 3, 1.5], 380, { speed: 16, up: 6, life: 2.4, size: 0.8, g: 9, cols: [0x16243e, 0x9ad0ff, 0xffe2a8, 0x3a3e4c, 0x6a6a78, 0xf0b6c0], seed: 6, dir: [-1, 0.25, 0], spread: 2.4 });
burst(T.crash, [19, 1, 1.5], 160, { speed: 7, up: 3, life: 2.0, size: 0.5, g: 8, cols: DUST, seed: 7, spread: 6 });

// ---------- 状態 ----------
let flashW = 0, invert = 0, shakeAmp = 0, caBoost = 0, bd = null; const SPEED = [[T.impact, 0.3], [T.throw, 0.3], [T.crash, 0.25]];
const elPos = t => { // 満象の位置と姿勢(落下→受け止められる→押される→投げられる→落ちる)
  const e = { x: 0, y: 40, z: TZ, rx: 0, ry: 0, rz: 0, vis: t >= T.drop - 0.2 };
  if (t < T.impact) { const k = clamp((t - T.drop) / (T.impact - T.drop)); e.y = 2.8 + (40 - 2.8) * (1 - k * k); e.rz = 0.15 * (1 - k); }
  else if (t < T.push) { e.y = 2.8 - 0.12 * Math.sin((t - T.impact) * 9) * 0.5 - 0.25 * smooth(clamp((t - T.impact) / 0.3)) * (1 - smooth(clamp((t - T.impact - 0.8) / 0.6))) ; e.rz = 0.05 * Math.sin((t - T.impact) * 14); }
  else if (t < T.throw) { const k = smooth(clamp((t - T.push) / (T.throw - T.push))); e.y = 2.8 + 1.8 * k; e.rz = 0.5 * k; e.x = 0.6 * k; }
  else { const d = t - T.throw; const v = 19.5, g = 6; const tt = Math.min(d, 1.1); e.x = 0.6 + v * tt; e.z = TZ + 6.2 * tt; e.y = 4.6 + 2.2 * tt - g * tt * tt * 0.5; e.rz = 0.5 + 5.2 * tt; e.ry = 0.5 * tt; if (d >= 1.1) { const f = clamp((d - 1.1) / 0.9); e.x = 0.6 + v * 1.1 - 2.4 * f; e.z = TZ + 6.2 * 1.1; e.y = Math.max(0.0, 4.6 + 2.2 * 1.1 - g * 1.21 * 0.5 - 9 * f * f); e.rz = 5.2 * 1.1 + 0.5 + 0.6 * f; } }
  return e; };
function updateScene(t, tvid) {
  const ds = 0; const sky = WORLD.anim.skyS.material.uniforms; sky.t.value.set(0x02030c); sky.b.value.set(0x3a1f5a); scene.fog.color.set(0x1a1030); hemi.intensity = 0.95;
  WORLD.anim.blink.forEach(b => (b.m.visible = Math.sin(tvid * 3 + b.ph) > 0.2)); WORLD.anim.cut.forEach(c => { c.up.position.copy(c.base0); c.up.rotation.set(0, 0, 0); c.up.visible = true; c.edge.visible = false; });
  setPose(MG, evalActor(MK, t, 0)); const tp = evalActor(TK, t, 1.7); setPose(TJ, tp);
  // 満象
  const e = elPos(t); EL.visible = e.vis; EL.position.set(e.x, e.y, e.z); EL.rotation.set(e.rx, e.ry, e.rz); EL.userData.trunk.forEach((g, i) => { g.rotation.z = Math.sin(tvid * 3 + i * 0.7) * 0.18 - 0.1 * i * (t > T.impact ? 1 : 0.3); });
  shadowEl.visible = t >= T.shadow && t < T.throw + 0.3; if (shadowEl.visible) { const h = Math.max(0, elPos(Math.min(t, T.impact)).y); const k = clamp((t - T.shadow) / (T.impact - T.shadow)); shadowEl.position.set(0, 0.06, TZ); shadowEl.scale.set(0.3 + 3.0 * k, 0.3 + 3.0 * k, 1); shadowEl.material.opacity = 0.15 + 0.4 * k; if (t >= T.impact) { shadowEl.scale.set(3.4, 3.4, 1); shadowEl.material.opacity = 0.5; } }
  // 脱兎の群れ
  RB.forEach(r => { const g = r.g; const d = t - r.t0; if (d < 0 || t >= T.impact + 0.05) { g.visible = false; return; } g.visible = true; const dur = 1.5, k = clamp(d / dur);
    const sx = r.sx, sz = MZ - 0.9, tx = Math.cos(r.a) * r.r, tz = TZ + Math.sin(r.a) * r.r;
    if (k < 1) { const e2 = easeOut(k); g.position.set(sx + (tx - sx) * e2, Math.abs(Math.sin(d * 11 + r.i)) * 0.4 * (1 - e2 * 0.2), sz + (tz - sz) * e2); g.rotation.set(0, Math.atan2(tx - sx, tz - sz), 0); }
    else { const j = d - dur; const rise = clamp(j / 0.4); g.position.set(tx + Math.sin(tvid * 9 + r.i) * 0.05, r.y * smooth(rise) + Math.abs(Math.sin(tvid * 8 + r.i * 2)) * 0.12, tz); g.rotation.set(0.3 * Math.sin(tvid * 7 + r.i), Math.atan2(-tx, -(tz - TZ)) + r.i, 0); } });
  // 恵のウサギ印
  SIGN.visible = t >= T.sign + 0.05 && t < T.release + 0.15; if (SIGN.visible) { MG.root.updateMatrixWorld(true); const p = worldOf(MG.torso, [0, 0.7, 0.42]); SIGN.position.copy(p); SIGN.rotation.set(0, PI, 0); SIGN.scale.setScalar(1.2); }
  TJ.shadow.visible = tp.y > -0.3; MG.shadow.visible = true;
}

// ---------- エフェクト ----------
function updateFx(t, tvid, frame) {
  flashW = 0; invert = 0; shakeAmp = 0; caBoost = 0; fxLight.intensity = 0; gi = 0; si = 0; ri = 0;
  GLOWS.forEach(s => (s.visible = false)); SEGS.forEach(s => (s.visible = false)); RINGS.forEach(r => (r.visible = false)); crescent.visible = false;
  // 影から脱兎があふれる
  if (t >= T.release - 0.2 && t < T.swarm + 2.2) { const k = clamp((t - (T.release - 0.2)) / 0.6); ringFx(V3(0, 0.1, MZ - 0.6), 0.5 + 5 * k, 0x14101c, 0.8 * (1 - clamp((t - T.swarm - 1.2) / 1.0)), 'y'); ringFx(V3(0, 0.12, MZ - 0.6), 0.3 + 3 * k, 0x6a3aa0, 0.6 * (1 - clamp((t - T.swarm - 1.2) / 1.0)), 'y'); shakeAmp = Math.max(shakeAmp, 0.05); }
  if (t >= T.sign + 0.05 && t < T.release) { const p = SIGN.position; glow(p, 0.2 + 0.35 * ((t - T.sign) / 0.9), 0x7a4ad0, 0.45); for (let b = 0; b < 4; b++) bolt(p, p.clone().add(V3(rnd(frame + b) - .5, rnd(frame * 3 + b) - .5, rnd(frame * 5 + b) - .5).normalize().multiplyScalar(0.4)), { n: 3, jit: .1, w: 0.012, color: 0xa070ff, seed: frame * 3 + b }); }
  // 満象の接近: 風と影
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
}

// ---------- カメラ ----------
function shot(t, tvid) {
  bd = null; if (q.has('cam')) { const c = q.get('cam').split(',').map(Number); camera.position.set(c[0], c[1], c[2]); camera.up.set(0, 1, 0); camera.lookAt(c[3], c[4], c[5]); camera.fov = c[6] || 50; camera.updateProjectionMatrix(); return; }
  let p, l, fov = 40, roll = 0, sh = 0; const tz = TJ.root.position.z, mgp = MG.root.position; const e = elPos(t); const th = headOf(TJ), mh = headOf(MG);
  if (t < T.cuM) { p = V(kf(t, [[0, [-17, 15, 24]], [T.cuM, [-9.5, 3.0, 8.0]]], easeOut)); l = V(kf(t, [[0, [0, 1.5, 0]], [T.cuM, [0, 1.6, 2.2]]], easeOut)); fov = kf(t, [[0, 42], [T.cuM, 38]], easeOut); sh = 0.01; roll = kf(t, [[0, 0.08], [T.cuM, 0]], easeOut); }
  else if (t < T.cuT) { p = V3(0.55, mh.y + 0.0, mgp.z - 1.5); l = mh.clone().add(V3(0, -0.02, 0)); fov = 22; sh = 0.004; }
  else if (t < T.sign) { p = V3(-0.5, th.y - 0.05, tz + 1.9); l = th.clone(); fov = 22; sh = 0.004; roll = 0.03; }
  else if (t < T.release) { const k = (t - T.sign) / 0.9; p = V3(0.9 - 0.2 * k, mh.y - 0.45, mgp.z - 1.4 + 0.2 * k); l = V3(0, mh.y - 0.4, mgp.z - 0.3); fov = 26; sh = 0.006; }
  else if (t < 5.8) { p = V3(0.5, 0.55, mgp.z + 3.4); l = V3(0, 0.7, tz); fov = 50; sh = 0.03; roll = 0.04; }
  else if (t < T.hidden) { p = V3(-9.5, 1.6, 2.0); l = V3(0, 1.0, -1.0); fov = 44; sh = 0.03; }
  else if (t < T.look) { p = V3(2.6, 1.5, tz + 3.3); l = V3(0, 1.3, tz); fov = 40; sh = 0.03; roll = -0.04; }
  else if (t < T.shadow + 0.5) { p = V3(-0.5, mh.y, mgp.z - 1.3); l = mh.clone().add(V3(0, 0.0, 0.1)); fov = 20; sh = 0.004; }
  else if (t < T.impact - 0.15) { p = V3(3.6, 0.5, tz + 1.6); l = V3(0, Math.max(3.5, e.y), tz); fov = 62; sh = 0.03; roll = kf(t, [[T.shadow + 0.5, 0.1], [T.impact, -0.05]], smooth); }
  else if (t < 10.3) { p = V3(-10.5, 2.6, tz + 0.4); l = V3(0, 2.4, tz); fov = 38; sh = 0.03; roll = 0.03; }
  else if (t < 10.95) { p = V3(0.3, th.y + 0.15, tz + 1.9); l = th.clone(); fov = 22; sh = 0.012; }
  else if (t < T.push + 0.2) { p = V3(1.7, 2.7, tz + 1.9); l = V3(0, 2.7, tz); fov = 30; sh = 0.04; roll = 0.06; }
  else if (t < T.throw + 0.2) { p = V3(-9.5, 2.8, tz + 0.3); l = V3(0, 3.0, tz); fov = 44; sh = 0.03; roll = -0.04; }
  else if (t < T.crash - 0.2) { p = V3(e.x - 10, Math.max(2.2, e.y + 0.4), e.z - 6.5); l = V3(e.x + 1.5, e.y, e.z); fov = 50; sh = 0.05; roll = 0.06; }
  else if (t < T.dust) { p = V3(7, 3.0, -3.0); l = V3(19, 3, 1.5); fov = 46; sh = 0.04; roll = -0.05; }
  else if (t < T.wide) { p = V3(1.7, th.y - 0.2, tz + 2.4); l = V3(0, th.y - 0.35, tz); fov = 32; sh = 0.008; }
  else { p = V3(-0.5, mh.y, mgp.z - 1.3); l = mh.clone(); fov = 20; sh = 0.004; }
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
