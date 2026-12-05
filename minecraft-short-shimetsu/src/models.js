import * as THREE from 'three';
const PI = Math.PI;
const rnd = s => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
function paint(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; fn(x, w, h); const t = new THREE.CanvasTexture(c); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.colorSpace = THREE.SRGBColorSpace; return t; }
export const R = (x, c, a, b, w = 1, h = 1) => { x.fillStyle = c; x.fillRect(a, b, w, h); };
export const mott = (x, W, H, cols, seed, y0 = 0, y1 = H) => { for (let j = y0; j < y1; j++) for (let i = 0; i < W; i++) { const r = rnd(i * 3.7 + j * 9.1 + seed); R(x, r < 0.86 ? cols[0] : cols[1 + Math.floor((r - 0.86) / 0.14 * (cols.length - 1)) % (cols.length - 1 || 1)] ?? cols[0], i, j); } };
export const grad = (x, W, H, a, b, y0 = 0, y1 = H) => { const ca = new THREE.Color(a), cb = new THREE.Color(b); for (let j = y0; j < y1; j++) { const c = ca.clone().lerp(cb, (j - y0) / Math.max(1, y1 - y0 - 1)); R(x, '#' + c.getHexString(), 0, j, W, 1); } };
const FACES = ['left', 'right', 'top', 'bottom', 'front', 'back']; // +x,-x,+y,-y,+z,-z
const RES = 4;
function part(w, h, d, fn, { top = false, res = RES, emissive = 0 } = {}) {
  const dims = { left: [d, h], right: [d, h], top: [w, d], bottom: [w, d], front: [w, h], back: [w, h] };
  const mats = FACES.map(f => { const [fw, fh] = dims[f]; return new THREE.MeshLambertMaterial({ map: paint(fw * res, fh * res, (x, W, H) => fn(f, x, W, H)), emissive: new THREE.Color(emissive) }); });
  const g = new THREE.BoxGeometry(w, h, d); if (top) g.translate(0, -h / 2, 0); return new THREE.Mesh(g, mats);
}
const BOXB = new THREE.BoxGeometry(1, 1, 1);
export const solid = (w, h, d, col, o = {}) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color: col, emissive: o.emissive ?? 0 })); if (o.top) m.geometry.translate(0, -h / 2, 0); return m; };
const glowBox = (w, h, d, col) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: col, toneMapped: false }));
export const at = (m, x, y, z, rx = 0, ry = 0, rz = 0) => { m.position.set(x, y, z); m.rotation.set(rx, ry, rz); return m; };
// 人型の骨組み(正面は+z)
export const outline = (g, col = 0x0c0c14, k = 1.06) => { g.traverse(o => { if (o.isMesh && o.geometry?.type === 'BoxGeometry' && !o.userData.ol) { const m = new THREE.Mesh(o.geometry, new THREE.MeshBasicMaterial({ color: col, side: THREE.BackSide })); m.scale.setScalar(k); m.userData.ol = true; o.add(m); } }); };
export function human(sp) {
  const g = new THREE.Group(), legH = sp.legH, bH = sp.bodyH; const hips = at(new THREE.Group(), 0, legH, 0); g.add(hips);
  const legs = [-1, 1].map(s => { const lg = at(new THREE.Group(), s * sp.legW / 2, 0, 0); hips.add(lg); lg.add(part(sp.legW, legH, sp.legD, sp.leg, { top: true })); return lg; });
  const torso = new THREE.Group(); hips.add(torso); torso.add(at(part(sp.bodyW, bH, sp.bodyD, sp.body), 0, bH / 2, 0));
  const neck = at(new THREE.Group(), 0, bH, 0); torso.add(neck); const head = at(part(sp.headS, sp.headS, sp.headD ?? sp.headS, sp.head, { res: sp.headRes ?? RES }), 0, sp.headS / 2, 0); neck.add(head);
  const arms = [-1, 1].map(s => { const ag = at(new THREE.Group(), s * (sp.bodyW / 2 + sp.armW / 2), bH - sp.armW / 2 + 0.2, 0); torso.add(ag); ag.add(part(sp.armW, sp.armH, sp.armW, sp.arm, { top: true })); return ag; });
  return { g, hips, torso, neck, head, legs, arms };
}
// ---------- 摩虎羅(八握剣異戒神将) ----------
export function mahoraga() {
  const L = ['#d9d6ec', '#d0cce6', '#e4e2f2', '#c6c2de'], LN = '#2a2440';
  const crack = (x, W, H, seed, n = 14) => { for (let k = 0; k < n; k++) { let px = Math.floor(rnd(seed + k) * W), py = Math.floor(rnd(seed + k * 3) * H); const len = 3 + Math.floor(rnd(seed + k * 7) * 8); for (let s = 0; s < len; s++) { R(x, LN, px, py); px += Math.floor(rnd(seed + k + s * 1.3) * 3) - 1; py += 1; if (px < 0 || px >= W || py >= H) break; } } };
  const c = human({ legH: 13, bodyH: 14, legW: 5, legD: 5, bodyW: 11, bodyD: 5.5, armW: 5, armH: 14, headS: 9,
    head(f, x, W, H) { mott(x, W, H, L, 41); crack(x, W, H, 5, 6);
      if (f === 'front') { R(x, LN, 6, 16, 10, 1); R(x, LN, 20, 16, 10, 1); R(x, '#1a1426', 7, 17, 8, 1); R(x, '#1a1426', 21, 17, 8, 1); R(x, LN, 14, 20, 3, 3); R(x, LN, 12, 28, 12, 1); R(x, LN, 16, 6, 4, 6); R(x, '#c8c4e0', 0, 0, W, 2); R(x, '#c8c4e0', 0, H - 2, W, 2); R(x, '#c8c4e0', 0, 0, 2, H); R(x, '#c8c4e0', W - 2, 0, 2, H); }
      else if (f === 'back') { mott(x, W, H * 0.45, ['#f4f4f8', '#e8e8f0'], 9); R(x, '#e8903a', W / 2 - 2, 0, 4, H * 0.5); R(x, '#c8c4e0', 0, 0, W, 2); R(x, '#c8c4e0', 0, H - 2, W, 2); } else { R(x, '#c8c4e0', 0, 0, W, 2); R(x, '#c8c4e0', 0, H - 2, W, 2); } },
    body(f, x, W, H) { mott(x, W, H, L, 42);
      if (f === 'front') { R(x, LN, 21, 0, 2, 14); R(x, LN, 10, 4, 5, 1); R(x, LN, 28, 6, 6, 1); R(x, LN, 6, 10, 8, 1); for (let r = 0; r < 4; r++) { R(x, LN, 14, 26 + r * 8, 16, 1); R(x, LN, 21, 24 + r * 8, 2, 8); } R(x, LN, 12, 18, 20, 1); R(x, '#3a3040', 0, 44, W, 12); R(x, '#8a7a5a', 0, 44, W, 3); }
      else { crack(x, W, H, 6, 12); R(x, '#3a3040', 0, 44, W, 12); R(x, '#8a7a5a', 0, 44, W, 3); } },
    arm(f, x, W, H) { mott(x, W, H, L, 43); crack(x, W, H, 7, 8); R(x, LN, 2, 12, W - 4, 1); R(x, LN, 2, 22, W - 4, 1); R(x, '#e8e4dc', 0, 36, W, 20); for (let r = 0; r < 5; r++) R(x, '#a8a4a0', 0, 38 + r * 4, W, 1); },
    leg(f, x, W, H) { mott(x, W, H, L, 44); crack(x, W, H, 8, 8); R(x, '#3a3040', 0, 0, W, 16); R(x, '#e8e4dc', 0, 36, W, 16); for (let r = 0; r < 4; r++) R(x, '#a8a4a0', 0, 38 + r * 4, W, 1); R(x, '#2a2230', 0, 48, W, 4); } });
  // 頭の上の白い髪と、頭上に浮かぶ金の法輪(六角の金板が輪になる)
  const hair = solid(9.4, 2.4, 9.4, 0xf4f4f8, { emissive: 0x303038 }); at(hair, 0, 9.1, 0); c.neck.add(hair);
  const gm = new THREE.MeshLambertMaterial({ color: 0xd8b858, emissive: 0x6a5418 });
  const halo = new THREE.Group(); { const ring = new THREE.Mesh(new THREE.TorusGeometry(6.2, 0.38, 6, 48), gm); halo.add(ring); const ring2 = new THREE.Mesh(new THREE.TorusGeometry(3.6, 0.28, 6, 36), gm); halo.add(ring2); const hub = new THREE.Mesh(new THREE.CylinderGeometry(1.3, 1.3, 0.8, 8), gm); hub.rotation.x = PI / 2; halo.add(hub);
    for (let i = 0; i < 8; i++) { const a = (i / 8) * PI * 2; const sp = solid(6.2, 0.4, 0.4, 0xd8b858, { emissive: 0x6a5418 }); at(sp, Math.cos(a) * 3.1, Math.sin(a) * 3.1, 0, 0, 0, a); halo.add(sp); const nb = solid(1.5, 1.5, 1.5, 0xe8d078, { emissive: 0x7a6420 }); at(nb, Math.cos(a) * 7.4, Math.sin(a) * 7.4, 0, 0, 0, a + PI / 4); halo.add(nb); const st = solid(1.6, 0.35, 0.35, 0xd8b858, { emissive: 0x6a5418 }); at(st, Math.cos(a) * 6.7, Math.sin(a) * 6.7, 0, 0, 0, a); halo.add(st); } }
  const holder = new THREE.Group(); holder.add(halo); at(holder, 0, 11.5, -3.4, -0.32, 0, 0); c.neck.add(holder);
  // 3本の角(白紫のとがった角)
  [[0, 3.6, 0, 0], [-2.6, 2.6, -0.5, 0.55], [2.6, 2.6, -0.5, -0.55]].forEach(([x, h, z, rz], i) => { const hn = new THREE.Mesh(new THREE.ConeGeometry(0.9, h + 1.6, 4), new THREE.MeshLambertMaterial({ color: 0xe8e6f6, emissive: 0x504e68 })); at(hn, x, 10.5 + (h + 1.6) / 2 - 0.5, z, 0, 0.7, rz); c.neck.add(hn); });
  // 青く光る目と、首にかかる鎖
  [-1, 1].forEach(sg => { const ey = new THREE.Mesh(BOXB, new THREE.MeshBasicMaterial({ color: 0x70b8ff, toneMapped: false })); ey.scale.set(2.2, 0.9, 0.3); at(ey, sg * 2.0, 5.2, 4.62, 0, 0, sg * -0.25); c.neck.add(ey); });
  for (let i = 0; i < 11; i++) { const u = i / 10; const ch = solid(0.9, 0.55, 0.55, 0xc8ccd8, { emissive: 0x30323c }); at(ch, -4.6 + u * 9.2, 13.4 - 2.2 * Math.sin(u * PI), 3.0, 0, 0, (u - 0.5) * 0.9); c.torso.add(ch); }
  // 肩から横へ長く伸びる細い腕(黒い点線つき)と、背中の細い腕
  [-1, 1].forEach(s => { for (let k = 0; k < 3; k++) { const w = solid(17 - k * 1.5, 0.7, 2.6 - k * 0.5, k === 1 ? 0xaaa2d8 : 0x9a92c8, { emissive: 0x141228 }); at(w, s * (13.5 - k * 0.5), 12.4 + k * 1.3, -0.6 - k * 1.2, 0, s * -0.12 * k, s * (0.05 + k * 0.05)); c.torso.add(w); for (let t = 0; t < 9; t++) { const st = solid(0.4, 0.1, 1.0, 0x101018); at(st, s * (6 + t * 1.8 - k), 12.4 + k * 1.3 + 0.4, -0.6 - k * 1.2); c.torso.add(st); } } });
  for (let i = 0; i < 6; i++) { const a = -1.2 + i * 0.48; const th = solid(0.9, 15, 0.9, 0x8e86c0, { top: true }); at(th, Math.sin(a) * 4.5, 11 + Math.cos(a) * 1.2, -3.8, 0.25, 0, -a * 0.9); c.torso.add(th); }
  c.g.userData.rig = c; c.g.userData.halo = halo; return c.g;
}
// ---------- 万象(ピンクの象・赤い布と金の模様) ----------
export function banshou() {
  const g = new THREE.Group(); const PK = ['#f0b6c0', '#eaaeb8', '#f4bcc6', '#e8a8b4'], GD = '#d8b030';
  const bodyP = (f, x, W, H) => { mott(x, W, H, PK, 61); if (f === 'left' || f === 'right') { R(x, GD, W * 0.3, H * 0.3, W * 0.4, 1); R(x, GD, W * 0.3, H * 0.7, W * 0.4, 1); for (let a = 0; a < 16; a++) { const px = W / 2 + Math.round(Math.cos(a / 16 * PI * 2) * 12), py = H / 2 + Math.round(Math.sin(a / 16 * PI * 2) * 12); R(x, GD, px, py, 2, 2); } R(x, GD, W / 2 - 1, H / 2 - 8, 2, 16); R(x, GD, W / 2 - 8, H / 2 - 1, 16, 2); } if (f === 'top') { R(x, '#c01820', 0, 0, W, H * 0.45); } };
  const body = part(16, 10, 9, bodyP, { res: 4 }); at(body, 0, 11, 0); g.add(body); const blanket = solid(16.6, 0.8, 9.6, 0xc01820); at(blanket, 0, 16.2, -0.4); g.add(blanket); const bl2 = solid(0.8, 5, 9.8, 0xc01820); [-1, 1].forEach(s => { const b = bl2.clone(); at(b, s * 8.4, 13.6, 0); g.add(b); });
  const legP = (f, x, W, H) => { mott(x, W, H, PK, 62); for (const y0 of [Math.floor(H * 0.35), Math.floor(H * 0.55), Math.floor(H * 0.75)]) { R(x, GD, 0, y0, W, 2); } R(x, '#d8d4d0', 0, H - 6, W, 6); };
  [[-5.5, -3], [5.5, -3], [-5.5, 3.2], [5.5, 3.2]].forEach(([x, z]) => { const l = part(4.2, 7, 4.2, legP, { top: true }); at(l, x, 7, z * 1.5); g.add(l); });
  const headP = (f, x, W, H) => { mott(x, W, H, PK, 63); if (f === 'front') { R(x, '#c01820', 0, 0, W, 10); R(x, GD, W / 2 - 1, 0, 2, 30); for (let k = 0; k < 4; k++) R(x, GD, 4 + k * 3, 12 + k, 2, 2); R(x, '#16161e', 5, 18, 3, 3); R(x, '#16161e', W - 8, 18, 3, 3); } if (f === 'left' || f === 'right') { R(x, '#16161e', W * 0.55, 18, 3, 3); } };
  const head = part(8.5, 8.5, 7, headP, { res: 4 }); at(head, 0, 12, 8.8); g.add(head);
  for (let i = 0; i < 4; i++) { const t = solid(3 - i * 0.3, 3 - i * 0.3, 3, 0xf0b6c0); at(t, 0, 9.6 - i * 2.4, 12.6 + i * 0.6, 0.35 * i); g.add(t); const gb = solid(3.1 - i * 0.3, 0.4, 3.1, 0xd8b030); at(gb, 0, 9.6 - i * 2.4, 12.6 + i * 0.6); g.add(gb); }
  [-1, 1].forEach(s => { const tk = solid(0.9, 0.9, 5, 0xf2eee8); at(tk, s * 2.6, 8.4, 12.6, 0.25); g.add(tk); const ear = solid(1.2, 7, 6, 0xf0b6c0); at(ear, s * 5.8, 13.4, 7.4, 0, s * -0.5, s * 0.1); g.add(ear); const er = solid(1.3, 7.1, 1.2, 0xc01820); at(er, s * 5.8, 13.4, 5.6, 0, s * -0.5, s * 0.1); g.add(er); });
  const tail = solid(0.9, 6, 0.9, 0xe8a8b4, { top: true }); at(tail, 0, 15, -9.2, 0.2); g.add(tail);
  return g;
}
// ---------- 玉犬(渾): 黒い犬・白い足先・赤い目・逆立つ毛 ----------
export function tamainu() {
  const g = new THREE.Group(); const BK = ['#2a2a36', '#323240', '#24242e', '#3a3a4a'];
  const bP = (f, x, W, H) => { mott(x, W, H, BK, 71); };
  const body = part(5.2, 5.6, 11, bP, { res: 4 }); at(body, 0, 8.2, 0); g.add(body);
  const legP = (f, x, W, H) => { mott(x, W, H, BK, 72); R(x, '#f0eef4', 0, H * 0.62, W, H * 0.38); R(x, '#c8c4d0', 0, H * 0.62, W, 1); };
  [[-1.8, -4], [1.8, -4], [-1.8, 4], [1.8, 4]].forEach(([x, z]) => { const l = part(2.2, 6.2, 2.4, legP, { top: true }); at(l, x, 6.2, z); g.add(l); for (let t = 0; t < 3; t++) { const cl = solid(0.4, 0.4, 1.1, 0xffffff); at(cl, x + (t - 1) * 0.7, 0.3, z + 1.7); g.add(cl); } });
  const hP = (f, x, W, H) => { mott(x, W, H, BK, 73); if (f === 'front') { R(x, '#60a8ff', 2, 7, 6, 4); R(x, '#60a8ff', W - 8, 7, 6, 4); R(x, '#ffd8d8', 3, 7, 2, 1); R(x, '#ffd8d8', W - 7, 7, 2, 1); R(x, '#0a0a10', 2, 6, 6, 1); R(x, '#0a0a10', W - 8, 6, 6, 1); R(x, '#14141a', 4, 2, 4, 3); R(x, '#14141a', W - 8, 2, 4, 3); } };
  const head = part(5.2, 5.2, 5, hP, { res: 4 }); at(head, 0, 11, 7.4); g.add(head); const snout = solid(2.2, 2.2, 4.2, 0x2a2a36); at(snout, 0, 9.8, 11.2); g.add(snout); const jaw = solid(2.0, 0.9, 3.6, 0xa01028); at(jaw, 0, 8.6, 11); g.add(jaw); for (let t = 0; t < 4; t++) { const tt = solid(0.35, 0.8, 0.35, 0xffffff); at(tt, -0.9 + t * 0.6, 9.2, 13); g.add(tt); const tb = solid(0.35, 0.8, 0.35, 0xffffff); at(tb, -0.9 + t * 0.6, 9.9, 13); g.add(tb); }
  [-1, 1].forEach(sg => { const ey = new THREE.Mesh(BOXB, new THREE.MeshBasicMaterial({ color: 0x70b8ff, toneMapped: false })); ey.scale.set(1.4, 0.7, 0.2); at(ey, sg * 1.5, 11.5, 9.95, 0, 0, sg * -0.3); g.add(ey); });
  const nose = solid(1.0, 0.8, 0.8, 0x000000); at(nose, 0, 10.8, 13.4); g.add(nose); [-1, 1].forEach(s => { const e = new THREE.Mesh(new THREE.ConeGeometry(0.9, 2.6, 4), new THREE.MeshLambertMaterial({ color: 0x2a2a36 })); at(e, s * 2.0, 14.4, 7, 0, 0.7, s * 0.25); g.add(e); });
  const tail = solid(1.6, 1.6, 8, 0x2a2a36); at(tail, 0, 9.4, -8.6, -0.35); g.add(tail);
  const fur = new THREE.MeshLambertMaterial({ color: 0x0c0c12 }); for (let i = 0; i < 26; i++) { const sp = solid(0.35, 2.6 + rnd(i) * 1.6, 0.35, 0x1a1a24); at(sp, (rnd(i * 3) - 0.5) * 4, 11.3 + rnd(i) * 0.6, -5 + i * 0.38, 0.5 + (rnd(i) - .5) * 0.4, 0, (rnd(i * 5) - .5) * 0.5); g.add(sp); }
  for (let i = 0; i < 10; i++) { const sp = solid(0.3, 2.2, 0.3, 0x0c0c12); at(sp, (rnd(i * 7) - 0.5) * 2.4, 8.8, -9.6 - i * 0.2, 1.1 + rnd(i) * 0.5, 0, (rnd(i) - .5) * 0.8); g.add(sp); }
  return g;
}
// ---------- 蝦蟇: 緑のカエル・腹の円盤の模様 ----------
export function gama() {
  const g = new THREE.Group(); const GR = ['#8cc46a', '#84bc62', '#94cc72', '#7ab458'];
  const bP = (f, x, W, H) => { mott(x, W, H, GR, 81); if (f === 'front') { for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const d = Math.hypot(i - W / 2, j - H * 0.6); if (d < 9) R(x, '#d8e8c8', i, j); if (Math.abs(d - 9) < 1) R(x, '#3a5a3a', i, j); } R(x, '#3a5a3a', W / 2 - 1, H * 0.6 - 8, 2, 16); R(x, '#3a5a3a', W / 2 - 8, H * 0.6 - 1, 16, 2); } if (f === 'top') mott(x, W, H, ['#6ea850', '#78b058'], 82); };
  const body = part(10, 7, 9, bP, { res: 4 }); at(body, 0, 6.5, 0); g.add(body);
  const hP = (f, x, W, H) => { mott(x, W, H, GR, 83); if (f === 'front') { R(x, '#a82030', 4, 24, W - 8, 2); R(x, '#3a5a3a', 6, 14, 2, 2); R(x, '#3a5a3a', W - 8, 14, 2, 2); R(x, '#e8f0d8', 14, 26, 6, 2); } };
  const head = part(10, 5, 6, hP, { res: 4 }); at(head, 0, 8.6, 6.6); g.add(head);
  [-1, 1].forEach(s => { const eye = solid(3.4, 3.4, 3.4, 0x8cc46a); at(eye, s * 3, 11.9, 6.2); g.add(eye); const w = solid(2.4, 2.4, 0.4, 0xf4f4e8); at(w, s * 3, 11.9, 8); g.add(w); const pu = solid(1, 1.6, 0.4, 0x101010); at(pu, s * 3, 11.9, 8.2); g.add(pu); });
  [-1, 1].forEach(s => { const f1 = solid(2.4, 5, 2.4, 0x84bc62, { top: true }); at(f1, s * 3.6, 5, 7.4, -0.2); g.add(f1); [0, 1, 2].forEach(t => { const fn = solid(0.7, 0.6, 1.8, 0x6ea850); at(fn, s * 3.6 + (t - 1) * 0.9, 0.3, 9.4); g.add(fn); });
    const th = solid(3.4, 5, 6, 0x7ab458); at(th, s * 6.4, 5.2, -1.8, 0, 0, s * 0.2); g.add(th); const sh = solid(2.4, 2.4, 7, 0x84bc62); at(sh, s * 7, 2, 0.6); g.add(sh); const ft = solid(4, 0.8, 4, 0x6ea850); at(ft, s * 7, 0.4, 5); g.add(ft); });
  return g;
}
// ---------- 脱兎: 白いウサギ(赤い目) ----------
export function datto() {
  const g = new THREE.Group(); const W_ = ['#f6f6f8', '#eeeef2', '#fafafc', '#e4e4ea'];
  const bP = (f, x, W, H) => { mott(x, W, H, W_, 91); if (rnd(f.length) > 0.2) { R(x, '#c8c8d0', 3, 4, 3, 2); R(x, '#c8c8d0', W - 7, H - 7, 4, 3); } };
  const body = part(5, 5, 8, bP, { res: 4 }); at(body, 0, 4.6, 0); g.add(body);
  const hP = (f, x, W, H) => { mott(x, W, H, W_, 92); if (f === 'front') { R(x, '#e02030', 3, 8, 3, 3); R(x, '#e02030', W - 6, 8, 3, 3); R(x, '#ffd0d0', 4, 8, 1, 1); R(x, '#ffd0d0', W - 5, 8, 1, 1); R(x, '#f08090', W / 2 - 2, 14, 4, 2); R(x, '#222', W / 2 - 1, 16, 2, 1); } };
  const head = part(4.2, 4, 4, hP, { res: 4 }); at(head, 0, 6.4, 5.2); g.add(head);
  [-1, 1].forEach(s => { const e = solid(1.2, 6.2, 0.9, 0xfafafc, { top: false }); at(e, s * 1.1, 10.8, 4.2, -0.3, 0, s * 0.18); g.add(e); const ei = solid(0.7, 5, 0.3, 0xf0a0b0); at(ei, s * 1.1, 10.8, 4.7, -0.3, 0, s * 0.18); g.add(ei); const fl = solid(1.6, 1.6, 4, 0xf0f0f4); at(fl, s * 1.6, 1.8, 2.6); g.add(fl); const hl = solid(1.8, 3.2, 4, 0xeeeef2); at(hl, s * 1.8, 2.2, -2.6); g.add(hl); });
  const tail = solid(1.6, 1.6, 1.6, 0xffffff); at(tail, 0, 5.4, -4.6); g.add(tail);
  return g;
}
