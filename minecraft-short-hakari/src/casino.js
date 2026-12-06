// 坐殺博徒の領域: 夜のカジノ(スロット筐体の壁・ネオンの床・巨大な7)
import * as THREE from 'three';
import { skyMesh } from './world.js';
const PI = Math.PI;
const BOX = new THREE.BoxGeometry(1, 1, 1);
const bas = (c, o = {}) => new THREE.MeshBasicMaterial({ color: c, toneMapped: false, ...o });
function cv(w, h, fn) { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d'); x.imageSmoothingEnabled = false; fn(x, w, h); const t = new THREE.CanvasTexture(c); t.magFilter = THREE.NearestFilter; t.minFilter = THREE.NearestFilter; t.colorSpace = THREE.SRGBColorSpace; t.wrapS = t.wrapT = THREE.RepeatWrapping; return t; }
// 図柄(7・BAR・さくらんぼ・ベル・スイカ)を縦に並べたリール
const SYM = 8; // 1図柄 = 64px
function drawSeven(x, cx, cy, s, col, out) { x.fillStyle = out; x.fillRect(cx - s * 0.46, cy - s * 0.5, s * 0.92, s * 0.22); for (let k = 0; k < 6; k++) x.fillRect(cx + s * 0.34 - k * s * 0.1 - s * 0.14, cy - s * 0.3 + k * s * 0.13, s * 0.28, s * 0.14);
  x.fillStyle = col; x.fillRect(cx - s * 0.38, cy - s * 0.44, s * 0.76, s * 0.14); for (let k = 0; k < 6; k++) x.fillRect(cx + s * 0.34 - k * s * 0.1 - s * 0.08, cy - s * 0.3 + k * s * 0.13 + 0.01 * s, s * 0.16, s * 0.12); }
export function reelTexture() {
  return cv(64, 64 * SYM, (x, w, h) => { x.fillStyle = '#fff6e0'; x.fillRect(0, 0, w, h);
    for (let i = 0; i < SYM; i++) { const cy = i * 64 + 32; x.fillStyle = i % 2 ? '#fff0d0' : '#fff6e0'; x.fillRect(0, i * 64, 64, 64);
      if (i === 0 || i === 4) drawSeven(x, 32, cy, 52, i === 0 ? '#ff2030' : '#ffc020', '#601010');
      else if (i === 1) { x.fillStyle = '#101010'; x.fillRect(6, cy - 12, 52, 24); x.fillStyle = '#ffd040'; x.fillRect(10, cy - 8, 44, 16); x.fillStyle = '#101010'; x.fillRect(16, cy - 3, 32, 6); }
      else if (i === 2) { x.fillStyle = '#e02040'; x.fillRect(14, cy - 2, 14, 14); x.fillRect(34, cy + 2, 14, 14); x.fillStyle = '#30a040'; x.fillRect(26, cy - 18, 6, 18); x.fillRect(38, cy - 14, 6, 14); }
      else if (i === 3) { x.fillStyle = '#e8b020'; x.fillRect(16, cy - 12, 32, 22); x.fillStyle = '#b07810'; x.fillRect(16, cy + 6, 32, 4); x.fillStyle = '#e8b020'; x.fillRect(28, cy + 10, 8, 6); }
      else if (i === 5) { x.fillStyle = '#30a040'; x.fillRect(8, cy - 14, 48, 28); x.fillStyle = '#e04050'; x.fillRect(12, cy - 10, 40, 20); x.fillStyle = '#101010'; for (let k = 0; k < 5; k++) x.fillRect(16 + k * 8, cy - 4 + (k % 2) * 6, 3, 3); }
      else { drawSeven(x, 32, cy, 52, '#ff2030', '#601010'); } } });
}
export function buildCasino(scene) {
  const g = new THREE.Group(); g.visible = false; scene.add(g); const A = { reels: [], lights: [] };
  const sky = skyMesh(0x06000e, 0x2a0a40, true); g.add(sky); A.sky = sky;
  // 床: 黒+ネオンの格子(にじむ光)
  const fl = new THREE.Mesh(new THREE.PlaneGeometry(260, 260), new THREE.MeshLambertMaterial({ color: 0x07030d })); fl.rotation.x = -PI / 2; g.add(fl);
  for (let i = -30; i <= 30; i++) for (const ax of [0, 1]) { const m = new THREE.Mesh(BOX, bas(i % 2 ? 0xff2ad0 : 0x2ad8ff)); m.scale.set(ax ? 0.07 : 240, 0.03, ax ? 240 : 0.07); m.position.set(ax ? i * 4 : 0, 0.02, ax ? 0 : i * 4); g.add(m); }
  // 中央の円(闘技場)
  for (let r = 0; r < 3; r++) { const m = new THREE.Mesh(new THREE.RingGeometry(21 + r * 1.2, 21.4 + r * 1.2, 80), bas([0xffc020, 0xff2ad0, 0x2ad8ff][r], { side: THREE.DoubleSide })); m.rotation.x = -PI / 2; m.position.y = 0.04; g.add(m); }
  // スロット筐体の壁
  const reelT = reelTexture(); const NCAB = 16;
  for (let k = 0; k < NCAB; k++) { const a = (k / NCAB) * PI * 2, R = 40; const cab = new THREE.Group(); cab.position.set(Math.cos(a) * R, 0, Math.sin(a) * R); cab.lookAt(0, 0, 0); g.add(cab);
    const body = new THREE.Mesh(BOX, new THREE.MeshLambertMaterial({ color: 0x1a0830, emissive: 0x14041e })); body.scale.set(13, 30, 6); body.position.y = 15; cab.add(body);
    const top = new THREE.Mesh(BOX, bas(k % 2 ? 0xff2ad0 : 0xffc020)); top.scale.set(13.4, 1.4, 6.4); top.position.set(0, 30.4, 0); cab.add(top);
    const win = new THREE.Mesh(BOX, new THREE.MeshBasicMaterial({ color: 0x100418 })); win.scale.set(11, 11, 0.3); win.position.set(0, 20, 3.05); cab.add(win);
    for (let c = 0; c < 3; c++) { const t = reelT.clone(); t.needsUpdate = true; t.repeat.set(1, 1 / SYM * 3); const m = new THREE.Mesh(new THREE.PlaneGeometry(3.2, 9.6), new THREE.MeshBasicMaterial({ map: t, toneMapped: false })); m.position.set((c - 1) * 3.5, 20, 3.25); cab.add(m); A.reels.push({ t, cab: k, col: c }); }
    for (let l = 0; l < 6; l++) { const m = new THREE.Mesh(BOX, bas(l % 2 ? 0xffe060 : 0xff40d0)); m.scale.set(0.6, 0.6, 0.3); m.position.set(-5 + l * 2, 26.4, 3.25); cab.add(m); A.lights.push({ m, ph: l + k }); }
    const base = new THREE.Mesh(BOX, bas(0x2a0a48)); base.scale.set(13, 1.5, 6.6); base.position.y = 0.75; cab.add(base); }
  // 巨大な7(奥)
  A.sevens = []; for (let i = 0; i < 3; i++) { const s = new THREE.Group(); const col = i === 1 ? 0xffc020 : 0xff2030; const bar = new THREE.Mesh(BOX, bas(col)); bar.scale.set(5, 1.1, 0.8); bar.position.set(0, 2.6, 0); s.add(bar);
    const st = new THREE.Mesh(BOX, bas(col)); st.scale.set(1.2, 6, 0.8); st.position.set(0.9, 0, 0); st.rotation.z = 0.45; s.add(st); s.position.set((i - 1) * 9, 22, -28); g.add(s); A.sevens.push(s); }
  // ネオンのリング
  A.rings = []; for (let i = 0; i < 4; i++) { const m = new THREE.Mesh(new THREE.TorusGeometry(26 + i * 6, 0.25, 6, 64), bas([0xff2ad0, 0x2ad8ff, 0xffc020, 0xff2ad0][i])); m.rotation.x = PI / 2; m.position.y = 8 + i * 9; g.add(m); A.rings.push(m); }
  A.g = g; A.fog = [0x12041e, 40, 180]; A.hemi = [0xc060ff, 0x200830, 1.1];
  // リールの目標位置: 図柄番号(0=赤7)
  A.update = (t, tvid, stops) => { A.sky.material.uniforms.time.value = tvid;
    A.reels.forEach((r, i) => { if (r.col < stops) { r.t.offset.y = 0.75; return; } const pos = (tvid * (3.5 + (i % 3) * 1.1) + i * 0.37) % SYM; r.t.offset.y = pos / SYM; });
    A.lights.forEach(l => (l.m.visible = Math.sin(tvid * 14 + l.ph * 1.7) > 0)); A.sevens.forEach((s, i) => { s.rotation.y = Math.sin(tvid * 1.5 + i) * 0.4; });
    A.rings.forEach((m, i) => { m.rotation.z = tvid * (0.3 + i * 0.1) * (i % 2 ? 1 : -1); }); };
  return A;
}
