// 死滅回遊の解説(マイクラ風・縦1080x1920)。効果音は自作、ナレーション+字幕つき。
import * as THREE from 'three';
import { EffectComposer } from 'three/addons/postprocessing/EffectComposer.js';
import { RenderPass } from 'three/addons/postprocessing/RenderPass.js';
import { UnrealBloomPass } from 'three/addons/postprocessing/UnrealBloomPass.js';
import { ShaderPass } from 'three/addons/postprocessing/ShaderPass.js';
import { OutputPass } from 'three/addons/postprocessing/OutputPass.js';
import { T, LS, LE, LINES, tau, VID_DUR, END } from './timeline.js';
import { human, outline, R, mott, grad, solid, at } from './models.js';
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

// ---------- 舞台 ----------
const WORLD = buildWorld(scene); const ENV = WORLD.env; ENV.S.g.visible = true;
const sunL = new THREE.DirectionalLight(0x9ab0ff, 0.8); sunL.position.set(-12, 40, 20); scene.add(sunL); scene.remove(moonL);
const camL = new THREE.PointLight(0xfff0e0, 1.6, 9, 1.6); camera.add(camL);
const PX_ = 0.06;
// ---------- 人 ----------
const SKIN = ['#f0c8a8', '#e8bc98', '#f4d4b8', '#d8a888'];
function person(o) {
  const sk = o.skin ?? SKIN[0], hair = o.hair ?? '#2a1c14', shirt = o.shirt ?? '#c04a4a', pants = o.pants ?? '#2a3a5a', shirt2 = o.shirt2 ?? shirt;
  const c = human({ legH: 12, bodyH: 12, legW: 4, legD: 4, bodyW: 8, bodyD: 4, armW: 4, armH: 12, headS: 8,
    head(f, x, W, H) { grad(x, W, H, sk, sk); if (f === 'top' || f === 'back') R(x, hair, 0, 0, W, H); else if (f === 'left' || f === 'right') { R(x, hair, 0, 0, W, 12); R(x, hair, 0, 0, 8, 22); }
      else { R(x, hair, 0, 0, W, 9); const fr = [11, 9, 12, 8, 10, 12, 9, 11]; for (let i = 0; i < 8; i++) R(x, hair, i * 4, 0, 4, fr[i]); R(x, hair, 0, 0, 3, 18); R(x, hair, W - 3, 0, 3, 18);
        for (const ex of [7, 19]) { R(x, '#ffffff', ex, 17, 6, 4); R(x, o.eye ?? '#2a1a14', ex + 2, 17, 3, 4); R(x, '#101010', ex + 3, 18, 1, 2); } R(x, '#7a4030', 13, 27, 6, 1); R(x, '#d8a888', 15, 21, 2, 3); if (o.stitch) { for (let i = 0; i < 9; i++) { R(x, '#3a1818', 3 + i * 3, 11, 2, 1); } R(x, '#3a1818', 3, 10, 26, 1); } } },
    body(f, x, W, H) { grad(x, W, H, shirt, shirt2); if (f === 'front') { R(x, o.collar ?? shirt2, 12, 0, 8, 4); if (o.button) for (let k = 0; k < 4; k++) R(x, '#d8b848', 15, 10 + k * 9, 2, 2); if (o.stripe) R(x, o.stripe, 13, 0, 6, H); if (o.vest) { R(x, o.vest, 0, 0, 7, H); R(x, o.vest, W - 7, 0, 7, H); } } },
    arm(f, x, W, H) { grad(x, W, H, shirt, shirt2); R(x, sk, 0, 40, W, 8); if (o.vest) R(x, o.vest, 0, 0, W, 6); },
    leg(f, x, W, H) { grad(x, W, H, pants, pants); R(x, '#1a1a22', 0, 42, W, 6); } });
  const g = c.g; g.scale.setScalar(PX_); scene.add(g); if (o.bun) { const b = solid(4, 4, 4, 0x1a1210); at(b, 0, 9.5, -4); c.neck.add(b); const tail = solid(2, 8, 2, 0x1a1210, { top: true }); at(tail, 0, 7.5, -4.5); c.neck.add(tail); } if (o.pack) { const pk = solid(7, 8, 3, 0xd88a28); at(pk, 0, 6, -3.6); c.torso.add(pk); }
  if (o.robe) { const rb = solid(9, 20, 5, 0x2a2038, { emissive: 0x0e0a16 }); at(rb, 0, -2, 0); c.torso.add(rb); const st = solid(2.4, 20.2, 5.2, 0xe8e0c8, { emissive: 0x302c20 }); at(st, 0, -2, 0); c.torso.add(st); [-1, 1].forEach(s => { const sl = solid(4.4, 13, 4.6, 0x2a2038, { emissive: 0x0e0a16 }); at(sl, s * 6.2, 12.5, 0); c.torso.add(sl); }); }
  const sh = new THREE.Mesh(new THREE.CircleGeometry(0.5, 16), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0.4, depthWrite: false })); sh.rotation.x = -PI / 2; sh.position.y = 0.03; scene.add(sh);
  const badge = new THREE.Group(); { const rg = new THREE.Mesh(new THREE.TorusGeometry(0.34, 0.035, 6, 28), bas(0x40ff90)); rg.rotation.x = PI / 2; badge.add(rg); const dm = new THREE.Mesh(new THREE.OctahedronGeometry(0.12), bas(0x40ff90)); dm.position.y = 0.0; badge.add(dm); } badge.visible = false; scene.add(badge);
  return { c, g, sh, badge, o };
}
const CIV = [{ shirt: '#d84a4a', shirt2: '#b83a3a', pants: '#2a3a5a', hair: '#2a1c14' }, { shirt: '#4a8ad8', shirt2: '#3a6ab8', pants: '#3a3a44', hair: '#5a3a1c', skin: SKIN[1] }, { shirt: '#e8c040', shirt2: '#c8a030', pants: '#4a3a2a', hair: '#1a1a1a', skin: SKIN[2] }, { shirt: '#58b878', shirt2: '#489860', pants: '#2a2a3a', hair: '#7a4a24' }, { shirt: '#c868b8', shirt2: '#a84898', pants: '#3a3a5a', hair: '#201018', skin: SKIN[3] }, { shirt: '#e88a38', shirt2: '#c86a28', pants: '#2a3048', hair: '#101010' }, { shirt: '#8a8ad8', shirt2: '#6a6ab8', pants: '#3a4a3a', hair: '#3a2a20' }, { shirt: '#f0f0f0', shirt2: '#d0d0d8', pants: '#5a4a3a', hair: '#2a2420', skin: SKIN[1] }];
const SOR = [{ shirt: '#1a2040', shirt2: '#141a34', pants: '#141a34', hair: '#14141c', button: true, collar: '#10142a' }, { shirt: '#1a2040', shirt2: '#141a34', pants: '#141a34', hair: '#5a3a28', button: true, collar: '#10142a', skin: SKIN[2] }, { shirt: '#1a2040', shirt2: '#141a34', pants: '#141a34', hair: '#2a1c14', button: true, collar: '#10142a', skin: SKIN[1] }];
const PCIV = CIV.map(person), PSOR = SOR.map(person); const RESC = person({ shirt: '#e8782a', shirt2: '#c85a1a', pants: '#2a3048', hair: '#2a1c14', vest: '#e8e040', pack: true }); const KEN = person({ shirt: '#e8e0c8', shirt2: '#d8d0b8', pants: '#2a2038', hair: '#1a1210', stitch: true, bun: true, robe: true, eye: '#3a2a50' });
const ALLP = [...PCIV, ...PSOR, RESC, KEN];
function setP(P, s) { const c = P.c; const g = P.g; g.visible = s.vis !== false; P.sh.visible = g.visible && (s.y ?? 0) < 0.4 && !s.fall; if (!g.visible) { P.badge.visible = false; return; }
  g.position.set(s.x ?? 0, s.y ?? 0, s.z ?? 0); g.rotation.set(0, s.yaw ?? 0, 0); if (s.fall) { g.rotation.x = -PI / 2 * clamp(s.fall); g.position.y += 0.16 * clamp(s.fall); g.position.z -= 0.0; }
  c.hips.rotation.set(0, 0, s.roll ?? 0); c.torso.rotation.set(s.lean ?? 0, s.twist ?? 0, 0); c.neck.rotation.set(s.headP ?? 0, s.headY ?? 0, 0); c.hips.position.y = 12;
  c.arms[0].rotation.set(-(s.Rf ?? 0.05), 0, (s.Rab ?? 0.1)); c.arms[1].rotation.set(-(s.Lf ?? 0.05), 0, -(s.Lab ?? 0.1)); c.legs[0].rotation.x = -(s.lr ?? 0); c.legs[1].rotation.x = -(s.ll ?? 0);
  P.sh.position.set(g.position.x, 0.03, g.position.z); P.sh.scale.setScalar(s.sh ?? 1); P.badge.visible = !!s.badge; if (s.badge) { P.badge.position.set(g.position.x, g.position.y + 2.35 + 0.08 * Math.sin(tvidNow * 4), g.position.z); P.badge.children[0].material.color.set(s.badge); P.badge.children[1].material.color.set(s.badge); P.badge.rotation.y = tvidNow * 2; } }
const walkS = (t, sp = 6) => { const a = Math.sin(t * sp); return { lr: 0.6 * a, ll: -0.6 * a, Rf: -0.5 * a, Lf: 0.5 * a }; };
let tvidNow = 0;
// ---------- 結界(ドーム) ----------
function makeDome() { const m = new THREE.Mesh(new THREE.SphereGeometry(1, 48, 32, 0, PI * 2, 0, PI / 2), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, side: THREE.DoubleSide, uniforms: { a: { value: 1 }, time: { value: 0 }, col: { value: new THREE.Color(0x3a60ff) } },
  vertexShader: 'varying vec3 vN; varying vec3 vP; void main(){ vN=normalize(normalMatrix*normal); vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
  fragmentShader: 'uniform float a,time; uniform vec3 col; varying vec3 vN; varying vec3 vP; void main(){ float f=pow(1.0-abs(vN.z),2.0); float g=0.5+0.5*sin(vP.y*30.0-time*3.0)*sin(atan(vP.x,vP.z)*10.0+time); vec3 c=mix(vec3(0.01,0.02,0.08),col,f*0.9+g*0.08); gl_FragColor=vec4(c,a*(0.32+0.62*f));}' })); m.visible = false; scene.add(m); return m; }
const DOMES = Array.from({ length: 12 }, makeDome);
const domeRing = new THREE.Mesh(new THREE.TorusGeometry(1, 0.012, 6, 64), bas(0x7aa0ff)); domeRing.rotation.x = PI / 2; domeRing.visible = false; scene.add(domeRing);
function setDome(d, x, z, r, a = 1, col = null, t = 0) { d.visible = r > 0.02 && a > 0.01; d.position.set(x, 0, z); d.scale.set(r, r * 0.9, r); d.material.uniforms.a.value = a; d.material.uniforms.time.value = t; if (col !== null) d.material.uniforms.col.value.set(col); }
// ---------- 日本地図(ボクセル) ----------
const JP = { honshu: [[130.9, 33.9], [132.5, 34.3], [133.8, 34.4], [135.2, 34.7], [135.8, 33.5], [137.0, 34.6], [138.6, 34.6], [139.8, 35.0], [140.9, 35.7], [140.6, 36.9], [141.0, 38.3], [141.9, 39.6], [142.1, 40.6], [141.2, 41.4], [140.4, 41.2], [139.9, 40.2], [139.9, 39.0], [138.9, 37.9], [137.3, 37.1], [136.8, 36.7], [136.0, 35.7], [134.5, 35.6], [132.7, 35.5], [131.0, 34.4]], hokkaido: [[139.9, 42.9], [140.3, 43.3], [141.7, 45.4], [142.9, 44.6], [145.3, 43.4], [145.6, 43.3], [144.3, 42.9], [143.3, 42.0], [141.9, 42.6], [141.0, 42.3], [140.4, 41.9]], kyushu: [[129.7, 33.0], [130.4, 33.9], [131.0, 33.9], [131.9, 33.2], [131.6, 31.5], [130.7, 31.0], [130.2, 31.3], [129.9, 32.5]], shikoku: [[132.4, 33.5], [133.6, 34.3], [134.7, 34.2], [134.4, 33.5], [133.0, 32.8]] };
const inPoly = (x, y, P) => { let c = false; for (let i = 0, j = P.length - 1; i < P.length; j = i++) { const [xi, yi] = P[i], [xj, yj] = P[j]; if ((yi > y) !== (yj > y) && x < (xj - xi) * (y - yi) / (yj - yi) + xi) c = !c; } return c; };
const LON0 = 129.5, LAT0 = 30.8, CELL = 0.22, SCALEM = 1.15; const jpCells = []; for (let la = LAT0; la < 45.8; la += CELL) for (let lo = LON0; lo < 146; lo += CELL) { if (Object.values(JP).some(P => inPoly(lo, la, P))) jpCells.push([lo, la]); }
const toXZ = (lo, la) => V3((lo - 138) * SCALEM * 0.82, 0, -(la - 38.2) * SCALEM * 1.0 * 1.0);
const MAP = new THREE.Group(); scene.add(MAP); MAP.visible = false;
{ const im = new THREE.InstancedMesh(BOX, new THREE.MeshLambertMaterial({ color: 0xffffff }), jpCells.length); const m4 = new THREE.Matrix4(); jpCells.forEach(([lo, la], i) => { const p = toXZ(lo, la); const hgt = 0.18 + 0.1 * rnd(i * 3.1); m4.compose(V3(p.x, hgt / 2, p.z), new THREE.Quaternion(), V3(CELL * SCALEM * 0.82 * 1.0, hgt, CELL * SCALEM * 1.0)); im.setMatrixAt(i, m4); const c = new THREE.Color().setHSL(0.6 + (la - 30) / 120, 0.5, 0.26 + 0.06 * rnd(i)); im.setColorAt(i, c); }); MAP.add(im);
  const base = new THREE.Mesh(BOX, new THREE.MeshLambertMaterial({ color: 0x0a0e24 })); base.scale.set(26, 0.2, 24); base.position.set(0, -0.2, 0); MAP.add(base); for (let i = -6; i <= 6; i++) { const l1 = new THREE.Mesh(BOX, bas(0x1a2a6a)); l1.scale.set(26, 0.02, 0.04); l1.position.set(0, -0.08, i * 2); MAP.add(l1); const l2 = new THREE.Mesh(BOX, bas(0x1a2a6a)); l2.scale.set(0.04, 0.02, 24); l2.position.set(i * 2.1, -0.08, 0); MAP.add(l2); } }
const COL = [[141.3, 43.1], [140.9, 38.3], [139.0, 37.9], [139.7, 35.7], [136.9, 35.2], [135.8, 35.0], [135.5, 34.7], [132.5, 34.4], [130.4, 33.6], [130.7, 31.6]].map(([lo, la]) => toXZ(lo, la));
// 1000人の目覚め(光の柱)
const NPIL = 1000; const pil = new THREE.InstancedMesh(BOX, new THREE.MeshBasicMaterial({ color: 0xffffff, toneMapped: false }), NPIL); pil.frustumCulled = false; MAP.add(pil); const PILP = []; for (let i = 0; i < NPIL; i++) { const c = jpCells[Math.floor(rnd(i * 7.1) * jpCells.length)]; const p = toXZ(c[0] + (rnd(i * 2.3) - .5) * CELL, c[1] + (rnd(i * 5.9) - .5) * CELL); PILP.push({ p, t0: rnd(i * 9.7) * 2.6, h: 0.6 + rnd(i * 3.3) * 1.6, col: new THREE.Color().setHSL(0.55 + rnd(i) * 0.2, 0.9, 0.62) }); }
const m4p = new THREE.Matrix4(); const qI = new THREE.Quaternion();
// ---------- 家 ----------
const HOUSE = new THREE.Group(); { const wl = new THREE.Mesh(BOX, new THREE.MeshLambertMaterial({ color: 0xd8c8a8 })); wl.scale.set(5, 3.4, 4); wl.position.y = 1.7; HOUSE.add(wl); const rf = new THREE.Mesh(BOX, new THREE.MeshLambertMaterial({ color: 0x3a2a30 })); rf.scale.set(5.8, 0.8, 4.8); rf.position.y = 3.8; HOUSE.add(rf); const rf2 = new THREE.Mesh(BOX, new THREE.MeshLambertMaterial({ color: 0x3a2a30 })); rf2.scale.set(4.2, 0.8, 3.6); rf2.position.y = 4.5; HOUSE.add(rf2);
  const win = new THREE.Mesh(BOX, bas(0xffd890)); win.scale.set(1.4, 1.2, 0.1); win.position.set(1.2, 1.9, 2.02); HOUSE.add(win); const dr = new THREE.Mesh(BOX, new THREE.MeshLambertMaterial({ color: 0x5a3a24 })); dr.scale.set(1.0, 2.0, 0.1); dr.position.set(-1.2, 1.0, 2.02); HOUSE.add(dr); [-1, 1].forEach(s => { const fr = new THREE.Mesh(BOX, new THREE.MeshLambertMaterial({ color: 0x4a3a28 })); fr.scale.set(0.12, 1.4, 0.14); fr.position.set(1.2 + s * 0.74, 1.9, 2.04); HOUSE.add(fr); }); const fr2 = new THREE.Mesh(BOX, new THREE.MeshLambertMaterial({ color: 0x4a3a28 })); fr2.scale.set(1.6, 0.12, 0.14); fr2.position.set(1.2, 1.3, 2.04); HOUSE.add(fr2); const cur = new THREE.Mesh(BOX, new THREE.MeshLambertMaterial({ color: 0xc83a3a })); cur.scale.set(0.5, 1.2, 0.08); cur.position.set(0.7, 1.9, 2.08); HOUSE.add(cur); }
HOUSE.visible = false; scene.add(HOUSE);
// ---------- 小金(窓口) ----------
const KOG = new THREE.Group(); { const gd = new THREE.MeshLambertMaterial({ color: 0xf0c848, emissive: 0x6a5010 }), gd2 = new THREE.MeshLambertMaterial({ color: 0xd8a830, emissive: 0x4a3808 }), bk = new THREE.MeshBasicMaterial({ color: 0x14101a }), wh = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const b = (w, h, d, m, x, y, z, par = KOG) => { const me = new THREE.Mesh(BOX, m); me.scale.set(w, h, d); me.position.set(x, y, z); par.add(me); return me; }; b(0.5, 0.46, 0.4, gd, 0, 0.26, 0); b(0.6, 0.5, 0.46, gd, 0, 0.7, 0.02); [-1, 1].forEach(s => { b(0.14, 0.24, 0.1, gd2, s * 0.24, 1.04, 0); b(0.17, 0.17, 0.05, wh, s * 0.14, 0.76, 0.26); b(0.09, 0.1, 0.04, bk, s * 0.14, 0.76, 0.29); b(0.12, 0.2, 0.12, gd2, s * 0.32, 0.36, 0.08); b(0.14, 0.12, 0.2, gd2, s * 0.14, 0.06, 0.06); }); b(0.1, 0.06, 0.04, bk, 0, 0.62, 0.26); b(0.14, 0.26, 0.12, gd2, 0, 0.18, -0.3); }
KOG.visible = false; scene.add(KOG);
const DESK = new THREE.Group(); { const dk = new THREE.Mesh(BOX, new THREE.MeshLambertMaterial({ color: 0x3a2a4a, emissive: 0x120a1a })); dk.scale.set(3.4, 1.0, 1.2); dk.position.y = 0.5; DESK.add(dk); const tp = new THREE.Mesh(BOX, new THREE.MeshLambertMaterial({ color: 0xe8e0c8, emissive: 0x302c20 })); tp.scale.set(3.6, 0.1, 1.4); tp.position.y = 1.05; DESK.add(tp); }
DESK.visible = false; scene.add(DESK);
// プログラム(運営): 光る立方体と回る輪
const CORE = new THREE.Group(); { const cb = new THREE.Mesh(BOX, bas(0x40ffb0)); cb.scale.set(1.2, 1.2, 1.2); CORE.add(cb); const c2 = new THREE.Mesh(BOX, new THREE.MeshBasicMaterial({ color: 0x0a2a20 })); c2.scale.set(1.0, 1.0, 1.0); CORE.add(c2); for (let k = 0; k < 3; k++) { const rg = new THREE.Mesh(new THREE.TorusGeometry(1.1 + k * 0.3, 0.04, 6, 40), bas([0x40ffb0, 0x40d0ff, 0xa080ff][k])); rg.rotation.set(k * 1.0, k * 0.6, 0); rg.userData.k = k; CORE.add(rg); } for (let k = 0; k < 8; k++) { const sq = new THREE.Mesh(BOX, bas(0x40ffb0)); sq.scale.set(0.14, 0.14, 0.14); sq.userData.k = k; CORE.add(sq); } }
CORE.visible = false; scene.add(CORE);
// コイン・ビックリマーク・星
const COINS = Array.from({ length: 60 }, (_, i) => { const m = new THREE.Mesh(new THREE.CylinderGeometry(0.22, 0.22, 0.05, 14), new THREE.MeshBasicMaterial({ color: 0xffd040, toneMapped: false })); m.rotation.x = PI / 2; m.visible = false; scene.add(m); return m; });
const EXC = Array.from({ length: 6 }, () => { const g = new THREE.Group(); const a = new THREE.Mesh(BOX, bas(0xff4040)); a.scale.set(0.12, 0.4, 0.1); a.position.y = 0.2; g.add(a); const b = new THREE.Mesh(BOX, bas(0xff4040)); b.scale.set(0.12, 0.12, 0.1); b.position.y = -0.1; g.add(b); g.visible = false; scene.add(g); return g; });
const CRATE = new THREE.Mesh(BOX, new THREE.MeshLambertMaterial({ color: 0x7a5a38 })); CRATE.scale.set(1.8, 1.4, 1.6); CRATE.visible = false; scene.add(CRATE);
const PILLAR = new THREE.Mesh(BOX, new THREE.MeshLambertMaterial({ color: 0x4a4a58 })); PILLAR.scale.set(1.4, 5, 1.4); PILLAR.visible = false; scene.add(PILLAR);
// 暗い舞台(カード用)
const VOID = new THREE.Mesh(new THREE.PlaneGeometry(60, 60), new THREE.MeshBasicMaterial({ color: 0x080a1c })); VOID.rotation.x = -PI / 2; VOID.position.y = -0.3; VOID.visible = false; scene.add(VOID);
// ---------- 場面の状態 ----------
let flashW = 0, invert = 0, shakeAmp = 0, caBoost = 0, bd = null; const SPEED = [];
const NL = LS.length; const DUR = i => (i + 1 < NL ? LS[i + 1] : END) - LS[i]; const UU = (i, t) => clamp((t - LS[i]) / DUR(i));
const sceneAt = t => { let k = -1; for (let i = 0; i < NL; i++) if (t >= LS[i] - 0.05) k = i; return k; };
const CITY_SC = new Set([-1, 0, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13]);
const CIRC = (n, i, r, ph = 0) => { const a = (i / n) * PI * 2 + ph; return [Math.cos(a) * r, Math.sin(a) * r]; };
const POWER = 0x5a50ff;
// 静的な粒子(場面ごとの見せ場)
const fallT3 = LS[3] + 0.72 * DUR(3), fallT5 = LS[5] + 0.86 * DUR(5), hitT7a = LS[7] + 0.22 * DUR(7), hitT7b = LS[7] + 0.62 * DUR(7), hitT11 = LS[11] + 0.38 * DUR(11), vanT12 = LS[12] + 0.34 * DUR(12), finT = LS[14] + 0.8 * DUR(14);
const PUF = [0x8a8678, 0x6a665a, 0xc8c4b8], VIO = [0x8a4aff, 0xb080ff, 0xffffff, 0x2a1a5a], GLD = [0xffd040, 0xfff0a0, 0xffa010];
burst(LS[0] + 1.8, [0, 0.4, 0], 260, { speed: 10, up: 4, life: 1.6, size: 0.3, g: 6, cols: [0x5a50ff, 0xffffff, 0x2a2080], seed: 1, spread: 8, glowing: true });
burst(fallT3, [1.4, 0.3, 3], 120, { speed: 5, up: 4, life: 1.6, size: 0.2, g: 6, cols: VIO, seed: 2, spread: 2, glowing: true });
burst(fallT5, [0, 0.3, 0.2], 120, { speed: 5, up: 4, life: 1.6, size: 0.2, g: 6, cols: VIO, seed: 3, spread: 2, glowing: true });
burst(hitT7a, [0.3, 1.3, 0.4], 90, { speed: 8, up: 3, life: 1.2, size: 0.22, g: 7, cols: [0xffffff, 0xffd040, 0xff6050], seed: 4, spread: 2 });
burst(hitT7b, [0.3, 1.3, 0.4], 70, { speed: 7, up: 3, life: 1.2, size: 0.2, g: 7, cols: [0xffffff, 0xffd040, 0xff6050], seed: 5, spread: 2 });
burst(hitT11, [0, 1.3, 0], 220, { speed: 12, up: 4, life: 1.8, size: 0.3, g: 8, cols: [0xffffff, 0xffd040, 0x9ad0ff], seed: 6, spread: 2.4, glowing: true });
burst(vanT12, [0.9, 1.4, -1.5], 260, { speed: 6, up: 5, life: 2.0, size: 0.18, g: -0.6, cols: [0x40ffb0, 0x40d0ff, 0xffffff], seed: 7, spread: 4, glowing: true });
burst(finT, [0, 3, 0], 500, { speed: 16, up: 8, life: 2.8, size: 0.3, g: 3, cols: [0x5a50ff, 0xffd040, 0xffffff, 0xff7ab0], seed: 8, spread: 6, glowing: true });
burst(LS[10] + 0.3, [0, 9, 0], 120, { speed: 4, up: 0, life: 3.0, size: 0.18, g: 2, cols: GLD, seed: 9, spread: 14, glowing: true });
function envShow(city, map, vd) { ENV.S.g.visible = city; MAP.visible = map; VOID.visible = vd; }
function updateScene(t, tvid) {
  tvidNow = tvid; const sc = sceneAt(t); const u = sc >= 0 ? UU(sc, t) : 0; const lt = sc >= 0 ? t - LS[sc] : t; const night = !(sc === 1 || sc === 14 || sc === 10);
  envShow(CITY_SC.has(sc), sc === 1 || sc === 14, sc === 10);
  const sky = WORLD.anim.skyS.material.uniforms; sky.t.value.set(0x03061e); sky.b.value.set(0x2a2078); scene.fog.color.set(0x14123c); hemi.intensity = 1.0;
  if (!CITY_SC.has(sc)) { scene.background.set(0x040618); scene.fog.color.set(0x040618); scene.fog.near = 60; scene.fog.far = 200; hemi.intensity = 1.25; } else { scene.fog.near = 60; scene.fog.far = 330; }
  WORLD.anim.blink.forEach(b => (b.m.visible = Math.sin(tvid * 3 + b.ph) > 0.2)); WORLD.anim.cut.forEach(c => { c.up.position.copy(c.base0); c.up.rotation.set(0, 0, 0); c.up.visible = true; c.edge.visible = false; });
  ALLP.forEach(P => setP(P, { vis: false })); DOMES.forEach(d => (d.visible = false)); HOUSE.visible = KOG.visible = DESK.visible = CORE.visible = CRATE.visible = PILLAR.visible = false; COINS.forEach(c => (c.visible = false)); EXC.forEach(e => (e.visible = false)); domeRing.visible = false;
  const dm = DOMES;
  if (sc <= 0) { // 結界が降りる渋谷
    const grow = clamp((t - (LS[0] + 1.6)) / 1.2); const r = 19 * easeOut(grow);
    for (let i = 0; i < 8; i++) { const [cx, cz] = CIRC(8, i, 5 + (i % 3) * 3.2, tvid * 0.1 * (i % 2 ? 1 : -1)); const wk = walkS(tvid + i, 7); const scared = clamp((t - (LS[0] + 2.8)) / 0.4); const run = t > LS[0] + 3.0; const pp = { x: cx, z: cz, yaw: Math.atan2(-cx, -cz) + (i % 2 ? 0.8 : -0.8), ...(scared < 0.5 ? wk : { Rf: 2.8 * scared, Lf: 2.8 * scared, lr: 0, ll: 0 }) }; if (run) { pp.x = cx + Math.sin(tvid * 3 + i) * 0.5; pp.z = cz + Math.cos(tvid * 3 + i) * 0.5; pp.lr = 0.7 * Math.sin(tvid * 12 + i); pp.ll = -pp.lr; pp.Rf = 2.6; pp.Lf = 2.6; pp.lean = -0.2; } setP(PCIV[i], pp); }
    setDome(dm[0], 0, 0, r, 0.9, POWER, tvid); if (grow > 0 && grow < 1) { domeRing.visible = true; domeRing.position.set(0, 0.1, 0); domeRing.scale.setScalar(r + 0.01); }
  } else if (sc === 1) {
    const lt1 = t - LS[1]; PILP.forEach((p, i) => { const k = clamp((lt1 - 0.2 - p.t0) / 0.5); const hh = p.h * easeOut(k) * (k > 0 ? 1 : 0); m4p.compose(V3(p.p.x, hh / 2 + 0.05, p.p.z), qI, V3(0.05, Math.max(0.0001, hh), 0.05)); pil.setMatrixAt(i, m4p); pil.setColorAt(i, p.col); }); pil.instanceMatrix.needsUpdate = true; if (pil.instanceColor) pil.instanceColor.needsUpdate = true; pil.visible = true;
    COL.forEach((p, i) => { const k = clamp((lt1 - (3.2 + i * 0.17)) / 0.4); setDome(dm[i], p.x, p.z, 0.95 * easeOut(k), 0.85, [0x5a50ff, 0xff4a8a, 0x40d0ff, 0xffd040][i % 4], tvid); if (k > 0 && k < 1) { domeRing.visible = true; domeRing.position.set(p.x, 0.15, p.z); domeRing.scale.setScalar(1.8 * k + 0.2); } });
  } else if (sc === 2) {
    HOUSE.visible = true; HOUSE.position.set(0, 0, 2); setDome(dm[0], 0, -30, 18, 0.9, POWER, tvid);
    const sh = 0.03 * Math.sin(tvid * 38); setP(PCIV[0], { x: -1.2, z: 3.6, yaw: 0.0, roll: sh, lean: -0.1 + 0.02 * Math.sin(tvid * 40), headP: -0.3 * Math.sin(u * 4) * 0.3, Rf: 1.3, Lf: 1.3, Rab: -0.4, Lab: -0.4, headY: u < 0.5 ? 0.5 : 0 }); setP(PCIV[3], { x: 3.4, z: 1.6 + 0.0, yaw: -0.4, Rf: 0.4 + 2 * clamp(u * 3), Lf: 0.4 + 2 * clamp(u * 3), lean: -0.1, headY: -0.6, roll: 0.02 * Math.sin(tvid * 35) });
  } else if (sc === 3) {
    setDome(dm[0], 0, -9, 10, 0.9, POWER, tvid); const touch = smooth(clamp((u - 0.22) / 0.14)); const walkA = smooth(clamp((u - 0.1) / 0.14));
    setP(PCIV[1], { x: -1.5, z: 3.4 - 2.7 * walkA, yaw: 0, ...(walkA > 0 && walkA < 1 ? walkS(tvid, 6) : {}), Rf: touch ? 1.55 : 0.05, Rab: 0, lean: 0.05 * touch, badge: u > 0.36 ? 0x40ff90 : 0 });
    const fall = clamp((u - 0.72) / 0.08); const trem = u < 0.72 ? 0.035 * Math.sin(tvid * 42) * (0.4 + u) : 0; setP(PCIV[2], { x: 1.5, z: 3.4, yaw: 0, roll: trem, lean: -0.1 + 0.15 * Math.sin(tvid * 6) * 0.1, Rf: 0.9, Lf: 0.9, Rab: -0.3, Lab: -0.3, fall, headP: -0.2 });
  } else if (sc === 4) {
    CRATE.visible = true; CRATE.position.set(-0.5, 0.7, 0.0); PILLAR.visible = true; PILLAR.position.set(-3.2, 2.5, -2.4); setDome(dm[0], 0, -26, 18, 0.9, POWER, tvid); const pk = smooth(clamp(u * 2.0)); const peek = 0.5 + 0.5 * Math.sin(u * 9);
    setP(PCIV[4], { x: -1.55, z: -1.2, y: 0, yaw: 0, lean: 0.3, lr: 0.9, ll: 0.9, Rf: 0.8, Lf: 0.8, headP: -0.2 + 0.2 * peek, badge: 0x40ff90 });
  } else if (sc === 5) {
    CRATE.visible = true; CRATE.position.set(-0.5, 0.7, 0.0); PILLAR.visible = true; PILLAR.position.set(-3.2, 2.5, -2.4); setDome(dm[0], 0, -26, 18, 0.9, POWER, tvid); const fall = clamp((u - 0.86) / 0.09);
    setP(PCIV[4], { x: -1.55, z: -1.2, yaw: 0, lean: 0.3, lr: 0.9, ll: 0.9, Rf: 0.8, Lf: 0.8, headP: -0.1, badge: u < 0.86 ? 0x40ff90 : 0, fall: fall > 0 ? fall : 0, roll: 0.02 * Math.sin(tvid * 30) });
  } else if (sc === 6) {
    setDome(dm[0], 0, -26, 18, 0.9, POWER, tvid); const cutv = Math.floor(u * 3);
    setP(PCIV[5], { x: -1.1, z: 0, yaw: 1.2 + 0.0, Rf: 0.05, Lf: 2.6 * (Math.sin(tvid * 3) > 0 ? 1 : 0.6), lean: 0.05, headY: 0.3 * Math.sin(tvid * 1.3), badge: 0x40ff90 }); setP(PCIV[6], { x: 1.1, z: 0, yaw: -1.2, Rf: 0.05, Lf: 0.05, lean: -0.03, headY: -0.5, badge: 0x40ff90 });
  } else if (sc === 7) {
    setDome(dm[0], 0, -26, 18, 0.9, POWER, tvid); const a1 = smooth(clamp((u - 0.1) / 0.12)), a2 = smooth(clamp((u - 0.5) / 0.12));
    const fall1 = clamp((u - 0.25) / 0.1), fall2 = clamp((u - 0.66) / 0.1);
    setP(PSOR[0], { x: -0.4 + (u < 0.45 ? 0.8 * a1 : 0), z: 0, yaw: 1.4, Rf: u < 0.45 ? 1.5 * a1 + 0.05 : 0.05, lean: 0.4 * a1 * (u < 0.45 ? 1 : 0), lr: u < 0.45 ? 0.7 * a1 : 0, ll: u < 0.45 ? -0.5 * a1 : 0, badge: 0xffd040 });
    setP(PSOR[1], { x: 1.7, z: 0, yaw: -1.4, fall: fall1, Rf: 0.8, Lf: 0.8 });
    if (u >= 0.45) { setP(PSOR[0], { x: -1.4 + 0.8 * a2, z: 0, yaw: 1.4, Rf: 1.5 * a2 + 0.05, lean: 0.4 * a2, lr: 0.7 * a2, ll: -0.5 * a2, badge: 0xffd040 }); setP(PCIV[7], { x: 1.1, z: 0, yaw: -1.4, fall: fall2, Rf: 0.8, Lf: 0.8, roll: 0.02 * Math.sin(tvid * 20) }); setP(PSOR[1], { vis: false }); }
  } else if (sc === 8) {
    setDome(dm[0], 0, -4, 9, 0.9, POWER, tvid); const run = u * 1.0; const z = 14 - 17 * smooth(clamp(u / 0.8)); const inside = z < 5; const wk = walkS(tvid, 10);
    setP(RESC, { x: -1.0 + 0.6 * Math.sin(u * 3), z, yaw: PI, lr: 1.0 * Math.sin(tvid * 11), ll: -1.0 * Math.sin(tvid * 11), Rf: -0.8 * Math.sin(tvid * 11), Lf: 0.8 * Math.sin(tvid * 11), lean: 0.25, badge: inside ? 0x40ff90 : 0 });
    for (let i = 0; i < 3; i++) { const [cx, cz] = CIRC(3, i, 2.6, 0.5); setP(PCIV[i], { x: cx, z: cz - 5, yaw: PI * 0.0 + Math.atan2(-cx, -(cz - 5) + 8), Rf: 1.6, Rab: -0.2, lean: 0.1 }); setP(PCIV[i], { x: cx * 0.6, z: cz - 5, yaw: PI * 0.8, Rf: 2.6, Lf: 0.4 }); }
  } else if (sc === 9) {
    setDome(dm[0], 0, -26, 18, 0.9, POWER, tvid); for (let i = 0; i < 5; i++) { const [cx, cz] = CIRC(5, i, 2.0, 0.3); const b = Math.sin(tvid * 9 + i); setP(PCIV[i], { x: cx, z: cz, yaw: Math.atan2(-cx, -cz), Rf: 2.6 + 0.3 * b, Lf: 2.6 - 0.3 * b, lean: -0.1, headP: -0.2, roll: 0.03 * b }); const e = EXC[i]; e.visible = u > 0.1 + i * 0.05; const hp = V3(cx, 2.5 + 0.12 * Math.abs(b), cz); e.position.copy(hp); e.rotation.y = 0; e.scale.setScalar(1.6 * (0.8 + 0.2 * Math.abs(b))); }
  } else if (sc === 10) {
    const lt10 = t - LS[10]; COINS.forEach((c, i) => { const t0 = 0.3 + (i / COINS.length) * 1.8; const d = lt10 - t0; c.visible = d > 0 && d < 3.2; if (!c.visible) return; const ang = rnd(i * 5.1) * PI * 2, rad = 0.6 + rnd(i * 2.3) * 2.4; c.position.set(Math.cos(ang) * rad, 9 - 7.2 * d * d * 0.4 * 2.5, Math.sin(ang) * rad - 1); c.position.y = Math.max(0.1, 9 - 6.0 * d - 2.0 * d * d); c.rotation.set(PI / 2 + d * 6, d * 5, 0); });
  } else if (sc === 11) {
    setDome(dm[0], 0, -14, 9 + 0.0, 0.9 * (u < 0.45 ? 1 : (Math.sin(tvid * 40) > 0 ? 0.9 : 0.2) * (1 - clamp((u - 0.45) / 0.5) * 0.7)), POWER, tvid); const a1 = smooth(clamp((u - 0.15) / 0.12)); const kf1 = clamp((u - 0.4) / 0.1);
    setP(KEN, { x: 0.9, z: 0, yaw: -1.4, fall: kf1, Rf: 0.3, Lf: 0.3, headP: 0.0, roll: 0.0 }); setP(PSOR[0], { x: -1.6 + 1.1 * a1 * (u < 0.45 ? 1 : 0.9), z: 0, yaw: 1.4, Rf: 1.5 * a1 + 0.05, lean: 0.4 * a1, lr: 0.7 * a1, ll: -0.5 * a1 });
  } else if (sc === 12) {
    DESK.visible = true; DESK.position.set(0, 0, -1.2); KOG.visible = true; KOG.position.set(0.7, 1.05, -1.5); KOG.scale.setScalar(1.9); KOG.rotation.y = 0.0; KOG.rotation.z = 0.08 * Math.sin(tvid * 5); const kv = clamp(u / 0.34); setP(KEN, { x: -1.7, z: 0.6, yaw: 0.6, Rf: 0.2, Lf: 0.2, vis: u < 0.34 }); if (u < 0.34 && u > 0.2) { KEN.g.scale.setScalar(PX_ * (1 - 0.0)); }
    CORE.visible = u > 0.3; if (CORE.visible) { const k = easeOut(clamp((u - 0.3) / 0.2)); CORE.position.set(-1.7, 2.1 + 0.12 * Math.sin(tvid * 2), -1.2); CORE.scale.setScalar(k * 0.6 + 0.01); CORE.children.forEach(ch => { if (ch.userData.k !== undefined && ch.geometry.type === 'TorusGeometry') ch.rotation.set(ch.userData.k * 1.0 + tvid * (1 + ch.userData.k * 0.4), ch.userData.k * 0.6 + tvid * 0.7, 0); else if (ch.userData.k !== undefined) { const a = tvid * 1.8 + ch.userData.k * 0.785; ch.position.set(Math.cos(a) * 1.4, Math.sin(a * 1.3) * 0.5, Math.sin(a) * 1.4); } }); }
  } else if (sc === 13) {
    DESK.visible = true; DESK.position.set(0, 0, -1.2); KOG.visible = true; KOG.position.set(0.7, 1.05, -1.5); KOG.scale.setScalar(1.9); KOG.rotation.z = 0.1 * Math.sin(tvid * 6); CORE.visible = true; CORE.position.set(-1.7, 2.1 + 0.12 * Math.sin(tvid * 2), -1.2); CORE.scale.setScalar(0.6); CORE.children.forEach(ch => { if (ch.userData.k !== undefined && ch.geometry.type === 'TorusGeometry') ch.rotation.set(ch.userData.k * 1.0 + tvid * (1 + ch.userData.k * 0.4), ch.userData.k * 0.6 + tvid * 0.7, 0); else if (ch.userData.k !== undefined) { const a = tvid * 1.8 + ch.userData.k * 0.785; ch.position.set(Math.cos(a) * 1.4, Math.sin(a * 1.3) * 0.5, Math.sin(a) * 1.4); } });
    setP(KEN, { x: -1.6, z: 3.4, yaw: 2.4, fall: smooth(clamp(u * 3)) > 0 ? 1 : 0 }); setDome(dm[0], 0, -14, 9, 0.9 * (0.8 + 0.2 * Math.sin(tvid * 6)), POWER, tvid);
  } else if (sc === 14) {
    const lt14 = t - LS[14]; COL.forEach((p, i) => { const pulse = 1 + 0.06 * Math.sin(tvid * 6 + i); setDome(dm[i], p.x, p.z, 0.95 * pulse * (1 + 0.5 * clamp((u - 0.8) / 0.2)), 0.85, [0x5a50ff, 0xff4a8a, 0x40d0ff, 0xffd040][i % 4], tvid); }); pil.visible = false;
  }
  if (sc !== 1) pil.visible = false;
}
// ---------- エフェクト ----------
function updateFx(t, tvid, frame) {
  flashW = 0; invert = 0; shakeAmp = 0; caBoost = 0; fxLight.intensity = 0; gi = 0; si = 0; ri = 0;
  GLOWS.forEach(s => (s.visible = false)); SEGS.forEach(s => (s.visible = false)); RINGS.forEach(r => (r.visible = false)); crescent.visible = false;
  const sc = sceneAt(t); const u = sc >= 0 ? UU(sc, t) : 0; const ev = (te, w = 0.5) => { const d = t - te; return d >= 0 && d < w ? d : -1; };
  { const d = ev(LS[0] + 1.6, 1.4); if (d >= 0) { const k = easeOut(clamp(d / 1.2)); ringFx(V3(0, 0.2, 0), 2 + 34 * k, 0x7a70ff, 0.9 * (1 - clamp(d / 1.2)), 'y'); ringFx(V3(0, 0.2, 0), 1 + 22 * k, 0xffffff, 0.7 * (1 - clamp(d / 0.8)), 'y'); flashW = Math.max(flashW, d < 0.05 ? 0.7 : 0.1 * (1 - d / 1.4)); if (d < 0.03) invert = 1; shakeAmp = Math.max(shakeAmp, 1.0 * (1 - d / 1.4)); caBoost = 0.01 * (1 - d / 1.4); } }
  if (sc === 1) { const lt1 = t - LS[1]; shakeAmp = Math.max(shakeAmp, 0.04); COL.forEach((p, i) => { const d = lt1 - (3.2 + i * 0.17); if (d >= 0 && d < 0.35) { flashW = Math.max(flashW, 0.12 * (1 - d / 0.35)); shakeAmp = Math.max(shakeAmp, 0.5 * (1 - d / 0.35)); ringFx(V3(p.x, 0.15, p.z), 0.4 + 2.2 * easeOut(d / 0.35), 0xffffff, 0.8 * (1 - d / 0.35), 'y'); } }); }
  { const d = ev(LS[3] + 0.3 * DUR(3), 0.6); if (d >= 0) { const hp = V3(-1.5, 1.3, 0.8); glow(hp, 1.2 * (1 - d / 0.6), 0x40ff90, 0.8); ringFx(V3(-1.5, 1.3, 0.8), 0.3 + 2 * easeOut(d / 0.5), 0x40ff90, 0.8 * (1 - d / 0.6), 'z'); } }
  { const d = ev(fallT3, 0.7); if (d >= 0) { flashW = Math.max(flashW, d < 0.04 ? 0.35 : 0); shakeAmp = Math.max(shakeAmp, 0.5 * (1 - d / 0.7)); ringFx(V3(1.5, 0.15, 3.4), 0.3 + 3 * easeOut(d / 0.6), 0x8a4aff, 0.8 * (1 - d / 0.7), 'y'); fxLight.color.set(0x8a4aff); fxLight.position.set(1.5, 1.2, 3.4); fxLight.intensity = 14 * (1 - d / 0.7); } }
  { const d = ev(fallT5, 0.7); if (d >= 0) { flashW = Math.max(flashW, d < 0.04 ? 0.35 : 0); shakeAmp = Math.max(shakeAmp, 0.5 * (1 - d / 0.7)); ringFx(V3(-0.5, 0.15, -1.4), 0.3 + 3 * easeOut(d / 0.6), 0x8a4aff, 0.8 * (1 - d / 0.7), 'y'); fxLight.color.set(0x8a4aff); fxLight.position.set(-0.5, 1.2, -1.4); fxLight.intensity = 14 * (1 - d / 0.7); } }
  if (sc === 5 || sc === 3) { /* 光の筋は無し */ }
  [hitT7a, hitT7b, hitT11].forEach((te, i) => { const d = ev(te, 0.4); if (d >= 0) { const c = V3(i === 2 ? 0.2 : 0.4, 1.3, 0); ringFx(c, 0.4 + 2.2 * easeOut(d / 0.3), 0xffffff, 0.8 * (1 - d / 0.4), 'x'); for (let b = 0; b < 6; b++) { const dir = V3(rnd(b * 1.7 + i) - .5, rnd(b * 2.9 + i) - .3, rnd(b * 4.1 + i) - .5).normalize(); bolt(c, c.clone().addScaledVector(dir, 1.2), { n: 3, jit: .15, w: 0.06 * (1 - d / 0.4) + 0.01, color: b % 2 ? 0xffffff : 0xffd040, seed: b + i * 9 }); } flashW = Math.max(flashW, d < 0.04 ? 0.5 : 0.08 * (1 - d / 0.4)); shakeAmp = Math.max(shakeAmp, 0.9 * (1 - d / 0.4)); if (d < 0.03) invert = 1; } });
  if (sc === 8) { const z = 14 - 17 * smooth(clamp(u / 0.8)); const d = clamp((5 - z) / 1.0); if (d > 0 && d < 1) { ringFx(V3(-1.0 + 0.6 * Math.sin(u * 3), 1.0, 5), 0.4 + 3 * d, 0x40ff90, 0.9 * (1 - d), 'z'); flashW = Math.max(flashW, 0.25 * (1 - d)); shakeAmp = Math.max(shakeAmp, 0.4 * (1 - d)); } }
  if (sc === 10) { const d = u - 0.78; if (d >= 0 && d < 0.08) { flashW = Math.max(flashW, 0.5 * (1 - d / 0.08)); shakeAmp = Math.max(shakeAmp, 1.2 * (1 - d / 0.08)); if (d < 0.012) invert = 1; } }
  { const d = ev(vanT12, 1.2); if (d >= 0) { ringFx(V3(0.9, 1.4, -1.5), 0.4 + 4 * easeOut(d / 0.8), 0x40ffb0, 0.8 * (1 - d / 1.2), 'x'); flashW = Math.max(flashW, d < 0.05 ? 0.4 : 0); shakeAmp = Math.max(shakeAmp, 0.5 * (1 - d / 1.2)); } }
  if (sc === 14) { const COLP = COL; const d = u - 0.8; if (d > 0) COLP.forEach((p, i) => { seg(V3(p.x, 0, p.z), V3(p.x, 40, p.z), 0.22 * (1 - clamp(d / 0.2)) + 0.04, [0x5a50ff, 0xff4a8a, 0x40d0ff, 0xffd040][i % 4], 0.8); }); const dd = t - finT; if (dd >= 0 && dd < 1.4) { flashW = Math.max(flashW, dd < 0.05 ? 0.9 : 0.15 * (1 - dd / 1.4)); if (dd < 0.03) invert = 1; shakeAmp = Math.max(shakeAmp, 1.4 * (1 - dd / 1.4)); caBoost = 0.012 * (1 - dd / 1.4); } }
}
// ---------- カメラ ----------
function shot(t, tvid) {
  bd = null; if (q.has('cam')) { const c = q.get('cam').split(',').map(Number); camera.position.set(c[0], c[1], c[2]); camera.up.set(0, 1, 0); camera.lookAt(c[3], c[4], c[5]); camera.fov = c[6] || 50; camera.updateProjectionMatrix(); return; }
  const sc = sceneAt(t); const u = sc >= 0 ? UU(sc, t) : 0; let p, l, fov = 50, roll = 0, sh = 0.01;
  if (sc < 0 || (sc === 0 && t < LS[0] + 1.6)) { const k = clamp(t / (LS[0] + 1.6)); p = V3(0, 70 - 56 * easeOut(k), 40 - 14 * easeOut(k)); l = V3(0, 1.5, 0); fov = 52; roll = 0.04 * (1 - k); }
  else if (sc === 0) { const a = 0.4 + (t - LS[0] - 1.6) * 0.28; p = V3(Math.sin(a) * 12, 2.2, Math.cos(a) * 12); l = V3(0, 2.6, 0); fov = 58; sh = 0.015; roll = 0.04; }
  else if (sc === 1) { p = V3(0, 23 - 3 * u, 9.5 - 1.5 * u); l = V3(0, 0, 0.4); fov = 50; sh = 0.006; }
  else if (sc === 2) { p = V3(0.8, 1.6, 10.4 - 1.6 * u); l = V3(0, 1.9, 2.4); fov = 46; sh = 0.012; roll = 0.03; }
  else if (sc === 3) { p = u < 0.7 ? V3(0, 1.5, 11.5 - 1.0 * u) : V3(1.2 - 1.0 * (u - 0.7), 1.2, 8.4 - 6.0 * (u - 0.7)); l = u < 0.7 ? V3(0, 1.4, 0.8) : V3(1.5, 0.9, 3.4); fov = 46; sh = 0.01; }
  else if (sc === 4) { p = V3(3.4 - 1.2 * u, 2.2 - 0.2 * u, 4.6 - 1.2 * u); l = V3(-1.2, 0.9, -1.2); fov = 44; sh = 0.014; roll = 0.05; }
  else if (sc === 5) { p = V3(1.8 - 0.6 * u, 2.5 - 0.5 * u, 3.8 - 0.8 * u); l = V3(-1.4, 0.8, -1.2); fov = 42; sh = 0.012; roll = -0.03 + 0.06 * u; }
  else if (sc === 6) { const cv = Math.min(2, Math.floor(u * 3)); if (cv === 0) { p = V3(0, 1.5, 7.0); l = V3(0, 1.2, 0); fov = 46; } else if (cv === 1) { p = V3(-1.1 + 1.6 * 0.93, 1.7, 1.3 * 0.36 + 0.9); l = V3(-1.1, 1.65, 0); fov = 34; } else { p = V3(1.1 - 1.6 * 0.93, 1.7, 1.3); l = V3(1.1, 1.65, 0); fov = 34; } sh = 0.01; }
  else if (sc === 7) { const k = u > 0.2 && u < 0.32 || u > 0.6 && u < 0.72; p = V3(0.4, 1.5, k ? 6.0 : 8.6); l = V3(0.2, 1.2, 0); fov = 46; sh = 0.012; roll = 0.04 * Math.sin(u * 5); }
  else if (sc === 8) { const z = 14 - 17 * smooth(clamp(u / 0.8)); p = V3(5.2, 1.8, z + 6.4); l = V3(-0.6, 1.2, z - 1.0); fov = 46; sh = 0.015; roll = 0.05; }
  else if (sc === 9) { const a = u * 1.4; p = V3(Math.sin(a) * 6.4, 1.9, Math.cos(a) * 6.4); l = V3(0, 1.9, 0); fov = 50; sh = 0.015; }
  else if (sc === 10) { p = V3(0, 5.0, 9.0); l = V3(0, 4.2, 0); fov = 48; sh = 0.012; }
  else if (sc === 11) { p = V3(2.0 - 1.0 * u, 1.5, 8.2 - 1.4 * u); l = V3(0.2, 1.2, 0); fov = 46; sh = 0.012; roll = 0.04; }
  else if (sc === 12) { p = V3(0.2, 2.3 - 0.1 * u, 5.6 - 1.0 * u); l = V3(-0.3, 1.7, -1.3); fov = 50; sh = 0.008; }
  else if (sc === 13) { const k = u; p = V3(-3.4 + 3.4 * k, 1.6 + 0.2 * k, 5.0 - 0.8 * k); l = V3(-0.2, 1.1, -0.2); fov = 48; sh = 0.01; }
  else { p = V3(0, 11 + 16 * easeOut(u), 11 + 7 * u); l = V3(0, 0, 0.4); fov = 50; sh = 0.01 + 0.006 * Math.sin(tvid * 3); }
  const total = Math.max(sh, shakeAmp); camera.up.set(0, 1, 0); camera.position.copy(p).add(shake(tvid, total)); camera.lookAt(l);
  if (roll) { const fwd = l.clone().sub(p).normalize(); camera.up.applyAxisAngle(fwd, roll); camera.lookAt(l); } camera.fov = fov; camera.updateProjectionMatrix();
}
// ---------- 字幕と解説の表示(解説動画なので文字を使う) ----------
function txt(c, s, x, y, size, fill, stroke = '#05060f', lw = 12, align = 'center') { c.font = `900 ${size}px "IPAGothic", sans-serif`; c.textAlign = align; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = lw * SC; c.strokeStyle = stroke; c.strokeText(s, x, y); c.fillStyle = fill; c.fillText(s, x, y); }
function drawUI(c, t, tvid) {
  const sc = sceneAt(t); const u = sc >= 0 ? UU(sc, t) : 0; c.save();
  const fs = 64 * SC;
  // 字幕(下)
  for (let i = 0; i < NL; i++) { const a0 = LS[i] - 0.05, a1 = LE[i] + 0.3; if (t < a0 || t > a1) continue; const a = clamp((t - a0) / 0.15) * (1 - clamp((t - (LE[i] + 0.1)) / 0.2)); const lines = LINES[i].split('\n'); const y0 = H * 0.8 - (lines.length - 1) * fs * 0.62; c.globalAlpha = 0.55 * a; c.fillStyle = '#05060f'; const bh = lines.length * fs * 1.25 + 30 * SC; c.fillRect(0, y0 - fs * 0.85, W, bh); c.globalAlpha = a; lines.forEach((ln, k) => { const w = Math.min(1, (W * 0.94) / (c.measureText(ln).width + 1)); const s2 = fs * (ln.length > 17 ? 0.86 : 1); txt(c, ln, W / 2, y0 + k * fs * 1.25, s2, i === 14 && k === 2 ? '#ffd040' : '#ffffff', '#05060f', 10); }); c.globalAlpha = 1; }
  // 場面ごとの表示
  if (sc === 1) { const lt1 = t - LS[1]; const n = Math.min(1000, Math.floor(1000 * clamp((lt1 - 0.2) / 2.8))); txt(c, `術式の覚醒 ${n}人`, W / 2, H * 0.1, 66 * SC, '#9ad0ff'); const nd = COL.filter((_, i) => lt1 > 3.2 + i * 0.17 + 0.1).length; if (nd > 0) txt(c, `結界 ×${nd}`, W / 2, H * 0.16, 58 * SC, '#ffd040'); }
  if (sc === 3) { const days = Math.max(0, Math.round(19 - 19 * clamp((u - 0.1) / 0.62))); const a = clamp(u / 0.08) * (1 - clamp((u - 0.9) / 0.1)); c.globalAlpha = a; txt(c, '残り', W / 2, H * 0.1, 52 * SC, '#ffffff'); txt(c, `${days}日`, W / 2, H * 0.18, 150 * SC, days <= 5 ? '#ff4040' : '#ffd040', '#05060f', 18); c.globalAlpha = 1; if (u > 0.36 && u < 0.7) txt(c, '宣誓 OK', W * 0.3, H * 0.52, 54 * SC, '#40ff90'); if (u > 0.74) txt(c, '術式を剥奪', W * 0.7, H * 0.52, 54 * SC, '#ff6060'); }
  if (sc === 4 && u > 0.2) txt(c, '参加はした(隠れてる)', W / 2, H * 0.12, 56 * SC, '#40ff90');
  if (sc === 5) { const n = Math.min(19, Math.floor(19 * clamp(u / 0.84))); txt(c, '点: 0', W / 2, H * 0.09, 80 * SC, '#ffffff'); const cw = 40 * SC, g = 8 * SC, tot = 19 * cw + 18 * g, x0 = (W - tot) / 2, y = H * 0.16; for (let i = 0; i < 19; i++) { c.fillStyle = i < n ? (n >= 19 ? '#ff4040' : '#ffd040') : 'rgba(255,255,255,0.18)'; c.fillRect(x0 + i * (cw + g), y, cw, cw * 1.2); } txt(c, `${n}日 動きなし`, W / 2, H * 0.215, 48 * SC, '#ffffff'); }
  if (sc === 6 && u > 0.1) txt(c, '？', W / 2, H * 0.14, 150 * SC, '#ffd040', '#05060f', 18);
  if (sc === 7) { const pop = (a0, a1, s, col) => { if (u < a0 || u > a1) return; const k = (u - a0) / (a1 - a0); const sz = (70 + 150 * Math.min(1, k * 4) * (1 - 0.3 * k)) * SC; c.globalAlpha = 1 - clamp((k - 0.7) / 0.3); txt(c, s, W / 2, H * 0.3 - 40 * SC * k, sz, col, '#05060f', 18); c.globalAlpha = 1; }; pop(0.3, 0.56, '術師 +5点', '#ffd040'); pop(0.7, 0.98, '一般人 +1点', '#ffffff'); }
  if (sc === 8 && u > 0.45) { c.globalAlpha = clamp((u - 0.45) / 0.1); txt(c, '助けに来た人も', W / 2, H * 0.1, 54 * SC, '#ffffff'); txt(c, 'プレイヤーに', W / 2, H * 0.155, 84 * SC, '#40ff90', '#05060f', 16); c.globalAlpha = 1; }
  if (sc === 9) { const a = clamp(u / 0.1); c.globalAlpha = a; txt(c, 'ルールに不満が…', W / 2, H * 0.1, 64 * SC, '#ff8080'); c.globalAlpha = 1; }
  if (sc === 10) { const a = clamp(u / 0.12); const cw = W * 0.82, ch = H * 0.3, cx = (W - cw) / 2, cy = H * 0.22; c.globalAlpha = a; c.fillStyle = 'rgba(10,14,40,0.9)'; c.fillRect(cx, cy, cw, ch); c.strokeStyle = '#ffd040'; c.lineWidth = 8 * SC; c.strokeRect(cx, cy, cw, ch); txt(c, '100点', W / 2, cy + ch * 0.26, 130 * SC, '#ffd040', '#05060f', 14); txt(c, '新ルール 1つ追加', W / 2, cy + ch * 0.56, 62 * SC, '#ffffff'); const ok = u > 0.3; if (ok) { c.globalAlpha = clamp((u - 0.3) / 0.1); txt(c, '例:コロニー移動の自由 など', W / 2, cy + ch * 0.8, 38 * SC, '#9ad0ff', '#05060f', 8); }
    if (u > 0.62) { c.globalAlpha = clamp((u - 0.62) / 0.1); c.fillStyle = 'rgba(10,14,40,0.9)'; c.fillRect(cx, cy + ch + 30 * SC, cw, ch * 0.5); c.strokeStyle = '#ffffff'; c.strokeRect(cx, cy + ch + 30 * SC, cw, ch * 0.5); txt(c, 'ゲームを終わらせるルール', W / 2, cy + ch + 30 * SC + ch * 0.25, 48 * SC, '#ffffff'); }
    if (u > 0.78) { const k = clamp((u - 0.78) / 0.05); c.globalAlpha = k; c.save(); c.translate(W / 2, cy + ch + 30 * SC + ch * 0.25); c.rotate(-0.18); const sz = (150 - 70 * k) * SC; txt(c, '却下', 0, 0, sz, '#ff3030', '#ffffff', 14); c.strokeStyle = '#ff3030'; c.lineWidth = 12 * SC; c.strokeRect(-cw * 0.2, -sz * 0.62, cw * 0.4, sz * 1.24); c.restore(); } c.globalAlpha = 1; }
  if (sc === 11 && u > 0.45) { c.globalAlpha = clamp((u - 0.45) / 0.1); txt(c, '黒幕を倒したら…止まる?', W / 2, H * 0.1, 58 * SC, '#ff8080'); c.globalAlpha = 1; }
  if (sc === 12 && u > 0.1) { c.globalAlpha = clamp((u - 0.1) / 0.1); txt(c, '運営 = プログラム', W * 0.3, H * 0.14, 50 * SC, '#40ffb0'); if (u > 0.5) txt(c, '窓口 = 式神・小金', W * 0.7, H * 0.2, 50 * SC, '#ffd040'); c.globalAlpha = 1; }
  if (sc === 13) { c.globalAlpha = clamp(u / 0.1); txt(c, '黒幕を倒しても…', W / 2, H * 0.1, 60 * SC, '#ffffff'); txt(c, 'ゲーム続行', W / 2, H * 0.17, 110 * SC, '#40ffb0', '#05060f', 16); c.globalAlpha = 1; }
  if (sc === 14) { const tags = [[0.0, 0.3, '逃げても', '#9ad0ff'], [0.3, 0.55, '隠れても', '#40ff90'], [0.55, 0.8, '助けに来ても', '#ffd040']]; tags.forEach(([a0, a1, s, col]) => { if (u >= a0 && u < a1) txt(c, s, W / 2, H * 0.12, 90 * SC, col, '#05060f', 14); }); if (u >= 0.55 && u < 0.8) txt(c, '終われない', W / 2, H * 0.19, 56 * SC, '#ffffff'); if (u >= 0.8) { const k = clamp((u - 0.8) / 0.08); c.globalAlpha = k; txt(c, '死滅回遊', W / 2, H * 0.4, (190 - 40 * k) * SC, '#ffffff', '#3a30c0', 26); txt(c, '完成', W / 2, H * 0.5, 120 * SC, '#ffd040', '#05060f', 18); c.globalAlpha = 1; } }
  c.restore();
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
function renderAt(tvid) { const t = tau(tvid); const frame = Math.floor(tvid * 60); updateScene(t, tvid); updateFx(t, tvid, frame); updateParts(t); shot(t, tvid); updatePost(t, tvid); composer.render(); ctx2.drawImage(renderer.domElement, 0, 0, W, H); drawSpeed(ctx2, t, tvid); drawUI(ctx2, t, tvid); }
window.renderAt = renderAt; window.frameDataURL = () => out2d.toDataURL('image/jpeg', 0.93); window.VID_DUR = VID_DUR; window.READY = true;
if (q.has('t')) renderAt(parseFloat(q.get('t')));
