// イタチが先生に幻術（POV・一人称）の3D
import { THREE, scene, camera, hemi, sun, toon, basic, mesh, box, ball, cyl, plane, clamp, lerp, eOut, eIn, eInOut, prog, hash, V, anchor, eye, makeArms, arms, setHand, makePerson, finish, OUTLINE } from './common3d.js';
const T = window.T, DURATION = window.DURATION;
makeArms(0x22252e);   // 黒っぽい制服の袖

const E0 = V(0, 1.22, 0.32);
const PS = 0.24, PD = -0.8;               // 先生を見る角度 / 机を見る角度
const PDESK = V(0, 0.79, -0.12);          // 机の上の用紙
const PRAISE = V(0.06, 1.3, -0.72);       // 先生が持ち上げている用紙
const PW = 0.3, PH = 0.42;

// ---------- 教室 ----------
const room = new THREE.Group(); scene.add(room);
const floor = plane(14, 14, 0xc9a77c); floor.rotation.x = -Math.PI / 2; room.add(floor);
const walls = new THREE.Group(); room.add(walls);
{
  const fw = plane(8, 3.2, 0xf1e6cf); fw.position.set(0, 1.6, -4.2); walls.add(fw);
  const bb = box(3.4, 1.2, 0.05, 0x2f5d50); bb.position.set(-0.6, 1.7, -4.15); walls.add(bb);
  const bw = plane(8, 3.2, 0xf1e6cf); bw.position.set(0, 1.6, 3.2); bw.rotation.y = Math.PI; walls.add(bw);
  for (const s of [-1, 1]) {
    const w = plane(8, 3.2, 0xf6ecd8); w.position.set(s * 3.2, 1.6, -0.5); w.rotation.y = -s * Math.PI / 2; walls.add(w);
    for (let i = 0; i < 3; i++) { const wi = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.0), basic(0xbde0fe)); wi.position.set(s * 3.19, 1.7, -2.6 + i * 1.8); wi.rotation.y = -s * Math.PI / 2; walls.add(wi); }
  }
  const ce = plane(8, 8, 0xfaf6ee); ce.position.set(0, 3.2, -0.5); ce.rotation.x = Math.PI / 2; walls.add(ce);
}
// 時計（秒針が動く）
const CLOCK = V(1.6, 2.45, -4.12);
const clock = new THREE.Group(); clock.position.copy(CLOCK); walls.add(clock);
const faceTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d');
  g.fillStyle = '#fff'; g.beginPath(); g.arc(128, 128, 124, 0, 7); g.fill(); g.fillStyle = '#222'; g.font = 'bold 30px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle';
  for (let i = 1; i <= 12; i++) { const a = i / 12 * Math.PI * 2; g.fillText(String(i), 128 + Math.sin(a) * 98, 128 - Math.cos(a) * 98); }
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx; })();
{ const rim = cyl(0.42, 0.42, 0.05, 0x343a40); rim.rotation.x = Math.PI / 2; clock.add(rim);
  const face = new THREE.Mesh(new THREE.CircleGeometry(0.39, 48), toon(0xffffff, { map: faceTex })); face.position.z = 0.03; clock.add(face); }
const clockHand = (w, h, c, z, back = 0) => { const g = new THREE.BoxGeometry(w, h, 0.01); g.translate(0, h / 2 - back, 0); const m = new THREE.Mesh(g, basic(c)); m.position.z = z; clock.add(m); return m; };
const hourH = clockHand(0.025, 0.2, 0x212529, 0.04), minH = clockHand(0.018, 0.3, 0x212529, 0.045), secH = clockHand(0.008, 0.33, 0xe03131, 0.05, 0.05);

// 机
function desk(x, z){
  const g = new THREE.Group(); g.position.set(x, 0, z);
  const top = box(0.7, 0.04, 0.5, 0xd4a373); top.position.y = 0.75; g.add(top);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const l = cyl(0.015, 0.015, 0.74, 0x868e96); l.position.set(sx * 0.31, 0.37, sz * 0.21); g.add(l); }
  return g;
}
const desks = new THREE.Group(); scene.add(desks);
desks.add(desk(0, -0.15));
const mates = new THREE.Group(); scene.add(mates);
[[-1.3, -0.15], [1.3, -0.15], [-1.3, -1.9], [1.3, -1.9], [-1.3, 1.5], [1.3, 1.5]].forEach(([x, z], i) => {
  desks.add(desk(x, z));
  const p = makePerson({ shirt: 0x22252e, pants: 0x343a40, hair: [0x2b2118, 0x5c3d2e, 0x1b1b22, 0xa0522d][i % 4], scale: 0.72 });
  p.position.set(x, -0.25, z + 0.38); p.rotation.y = Math.PI; mates.add(p);
});
// 先生（大人：頭を小さめ、メガネとネクタイ）
const teacher = makePerson({ shirt: 0x6c757d, pants: 0x343a40, hair: 0x3b2f2a, scale: 0.92 });
teacher.position.set(0, 0, -1.25); scene.add(teacher);
const TU = teacher.userData;
TU.head.scale.setScalar(0.72); TU.head.position.y = 1.78;
{
  for (const s of [-1, 1]) { const g = new THREE.Mesh(new THREE.TorusGeometry(0.11, 0.018, 8, 24), basic(0x111111)); g.position.set(0.17 * s, 0.03, 0.47); TU.head.add(g); }
  const br = new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.02, 0.02), basic(0x111111)); br.position.set(0, 0.05, 0.5); TU.head.add(br);
  const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.03, 0.02), basic(0x5c1a1a)); mouth.position.set(0, -0.2, 0.47); TU.head.add(mouth); TU.mouth = mouth;
  const tie = mesh(new THREE.BoxGeometry(0.1, 0.36, 0.04), toon(0xc92a2a), { outline: 0.04 }); tie.position.set(0, 1.08, 0.36); TU.body.add(tie);
  const brow = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.04, 0.02), basic(0x2b2118)); brow.position.set(0, 0.18, 0.47); brow.rotation.z = 0; TU.head.add(brow); TU.brow = brow;
}
// 腕を目標に向ける（腕は下向きが基本）
const vA = V(), vB = V(), qInv = new THREE.Quaternion(), DOWN = V(0, -1, 0);
function aimArm(piv, target){
  piv.quaternion.identity(); piv.updateMatrixWorld(true);
  piv.getWorldPosition(vA); vB.copy(target).sub(vA).normalize();
  piv.parent.getWorldQuaternion(qInv); qInv.invert(); vB.applyQuaternion(qInv);
  piv.quaternion.setFromUnitVectors(DOWN, vB);
}
function restArm(piv, s){ piv.quaternion.identity(); piv.rotation.set(0, 0, 0.15 * s); }

// ---------- テスト用紙（分厚い束） ----------
const QS = ['17 x 23 =', '3^5 =', '144 ÷ 12 =', '√729 =', '8! / 7! =', '2x + 6 = 20, x ='];
const AS = ['391', '243', '12', '27', '8', '7'];
const pc = document.createElement('canvas'); pc.width = 600; pc.height = 840;
const ptex = new THREE.CanvasTexture(pc); ptex.colorSpace = THREE.SRGBColorSpace; ptex.anisotropy = 8;
let pkey = '', fontsOk = false; if (window.fontsReady) window.fontsReady.then(() => { fontsOk = true; });
function updatePaper(fill){
  const key = `${fontsOk}|${fill.toFixed(3)}`; if (key === pkey) return; pkey = key;
  const c = pc.getContext('2d'), w = 600;
  c.fillStyle = '#fffdf6'; c.fillRect(0, 0, w, 840); c.fillStyle = '#212529'; c.textBaseline = 'middle'; c.textAlign = 'left';
  c.font = "400 46px 'Dela Gothic One'"; c.fillText('FINAL EXAM', 40, 64);
  c.font = "900 24px 'Noto Sans JP'"; c.fillText('Name: ______________     40 pages', 40, 120);
  c.strokeStyle = '#ced4da'; c.lineWidth = 3; c.beginPath(); c.moveTo(30, 150); c.lineTo(w - 30, 150); c.stroke();
  QS.forEach((s, i) => {
    const y = 200 + i * 105;
    c.fillStyle = '#212529'; c.font = "900 30px 'Noto Sans JP'"; c.fillText(`${i + 1}.  ${s}`, 40, y);
    c.strokeStyle = '#adb5bd'; c.lineWidth = 2; c.beginPath(); c.moveTo(400, y + 26); c.lineTo(w - 40, y + 26); c.stroke();
    const k = clamp(fill * 6 - i); if (k <= 0) return;
    c.fillStyle = '#1c5fd4'; c.font = "400 40px 'Dela Gothic One'"; c.fillText(AS[i].slice(0, Math.ceil(AS[i].length * k)), 420, y);
  });
  ptex.needsUpdate = true;
}
const paper = new THREE.Group(); scene.add(paper);
{ const stack = box(PW, 0.035, PH, 0xf8f9fa); stack.position.y = -0.018; paper.add(stack);
  for (let i = 0; i < 4; i++) { const l = new THREE.Mesh(new THREE.BoxGeometry(PW + 0.002, 0.002, PH + 0.002), basic(0xdee2e6)); l.position.y = -0.006 - i * 0.007; paper.add(l); }
  const top = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH), toon(0xffffff, { map: ptex })); top.rotation.x = -Math.PI / 2; top.position.y = 0.001; paper.add(top); }
// 鉛筆
const pencil = new THREE.Group();
{ const b = cyl(0.006, 0.006, 0.16, 0xfab005); pencil.add(b); const tip = cyl(0.0005, 0.006, 0.025, 0xf4d6a0); tip.position.y = -0.092; pencil.add(tip); }
pencil.rotation.set(0.5, 0, 0.5); pencil.position.set(-0.02, -0.02, -0.06); arms.R.hand.add(pencil);

// ---------- 幻術の世界：本を早送りでめくる ----------
const book = new THREE.Group(); camera.add(book);
const pageTex = (() => { const c = document.createElement('canvas'); c.width = 256; c.height = 340; const g = c.getContext('2d');
  g.fillStyle = '#f7f1e3'; g.fillRect(0, 0, 256, 340); g.fillStyle = '#555';
  for (let i = 0; i < 17; i++) { const w = 150 + hash(i) * 70; g.fillRect(20, 24 + i * 18, w, 6); }
  g.fillStyle = '#c3121f'; g.fillRect(20, 96, 120, 8); g.fillRect(20, 240, 90, 8);
  const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; return tx; })();
const BW = 0.16, BH = 0.22;
{ for (const s of [-1, 1]) { const cv = box(BW + 0.01, 0.008, BH + 0.01, 0x7a0c12); cv.position.set(s * (BW / 2 + 0.003), -0.012, 0); book.add(cv);
    const blk = box(BW, 0.012, BH, 0xf7f1e3, { outline: 0 }); blk.position.set(s * BW / 2, -0.003, 0); book.add(blk);
    const pg = new THREE.Mesh(new THREE.PlaneGeometry(BW, BH), basic(0xffffff, { map: pageTex })); pg.rotation.x = -Math.PI / 2; pg.position.set(s * BW / 2, 0.0035, 0); book.add(pg); } }
const NPG = 9, pages = [];
for (let i = 0; i < NPG; i++) {
  const hinge = new THREE.Group(); book.add(hinge);
  const pg = new THREE.Mesh(new THREE.PlaneGeometry(BW, BH), basic(0xffffff, { map: pageTex, side: THREE.DoubleSide })); pg.rotation.x = -Math.PI / 2; pg.position.set(BW / 2, 0.004, 0); hinge.add(pg);
  pages.push(hinge);
}
book.rotation.x = 0.95;

// ---------- 赤黒の世界の材質 ----------
const DARK = basic(0x0a0003), RED_LINE = new THREE.MeshBasicMaterial({ color: 0xff2638, side: THREE.BackSide });
const swapList = [];
[floor, desks, mates, teacher, paper].forEach(g => g.traverse(o => { if (o.isMesh) swapList.push([o, o.material]); }));
let darkNow = null;
function setDark(d){
  if (d === darkNow) return; darkNow = d;
  swapList.forEach(([o, m]) => { o.material = d ? (m === OUTLINE ? RED_LINE : DARK) : m; });
}

const cw = p => camera.localToWorld(p.clone()), toCam = p => camera.worldToLocal(p.clone());
const hp = V();
finish((t, id) => {
  const dark = id === 1;
  setDark(dark); walls.visible = !dark; book.visible = dark && t > T.book;
  hemi.intensity = 1.6; sun.intensity = 2.3;
  pencil.visible = false;
  setHand(arms.L, V(0, 0, 0), 'fist', [0, 0, 0], false); setHand(arms.R, V(0, 0, 0), 'fist', [0, 0, 0], false);

  // ---- 目線 ----
  let yaw = Math.sin(t * 0.8) * 0.012, pitch = PS, roll = 0;
  if (id === 0) {
    const down = eOut(prog(t, T.slap - 0.12, 0.25)), cl = eInOut(prog(t, T.point, 0.35)), back = eInOut(prog(t, 2.15, 0.35));
    const toClock = CLOCK.clone().sub(E0), cy = Math.atan2(-toClock.x, -toClock.z), cp = Math.atan2(toClock.y, Math.hypot(toClock.x, toClock.z));
    pitch = lerp(lerp(lerp(PS, PD, down), cp, cl), PS, back);
    yaw = lerp(yaw, cy, cl * (1 - back));
  } else if (dark) {
    const bk = eInOut(prog(t, T.book - 0.2, 0.4));
    pitch = lerp(PS + 0.05, PS - 0.05, bk) + Math.sin(t * 1.3) * 0.02; roll = Math.sin(t * 0.9) * 0.04;
    if (t > T.ramp) { const s = prog(t, T.ramp, 1.6) * 0.012; yaw += Math.sin(t * 70) * s; pitch += Math.cos(t * 63) * s; }
  } else {
    const up = eInOut(prog(t, T.hand, 0.45));
    pitch = lerp(PD, PS, up);
  }
  eye(E0, yaw, pitch, roll);

  // ---- 用紙 ----
  updatePaper(id === 0 ? 0 : id === 1 ? 5 / 6 : 5 / 6 + prog(t, T.write + 0.05, 0.45) / 6);
  paper.visible = !(dark && t > T.tsuku + 0.3);
  let pp, prot = [0, 0, 0];
  if (t < T.slap) {
    const k = eIn(prog(t, T.slap - 0.2, 0.2));
    pp = PRAISE.clone().lerp(PDESK, k); pp.y += Math.sin(t * 2) * 0.005 * (1 - k); prot = [lerp(0.9, 0, k), 0, lerp(-0.1, 0, k)];
  } else if (t < T.hand) pp = PDESK.clone();
  else {
    const k = eInOut(prog(t, T.hand, 0.55));
    pp = PDESK.clone().lerp(PRAISE, k); pp.y += Math.sin(k * Math.PI) * 0.06; prot = [0.9 * k, 0, -0.1 * k];
    if (t > T.hand + 0.55) pp.y += Math.sin(t * 2) * 0.005;
  }
  if (t > T.slap && t < T.slap + 0.12) pp.y += Math.sin(prog(t, T.slap, 0.12) * Math.PI) * 0.01;
  paper.position.copy(pp); paper.rotation.set(...prot);

  // ---- 先生 ----
  const lean = 0.08 + 0.3 * Math.sin(prog(t, T.slap - 0.25, 0.7) * Math.PI) + 0.12 * Math.sin(prog(t, T.hand + 0.2, 0.6) * Math.PI);
  TU.body.rotation.x = dark ? 0.05 : lean; TU.body.position.y = 0;
  const holding = t < T.slap + 0.1 || t > T.hand + 0.35;
  if (holding && !dark) aimArm(TU.arms[1], pp.clone().add(V(0.1, 0, 0.15))); else restArm(TU.arms[1], 1);
  if (!dark && t > T.point && t < 2.3) aimArm(TU.arms[0], CLOCK.clone().add(V(0, 1.5, 0))); else restArm(TU.arms[0], -1);
  TU.head.rotation.set(0, 0, 0);
  // おでこトン → 頭が少し後ろへ
  const tapK = Math.sin(prog(t, T.tap, 0.25) * Math.PI);
  if (id === 2) TU.head.rotation.x = -0.25 * tapK;
  TU.brow.rotation.z = id === 0 && t > T.slap ? 0.12 : 0; TU.brow.position.y = id === 0 && t > T.slap ? 0.16 : 0.18;
  if (dark) TU.head.rotation.z = 0.15;

  // ---- 自分の手 ----
  if (id === 0 && t > T.fingers - 0.1) {
    // 指を2本立てて構える
    const r = eOut(prog(t, T.fingers, 0.35));
    setHand(arms.R, V(0.07, -0.45 + 0.37 * r, -0.42), 'two', [1.35, -0.2, -0.15]);
  } else if (dark && t < T.tsuku + 0.5) {
    const d = eIn(prog(t, T.tsuku + 0.1, 0.4));
    setHand(arms.R, V(0.07, -0.08 - 0.4 * d, -0.42), 'two', [1.35, -0.2, -0.15]);
  } else if (dark && t > T.book - 0.1) {
    // 本を両手で持つ
    const k = eOut(prog(t, T.book - 0.1, 0.35));
    book.position.set(0, lerp(-0.5, -0.25, k), -0.46);
    setHand(arms.L, V(-0.13, lerp(-0.55, -0.3, k), -0.43), 'hold', [0.2, 0, -0.6]);
    setHand(arms.R, V(0.13, lerp(-0.55, -0.3, k), -0.43), 'hold', [0.2, 0, 0.6]);
    // ページを早送り（だんだん速く）
    const tt = t - T.book, tr = Math.max(0, t - T.ramp);
    const c = 1.2 * tt + 7 * tr * tr;
    pages.forEach((h, i) => { const p = (c + i / NPG) % 1; h.rotation.z = Math.PI * eInOut(clamp((p - 0.05) / 0.9)); });
  } else if (id === 2 && t < T.hand) {
    // 最後の答えを書く
    const k = prog(t, T.write + 0.05, 0.45);
    const wp = V(PDESK.x - PW / 2 + (420 + k * 100) / 600 * PW, PDESK.y + 0.03, PDESK.z - PH / 2 + (200 + 5 * 105) / 840 * PH);
    wp.x += Math.sin(t * 60) * 0.004; wp.z += Math.cos(t * 47) * 0.003;
    const h = toCam(wp).add(V(0.025, 0.035, 0.05)); h.y -= 0.3 * (1 - eOut(prog(t, T.shatter, 0.15)));
    setHand(arms.R, h, 'hold', [0.3, 0, 0.3]); pencil.visible = true;
  } else if (id === 2 && t < T.hand + 0.6) {
    // 用紙を先生に返す
    const h = toCam(pp.clone().add(V(0.12, 0.01, 0.17)));
    h.y -= 0.25 * eIn(prog(t, T.hand + 0.4, 0.2));
    setHand(arms.R, h, 'hold', [0.3, 0, 0.5]);
  } else if (id === 2) {
    // 2本の指で先生のおでこをトン → 手を下ろす
    TU.head.updateMatrixWorld(true); TU.head.getWorldPosition(hp);
    const fore = toCam(hp.clone().add(V(0, 0.12, 0.3)));
    const reach = eInOut(prog(t, T.tap - 0.35, 0.35)), push = Math.sin(prog(t, T.tap, 0.2) * Math.PI) * 0.03, away = eIn(prog(t, T.back, 0.35));
    const rest = V(0.25, -0.5, -0.4);
    const h = rest.clone().lerp(fore.add(V(0.02, -0.06, 0.04)), reach);
    h.z -= push; h.y -= 0.6 * away; h.x += 0.1 * away;
    setHand(arms.R, h, 'two', [1.2, -0.1, -0.2], away < 1);
  }

  // ---- 時計 ----
  const sec = Math.floor(t);
  secH.rotation.z = -sec / 60 * Math.PI * 2; minH.rotation.z = -0.4; hourH.rotation.z = -2.2;
  anchor('clock', CLOCK);
});
