// ============================================================
//  POV 3Dショート共通の3D部分（three.js / トゥーン調）
//  カメラ＝自分の目。自分の腕と手はカメラにくっつけて画面の下から出す。
// ============================================================
import * as THREE from './vendor/three.module.js';
export { THREE };

export const W = 1080, H = 1920;
const glc = document.createElement('canvas'); glc.width = W; glc.height = H;
export const renderer = new THREE.WebGLRenderer({ canvas: glc, alpha: true, antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H, false); renderer.setClearColor(0x000000, 0);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
export const scene = new THREE.Scene();
export const camera = new THREE.PerspectiveCamera(62, W / H, 0.03, 500);
scene.add(camera);

export const hemi = new THREE.HemisphereLight(0xffffff, 0x8a7a70, 1.6); scene.add(hemi);
export const sun = new THREE.DirectionalLight(0xfff4e6, 2.3);
sun.position.set(6, 12, 8); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, { left: -14, right: 14, top: 14, bottom: -14, near: 1, far: 60 });
scene.add(sun); scene.add(sun.target);

const grad = (() => { const d = new Uint8Array([90, 90, 90, 255, 175, 175, 175, 255, 255, 255, 255, 255]); const tx = new THREE.DataTexture(d, 3, 1); tx.minFilter = tx.magFilter = THREE.NearestFilter; tx.needsUpdate = true; return tx; })();
export const toon = (c, extra = {}) => new THREE.MeshToonMaterial({ color: c, gradientMap: grad, ...extra });
export const OUTLINE = new THREE.MeshBasicMaterial({ color: 0x15111a, side: THREE.BackSide });
export const basic = (c, extra = {}) => new THREE.MeshBasicMaterial({ color: c, ...extra });
export function mesh(geo, mat, { outline = 0.05, shadow = true } = {}){
  const g = new THREE.Group();
  const m = new THREE.Mesh(geo, mat); m.castShadow = shadow; m.receiveShadow = shadow; g.add(m);
  if (outline) { const o = new THREE.Mesh(geo, OUTLINE); o.scale.setScalar(1 + outline); g.add(o); }
  g.userData.main = m; return g;
}
export const box = (w, h, d, c, opt) => mesh(new THREE.BoxGeometry(w, h, d), toon(c), { outline: 0.02, ...opt });
export const ball = (r, c, opt) => mesh(new THREE.SphereGeometry(r, 24, 16), toon(c), opt);
export const cyl = (r1, r2, h, c, opt) => mesh(new THREE.CylinderGeometry(r1, r2, h, 24), toon(c), { outline: 0.03, ...opt });
export function plane(w, h, c, opt = {}){ const m = mesh(new THREE.PlaneGeometry(w, h), toon(c), { outline: 0, ...opt }); return m; }
export function canvasTex(w, h, draw){ const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h); const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; return tx; }

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const eOut = k => 1 - Math.pow(1 - clamp(k), 3);
export const eIn = k => Math.pow(clamp(k), 3);
export const eInOut = k => { k = clamp(k); return k < .5 ? 4*k*k*k : 1 - Math.pow(-2*k+2, 3)/2; };
export const prog = (t, a, d) => clamp((t - a) / d);
export const hash = n => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
export const V = (x, y, z) => new THREE.Vector3(x, y, z);

export const ANCH = {}; window.ANCH = ANCH;
const vtmp = new THREE.Vector3();
export function anchor(name, obj, off = [0, 0, 0]){
  if (obj.isVector3) vtmp.copy(obj); else obj.getWorldPosition(vtmp);
  vtmp.add(V(...off)).project(camera);
  ANCH[name] = [(vtmp.x + 1) / 2 * W, (1 - vtmp.y) / 2 * H];
}
// 目の位置と向き（yaw=左右, pitch=上下, roll=傾き）
export function eye(pos, yaw = 0, pitch = 0, roll = 0){
  camera.position.copy(pos); camera.rotation.set(pitch, yaw, roll, 'YXZ'); camera.updateMatrixWorld();
}

// ---------- 自分の腕（カメラに固定。手の位置をカメラ座標で指定） ----------
const SKIN = 0xf6dcc8;
function makeArm(side, sleeve){
  const g = new THREE.Group(); camera.add(g);
  const fore = mesh(new THREE.CapsuleGeometry(0.045, 1, 6, 12), toon(sleeve), { outline: 0.06 }); g.add(fore);
  const cuff = mesh(new THREE.CylinderGeometry(0.052, 0.052, 0.05, 16), toon(0xffffff), { outline: 0.06 }); g.add(cuff);
  const hand = new THREE.Group(); g.add(hand);
  const palm = mesh(new THREE.SphereGeometry(0.06, 16, 12), toon(SKIN), { outline: 0.07 }); palm.scale.set(1, 0.75, 1.15); hand.add(palm);
  const fingers = [];
  for (let i = 0; i < 4; i++) { const f = mesh(new THREE.CapsuleGeometry(0.016, 0.06, 4, 8), toon(SKIN), { outline: 0.12 }); hand.add(f); fingers.push(f); }
  const thumb = mesh(new THREE.CapsuleGeometry(0.017, 0.045, 4, 8), toon(SKIN), { outline: 0.12 }); hand.add(thumb);
  return { g, fore, cuff, hand, fingers, thumb, side, elbow: V(0.33 * side, -0.55, 0.05) };
}
// shape: 'fist' | 'open' | 'point' | 'hold' | 'cross' | 'two' | 'thumb'（グッド）（人差し指と中指をそろえて立てる）
function shapeHand(a, shape){
  const s = a.side;
  a.fingers.forEach((f, i) => {
    let x = (-0.03 + i * 0.02) * s, len = 1;
    f.rotation.set(0, 0, 0); f.position.set(x, 0, -0.09);
    if (shape === 'fist' || (shape === 'point' && i > 0) || (shape === 'cross' && i > 1) || (shape === 'two' && i > 1) || shape === 'thumb') { f.position.set(x, -0.02, -0.06); f.rotation.x = Math.PI / 2 + 0.6; len = 0.6; }
    else if (shape === 'hold') { f.position.set(x, 0.03, -0.07); f.rotation.x = -0.9; }
    else if (shape === 'open') { f.position.set(x * 1.6, 0, -0.1); f.rotation.z = -x * 4; }
    else if (shape === 'cross') { f.position.set((i === 0 ? 0.0 : 0.02) * s, 0.02, -0.1); f.rotation.z = (i === 0 ? 0.35 : -0.35) * s; }
    f.rotation.x += Math.PI / 2; f.scale.y = len;
  });
  a.thumb.position.set(-0.06 * s, 0.01, -0.02); a.thumb.rotation.set(Math.PI / 2, 0, 0.9 * s);
  if (shape === 'thumb') { a.thumb.position.set(-0.03 * s, 0.07, -0.05); a.thumb.rotation.set(0, 0, 0); a.thumb.scale.y = 1.2; } else a.thumb.scale.y = 1;
}
export const arms = { L: null, R: null };
export function makeArms(sleeve = 0x1f2336){ arms.L = makeArm(-1, sleeve); arms.R = makeArm(1, sleeve); }
const zAxis = V(0, 1, 0);
// p: 手のカメラ座標（例 V(0.15,-0.2,-0.45)）, rot: 手首の回転 [x,y,z]
export function setHand(a, p, shape = 'fist', rot = [0, 0, 0], visible = true){
  a.g.visible = visible; if (!visible) return;
  a.hand.position.copy(p); a.hand.rotation.set(...rot);
  shapeHand(a, shape);
  const el = a.elbow.clone(); const mid = el.clone().add(p).multiplyScalar(0.5);
  const len = el.distanceTo(p);
  a.fore.position.copy(mid); a.fore.scale.set(1, len, 1);
  a.fore.quaternion.setFromUnitVectors(zAxis, p.clone().sub(el).normalize());
  a.cuff.position.copy(el.clone().lerp(p, (len - 0.08) / len)); a.cuff.quaternion.copy(a.fore.quaternion);
}

// ---------- 人（オリジナルのデフォルメ） ----------
export function makePerson({ shirt = 0x4dabf7, pants = 0x2b2d42, hair = 0x3a2a20, skin = SKIN, scale = 1 } = {}){
  const c = new THREE.Group(); const body = new THREE.Group(); c.add(body);
  const torso = mesh(new THREE.CapsuleGeometry(0.36, 0.5, 6, 12), toon(shirt)); torso.position.y = 0.95; body.add(torso);
  for (const s of [-1, 1]) { const l = mesh(new THREE.CapsuleGeometry(0.13, 0.45, 6, 10), toon(pants)); l.position.set(0.16 * s, 0.36, 0); body.add(l); }
  const armsP = [];
  for (const s of [-1, 1]) { const piv = new THREE.Group(); piv.position.set(0.45 * s, 1.25, 0); const a = mesh(new THREE.CapsuleGeometry(0.1, 0.42, 6, 10), toon(shirt)); a.position.y = -0.3; piv.add(a); const h = mesh(new THREE.SphereGeometry(0.11, 12, 10), toon(skin)); h.position.y = -0.6; piv.add(h); piv.rotation.z = 0.15 * s; body.add(piv); armsP.push(piv); }
  const head = new THREE.Group(); head.position.y = 1.85; body.add(head);
  head.add(mesh(new THREE.SphereGeometry(0.5, 24, 18), toon(skin)));
  const cap = mesh(new THREE.SphereGeometry(0.54, 24, 12, 0, Math.PI * 2, 0, Math.PI * 0.5), toon(hair), { outline: 0.04 }); cap.rotation.x = -0.3; head.add(cap);
  const eyes = [];
  for (const s of [-1, 1]) { const e = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 10), basic(0x1b1b22)); e.scale.set(0.85, 1.25, 0.5); e.position.set(0.17 * s, 0.03, 0.46); head.add(e); eyes.push(e); }
  c.scale.setScalar(scale);
  Object.assign(c.userData, { body, head, arms: armsP, eyes });
  return c;
}

// ---------- 光の波紋（物が止まった点に出る） ----------
export function makeRipple(color = 0x7fd8ff){
  const g = new THREE.Group();
  const rings = [0, 1, 2].map(i => { const r = new THREE.Mesh(new THREE.RingGeometry(0.8, 1, 48), basic(color, { transparent: true, opacity: 0, side: THREE.DoubleSide, depthWrite: false, blending: THREE.AdditiveBlending })); g.add(r); return r; });
  g.userData.set = (k, size = 0.3) => { rings.forEach((r, i) => { const kk = clamp(k * 1.4 - i * 0.2); r.scale.setScalar(0.01 + kk * size); r.material.opacity = kk > 0 && kk < 1 ? (1 - kk) * 0.9 : 0; }); g.visible = k > 0 && k < 1; };
  scene.add(g); return g;
}

export function finish(render){
  window.render3D = (t, id) => {
    for (const k in ANCH) delete ANCH[k];
    render(t, id);
    renderer.render(scene, camera);
    return glc;
  };
  window.ready3d = true;
}
