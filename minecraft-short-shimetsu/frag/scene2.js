// ---------- 場面の状態 ----------
let flashW = 0, invert = 0, shakeAmp = 0, caBoost = 0, bd = null; const SPEED = [];
const NL = LS.length; const DUR = i => (i + 1 < NL ? LS[i + 1] : END) - LS[i]; const UU = (i, t) => clamp((t - LS[i]) / DUR(i));
const sceneAt = t => { let k = -1; for (let i = 0; i < NL; i++) if (t >= LS[i] - 0.05) k = i; return k; };
const CITY_SC = new Set([-1, 0, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13]);
const CIRC = (n, i, r, ph = 0) => { const a = (i / n) * PI * 2 + ph; return [Math.cos(a) * r, Math.sin(a) * r]; };
const POWER = 0x5a50ff;
// 静的な粒子(場面ごとの見せ場)
const fallT3 = LS[3] + 0.72 * DUR(3), fallT5 = LS[5] + 0.86 * DUR(5), hitT7a = LS[7] + 0.22 * DUR(7), hitT7b = LS[7] + 0.62 * DUR(7), hitT11 = LS[11] + 0.38 * DUR(11), vanT12 = LS[12] + 0.34 * DUR(12), finT = LS[14] + 0.8 * DUR(14);
const PUF = [0x8a8678, 0x6a665a, 0xc8c4b8], VIO = [0x8a4aff, 0xb080ff, 0xffffff, 0x2a1a5a], GLD = [0xffd040, 0xfff0a0, 0xffa010];
burst(LS[0] + 1.8, [0, 0.4, 0], 260, { speed: 10, up: 4, life: 1.6, size: 0.3, g: 6, cols: [0x5a50ff, 0xffffff, 0x2a2080], seed: 1, spread: 8, glowing: true });
burst(fallT3, [1.4, 0.3, 3], 120, { speed: 5, up: 4, life: 1.6, size: 0.2, g: 6, cols: VIO, seed: 2, spread: 2, glowing: true });
burst(fallT5, [0, 0.3, 0.2], 120, { speed: 5, up: 4, life: 1.6, size: 0.2, g: 6, cols: VIO, seed: 3, spread: 2, glowing: true });
burst(hitT7a, [0.3, 1.3, 0.4], 90, { speed: 8, up: 3, life: 1.2, size: 0.22, g: 7, cols: [0xffffff, 0xffd040, 0xff6050], seed: 4, spread: 2 });
burst(hitT7b, [0.3, 1.3, 0.4], 70, { speed: 7, up: 3, life: 1.2, size: 0.2, g: 7, cols: [0xffffff, 0xffd040, 0xff6050], seed: 5, spread: 2 });
burst(hitT11, [0, 1.3, 0], 220, { speed: 12, up: 4, life: 1.8, size: 0.3, g: 8, cols: [0xffffff, 0xffd040, 0x9ad0ff], seed: 6, spread: 2.4, glowing: true });
burst(vanT12, [0.9, 1.4, -1.5], 260, { speed: 6, up: 5, life: 2.0, size: 0.18, g: -0.6, cols: [0x40ffb0, 0x40d0ff, 0xffffff], seed: 7, spread: 4, glowing: true });
burst(finT, [0, 3, 0], 500, { speed: 16, up: 8, life: 2.8, size: 0.3, g: 3, cols: [0x5a50ff, 0xffd040, 0xffffff, 0xff7ab0], seed: 8, spread: 6, glowing: true });
burst(LS[10] + 0.3, [0, 9, 0], 120, { speed: 4, up: 0, life: 3.0, size: 0.18, g: 2, cols: GLD, seed: 9, spread: 14, glowing: true });
function envShow(city, map, vd) { ENV.S.g.visible = city; MAP.visible = map; VOID.visible = vd; }
function updateScene(t, tvid) {
  tvidNow = tvid; const sc = sceneAt(t); const u = sc >= 0 ? UU(sc, t) : 0; const lt = sc >= 0 ? t - LS[sc] : t; const night = !(sc === 1 || sc === 14 || sc === 10);
  envShow(CITY_SC.has(sc), sc === 1 || sc === 14, sc === 10);
  const sky = WORLD.anim.skyS.material.uniforms; sky.t.value.set(0x03061e); sky.b.value.set(0x2a2078); scene.fog.color.set(0x14123c); hemi.intensity = 1.0;
  if (!CITY_SC.has(sc)) { scene.background.set(0x040618); scene.fog.color.set(0x040618); scene.fog.near = 60; scene.fog.far = 200; hemi.intensity = 1.25; } else { scene.fog.near = 60; scene.fog.far = 330; }
  WORLD.anim.blink.forEach(b => (b.m.visible = Math.sin(tvid * 3 + b.ph) > 0.2)); WORLD.anim.cut.forEach(c => { c.up.position.copy(c.base0); c.up.rotation.set(0, 0, 0); c.up.visible = true; c.edge.visible = false; });
  ALLP.forEach(P => setP(P, { vis: false })); DOMES.forEach(d => (d.visible = false)); HOUSE.visible = KOG.visible = DESK.visible = CORE.visible = CRATE.visible = PILLAR.visible = false; COINS.forEach(c => (c.visible = false)); EXC.forEach(e => (e.visible = false)); domeRing.visible = false;
  const dm = DOMES;
  if (sc <= 0) { // 結界が降りる渋谷
    const grow = clamp((t - (LS[0] + 1.6)) / 1.2); const r = 19 * easeOut(grow);
    for (let i = 0; i < 8; i++) { const [cx, cz] = CIRC(8, i, 5 + (i % 3) * 3.2, tvid * 0.1 * (i % 2 ? 1 : -1)); const wk = walkS(tvid + i, 7); const scared = clamp((t - (LS[0] + 2.8)) / 0.4); const run = t > LS[0] + 3.0; const pp = { x: cx, z: cz, yaw: Math.atan2(-cx, -cz) + (i % 2 ? 0.8 : -0.8), ...(scared < 0.5 ? wk : { Rf: 2.8 * scared, Lf: 2.8 * scared, lr: 0, ll: 0 }) }; if (run) { pp.x = cx + Math.sin(tvid * 3 + i) * 0.5; pp.z = cz + Math.cos(tvid * 3 + i) * 0.5; pp.lr = 0.7 * Math.sin(tvid * 12 + i); pp.ll = -pp.lr; pp.Rf = 2.6; pp.Lf = 2.6; pp.lean = -0.2; } setP(PCIV[i], pp); }
    setDome(dm[0], 0, 0, r, 0.9, POWER, tvid); if (grow > 0 && grow < 1) { domeRing.visible = true; domeRing.position.set(0, 0.1, 0); domeRing.scale.setScalar(r + 0.01); }
  } else if (sc === 1) {
    const lt1 = t - LS[1]; PILP.forEach((p, i) => { const k = clamp((lt1 - 0.2 - p.t0) / 0.5); const hh = p.h * easeOut(k) * (k > 0 ? 1 : 0); m4p.compose(V3(p.p.x, hh / 2 + 0.05, p.p.z), qI, V3(0.05, Math.max(0.0001, hh), 0.05)); pil.setMatrixAt(i, m4p); pil.setColorAt(i, p.col); }); pil.instanceMatrix.needsUpdate = true; if (pil.instanceColor) pil.instanceColor.needsUpdate = true; pil.visible = true;
    COL.forEach((p, i) => { const k = clamp((lt1 - (3.2 + i * 0.17)) / 0.4); setDome(dm[i], p.x, p.z, 0.95 * easeOut(k), 0.85, [0x5a50ff, 0xff4a8a, 0x40d0ff, 0xffd040][i % 4], tvid); if (k > 0 && k < 1) { domeRing.visible = true; domeRing.position.set(p.x, 0.15, p.z); domeRing.scale.setScalar(1.8 * k + 0.2); } });
  } else if (sc === 2) {
    HOUSE.visible = true; HOUSE.position.set(0, 0, 2); setDome(dm[0], 0, -30, 18, 0.9, POWER, tvid);
    const sh = 0.03 * Math.sin(tvid * 38); setP(PCIV[0], { x: -1.2, z: 3.6, yaw: 0.0, roll: sh, lean: -0.1 + 0.02 * Math.sin(tvid * 40), headP: -0.3 * Math.sin(u * 4) * 0.3, Rf: 1.3, Lf: 1.3, Rab: -0.4, Lab: -0.4, headY: u < 0.5 ? 0.5 : 0 }); setP(PCIV[3], { x: 3.4, z: 1.6 + 0.0, yaw: -0.4, Rf: 0.4 + 2 * clamp(u * 3), Lf: 0.4 + 2 * clamp(u * 3), lean: -0.1, headY: -0.6, roll: 0.02 * Math.sin(tvid * 35) });
  } else if (sc === 3) {
    setDome(dm[0], 0, -9, 10, 0.9, POWER, tvid); const touch = smooth(clamp((u - 0.22) / 0.14)); const walkA = smooth(clamp((u - 0.1) / 0.14));
    setP(PCIV[1], { x: -1.5, z: 3.4 - 2.7 * walkA, yaw: 0, ...(walkA > 0 && walkA < 1 ? walkS(tvid, 6) : {}), Rf: touch ? 1.55 : 0.05, Rab: 0, lean: 0.05 * touch, badge: u > 0.36 ? 0x40ff90 : 0 });
    const fall = clamp((u - 0.72) / 0.08); const trem = u < 0.72 ? 0.035 * Math.sin(tvid * 42) * (0.4 + u) : 0; setP(PCIV[2], { x: 1.5, z: 3.4, yaw: 0, roll: trem, lean: -0.1 + 0.15 * Math.sin(tvid * 6) * 0.1, Rf: 0.9, Lf: 0.9, Rab: -0.3, Lab: -0.3, fall, headP: -0.2 });
  } else if (sc === 4) {
    CRATE.visible = true; CRATE.position.set(-0.5, 0.7, 0.0); PILLAR.visible = true; PILLAR.position.set(-3.2, 2.5, -2.4); setDome(dm[0], 0, -26, 18, 0.9, POWER, tvid); const pk = smooth(clamp(u * 2.0)); const peek = 0.5 + 0.5 * Math.sin(u * 9);
    setP(PCIV[4], { x: -1.55, z: -1.2, y: 0, yaw: 0, lean: 0.3, lr: 0.9, ll: 0.9, Rf: 0.8, Lf: 0.8, headP: -0.2 + 0.2 * peek, badge: 0x40ff90 });
  } else if (sc === 5) {
    CRATE.visible = true; CRATE.position.set(-0.5, 0.7, 0.0); PILLAR.visible = true; PILLAR.position.set(-3.2, 2.5, -2.4); setDome(dm[0], 0, -26, 18, 0.9, POWER, tvid); const fall = clamp((u - 0.86) / 0.09);
    setP(PCIV[4], { x: -1.55, z: -1.2, yaw: 0, lean: 0.3, lr: 0.9, ll: 0.9, Rf: 0.8, Lf: 0.8, headP: -0.1, badge: u < 0.86 ? 0x40ff90 : 0, fall: fall > 0 ? fall : 0, roll: 0.02 * Math.sin(tvid * 30) });
  } else if (sc === 6) {
    setDome(dm[0], 0, -26, 18, 0.9, POWER, tvid); const cutv = Math.floor(u * 3);
    setP(PCIV[5], { x: -1.1, z: 0, yaw: 1.2 + 0.0, Rf: 0.05, Lf: 2.6 * (Math.sin(tvid * 3) > 0 ? 1 : 0.6), lean: 0.05, headY: 0.3 * Math.sin(tvid * 1.3), badge: 0x40ff90 }); setP(PCIV[6], { x: 1.1, z: 0, yaw: -1.2, Rf: 0.05, Lf: 0.05, lean: -0.03, headY: -0.5, badge: 0x40ff90 });
  } else if (sc === 7) {
    setDome(dm[0], 0, -26, 18, 0.9, POWER, tvid); const a1 = smooth(clamp((u - 0.1) / 0.12)), a2 = smooth(clamp((u - 0.5) / 0.12));
    const fall1 = clamp((u - 0.25) / 0.1), fall2 = clamp((u - 0.66) / 0.1);
    setP(PSOR[0], { x: -0.4 + (u < 0.45 ? 0.8 * a1 : 0), z: 0, yaw: 1.4, Rf: u < 0.45 ? 1.5 * a1 + 0.05 : 0.05, lean: 0.4 * a1 * (u < 0.45 ? 1 : 0), lr: u < 0.45 ? 0.7 * a1 : 0, ll: u < 0.45 ? -0.5 * a1 : 0, badge: 0xffd040 });
    setP(PSOR[1], { x: 1.7, z: 0, yaw: -1.4, fall: fall1, Rf: 0.8, Lf: 0.8 });
    if (u >= 0.45) { setP(PSOR[0], { x: -1.4 + 0.8 * a2, z: 0, yaw: 1.4, Rf: 1.5 * a2 + 0.05, lean: 0.4 * a2, lr: 0.7 * a2, ll: -0.5 * a2, badge: 0xffd040 }); setP(PCIV[7], { x: 1.1, z: 0, yaw: -1.4, fall: fall2, Rf: 0.8, Lf: 0.8, roll: 0.02 * Math.sin(tvid * 20) }); setP(PSOR[1], { vis: false }); }
  } else if (sc === 8) {
    setDome(dm[0], 0, -4, 9, 0.9, POWER, tvid); const run = u * 1.0; const z = 14 - 17 * smooth(clamp(u / 0.8)); const inside = z < 5; const wk = walkS(tvid, 10);
    setP(RESC, { x: -1.0 + 0.6 * Math.sin(u * 3), z, yaw: PI, lr: 1.0 * Math.sin(tvid * 11), ll: -1.0 * Math.sin(tvid * 11), Rf: -0.8 * Math.sin(tvid * 11), Lf: 0.8 * Math.sin(tvid * 11), lean: 0.25, badge: inside ? 0x40ff90 : 0 });
    for (let i = 0; i < 3; i++) { const [cx, cz] = CIRC(3, i, 2.6, 0.5); setP(PCIV[i], { x: cx, z: cz - 5, yaw: PI * 0.0 + Math.atan2(-cx, -(cz - 5) + 8), Rf: 1.6, Rab: -0.2, lean: 0.1 }); setP(PCIV[i], { x: cx * 0.6, z: cz - 5, yaw: PI * 0.8, Rf: 2.6, Lf: 0.4 }); }
  } else if (sc === 9) {
    setDome(dm[0], 0, -26, 18, 0.9, POWER, tvid); for (let i = 0; i < 5; i++) { const [cx, cz] = CIRC(5, i, 2.0, 0.3); const b = Math.sin(tvid * 9 + i); setP(PCIV[i], { x: cx, z: cz, yaw: Math.atan2(-cx, -cz), Rf: 2.6 + 0.3 * b, Lf: 2.6 - 0.3 * b, lean: -0.1, headP: -0.2, roll: 0.03 * b }); const e = EXC[i]; e.visible = u > 0.1 + i * 0.05; const hp = V3(cx, 2.5 + 0.12 * Math.abs(b), cz); e.position.copy(hp); e.rotation.y = 0; e.scale.setScalar(1.6 * (0.8 + 0.2 * Math.abs(b))); }
  } else if (sc === 10) {
    const lt10 = t - LS[10]; COINS.forEach((c, i) => { const t0 = 0.3 + (i / COINS.length) * 1.8; const d = lt10 - t0; c.visible = d > 0 && d < 3.2; if (!c.visible) return; const ang = rnd(i * 5.1) * PI * 2, rad = 0.6 + rnd(i * 2.3) * 2.4; c.position.set(Math.cos(ang) * rad, 9 - 7.2 * d * d * 0.4 * 2.5, Math.sin(ang) * rad - 1); c.position.y = Math.max(0.1, 9 - 6.0 * d - 2.0 * d * d); c.rotation.set(PI / 2 + d * 6, d * 5, 0); });
  } else if (sc === 11) {
    setDome(dm[0], 0, -14, 9 + 0.0, 0.9 * (u < 0.45 ? 1 : (Math.sin(tvid * 40) > 0 ? 0.9 : 0.2) * (1 - clamp((u - 0.45) / 0.5) * 0.7)), POWER, tvid); const a1 = smooth(clamp((u - 0.15) / 0.12)); const kf1 = clamp((u - 0.4) / 0.1);
    setP(KEN, { x: 0.9, z: 0, yaw: -1.4, fall: kf1, Rf: 0.3, Lf: 0.3, headP: 0.0, roll: 0.0 }); setP(PSOR[0], { x: -1.6 + 1.1 * a1 * (u < 0.45 ? 1 : 0.9), z: 0, yaw: 1.4, Rf: 1.5 * a1 + 0.05, lean: 0.4 * a1, lr: 0.7 * a1, ll: -0.5 * a1 });
  } else if (sc === 12) {
    DESK.visible = true; DESK.position.set(0, 0, -1.2); KOG.visible = true; KOG.position.set(0.7, 1.05, -1.5); KOG.scale.setScalar(1.9); KOG.rotation.y = 0.0; KOG.rotation.z = 0.08 * Math.sin(tvid * 5); const kv = clamp(u / 0.34); setP(KEN, { x: -1.7, z: 0.6, yaw: 0.6, Rf: 0.2, Lf: 0.2, vis: u < 0.34 }); if (u < 0.34 && u > 0.2) { KEN.g.scale.setScalar(PX_ * (1 - 0.0)); }
    CORE.visible = u > 0.3; if (CORE.visible) { const k = easeOut(clamp((u - 0.3) / 0.2)); CORE.position.set(-1.7, 2.1 + 0.12 * Math.sin(tvid * 2), -1.2); CORE.scale.setScalar(k * 0.6 + 0.01); CORE.children.forEach(ch => { if (ch.userData.k !== undefined && ch.geometry.type === 'TorusGeometry') ch.rotation.set(ch.userData.k * 1.0 + tvid * (1 + ch.userData.k * 0.4), ch.userData.k * 0.6 + tvid * 0.7, 0); else if (ch.userData.k !== undefined) { const a = tvid * 1.8 + ch.userData.k * 0.785; ch.position.set(Math.cos(a) * 1.4, Math.sin(a * 1.3) * 0.5, Math.sin(a) * 1.4); } }); }
  } else if (sc === 13) {
    DESK.visible = true; DESK.position.set(0, 0, -1.2); KOG.visible = true; KOG.position.set(0.7, 1.05, -1.5); KOG.scale.setScalar(1.9); KOG.rotation.z = 0.1 * Math.sin(tvid * 6); CORE.visible = true; CORE.position.set(-1.7, 2.1 + 0.12 * Math.sin(tvid * 2), -1.2); CORE.scale.setScalar(0.6); CORE.children.forEach(ch => { if (ch.userData.k !== undefined && ch.geometry.type === 'TorusGeometry') ch.rotation.set(ch.userData.k * 1.0 + tvid * (1 + ch.userData.k * 0.4), ch.userData.k * 0.6 + tvid * 0.7, 0); else if (ch.userData.k !== undefined) { const a = tvid * 1.8 + ch.userData.k * 0.785; ch.position.set(Math.cos(a) * 1.4, Math.sin(a * 1.3) * 0.5, Math.sin(a) * 1.4); } });
    setP(KEN, { x: -1.6, z: 3.4, yaw: 2.4, fall: smooth(clamp(u * 3)) > 0 ? 1 : 0 }); setDome(dm[0], 0, -14, 9, 0.9 * (0.8 + 0.2 * Math.sin(tvid * 6)), POWER, tvid);
  } else if (sc === 14) {
    const lt14 = t - LS[14]; COL.forEach((p, i) => { const pulse = 1 + 0.06 * Math.sin(tvid * 6 + i); setDome(dm[i], p.x, p.z, 0.95 * pulse * (1 + 0.5 * clamp((u - 0.8) / 0.2)), 0.85, [0x5a50ff, 0xff4a8a, 0x40d0ff, 0xffd040][i % 4], tvid); }); pil.visible = false;
  }
  if (sc !== 1) pil.visible = false;
}
