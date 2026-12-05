// ---------- キャラ(伏黒恵・伏黒甚爾)・舞台 ----------
const WORLD = buildWorld(scene); const ENV = WORLD.env; for (const n in ENV) ENV[n].g.visible = n === 'S';
{ const e = ENV.S; scene.fog = new THREE.Fog(e.fog[0], e.fog[1], e.fog[2]); hemi.color.set(e.hemi[0]); hemi.groundColor.set(e.hemi[1]); }
scene.remove(moonL); const sunL = new THREE.DirectionalLight(0x9ab0ff, 0.7); sunL.position.set(-12, 40, 20); scene.add(sunL);
const MG = makeMegumi(scene), TJ = makeToji(scene);
const camL = new THREE.PointLight(0xfff0e0, 2.4, 9, 1.6); camera.add(camL); // アップで顔が暗くならないように、カメラの近くを照らす
// ---- 脱兎(白いウサギ・赤い目) ----
const rbW = new THREE.MeshLambertMaterial({ color: 0xf4f4f8, emissive: 0x5a5a66 }), rbP = new THREE.MeshLambertMaterial({ color: 0xf0a0b0, emissive: 0x402028 }), rbR = new THREE.MeshBasicMaterial({ color: 0xe02030 });
function makeRabbit() { const g = new THREE.Group(); const b = (w, h, d, m, x, y, z, rx = 0, rz = 0) => { const me = new THREE.Mesh(BOX, m); me.scale.set(w, h, d); me.position.set(x, y, z); me.rotation.set(rx, 0, rz); g.add(me); return me; };
  b(0.3, 0.28, 0.5, rbW, 0, 0.3, 0); b(0.24, 0.22, 0.24, rbW, 0, 0.42, 0.3); [-1, 1].forEach(s => { b(0.07, 0.32, 0.05, rbW, s * 0.07, 0.68, 0.26, -0.25, s * 0.12); b(0.035, 0.24, 0.02, rbP, s * 0.07, 0.68, 0.285, -0.25, s * 0.12); b(0.05, 0.05, 0.04, rbR, s * 0.07, 0.46, 0.43); b(0.1, 0.12, 0.2, rbW, s * 0.1, 0.1, 0.12); b(0.12, 0.2, 0.22, rbW, s * 0.12, 0.14, -0.14); }); b(0.1, 0.1, 0.1, rbW, 0, 0.34, -0.28); scene.add(g); return g; }
const RB = Array.from({ length: 76 }, (_, i) => { const g = makeRabbit(); g.visible = false; return { g, i, a: rnd(i * 3.1) * PI * 2, r: Math.sqrt(rnd(i * 5.7)) * 1.5, y: 0.1 + rnd(i * 7.3) * 2.2, t0: 4.95 + i * 0.016, sx: (rnd(i * 2.3) - 0.5) * 0.8 }; });
// ---- 満象(ピンクの大きな象・赤い布・金の模様) ----
const EL = (() => { const g = new THREE.Group(); scene.add(g); const pk = new THREE.MeshLambertMaterial({ color: 0xf0b6c0, emissive: 0x4a2a32 }), pk2 = new THREE.MeshLambertMaterial({ color: 0xe6a4b0, emissive: 0x402228 }), rd = new THREE.MeshLambertMaterial({ color: 0xc01820, emissive: 0x300408 }), gd = new THREE.MeshLambertMaterial({ color: 0xd8b030, emissive: 0x4a3808 }), iv = new THREE.MeshLambertMaterial({ color: 0xf4f0e8, emissive: 0x504c44 }), bk = new THREE.MeshBasicMaterial({ color: 0x14141c });
  const b = (w, h, d, m, x, y, z, rx = 0, ry = 0, rz = 0, par = g) => { const me = new THREE.Mesh(BOX, m); me.scale.set(w, h, d); me.position.set(x, y, z); me.rotation.set(rx, ry, rz); par.add(me); return me; };
  b(4.2, 2.6, 2.4, pk, 0, 3.1, 0); b(4.4, 0.35, 2.6, rd, 0, 4.5, -0.1); b(0.35, 1.7, 2.6, rd, 2.2, 3.7, -0.1); b(0.35, 1.7, 2.6, rd, -2.2, 3.7, -0.1);
  [[-1.4, 1], [1.4, 1], [-1.4, -1], [1.4, -1]].forEach(([x, zs]) => { b(0.95, 2.0, 0.95, pk2, x, 1.0, zs * 0.8); [0.6, 1.0, 1.4].forEach(y => b(1.0, 0.1, 1.0, gd, x, y, zs * 0.8)); b(1.0, 0.25, 1.0, iv, x, 0.12, zs * 0.8); });
  const hd = new THREE.Group(); hd.position.set(2.5, 3.6, 0); g.add(hd); b(1.9, 1.9, 1.8, pk, 0, 0, 0, 0, 0, 0, hd); b(1.9, 0.4, 1.9, rd, 0.1, 1.05, 0, 0, 0, 0, hd); b(0.1, 1.0, 1.0, gd, 1.0, 0.2, 0, 0, 0, 0, hd); [-1, 1].forEach(s => { b(0.18, 0.18, 0.04, bk, 0.96, 0.25, s * 0.55, 0, 0, 0, hd); b(0.35, 1.8, 1.5, pk2, -0.2, 0.2, s * 1.1, 0, s * -0.25, 0, hd); b(0.1, 1.8, 0.2, rd, -0.2, 0.2, s * 0.45, 0, s * -0.25, 0, hd); b(1.7, 0.2, 0.2, iv, 1.5, -0.55, s * 0.55, 0, 0, -0.35, hd); });
  const tr = []; let par = hd; for (let i = 0; i < 5; i++) { const t = new THREE.Group(); t.position.set(i ? 0 : 1.0, i ? -0.55 : -0.2, 0); par.add(t); b(0.55 - i * 0.05, 0.62, 0.55 - i * 0.05, i % 2 ? pk2 : pk, 0, -0.3, 0, 0, 0, 0, t); b(0.6 - i * 0.05, 0.08, 0.6 - i * 0.05, gd, 0, -0.1, 0, 0, 0, 0, t); tr.push(t); par = t; }
  b(0.2, 1.2, 0.2, pk2, -2.2, 3.0, 0, 0, 0, 0.3); g.userData.trunk = tr; return g; })();
// ---- ウサギ印(恵の両手) ----
const SIGN = (() => { const g = new THREE.Group(); const sk = new THREE.MeshLambertMaterial({ color: 0xf2cdb0, emissive: 0x403028 }); [-1, 1].forEach(s => { const f = new THREE.Mesh(BOX, sk); f.scale.set(0.12, 0.1, 0.1); f.position.set(s * 0.1, 0, 0); g.add(f); for (const k of [-1, 1]) { const e = new THREE.Mesh(BOX, sk); e.scale.set(0.035, 0.16, 0.035); e.position.set(s * 0.1 + k * 0.03, 0.12, 0); e.rotation.z = k * -0.22; g.add(e); } }); g.visible = false; scene.add(g); return g; })();
const shadowEl = new THREE.Mesh(new THREE.CircleGeometry(1, 32), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0.5, depthWrite: false })); shadowEl.rotation.x = -PI / 2; shadowEl.position.y = 0.06; shadowEl.visible = false; scene.add(shadowEl);
// ---- ポーズ ----
const PRE = {
  idle: { Rf: .05, Rab: .1, Lf: .05, Lab: .1 },
  walkA: { Rf: -.5, Lf: .5, lr: .6, ll: -.6, Rab: .1, Lab: .1, lean: .08 }, walkB: { Rf: .5, Lf: -.5, lr: -.6, ll: .6, Rab: .1, Lab: .1, lean: .08 },
  stern: { Rf: .1, Rab: .1, Lf: .1, Lab: .1, headP: .05, lean: .08 },
  seal: { Rf: 1.5, Rab: -.4, Lf: 1.5, Lab: -.4, lean: .1, headP: .1, lr: .2, ll: -.2 },
  look: { headP: -.5, Rf: .1, Lf: .1, lean: -.15 },
  stagger: { lean: -.5, Rf: -.4, Lf: .5, lr: -.4, ll: .4, headP: -.4 },
  brace: { Rf: 3.0, Lf: 3.0, Rab: .15, Lab: .15, lean: -.1, lr: .7, ll: .7, headP: -.4 },
  strain: { Rf: 3.05, Lf: 3.05, Rab: .1, Lab: .1, lean: -.25, lr: 1.0, ll: 1.0, headP: -.5 },
  push: { Rf: 3.1, Lf: 3.1, Rab: .3, Lab: .3, lean: -.45, lr: .6, ll: -.2, headP: -.5 },
  windT: { Rf: 2.6, Lf: 2.2, Rab: .7, Lab: .7, lean: .1, twist: 1.1, lr: .6, ll: -.3 },
  throwT: { Rf: 1.9, Lf: 1.9, Rab: .5, Lab: .5, lean: .5, twist: -1.2, lr: .8, ll: -.6 },
  dust: { Rf: .5, Rab: .5, Lf: .9, Lab: .3, lean: .1, headP: .15 },
};
const POSEK = ['Rf', 'Rab', 'Lf', 'Lab', 'lr', 'll', 'lean', 'twist', 'headP', 'headY', 'ko', 'flip', 'spin', 'roll'];
const DEF = { Rf: .05, Rab: .1, Lf: .05, Lab: .1 };
function compile(keys) { let cur = { x: 0, y: 0, z: 0, yaw: 0 }; return keys.map(k => { const o = k[2] || {}; cur = { x: o.x ?? cur.x, y: o.y ?? cur.y, z: o.z ?? cur.z, yaw: o.yaw ?? cur.yaw }; const p = { ...DEF, ...PRE[k[1]] }; for (const n of POSEK) p[n] ??= 0; return { t: k[0], p, pos: { ...cur }, snap: o.e === 'snap' }; }); }
function evalActor(keys, t, bob) {
  let i = 0; while (i < keys.length - 1 && keys[i + 1].t <= t) i++; const a = keys[i], b = keys[Math.min(i + 1, keys.length - 1)]; const s = {}; const names = [...POSEK, 'x', 'y', 'z', 'yaw'];
  const val = (k, n) => (n === 'x' || n === 'y' || n === 'z' || n === 'yaw') ? k.pos[n] : k.p[n];
  if (a === b || b.snap) { for (const n of names) s[n] = val(a, n); }
  else { const h = b.t - a.t, u = clamp((t - a.t) / h), u2 = u * u, u3 = u2 * u; const prev = keys[i - 1], next = keys[i + 2]; const h00 = 2 * u3 - 3 * u2 + 1, h10 = u3 - 2 * u2 + u, h01 = -2 * u3 + 3 * u2, h11 = u3 - u2;
    for (const n of names) { const p0 = val(a, n), p1 = val(b, n), sl = (p1 - p0) / h; let m0 = (prev && !a.snap) ? (p1 - val(prev, n)) / (b.t - prev.t) : sl; let m1 = (next && !next.snap) ? (val(next, n) - p0) / (next.t - a.t) : sl; m0 *= 0.85; m1 *= 0.85; if (m0 * sl < 0) m0 = 0; if (m1 * sl < 0) m1 = 0;
      let v = h00 * p0 + h10 * h * m0 + h01 * p1 + h11 * h * m1; const lo = Math.min(p0, p1), hi = Math.max(p0, p1), ex = 0.18 * (hi - lo); s[n] = Math.min(hi + ex, Math.max(lo - ex, v)); } }
  const br = Math.sin(t * 2.4 + bob) * 0.02; s.lean = (s.lean ?? 0) + br; s.Rf += br; s.Lf += br; return s; }
const MZ = 9.4, TZ = -5.0; // 恵(+z側・-zを向く)、甚爾(-z側・+zを向く)
const MK = compile([[0, 'idle', { x: 0, y: 0, z: MZ, yaw: PI }], [2.2, 'stern'], [3.8, 'stern'], [4.0, 'seal'], [4.9, 'seal'], [5.3, 'stern'], [7.4, 'stern'], [7.8, 'look'], [9.6, 'look'], [9.9, 'stagger', { z: MZ + 0.7 }], [10.6, 'stern'], [16.6, 'stern']]);
const TK = compile([[0, 'walkA', { x: 0, y: 0, z: -15, yaw: 0 }], [0.6, 'walkB', { z: -12.4 }], [1.2, 'walkA', { z: -10 }], [1.8, 'walkB', { z: -7.4 }], [2.4, 'idle', { z: TZ }], [9.0, 'idle'], [9.5, 'brace'], [9.8, 'strain', { y: -0.18 }], [10.2, 'strain', { y: -0.25 }], [11.0, 'strain', { y: -0.2 }], [11.25, 'push', { y: 0 }], [11.7, 'windT'], [12.0, 'throwT'], [12.6, 'idle'], [13.4, 'idle'], [14.0, 'dust'], [14.9, 'dust'], [15.6, 'idle'], [16.6, 'idle']]);
const bodyOf = (C, y = 0.45) => worldOf(C.torso, [0, y, 0]); const headOf = C => worldOf(C.headPivot, [0, 4 * PX, 0]); const handW = (C, side) => worldOf(side === 'R' ? C.armR : C.armL, [0, -12 * PX - 0.05, 0]);

