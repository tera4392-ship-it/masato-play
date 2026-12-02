// ---------- 粒子の登録 ----------
const DUST = [0x8a8678, 0x6a665a, 0x4a463c, 0xc8c4b8], WHITE = [0xffffff, 0xe8e8f0, 0xf4f0ff];
burst(T.swarm, [0, 0.3, MZ - 0.5], 160, { speed: 6, up: 2, life: 1.4, size: 0.18, g: 5, cols: [0x14141c, 0x2a2a38, 0xffffff], seed: 1, spread: 3, tspan: 1.2 });
burst(T.impact, [0, 0.3, TZ], 280, { speed: 12, up: 5, life: 1.8, size: 0.4, g: 11, cols: DUST, seed: 2, spread: 4 });
burst(T.impact, [0, 2.4, TZ], 200, { speed: 9, up: 4, life: 1.5, size: 0.22, g: 4, cols: WHITE, seed: 3, spread: 2, glowing: true });
burst(T.push, [0, 0.2, TZ], 80, { speed: 6, up: 3, life: 1.2, size: 0.3, g: 9, cols: DUST, seed: 4, spread: 3 });
burst(T.throw, [0, 3.2, TZ], 120, { speed: 8, up: 3, life: 1.2, size: 0.3, g: 6, cols: DUST, seed: 5, spread: 3 });
burst(T.crash, [19, 3, 1.5], 380, { speed: 16, up: 6, life: 2.4, size: 0.8, g: 9, cols: [0x16243e, 0x9ad0ff, 0xffe2a8, 0x3a3e4c, 0x6a6a78, 0xf0b6c0], seed: 6, dir: [-1, 0.25, 0], spread: 2.4 });
burst(T.crash, [19, 1, 1.5], 160, { speed: 7, up: 3, life: 2.0, size: 0.5, g: 8, cols: DUST, seed: 7, spread: 6 });

// ---------- 状態 ----------
let flashW = 0, invert = 0, shakeAmp = 0, caBoost = 0, bd = null; const SPEED = [[T.impact, 0.3], [T.throw, 0.3], [T.crash, 0.25]];
const elPos = t => { // 満象の位置と姿勢(落下→受け止められる→押される→投げられる→落ちる)
  const e = { x: 0, y: 40, z: TZ, rx: 0, ry: 0, rz: 0, vis: t >= T.drop - 0.2 };
  if (t < T.impact) { const k = clamp((t - T.drop) / (T.impact - T.drop)); e.y = 2.8 + (40 - 2.8) * (1 - k * k); e.rz = 0.15 * (1 - k); }
  else if (t < T.push) { e.y = 2.8 - 0.12 * Math.sin((t - T.impact) * 9) * 0.5 - 0.25 * smooth(clamp((t - T.impact) / 0.3)) * (1 - smooth(clamp((t - T.impact - 0.8) / 0.6))) ; e.rz = 0.05 * Math.sin((t - T.impact) * 14); }
  else if (t < T.throw) { const k = smooth(clamp((t - T.push) / (T.throw - T.push))); e.y = 2.8 + 1.8 * k; e.rz = 0.5 * k; e.x = 0.6 * k; }
  else { const d = t - T.throw; const v = 19.5, g = 6; const tt = Math.min(d, 1.1); e.x = 0.6 + v * tt; e.z = TZ + 6.2 * tt; e.y = 4.6 + 2.2 * tt - g * tt * tt * 0.5; e.rz = 0.5 + 5.2 * tt; e.ry = 0.5 * tt; if (d >= 1.1) { const f = clamp((d - 1.1) / 0.9); e.x = 0.6 + v * 1.1 - 2.4 * f; e.z = TZ + 6.2 * 1.1; e.y = Math.max(0.0, 4.6 + 2.2 * 1.1 - g * 1.21 * 0.5 - 9 * f * f); e.rz = 5.2 * 1.1 + 0.5 + 0.6 * f; } }
  return e; };
function updateScene(t, tvid) {
  const ds = 0; const sky = WORLD.anim.skyS.material.uniforms; sky.t.value.set(0x02030c); sky.b.value.set(0x3a1f5a); scene.fog.color.set(0x1a1030); hemi.intensity = 0.95;
  WORLD.anim.blink.forEach(b => (b.m.visible = Math.sin(tvid * 3 + b.ph) > 0.2)); WORLD.anim.cut.forEach(c => { c.up.position.copy(c.base0); c.up.rotation.set(0, 0, 0); c.up.visible = true; c.edge.visible = false; });
  setPose(MG, evalActor(MK, t, 0)); const tp = evalActor(TK, t, 1.7); setPose(TJ, tp);
  // 満象
  const e = elPos(t); EL.visible = e.vis; EL.position.set(e.x, e.y, e.z); EL.rotation.set(e.rx, e.ry, e.rz); EL.userData.trunk.forEach((g, i) => { g.rotation.z = Math.sin(tvid * 3 + i * 0.7) * 0.18 - 0.1 * i * (t > T.impact ? 1 : 0.3); });
  shadowEl.visible = t >= T.shadow && t < T.throw + 0.3; if (shadowEl.visible) { const h = Math.max(0, elPos(Math.min(t, T.impact)).y); const k = clamp((t - T.shadow) / (T.impact - T.shadow)); shadowEl.position.set(0, 0.06, TZ); shadowEl.scale.set(0.3 + 3.0 * k, 0.3 + 3.0 * k, 1); shadowEl.material.opacity = 0.15 + 0.4 * k; if (t >= T.impact) { shadowEl.scale.set(3.4, 3.4, 1); shadowEl.material.opacity = 0.5; } }
  // 脱兎の群れ
  RB.forEach(r => { const g = r.g; const d = t - r.t0; if (d < 0 || t >= T.impact + 0.05) { g.visible = false; return; } g.visible = true; const dur = 1.5, k = clamp(d / dur);
    const sx = r.sx, sz = MZ - 0.9, tx = Math.cos(r.a) * r.r, tz = TZ + Math.sin(r.a) * r.r;
    if (k < 1) { const e2 = easeOut(k); g.position.set(sx + (tx - sx) * e2, Math.abs(Math.sin(d * 11 + r.i)) * 0.4 * (1 - e2 * 0.2), sz + (tz - sz) * e2); g.rotation.set(0, Math.atan2(tx - sx, tz - sz), 0); }
    else { const j = d - dur; const rise = clamp(j / 0.4); g.position.set(tx + Math.sin(tvid * 9 + r.i) * 0.05, r.y * smooth(rise) + Math.abs(Math.sin(tvid * 8 + r.i * 2)) * 0.12, tz); g.rotation.set(0.3 * Math.sin(tvid * 7 + r.i), Math.atan2(-tx, -(tz - TZ)) + r.i, 0); } });
  // 恵のウサギ印
  SIGN.visible = t >= T.sign + 0.05 && t < T.release + 0.15; if (SIGN.visible) { MG.root.updateMatrixWorld(true); const p = worldOf(MG.torso, [0, 0.7, 0.42]); SIGN.position.copy(p); SIGN.rotation.set(0, PI, 0); SIGN.scale.setScalar(1.2); }
  TJ.shadow.visible = tp.y > -0.3; MG.shadow.visible = true;
}

// ---------- エフェクト ----------
function updateFx(t, tvid, frame) {
  flashW = 0; invert = 0; shakeAmp = 0; caBoost = 0; fxLight.intensity = 0; gi = 0; si = 0; ri = 0;
  GLOWS.forEach(s => (s.visible = false)); SEGS.forEach(s => (s.visible = false)); RINGS.forEach(r => (r.visible = false)); crescent.visible = false;
  // 影から脱兎があふれる
  if (t >= T.release - 0.2 && t < T.swarm + 2.2) { const k = clamp((t - (T.release - 0.2)) / 0.6); ringFx(V3(0, 0.1, MZ - 0.6), 0.5 + 5 * k, 0x14101c, 0.8 * (1 - clamp((t - T.swarm - 1.2) / 1.0)), 'y'); ringFx(V3(0, 0.12, MZ - 0.6), 0.3 + 3 * k, 0x6a3aa0, 0.6 * (1 - clamp((t - T.swarm - 1.2) / 1.0)), 'y'); shakeAmp = Math.max(shakeAmp, 0.05); }
  if (t >= T.sign + 0.05 && t < T.release) { const p = SIGN.position; glow(p, 0.2 + 0.35 * ((t - T.sign) / 0.9), 0x7a4ad0, 0.45); for (let b = 0; b < 4; b++) bolt(p, p.clone().add(V3(rnd(frame + b) - .5, rnd(frame * 3 + b) - .5, rnd(frame * 5 + b) - .5).normalize().multiplyScalar(0.4)), { n: 3, jit: .1, w: 0.012, color: 0xa070ff, seed: frame * 3 + b }); }
  // 満象の接近: 風と影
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
}

// ---------- カメラ ----------
function shot(t, tvid) {
  bd = null; if (q.has('cam')) { const c = q.get('cam').split(',').map(Number); camera.position.set(c[0], c[1], c[2]); camera.up.set(0, 1, 0); camera.lookAt(c[3], c[4], c[5]); camera.fov = c[6] || 50; camera.updateProjectionMatrix(); return; }
  let p, l, fov = 40, roll = 0, sh = 0; const tz = TJ.root.position.z, mgp = MG.root.position; const e = elPos(t); const th = headOf(TJ), mh = headOf(MG);
  if (t < T.cuM) { p = V(kf(t, [[0, [-17, 15, 24]], [T.cuM, [-9.5, 3.0, 8.0]]], easeOut)); l = V(kf(t, [[0, [0, 1.5, 0]], [T.cuM, [0, 1.6, 2.2]]], easeOut)); fov = kf(t, [[0, 42], [T.cuM, 38]], easeOut); sh = 0.01; roll = kf(t, [[0, 0.08], [T.cuM, 0]], easeOut); }
  else if (t < T.cuT) { p = V3(0.55, mh.y + 0.0, mgp.z - 1.5); l = mh.clone().add(V3(0, -0.02, 0)); fov = 22; sh = 0.004; }
  else if (t < T.sign) { p = V3(-0.5, th.y - 0.05, tz + 1.9); l = th.clone(); fov = 22; sh = 0.004; roll = 0.03; }
  else if (t < T.release) { const k = (t - T.sign) / 0.9; p = V3(0.9 - 0.2 * k, mh.y - 0.45, mgp.z - 1.4 + 0.2 * k); l = V3(0, mh.y - 0.4, mgp.z - 0.3); fov = 26; sh = 0.006; }
  else if (t < 5.8) { p = V3(0.5, 0.55, mgp.z + 3.4); l = V3(0, 0.7, tz); fov = 50; sh = 0.03; roll = 0.04; }
  else if (t < T.hidden) { p = V3(-9.5, 1.6, 2.0); l = V3(0, 1.0, -1.0); fov = 44; sh = 0.03; }
  else if (t < T.look) { p = V3(2.6, 1.5, tz + 3.3); l = V3(0, 1.3, tz); fov = 40; sh = 0.03; roll = -0.04; }
  else if (t < T.shadow + 0.5) { p = V3(-0.5, mh.y, mgp.z - 1.3); l = mh.clone().add(V3(0, 0.0, 0.1)); fov = 20; sh = 0.004; }
  else if (t < T.impact - 0.15) { p = V3(3.6, 0.5, tz + 1.6); l = V3(0, Math.max(3.5, e.y), tz); fov = 62; sh = 0.03; roll = kf(t, [[T.shadow + 0.5, 0.1], [T.impact, -0.05]], smooth); }
  else if (t < 10.3) { p = V3(-10.5, 2.6, tz + 0.4); l = V3(0, 2.4, tz); fov = 38; sh = 0.03; roll = 0.03; }
  else if (t < 10.95) { p = V3(0.3, th.y + 0.15, tz + 1.9); l = th.clone(); fov = 22; sh = 0.012; }
  else if (t < T.push + 0.2) { p = V3(1.7, 2.7, tz + 1.9); l = V3(0, 2.7, tz); fov = 30; sh = 0.04; roll = 0.06; }
  else if (t < T.throw + 0.2) { p = V3(-9.5, 2.8, tz + 0.3); l = V3(0, 3.0, tz); fov = 44; sh = 0.03; roll = -0.04; }
  else if (t < T.crash - 0.2) { p = V3(e.x - 10, Math.max(2.2, e.y + 0.4), e.z - 6.5); l = V3(e.x + 1.5, e.y, e.z); fov = 50; sh = 0.05; roll = 0.06; }
  else if (t < T.dust) { p = V3(7, 3.0, -3.0); l = V3(19, 3, 1.5); fov = 46; sh = 0.04; roll = -0.05; }
  else if (t < T.wide) { p = V3(1.7, th.y - 0.2, tz + 2.4); l = V3(0, th.y - 0.35, tz); fov = 32; sh = 0.008; }
  else { p = V3(-0.5, mh.y, mgp.z - 1.3); l = mh.clone(); fov = 20; sh = 0.004; }
  const total = Math.max(sh, shakeAmp); camera.up.set(0, 1, 0); camera.position.copy(p).add(shake(tvid, total)); camera.lookAt(l);
  if (roll) { const fwd = l.clone().sub(p).normalize(); camera.up.applyAxisAngle(fwd, roll); camera.lookAt(l); } camera.fov = fov; camera.updateProjectionMatrix();
}

