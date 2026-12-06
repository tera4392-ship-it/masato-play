// テストで領域展開（POV）の3D
import { THREE, scene, camera, hemi, sun, toon, basic, mesh, box, ball, cyl, plane, canvasTex, clamp, lerp, eOut, eIn, eInOut, prog, hash, V, anchor, eye, makeArms, arms, setHand, makePerson, finish } from './common3d.js';
const T = window.T, DURATION = window.DURATION;
makeArms(0x1f2a44);   // 紺の制服の袖

const E0 = V(0, 1.22, 0.32), P0 = -0.8;
const PAPER = V(0, 0.765, -0.12), PW = 0.3, PH = 0.42;

// ---------- 教室 ----------
const room = new THREE.Group(); scene.add(room);
const floor = plane(14, 14, 0xc9a77c); floor.rotation.x = -Math.PI / 2; room.add(floor);
const walls = [];
{
  const add = (o) => { room.add(o); walls.push(o); return o; };
  const fw = add(plane(8, 3.2, 0xf1e6cf)); fw.position.set(0, 1.6, -4.2);
  const bb = add(box(3.4, 1.2, 0.05, 0x2f5d50)); bb.position.set(0, 1.7, -4.15);
  const bw = add(plane(8, 3.2, 0xf1e6cf)); bw.position.set(0, 1.6, 3.2); bw.rotation.y = Math.PI;
  for (const s of [-1, 1]) {
    const w = add(plane(8, 3.2, 0xf6ecd8)); w.position.set(s * 3.2, 1.6, -0.5); w.rotation.y = -s * Math.PI / 2;
    for (let i = 0; i < 3; i++) { const wi = add(new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1.0), basic(0xbde0fe))); wi.position.set(s * 3.19, 1.7, -2.6 + i * 1.8); wi.rotation.y = -s * Math.PI / 2; }
  }
  const ce = add(plane(8, 8, 0xfaf6ee)); ce.position.set(0, 3.2, -0.5); ce.rotation.x = Math.PI / 2;
  const clock = add(cyl(0.22, 0.22, 0.04, 0xffffff)); clock.rotation.x = Math.PI / 2; clock.position.set(1.6, 2.6, -4.15);
}
walls.forEach((w, i) => { w.userData.p0 = w.position.clone(); w.userData.r0 = w.rotation.clone(); w.userData.dir = w.position.clone().sub(V(0, 1.2, 0)).normalize(); w.userData.spin = (hash(i) - 0.5) * 3; });
// 領域の床（暗い円盤と光る輪）
const dfloor = new THREE.Group(); scene.add(dfloor);
{
  const d = new THREE.Mesh(new THREE.CircleGeometry(12, 64), toon(0x1c1236)); d.rotation.x = -Math.PI / 2; d.receiveShadow = true; dfloor.add(d);
  for (let i = 1; i < 7; i++) { const r = new THREE.Mesh(new THREE.RingGeometry(i * 1.2, i * 1.2 + 0.03, 96), basic(0xb197fc, { transparent: true, opacity: 0.6 })); r.rotation.x = -Math.PI / 2; r.position.y = 0.005; dfloor.add(r); }
}
// 机（自分の机＋クラスメイトの机）
function desk(x, z){
  const g = new THREE.Group(); g.position.set(x, 0, z);
  const top = box(0.7, 0.04, 0.5, 0xd4a373); top.position.y = 0.73; g.add(top);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const l = cyl(0.015, 0.015, 0.72, 0x868e96); l.position.set(sx * 0.31, 0.36, sz * 0.21); g.add(l); }
  return g;
}
const desks = new THREE.Group(); scene.add(desks);
desks.add(desk(0, -0.15));
const SEATS = [[-1.25, -0.15, 1.0], [1.25, -0.15, -1.0], [0, -2.5, 0.15], [-1.35, -2.4, 0.55], [1.35, -2.4, -0.5], [-1.25, 1.35, 2.2], [1.25, 1.35, -2.3]];
const mates = [];
const cols = [0xff8787, 0x69db7c, 0xffd43b, 0x74c0fc, 0xb197fc, 0xffa94d, 0x63e6be];
SEATS.forEach(([x, z, turn], i) => {
  desks.add(desk(x, z));
  const p = makePerson({ shirt: 0x1f2a44, pants: 0x343a40, hair: [0x2b2118, 0x5c3d2e, 0x1b1b22, 0xa0522d][i % 4], scale: 0.72 });
  p.position.set(x, -0.25, z + 0.38); p.rotation.y = Math.PI; p.userData.turn = turn;
  // 制服の襟の色
  const tie = mesh(new THREE.BoxGeometry(0.12, 0.3, 0.05), toon(cols[i]), { outline: 0.04 }); tie.position.set(0, 1.1, 0.36); p.userData.body.add(tie);
  scene.add(p); mates.push(p);
});
const eyeGlow = basic(0xe5dbff), eyeNorm = basic(0x1b1b22);

// 答えが流れ込む光の粒
const NP = 320;
const parts = new THREE.InstancedMesh(new THREE.BoxGeometry(0.02, 0.02, 0.02), basic(0x9be7ff, { transparent: true, opacity: 0.9, blending: THREE.AdditiveBlending, depthWrite: false }), NP);
scene.add(parts);
const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc = V(1, 1, 1);

// ---------- テスト用紙（表と裏） ----------
const QF = ['47 x 38 =', '1764 ÷ 42 =', '12 x 12 x 12 =', 'x^2 - 9 = 0, x =', '2^8 =', '999 + 1 ='];
const AF = ['1786', '42', '1728', '3', '256', '1000'];
const QB = ['83 x 17 =', '3^7 =', '(x+2)(x-2) =', '5! =', '1/8 = ?%', '2^10 ='];
function drawPaper(c, w, h, side, fill, stamp){
  c.fillStyle = '#fffdf6'; c.fillRect(0, 0, w, h);
  c.fillStyle = '#212529'; c.textBaseline = 'middle';
  c.font = "400 46px 'Dela Gothic One'"; c.textAlign = 'left'; c.fillText(side === 0 ? 'MATH TEST' : 'MATH TEST  2', 40, 64);
  c.font = "900 24px 'Noto Sans JP'"; c.fillText('Name: ______________', 40, 120);
  c.strokeStyle = '#ced4da'; c.lineWidth = 3; c.beginPath(); c.moveTo(30, 150); c.lineTo(w - 30, 150); c.stroke();
  const Q = side === 0 ? QF : QB;
  Q.forEach((s, i) => {
    const y = 200 + i * 105;
    c.fillStyle = '#212529'; c.font = "900 30px 'Noto Sans JP'"; c.textAlign = 'left'; c.fillText(`${side === 0 ? i + 1 : i + 7}.  ${s}`, 40, y);
    c.strokeStyle = '#adb5bd'; c.lineWidth = 2; c.beginPath(); c.moveTo(380, y + 26); c.lineTo(w - 40, y + 26); c.stroke();
    if (side === 0) {
      const k = clamp(fill * 6 - i); if (k <= 0) return;
      const txt = AF[i].slice(0, Math.ceil(AF[i].length * k));
      c.fillStyle = '#1c5fd4'; c.font = "400 40px 'Dela Gothic One'"; c.save(); c.translate(400, y + 2); c.rotate(-0.04); c.fillText(txt, 0, 0); c.restore();
    }
  });
  if (stamp > 0) {
    c.save(); c.translate(w - 120, 92); c.rotate(-0.25); c.scale(stamp, stamp);
    c.strokeStyle = '#e03131'; c.lineWidth = 8; c.beginPath(); c.ellipse(0, 0, 90, 62, 0, 0, Math.PI * 2); c.stroke();
    c.fillStyle = '#e03131'; c.font = "400 62px 'Dela Gothic One'"; c.textAlign = 'center'; c.fillText('100', 0, 4); c.restore();
  }
}
const PC = [document.createElement('canvas'), document.createElement('canvas'), document.createElement('canvas')];
const ptex = PC.map(cv => { cv.width = 600; cv.height = 840; const tx = new THREE.CanvasTexture(cv); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = 8; return tx; });
let fontsOk = false; if (window.fontsReady) window.fontsReady.then(() => { fontsOk = true; });
const pkey = ['', ''];
function updatePaper(side, fill, stamp){
  const key = `${fontsOk}|${fill.toFixed(3)}|${stamp.toFixed(2)}`;
  if (pkey[side] === key) return; pkey[side] = key;
  drawPaper(PC[side].getContext('2d'), 600, 840, side === 2 ? 0 : side, fill, stamp); ptex[side].needsUpdate = true;
}
const paper = new THREE.Group(); scene.add(paper);
const front = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH), toon(0xffffff, { map: ptex[0] })); front.rotation.x = -Math.PI / 2; front.position.y = 0.0008; front.receiveShadow = true; paper.add(front);
const back = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH), toon(0xffffff, { map: ptex[1] })); back.receiveShadow = true;
back.quaternion.setFromRotationMatrix(new THREE.Matrix4().makeBasis(V(-1, 0, 0), V(0, 0, -1), V(0, -1, 0))); back.position.y = -0.0008; paper.add(back);
const NPAPER = V(-1.25, 0.765, -0.12);   // 左隣の人の答案
const npaper = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH), toon(0xffffff, { map: ptex[2] })); npaper.rotation.set(-Math.PI / 2, 0, 0.12); npaper.position.copy(NPAPER); npaper.receiveShadow = true; scene.add(npaper);
// 鉛筆（右手に持つ）
const pencil = new THREE.Group();
{ const b = cyl(0.006, 0.006, 0.16, 0xfab005); pencil.add(b); const tip = cyl(0.0005, 0.006, 0.025, 0xf4d6a0); tip.position.y = -0.092; pencil.add(tip); }
pencil.rotation.set(0.5, 0, 0.5); pencil.position.set(-0.02, -0.02, -0.06); arms.R.hand.add(pencil);

const toCam = p => camera.worldToLocal(p.clone());

finish((t, id) => {
  const dom = id === 1;
  room.visible = !dom || t < T.expand + 0.6; dfloor.visible = dom; floor.visible = !dom;
  hemi.intensity = dom ? 0.9 : 1.6; sun.intensity = dom ? 1.4 : 2.3;
  // 壁が吹き飛ぶ
  const blow = dom ? eIn(prog(t, T.expand, 0.6)) : 0;
  walls.forEach(w => { w.position.copy(w.userData.p0).addScaledVector(w.userData.dir, blow * 14); w.rotation.set(w.userData.r0.x + blow * w.userData.spin, w.userData.r0.y + blow * w.userData.spin * 0.5, w.userData.r0.z); });
  // 目線
  let yaw = Math.sin(t * 0.8) * 0.015, pitch = P0 + Math.sin(t * 1.1) * 0.01, pos = E0.clone();
  if (id === 0) pitch += 0.12 * eInOut(prog(t, T.sign - 0.1, 0.4));   // 手を上げるとき少し目線が上がる
  if (dom) {
    const up = eInOut(prog(t, T.expand + 0.05, 0.6)), down = eInOut(prog(t, T.write - 0.35, 0.35));
    pitch = lerp(lerp(P0 + 0.12, -0.12, up), P0, down);
    const lin = eInOut(prog(t, T.look, 0.45)) * (1 - eInOut(prog(t, T.write - 0.45, 0.4)));
    // のぞく位置：左隣の答案のすぐ横から見下ろす
    const PK = V(-0.72, 1.15, -0.16), tg = NPAPER.clone().sub(PK);
    const yawT = Math.atan2(-tg.x, -tg.z), pitT = Math.atan2(tg.y, Math.hypot(tg.x, tg.z));
    yaw = lerp(Math.sin(t * 0.5) * 0.05 * (1 - down), yawT, lin);
    pitch = lerp(pitch, pitT, lin);
    pos.y += 0.04 * up; pos.lerp(PK, lin);
  }
  eye(pos, yaw, pitch, 0);
  // クラスメイト
  mates.forEach((p, i) => {
    const glow = dom && t > T.expand + 0.3;
    p.userData.eyes.forEach(e => { e.material = glow ? eyeGlow : eyeNorm; e.scale.set(glow ? 1.1 : 0.85, glow ? 1.1 : 1.25, 0.5); });
    p.rotation.y = Math.PI;
    p.userData.body.position.set(glow ? Math.sin(t * 70 + i) * 0.006 : 0, 0, 0);
    p.userData.head.rotation.z = glow ? 0.12 * Math.sin(i * 2.3) : 0;
  });
  // 光の粒：みんなの頭 → 自分の頭へ
  parts.visible = dom && t > T.expand + 0.3;
  if (parts.visible) {
    for (let j = 0; j < NP; j++) {
      const p = mates[j % mates.length], hp = V(); p.userData.head.getWorldPosition(hp);
      const k = (t * (0.45 + hash(j) * 0.4) + hash(j + 77)) % 1;
      const a = hash(j + 11) * Math.PI * 2, far = hp.clone().add(V(Math.cos(a) * 3.5, 1.5 + hash(j + 21) * 2, Math.sin(a) * 3.5));
      const pt = far.lerp(hp, eIn(k)); pt.y += Math.sin(k * Math.PI) * 0.3;
      pt.x += Math.sin(k * 9 + j) * 0.05; pt.z += Math.cos(k * 7 + j) * 0.05;
      const s = Math.sin(k * Math.PI) * (k < 0.92 ? 1 : 0);
      q.setFromEuler(new THREE.Euler(t * 3 + j, t * 2, 0)); m4.compose(pt, q, sc.set(s, s, s)); parts.setMatrixAt(j, m4);
    }
    parts.instanceMatrix.needsUpdate = true;
  }
  // テスト用紙：答えが埋まる → 100点 → 裏返す
  const fill = id === 0 ? 0 : prog(t, T.write + 0.05, 1.05);
  const stamp = id === 2 ? eOut(prog(t, T.stamp, 0.18)) * (1 + 0.3 * Math.sin(prog(t, T.stamp, 0.3) * Math.PI)) : 0;
  updatePaper(0, fill, stamp); updatePaper(1, 0, 0); updatePaper(2, 1, 0);
  const fk = id === 2 ? eInOut(prog(t, T.flip, T.flipEnd - T.flip)) : 0;
  paper.position.copy(PAPER).add(V(0, Math.sin(fk * Math.PI) * 0.12, 0));
  paper.rotation.set(0, 0, -Math.PI * fk);
  // 手
  setHand(arms.L, V(0, 0, 0), 'fist', [0, 0, 0], false); setHand(arms.R, V(0, 0, 0), 'fist', [0, 0, 0], false);
  pencil.visible = false;
  if (id === 0 || (dom && t < T.expand + 0.5)) {
    // 指を交差させて構える
    const r = eOut(prog(t, T.sign, 0.35)), hit = Math.sin(prog(t, T.signHit, 0.15) * Math.PI) * 0.01;
    const off = dom ? eIn(prog(t, T.expand + 0.1, 0.4)) * 0.4 : 0;
    if (t > T.sign - 0.05) {
      setHand(arms.R, V(0.02, -0.42 + 0.34 * r - off - hit, -0.48), 'cross', [1.3, -0.15, 0.05]);
    }
  } else if (dom && t > T.write - 0.4) {
    // 鉛筆で一気に書く
    const k = prog(t, T.write + 0.05, 1.05), row = Math.min(5, Math.floor(k * 6)), rk = k * 6 - row;
    const wp = V(PAPER.x - PW / 2 + (400 + rk * 120) / 600 * PW, PAPER.y + 0.03, PAPER.z - PH / 2 + (200 + row * 105) / 840 * PH);
    wp.x += Math.sin(t * 60) * 0.004; wp.z += Math.cos(t * 47) * 0.003;
    const hp = toCam(wp).add(V(0.025, 0.035, 0.05));
    const inK = eOut(prog(t, T.write - 0.4, 0.3)), outK = eIn(prog(t, T.shatter - 0.2, 0.2));
    hp.y -= 0.3 * (1 - inK) + 0.3 * outK;
    setHand(arms.R, hp, 'hold', [0.3, 0, 0.3]); pencil.visible = true;
  } else if (id === 2 && t < T.flipEnd + 0.15) {
    // 指で用紙の端を弾いて裏返す
    const k = Math.sin(prog(t, T.flip - 0.25, 0.5) * Math.PI);
    setHand(arms.R, V(0.24 - 0.06 * k, -0.5 + 0.28 * k, -0.48), 'point', [0.5, 0, 0.3]);
  }
  anchor('paper', PAPER);
});
