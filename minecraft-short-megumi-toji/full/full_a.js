// ---------- キャラ(伏黒恵・伏黒甚爾)・舞台 ----------
const WORLD = buildWorld(scene); const ENV = WORLD.env; for (const n in ENV) ENV[n].g.visible = n === 'S';
{ const e = ENV.S; scene.fog = new THREE.Fog(e.fog[0], e.fog[1], e.fog[2]); hemi.color.set(e.hemi[0]); hemi.groundColor.set(e.hemi[1]); }
scene.remove(moonL); const sunL = new THREE.DirectionalLight(0x9ab0ff, 0.7); sunL.position.set(-12, 40, 20); scene.add(sunL);
const MG = makeMegumi(scene), TJ = makeToji(scene);
renderer.localClippingEnabled = true;
const camL = new THREE.PointLight(0xfff0e0, 2.4, 9, 1.6); camera.add(camL); // アップで顔が暗くならないように、カメラの近くを照らす
// ---- 脱兎(白いウサギ・赤い目) ----
const rbW = new THREE.MeshLambertMaterial({ color: 0xf4f4f8, emissive: 0x5a5a66 }), rbP = new THREE.MeshLambertMaterial({ color: 0xf0a0b0, emissive: 0x402028 }), rbR = new THREE.MeshBasicMaterial({ color: 0xe02030 });
function makeRabbit() { const g = new THREE.Group(); const b = (w, h, d, m, x, y, z, rx = 0, rz = 0) => { const me = new THREE.Mesh(BOX, m); me.scale.set(w, h, d); me.position.set(x, y, z); me.rotation.set(rx, 0, rz); g.add(me); return me; };
  b(0.3, 0.28, 0.5, rbW, 0, 0.3, 0); b(0.24, 0.22, 0.24, rbW, 0, 0.42, 0.3); [-1, 1].forEach(s => { b(0.07, 0.32, 0.05, rbW, s * 0.07, 0.68, 0.26, -0.25, s * 0.12); b(0.035, 0.24, 0.02, rbP, s * 0.07, 0.68, 0.285, -0.25, s * 0.12); b(0.05, 0.05, 0.04, rbR, s * 0.07, 0.46, 0.43); b(0.1, 0.12, 0.2, rbW, s * 0.1, 0.1, 0.12); b(0.12, 0.2, 0.22, rbW, s * 0.12, 0.14, -0.14); }); b(0.1, 0.1, 0.1, rbW, 0, 0.34, -0.28); scene.add(g); return g; }
const RB = Array.from({ length: 76 }, (_, i) => { const g = makeRabbit(); g.visible = false; return { g, i, a: rnd(i * 3.1) * PI * 2, r: Math.sqrt(rnd(i * 5.7)) * 1.5, y: 0.1 + rnd(i * 7.3) * 2.2, t0: 4.95 + i * 0.016, sx: (rnd(i * 2.3) - 0.5) * 0.8 }; });
// ---- 満象(ピンクの大きな象・赤い布・金の模様) ----
function makeEle() { const g = new THREE.Group(); scene.add(g); const pk = new THREE.MeshLambertMaterial({ color: 0xf0b6c0, emissive: 0x4a2a32 }), pk2 = new THREE.MeshLambertMaterial({ color: 0xe6a4b0, emissive: 0x402228 }), rd = new THREE.MeshLambertMaterial({ color: 0xc01820, emissive: 0x300408 }), gd = new THREE.MeshLambertMaterial({ color: 0xd8b030, emissive: 0x4a3808 }), iv = new THREE.MeshLambertMaterial({ color: 0xf4f0e8, emissive: 0x504c44 }), bk = new THREE.MeshBasicMaterial({ color: 0x14141c });
  const b = (w, h, d, m, x, y, z, rx = 0, ry = 0, rz = 0, par = g) => { const me = new THREE.Mesh(BOX, m); me.scale.set(w, h, d); me.position.set(x, y, z); me.rotation.set(rx, ry, rz); par.add(me); return me; };
  b(4.2, 2.6, 2.4, pk, 0, 3.1, 0); b(4.4, 0.35, 2.6, rd, 0, 4.5, -0.1); b(0.35, 1.7, 2.6, rd, 2.2, 3.7, -0.1); b(0.35, 1.7, 2.6, rd, -2.2, 3.7, -0.1);
  [[-1.4, 1], [1.4, 1], [-1.4, -1], [1.4, -1]].forEach(([x, zs]) => { b(0.95, 2.0, 0.95, pk2, x, 1.0, zs * 0.8); [0.6, 1.0, 1.4].forEach(y => b(1.0, 0.1, 1.0, gd, x, y, zs * 0.8)); b(1.0, 0.25, 1.0, iv, x, 0.12, zs * 0.8); });
  const hd = new THREE.Group(); hd.position.set(2.5, 3.6, 0); g.add(hd); b(1.9, 1.9, 1.8, pk, 0, 0, 0, 0, 0, 0, hd); b(1.9, 0.4, 1.9, rd, 0.1, 1.05, 0, 0, 0, 0, hd); b(0.1, 1.0, 1.0, gd, 1.0, 0.2, 0, 0, 0, 0, hd); [-1, 1].forEach(s => { b(0.18, 0.18, 0.04, bk, 0.96, 0.25, s * 0.55, 0, 0, 0, hd); b(0.35, 1.8, 1.5, pk2, -0.2, 0.2, s * 1.1, 0, s * -0.25, 0, hd); b(0.1, 1.8, 0.2, rd, -0.2, 0.2, s * 0.45, 0, s * -0.25, 0, hd); b(1.7, 0.2, 0.2, iv, 1.5, -0.55, s * 0.55, 0, 0, -0.35, hd); });
  const tr = []; let par = hd; for (let i = 0; i < 5; i++) { const t = new THREE.Group(); t.position.set(i ? 0 : 1.0, i ? -0.55 : -0.2, 0); par.add(t); b(0.55 - i * 0.05, 0.62, 0.55 - i * 0.05, i % 2 ? pk2 : pk, 0, -0.3, 0, 0, 0, 0, t); b(0.6 - i * 0.05, 0.08, 0.6 - i * 0.05, gd, 0, -0.1, 0, 0, 0, 0, t); tr.push(t); par = t; }
  b(0.2, 1.2, 0.2, pk2, -2.2, 3.0, 0, 0, 0, 0.3); g.userData.trunk = tr; return g; }
const EL = makeEle(), EL2 = makeEle(), EL2a = makeEle(), EL2b = makeEle(); EL2.visible = EL2a.visible = EL2b.visible = false;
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
const bodyOf = (C, y = 0.45) => worldOf(C.torso, [0, y, 0]); const headOf = C => worldOf(C.headPivot, [0, 4 * PX, 0]); const handW = (C, side) => worldOf(side === 'R' ? C.armR : C.armL, [0, -12 * PX - 0.05, 0]);


// ================= ここから後半(鵺・玉犬・蝦蟇・魔虚羅・領域) =================
// ---- 甚爾の釈魂刀と天逆鉾 ----
const swordMat = new THREE.MeshBasicMaterial({ color: 0xf2f6ff, toneMapped: false });
const KAT = new THREE.Group(); { const bl = new THREE.Mesh(BOX, swordMat); bl.scale.set(0.045, 1.15, 0.03); bl.position.y = -0.76; KAT.add(bl); const gd = new THREE.Mesh(BOX, new THREE.MeshLambertMaterial({ color: 0xd8b848 })); gd.scale.set(0.16, 0.04, 0.1); gd.position.y = -0.18; KAT.add(gd); const hl = new THREE.Mesh(BOX, new THREE.MeshLambertMaterial({ color: 0x1a1214 })); hl.scale.set(0.05, 0.3, 0.05); hl.position.y = -0.02; KAT.add(hl); KAT.position.y = -12 * PX; TJ.armR.add(KAT); KAT.visible = false; }
const SPEAR = new THREE.Group(); { const sh = new THREE.Mesh(BOX, new THREE.MeshBasicMaterial({ color: 0xffd860, toneMapped: false })); sh.scale.set(0.07, 2.2, 0.07); sh.position.y = -1.0; SPEAR.add(sh); const bl = new THREE.Mesh(BOX, new THREE.MeshBasicMaterial({ color: 0xff7ab0, toneMapped: false })); bl.scale.set(0.3, 0.8, 0.05); bl.position.y = -2.4; SPEAR.add(bl); for (let k = 0; k < 4; k++) { const pr = new THREE.Mesh(BOX, new THREE.MeshBasicMaterial({ color: 0xffd860, toneMapped: false })); pr.scale.set(0.35, 0.05, 0.05); pr.position.y = -2.0 - k * 0.1; SPEAR.add(pr); } SPEAR.position.y = -12 * PX; TJ.armR.add(SPEAR); SPEAR.visible = false; }
// ---- 鵺(橙の大きな鳥・翼・長い尾・電気) ----
function makeNue() { const g = new THREE.Group(); scene.add(g); const or = new THREE.MeshLambertMaterial({ color: 0xe88a30, emissive: 0x6a3008 }), or2 = new THREE.MeshLambertMaterial({ color: 0xc86a1c, emissive: 0x4a2004 }), yl = new THREE.MeshBasicMaterial({ color: 0xffd860, toneMapped: false }), wh = new THREE.MeshLambertMaterial({ color: 0xf4eee0, emissive: 0x504a40 });
  const b = (w, h, d, m, x, y, z, rx = 0, ry = 0, rz = 0, par) => { const me = new THREE.Mesh(BOX, m); me.scale.set(w, h, d); me.position.set(x, y, z); me.rotation.set(rx, ry, rz); par.add(me); return me; };
  const front = new THREE.Group(), back = new THREE.Group(); g.add(front, back);
  b(1.0, 0.9, 1.2, or, 0, 0, 0.7, 0, 0, 0, front); b(0.7, 0.7, 0.7, or2, 0, 0.35, 1.7, 0, 0, 0, front); b(0.28, 0.2, 0.5, yl, 0, 0.3, 2.2, 0.2, 0, 0, front); [-1, 1].forEach(s => { b(0.12, 0.12, 0.06, new THREE.MeshBasicMaterial({ color: 0x14141c }), s * 0.22, 0.5, 2.06, 0, 0, 0, front); b(0.3, 0.2, 0.3, wh, s * 0.22, 0.85, 1.6, 0, 0, s * 0.3, front); });
  b(0.9, 0.8, 1.4, or2, 0, 0, -0.6, 0, 0, 0, back); b(0.5, 0.4, 2.4, or, 0, -0.1, -2.3, 0.1, 0, 0, back); b(0.9, 0.3, 1.4, or2, 0, -0.1, -3.9, 0.15, 0, 0, back); [-1, 1].forEach(s => { b(0.14, 1.1, 0.14, yl, s * 0.28, -0.85, -0.4, 0.2, 0, 0, back); [-1, 0, 1].forEach(c => b(0.05, 0.05, 0.35, yl, s * 0.28 + c * 0.1, -1.4, -0.2, 0, 0, 0, back)); });
  const wings = [-1, 1].map(s => { const w = new THREE.Group(); w.position.set(s * 0.5, 0.3, 0.7); front.add(w); b(2.0, 0.12, 1.1, or, s * 1.0, 0, 0, 0, 0, 0, w); const o = new THREE.Group(); o.position.set(s * 2.0, 0, 0); w.add(o); b(2.2, 0.1, 0.9, or2, s * 1.1, 0, -0.1, 0, 0, 0, o); b(1.2, 0.08, 0.5, yl, s * 1.8, 0.02, -0.3, 0, 0, 0, o); return { w, o, s }; });
  g.userData = { front, back, wings }; return g; }
function flapNue(N, t, amp = 0.7) { N.userData.wings.forEach(({ w, o, s }) => { const a = Math.sin(t * 11) * amp; w.rotation.z = -s * a; o.rotation.z = -s * a * 0.6; }); }
const NUE = makeNue(), NUE_A = makeNue(), NUE_B = makeNue(); NUE.visible = NUE_A.visible = NUE_B.visible = false;
// ---- 玉犬(渾) ----
function makeDog(s = 0.17) { const d = tamainu(); d.scale.setScalar(s); d.rotation.order = 'YXZ'; const w = new THREE.Group(); w.add(d); scene.add(w); w.userData.model = d; return w; }
const DOG = makeDog(0.17);
// ---- 蝦蟇(羽つき) ----
function makeToad(s = 0.13) { const t = gama(); t.scale.setScalar(s); const w = new THREE.Group(); w.add(t); const wm = new THREE.MeshLambertMaterial({ color: 0xc8e8d0, emissive: 0x405048, side: THREE.DoubleSide }); const wings = [-1, 1].map(sg => { const g = new THREE.Group(); g.position.set(sg * 0.5, 1.0, -0.2); const wi = new THREE.Mesh(BOX, wm); wi.scale.set(1.5, 0.05, 0.9); wi.position.set(sg * 0.75, 0, 0); g.add(wi); w.add(g); return { g, sg }; }); w.userData = { wings, model: t }; scene.add(w); return w; }
const TOADS = Array.from({ length: 4 }, () => makeToad(0.14)); TOADS.forEach(t => (t.visible = false));
// ---- 魔虚羅 ----
const MH = mahoraga(); MH.scale.setScalar(0.082); const MHW = new THREE.Group(); MHW.add(MH); scene.add(MHW); MHW.visible = false; const MR = MH.userData.rig, MHALO = MH.userData.halo;
function poseM(s) { MHW.position.set(s.x, s.y, s.z); MHW.rotation.y = s.yaw; MR.hips.rotation.set(s.flip ?? 0, 0, s.roll ?? 0); MR.torso.rotation.set(s.lean ?? 0, s.twist ?? 0, 0); MR.neck.rotation.x = s.headP ?? 0;
  MR.arms[0].rotation.set(-(s.Rf ?? 0.05), 0, -(s.Rab ?? 0.1)); MR.arms[1].rotation.set(-(s.Lf ?? 0.05), 0, (s.Lab ?? 0.1)); MR.legs[0].rotation.x = -(s.lr ?? 0); MR.legs[1].rotation.x = -(s.ll ?? 0); MR.hips.position.y = 13 * Math.cos(Math.max(Math.abs(s.lr ?? 0), Math.abs(s.ll ?? 0))); }
// ---- 影の円盤(召喚・領域) ----
const SHD = new THREE.Mesh(new THREE.CircleGeometry(1, 48), new THREE.MeshBasicMaterial({ color: 0x07103a, transparent: true, opacity: 0.94, depthWrite: false })); SHD.rotation.x = -PI / 2; SHD.position.y = 0.07; SHD.visible = false; scene.add(SHD);
const SHM = new THREE.Mesh(new THREE.CircleGeometry(1, 48), new THREE.MeshBasicMaterial({ color: 0x07103a, transparent: true, opacity: 0.94, depthWrite: false })); SHM.rotation.x = -PI / 2; SHM.position.y = 0.07; SHM.visible = false; scene.add(SHM);
const DOM = new THREE.Mesh(new THREE.CircleGeometry(1, 64), new THREE.ShaderMaterial({ transparent: true, depthWrite: false, uniforms: { time: { value: 0 }, a: { value: 1 } },
  vertexShader: 'varying vec2 vU; void main(){ vU=position.xy; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
  fragmentShader: 'uniform float time,a; varying vec2 vU; void main(){ float r=length(vU); float w=0.5+0.5*sin(r*38.0-time*5.0)*sin(atan(vU.y,vU.x)*7.0+time*1.5); vec3 c=mix(vec3(0.01,0.02,0.1),vec3(0.06,0.16,0.62),w*0.5*(1.0-r)); c+=vec3(0.2,0.6,1.0)*pow(max(0.0,1.0-abs(r-0.97)*30.0),2.0)*1.4; gl_FragColor=vec4(c,a*(0.96-0.1*r));}' }));
DOM.rotation.x = -PI / 2; DOM.position.y = 0.08; DOM.visible = false; scene.add(DOM);
// ---- 鎖(万里ノ鎖) ----
const CHAIN = Array.from({ length: 36 }, () => { const m = new THREE.Mesh(BOX, new THREE.MeshBasicMaterial({ color: 0xdfe6f0, toneMapped: false })); m.visible = false; scene.add(m); return m; });
// ---- 血(恵の額から) ----
const BLOOD = new THREE.Mesh(BOX, new THREE.MeshBasicMaterial({ color: 0xb01020 })); BLOOD.scale.set(0.05, 0.28, 0.02); BLOOD.position.set(-0.06, 0.12, 0.245); MG.head.add(BLOOD); BLOOD.visible = false; const BLOOD2 = BLOOD.clone(); BLOOD2.scale.set(0.04, 0.2, 0.02); BLOOD2.position.set(0.04, 0.16, 0.245); MG.head.add(BLOOD2); BLOOD2.visible = false;
// ---- 第2波の脱兎・玉犬・蝦蟇・満象・鵺(領域から無限に出てくる式神) ----
const RB2 = Array.from({ length: 64 }, (_, i) => { const g = makeRabbit(); g.visible = false; return { g, i, ang: rnd(i * 4.3) * PI * 2, rad: 11 + rnd(i * 6.1) * 8, tIn: 63.2 + i * 0.07, tHit: 64.4 + rnd(i * 3.9) * 5.4 }; });
const DG2 = Array.from({ length: 5 }, (_, i) => ({ g: makeDog(0.13), i, ang: i * 1.26 + 0.4, rad: 14, tIn: 63.4 + i * 0.5, tHit: 65.0 + i * 0.9 }));
const TD2 = Array.from({ length: 5 }, (_, i) => ({ g: makeToad(0.11), i, ang: i * 1.26 + 1.0, rad: 13, tIn: 63.6 + i * 0.5, tHit: 65.4 + i * 0.9 }));
const EL3 = [makeEle(), makeEle()]; const EL3S = EL3.map((e, i) => ({ g: e, ang: i ? 2.4 : 5.2, rad: 15, tIn: 64.0 + i * 1.2, tHit: 66.8 + i * 1.6 })); EL3.forEach(e => { e.visible = false; e.scale.setScalar(0.7); });
const NU3 = [makeNue(), makeNue(), makeNue()]; const NU3S = NU3.map((n, i) => ({ g: n, ang: i * 2.1, tIn: 64.6 + i * 0.5, tHit: 67.4 + i * 0.9 })); NU3.forEach(n => { n.visible = false; n.scale.setScalar(0.8); });
// ---- ポーズ(後半の追加) ----
Object.assign(PRE, {
  summon: { Rf: 1.5, Rab: 0.3, Lf: 0.6, Lab: 0.4, lean: 0.1, headP: -0.2 },
  hang: { Rf: 3.1, Lf: 3.1, Rab: 0.1, Lab: 0.1, lr: 0.2, ll: -0.2, lean: 0.05 },
  tumble: { flip: -3.0, lean: -0.2, Rf: -0.8, Lf: -0.8, Rab: 0.7, Lab: 0.7, lr: 0.4, ll: -0.3 },
  landing: { lean: 0.9, lr: 1.1, ll: 0.6, Rf: 1.0, Lf: 0.5, headP: -0.2 },
  crouch: { Rf: 0.9, Lf: 0.6, lean: 0.55, lr: 0.9, ll: 0.9, headP: -0.2 },
  jumpT: { Rf: 2.6, Lf: 1.2, Rab: 0.3, Lab: 0.4, lean: -0.1, lr: 1.1, ll: 0.1, headP: -0.2 },
  dive: { Rf: 3.0, Lf: 1.4, Rab: 0.2, Lab: 0.5, lean: 0.6, lr: 0.3, ll: 0.5, headP: 0.2 },
  slashDive: { Rf: 2.2, Lf: 0.8, Rab: 0.1, Lab: 0.4, lean: 1.0, lr: 0.9, ll: -0.4, twist: -0.6 },
  slashR: { Rf: 1.7, Rab: 0, Lf: 0.4, Lab: 0.3, lean: 0.5, lr: 0.9, ll: -0.7, twist: -1.0, headP: 0.1 },
  slashL: { Rf: 1.7, Rab: 0, Lf: 0.4, Lab: 0.3, lean: 0.5, lr: -0.7, ll: 0.9, twist: 1.0, headP: 0.1 },
  slashV: { Rf: 3.0, Lf: 1.0, lean: 0.7, lr: 0.8, ll: -0.5, twist: 0.2 },
  bound: { Rf: 0.5, Rab: 1.35, Lf: 0.5, Lab: 1.35, lr: -0.45, ll: 0.45, lean: 0.05, headP: 0.1 },
  hurt: { lean: -0.8, Rf: -0.6, Lf: -0.6, Rab: 0.9, Lab: 0.9, lr: -0.5, ll: 0.3, headP: -0.5 },
  kickW: { lean: 0.2, lr: -0.9, ll: 0.3, Rf: 0.8, Lf: 0.2 },
  kick: { lr: 1.5, ll: -0.3, lean: -0.3, Rf: 0.9, Lf: 0.2, Lab: 0.6 },
  punchR: { Rf: 1.57, Rab: 0, Lf: 1.1, Lab: -0.2, lean: 0.65, lr: 0.9, ll: -0.7, twist: -0.5, headP: 0.1 },
  punchL: { Lf: 1.57, Lab: 0, Rf: 1.1, Rab: -0.2, lean: 0.65, lr: -0.7, ll: 0.9, twist: 0.5, headP: 0.1 },
  windR: { Rf: -0.4, Lf: 1.3, Lab: -0.2, lean: -0.25, twist: 0.6, lr: 0.4, ll: -0.3, headP: 0.1 },
  windL: { Lf: -0.4, Rf: 1.3, Rab: -0.2, lean: -0.25, twist: -0.6, lr: -0.3, ll: 0.4, headP: 0.1 },
  sit: { lr: 1.4, ll: 1.4, lean: -0.15, Rf: 0.3, Lf: 0.3, headP: 0.5 },
  sealM: { Rf: 1.6, Rab: -0.3, Lf: 1.6, Lab: -0.3, lean: 0.1, headP: 0.2 },
  caught: { Rf: 2.4, Lf: 0.4, Rab: 0.5, lean: -0.3, lr: 0.3, ll: -0.3, headP: -0.2 },
  flung: { flip: -1.2, lean: -0.3, Rf: -0.6, Lf: -0.6, Rab: 0.8, Lab: 0.8, lr: 0.4, ll: -0.3 },
  chainT: { Rf: 1.9, Lf: 0.5, Rab: 0.4, lean: 0.4, twist: -0.8, lr: 0.9, ll: -0.5 },
  grapple: { Rf: 1.55, Lf: 1.55, Rab: -0.1, Lab: -0.1, lean: 0.45, lr: 0.9, ll: -0.5, headP: 0.1 },
  stab: { Rf: 3.14, Lf: 1.0, lean: 0.3, lr: 0.3, ll: 0.3, headP: 0.2 },
  urge: { Rf: 1.0, Rab: 0.6, Lf: 0.4, Lab: 0.3, lean: 0.05, headP: 0.1 },
  sealD: { Rf: 1.6, Rab: -0.3, Lf: 1.6, Lab: -0.3, lean: 0.15, headP: 0.3 },
  spearUp: { Rf: 3.14, Lf: 1.4, lean: -0.2, lr: 0.4, ll: -0.2, headP: -0.2 },
  spearCut: { Rf: 2.0, Lf: 1.0, lean: 0.9, lr: 1.0, ll: -0.6, twist: -0.9 },
  surrender: { Rf: 3.1, Lf: 3.1, Rab: 0.3, Lab: 0.3, lean: 0.05, headP: 0.3 },
  kneel: { Rf: 3.1, Lf: 3.1, Rab: 0.3, Lab: 0.3, lr: 1.3, ll: -0.5, lean: 0.35, headP: 0.4 },
});
// ---- キー: 恵と甚爾(全編) ----
const arc = (t0, t1, p0, p1, h, n, pose, yb0 = 0, yb1 = 0) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n; return [t0 + (t1 - t0) * u, pose, { x: p0.x + (p1.x - p0.x) * u, z: p0.z + (p1.z - p0.z) * u, y: yb0 + (yb1 - yb0) * u + 4 * h * u * (1 - u) }]; });
const barrageKeys = (hits, zT, zM, drift = 0) => { const kT = [], kM = []; hits.forEach((t, i) => { const L = i % 2 === 0; kM.push([t - 0.06, L ? 'windR' : 'windL', { z: zM + 0.4 - drift * i, x: L ? 0.05 : -0.05 }], [t, L ? 'punchR' : 'punchL', { z: zM - drift * i }]); kT.push([t - 0.06, 'bound', { z: zT }], [t + 0.02, 'hurt', { z: zT + 0.1 + 0.02 * (i % 3) }]); }); return [kT, kM]; };
const [bkT, bkM] = barrageKeys(HB, 12.6, 14.5);
const MK = compile([
  [0, 'idle', { x: 0, y: 0, z: MZ, yaw: PI }], [2.2, 'stern'], [3.8, 'stern'], [4.0, 'seal'], [4.9, 'seal'], [5.3, 'stern'], [7.4, 'stern'], [7.8, 'look'], [9.6, 'look'], [9.9, 'stagger', { z: MZ + 0.7 }], [10.6, 'stern'], [16.3, 'stern'],
  [16.6, 'summon'], [17.2, 'summon', { y: 0.2 }], [17.45, 'hang', { z: 9.6 }], [21.0, 'hang'], [21.15, 'tumble', { y: 19, z: 17.8 }], [22.0, 'tumble', { y: 3.5, z: 18 }], [22.4, 'landing', { y: 0, z: 18 }], [23.0, 'stern'], [23.35, 'summon'], [24.2, 'stern'], [26.2, 'stern'], [26.4, 'summon'], [27.3, 'stern', { z: 18 }], [28.2, 'stern', { z: 16.5 }],
  ...bkM, [31.4, 'stern', { z: 14.0 }], [33.0, 'stern'], [35.9, 'stern'], [36.2, 'hurt', { y: 0.3, z: 14.3 }], [36.5, 'tumble', { y: 2.0, z: 20 }], [36.8, 'hurt', { y: 1.8, z: 24.4 }], [37.3, 'sit', { y: 0, z: 24.3 }], [37.9, 'sit'], [38.0, 'sealM'], [39.9, 'sealM'], [40.6, 'sealM', { y: -2.4, z: 24.3 }], [58.8, 'sealM', { y: -2.4, z: 14 }], [59.3, 'stern', { y: 0, z: 14 }], [60.8, 'stern'], [61.2, 'sealD'], [62.0, 'sealD'], [62.5, 'sealD', { y: -2.4 }], [73.0, 'sealD', { y: -2.4, z: 14 }], [73.5, 'surrender', { y: 0, z: 14 }], [74.5, 'kneel'], [80.5, 'kneel'],
]);
const TK = compile([
  [0, 'walkA', { x: 0, y: 0, z: -15, yaw: 0 }], [0.6, 'walkB', { z: -12.4 }], [1.2, 'walkA', { z: -10 }], [1.8, 'walkB', { z: -7.4 }], [2.4, 'idle', { z: TZ }], [9.0, 'idle'], [9.5, 'brace'], [9.8, 'strain', { y: -0.18 }], [10.2, 'strain', { y: -0.25 }], [11.0, 'strain', { y: -0.2 }], [11.25, 'push', { y: 0 }], [11.7, 'windT'], [12.0, 'throwT'], [12.6, 'idle'], [13.4, 'idle'], [14.0, 'dust'], [14.9, 'dust'], [15.6, 'idle'], [17.8, 'idle'],
  [18.6, 'crouch', { y: -0.22 }], [19.0, 'jumpT', { y: 0.5, z: -4.2 }], ...arc(19.0, 20.4, { x: 0, z: -4.2 }, { x: 0, z: 16 }, 6, 6, 'jumpT', 0.5, 28), [20.8, 'dive', { x: 0, y: 24.6, z: 17 }], [21.0, 'slashDive', { y: 21.5, z: 17.3 }], [21.3, 'dive', { y: 16.5, z: 15.4 }], [21.9, 'dive', { y: 6.5, z: 12.4 }], [22.3, 'landing', { y: 0.2, z: 10.5 }], [22.8, 'idle', { y: 0, z: 10 }], [24.0, 'walkA', { z: 10.3 }], [24.6, 'walkB', { z: 11 }], [25.2, 'walkA', { z: 11.6 }], [25.8, 'walkB', { z: 12.2 }], [26.4, 'idle', { z: 12.6 }], [27.3, 'bound', { z: 12.6 }],
  ...bkT, [31.5, 'bound'], [32.9, 'bound'], [33.05, 'hurt', { z: 13.8 }], [33.6, 'idle', { z: 13.4 }], [33.9, 'slashR'], [34.0, 'slashR'], [34.15, 'idle'], [34.25, 'slashL'], [34.3, 'slashL'], [34.45, 'idle'], [34.55, 'slashR'], [34.6, 'slashR'], [35.0, 'idle'], [35.2, 'slashV'], [35.4, 'slashV'], [35.8, 'idle'], [36.0, 'kickW', { z: 13.4 }], [36.2, 'kick', { z: 13.8 }], [36.6, 'idle', { z: 13.4 }], [38.0, 'idle', { z: 12.4 }], [41.0, 'idle', { z: 12.4 }],
  [44.8, 'idle', { z: 3 }], [45.0, 'caught', { y: 1.0, z: 3.2 }], [45.2, 'flung', { y: 1.6, z: 0 }], [45.6, 'tumble', { y: 1.0, z: -5 }], [45.95, 'landing', { y: 0, z: -8.5 }], [46.2, 'chainT', { z: -8.5 }], [46.8, 'chainT'], [47.2, 'throwT', { z: -8.5 }], [47.6, 'idle', { z: -8 }], [48.2, 'idle', { z: -6 }], [48.6, 'grapple', { z: -1.3 }], [49.9, 'grapple', { z: -1.9 }], [50.0, 'flung', { y: 1.5, z: -3 }], [50.4, 'flung', { y: 2.8, z: -13 }], [50.8, 'flung', { y: 3.0, z: -25 }],
  [53.9, 'dive', { x: 0, y: 44, z: 2.4 }], [54.3, 'stab', { y: 3.6, z: 2.3 }], [54.55, 'stab', { y: 3.6, z: 2.3 }], [58.2, 'idle', { y: 0, z: 2.5 }], [58.5, 'idle'], [59.8, 'urge', { z: 3.0 }], [60.8, 'urge'], [61.4, 'idle'], [62.4, 'idle', { z: 4 }], [69.4, 'idle'], [70.2, 'spearUp'], [71.8, 'spearUp'], [72.4, 'spearCut'], [73.2, 'idle', { z: 4 }], [80.5, 'idle'],
]);

// 空の月(四角い光る月)
{ const mm = new THREE.Mesh(new THREE.BoxGeometry(16, 16, 2), new THREE.MeshBasicMaterial({ color: 0xcfe0ff, toneMapped: false, fog: false })); mm.position.set(-70, 95, -190); mm.rotation.set(0, 0.5, 0.3); scene.add(mm); const mg2 = new THREE.Mesh(new THREE.BoxGeometry(26, 26, 1), new THREE.MeshBasicMaterial({ color: 0x5a78d0, transparent: true, opacity: 0.25, toneMapped: false, fog: false })); mg2.position.copy(mm.position).add(V3(0, 0, 2)); mg2.rotation.copy(mm.rotation); scene.add(mg2); }
