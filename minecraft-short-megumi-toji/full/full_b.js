// ---------- 粒子の登録 ----------
const DUST = [0x8a8678, 0x6a665a, 0x4a463c, 0xc8c4b8], WHITE = [0xffffff, 0xe8e8f0, 0xf4f0ff], PINK = [0xf0b6c0, 0xe6a4b0, 0xc01820, 0xd8b030], ORG = [0xe88a30, 0xc86a1c, 0xffd860, 0xfff0a0], LAV = [0x9c94cc, 0x8c84c0, 0xaaa2d6, 0xe8c040, 0x1c1428], DARK = [0x14101c, 0x2a2a38, 0x6a3aa0];
burst(T.swarm, [0, 0.3, MZ - 0.5], 160, { speed: 6, up: 2, life: 1.4, size: 0.18, g: 5, cols: [0x14141c, 0x2a2a38, 0xffffff], seed: 1, spread: 3, tspan: 1.2 });
burst(T.impact, [0, 0.3, TZ], 280, { speed: 12, up: 5, life: 1.8, size: 0.4, g: 11, cols: DUST, seed: 2, spread: 4 });
burst(T.impact, [0, 2.4, TZ], 200, { speed: 9, up: 4, life: 1.5, size: 0.22, g: 4, cols: WHITE, seed: 3, spread: 2, glowing: true });
burst(T.push, [0, 0.2, TZ], 80, { speed: 6, up: 3, life: 1.2, size: 0.3, g: 9, cols: DUST, seed: 4, spread: 3 });
burst(T.throw, [0, 3.2, TZ], 120, { speed: 8, up: 3, life: 1.2, size: 0.3, g: 6, cols: DUST, seed: 5, spread: 3 });
burst(T.crash, [19, 3, 1.5], 380, { speed: 16, up: 6, life: 2.4, size: 0.8, g: 9, cols: [0x16243e, 0x9ad0ff, 0xffe2a8, 0x3a3e4c, 0x6a6a78, 0xf0b6c0], seed: 6, dir: [-1, 0.25, 0], spread: 2.4 });
burst(T.crash, [19, 1, 1.5], 160, { speed: 7, up: 3, life: 2.0, size: 0.5, g: 8, cols: DUST, seed: 7, spread: 6 });
burst(T.nue, [0, 20, 22], 60, { speed: 5, up: 2, life: 1.0, size: 0.2, g: 0, cols: ORG, seed: 8, spread: 3, glowing: true });
burst(T.slashNue, [0, 21, 18], 360, { speed: 16, up: 3, life: 2.2, size: 0.5, g: 8, cols: ORG, seed: 9, spread: 3, glowing: true });
burst(T.slashNue, [0, 21, 18], 160, { speed: 10, up: 2, life: 1.8, size: 0.3, g: 7, cols: [0xe88a30, 0xc86a1c, 0xf4eee0], seed: 10, spread: 3 });
burst(T.land, [0, 0.3, 18], 160, { speed: 8, up: 4, life: 1.6, size: 0.35, g: 10, cols: DUST, seed: 11, spread: 3 });
burst(22.3, [0, 0.3, 10.2], 120, { speed: 7, up: 3, life: 1.5, size: 0.35, g: 10, cols: DUST, seed: 12, spread: 3 });
burst(T.dogUp, [1.8, 0.3, 17.2], 100, { speed: 5, up: 3, life: 1.4, size: 0.2, g: 5, cols: DARK, seed: 13, spread: 2, glowing: true });
burst(T.toads, [0, 0.3, 12.6], 140, { speed: 6, up: 3, life: 1.4, size: 0.2, g: 5, cols: [0x9ad8a0, 0xffffff, 0x14101c], seed: 14, spread: 6 });
burst(T.eleHit, [0, 0.5, 11.4], 240, { speed: 11, up: 5, life: 1.8, size: 0.4, g: 10, cols: DUST, seed: 15, spread: 3 });
burst(T.dogKill[2], [0, 0.8, 14.3], 220, { speed: 10, up: 4, life: 1.8, size: 0.3, g: 8, cols: [0x2a2a36, 0x3a3a4a, 0xe02030, 0xf0eef4], seed: 16, spread: 2 });
burst(T.eleSplit, [0, 3, 11.4], 320, { speed: 12, up: 4, life: 2.0, size: 0.45, g: 9, cols: PINK, seed: 17, spread: 3 });
burst(T.wall, [0, 2, 24.2], 300, { speed: 12, up: 4, life: 2.2, size: 0.5, g: 9, cols: [0x16243e, 0x9ad0ff, 0xffe2a8, 0x3a3e4c, 0x6a6a78], seed: 18, dir: [0, 0.1, -1], spread: 2.6 });
burst(T.maho, [0, 0.3, 6], 260, { speed: 9, up: 5, life: 1.8, size: 0.4, g: 9, cols: DARK, seed: 19, spread: 4, glowing: true });
burst(T.mahoThrown + 0.6, [8, 0.3, 10], 140, { speed: 8, up: 4, life: 1.5, size: 0.4, g: 10, cols: DUST, seed: 20, spread: 4 });
burst(T.thru, [0, 3, -24.2], 340, { speed: 14, up: 4, life: 2.4, size: 0.6, g: 9, cols: [0x16243e, 0x9ad0ff, 0xffe2a8, 0x3a3e4c, 0x6a6a78], seed: 21, dir: [0, 0.1, 1], spread: 2.4 });
burst(54.3, [0, 3.4, 2.3], 200, { speed: 9, up: 3, life: 1.6, size: 0.35, g: 8, cols: LAV, seed: 22, spread: 2.4, glowing: true });
burst(T.vanish, [0, 2, 2], 520, { speed: 16, up: 6, life: 2.8, size: 0.5, g: 8, cols: LAV, seed: 23, spread: 3 });
burst(T.vanish, [0, 4, 2], 200, { speed: 12, up: 5, life: 2.6, size: 0.35, g: 6, cols: [0xe8c040, 0xffe060, 0xffffff], seed: 24, spread: 3, glowing: true });
burst(T.domain, [0, 0.5, 4], 300, { speed: 14, up: 3, life: 2.0, size: 0.3, g: 6, cols: DARK, seed: 25, spread: 8, glowing: true });
burst(T.shatter, [0, 4, 4], 600, { speed: 24, up: 8, life: 2.8, size: 0.8, g: 8, cols: [0x050510, 0x18105a, 0x2ad8ff, 0xa040ff, 0xffffff], seed: 26, spread: 14, glowing: true });
// 領域で倒される式神たちの散り(各個体の最期の位置は決定的に計算)
const SW_C = V3(0, 0, 4); const swDeathPos = (ang, d = 1.1) => V3(Math.cos(ang) * d, 0.8, 4 + Math.sin(ang) * d);
RB2.forEach(r => burst(r.tHit, swDeathPos(r.ang).toArray(), 14, { speed: 4, up: 2, life: 0.9, size: 0.18, g: 6, cols: WHITE, seed: 100 + r.i, spread: 1, glowing: true }));
DG2.forEach(d => burst(d.tHit, swDeathPos(d.ang).toArray(), 40, { speed: 7, up: 3, life: 1.2, size: 0.3, g: 8, cols: [0x2a2a36, 0x3a3a4a, 0xe02030], seed: 200 + d.i, spread: 1.4 }));
TD2.forEach(d => burst(d.tHit, swDeathPos(d.ang).toArray(), 40, { speed: 7, up: 3, life: 1.2, size: 0.3, g: 8, cols: [0x8cc46a, 0x6ea850, 0xffffff], seed: 300 + d.i, spread: 1.4 }));
EL3S.forEach((e, i) => burst(e.tHit, swDeathPos(e.ang, 2.4).toArray(), 90, { speed: 10, up: 4, life: 1.6, size: 0.4, g: 9, cols: PINK, seed: 400 + i, spread: 2 }));
NU3S.forEach((n, i) => burst(n.tHit, swDeathPos(n.ang, 1.6).toArray().map((v, k) => k === 1 ? 2.4 : v), 90, { speed: 10, up: 3, life: 1.6, size: 0.3, g: 7, cols: ORG, seed: 500 + i, spread: 2, glowing: true }));

// ---------- 状態 ----------
let flashW = 0, invert = 0, shakeAmp = 0, caBoost = 0, bd = null; const SPEED = [[T.impact, 0.3], [T.throw, 0.3], [T.crash, 0.25], [T.slashNue, 0.3], [T.eleHit, 0.3], [T.thru, 0.3], [T.dropStab, 0.3], [T.cut, 0.3]];
const clipify = (root, plane) => root.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.clippingPlanes = [plane]; o.material.clipShadows = true; } });
const PLNA = new THREE.Plane(), PLNB = new THREE.Plane(), PLEA = new THREE.Plane(), PLEB = new THREE.Plane(); clipify(NUE_A, PLNA); clipify(NUE_B, PLNB); clipify(EL2a, PLEA); clipify(EL2b, PLEB);
const elPos = t => { const e = { x: 0, y: 40, z: TZ, rx: 0, ry: 0, rz: 0, vis: t >= T.drop - 0.2 };
  if (t < T.impact) { const k = clamp((t - T.drop) / (T.impact - T.drop)); e.y = 2.8 + (40 - 2.8) * (1 - k * k); e.rz = 0.15 * (1 - k); }
  else if (t < T.push) { e.y = 2.8 - 0.12 * Math.sin((t - T.impact) * 9) * 0.5 - 0.25 * smooth(clamp((t - T.impact) / 0.3)) * (1 - smooth(clamp((t - T.impact - 0.8) / 0.6))); e.rz = 0.05 * Math.sin((t - T.impact) * 14); }
  else if (t < T.throw) { const k = smooth(clamp((t - T.push) / (T.throw - T.push))); e.y = 2.8 + 1.8 * k; e.rz = 0.5 * k; e.x = 0.6 * k; }
  else { const d = t - T.throw; const v = 19.5, g = 6; const tt = Math.min(d, 1.1); e.x = 0.6 + v * tt; e.z = TZ + 6.2 * tt; e.y = 4.6 + 2.2 * tt - g * tt * tt * 0.5; e.rz = 0.5 + 5.2 * tt; e.ry = 0.5 * tt; if (d >= 1.1) { const f = clamp((d - 1.1) / 0.9); e.x = 0.6 + v * 1.1 - 2.4 * f; e.z = TZ + 6.2 * 1.1; e.y = Math.max(0.0, 4.6 + 2.2 * 1.1 - g * 1.21 * 0.5 - 9 * f * f); e.rz = 5.2 * 1.1 + 0.5 + 0.6 * f; e.vis = d < 1.9 || true; } }
  if (t > T.crash + 1.6) e.vis = false; return e; };
const nuePos = t => { const p = { x: 0, y: 22, z: 18, yaw: 0, roll: 0, vis: t >= T.nue && t < T.slashNue };
  if (t < 17.45) { const k = clamp((t - T.nue) / (17.45 - T.nue)); const e = k * k; p.x = 3 * (1 - e); p.y = 26 + (2.6 - 26) * e; p.z = 26 + (9.6 - 26) * e; p.yaw = PI; p.roll = 0.3 * (1 - k); }
  else { const u = (t - 17.45); p.x = 0; p.y = u < 1 ? 2.6 + 7.4 * smooth(u) : 10 + 12 * smooth(clamp((u - 1) / 2.0)); p.z = u < 1 ? 9.6 + 3.4 * u : 13 + 5 * smooth(clamp((u - 1) / 2.0)); p.yaw = PI * (1 - smooth(clamp(u / 0.8))); p.roll = 0.2 * Math.sin(u * 3); }
  return p; };
const TOADP = [[-3.2, 11.4], [3.2, 11.4], [-3.2, 14.2], [3.2, 14.2]];
const mahoState = t => { const s = { x: 0, y: 0, z: 6, yaw: PI, vis: t >= T.maho && t < T.vanish, Rf: 0.05, Lf: 0.05, Rab: 0.1, Lab: 0.1, lean: 0, twist: 0, lr: 0, ll: 0, flip: 0, roll: 0, headP: 0 };
  if (t < 41.4) { const k = smooth(clamp((t - T.maho) / 1.4)); s.y = -3.2 * (1 - k); }
  else if (t < 44.4) { const sw = Math.sin(t * 17) * 0.12; s.lean = -0.18 + sw; s.Rf = 0.3 + 0.3 * Math.sin(t * 9); s.Lf = 0.3 - 0.3 * Math.sin(t * 9); s.twist = 0.25 * Math.sin(t * 13); }
  else if (t < 45.0) { s.Rf = 1.2; s.Lf = 1.2; s.lean = 0.1; }
  else if (t < 45.4) { s.Rf = 2.0; s.Rab = 0.1; s.lr = 1.4; s.lean = 0.2; s.z = 5.4; }
  else if (t < T.chain) { s.z = 5.4; }
  else if (t < T.mahoThrown) { s.z = 5.4; s.Rf = 0.05; s.Lf = 0.05; s.Rab = 0.1; s.lean = 0.2 * Math.sin(t * 20); }
  else if (t < 47.8) { const k = clamp((t - T.mahoThrown) / 0.6); s.x = 8 * easeOut(k); s.z = 5.4 + 4.6 * easeOut(k); s.y = 1.8 * Math.sin(k * PI); s.roll = 5.0 * k; s.flip = 0.0; s.Rf = 0.6; s.Lf = 0.6; }
  else if (t < 48.2) { s.x = 8; s.z = 10; s.lean = 0.2; }
  else if (t < 48.6) { const k = smooth(clamp((t - 48.2) / 0.4)); s.x = 8 * (1 - k); s.z = 10 + (0.9 - 10) * k; s.lr = 0.4 * Math.sin(t * 14); s.ll = -s.lr; }
  else if (t < T.tojiThrown) { s.x = 0; s.z = 0.9 + 0.5 * Math.sin((t - 48.6) * 3.2); s.Rf = 1.55; s.Lf = 1.55; s.Rab = -0.1; s.Lab = -0.1; s.lean = 0.45; s.lr = 0.6; s.ll = -0.3; }
  else if (t < 50.6) { const k = clamp((t - T.tojiThrown) / 0.3); s.z = 0.9; s.Rf = 1.5 - 1.0 * k; s.Lf = 1.5 - 1.0 * k; s.twist = -1.0 + 2.0 * k; s.lean = 0.5; }
  else if (t < T.dropStab) { const k = smooth(clamp((t - T.victory) / 0.6)); s.z = 1.8; s.Rf = 0.05 + 3.0 * k; s.Lf = 0.05 + 3.0 * k; s.Rab = 0.3; s.Lab = 0.3; s.headP = -0.4 * k; s.lean = -0.2 * k; }
  else if (t < T.vanish) { s.z = 2.2; const fl = (t - 54.3); s.Rf = 3.0 - 2.0 * smooth(clamp(fl / 0.3)); s.Lf = s.Rf; s.lean = -0.1 + 0.18 * Math.sin(t * 21); s.twist = 0.3 * Math.sin(t * 17); s.headP = 0.3; if (t > 54.3 && t < 54.4) s.y = -0.3; }
  return s; };
function updateScene(t, tvid) {
  const sky = WORLD.anim.skyS.material.uniforms; const dm = t >= T.domain && t < T.shatter ? clamp((t - T.domain) / 0.6) : 0; sky.t.value.set(0x040a2c).lerp(new THREE.Color(0x060c30), dm); sky.b.value.set(0x1e2e78).lerp(new THREE.Color(0x101a58), dm); scene.fog.color.set(0x0e1a44).lerp(new THREE.Color(0x070d30), dm); hemi.intensity = 0.95 - 0.35 * dm;
  WORLD.anim.blink.forEach(b => (b.m.visible = Math.sin(tvid * 3 + b.ph) > 0.2)); WORLD.anim.cut.forEach(c => { c.up.position.copy(c.base0); c.up.rotation.set(0, 0, 0); c.up.visible = true; c.edge.visible = false; });
  const mp = evalActor(MK, t, 0); let tp = evalActor(TK, t, 1.7);
  // ---- 甚爾の瞬間移動(魔虚羅への連続斬り・みじん切り) ----
  let tojiVis = true; const mS = mahoState(t); const mc = V3(mS.x, 0, mS.z);
  const tele = (list, lo, hi, rad) => { let r = null; list.forEach((tm, i) => { if (t > tm - 0.07 && t < tm + 0.13) { const a = rnd(i * 7.7 + rad) * PI * 2; const px = mc.x + Math.cos(a) * rad, pz = mc.z + Math.sin(a) * rad; const yy = (i % 3 === 0 ? 0 : i % 3 === 1 ? 1.4 : 2.6) * 1.0; r = { x: px, y: yy, z: pz, yaw: Math.atan2(mc.x - px, mc.z - pz), pose: ['slashR', 'slashL', 'slashV'][i % 3], i }; } }); return r; };
  let tel = null; if (t >= 41.4 && t < 44.5) { tel = tele(HT, 0, 0, 3.0); tojiVis = !!tel; } if (t >= 54.5 && t < T.vanish - 0.1) { tel = tele(HC, 0, 0, 2.3); tojiVis = !!tel; }
  if (tel) { const base = { ...DEF, ...PRE[tel.pose] }; for (const n of POSEK) base[n] ??= 0; tp = { ...base, x: tel.x, y: tel.y, z: tel.z, yaw: tel.yaw }; }
  if (t >= 50.9 && t < 53.9) tojiVis = false;       // ビルの中
  if (t >= 40.6 && t < 41.4) tojiVis = true;
  if (t >= 62.5 && t < 63.0) tojiVis = true;
  setPose(TJ, tp); TJ.root.visible = tojiVis;
  // 恵: 鵺に吊られる/影に沈む
  const mgp = { ...mp }; if (t >= 17.45 && t < T.slashNue) { const n = nuePos(t); mgp.x = n.x; mgp.y = n.y - 1.95; mgp.z = n.z - (t < 18.2 ? 0.1 : 0.7) * Math.cos(n.yaw); mgp.yaw = PI; }
  setPose(MG, mgp); MG.root.visible = !((t > 40.7 && t < 58.8) || (t > 62.6 && t < 73.0)); MG.shadow.visible = MG.root.position.y < 0.3;
  BLOOD.visible = BLOOD2.visible = t >= 36.9 && t < 40.6; if (BLOOD.visible) { const k = clamp((t - 36.9) / 1.6); BLOOD.scale.y = 0.15 + 0.4 * k; BLOOD2.scale.y = 0.1 + 0.3 * k; }
  // 刀・槍
  KAT.visible = t >= T.nue - 1 && !(t >= 70.5 && t < T.shatter + 0.4); SPEAR.visible = t >= T.spear && t < T.shatter + 0.5; KAT.rotation.set(0, 0, 0);
  // 満象(第1)
  const e = elPos(t); EL.visible = e.vis && t < T.crash + 1.8; EL.position.set(e.x, e.y, e.z); EL.rotation.set(e.rx, e.ry, e.rz); EL.userData.trunk.forEach((g, i) => { g.rotation.z = Math.sin(tvid * 3 + i * 0.7) * 0.18 - 0.1 * i * (t > T.impact ? 1 : 0.3); });
  shadowEl.visible = t >= T.shadow && t < T.throw + 0.3; if (shadowEl.visible) { const k = clamp((t - T.shadow) / (T.impact - T.shadow)); shadowEl.position.set(0, 0.06, TZ); shadowEl.scale.set(0.3 + 3.0 * k, 0.3 + 3.0 * k, 1); shadowEl.material.opacity = 0.15 + 0.4 * k; if (t >= T.impact) { shadowEl.scale.set(3.4, 3.4, 1); shadowEl.material.opacity = 0.5; } }
  RB.forEach(r => { const g = r.g; const d = t - r.t0; if (d < 0 || t >= T.impact + 0.05) { g.visible = false; return; } g.visible = true; const dur = 1.5, k = clamp(d / dur);
    const sx = r.sx, sz = MZ - 0.9, tx = Math.cos(r.a) * r.r, tz = TZ + Math.sin(r.a) * r.r;
    if (k < 1) { const e2 = easeOut(k); g.position.set(sx + (tx - sx) * e2, Math.abs(Math.sin(d * 11 + r.i)) * 0.4 * (1 - e2 * 0.2), sz + (tz - sz) * e2); g.rotation.set(0, Math.atan2(tx - sx, tz - sz), 0); }
    else { const j = d - dur; const rise = clamp(j / 0.4); g.position.set(tx + Math.sin(tvid * 9 + r.i) * 0.05, r.y * smooth(rise) + Math.abs(Math.sin(tvid * 8 + r.i * 2)) * 0.12, tz); g.rotation.set(0.3 * Math.sin(tvid * 7 + r.i), Math.atan2(-tx, -(tz - TZ)) + r.i, 0); } });
  SIGN.visible = t >= T.sign + 0.05 && t < T.release + 0.15; if (SIGN.visible) { MG.root.updateMatrixWorld(true); SIGN.position.copy(worldOf(MG.torso, [0, 0.7, 0.42])); SIGN.rotation.set(0, PI, 0); SIGN.scale.setScalar(1.2); }
  TJ.shadow.visible = tp.y > -0.3 && tp.y < 0.6;
  // ---- 鵺 ----
  const n = nuePos(t); NUE.visible = n.vis; if (n.vis) { NUE.position.set(n.x, n.y, n.z); NUE.rotation.set(0.15 * Math.sin(t * 4), n.yaw, n.roll); flapNue(NUE, tvid, 0.6); }
  const ns = t - T.slashNue; NUE_A.visible = NUE_B.visible = ns >= 0 && ns < 1.6; if (ns >= 0) { const k = easeOut(clamp(ns / 0.6)), f = Math.max(0, ns - 0.3); const base = nuePos(T.slashNue - 0.01);
    NUE_A.position.set(base.x + 2.2 * k, base.y + 0.8 * k - 5 * f * f, base.z); NUE_A.rotation.set(0.5 * k, 0, -0.7 * k - 0.3 * f); NUE_B.position.set(base.x - 2.2 * k, base.y + 0.3 * k - 7 * f * f, base.z); NUE_B.rotation.set(-0.3 * k, 0, 0.7 * k + 0.3 * f);
    PLNA.set(V3(1, 0, 0), -(base.x + 2.2 * k - 0.0)); PLNB.set(V3(-1, 0, 0), (base.x - 2.2 * k)); flapNue(NUE_A, tvid, 0.3); flapNue(NUE_B, tvid, 0.3); }
  // ---- 玉犬(渾) ----
  { const dd = t - T.dogUp; DOG.visible = dd >= 0 && t < T.dogKill[2]; if (DOG.visible) { const k = smooth(clamp(dd / 0.8)); let z = 17.2, x = 1.8, y = -1.8 * (1 - k) + 0.04 * Math.sin(tvid * 6); let lunge = 0;
      if (t >= 28.3 && t < 31.5) { const ph = (t - 28.4) / 0.26; lunge = Math.abs(Math.sin(ph * PI)); z = 17.2 - 3.4 * smooth(clamp((t - 28.2) / 0.6)) - 0.5 * lunge; x = 1.8 - 1.0 * smooth(clamp((t - 28.2) / 0.6)); y += 0.5 * lunge; } else if (t >= 31.5) { z = 13.7; x = 0.8; }
      DOG.position.set(x, y, z); DOG.rotation.set(0, PI + Math.sin(tvid * 3) * 0.04 + (t > 31 ? 0.2 : 0), 0); DOG.userData.model.rotation.x = -0.3 * lunge; } }
  // ---- 蝦蟇(羽つき4体) ----
  TOADS.forEach((td, i) => { const dd = t - (T.toads + i * 0.12); td.visible = dd >= 0 && t < T.eleHit; if (!td.visible) return; const k = smooth(clamp(dd / 0.5)); td.position.set(TOADP[i][0], -1.2 * (1 - k) + 0.25 * Math.abs(Math.sin(tvid * 3 + i)), TOADP[i][1]); td.rotation.y = Math.atan2(-TOADP[i][0], 12.6 - TOADP[i][1]) + 0.0; td.userData.wings.forEach(({ g, sg }) => { g.rotation.z = sg * (0.4 + 0.5 * Math.sin(tvid * 14 + i)); }); });
  // 影の円盤(玉犬の召喚・魔虚羅の召喚・恵の潜る影)
  SHD.visible = (t >= T.dogUp - 0.2 && t < T.dogUp + 1.2) || (t >= T.maho - 0.5 && t < T.maho + 2.4); if (SHD.visible) { if (t < 25) { SHD.position.set(1.8, 0.07, 17.2); const k = clamp((t - (T.dogUp - 0.2)) / 0.6); SHD.scale.set(1.9 * k, 1.9 * k, 1); SHD.material.opacity = 0.9 * (1 - clamp((t - T.dogUp - 0.6) / 0.6)); } else { SHD.position.set(0, 0.07, 6); const k = clamp((t - (T.maho - 0.5)) / 0.8); SHD.scale.set(4.2 * k, 4.2 * k, 1); SHD.material.opacity = 0.9 * (1 - clamp((t - T.maho - 1.4) / 1.0)); } }
  SHM.visible = (t >= 40.0 && t < 41.8) || (t >= 58.2 && t < 60.0) || (t >= 62.0 && t < 62.8) || (t >= 72.6 && t < 74.0); if (SHM.visible) { const z = t < 50 ? 24.3 : 14; SHM.position.set(0, 0.07, z); const k = t < 41 ? clamp((t - 40.0) / 0.4) * (1 - clamp((t - 41.0) / 0.8)) : t < 60 ? clamp((t - 58.2) / 0.4) * (1 - clamp((t - 59.4) / 0.6)) : t < 63 ? clamp((t - 62.0) / 0.3) * (1 - clamp((t - 62.4) / 0.4)) : clamp((t - 72.6) / 0.4) * (1 - clamp((t - 73.4) / 0.6)); SHM.scale.set(1.6 * k + 0.01, 1.6 * k + 0.01, 1); SHM.material.opacity = 0.9; }
  // ---- 魔虚羅 ----
  MHW.visible = mS.vis; if (mS.vis) { poseM(mS); MHALO.rotation.z = tvid * (t >= T.adapt1 && t < 45.4 ? 14 : (t >= T.mahoThrown + 0.6 && t < 48.2 ? 14 : 1.4)); } 
  // ---- 魔虚羅に追い付けない: 満象2・玉犬の死・満象の一刀両断 ----
  { const d = t - T.eleCharge; const vis = d >= 0 && t < T.eleSplit; EL2.visible = vis; if (vis) { const k = clamp(d / (T.eleHit - T.eleCharge)); const z = t < T.eleHit ? -12 + 23.8 * k * k : 11.8 + 0.05 * Math.sin(t * 20); EL2.position.set(0, 0.2 * Math.abs(Math.sin(tvid * 9)) * (t < T.eleHit ? 1 : 0), z); EL2.rotation.set(0, -PI / 2, 0.04 * Math.sin(tvid * 9)); EL2.userData.trunk.forEach((g, i) => { g.rotation.z = Math.sin(tvid * 6 + i * 0.7) * 0.25 - 0.12 * i; }); } }
  { const sd = t - T.eleSplit; EL2a.visible = EL2b.visible = sd >= 0 && sd < 1.8; if (sd >= 0) { const k = easeOut(clamp(sd / 0.7)), f = Math.max(0, sd - 0.4); const cx = 0; EL2a.position.set(1.5 * k + 0.0, 0 + 0.6 * k - 2 * f * f, 11.8); EL2a.rotation.set(0, -PI / 2, -0.5 * k - 0.3 * f); EL2b.position.set(-1.5 * k, 0 + 0.3 * k - 1.2 * f * f, 11.8); EL2b.rotation.set(0, -PI / 2, 0.5 * k + 0.3 * f); PLEA.set(V3(1, 0, 0), -(1.5 * k)); PLEB.set(V3(-1, 0, 0), -1.5 * k); EL2a.userData.trunk.forEach((g, i) => { g.rotation.z = -0.1 * i; }); EL2b.userData.trunk.forEach((g, i) => { g.rotation.z = -0.1 * i; }); } }
  // ---- 領域: 影の海と、無限の式神 ----
  DOM.visible = t >= T.domain && t < T.shatter; if (DOM.visible) { const k = easeOut(clamp((t - T.domain) / 0.9)); DOM.position.set(0, 0.08, 4); DOM.scale.set(26 * k + 0.01, 26 * k + 0.01, 1); DOM.material.uniforms.time.value = tvid; DOM.material.uniforms.a.value = 1; }
  const rise = tt => smooth(clamp((t - tt) / 0.5)); const inDom = t >= T.domain && t < T.cut + 0.05;
  RB2.forEach(r => { const g = r.g; g.visible = inDom && t >= r.tIn && t < r.tHit; if (!g.visible) return; const k = clamp((t - r.tIn - 0.4) / (r.tHit - r.tIn - 0.4)); const rd = r.rad * (1 - k) + 1.1 * k; g.position.set(Math.cos(r.ang) * rd, -1.4 * (1 - rise(r.tIn)) + Math.abs(Math.sin(tvid * 11 + r.i)) * 0.35, 4 + Math.sin(r.ang) * rd); g.rotation.set(0, Math.atan2(-Math.cos(r.ang), -Math.sin(r.ang)), 0); });
  DG2.forEach(r => { const g = r.g; g.visible = inDom && t >= r.tIn && t < r.tHit; if (!g.visible) return; const k = clamp((t - r.tIn - 0.5) / (r.tHit - r.tIn - 0.5)); const rd = r.rad * (1 - k) + 1.4 * k; g.position.set(Math.cos(r.ang) * rd, -1.8 * (1 - rise(r.tIn)), 4 + Math.sin(r.ang) * rd); g.rotation.y = Math.atan2(-Math.cos(r.ang), -Math.sin(r.ang)); });
  TD2.forEach(r => { const g = r.g; g.visible = inDom && t >= r.tIn && t < r.tHit; if (!g.visible) return; const k = clamp((t - r.tIn - 0.5) / (r.tHit - r.tIn - 0.5)); const rd = r.rad * (1 - k) + 1.4 * k; g.position.set(Math.cos(r.ang) * rd, -1.4 * (1 - rise(r.tIn)) + 0.4 * Math.abs(Math.sin(tvid * 5 + r.i)), 4 + Math.sin(r.ang) * rd); g.rotation.y = Math.atan2(-Math.cos(r.ang), -Math.sin(r.ang)); g.userData.wings.forEach(({ g: w, sg }) => { w.rotation.z = sg * (0.4 + 0.5 * Math.sin(tvid * 14 + r.i)); }); });
  EL3S.forEach((r, i) => { const g = r.g; g.visible = inDom && t >= r.tIn && t < r.tHit; if (!g.visible) return; const k = clamp((t - r.tIn - 0.6) / (r.tHit - r.tIn - 0.6)); const rd = r.rad * (1 - k) + 2.4 * k; g.position.set(Math.cos(r.ang) * rd, -2.6 * (1 - rise(r.tIn)), 4 + Math.sin(r.ang) * rd); g.rotation.set(0, Math.atan2(-Math.sin(r.ang), Math.cos(r.ang)) + PI * 0 - PI / 2 * 0 + (Math.atan2(Math.sin(r.ang), Math.cos(r.ang)) * 0), 0); g.rotation.y = -Math.atan2(-Math.sin(r.ang), -Math.cos(r.ang)); g.userData.trunk.forEach((tg, j) => { tg.rotation.z = Math.sin(tvid * 6 + j) * 0.2 - 0.1 * j; }); });
  NU3S.forEach((r, i) => { const g = r.g; g.visible = inDom && t >= r.tIn && t < r.tHit; if (!g.visible) return; const k = clamp((t - r.tIn) / (r.tHit - r.tIn)); const rd = 14 * (1 - k) + 1.6 * k; const yy = 3 + 8 * (1 - k) + Math.sin(tvid * 2 + i) * 1.2; g.position.set(Math.cos(r.ang + k * 2) * rd, yy, 4 + Math.sin(r.ang + k * 2) * rd); g.rotation.set(0.2, -(r.ang + k * 2) - PI / 2, 0); flapNue(g, tvid, 0.7); });
}
function tipOf() { return worldOf(KAT, [0, -1.3, 0]); }

// ---------- エフェクト ----------
function sparks(c, i, lf, cols) { for (let b = 0; b < 8; b++) { const dir = V3(rnd(b * 1.7 + i) - .5, rnd(b * 2.9 + i) - .3, rnd(b * 4.1 + i) - .5).normalize(); bolt(c, c.clone().addScaledVector(dir, 0.6 + rnd(b * 5) * 1.5), { n: 3, jit: .15, w: 0.05 * lf + 0.01, color: cols[b % cols.length], seed: b + i * 9 }); } }
const slashFx = (c, i, big, col = 0xffffff, vertical = false) => { const a = rnd(i * 5.1) * PI; const dv = vertical ? V3(0, 1, 0) : V3(Math.cos(a), Math.sin(a) * 0.4, Math.sin(a)).normalize(); const L = big ? 3.2 : 1.8; seg(c.clone().addScaledVector(dv, -L), c.clone().addScaledVector(dv, L), 0.08, col, 1); seg(c.clone().addScaledVector(dv, -L * 0.8), c.clone().addScaledVector(dv, L * 0.8), 0.22, 0x9ad0ff, 0.5); };
function updateFx(t, tvid, frame) {
  flashW = 0; invert = 0; shakeAmp = 0; caBoost = 0; fxLight.intensity = 0; gi = 0; si = 0; ri = 0;
  GLOWS.forEach(s => (s.visible = false)); SEGS.forEach(s => (s.visible = false)); RINGS.forEach(r => (r.visible = false)); crescent.visible = false; CHAIN.forEach(c => (c.visible = false));
  const mS = mahoState(t); MG.root.updateMatrixWorld(true); TJ.root.updateMatrixWorld(true); const tj = TJ.root.position, mg = MG.root.position, tb = bodyOf(TJ), mb = bodyOf(MG);
  // ===== 1〜4 =====
  if (t >= T.release - 0.2 && t < T.swarm + 2.2) { const k = clamp((t - (T.release - 0.2)) / 0.6); ringFx(V3(0, 0.1, MZ - 0.6), 0.5 + 5 * k, 0x14101c, 0.8 * (1 - clamp((t - T.swarm - 1.2) / 1.0)), 'y'); ringFx(V3(0, 0.12, MZ - 0.6), 0.3 + 3 * k, 0x6a3aa0, 0.6 * (1 - clamp((t - T.swarm - 1.2) / 1.0)), 'y'); shakeAmp = Math.max(shakeAmp, 0.05); }
  if (t >= T.sign + 0.05 && t < T.release) { const p = SIGN.position; glow(p, 0.2 + 0.35 * ((t - T.sign) / 0.9), 0x7a4ad0, 0.45); for (let b = 0; b < 4; b++) bolt(p, p.clone().add(V3(rnd(frame + b) - .5, rnd(frame * 3 + b) - .5, rnd(frame * 5 + b) - .5).normalize().multiplyScalar(0.4)), { n: 3, jit: .1, w: 0.012, color: 0xa070ff, seed: frame * 3 + b }); }
  if (t >= T.drop && t < T.impact) { const e = elPos(t); const k = clamp((t - T.drop) / (T.impact - T.drop)); glow(V3(0, e.y, TZ), 3 * k, 0xffd0d8, 0.12 * k); shakeAmp = Math.max(shakeAmp, 0.05 + 0.25 * k * k); for (let b = 0; b < 3; b++) { const x = (rnd(b * 3 + frame) - .5) * 4; seg(V3(x, e.y + 3, TZ + (rnd(b) - .5) * 2), V3(x, e.y + 6 + rnd(b + frame) * 6, TZ), 0.03, 0xffffff, 0.5); } }
  { const d = t - T.impact; if (d >= 0 && d < 1.6) { const c = V3(0, 0.15, TZ); const k = easeOut(clamp(d / 0.9)); ringFx(c, 1 + 16 * k, 0xd8d0c0, 0.9 * (1 - clamp(d / 0.9)), 'y'); ringFx(c, 0.6 + 9 * k, 0xffffff, 0.8 * (1 - clamp(d / 0.5)), 'y'); ringFx(V3(0, 1.6, TZ), 1 + 7 * k, 0xffffff, 0.5 * (1 - clamp(d / 0.4)), 'z');
      for (let b = 0; b < 12; b++) { const a = (b / 12) * PI * 2 + rnd(b) * 0.3; const e2 = c.clone().add(V3(Math.cos(a) * 9 * k, 0.03, Math.sin(a) * 9 * k)); bolt(c, e2, { n: 5, jit: 0.4, w: 0.07 * (1 - d / 1.6) + 0.01, color: 0x14101a, seed: b * 7 }); }
      flashW = Math.max(flashW, d < 0.05 ? 0.5 : 0.08 * (1 - clamp(d / 0.6))); shakeAmp = Math.max(shakeAmp, 1.1 * (1 - clamp(d / 1.2))); if (d < 0.025) invert = 1; fxLight.color.set(0xfff0d8); fxLight.position.set(0, 2.2, TZ); fxLight.intensity = 50 * (1 - clamp(d / 0.8)); } }
  if (t >= T.impact + 0.5 && t < T.push) { shakeAmp = Math.max(shakeAmp, 0.12); if (frame % 4 === 0) glow(handW(TJ, 'R'), 0.4, 0xffffff, 0.25); }
  { const d = t - T.throw; if (d >= 0 && d < 0.5) { ringFx(V3(0, 3, TZ), 1 + 8 * easeOut(clamp(d / 0.4)), 0xffffff, 0.7 * (1 - d / 0.5), 'z'); flashW = Math.max(flashW, d < 0.04 ? 0.35 : 0); shakeAmp = Math.max(shakeAmp, 0.6 * (1 - d / 0.5)); } }
  if (t >= T.throw && t < T.crash) { const e = elPos(t); const pts = []; for (let k = 1; k < 9; k++) pts.push(elPos(Math.max(T.throw, t - k * 0.05))); let pv = V3(e.x, e.y + 1.5, e.z); pts.forEach((p, k) => { const q2 = V3(p.x, p.y + 1.5, p.z); seg(pv, q2, 0.5 * (1 - k / 9) + 0.04, 0xffffff, 0.45 * (1 - k / 9)); pv = q2; }); }
  { const d = t - T.crash; if (d >= 0 && d < 1.4) { const c = V3(19, 3, 1.5); ringFx(c, 1 + 14 * easeOut(clamp(d / 0.6)), 0xffffff, 0.85 * (1 - clamp(d / 0.6)), 'x'); ringFx(V3(19, 0.2, 1.5), 1 + 12 * easeOut(clamp(d / 0.9)), 0xd8d0c0, 0.7 * (1 - clamp(d / 0.9)), 'y');
      for (let b = 0; b < 14; b++) { const dir = V3(-(0.3 + rnd(b * 1.7) * 0.7), rnd(b * 2.9) - .3, rnd(b * 4.1) - .5).normalize(); bolt(c, c.clone().addScaledVector(dir, (3 + 6 * rnd(b * 5)) * easeOut(clamp(d / 0.25))), { n: 5, jit: .5, w: 0.1 * (1 - clamp(d / 1.0)) + 0.01, color: b % 2 ? 0xffffff : 0xffe0a0, seed: frame * 3 + b }); }
      flashW = Math.max(flashW, d < 0.04 ? 0.7 : 0.15 * (1 - clamp(d / 0.6))); shakeAmp = Math.max(shakeAmp, 1.3 * (1 - clamp(d / 1.1))); if (d < 0.02) invert = 1; fxLight.color.set(0xffe0b0); fxLight.position.copy(c); fxLight.intensity = 90 * (1 - clamp(d / 0.9)); caBoost = 0.01 * (1 - clamp(d / 0.8)); } }
  // ===== 5〜6: 鵺 =====
  { const n = nuePos(t); if (n.vis) { const c = V3(n.x, n.y, n.z); for (let b = 0; b < 4; b++) bolt(c.clone().add(V3((rnd(frame + b) - .5) * 3, (rnd(frame * 3 + b) - .5) * 1.4, (rnd(frame * 5 + b) - .5) * 4)), c.clone().add(V3((rnd(frame * 7 + b) - .5) * 4, (rnd(frame * 2 + b) - .5) * 2, (rnd(frame * 9 + b) - .5) * 5)), { n: 4, jit: .3, w: 0.05, color: b % 2 ? 0xffd860 : 0xffffff, seed: frame * 3 + b }); glow(c, 3.5, 0xffd860, 0.25); if (t < 17.5) shakeAmp = Math.max(shakeAmp, 0.15 * clamp((t - T.nue) / 0.8)); } }
  if (t >= T.crouch && t < T.jump + 0.3) { ringFx(V3(0, 0.1, -4.4), 1 + 3 * clamp((t - T.crouch) / 0.6), 0xd8d0c0, 0.4, 'y'); shakeAmp = Math.max(shakeAmp, 0.15); }
  if (t >= T.jump && t < 20.4) { const pts = []; for (let k = 1; k < 10; k++) { const p = evalActor(TK, Math.max(T.jump, t - k * 0.05), 0); pts.push(V3(p.x, p.y + 1.4, p.z)); } let pv = V3(tj.x, tj.y + 1.4, tj.z); pts.forEach((p, k) => { seg(pv, p, 0.35 * (1 - k / 10) + 0.03, 0xffffff, 0.5 * (1 - k / 10)); pv = p; }); shakeAmp = Math.max(shakeAmp, 0.1); }
  { const d = t - T.slashNue; if (d >= 0 && d < 1.2) { const c = V3(0, 21.5, 17.6); crescent.visible = true; crescent.position.set(0, 21.3, 12.0); crescent.rotation.set(0, PI / 2, 0.5); crescent.scale.set(6, 1, 6); crescent.material.uniforms.rev.value = clamp(d / 0.07); crescent.material.uniforms.fade.value = 1 - smooth(clamp((d - 0.15) / 0.7)); crescent.material.uniforms.tint.value.set(0.7, 0.9, 1.0);
      for (let b = 0; b < 8; b++) { const a = (b / 8) * PI * 2; bolt(c, c.clone().add(V3(Math.cos(a) * 4, Math.sin(a) * 3, (rnd(b) - .5) * 3)), { n: 4, jit: .5, w: 0.07 * (1 - d / 1.2) + 0.01, color: b % 2 ? 0xffd860 : 0xffffff, seed: frame * 3 + b }); }
      ringFx(c, 1 + 8 * easeOut(clamp(d / 0.5)), 0xffd860, 0.8 * (1 - clamp(d / 0.5)), 'x'); flashW = Math.max(flashW, d < 0.04 ? 0.7 : 0.1 * (1 - clamp(d / 0.6))); if (d < 0.02) invert = 1; shakeAmp = Math.max(shakeAmp, 1.1 * (1 - clamp(d / 1.1))); } }
  if (t >= 21.0 && t < 22.4) { const hz = mg.y; if (frame % 2 === 0) seg(V3(mg.x, mg.y + 2, mg.z), V3(mg.x, mg.y + 6, mg.z), 0.04, 0xffffff, 0.4); }
  { const d = t - T.land; if (d >= 0 && d < 1.0) { ringFx(V3(0, 0.15, 18), 1 + 10 * easeOut(clamp(d / 0.6)), 0xd8d0c0, 0.8 * (1 - clamp(d / 0.6)), 'y'); shakeAmp = Math.max(shakeAmp, 0.7 * (1 - d)); flashW = Math.max(flashW, d < 0.04 ? 0.2 : 0); } }
  { const d = t - 22.3; if (d >= 0 && d < 0.8) { ringFx(V3(0, 0.15, 10.4), 1 + 8 * easeOut(clamp(d / 0.6)), 0xd8d0c0, 0.7 * (1 - d / 0.8), 'y'); shakeAmp = Math.max(shakeAmp, 0.6 * (1 - d / 0.8)); } }
  // ===== 7〜10: 玉犬・蝦蟇・猛攻 =====
  { const d = t - T.dogUp; if (d >= 0 && d < 1.2) { ringFx(V3(1.8, 0.1, 17.2), 0.5 + 3 * easeOut(clamp(d / 0.7)), 0x6a3aa0, 0.7 * (1 - clamp(d / 1.2)), 'y'); shakeAmp = Math.max(shakeAmp, 0.15 * (1 - d / 1.2)); } }
  { const d = t - T.toads; if (d >= 0 && d < 0.7) { TOADP.forEach(([x, z]) => ringFx(V3(x, 0.1, z), 0.4 + 2 * easeOut(d / 0.7), 0x14101c, 0.7 * (1 - d / 0.7), 'y')); } }
  if (t >= T.toads + 0.35 && t < T.eleHit) { const grow = smooth(clamp((t - (T.toads + 0.35)) / 0.9)); const hnd = [handW(TJ, 'R'), handW(TJ, 'L'), worldOf(TJ.legR, [0, -0.7, 0]), worldOf(TJ.legL, [0, -0.7, 0])]; TOADS.forEach((td, i) => { if (!td.visible) return; const m0 = td.position.clone().add(V3(0, 0.6, 0)); const m1 = m0.clone().lerp(hnd[i], grow); const mid = m0.clone().lerp(hnd[i], grow * 0.5).add(V3(0, 0.3 * Math.sin(grow * PI), 0)); seg(m0, mid, 0.09, 0xf0709a, 1); seg(mid, m1, 0.09, 0xf0709a, 1);
      if (grow > 0.9) { for (let c = 0; c < 3; c++) { const p = hnd[i].clone().add(V3(Math.cos(c * 2.1 + i) * 0.14, 0.05 + c * 0.04, Math.sin(c * 2.1 + i) * 0.14)); seg(p, p.clone().add(V3(0.1, 0.05, -0.1)), 0.1, 0xf0709a, 1); } } }); }
  { const d = t - T.bind; if (d >= 0 && d < 0.5) { flashW = Math.max(flashW, d < 0.04 ? 0.25 : 0); shakeAmp = Math.max(shakeAmp, 0.4 * (1 - d / 0.5)); } }
  HB.forEach((th, i) => { const d = t - th; if (d < 0 || d > 0.15) return; const lf = 1 - d / 0.15; const c = V3((i % 2 ? 0.2 : -0.2), 1.2 + (i % 3) * 0.15, (tj.z + mg.z) / 2 - 0.4); sparks(c, i, lf, [0xffffff, 0xffe070, 0xff6050]); ringFx(c, 0.4 + 1.3 * easeOut(d / 0.15), 0xffffff, 0.5 * lf, 'x'); flashW = Math.max(flashW, (i % 5 === 4 ? 0.2 : 0.07) * lf); shakeAmp = Math.max(shakeAmp, (i % 5 === 4 ? 0.9 : 0.35) * lf); if (i % 5 === 4 && d < 0.02) invert = 1; fxLight.color.set(0xffd080); fxLight.position.copy(c); fxLight.intensity = 25 * lf; });
  // ===== 11〜13: 満象の突進・玉犬と満象を斬る・蹴り =====
  if (t >= T.eleCharge && t < T.eleHit) { const k = clamp((t - T.eleCharge) / (T.eleHit - T.eleCharge)); shakeAmp = Math.max(shakeAmp, 0.1 + 0.4 * k * k); const z = -12 + 23.8 * k * k; for (let b = 0; b < 3; b++) seg(V3((rnd(b + frame) - .5) * 4, 0.5 + rnd(b * 3) * 2, z - 3), V3((rnd(b + frame) - .5) * 4, 0.5 + rnd(b * 3) * 2, z - 8 - rnd(b) * 6), 0.04, 0xffffff, 0.4); }
  { const d = t - T.eleHit; if (d >= 0 && d < 1.2) { const c = V3(0, 0.15, 11.8); ringFx(c, 1 + 12 * easeOut(clamp(d / 0.7)), 0xd8d0c0, 0.9 * (1 - clamp(d / 0.7)), 'y'); ringFx(V3(0, 1.8, 12.2), 1 + 6 * easeOut(clamp(d / 0.4)), 0xffffff, 0.7 * (1 - clamp(d / 0.4)), 'x'); flashW = Math.max(flashW, d < 0.04 ? 0.6 : 0.1 * (1 - clamp(d / 0.5))); shakeAmp = Math.max(shakeAmp, 1.2 * (1 - clamp(d / 1.0))); if (d < 0.02) invert = 1; caBoost = 0.008 * (1 - clamp(d / 0.6)); } }
  T.dogKill.forEach((tk, i) => { const d = t - tk; if (d >= 0 && d < 0.3) { const c = V3(0, 1.3, 14.3); slashFx(c, i + 3, i === 2, 0xffffff); sparks(c, i + 30, 1 - d / 0.3, [0xffffff, 0xe02030]); flashW = Math.max(flashW, d < 0.03 ? 0.4 : 0); shakeAmp = Math.max(shakeAmp, 0.7 * (1 - d / 0.3)); if (i === 2 && d < 0.02) invert = 1; } });
  { const d = t - T.eleSplit; if (d >= 0 && d < 1.0) { const c = V3(0, 2.4, 11.8); crescent.visible = true; crescent.position.set(0, 2.4, 11.8 + 0.0); crescent.rotation.set(PI / 2, 0, 0); crescent.scale.set(4.4, 1, 4.4); crescent.material.uniforms.rev.value = clamp(d / 0.08); crescent.material.uniforms.fade.value = 1 - smooth(clamp((d - 0.15) / 0.7)); crescent.material.uniforms.tint.value.set(1.0, 0.5, 0.7); slashFx(c, 9, true, 0xffffff, true); flashW = Math.max(flashW, d < 0.04 ? 0.6 : 0); if (d < 0.02) invert = 1; shakeAmp = Math.max(shakeAmp, 1.0 * (1 - clamp(d / 0.9))); } }
  { const d = t - T.kick; if (d >= 0 && d < 0.6) { ringFx(V3(0, 1.1, 14.4), 0.5 + 4 * easeOut(clamp(d / 0.3)), 0xffffff, 0.8 * (1 - d / 0.6), 'x'); flashW = Math.max(flashW, d < 0.04 ? 0.4 : 0); shakeAmp = Math.max(shakeAmp, 0.9 * (1 - d / 0.6)); } }
  if (t >= T.kick && t < T.wall) { const pts = []; for (let k = 1; k < 7; k++) { const p = evalActor(MK, Math.max(T.kick, t - k * 0.05), 0); pts.push(V3(p.x, p.y + 1.2, p.z)); } let pv = V3(mg.x, mg.y + 1.2, mg.z); pts.forEach((p, k) => { seg(pv, p, 0.3 * (1 - k / 7) + 0.03, 0xffffff, 0.45 * (1 - k / 7)); pv = p; }); }
  { const d = t - T.wall; if (d >= 0 && d < 1.2) { const c = V3(0, 2, 24.6); ringFx(c, 1 + 13 * easeOut(clamp(d / 0.6)), 0xffffff, 0.85 * (1 - clamp(d / 0.6)), 'z'); flashW = Math.max(flashW, d < 0.04 ? 0.7 : 0.12 * (1 - clamp(d / 0.6))); shakeAmp = Math.max(shakeAmp, 1.3 * (1 - clamp(d / 1.0))); if (d < 0.02) invert = 1; fxLight.color.set(0xffe0b0); fxLight.position.copy(c); fxLight.intensity = 70 * (1 - clamp(d / 0.8)); } }
  // ===== 14: 詠唱と魔虚羅の召喚 =====
  if (t >= T.chant && t < T.maho) { const k = (t - T.chant) / (T.maho - T.chant); const hh = handW(MG, 'R').add(handW(MG, 'L')).multiplyScalar(0.5); glow(hh, 0.3 + 0.8 * k, 0x6a3aa0, 0.6); for (let b = 0; b < 5; b++) bolt(hh, hh.clone().add(V3(rnd(frame + b) - .5, rnd(frame * 3 + b) - .5, rnd(frame * 5 + b) - .5).normalize().multiplyScalar(0.5 + 1.5 * k)), { n: 3, jit: .2, w: 0.02, color: 0xa070ff, seed: frame * 3 + b }); shakeAmp = Math.max(shakeAmp, 0.05 + 0.2 * k); }
  { const d = t - T.maho; if (d >= 0 && d < 1.6) { ringFx(V3(0, 0.15, 6), 1 + 10 * easeOut(clamp(d / 0.8)), 0x6a3aa0, 0.8 * (1 - clamp(d / 1.2)), 'y'); ringFx(V3(0, 0.2, 6), 0.5 + 6 * easeOut(clamp(d / 0.8)), 0xe8c040, 0.7 * (1 - clamp(d / 1.0)), 'y'); flashW = Math.max(flashW, d < 0.05 ? 0.5 : 0.06 * (1 - d / 1.6)); shakeAmp = Math.max(shakeAmp, 0.9 * (1 - clamp(d / 1.4))); if (d < 0.025) invert = 1; fxLight.color.set(0xe8c040); fxLight.position.set(0, 4, 6); fxLight.intensity = 60 * (1 - clamp(d / 1.2)); } }
  if (mS.vis) { const hc = V3(mS.x, mS.y + 3.4, mS.z); glow(hc, 1.8, 0xe8c040, 0.18 + 0.1 * Math.sin(tvid * 6)); }
  // ===== 15: 瞬間移動の連続斬り =====
  const teleFx = (list, big) => list.forEach((tm, i) => { const d = t - tm; if (d < -0.07 || d > 0.2) return; const mc = V3(mS.x, 1.6, mS.z); const lf = 1 - clamp((d + 0.07) / 0.27); const a = rnd(i * 7.7 + (big ? 3.0 : 2.3)) * PI * 2; const rad = big ? 3.0 : 2.3; const px = mS.x + Math.cos(a) * rad, pz = mS.z + Math.sin(a) * rad;
    if (d < 0.05) { ringFx(V3(px, 0.1, pz), 0.4 + 1.5 * clamp((d + 0.07) / 0.12), 0xbfe0ff, 0.6 * lf, 'y'); seg(V3(px, 1.2, pz), mc, 0.04, 0xffffff, 0.7 * lf); } if (d > -0.02) { slashFx(mc, i + (big ? 40 : 0), i % 4 === 3, i % 2 ? 0xffffff : 0xbfe0ff, i % 3 === 2); sparks(mc, i + 60, lf, [0xffffff, 0xffd860, 0x9ad0ff]); flashW = Math.max(flashW, 0.08 * lf); shakeAmp = Math.max(shakeAmp, (i % 4 === 3 ? 0.9 : 0.4) * lf); if (i % 4 === 3 && d < 0.0 && d > -0.03) invert = 1; fxLight.color.set(0xbfe0ff); fxLight.position.copy(mc); fxLight.intensity = 30 * lf; } });
  teleFx(HT, false); teleFx(HC, true);
  // ===== 16〜18: 法輪・掴み・鎖・組み合い =====
  { const d = t - T.adapt1; if (d >= 0 && d < 1.2) { const hc = V3(mS.x, mS.y + 3.4, mS.z); ringFx(hc, 1 + 5 * easeOut(clamp(d / 0.6)), 0xe8c040, 0.9 * (1 - clamp(d / 0.9)), 'y'); glow(hc, 4 * (1 - clamp(d / 1.2)), 0xffe060, 0.6); flashW = Math.max(flashW, d < 0.05 ? 0.35 : 0.05 * (1 - d / 1.2)); shakeAmp = Math.max(shakeAmp, 0.5 * (1 - d / 1.2)); } }
  { const d = t - (T.mahoThrown + 0.6); if (d >= 0 && d < 1.0) { const hc = V3(8, 3.4, 10); ringFx(hc, 1 + 5 * easeOut(clamp(d / 0.6)), 0xe8c040, 0.9 * (1 - clamp(d / 0.9)), 'y'); ringFx(V3(8, 0.2, 10), 1 + 9 * easeOut(clamp(d / 0.7)), 0xd8d0c0, 0.8 * (1 - clamp(d / 0.7)), 'y'); flashW = Math.max(flashW, d < 0.05 ? 0.4 : 0); shakeAmp = Math.max(shakeAmp, 1.0 * (1 - d)); if (d < 0.02) invert = 1; } }
  { const d = t - 45.0; if (d >= 0 && d < 0.5) { const c = V3(0, 1.6, 3.4); ringFx(c, 0.5 + 4 * easeOut(clamp(d / 0.3)), 0xffffff, 0.8 * (1 - d / 0.5), 'x'); flashW = Math.max(flashW, d < 0.04 ? 0.5 : 0); shakeAmp = Math.max(shakeAmp, 0.9 * (1 - d / 0.5)); if (d < 0.02) invert = 1; } }
  if (t >= 45.0 && t < 45.95) { const pts = []; for (let k = 1; k < 8; k++) { const p = evalActor(TK, Math.max(45.0, t - k * 0.05), 0); pts.push(V3(p.x, p.y + 1.3, p.z)); } let pv = V3(tj.x, tj.y + 1.3, tj.z); pts.forEach((p, k) => { seg(pv, p, 0.3 * (1 - k / 8) + 0.03, 0xffffff, 0.45 * (1 - k / 8)); pv = p; }); }
  if (t >= T.chain && t < T.mahoThrown + 0.35) { const hand = handW(TJ, 'R'); const prog = clamp((t - T.chain) / 0.7); const throwK = clamp((t - T.mahoThrown) / 0.35); const center = V3(mS.x, 0, mS.z); const N = 22; let pv = hand.clone(); for (let k = 0; k < N * prog; k++) { const u = k / N; const a = u * 11 + tvid * 3; const p = center.clone().add(V3(Math.cos(a) * 0.9, 0.2 + u * 3.0, Math.sin(a) * 0.9)); seg(pv, p, 0.06, 0xdfe6f0, 1); const m = CHAIN[k % CHAIN.length]; m.visible = true; m.position.copy(p); m.scale.set(0.16, 0.08, 0.08); m.rotation.set(a, 0, 0); pv = p; } if (prog < 1) { glow(hand, 0.8, 0xffffff, 0.3); } shakeAmp = Math.max(shakeAmp, 0.15 + 0.5 * throwK); }
  if (t >= T.grapple + 0.4 && t < T.tojiThrown) { const c = V3(0, 1.6, 0.0); if (frame % 3 === 0) sparks(c, frame, 0.6, [0xffffff, 0xffd860]); shakeAmp = Math.max(shakeAmp, 0.2 + 0.2 * Math.sin(tvid * 22)); ringFx(V3(0, 0.1, 0), 1.5 + 0.8 * Math.sin(tvid * 8), 0xd8d0c0, 0.3, 'y'); }
  { const d = t - T.tojiThrown; if (d >= 0 && d < 0.5) { ringFx(V3(0, 1.6, 0), 0.5 + 5 * easeOut(clamp(d / 0.3)), 0xffffff, 0.8 * (1 - d / 0.5), 'x'); flashW = Math.max(flashW, d < 0.04 ? 0.5 : 0); shakeAmp = Math.max(shakeAmp, 1.0 * (1 - d / 0.5)); if (d < 0.02) invert = 1; } }
  if (t >= T.tojiThrown && t < T.thru) { const pts = []; for (let k = 1; k < 9; k++) { const p = evalActor(TK, Math.max(T.tojiThrown, t - k * 0.05), 0); pts.push(V3(p.x, p.y + 1.3, p.z)); } let pv = V3(tj.x, tj.y + 1.3, tj.z); pts.forEach((p, k) => { seg(pv, p, 0.4 * (1 - k / 9) + 0.03, 0xffffff, 0.5 * (1 - k / 9)); pv = p; }); }
  { const d = t - T.thru; if (d >= 0 && d < 1.4) { const c = V3(0, 3, -25); ringFx(c, 1 + 14 * easeOut(clamp(d / 0.6)), 0xffffff, 0.85 * (1 - clamp(d / 0.6)), 'z'); ringFx(V3(0, 0.2, -24), 1 + 12 * easeOut(clamp(d / 0.9)), 0xd8d0c0, 0.7 * (1 - clamp(d / 0.9)), 'y'); flashW = Math.max(flashW, d < 0.04 ? 0.7 : 0.12 * (1 - clamp(d / 0.6))); shakeAmp = Math.max(shakeAmp, 1.3 * (1 - clamp(d / 1.1))); if (d < 0.02) invert = 1; fxLight.color.set(0xffe0b0); fxLight.position.copy(c); fxLight.intensity = 80 * (1 - clamp(d / 0.9)); caBoost = 0.01 * (1 - clamp(d / 0.8)); } }
  // 勝ち誇る魔虚羅の輪
  if (t >= T.victory && t < T.dropStab) { const hc = V3(0, 3.5, 1.8); glow(hc, 3 + 0.5 * Math.sin(tvid * 8), 0xffe060, 0.4); if (frame % 6 === 0) ringFx(hc, 1.5 + (tvid * 2) % 2, 0xe8c040, 0.4, 'y'); }
  // ===== 19〜20: 上から刺す・みじん切り =====
  if (t >= 53.9 && t < 54.3) { const p = TK.length ? evalActor(TK, t, 0) : null; seg(V3(0, 44, 2.4), V3(0, 4, 2.3), 0.2, 0xffffff, 0.2 + (t - 53.9)); shakeAmp = Math.max(shakeAmp, 0.4 * ((t - 53.9) / 0.4)); }
  { const d = t - 54.3; if (d >= 0 && d < 0.9) { const c = V3(0, 3.2, 2.3); ringFx(c, 1 + 8 * easeOut(clamp(d / 0.5)), 0xffffff, 0.8 * (1 - clamp(d / 0.5)), 'y'); ringFx(V3(0, 0.2, 2.3), 1 + 11 * easeOut(clamp(d / 0.7)), 0xd8d0c0, 0.7 * (1 - clamp(d / 0.7)), 'y'); seg(V3(0, 5.5, 2.3), V3(0, 1.2, 2.3), 0.16 * (1 - d), 0xffffff, 1); flashW = Math.max(flashW, d < 0.04 ? 0.7 : 0.1 * (1 - d / 0.9)); shakeAmp = Math.max(shakeAmp, 1.3 * (1 - clamp(d / 0.9))); if (d < 0.02) invert = 1; } }
  { const d = t - T.vanish; if (d >= 0 && d < 1.6) { const c = V3(0, 2.4, 2); ringFx(c, 1 + 16 * easeOut(clamp(d / 0.8)), 0xe8c040, 0.9 * (1 - clamp(d / 0.8)), 'x'); ringFx(V3(0, 0.2, 2), 1 + 14 * easeOut(clamp(d / 0.9)), 0x9c94cc, 0.8 * (1 - clamp(d / 0.9)), 'y'); glow(c, 14 * (1 - clamp(d / 1.0)), 0xe8c040, 0.7); flashW = Math.max(flashW, d < 0.05 ? 0.9 : 0.15 * (1 - clamp(d / 0.7))); if (d < 0.03) invert = 1; shakeAmp = Math.max(shakeAmp, 1.4 * (1 - clamp(d / 1.3))); caBoost = 0.012 * (1 - clamp(d / 0.9)); fxLight.color.set(0xffe090); fxLight.position.copy(c); fxLight.intensity = 120 * (1 - clamp(d / 1.1)); } }
  { const d = t - T.megOut; if (d >= 0 && d < 1.4) { ringFx(V3(0, 0.12, 14), 0.5 + 4 * easeOut(clamp(d / 0.8)), 0x6a3aa0, 0.8 * (1 - clamp(d / 1.2)), 'y'); shakeAmp = Math.max(shakeAmp, 0.3 * (1 - d / 1.4)); } }
  // ===== 21〜24: 領域展開・無限の式神・天逆鉾 =====
  if (t >= T.seal && t < T.domain) { const k = (t - T.seal) / 1.0; const hh = handW(MG, 'R').add(handW(MG, 'L')).multiplyScalar(0.5); glow(hh, 0.3 + 1.0 * k, 0x6a3aa0, 0.7); for (let b = 0; b < 6; b++) bolt(hh, hh.clone().add(V3(rnd(frame + b) - .5, rnd(frame * 3 + b) - .5, rnd(frame * 5 + b) - .5).normalize().multiplyScalar(0.6 + 2 * k)), { n: 3, jit: .2, w: 0.025, color: 0xa070ff, seed: frame * 3 + b }); shakeAmp = Math.max(shakeAmp, 0.1 + 0.3 * k); }
  { const d = t - T.domain; if (d >= 0 && d < 1.4) { const k = easeOut(clamp(d / 0.9)); ringFx(V3(0, 0.2, 4), 2 + 40 * k, 0x6a3aa0, 0.9 * (1 - clamp(d / 1.2)), 'y'); ringFx(V3(0, 0.2, 4), 1 + 26 * k, 0x2ad8ff, 0.8 * (1 - clamp(d / 0.9)), 'y'); flashW = Math.max(flashW, d < 0.05 ? 0.8 : 0.1 * (1 - clamp(d / 0.6))); if (d < 0.03) invert = 1; shakeAmp = Math.max(shakeAmp, 1.2 * (1 - clamp(d / 1.1))); caBoost = 0.012 * (1 - clamp(d / 0.8)); } }
  if (t >= T.swarm2 && t < T.cut) { for (let b = 0; b < 3; b++) { const a = rnd(frame * 3 + b) * PI * 2, r = 4 + rnd(b + frame) * 12; const p = V3(Math.cos(a) * r, 0.1, 4 + Math.sin(a) * r); bolt(p, p.clone().add(V3(0, 2 + rnd(b * 3 + frame) * 3, 0)), { n: 3, jit: .3, w: 0.04, color: b % 2 ? 0x2ad8ff : 0xa070ff, seed: frame * 3 + b }); } }
  { const evs = SWT; SWT.forEach((te, i) => { const d = t - te; if (d < 0 || d > 0.12) return; const c = V3(0, 1.2, 4); slashFx(c, i + 100, i % 5 === 0, 0xffffff, i % 4 === 3); sparks(c, i + 200, 1 - d / 0.12, [0xffffff, 0x9ad0ff]); flashW = Math.max(flashW, 0.05); shakeAmp = Math.max(shakeAmp, 0.3); }); }
  if (t >= T.spear && t < T.cut) { const k = (t - T.spear) / (T.cut - T.spear); const sp = worldOf(SPEAR, [0, -2.4, 0]); glow(sp, 0.8 + 3.0 * k, 0xff7ab0, 0.8); glow(worldOf(SPEAR, [0, -1.0, 0]), 1 + 2 * k, 0xffd860, 0.5); for (let b = 0; b < 5; b++) bolt(sp, sp.clone().add(V3(rnd(frame + b) - .5, rnd(frame * 3 + b) - .5, rnd(frame * 5 + b) - .5).normalize().multiplyScalar(0.8 + 2.5 * k)), { n: 3, jit: .2, w: 0.03, color: b % 2 ? 0xffd860 : 0xff7ab0, seed: frame * 3 + b }); shakeAmp = Math.max(shakeAmp, 0.05 + 0.3 * k); }
  { const d = t - T.cut; if (d >= 0 && d < 1.2) { crescent.visible = true; crescent.position.set(0, 3.0, 4 - 7); crescent.rotation.set(0.0, PI / 2, 0.0); crescent.scale.set(14, 1, 14); crescent.material.uniforms.rev.value = clamp(d / 0.07); crescent.material.uniforms.fade.value = 1 - smooth(clamp((d - 0.2) / 0.9)); crescent.material.uniforms.tint.value.set(1.0, 0.5, 0.8); ringFx(V3(0, 0.2, 4), 2 + 30 * easeOut(clamp(d / 0.6)), 0xff7ab0, 0.8 * (1 - clamp(d / 0.6)), 'y'); flashW = Math.max(flashW, d < 0.04 ? 0.8 : 0.15 * (1 - clamp(d / 0.6))); if (d < 0.02) invert = 1; shakeAmp = Math.max(shakeAmp, 1.3 * (1 - clamp(d / 1.1))); } }
  { const d = t - T.shatter; if (d >= 0 && d < 1.2) { flashW = Math.max(flashW, 0.9 * (1 - d / 1.2)); if (d < 0.04) invert = 1; shakeAmp = Math.max(shakeAmp, 1.4 * (1 - d / 1.2)); caBoost = 0.012 * (1 - clamp(d / 0.8)); ringFx(V3(0, 0.3, 4), 2 + 40 * easeOut(clamp(d / 0.8)), 0xffffff, 0.9 * (1 - clamp(d / 0.8)), 'y'); } }
}

// ---------- カメラ ----------
const CYCS = [[4.2, 0.6, -1.2, 48, 0.05], [-3.8, 1.2, 2.0, 44, -0.07], [0.6, 0.4, -5.0, 46, 0], [2.4, 2.6, 5.2, 50, 0.09], [-5.5, 0.3, 0.5, 50, -0.04], [0.0, 3.8, -3.0, 52, 0.0]];
function shot(t, tvid) {
  bd = null; if (q.has('cam')) { const c = q.get('cam').split(',').map(Number); camera.position.set(c[0], c[1], c[2]); camera.up.set(0, 1, 0); camera.lookAt(c[3], c[4], c[5]); camera.fov = c[6] || 50; camera.updateProjectionMatrix(); return; }
  let p, l, fov = 40, roll = 0, sh = 0; const tz = TJ.root.position.z, tjp = TJ.root.position, mgp = MG.root.position; const e = elPos(t); const th = headOf(TJ), mh = headOf(MG); const nu = nuePos(t); const mS = mahoState(t); const mhc = V3(mS.x, mS.y + 1.6, mS.z);
  const cyc = (c0, per, mid, scale = 1, off = 0) => { const k = Math.floor((t - c0) / per + off); const c = CYCS[((k % CYCS.length) + CYCS.length) % CYCS.length]; p = mid.clone().add(V3(c[0] * scale, c[1], c[2] * scale)); l = mid.clone(); fov = c[3]; roll = c[4]; sh = 0.02; };
  const mid2 = V3(0, 1.3, (tjp.z + mgp.z) / 2); const front = (C, dist, dy = 0, dx = 0) => { const yaw = C.root.rotation.y; const hp = headOf(C); return V3(hp.x + Math.sin(yaw) * dist + dx, hp.y + dy, hp.z + Math.cos(yaw) * dist); };
  if (t < T.cuM) { p = V(kf(t, [[0, [-17, 15, 24]], [T.cuM, [-9.5, 3.0, 8.0]]], easeOut)); l = V(kf(t, [[0, [0, 1.5, 0]], [T.cuM, [0, 1.6, 2.2]]], easeOut)); fov = kf(t, [[0, 42], [T.cuM, 38]], easeOut); sh = 0.01; roll = kf(t, [[0, 0.08], [T.cuM, 0]], easeOut); }
  else if (t < T.cuT) { p = V3(0.55, mh.y + 0.0, mgp.z - 1.5); l = mh.clone().add(V3(0, -0.02, 0)); fov = 22; sh = 0.004; }
  else if (t < T.sign) { p = V3(-0.5, th.y - 0.05, tz + 1.9); l = th.clone(); fov = 22; sh = 0.004; roll = 0.03; }
  else if (t < T.release) { const k = (t - T.sign) / 0.9; p = V3(0.9 - 0.2 * k, mh.y - 0.45, mgp.z - 1.4 + 0.2 * k); l = V3(0, mh.y - 0.4, mgp.z - 0.3); fov = 26; sh = 0.006; }
  else if (t < 5.8) { p = V3(0.5, 0.55, mgp.z + 3.4); l = V3(0, 0.7, tz); fov = 50; sh = 0.03; roll = 0.04; }
  else if (t < T.hidden) { p = V3(-9.5, 1.6, 2.0); l = V3(0, 1.0, -1.0); fov = 44; sh = 0.03; }
  else if (t < T.look) { p = V3(2.6, 1.5, tz + 3.3); l = V3(0, 1.3, tz); fov = 40; sh = 0.03; roll = -0.04; }
  else if (t < T.shadow + 0.5) { p = V3(-0.5, mh.y, mgp.z - 1.3); l = mh.clone().add(V3(0, 0.0, 0.1)); fov = 20; sh = 0.004; }
  else if (t < T.impact - 0.15) { p = V3(3.6, 0.5, TZ + 1.6); l = V3(0, Math.max(3.5, e.y), TZ); fov = 62; sh = 0.03; roll = kf(t, [[T.shadow + 0.5, 0.1], [T.impact, -0.05]], smooth); }
  else if (t < 10.3) { p = V3(-10.5, 2.6, TZ + 0.4); l = V3(0, 2.4, TZ); fov = 38; sh = 0.03; roll = 0.03; }
  else if (t < 10.95) { p = V3(0.3, th.y + 0.15, TZ + 1.9); l = th.clone(); fov = 22; sh = 0.012; }
  else if (t < T.push + 0.2) { p = V3(1.7, 2.7, TZ + 1.9); l = V3(0, 2.7, TZ); fov = 30; sh = 0.04; roll = 0.06; }
  else if (t < T.throw + 0.2) { p = V3(-9.5, 2.8, TZ + 0.3); l = V3(0, 3.0, TZ); fov = 44; sh = 0.03; roll = -0.04; }
  else if (t < T.crash - 0.2) { p = V3(e.x - 10, Math.max(2.2, e.y + 0.4), e.z - 6.5); l = V3(e.x + 1.5, e.y, e.z); fov = 50; sh = 0.05; roll = 0.06; }
  else if (t < T.dust) { p = V3(7, 3.0, -3.0); l = V3(19, 3, 1.5); fov = 46; sh = 0.04; roll = -0.05; }
  else if (t < T.wide) { p = V3(1.7, th.y - 0.2, TZ + 2.4); l = V3(0, th.y - 0.35, TZ); fov = 32; sh = 0.008; }
  else if (t < 16.95) { p = V3(-0.5, mh.y, mgp.z - 1.3); l = mh.clone(); fov = 20; sh = 0.004; }
  // ---- 鵺・跳躍・一刀両断 ----
  else if (t < 17.55) { p = V3(-6.5, 3.0, 5.5); l = V3(nu.x, nu.y, nu.z); fov = 40; sh = 0.04; roll = 0.06; }
  else if (t < T.crouch) { p = V3(9, Math.max(3, nu.y), nu.z - 10); l = V3(nu.x, nu.y - 1.0, nu.z); fov = 44; sh = 0.03; roll = -0.05; }
  else if (t < T.jump) { p = V3(2.3, 1.2, -2.8); l = V3(0, 1.0, TZ); fov = 30; sh = 0.012; }
  else if (t < 20.4) { p = V3(3.0, 0.5, tjp.z - 3.0); l = V3(0, tjp.y + 1, tjp.z + 1); fov = 56; sh = 0.04; roll = 0.07; }
  else if (t < 20.9) { p = V3(11, 17, 6); l = V3(0, 22, 17); fov = 46; sh = 0.03; roll = -0.05; }
  else if (t < 21.5) { p = V3(7.5, 20.5, 17.5); l = V3(0, 21.5, 17.6); fov = 30; sh = 0.04; roll = 0.07; }
  else if (t < T.land) { p = V3(6, Math.max(2, mgp.y + 1), 12); l = V3(0, mgp.y + 1, mgp.z); fov = 46; sh = 0.04; roll = -0.06; }
  else if (t < 22.9) { p = V3(3, 1.0, 14.5); l = V3(0, 0.9, 18); fov = 36; sh = 0.04; }
  else if (t < T.dogUp) { p = front(TJ, 1.9, -0.0, 0.4); l = th.clone(); fov = 24; sh = 0.004; }
  else if (t < T.walk) { p = V3(5, 0.7, 13.5); l = V3(1.8, 1.0, 17.2); fov = 38; sh = 0.03; roll = 0.05; }
  else if (t < 25.2) { p = V3(-9, 2.2, 13); l = V3(0, 1.5, 12); fov = 40; sh = 0.012; }
  else if (t < T.toads) { p = front(TJ, 1.9, 0, 0.4); l = th.clone(); fov = 22; sh = 0.005; }
  else if (t < 27.1) { p = V3(-9, 3, 12.6); l = V3(0, 1.8, 12.6); fov = 46; sh = 0.04; roll = 0.04; }
  else if (t < 27.7) { p = V3(2.0, 1.9, tz + 1.8); l = handW(TJ, 'R'); fov = 28; sh = 0.015; }
  else if (t < T.bind + 1.1) { p = front(MG, 1.3, 0, -0.4); l = mh.clone(); fov = 20; sh = 0.004; }
  else if (t < 31.4) cyc(28.4, 0.34, mid2, 0.7);
  else if (t < T.eleCharge) { p = front(TJ, 1.7, 0.0, 0.2); l = th.clone(); fov = 20; sh = 0.006; }
  else if (t < T.eleHit - 0.05) { const z = -12 + 23.8 * Math.pow(clamp((t - T.eleCharge) / (T.eleHit - T.eleCharge)), 2); p = V3(3.2, 1.0, z - 9); l = V3(0, 1.6, z + 5); fov = 56; sh = 0.05 + 0.1 * clamp((t - T.eleCharge) / 1.2); roll = 0.05; }
  else if (t < 33.7) { p = V3(-10.5, 2.0, 12); l = V3(0, 2.0, 12); fov = 42; sh = 0.03; roll = -0.03; }
  else if (t < 35.3) { const k = Math.floor((t - 33.7) / 0.4); const o = [[4, 1.4, -2.5, 36], [-3.5, 1.0, 3.0, 40], [0.5, 1.5, 4.5, 34], [3, 2.2, 3, 40]][k % 4]; p = V3(o[0], o[1], 14.3 + o[2]); l = V3(0, 1.2, 14.3); fov = o[3]; sh = 0.03; roll = (k % 2 ? 0.07 : -0.07); }
  else if (t < 35.95) { p = V3(-8, 2.6, 11.8); l = V3(0, 2.6, 11.8); fov = 40; sh = 0.04; }
  else if (t < 36.45) { p = V3(3.2, 1.0, 12.2); l = V3(0, 1.0, 13.8); fov = 34; sh = 0.04; roll = 0.06; }
  else if (t < T.wall - 0.1) { p = V3(-9, Math.max(2, mgp.y + 1), mgp.z - 3); l = V3(0, mgp.y + 1, mgp.z); fov = 46; sh = 0.05; roll = 0.06; }
  else if (t < 37.5) { p = V3(8, 3, 19); l = V3(0, 2, 24.5); fov = 44; sh = 0.05; roll = -0.05; }
  else if (t < T.chant) { p = V3(0.3, 1.0, 22.6); l = V3(0, 1.0, 24.3); fov = 22; sh = 0.006; }
  else if (t < 39.0) { p = V3(-0.5, 1.2, 23.0); l = handW(MG, 'R').add(handW(MG, 'L')).multiplyScalar(0.5); fov = 26; sh = 0.01; }
  else if (t < T.maho) { p = V3(0.4, 1.1, 22.8); l = V3(0, 1.05, 24.3); fov = 20; sh = 0.012 + 0.04 * clamp((t - 39) / 1.0); }
  else if (t < 41.6) { p = V3(5.2, 0.5, 1.0); l = V3(0, mS.y + 2.6, 6); fov = 56; sh = 0.04; roll = 0.04; }
  else if (t < 44.4) cyc(41.6, 0.42, mhc.clone().add(V3(0, 0.2, 0)), 1.0);
  else if (t < 45.0) { p = V3(1.2, 3.8, mS.z - 3.3); l = V3(mS.x, mS.y + 3.4, mS.z); fov = 36; sh = 0.04; roll = 0.05; }
  else if (t < 45.95) { p = V3(9, 2.0, tjp.z + 1); l = V3(0, tjp.y + 1.3, tjp.z); fov = 46; sh = 0.05; roll = 0.05; }
  else if (t < T.mahoThrown) { p = V3(-8, 2.4, -1.5); l = V3(0, 1.6, -1.5); fov = 46; sh = 0.04; roll = -0.04; }
  else if (t < 48.2) { p = V3(-5, 2.5, 3); l = V3(mS.x, 1.5, mS.z); fov = 50; sh = 0.05; roll = 0.06; }
  else if (t < T.grapple + 1.0) { p = V3(1.6, 1.6, 0.0); l = V3(0, 1.5, 0.05); fov = 24; sh = 0.02; roll = 0.04; }
  else if (t < T.tojiThrown) { const k = Math.floor((t - 49.2) / 0.4); p = k % 2 ? V3(-1.0, tjp.y + 1.7, tjp.z + 1.5) : V3(0.6, 3.6, 1.2); l = k % 2 ? th.clone() : mhc.clone().add(V3(0, 1.0, 0)); fov = 22; sh = 0.02; }
  else if (t < T.thru - 0.2) { p = V3(0, tjp.y + 1.0, tjp.z + 6); l = V3(0, 3, -25); fov = 50; sh = 0.05; roll = 0.04; }
  else if (t < T.victory) { p = V3(8, 3, -14); l = V3(0, 3, -25); fov = 46; sh = 0.05; roll = -0.05; }
  else if (t < T.dropStab - 0.5) { const k = clamp((t - T.victory) / 2.0); p = V3(4.5 - 1.5 * k, 0.4, 6.5); l = V3(0, 2.4, 1.8); fov = 50; sh = 0.012; roll = 0.04 * Math.sin(t); }
  else if (t < 54.25) { p = V3(3.0, 1.0, 5.2); l = V3(0, tjp.y, 2.4); fov = 62; sh = 0.04; roll = 0.07; }
  else if (t < 54.6) { p = V3(3.2, 3.9, 4.6); l = V3(0, 3.6, 2.3); fov = 28; sh = 0.05; roll = -0.05; }
  else if (t < T.vanish) cyc(54.6, 0.28, mhc.clone().add(V3(0, 0.6, 0)), 0.8, 1);
  else if (t < T.megOut - 0.2) { p = V3(-9, 3, 6); l = V3(0, 2, 2); fov = 55; sh = 0.05; roll = 0.06; }
  else if (t < T.urge) { p = V3(0.6, 1.5, 12.4); l = V3(0, 1.4, 14); fov = 30; sh = 0.02; }
  else if (t < T.seal) { p = front(TJ, 1.8, 0, 0.3); l = th.clone(); fov = 22; sh = 0.005; roll = 0.03; }
  else if (t < T.domain) { p = V3(0.5, 1.3, 12.5); l = V3(0, 1.3, 14); fov = 22; sh = 0.02; }
  else if (t < T.swarm2) { const a = (t - T.domain) / 1.0 * PI * 0.8 - 0.4; p = V3(Math.sin(a) * 22, kf(t, [[T.domain, 4], [T.domain + 1, 9]], smooth), 4 - Math.cos(a) * 22); l = V3(0, 2, 4); fov = 58; sh = 0.05; roll = 0.06; }
  else if (t < 69.4) cyc(T.swarm2, 0.36, V3(0, 1.4, 4), 1.4, 0);
  else if (t < T.spear) { p = front(TJ, 1.9, -0.1, 0.3); l = th.clone(); fov = 22; sh = 0.012; }
  else if (t < T.cut) { p = V3(2.2, 2.6, tjp.z + 2.4); l = worldOf(SPEAR, [0, -2.0, 0]); fov = 36; sh = 0.015; roll = 0.04; }
  else if (t < 73.2) { p = V3(-12, 6.5, 4); l = V3(0, 3, 4); fov = 52; sh = 0.04; roll = 0.06; }
  else if (t < 74.4) { p = V3(0.5, 1.5, 12.2); l = V3(0, 1.5, 14); fov = 28; sh = 0.012; }
  else if (t < 76.0) { p = front(TJ, 1.9, 0, 0.3); l = th.clone(); fov = 22; sh = 0.006; }
  else { p = V(kf(t, [[76, [-6, 2.6, 6]], [END, [-12, 11, -6]]], smooth)); l = V3(0, 2, 10); fov = kf(t, [[76, 40], [END, 52]], smooth); sh = 0.008; }
  const total = Math.max(sh, shakeAmp); camera.up.set(0, 1, 0); camera.position.copy(p).add(shake(tvid, total)); camera.lookAt(l);
  if (roll) { const fwd = l.clone().sub(p).normalize(); camera.up.applyAxisAngle(fwd, roll); camera.lookAt(l); } camera.fov = fov; camera.updateProjectionMatrix();
}
const SWT = [...RB2.map(r => r.tHit), ...DG2.map(r => r.tHit), ...TD2.map(r => r.tHit), ...EL3S.map(r => r.tHit), ...NU3S.map(r => r.tHit)].sort((a, b) => a - b);

