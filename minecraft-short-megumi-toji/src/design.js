// キャラデザイン(前・横・後ろ)。ドット絵は顔・体を高解像度(1ブロック4ドット)で描き込む。
import * as THREE from 'three';
const PI = Math.PI; const q = new URLSearchParams(location.search); const WHO = q.get('who') || 'megumi';
const rnd = s => { const x = Math.sin(s * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };
function paint(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; fn(x, w, h); const t = new THREE.CanvasTexture(c); t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.colorSpace = THREE.SRGBColorSpace; return t; }
const R = (x, c, a, b, w = 1, h = 1) => { x.fillStyle = c; x.fillRect(a, b, w, h); };
const mott = (x, W, H, cols, seed, y0 = 0, y1 = H) => { for (let j = y0; j < y1; j++) for (let i = 0; i < W; i++) R(x, cols[Math.floor(rnd(i * 3.7 + j * 9.1 + seed) * cols.length)], i, j); };
const FACES = ['left', 'right', 'top', 'bottom', 'front', 'back']; // +x,-x,+y,-y,+z,-z
const RES = 4;
function part(w, h, d, fn, { top = false, res = RES, emissive = 0 } = {}) {
  const dims = { left: [d, h], right: [d, h], top: [w, d], bottom: [w, d], front: [w, h], back: [w, h] };
  const mats = FACES.map(f => { const [fw, fh] = dims[f]; return new THREE.MeshLambertMaterial({ map: paint(fw * res, fh * res, (x, W, H) => fn(f, x, W, H)), emissive: new THREE.Color(emissive) }); });
  const g = new THREE.BoxGeometry(w, h, d); if (top) g.translate(0, -h / 2, 0); return new THREE.Mesh(g, mats);
}
const solid = (w, h, d, col, o = {}) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshLambertMaterial({ color: col, emissive: o.emissive ?? 0 })); if (o.top) m.geometry.translate(0, -h / 2, 0); return m; };
const glowBox = (w, h, d, col) => new THREE.Mesh(new THREE.BoxGeometry(w, h, d), new THREE.MeshBasicMaterial({ color: col, toneMapped: false }));
const at = (m, x, y, z, rx = 0, ry = 0, rz = 0) => { m.position.set(x, y, z); m.rotation.set(rx, ry, rz); return m; };
// 人型の骨組み(正面は+z)
function human(sp) {
  const g = new THREE.Group(), legH = sp.legH, bH = sp.bodyH; const hips = at(new THREE.Group(), 0, legH, 0); g.add(hips);
  const legs = [-1, 1].map(s => { const lg = at(new THREE.Group(), s * sp.legW / 2, 0, 0); hips.add(lg); lg.add(part(sp.legW, legH, sp.legD, sp.leg, { top: true })); return lg; });
  const torso = new THREE.Group(); hips.add(torso); torso.add(at(part(sp.bodyW, bH, sp.bodyD, sp.body), 0, bH / 2, 0));
  const neck = at(new THREE.Group(), 0, bH, 0); torso.add(neck); const head = at(part(sp.headS, sp.headS, sp.headD ?? sp.headS, sp.head, { res: sp.headRes ?? RES }), 0, sp.headS / 2, 0); neck.add(head);
  const arms = [-1, 1].map(s => { const ag = at(new THREE.Group(), s * (sp.bodyW / 2 + sp.armW / 2), bH - sp.armW / 2 + 0.2, 0); torso.add(ag); ag.add(part(sp.armW, sp.armH, sp.armW, sp.arm, { top: true })); return ag; });
  return { g, hips, torso, neck, head, legs, arms };
}
// ---------- 伏黒恵 ----------
function megumi() {
  const SK = '#f3cfae', SK2 = '#dfae8e', HAIR = ['#14141c', '#1a1a24', '#101018', '#20202c'];
  const c = human({ legH: 12, bodyH: 12, legW: 4, legD: 4, bodyW: 8, bodyD: 4, armW: 4, armH: 12, headS: 8,
    head(f, x, W, H) { R(x, SK, 0, 0, W, H);
      if (f === 'top' || f === 'back') mott(x, W, H, HAIR, 3);
      else if (f === 'left' || f === 'right') { mott(x, W, H * 0.55, HAIR, 5); R(x, HAIR[0], 0, 0, 5, H * 0.7); R(x, SK2, W * 0.45, H * 0.55, 3, 5); }
      else { // 前: 前髪のギザギザ、鋭い目、眉、鼻、口
        const hh = [11, 9, 12, 7, 10, 13, 8, 11, 6, 12, 14, 9, 7, 12, 10, 8, 8, 10, 12, 7, 9, 14, 12, 6, 10, 8, 12, 9, 7, 11, 10, 13]; for (let i = 0; i < W; i++) { mott(x, 1, hh[i], HAIR, i * 1.7); for (let j = 0; j < hh[i]; j++) R(x, HAIR[(i + j) % 4], i, j); }
        R(x, HAIR[0], 0, 0, 2, 17); R(x, HAIR[0], 30, 0, 2, 17);
        R(x, '#14141c', 6, 14, 8, 2); R(x, '#14141c', 18, 14, 8, 2); R(x, '#14141c', 12, 13, 3, 1); R(x, '#14141c', 17, 13, 3, 1);
        for (const ex of [7, 18]) { R(x, '#ffffff', ex, 16, 7, 4); R(x, '#2a4a58', ex + (ex < 12 ? 2 : 1), 16, 4, 4); R(x, '#0a1418', ex + (ex < 12 ? 3 : 2), 17, 2, 3); R(x, '#ffffff', ex + (ex < 12 ? 3 : 2), 16, 1, 1); R(x, '#14141c', ex, 15, 7, 1); R(x, SK2, ex, 20, 7, 1); }
        R(x, SK2, 15, 19, 2, 4); R(x, '#c98a70', 15, 23, 3, 1); R(x, '#b86a58', 12, 26, 8, 1); R(x, SK2, 13, 27, 6, 1); R(x, SK2, 4, 22, 2, 3); R(x, SK2, 26, 22, 2, 3); }
    },
    body(f, x, W, H) { mott(x, W, H, ['#16161e', '#1c1c26', '#14141a'], 11);
      if (f === 'front') { R(x, '#26262f', 0, 0, W, 5); R(x, '#3a3a46', 0, 5, W, 1); R(x, '#e8e6ee', 13, 0, 6, 4); R(x, '#16161e', 15, 0, 2, 3); for (let k = 0; k < 6; k++) R(x, '#d8b848', 15, 8 + k * 7, 2, 2); R(x, '#0e0e14', 16, 6, 1, 42); R(x, '#26262f', 0, 8, 1, 40); R(x, '#26262f', W - 1, 8, 1, 40); }
      else if (f === 'back') { R(x, '#26262f', 0, 0, W, 5); R(x, '#0e0e14', 15, 5, 2, 43); } else { R(x, '#26262f', 0, 0, W, 5); } },
    arm(f, x, W, H) { mott(x, W, H, ['#16161e', '#1c1c26', '#14141a'], 12); R(x, '#d8b848', 0, 32, W, 2); R(x, SK, 0, 40, W, 8); R(x, SK2, 0, 40, W, 1); R(x, '#26262f', 0, 0, W, 4); },
    leg(f, x, W, H) { mott(x, W, H, ['#16161e', '#1a1a22', '#12121a'], 13); R(x, '#0c0c12', W / 2 - 1, 8, 1, 30); R(x, '#26262f', 0, 0, W, 2); R(x, '#0a0a10', 0, 42, W, 6); R(x, '#3a3a46', 0, 42, W, 1); } });
  // ツンツンの髪(上と後ろに突き出る)
  const hairM = new THREE.MeshLambertMaterial({ color: 0x14141c, emissive: 0x050508 });
  [[-2.8, 1, -1, -0.5, 0.3], [-1.2, 1.3, -2, -0.2, 0.2], [0.6, 1.5, -2.4, 0.1, 0], [2.4, 1.2, -1.6, 0.4, -0.2], [3.2, 0.8, 0.4, 0.7, -0.3], [-3.2, 0.8, 0.8, -0.7, 0.3], [0, 1.6, 0.6, 0, 0], [1.8, 1.4, 1.4, 0.3, -0.5], [-1.8, 1.3, 1.6, -0.3, 0.5], [0, 0.9, -3.4, 0, 0.6]].forEach(([x, y, z, rz, rx]) => { const s = new THREE.Mesh(new THREE.ConeGeometry(0.9, 3.2, 4), hairM); at(s, x, 4 + y + 0.6, z, rx, 0.7, rz); c.head.add(s); });
  return c.g;
}
// ---------- 伏黒甚爾 ----------
function toji() {
  const SK = '#e6b48c', SK2 = '#c8906a', HAIR = ['#121218', '#18181f', '#0e0e14', '#1e1e28'];
  const c = human({ legH: 13, bodyH: 13, legW: 5, legD: 5, bodyW: 10, bodyD: 5, armW: 5, armH: 13, headS: 8,
    head(f, x, W, H) { R(x, SK, 0, 0, W, H);
      if (f === 'top' || f === 'back') mott(x, W, H, HAIR, 23);
      else if (f === 'left' || f === 'right') { mott(x, W, H * 0.5, HAIR, 25); R(x, SK2, W * 0.45, H * 0.55, 3, 5); }
      else { const hh = [8, 12, 7, 13, 9, 6, 12, 10, 14, 7, 11, 13, 6, 10, 12, 9, 9, 12, 7, 14, 10, 6, 12, 13, 8, 11, 7, 12, 9, 13, 10, 8]; for (let i = 0; i < W; i++) for (let j = 0; j < hh[i]; j++) R(x, HAIR[(i + j) % 4], i, j);
        R(x, HAIR[0], 0, 0, 2, 14); R(x, HAIR[0], 30, 0, 2, 14); R(x, '#14141c', 5, 13, 9, 2); R(x, '#14141c', 18, 13, 9, 2); R(x, '#14141c', 13, 12, 2, 2); R(x, '#14141c', 17, 12, 2, 2);
        for (const ex of [6, 18]) { R(x, '#ffffff', ex, 16, 8, 3); R(x, '#3a5a3a', ex + (ex < 12 ? 2 : 3), 16, 4, 3); R(x, '#0a0e0a', ex + (ex < 12 ? 3 : 4), 16, 2, 3); R(x, '#14141c', ex, 15, 8, 1); R(x, SK2, ex, 19, 8, 1); }
        R(x, SK2, 15, 19, 2, 5); R(x, '#b87a60', 14, 24, 4, 1); R(x, '#8a4a40', 11, 27, 10, 1); R(x, SK2, 12, 28, 8, 1);
        R(x, '#c06a6a', 22, 25, 1, 4); R(x, '#c06a6a', 23, 24, 1, 3); R(x, '#e09090', 22, 26, 1, 1); R(x, SK2, 6, 22, 2, 3); R(x, SK2, 24, 22, 2, 3); } },
    body(f, x, W, H) { mott(x, W, H, ['#1a1a20', '#202028', '#16161c'], 31);
      if (f === 'front') { R(x, '#2e2e38', 0, 0, W, 4); R(x, '#26262e', 4, 8, 12, 10); R(x, '#26262e', 16, 8, 12, 10); R(x, '#101016', 19, 8, 1, 10); for (let r = 0; r < 4; r++) R(x, '#101016', 8, 22 + r * 6, 16, 1); R(x, '#101016', 15, 20, 2, 26); R(x, '#d8d4cc', 0, 46, W, 2); }
      else if (f === 'back') { R(x, '#101016', 15, 0, 2, 44); R(x, '#26262e', 4, 6, 24, 14); R(x, '#d8d4cc', 0, 46, W, 2); } else R(x, '#d8d4cc', 0, 46, W, 2); },
    arm(f, x, W, H) { mott(x, W, H, ['#1a1a20', '#202028'], 32); R(x, SK, 0, 20, W, 32); R(x, SK2, 0, 22, W, 1); R(x, SK2, 0, 30, W, 1); R(x, SK2, 2, 36, W - 4, 1); R(x, '#14141a', 0, 48, W, 4); R(x, SK2, 0, 26, 2, 12); },
    leg(f, x, W, H) { mott(x, W, H, ['#e8e4dc', '#e0dcd2', '#ece8e0'], 33); R(x, '#c8c4b8', W / 2, 6, 1, 36); R(x, '#d0ccc0', 2, 14, W - 4, 1); R(x, '#c8c4b8', 3, 24, W - 6, 1); R(x, '#16161c', 0, 44, W, 8); R(x, '#3a3a44', 0, 44, W, 1); } });
  // 肩の暗い紫の布と、腰の黒い帯(結び目と垂れ)
  const cloth = solid(12.6, 2.2, 6.6, 0x3a2a5a, { emissive: 0x120a1e }); at(cloth, 0, 11.9, 0); c.torso.add(cloth); const cl2 = solid(13.4, 1.2, 7.2, 0x4a3a6a); at(cl2, 0, 10.6, 0); c.torso.add(cl2);
  const sash = solid(10.6, 2.4, 5.6, 0x0e0e14); at(sash, 0, 0.4, 0); c.hips.add(sash); [-1, 1].forEach(s => { const t = solid(1.2, 6, 0.5, 0x0e0e14); at(t, s * 1.4, -2.4, -2.9, 0.12, 0, s * 0.12); c.hips.add(t); });
  // 刀(白い刃・腰の鞘)
  const sw = new THREE.Group(); const sheath = solid(0.9, 0.9, 15, 0x14141a); const tsuba = solid(1.8, 1.8, 0.4, 0xd8b848); const hilt = solid(0.8, 0.8, 3.4, 0x2a1a1a); at(sheath, 0, 0, 8.5); at(tsuba, 0, 0, 0.6); at(hilt, 0, 0, -1.4); sw.add(sheath, tsuba, hilt); at(sw, 6.8, 0.2, 0.4, 1.75, 0, -0.05); c.hips.add(sw);
  return c.g;
}
// ---------- 摩虎羅(八握剣異戒神将) ----------
function mahoraga() {
  const L = ['#b8b0d6', '#b0a8d0', '#c0b8dc', '#a8a0c8'], LN = '#241c34';
  const crack = (x, W, H, seed, n = 14) => { for (let k = 0; k < n; k++) { let px = Math.floor(rnd(seed + k) * W), py = Math.floor(rnd(seed + k * 3) * H); const len = 3 + Math.floor(rnd(seed + k * 7) * 8); for (let s = 0; s < len; s++) { R(x, LN, px, py); px += Math.floor(rnd(seed + k + s * 1.3) * 3) - 1; py += 1; if (px < 0 || px >= W || py >= H) break; } } };
  const c = human({ legH: 13, bodyH: 14, legW: 5, legD: 5, bodyW: 11, bodyD: 5.5, armW: 5, armH: 14, headS: 9,
    head(f, x, W, H) { mott(x, W, H, L, 41); crack(x, W, H, 5, 6);
      if (f === 'front') { R(x, LN, 6, 16, 10, 1); R(x, LN, 20, 16, 10, 1); R(x, '#1a1426', 7, 17, 8, 1); R(x, '#1a1426', 21, 17, 8, 1); R(x, LN, 14, 20, 3, 3); R(x, LN, 12, 28, 12, 1); R(x, LN, 16, 6, 4, 6); R(x, '#d8b848', 0, 0, W, 2); R(x, '#d8b848', 0, H - 2, W, 2); R(x, '#d8b848', 0, 0, 2, H); R(x, '#d8b848', W - 2, 0, 2, H); }
      else if (f === 'back') { mott(x, W, H * 0.45, ['#f4f4f8', '#e8e8f0'], 9); R(x, '#e8903a', W / 2 - 2, 0, 4, H * 0.5); R(x, '#d8b848', 0, 0, W, 2); R(x, '#d8b848', 0, H - 2, W, 2); } else { R(x, '#d8b848', 0, 0, W, 2); R(x, '#d8b848', 0, H - 2, W, 2); } },
    body(f, x, W, H) { mott(x, W, H, L, 42);
      if (f === 'front') { R(x, LN, 21, 0, 2, 14); R(x, LN, 10, 4, 5, 1); R(x, LN, 28, 6, 6, 1); R(x, LN, 6, 10, 8, 1); for (let r = 0; r < 4; r++) { R(x, LN, 14, 26 + r * 8, 16, 1); R(x, LN, 21, 24 + r * 8, 2, 8); } R(x, LN, 12, 18, 20, 1); R(x, '#3a3040', 0, 44, W, 12); R(x, '#8a7a5a', 0, 44, W, 3); }
      else { crack(x, W, H, 6, 12); R(x, '#3a3040', 0, 44, W, 12); R(x, '#8a7a5a', 0, 44, W, 3); } },
    arm(f, x, W, H) { mott(x, W, H, L, 43); crack(x, W, H, 7, 8); R(x, LN, 2, 12, W - 4, 1); R(x, LN, 2, 22, W - 4, 1); R(x, '#e8e4dc', 0, 36, W, 20); for (let r = 0; r < 5; r++) R(x, '#a8a4a0', 0, 38 + r * 4, W, 1); },
    leg(f, x, W, H) { mott(x, W, H, L, 44); crack(x, W, H, 8, 8); R(x, '#3a3040', 0, 0, W, 16); R(x, '#e8e4dc', 0, 36, W, 16); for (let r = 0; r < 4; r++) R(x, '#a8a4a0', 0, 38 + r * 4, W, 1); R(x, '#2a2230', 0, 48, W, 4); } });
  // 金の縁取り(体と頭の外側に少し大きい金色の殻)
  const gold = new THREE.MeshBasicMaterial({ color: 0xd8b030, side: THREE.BackSide, toneMapped: false });
  const outline = (w, h, d, y) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w * 1.07, h * 1.04, d * 1.1), gold); m.position.y = y; return m; };
  c.torso.add(outline(11, 14, 5.5, 7)); c.neck.add(outline(9, 9, 9, 4.5)); c.arms.forEach(a => a.add(outline(5, 14, 5, -7))); c.legs.forEach(l => l.add(outline(5, 13, 5, -6.5)));
  // 頭の上の白い髪と、金の法輪(8本の取っ手)
  const hair = solid(9.4, 2.4, 9.4, 0xf4f4f8, { emissive: 0x303038 }); at(hair, 0, 9.1, 0); c.neck.add(hair);
  const halo = new THREE.Group(); const ring = new THREE.Mesh(new THREE.TorusGeometry(5.5, 0.5, 6, 40), new THREE.MeshBasicMaterial({ color: 0xe8c040, toneMapped: false })); halo.add(ring); const hub = new THREE.Mesh(new THREE.CylinderGeometry(1.4, 1.4, 0.9, 6), new THREE.MeshBasicMaterial({ color: 0xe8c040, toneMapped: false })); hub.rotation.x = PI / 2; halo.add(hub);
  for (let i = 0; i < 8; i++) { const a = (i / 8) * PI * 2; const h = glowBox(3.2, 1.7, 0.7, 0xe8c040); at(h, Math.cos(a) * 6, Math.sin(a) * 6, 0, 0, 0, a); halo.add(h); const sp = glowBox(5.2, 0.5, 0.5, 0xc8a030); at(sp, Math.cos(a) * 2.9, Math.sin(a) * 2.9, 0, 0, 0, a); halo.add(sp); } at(halo, 0, 14.5, -5.5); c.neck.add(halo);
  // 横に広がる平たい腕(剣状の板)と、背面の細い腕
  const bl = new THREE.MeshLambertMaterial({ color: 0xa8b0d8, emissive: 0x181c30 }), gr = new THREE.MeshLambertMaterial({ color: 0xb8b0c8 });
  [-1, 1].forEach(s => { for (let k = 0; k < 2; k++) { const w = solid(15 - k * 2, 1.6, 5 - k, k ? 0x7a82b0 : 0xb0b8dc, { emissive: 0x141830 }); at(w, s * (13 + k * 0.5), 12.2 + k * 2.6, -0.4 - k * 0.8, 0, 0, s * (0.12 + k * 0.1)); c.torso.add(w); for (let t = 0; t < 7; t++) { const st = solid(0.18, 0.16, 5, 0x101018); at(st, s * (7 + t * 2 - k), 12.2 + k * 2.6 + 0.9, -0.4 - k * 0.8); c.torso.add(st); } } });
  for (let i = 0; i < 6; i++) { const a = -1.2 + i * 0.48; const th = solid(1.3, 15, 1.3, 0x9a9ac0, { top: true }); at(th, Math.sin(a) * 4.5, 11 + Math.cos(a) * 1.2, -3.8, 0.25, 0, -a * 0.9); c.torso.add(th); }
  return c.g;
}
// ---------- 万象(ピンクの象・赤い布と金の模様) ----------
function banshou() {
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
function tamainu() {
  const g = new THREE.Group(); const BK = ['#2a2a36', '#323240', '#24242e', '#3a3a4a'];
  const bP = (f, x, W, H) => { mott(x, W, H, BK, 71); };
  const body = part(5.2, 5.6, 11, bP, { res: 4 }); at(body, 0, 8.2, 0); g.add(body);
  const legP = (f, x, W, H) => { mott(x, W, H, BK, 72); R(x, '#f0eef4', 0, H * 0.62, W, H * 0.38); R(x, '#c8c4d0', 0, H * 0.62, W, 1); };
  [[-1.8, -4], [1.8, -4], [-1.8, 4], [1.8, 4]].forEach(([x, z]) => { const l = part(2.2, 6.2, 2.4, legP, { top: true }); at(l, x, 6.2, z); g.add(l); for (let t = 0; t < 3; t++) { const cl = solid(0.4, 0.4, 1.1, 0xffffff); at(cl, x + (t - 1) * 0.7, 0.3, z + 1.7); g.add(cl); } });
  const hP = (f, x, W, H) => { mott(x, W, H, BK, 73); if (f === 'front') { R(x, '#e02030', 2, 7, 6, 4); R(x, '#e02030', W - 8, 7, 6, 4); R(x, '#ffd8d8', 3, 7, 2, 1); R(x, '#ffd8d8', W - 7, 7, 2, 1); R(x, '#0a0a10', 2, 6, 6, 1); R(x, '#0a0a10', W - 8, 6, 6, 1); R(x, '#14141a', 4, 2, 4, 3); R(x, '#14141a', W - 8, 2, 4, 3); } };
  const head = part(5.2, 5.2, 5, hP, { res: 4 }); at(head, 0, 11, 7.4); g.add(head); const snout = solid(2.2, 2.2, 4.2, 0x2a2a36); at(snout, 0, 9.8, 11.2); g.add(snout); const jaw = solid(2.0, 0.9, 3.6, 0xa01028); at(jaw, 0, 8.6, 11); g.add(jaw); for (let t = 0; t < 4; t++) { const tt = solid(0.35, 0.8, 0.35, 0xffffff); at(tt, -0.9 + t * 0.6, 9.2, 13); g.add(tt); const tb = solid(0.35, 0.8, 0.35, 0xffffff); at(tb, -0.9 + t * 0.6, 9.9, 13); g.add(tb); }
  const nose = solid(1.0, 0.8, 0.8, 0x000000); at(nose, 0, 10.8, 13.4); g.add(nose); [-1, 1].forEach(s => { const e = new THREE.Mesh(new THREE.ConeGeometry(0.9, 2.6, 4), new THREE.MeshLambertMaterial({ color: 0x2a2a36 })); at(e, s * 2.0, 14.4, 7, 0, 0.7, s * 0.25); g.add(e); });
  const tail = solid(1.6, 1.6, 8, 0x2a2a36); at(tail, 0, 9.4, -8.6, -0.35); g.add(tail);
  const fur = new THREE.MeshLambertMaterial({ color: 0x0c0c12 }); for (let i = 0; i < 26; i++) { const sp = solid(0.35, 2.6 + rnd(i) * 1.6, 0.35, 0x1a1a24); at(sp, (rnd(i * 3) - 0.5) * 4, 11.3 + rnd(i) * 0.6, -5 + i * 0.38, 0.5 + (rnd(i) - .5) * 0.4, 0, (rnd(i * 5) - .5) * 0.5); g.add(sp); }
  for (let i = 0; i < 10; i++) { const sp = solid(0.3, 2.2, 0.3, 0x0c0c12); at(sp, (rnd(i * 7) - 0.5) * 2.4, 8.8, -9.6 - i * 0.2, 1.1 + rnd(i) * 0.5, 0, (rnd(i) - .5) * 0.8); g.add(sp); }
  return g;
}
// ---------- 蝦蟇: 緑のカエル・腹の円盤の模様 ----------
function gama() {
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
function datto() {
  const g = new THREE.Group(); const W_ = ['#f6f6f8', '#eeeef2', '#fafafc', '#e4e4ea'];
  const bP = (f, x, W, H) => { mott(x, W, H, W_, 91); if (rnd(f.length) > 0.2) { R(x, '#c8c8d0', 3, 4, 3, 2); R(x, '#c8c8d0', W - 7, H - 7, 4, 3); } };
  const body = part(5, 5, 8, bP, { res: 4 }); at(body, 0, 4.6, 0); g.add(body);
  const hP = (f, x, W, H) => { mott(x, W, H, W_, 92); if (f === 'front') { R(x, '#e02030', 3, 8, 3, 3); R(x, '#e02030', W - 6, 8, 3, 3); R(x, '#ffd0d0', 4, 8, 1, 1); R(x, '#ffd0d0', W - 5, 8, 1, 1); R(x, '#f08090', W / 2 - 2, 14, 4, 2); R(x, '#222', W / 2 - 1, 16, 2, 1); } };
  const head = part(4.2, 4, 4, hP, { res: 4 }); at(head, 0, 6.4, 5.2); g.add(head);
  [-1, 1].forEach(s => { const e = solid(1.2, 6.2, 0.9, 0xfafafc, { top: false }); at(e, s * 1.1, 10.8, 4.2, -0.3, 0, s * 0.18); g.add(e); const ei = solid(0.7, 5, 0.3, 0xf0a0b0); at(ei, s * 1.1, 10.8, 4.7, -0.3, 0, s * 0.18); g.add(ei); const fl = solid(1.6, 1.6, 4, 0xf0f0f4); at(fl, s * 1.6, 1.8, 2.6); g.add(fl); const hl = solid(1.8, 3.2, 4, 0xeeeef2); at(hl, s * 1.8, 2.2, -2.6); g.add(hl); });
  const tail = solid(1.6, 1.6, 1.6, 0xffffff); at(tail, 0, 5.4, -4.6); g.add(tail);
  return g;
}
const BUILD = { megumi, toji, mahoraga, banshou, tamainu, gama, datto };
const NAME = { megumi: '伏黒恵', toji: '伏黒甚爾', mahoraga: '摩虎羅(八握剣異戒神将)', banshou: '万象', tamainu: '玉犬(渾)', gama: '蝦蟇', datto: '脱兎' };
// ---------- 描画(前・横・後ろ) ----------
const VW = 640, VH = 900, SW = VW * 3, SH = VH + 80;
const renderer = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); renderer.setSize(VW, VH, false);
const scene = new THREE.Scene(); scene.background = new THREE.Color(0x3a4058); scene.add(new THREE.HemisphereLight(0xe8ecff, 0x60587a, 2.4));
const key = new THREE.DirectionalLight(0xffffff, 2.0); key.position.set(6, 10, 14); scene.add(key); const rim = new THREE.DirectionalLight(0x88a0ff, 0.8); rim.position.set(-8, 6, -10); scene.add(rim);
const floor = new THREE.Mesh(new THREE.CircleGeometry(30, 40), new THREE.MeshBasicMaterial({ color: 0x2a2e40 })); floor.rotation.x = -PI / 2; floor.position.y = -0.02; scene.add(floor);
const model = BUILD[WHO](); scene.add(model); const box = new THREE.Box3().setFromObject(model); const size = box.getSize(new THREE.Vector3()), ctr = box.getCenter(new THREE.Vector3());
const out = document.createElement('canvas'); out.width = SW; out.height = SH; document.body.appendChild(out); const o = out.getContext('2d');
o.fillStyle = '#1c2030'; o.fillRect(0, 0, SW, SH);
const views = [['前', new THREE.Vector3(0, 0, 1)], ['横', new THREE.Vector3(1, 0, 0)], ['後ろ', new THREE.Vector3(0, 0, -1)]];
const span = Math.max(size.y * 1.12, (size.x > size.z ? size.x : size.z) * 1.25) ; const asp = VW / VH;
views.forEach(([label, dir], i) => { const wv = dir.x ? size.z : size.x; const half = Math.max(size.y * 0.56, wv * 0.54 / asp); const cam = new THREE.OrthographicCamera(-half * asp, half * asp, half, -half, 0.1, 200);
  cam.position.copy(ctr).addScaledVector(dir, 60); cam.position.y = ctr.y; cam.lookAt(ctr); renderer.render(scene, cam); o.drawImage(renderer.domElement, i * VW, 80);
  o.fillStyle = '#ffffff'; o.font = '700 38px "IPAGothic", sans-serif'; o.textAlign = 'center'; o.fillText(label, i * VW + VW / 2, 66); });
o.fillStyle = '#ffd860'; o.font = '800 44px "IPAGothic", sans-serif'; o.textAlign = 'left'; o.fillText(NAME[WHO], 24, 48);
window.READY = true; window.sheet = () => out.toDataURL('image/png');
