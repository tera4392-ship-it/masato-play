// ============================================================
//  もしもショート用 3Dエンジン（ブロック調キャラ・オリジナルデザイン）
// ============================================================
import * as THREE from './vendor/three.module.js';
export { THREE };

export const W = 1080, H = 1920;
export const glc = document.createElement('canvas'); glc.width = W; glc.height = H;
export const renderer = new THREE.WebGLRenderer({ canvas: glc, antialias: true, preserveDrawingBuffer: true });
renderer.setSize(W, H, false);
renderer.shadowMap.enabled = true; renderer.shadowMap.type = THREE.PCFShadowMap;
renderer.outputColorSpace = THREE.SRGBColorSpace;
export const scene = new THREE.Scene();
export const camera = new THREE.PerspectiveCamera(50, W / H, 0.05, 400);

export const hemi = new THREE.HemisphereLight(0xffffff, 0x6d6470, 1.7); scene.add(hemi);
export const sun = new THREE.DirectionalLight(0xfff2e0, 2.4);
sun.position.set(5, 11, 7); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024);
Object.assign(sun.shadow.camera, { left: -12, right: 12, top: 12, bottom: -12, near: 1, far: 50 });
scene.add(sun); scene.add(sun.target);

export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const eOut = k => 1 - Math.pow(1 - clamp(k), 3);
export const eIn = k => Math.pow(clamp(k), 3);
export const eInOut = k => { k = clamp(k); return k < .5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2; };
export const eBack = k => { k = clamp(k); const c = 1.9; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); };
export const prog = (t, a, d) => clamp((t - a) / d);
export const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
export const V = (x, y, z) => new THREE.Vector3(x, y, z);

// 少しだけ段のある柔らかい陰影（ブロックが立体に見えるように）
export const mat = (c, extra = {}) => new THREE.MeshLambertMaterial({ color: c, ...extra });
export const basic = (c, extra = {}) => new THREE.MeshBasicMaterial({ color: c, ...extra });
export function box(w, h, d, c, { shadow = true, m } = {}){
  const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m || mat(c)); b.castShadow = shadow; b.receiveShadow = shadow; return b;
}
export function at(o, x, y, z, parent){ o.position.set(x, y, z); if (parent) parent.add(o); return o; }
export function canvasTex(w, h, draw){
  const c = document.createElement('canvas'); c.width = w; c.height = h; draw(c.getContext('2d'), w, h);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 4; return tx;
}

// ---------- 顔（四角い頭の正面に描く） ----------
const FACE = {};
export function faceTex(kind){
  if (FACE[kind]) return FACE[kind];
  const tx = canvasTex(128, 128, (c, w, h) => {
    c.clearRect(0, 0, w, h);
    const ink = '#241c24';
    const eyes = (y, hgt, sq) => {
      for (const x of [34, 78]) {
        c.fillStyle = ink; c.fillRect(x, y, 16, hgt);
        if (!sq) { c.fillStyle = '#fff'; c.fillRect(x + 9, y + 2, 5, 5); }
      }
    };
    c.fillStyle = 'rgba(255,120,130,.45)'; c.fillRect(20, 78, 16, 8); c.fillRect(92, 78, 16, 8); // ほっぺ
    if (kind === 'smile') { eyes(48, 20); c.fillStyle = ink; c.fillRect(54, 88, 20, 5); c.fillRect(50, 84, 5, 5); c.fillRect(73, 84, 5, 5); }
    else if (kind === 'open') { eyes(46, 22); c.fillStyle = '#7a1d2a'; c.fillRect(52, 84, 24, 18); c.fillStyle = '#e86a7a'; c.fillRect(56, 96, 16, 6); }
    else if (kind === 'shock') { eyes(42, 26); c.fillStyle = '#7a1d2a'; c.fillRect(56, 84, 16, 22); }
    else if (kind === 'cry') {
      c.fillStyle = ink; c.fillRect(30, 54, 22, 5); c.fillRect(76, 54, 22, 5);
      c.fillStyle = '#7a1d2a'; c.fillRect(46, 78, 36, 26); c.fillStyle = '#6cc3ff'; c.fillRect(34, 60, 8, 30); c.fillRect(86, 60, 8, 30);
    }
    else if (kind === 'angry') {
      eyes(52, 16, true); c.fillStyle = ink; c.save(); c.translate(42, 44); c.rotate(0.35); c.fillRect(-12, -3, 26, 6); c.restore();
      c.save(); c.translate(86, 44); c.rotate(-0.35); c.fillRect(-12, -3, 26, 6); c.restore(); c.fillRect(52, 90, 24, 5);
    }
    else if (kind === 'smug') { c.fillStyle = ink; c.fillRect(32, 56, 20, 5); c.fillRect(76, 56, 20, 5); c.fillRect(56, 88, 22, 5); c.fillRect(74, 84, 5, 5); }
    else if (kind === 'sleep') { c.fillStyle = ink; c.fillRect(32, 58, 20, 4); c.fillRect(76, 58, 20, 4); c.fillRect(58, 90, 12, 4); }
    else { eyes(48, 20); c.fillStyle = ink; c.fillRect(56, 90, 16, 5); }
  });
  tx.magFilter = THREE.NearestFilter; FACE[kind] = tx; return tx;
}

// ---------- ブロックの人 ----------
// opt: { skin, hair, shirt, pants, shoes, style:'short'|'long'|'bun'|'spiky'|'bald'|'cap', size:1, kid:false, baby:false, tie }
export function person(opt = {}){
  const o = Object.assign({ skin: 0xf3cfb3, hair: 0x2b2026, shirt: 0x4f7cff, pants: 0x2e3550, shoes: 0x222222, style: 'short', size: 1 }, opt);
  const g = new THREE.Group(); const root = new THREE.Group(); g.add(root);
  const k = o.baby ? 0.42 : o.kid ? 0.72 : 1;      // 体の大きさ（頭は大きめのまま）
  const hs = o.baby ? 0.42 : o.kid ? 0.48 : 0.5;   // 頭の一辺
  const legH = 0.62 * k, bodyH = 0.62 * k, bodyW = 0.5 * k, bodyD = 0.3 * k;
  const legs = [], arms = [];
  for (const s of [-1, 1]) {
    const hip = at(new THREE.Group(), s * bodyW * 0.25, legH, 0, root);
    const leg = at(box(bodyW * 0.46, legH, bodyD * 0.9, o.pants), 0, -legH / 2, 0, hip);
    at(box(bodyW * 0.48, legH * 0.18, bodyD * 1.15, o.shoes), 0, -legH * 0.91, 0.02 * k, hip);
    legs.push(hip);
    const sh = at(new THREE.Group(), s * (bodyW / 2 + 0.11 * k), legH + bodyH * 0.92, 0, root);
    at(box(0.2 * k, bodyH * 0.62, 0.22 * k, o.shirt), 0, -bodyH * 0.3, 0, sh);
    at(box(0.18 * k, bodyH * 0.34, 0.2 * k, o.skin), 0, -bodyH * 0.78, 0, sh);
    arms.push(sh);
  }
  const body = at(box(bodyW, bodyH, bodyD, o.shirt), 0, legH + bodyH / 2, 0, root);
  if (o.tie) at(box(0.07 * k, bodyH * 0.7, 0.02, o.tie), 0, legH + bodyH * 0.55, bodyD / 2 + 0.01, root);
  const neck = at(new THREE.Group(), 0, legH + bodyH, 0, root);
  const head = new THREE.Group(); neck.add(head);
  const faceM = new THREE.MeshLambertMaterial({ map: faceTex('smile'), transparent: true });
  const skinM = mat(o.skin);
  const hb = box(hs, hs, hs, 0, { m: [skinM, skinM, skinM, skinM, skinM, skinM] }); at(hb, 0, hs / 2, 0, head);
  const fp = new THREE.Mesh(new THREE.PlaneGeometry(hs * 0.98, hs * 0.98), faceM); at(fp, 0, hs / 2, hs / 2 + 0.002, head);
  // 髪型
  const hc = o.hair, hm = (w, h, d, x, y, z) => at(box(w, h, d, hc), x, y, z, head);
  if (o.style !== 'bald') {
    if (o.style === 'cap') { hm(hs * 1.06, hs * 0.22, hs * 1.06, 0, hs * 0.98, 0); hm(hs * 0.9, hs * 0.06, hs * 0.36, 0, hs * 0.9, hs * 0.66); }
    else {
      hm(hs * 1.08, hs * 0.2, hs * 1.08, 0, hs * 1.02, 0);
      hm(hs * 1.08, hs * 0.55, hs * 0.2, 0, hs * 0.74, -hs * 0.46);
      hm(hs * 0.16, hs * 0.42, hs * 1.0, -hs * 0.48, hs * 0.76, -0.02); hm(hs * 0.16, hs * 0.42, hs * 1.0, hs * 0.48, hs * 0.76, -0.02);
      hm(hs * 1.08, hs * 0.16, hs * 0.2, 0, hs * 0.86, hs * 0.46); // 前髪
      if (o.style === 'long') { hm(hs * 1.1, hs * 1.0, hs * 0.22, 0, hs * 0.35, -hs * 0.5); hm(hs * 0.18, hs * 0.7, hs * 0.5, -hs * 0.5, hs * 0.38, -hs * 0.2); hm(hs * 0.18, hs * 0.7, hs * 0.5, hs * 0.5, hs * 0.38, -hs * 0.2); }
      if (o.style === 'bun') hm(hs * 0.42, hs * 0.36, hs * 0.42, 0, hs * 1.25, -hs * 0.2);
      if (o.style === 'spiky') for (let i = 0; i < 4; i++) { const sp = hm(hs * 0.2, hs * 0.3, hs * 0.2, (-0.36 + i * 0.24) * hs, hs * 1.22, (i % 2 ? -0.1 : 0.15) * hs); sp.rotation.z = (i - 1.5) * 0.25; }
    }
  }
  if (o.glasses) { const gm = basic(0x222222); for (const s of [-1, 1]) { const f = at(box(hs * 0.32, hs * 0.22, 0.01, 0, { m: gm, shadow: false }), s * hs * 0.22, hs * 0.55, hs / 2 + 0.01, head); f.material = new THREE.MeshBasicMaterial({ color: 0x222222, wireframe: true }); } }
  head.position.y = 0; neck.userData.hs = hs;
  g.scale.setScalar(o.size);
  g.userData = { root, head, neck, arms, legs, faceM, k, hs, top: legH + bodyH + hs * 1.1, o };
  return g;
}
export function face(p, kind){ p.userData.faceM.map = faceTex(kind); }
// ポーズ（各パーツの角度を毎フレーム指定）
export function pose(p, { la = 0, ra = 0, laz = 0, raz = 0, ll = 0, rl = 0, head = 0, headZ = 0, lean = 0, y = 0 } = {}){
  const u = p.userData;
  u.arms[0].rotation.set(la, 0, -laz); u.arms[1].rotation.set(ra, 0, raz);
  u.legs[0].rotation.x = ll; u.legs[1].rotation.x = rl;
  u.neck.rotation.set(head, 0, headZ); u.root.rotation.x = lean; u.root.position.y = y;
}
export function walk(p, t, sp = 8, amp = 0.6){ const s = Math.sin(t * sp) * amp; pose(p, { la: s, ra: -s, ll: -s, rl: s, y: Math.abs(Math.cos(t * sp)) * 0.03 }); }
export function idle(p, t, ph = 0){ const s = Math.sin(t * 2 + ph); pose(p, { la: 0.05 * s, ra: -0.05 * s, head: 0.03 * s, y: 0.005 * s }); }

// 画面上の位置（2D演出用）
export const ANCH = {};
const vt = new THREE.Vector3();
export function anchor(name, obj, off = [0, 0, 0]){
  if (obj.isVector3) vt.copy(obj); else obj.getWorldPosition(vt);
  vt.add(V(...off)).project(camera);
  ANCH[name] = [(vt.x + 1) / 2 * W, (1 - vt.y) / 2 * H, vt.z < 1];
  return ANCH[name];
}
export function look(pos, target, roll = 0){ camera.position.copy(pos); camera.up.set(Math.sin(roll), Math.cos(roll), 0); camera.lookAt(target); camera.updateMatrixWorld(); }

// 部屋（床と3枚の壁）
export function room(w, d, h, floor, wall, parent){
  const g = new THREE.Group(); parent.add(g);
  at(box(w, 0.1, d, floor), 0, -0.05, 0, g);
  at(box(w, h, 0.1, wall), 0, h / 2, -d / 2, g);
  at(box(0.1, h, d, wall), -w / 2, h / 2, 0, g);
  at(box(0.1, h, d, wall), w / 2, h / 2, 0, g);
  return g;
}
