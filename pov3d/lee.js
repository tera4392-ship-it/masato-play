// ロック・リーの重りを外す（POV・一人称）の3D
import { THREE, scene, camera, toon, basic, mesh, box, ball, cyl, plane, canvasTex, clamp, lerp, eOut, eIn, eInOut, prog, hash, V, anchor, eye, makeArms, arms, setHand, makePerson, finish } from './common3d.js';
const T = window.T, DURATION = window.DURATION;
makeArms(0x2f9e44);   // 緑の全身タイツの袖

const label = (text, bg, fg, w = 512, h = 128, size = 70) => canvasTex(w, h, (c) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); c.fillStyle = fg; c.font = `400 ${size}px 'Dela Gothic One', sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, w / 2, h / 2 + 4); });
const Z_STOP = -1.6;

// ================= 通学路 =================
const street = new THREE.Group(); scene.add(street);
{
  const road = plane(7, 340, 0x5c636a); road.rotation.x = -Math.PI / 2; road.position.z = -150; street.add(road);
  for (const s of [-1, 1]) {
    const sw = plane(3, 340, 0xced4da); sw.rotation.x = -Math.PI / 2; sw.position.set(s * 5, 0.01, -150); street.add(sw);
    for (let i = 0; i < 46; i++) {
      const z = 6 - i * 6.5, h = 3 + hash(i * 3 + s) * 4, cols = [0xffc9c9, 0xffec99, 0xd0ebff, 0xd3f9d8, 0xe5dbff, 0xfff3bf];
      const b = box(4.5, h, 5.2, cols[(i + (s > 0 ? 2 : 0)) % 6]); b.position.set(s * 9, h / 2, z); street.add(b);
      const roof = box(4.8, 0.3, 5.5, 0x868e96); roof.position.set(s * 9, h + 0.15, z); street.add(roof);
      const w = new THREE.Mesh(new THREE.PlaneGeometry(1.2, 1), basic(0x9fd3ff)); w.position.set(s * 6.74, h * 0.6, z); w.rotation.y = -s * Math.PI / 2; street.add(w);
      if (i % 2 === 0) { const tr = cyl(0.1, 0.14, 1.4, 0x8d5a3b); tr.position.set(s * 6.2, 0.7, z - 3); street.add(tr); const lf = ball(0.8, 0x51cf66); lf.position.set(s * 6.2, 1.9, z - 3); street.add(lf); }
    }
  }
  for (let i = 0; i < 70; i++) { const d = plane(0.15, 2, 0xffffff, { shadow: false }); d.rotation.x = -Math.PI / 2; d.position.set(0, 0.012, 4 - i * 5); street.add(d); }
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.6), toon(0xffffff, { map: label('SCHOOL 1 km', '#2b8a3e', '#fff') })); sign.position.set(-3.6, 2.6, -8); street.add(sign);
  const pole = cyl(0.05, 0.05, 2.4, 0x868e96); pole.position.set(-3.6, 1.2, -8.05); street.add(pole);
  const school = box(30, 9, 4, 0xf1e3c8); school.position.set(0, 4.5, -300); street.add(school);
}
const cars = [];
[[-1.6, -45, 0xe03131], [1.6, -85, 0x1c7ed6], [-1.6, -125, 0xfab005], [1.6, -170, 0x12b886], [-1.6, -215, 0x7048e8]].forEach(([x, z, c]) => {
  const g = new THREE.Group(); const b = box(1.8, 0.7, 3.6, c); b.position.y = 0.55; g.add(b); const top = box(1.5, 0.55, 1.9, c); top.position.set(0, 1.15, -0.2); g.add(top);
  const gl = new THREE.Mesh(new THREE.BoxGeometry(1.52, 0.4, 1.92), basic(0xbde0fe)); gl.position.set(0, 1.15, -0.2); g.add(gl);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const w = cyl(0.3, 0.3, 0.2, 0x212529); w.rotation.z = Math.PI / 2; w.position.set(sx * 0.9, 0.3, sz * 1.2); g.add(w); }
  g.position.set(x, 0, z); g.userData.p0 = g.position.clone(); street.add(g); cars.push(g);
});
// 自分の足（下を向いたときに見える）と足首の重り
const legs = new THREE.Group(); scene.add(legs);
const weights = [];
for (const s of [-1, 1]) {
  const thigh = mesh(new THREE.CapsuleGeometry(0.09, 0.4, 6, 12), toon(0x2f9e44)); thigh.position.set(s * 0.13, 0.72, 0); legs.add(thigh);
  const shin = mesh(new THREE.CapsuleGeometry(0.075, 0.34, 6, 12), toon(0x2f9e44)); shin.position.set(s * 0.13, 0.32, 0.02); legs.add(shin);
  const warm = cyl(0.095, 0.095, 0.16, 0xff922b); warm.position.set(s * 0.13, 0.38, 0.02); legs.add(warm);
  const foot = box(0.12, 0.07, 0.26, 0x343a40); foot.position.set(s * 0.13, 0.035, -0.06); legs.add(foot);
  const w = new THREE.Group(); const band = cyl(0.12, 0.12, 0.13, 0x495057); w.add(band);
  for (let i = 0; i < 5; i++) { const blk = box(0.07, 0.11, 0.05, 0x343a40); const a = i / 5 * Math.PI * 2; blk.position.set(Math.cos(a) * 0.12, 0, Math.sin(a) * 0.12); blk.rotation.y = -a; w.add(blk); }
  const buckle = box(0.06, 0.06, 0.02, 0xfab005); buckle.position.set(0, 0, 0.13); w.add(buckle);
  w.userData.s = s; legs.add(w); weights.push(w);
}
// 陥没した穴と飛び散るアスファルト
const crater = new THREE.Group(); scene.add(crater);
{
  const hole = new THREE.Mesh(new THREE.CircleGeometry(1.6, 40), basic(0x212529)); hole.rotation.x = -Math.PI / 2; hole.position.y = 0.02; crater.add(hole);
  const rim = new THREE.Mesh(new THREE.RingGeometry(1.6, 2.1, 40), toon(0x495057)); rim.rotation.x = -Math.PI / 2; rim.position.y = 0.03; crater.add(rim);
  for (let i = 0; i < 12; i++) { const a = i / 12 * Math.PI * 2; const cr = new THREE.Mesh(new THREE.PlaneGeometry(0.08, 1.4 + hash(i) * 1.5), basic(0x212529)); cr.rotation.set(-Math.PI / 2, 0, a); cr.position.set(Math.sin(a) * -(2.1 + 0.7), 0.025, Math.cos(a) * -(2.1 + 0.7)); crater.add(cr); }
}
const ND = 40;
const debris = new THREE.InstancedMesh(new THREE.BoxGeometry(0.14, 0.06, 0.12), toon(0x5c636a), ND); debris.castShadow = true; scene.add(debris);
const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), e3 = new THREE.Euler(), sc = V(1, 1, 1);

// ================= 廊下と教室のドア（x=100） =================
const hall = new THREE.Group(); hall.position.x = 100; scene.add(hall);
const doorBits = [];
{
  const f = plane(4, 20, 0xc9b79c); f.rotation.x = -Math.PI / 2; hall.add(f);
  for (const s of [-1, 1]) { const w = plane(20, 3, 0xf1e6cf); w.rotation.y = -s * Math.PI / 2; w.position.set(s * 2, 1.5, 0); hall.add(w); }
  const end = plane(4, 3, 0xe7dcc4); end.position.set(0, 1.5, -4.05); hall.add(end);
  const plate = new THREE.Mesh(new THREE.PlaneGeometry(0.5, 0.2), toon(0xffffff, { map: label('2-A', '#fff', '#212529', 256, 100, 60) })); plate.position.set(0, 2.45, -4.0); hall.add(plate);
  for (let i = 0; i < 12; i++) {
    const c = i % 3, r = Math.floor(i / 3), b = box(0.4, 0.52, 0.06, r === 1 && c === 1 ? 0xbde0fe : 0xa9714b);
    b.position.set(-0.4 + c * 0.4, 0.26 + r * 0.52, -3.95); b.userData.p0 = b.position.clone(); hall.add(b); doorBits.push(b);
  }
}
// ================= 教室（x=200） =================
const cls = new THREE.Group(); cls.position.x = 200; scene.add(cls);
const mates = [], flames = [];
let teacher;
{
  const f = plane(14, 14, 0xc9a77c); f.rotation.x = -Math.PI / 2; cls.add(f);
  const fw = plane(8, 3.2, 0xf1e6cf); fw.position.set(0, 1.6, -4.2); cls.add(fw);
  const bb = box(3.4, 1.2, 0.05, 0x2f5d50); bb.position.set(0, 1.7, -4.15); cls.add(bb);
  for (const s of [-1, 1]) { const w = plane(8, 3.2, 0xf6ecd8); w.position.set(s * 3.2, 1.6, -0.5); w.rotation.y = -s * Math.PI / 2; cls.add(w); }
  const ce = plane(8, 8, 0xfaf6ee); ce.position.set(0, 3.2, -0.5); ce.rotation.x = Math.PI / 2; cls.add(ce);
  const desk = (x, z) => { const g = new THREE.Group(); g.position.set(x, 0, z); const top = box(0.7, 0.04, 0.5, 0xd4a373); top.position.y = 0.75; g.add(top); for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const l = cyl(0.015, 0.015, 0.74, 0x868e96); l.position.set(sx * 0.31, 0.37, sz * 0.21); g.add(l); } cls.add(g); return g; };
  const mine = desk(0, -0.15);
  const burn = new THREE.Mesh(new THREE.CircleGeometry(0.2, 24), basic(0x2b1d14)); burn.rotation.x = -Math.PI / 2; burn.position.set(0.05, 0.772, -0.18); mine.add(burn);
  for (let i = 0; i < 9; i++) {
    const fl = new THREE.Mesh(new THREE.ConeGeometry(0.035 + hash(i) * 0.03, 0.14 + hash(i + 3) * 0.12, 8), basic(i % 3 ? 0xff922b : 0xffd43b, { transparent: true, opacity: 0.9 }));
    fl.position.set(-0.22 + (i % 5) * 0.11 + hash(i + 5) * 0.04, 0.85, -0.32 + Math.floor(i / 5) * 0.12); fl.userData.y0 = fl.position.y; mine.add(fl); flames.push(fl);
  }
  [[-1.3, -0.15, 1], [1.3, -0.15, -1], [-1.3, -1.8, 1], [1.3, -1.8, -1]].forEach(([x, z, turn], i) => {
    desk(x, z);
    const p = makePerson({ shirt: 0x364fc7, pants: 0x343a40, hair: [0x2b2118, 0x5c3d2e, 0x1b1b22, 0xa0522d][i % 4], scale: 0.72 });
    p.position.set(x, -0.25, z + 0.38); p.rotation.y = Math.PI; p.userData.turn = turn; cls.add(p); mates.push(p);
  });
  teacher = makePerson({ shirt: 0x6c757d, pants: 0x343a40, hair: 0x3b2f2a, scale: 0.95 });
  teacher.position.set(0.7, 0, -3.2); cls.add(teacher);
  teacher.userData.head.scale.setScalar(0.75); teacher.userData.head.position.y = 1.78;
  const m = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), basic(0x5c1a1a)); m.scale.set(1, 1.4, 0.4); m.position.set(0, -0.2, 0.46); teacher.userData.head.add(m);
  // 壊れたドアの破片（教室の後ろの床）
  for (let i = 0; i < 6; i++) { const b = box(0.4, 0.06, 0.5, 0xa9714b); b.position.set(-2.4 + hash(i) * 1.2, 0.03, 1.2 + hash(i + 2) * 1.2); b.rotation.y = hash(i + 4) * 3; cls.add(b); }
}

const GROUPS = [street, legs, crater, debris, hall, cls];
const toCam = p => camera.worldToLocal(p.clone());
const wp = V();
const setFov = f => { if (camera.fov !== f) { camera.fov = f; camera.updateProjectionMatrix(); } };

finish((t, id) => {
  GROUPS.forEach(g => g.visible = false);
  setHand(arms.L, V(0, 0, 0), 'fist', [0, 0, 0], false); setHand(arms.R, V(0, 0, 0), 'fist', [0, 0, 0], false);
  setFov(62);
  if (id === 0) {
    // 重い足でノロノロ走る（一歩ごとに沈む）
    street.visible = true;
    const ph = t / 0.75 * Math.PI, dip = Math.pow(Math.abs(Math.sin(ph)), 0.5);
    const z = -t * 0.68;
    eye(V(Math.sin(ph) * 0.05, 1.6 - 0.1 * (1 - dip), z), Math.sin(ph) * 0.03, -0.05 - 0.05 * (1 - dip), Math.sin(ph) * 0.04);
    const sw = Math.sin(ph);
    setHand(arms.L, V(-0.25, -0.42 + 0.1 * sw, -0.4 - 0.08 * sw), 'fist', [0.3, 0, -0.3]);
    setHand(arms.R, V(0.25, -0.42 - 0.1 * sw, -0.4 + 0.08 * sw), 'fist', [0.3, 0, 0.3]);
  } else if (id === 1) {
    street.visible = legs.visible = true;
    legs.position.set(0, 0, Z_STOP - 0.42);
    // 下を向いてしゃがむ → 重りを外して落とす → 立ち上がって前を見る
    const dn = eInOut(prog(t, T.look, 0.35)) * (1 - eInOut(prog(t, T.stand, 0.5)));
    const kick = t > T.impact ? Math.max(0, Math.sin(prog(t, T.impact, 0.5) * Math.PI)) * 0.25 : 0;
    eye(V(0, lerp(1.6, 1.45, dn) + kick, Z_STOP + 0.05), 0, lerp(-0.05, -1.15, dn), 0);
    legs.visible = dn > 0.3;
    weights.forEach((w, i) => {
      const fall = eIn(prog(t, T.drop + i * 0.04, T.impact - T.drop));
      w.position.set(w.userData.s * 0.13 + w.userData.s * 0.06 * prog(t, T.unstrap + 0.3, 0.2), lerp(0.18, 0.06, fall), 0.02);
      w.visible = t < T.impact + 0.05;
    });
    // 手で留め具を外す
    if (t > T.unstrap - 0.2 && t < T.drop + 0.15) {
      for (const [a, w] of [[arms.L, weights[0]], [arms.R, weights[1]]]) {
        w.getWorldPosition(wp); const h = toCam(wp.add(V(w.userData.s * 0.14, 0.12, 0.05))); const L = h.length(); if (L > 0.75) h.multiplyScalar(0.75 / L);
        h.y += Math.sin(t * 40) * 0.005;
        setHand(a, h, 'hold', [0.6, 0, 0]);
      }
    }
    anchor('weights', V(0, 0.2, Z_STOP - 0.42));
    // 陥没
    if (t > T.impact) {
      crater.visible = true; crater.position.set(0, 0, Z_STOP - 0.2); crater.scale.setScalar(eOut(prog(t, T.impact, 0.15)));
      debris.visible = true;
      for (let i = 0; i < ND; i++) {
        const k = t - T.impact, a = hash(i) * Math.PI * 2, sp = 2 + hash(i + 5) * 5, up = 3 + hash(i + 9) * 6;
        const y = Math.max(0.03, up * k - 9.8 * k * k / 2);
        q.setFromEuler(e3.set(k * 9 * hash(i + 1), k * 7, k * 5)); m4.compose(V(Math.cos(a) * sp * k, y, Z_STOP - 0.2 + Math.sin(a) * sp * k), q, sc.set(1, 1, 1)); debris.setMatrixAt(i, m4);
      }
      debris.instanceMatrix.needsUpdate = true;
    }
    anchor('crater', V(0, 0, Z_STOP - 0.2));
    // 立ち上がって構える
    if (t > T.stand) { const k = eOut(prog(t, T.stand, 0.4)); setHand(arms.L, V(-0.24, lerp(-0.6, -0.38, k), -0.42), 'fist', [0.3, 0, -0.3]); setHand(arms.R, V(0.24, lerp(-0.6, -0.38, k), -0.42), 'fist', [0.3, 0, 0.3]); }
  } else if (id === 2) {
    // 音速ダッシュ：景色と車が吹き飛ぶ
    street.visible = crater.visible = true; crater.position.set(0, 0, Z_STOP - 0.2); crater.scale.setScalar(1);
    const k = t - T.dash, z = Z_STOP - 26 * k - 22 * k * k;
    setFov(lerp(62, 100, eOut(prog(t, T.dash, 0.3))));
    eye(V(Math.sin(t * 40) * 0.03, 1.4, z), Math.sin(t * 37) * 0.01, -0.04, Math.sin(t * 3) * 0.05);
    cars.forEach((c, i) => {
      const d = c.userData.p0.z - z;   // 正なら通り過ぎた
      const f = clamp((d + 4) / 10);
      c.position.copy(c.userData.p0).add(V(Math.sign(c.userData.p0.x) * 8 * f, 5 * Math.sin(f * Math.PI) + 2 * f, -2 * f));
      c.rotation.set(f * 2, f * 3, Math.sign(c.userData.p0.x) * f * 4);
    });
  } else if (id === 3) {
    // 廊下を突っ込んでドアを粉砕
    hall.visible = true;
    const k = prog(t, T.door, T.smash - T.door);
    setFov(90);
    eye(V(100, 1.5, lerp(5, -3.3, eIn(k))), 0, 0, 0);
    doorBits.forEach((b, i) => {
      const s = Math.max(0, t - T.smash), a = hash(i) * Math.PI * 2;
      b.position.copy(b.userData.p0).add(V(Math.cos(a) * 3 * s, 2 * s * hash(i + 3) - 4 * s * s, -6 * s));
      b.rotation.set(s * 8 * hash(i + 1), s * 6, s * 5 * hash(i + 2));
    });
  } else {
    // 着席：机が燃えてる・みんな振り向く・先生ぼうぜん → グッド
    cls.visible = true;
    eye(V(200, 1.22, 0.32), Math.sin(t * 0.7) * 0.01, -0.16, 0);
    flames.forEach((f, i) => { const s = 0.8 + 0.4 * Math.sin(t * 20 + i * 2.1); f.scale.set(1, s, 1); f.position.y = f.userData.y0 + (s - 1) * 0.05; f.rotation.y = t * 3 + i; });
    const tk = eOut(prog(t, T.seat + 0.15, 0.35));
    mates.forEach(p => { p.userData.head.rotation.y = p.userData.turn ? p.userData.turn * 2.4 * tk : 0; p.rotation.y = Math.PI - (p.userData.turn === 0 ? Math.PI * tk : 0); });
    teacher.userData.arms[0].rotation.z = -0.4; teacher.userData.arms[1].rotation.z = 0.4;
    const th = eBack(prog(t, T.thumb, 0.3));
    if (t > T.thumb - 0.05) { setHand(arms.R, V(0.11, lerp(-0.5, -0.1, th), -0.42), 'thumb', [0.1, 0.4, 0.1]); anchor('thumb', arms.R.hand); }
  }
});
function eBack(k){ k = clamp(k); const c = 1.7; return 1 + (c + 1) * Math.pow(k - 1, 3) + c * Math.pow(k - 1, 2); }
