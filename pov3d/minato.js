// ミナトの飛雷神（POV・一人称）の3D
import { THREE, scene, camera, toon, basic, mesh, box, ball, cyl, plane, canvasTex, clamp, lerp, eOut, eIn, eInOut, prog, hash, V, anchor, eye, makeArms, arms, setHand, makePerson, finish } from './common3d.js';
const T = window.T, DURATION = window.DURATION;
makeArms(0x2b3a67);   // 紺のパーカーの袖

const txt = (w, h, draw) => canvasTex(w, h, draw);
const label = (text, bg, fg, w = 512, h = 128, size = 70) => txt(w, h, (c) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); c.fillStyle = fg; c.font = `400 ${size}px 'Dela Gothic One', sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, w / 2, h / 2 + 4); });

// ================= 校門 =================
const gate = new THREE.Group(); scene.add(gate);
{
  const g = plane(60, 60, 0x9aa1a8); g.rotation.x = -Math.PI / 2; gate.add(g);
  const walk = plane(4, 40, 0xd9cdb8); walk.rotation.x = -Math.PI / 2; walk.position.set(0, 0.005, -10); gate.add(walk);
  for (const s of [-1, 1]) {
    const p = box(0.5, 2.2, 0.5, 0xb5a48c); p.position.set(s * 2, 1.1, -4); gate.add(p);
    const w = box(8, 1.4, 0.25, 0xcfc3ad); w.position.set(s * 6.2, 0.7, -4); gate.add(w);
    for (let i = 0; i < 4; i++) { const tr = cyl(0.14, 0.2, 1.6, 0x8d5a3b); tr.position.set(s * (4 + i * 2.2), 0.8, -6.5); gate.add(tr); const lf = ball(0.9, 0x52b788); lf.position.set(s * (4 + i * 2.2), 2.2, -6.5); gate.add(lf); }
  }
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.3), toon(0xffffff, { map: label('SCHOOL', '#3d5a80', '#fff') })); sign.position.set(-2, 1.75, -3.74); gate.add(sign);
  const bld = box(18, 7, 3, 0xf1e3c8); bld.position.set(0, 3.5, -16); gate.add(bld);
  for (let r = 0; r < 3; r++) for (let c = -6; c <= 6; c++) { if (c === 0 && r === 0) continue; const w = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.9), basic(0x9fd3ff)); w.position.set(c * 1.3, 1.4 + r * 1.9, -14.49); gate.add(w); }
  const door = box(2, 2.4, 0.1, 0x6c4a3a); door.position.set(0, 1.2, -14.5); gate.add(door);
  const ck = cyl(0.6, 0.6, 0.1, 0xffffff); ck.rotation.x = Math.PI / 2; ck.position.set(0, 6.2, -14.45); gate.add(ck);
  for (const [r, a] of [[0.45, 0.05], [0.32, -1.4]]) { const h = new THREE.Mesh(new THREE.BoxGeometry(0.06, r, 0.02), basic(0x222222)); h.geometry.translate(0, r / 2, 0); h.position.set(0, 6.2, -14.38); h.rotation.z = a; gate.add(h); }
}
const walkers = [0x4dabf7, 0xff8787, 0x69db7c].map((c, i) => { const p = makePerson({ shirt: c, pants: 0x343a40, hair: [0x2b2118, 0x1b1b22, 0x5c3d2e][i], scale: 0.85 }); gate.add(p); return p; });

// ================= 自分の部屋 =================
const room = new THREE.Group(); scene.add(room);
const posters = [], loose = [];
let homework, lamp;
const hwTex = txt(300, 420, (c, w, h) => {
  c.fillStyle = '#fffdf6'; c.fillRect(0, 0, w, h); c.fillStyle = '#e03131'; c.font = "400 40px 'Dela Gothic One', sans-serif"; c.textAlign = 'center'; c.fillText('HOMEWORK', w / 2, 60);
  // 問題は印刷されているが、答えの欄は全部空っぽ
  c.textAlign = 'left'; c.fillStyle = '#212529'; c.font = "900 17px 'Noto Sans JP'"; c.fillText('Name: ____________', 24, 96);
  const Q = ['24 x 7 =', '156 ÷ 12 =', '3^4 =', '7 + 8 x 2 =', '√196 ='];
  Q.forEach((q, i) => { const y = 140 + i * 50; c.fillStyle = '#212529'; c.font = "900 22px 'Noto Sans JP'"; c.fillText(`${i + 1}. ${q}`, 24, y);
    c.strokeStyle = '#495057'; c.lineWidth = 2; c.strokeRect(190, y - 20, 86, 34); });
  c.textAlign = 'center'; c.fillStyle = '#1c5fd4'; c.font = "400 30px 'Dela Gothic One', sans-serif"; c.fillText('DUE TODAY!', w / 2, 400);
});
{
  const f = plane(8, 8, 0xc69c6d); f.rotation.x = -Math.PI / 2; room.add(f);
  const bw = plane(6, 3, 0xdbe4ff); bw.position.set(0, 1.5, -1.15); room.add(bw);
  const sw = plane(6, 3, 0xd0dbff); sw.position.set(-1.7, 1.5, 0); sw.rotation.y = Math.PI / 2; room.add(sw);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(0.9, 0.8), basic(0x9fd3ff)); win.position.set(-1.69, 1.7, -0.3); win.rotation.y = Math.PI / 2; room.add(win);
  const desk = box(1.3, 0.05, 0.65, 0xb08968); desk.position.set(0, 0.75, -0.75); room.add(desk);
  for (const sx of [-1, 1]) { const l = box(0.05, 0.75, 0.6, 0x8d6e63); l.position.set(sx * 0.6, 0.375, -0.75); room.add(l); }
  lamp = new THREE.Group(); lamp.position.set(0.48, 0.775, -0.95); room.add(lamp);
  { const b = cyl(0.07, 0.08, 0.02, 0x343a40); lamp.add(b); const a = cyl(0.01, 0.01, 0.3, 0x343a40); a.position.y = 0.15; a.rotation.z = 0.3; lamp.add(a); const sh = cyl(0.03, 0.08, 0.08, 0xffd43b); sh.position.set(-0.07, 0.31, 0); sh.rotation.z = -0.8; lamp.add(sh); }
  const stack = box(0.22, 0.09, 0.3, 0x4c6ef5); stack.position.set(-0.45, 0.82, -0.9); room.add(stack);
  const bed = box(1.0, 0.45, 2, 0x748ffc); bed.position.set(1.6, 0.22, -0.2); room.add(bed);
  const pillow = box(0.7, 0.12, 0.35, 0xffffff); pillow.position.set(1.6, 0.5, -1.0); room.add(pillow);
  const pcols = ['#ff6b6b', '#ffd43b', '#69db7c', '#9775fa'], ptxt = ['RAMEN', 'GO!', 'NINJA', '100%'];
  [[-0.72, 1.3], [-0.24, 1.42], [0.3, 1.35], [0.78, 1.25]].forEach(([x, y], i) => {
    const p = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.56), toon(0xffffff, { map: txt(210, 280, (c, w, h) => { c.fillStyle = pcols[i]; c.fillRect(0, 0, w, h); c.fillStyle = '#fff'; c.beginPath(); c.arc(w / 2, 120, 60, 0, 7); c.fill(); c.fillStyle = '#212529'; c.font = "400 40px 'Dela Gothic One', sans-serif"; c.textAlign = 'center'; c.fillText(ptxt[i], w / 2, 240); }) , side: THREE.DoubleSide }));
    p.position.set(x, y, -1.14); p.userData.p0 = p.position.clone(); p.userData.s = i; room.add(p); posters.push(p);
  });
  homework = new THREE.Mesh(new THREE.PlaneGeometry(0.21, 0.29), toon(0xffffff, { map: hwTex, side: THREE.DoubleSide })); homework.rotation.x = -Math.PI / 2; homework.position.set(0.02, 0.778, -0.68); room.add(homework);
}
const NL = 40;
const papers = new THREE.InstancedMesh(new THREE.PlaneGeometry(0.12, 0.16), toon(0xffffff, { side: THREE.DoubleSide }), NL); scene.add(papers);

// ================= 教室 =================
const cls = new THREE.Group(); scene.add(cls);
const mates = [];
let teacher;
{
  const f = plane(14, 14, 0xc9a77c); f.rotation.x = -Math.PI / 2; cls.add(f);
  const fw = plane(8, 3.2, 0xf1e6cf); fw.position.set(0, 1.6, -4.2); cls.add(fw);
  const bb = box(3.4, 1.2, 0.05, 0x2f5d50); bb.position.set(0, 1.7, -4.15); cls.add(bb);
  for (const s of [-1, 1]) { const w = plane(8, 3.2, 0xf6ecd8); w.position.set(s * 3.2, 1.6, -0.5); w.rotation.y = -s * Math.PI / 2; cls.add(w); }
  const ce = plane(8, 8, 0xfaf6ee); ce.position.set(0, 3.2, -0.5); ce.rotation.x = Math.PI / 2; cls.add(ce);
  const desk = (x, z) => { const g = new THREE.Group(); g.position.set(x, 0, z); const top = box(0.7, 0.04, 0.5, 0xd4a373); top.position.y = 0.75; g.add(top); for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const l = cyl(0.015, 0.015, 0.74, 0x868e96); l.position.set(sx * 0.31, 0.37, sz * 0.21); g.add(l); } cls.add(g); };
  desk(0, -0.15);
  [[-1.3, -0.15], [1.3, -0.15], [-1.3, -1.8], [1.3, -1.8]].forEach(([x, z], i) => {
    desk(x, z);
    const p = makePerson({ shirt: 0x2b3a67, pants: 0x343a40, hair: [0x2b2118, 0x5c3d2e, 0x1b1b22, 0xa0522d][i % 4], scale: 0.72 });
    p.position.set(x, -0.25, z + 0.38); p.rotation.y = Math.PI; cls.add(p); mates.push(p);
  });
  teacher = makePerson({ shirt: 0x6c757d, pants: 0x343a40, hair: 0x3b2f2a, scale: 0.95 });
  teacher.position.set(0.15, 0, -3.0); cls.add(teacher);
  teacher.userData.head.scale.setScalar(0.75); teacher.userData.head.position.y = 1.78;
  const m = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), basic(0x5c1a1a)); m.scale.set(1, 1.3, 0.4); m.position.set(0, -0.2, 0.46); teacher.userData.head.add(m);
  const hair = []; for (let i = 0; i < 7; i++) { const c = new THREE.Mesh(new THREE.ConeGeometry(0.08, 0.35, 6), toon(0x3b2f2a)); c.position.set(-0.3 + i * 0.1, 0.45, -0.1); c.rotation.z = 0.9; teacher.userData.head.add(c); hair.push(c); }
  teacher.userData.hair = hair;
}
const myHw = new THREE.Mesh(new THREE.PlaneGeometry(0.21, 0.29), toon(0xffffff, { map: hwTex })); myHw.rotation.x = -Math.PI / 2; myHw.position.set(0, 0.775, -0.12); cls.add(myHw);

// ================= 自分の持ち物（カメラ座標） =================
// リュック（口が開いている）
const bag = new THREE.Group(); camera.add(bag);
{
  const body = box(0.34, 0.12, 0.3, 0x364fc7); bag.add(body);
  const inside = new THREE.Mesh(new THREE.PlaneGeometry(0.3, 0.26), basic(0x1b1f3b)); inside.rotation.x = -Math.PI / 2; inside.position.y = 0.061; bag.add(inside);
  const rim = box(0.345, 0.02, 0.305, 0x2b3a8a); rim.position.y = 0.06; rim.scale.set(1, 1, 1); bag.add(rim);
  const cols = [0xff922b, 0x51cf66, 0xffd43b, 0x9775fa];
  cols.forEach((c, i) => { const b = box(0.05, 0.2, 0.22, c); b.position.set(-0.1 + i * 0.06, 0.05, -0.01); b.rotation.z = (i - 1.5) * 0.08; bag.add(b); });
  const pc = box(0.05, 0.04, 0.2, 0xe64980); pc.position.set(0.13, 0.075, 0.02); bag.add(pc);
  const zipL = box(0.008, 0.008, 0.3, 0xdee2e6); zipL.position.set(-0.17, 0.07, 0); bag.add(zipL);
  const zipR = zipL.clone(); zipR.position.x = 0.17; bag.add(zipR);
}
bag.rotation.x = 0.95;
// 印のついた三叉クナイ
const kunai = new THREE.Group(); camera.add(kunai);
{
  const steel = 0xadb5bd;
  const blade = mesh(new THREE.ConeGeometry(0.02, 0.12, 4), toon(steel), { outline: 0.06 }); blade.position.y = 0.075; blade.scale.z = 0.35; kunai.add(blade);
  for (const s of [-1, 1]) { const pr = mesh(new THREE.ConeGeometry(0.012, 0.07, 4), toon(steel), { outline: 0.08 }); pr.position.set(s * 0.025, 0.04, 0); pr.rotation.z = -s * 0.55; pr.scale.z = 0.35; kunai.add(pr); }
  const guard = box(0.04, 0.01, 0.012, steel); guard.position.y = 0.012; kunai.add(guard);
  const handle = cyl(0.008, 0.008, 0.08, 0x3d2b1f); handle.position.y = -0.03; kunai.add(handle);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(0.014, 0.004, 6, 16), toon(steel)); ring.position.y = -0.085; kunai.add(ring);
  const tag = new THREE.Mesh(new THREE.PlaneGeometry(0.03, 0.07), basic(0xffffff, { map: txt(64, 150, (c, w, h) => { c.fillStyle = '#fff4c2'; c.fillRect(0, 0, w, h); c.fillStyle = '#c92a2a'; c.font = "900 36px 'Noto Sans JP'"; c.textAlign = 'center'; c.fillText('飛', 32, 50); c.fillText('雷', 32, 100); c.fillText('神', 32, 145); }), side: THREE.DoubleSide }));
  tag.position.set(0.0, -0.03, 0.012); kunai.add(tag);
}
// 手に持つ宿題
const heldHw = new THREE.Mesh(new THREE.PlaneGeometry(0.21, 0.29), toon(0xffffff, { map: hwTex, side: THREE.DoubleSide })); camera.add(heldHw);

const GROUPS = [gate, room, cls, papers, bag, kunai, heldHw];
const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e3 = new THREE.Euler(), sc = V(1, 1, 1);
const toCam = p => camera.worldToLocal(p.clone());
const wp = V();

finish((t, id) => {
  GROUPS.forEach(g => g.visible = false);
  setHand(arms.L, V(0, 0, 0), 'fist', [0, 0, 0], false); setHand(arms.R, V(0, 0, 0), 'fist', [0, 0, 0], false);
  // 閃光の瞬間は画角を広げる
  const punch = [T.flash1, T.flash2, T.flash3].reduce((a, f) => Math.max(a, 1 - Math.abs(t - f) / 0.15), 0);
  camera.fov = 62 + 30 * Math.max(0, punch); camera.updateProjectionMatrix();
  // リュックをのぞく（冒頭と最後で同じ絵）
  const showBag = (k) => {
    bag.visible = true; bag.position.set(0, -0.26 - 0.4 * k, -0.62);
    setHand(arms.L, V(-0.18, -0.25 - 0.4 * k, -0.6), 'hold', [0.4, 0, -0.9]);
    setHand(arms.R, V(0.18, -0.25 - 0.4 * k, -0.6), 'hold', [0.4, 0, 0.9]);
  };
  if (id === 0) {
    gate.visible = true;
    const up = eInOut(prog(t, T.kunai - 0.2, 0.5));
    eye(V(0, 1.5, 0), Math.sin(t * 0.7) * 0.01, lerp(-0.95, -0.12, up), 0);
    walkers.forEach((p, i) => { p.position.set(-1 + i * 1.1 + Math.sin(i) * 0.3, 0, -6 - i * 1.5 - t * 1.1); p.rotation.y = Math.PI; p.userData.body.position.y = Math.abs(Math.sin(t * 8 + i)) * 0.05; });
    if (t < T.kunai + 0.2) showBag(eIn(prog(t, T.kunai - 0.25, 0.4)) + (t < 0.15 ? 0 : 0));
    // クナイを取り出して構える
    if (t > T.kunai) {
      const k = eOut(prog(t, T.kunai, 0.4)), sh = t > T.flash1 - 0.3 ? Math.sin(t * 80) * 0.004 : 0;
      const hp = V(0.12 + sh, lerp(-0.5, -0.12, k), -0.4);
      kunai.visible = true; kunai.position.copy(hp).add(V(-0.01, 0.05, -0.01)); kunai.rotation.set(0.15, 0, -0.25);
      setHand(arms.R, hp, 'fist', [0.2, 0, -0.3]);
    }
  } else if (id === 1) {
    room.visible = true;
    eye(V(0.02, 1.4, 0.35), Math.sin(t) * 0.01, -0.3, 0);
    // 宿題をひったくる
    const reach = eInOut(prog(t, T.grab - 0.35, 0.3)), pull = eOut(prog(t, T.grab, 0.3));
    homework.visible = t < T.grab;
    homework.getWorldPosition(wp);
    const target = toCam(wp.clone().add(V(0.02, 0.03, 0.1)));
    const rest = V(0.25, -0.55, -0.4), held = V(0.1, -0.27, -0.46);
    const hp = rest.clone().lerp(target, reach).lerp(held, pull);
    setHand(arms.R, hp, t < T.grab ? 'open' : 'hold', [0.5, 0, 0.3], t > T.grab - 0.4);
    if (t > T.grab) { heldHw.visible = true; heldHw.position.copy(hp).add(V(-0.06, 0.08, -0.02)); heldHw.rotation.set(-0.2 + 0.1 * Math.sin(t * 30) * (1 - pull), 0, 0.15); }
    // 風圧：ポスターが吹き飛ぶ・プリントが舞う・ライトが倒れる
    const wk = prog(t, T.grab, 1.2);
    posters.forEach((p, i) => {
      const k = eIn(clamp(wk * 1.3 - i * 0.06));
      p.position.copy(p.userData.p0).add(V((i - 1.5) * 1.6 * k, 0.9 * k + Math.sin(k * 6 + i) * 0.1, 1.4 * k));
      p.rotation.set(k * (3 + i), k * (2 - i), k * 4 * (i % 2 ? 1 : -1));
    });
    lamp.rotation.z = -1.4 * eOut(prog(t, T.grab + 0.05, 0.3));
    if (t > T.grab) {
      papers.visible = true;
      for (let i = 0; i < NL; i++) {
        const k = prog(t, T.grab + hash(i) * 0.15, 1.4), a = hash(i + 3) * Math.PI * 2;
        const p = V(-0.4 + hash(i + 7) * 0.8 + Math.cos(a + k * 6) * 0.7 * k, 0.8 + k * (1.2 + hash(i + 9)) - k * k * 0.8, -0.8 + Math.sin(a + k * 6) * 0.7 * k + k * 0.6);
        q.setFromEuler(e3.set(k * 9 + i, k * 7, k * 5 + i)); m4.compose(p, q, sc.set(1, 1, 1)); papers.setMatrixAt(i, m4);
      }
      papers.instanceMatrix.needsUpdate = true;
    }
    anchor('room', V(0, 1, -1));
  } else if (id === 2) {
    gate.visible = true;
    eye(V(0, 1.5, 0), Math.sin(t * 2) * 0.01, -0.12, 0);
    walkers.forEach((p, i) => { p.position.set(-1 + i * 1.1 + Math.sin(i) * 0.3, 0, -6 - i * 1.5 - 3); p.rotation.y = Math.PI * 0.2 * (i - 1); p.userData.body.position.y = 0; });
    heldHw.visible = true; heldHw.position.set(-0.1, -0.2, -0.42); heldHw.rotation.set(-0.3, 0.1, -0.15);
    setHand(arms.L, V(-0.04, -0.3, -0.42), 'hold', [0.3, 0, -0.5]);
    // 舞い落ちる宿題以外のプリント
    papers.visible = true;
    for (let i = 0; i < NL; i++) {
      const k = prog(t, T.gate + hash(i) * 0.2, 1.4), a = hash(i + 3) * Math.PI * 2;
      const p = V(Math.cos(a) * (0.5 + 1.5 * k), 2.2 - k * 1.8 + Math.sin(k * 8 + i) * 0.1, -1.5 + Math.sin(a) * (0.5 + 1.5 * k));
      q.setFromEuler(e3.set(k * 9 + i, k * 7, k * 5 + i)); m4.compose(p, q, sc.set(1, 1, 1)); papers.setMatrixAt(i, m4);
    }
    papers.instanceMatrix.needsUpdate = true;
  } else {
    cls.visible = true;
    // 先生が近づいてきて手を出す → 宿題を目の前に持ち上げる → 白紙
    const lift = eInOut(prog(t, T.reveal, 0.35)), look = eInOut(prog(t, T.reveal + 0.05, 0.35));
    eye(V(0, 1.22, 0.32), 0.04 * (1 - look), lerp(0.06, -0.05, look), 0);
    const wind = 1 - prog(t, T.cls + 0.5, 2.0);
    teacher.userData.hair.forEach((h, i) => { h.rotation.z = lerp(0.2, 1.4, wind) + Math.sin(t * 30 + i) * 0.1 * wind; });
    teacher.userData.body.rotation.x = -0.15 * wind;
    const walk = eInOut(prog(t, T.ask - 0.5, 0.7));
    teacher.position.set(lerp(0.15, 0.05, walk), Math.abs(Math.sin(walk * Math.PI * 3)) * 0.04, lerp(-3.0, -1.9, walk));
    teacher.userData.arms[0].rotation.set(0, 0, -0.5 + 0.35 * walk);
    teacher.userData.arms[1].rotation.set(-1.3 * eOut(prog(t, T.ask, 0.3)), 0, 0.5 - 0.35 * walk);
    mates.forEach((p, i) => { p.userData.head.rotation.z = 0.25 * wind * (i % 2 ? 1 : -1); });
    anchor('teacher', teacher, [0, 1.9, 0]);
    myHw.visible = t < T.reveal + 0.05;
    if (t < T.reveal) { setHand(arms.L, V(-0.15, -0.38, -0.45), 'open', [0.3, 0, -0.4]); setHand(arms.R, V(0.15, -0.38, -0.45), 'open', [0.3, 0, 0.4]); }
    else {
      const sh = t > T.reveal + 0.5 ? 0.004 : 0;
      const hp = V(0, lerp(-0.45, 0.0, lift) + Math.sin(t * 50) * sh, lerp(-0.42, -0.5, lift));
      heldHw.visible = true; heldHw.position.copy(hp); heldHw.rotation.set(lerp(-1.2, 0, lift), 0, Math.sin(t * 43) * sh * 4);
      setHand(arms.L, hp.clone().add(V(-0.1, -0.19, 0.04)), 'hold', [0.3, 0, -0.9]);
      setHand(arms.R, hp.clone().add(V(0.1, -0.19, 0.04)), 'hold', [0.3, 0, 0.9]);
    }
  }
});
