// ---------- 領域(赤黒のドームと床) ----------
const DOMEI = new THREE.Mesh(new THREE.SphereGeometry(1, 40, 28), new THREE.ShaderMaterial({ side: THREE.BackSide, depthWrite: false, uniforms: { a: { value: 1 }, time: { value: 0 } },
  vertexShader: 'varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}',
  fragmentShader: 'uniform float a,time; varying vec3 vP; void main(){ float y=vP.y; vec3 c=mix(vec3(0.02,0.0,0.03),vec3(0.5,0.02,0.04),smoothstep(-0.2,0.9,y)); float w=0.5+0.5*sin(atan(vP.x,vP.z)*14.0+time*2.0)*sin(y*20.0-time*3.0); c+=vec3(0.5,0.05,0.05)*w*0.15; gl_FragColor=vec4(c,a);}' })); DOMEI.visible = false; scene.add(DOMEI);
const DFLOOR = new THREE.Mesh(new THREE.CircleGeometry(1, 64), new THREE.MeshBasicMaterial({ color: 0x120004 })); DFLOOR.rotation.x = -PI / 2; DFLOOR.position.y = 0.08; DFLOOR.visible = false; scene.add(DFLOOR);
const DRING = [0, 1, 2].map(i => { const m = new THREE.Mesh(new THREE.RingGeometry(0.96 - i * 0.28, 1 - i * 0.28, 64), new THREE.MeshBasicMaterial({ color: 0xff2a30, side: THREE.DoubleSide, toneMapped: false })); m.rotation.x = -PI / 2; m.position.y = 0.1; m.visible = false; scene.add(m); return m; });
// ---------- 場面 ----------
const SKIN_SLASH = 0xff3040;
const sparks = (c, i, lf, cols) => { for (let b = 0; b < 8; b++) { const dir = V3(rnd(b * 1.7 + i) - .5, rnd(b * 2.9 + i) - .3, rnd(b * 4.1 + i) - .5).normalize(); bolt(c, c.clone().addScaledVector(dir, 0.6 + rnd(b * 5) * 1.5), { n: 3, jit: .15, w: 0.05 * lf + 0.01, color: cols[b % cols.length], seed: b + i * 9 }); } };
const barrage = () => { const kT = [], kS = []; HITS.forEach((t, i) => { const A = i % 2 === 0; kT.push([t - 0.07, A ? 'slashR' : 'slashL', { z: 2.0 + 0.02 * i, x: A ? 0.1 : -0.1 }], [t, A ? 'slashL' : 'slashR', { z: 2.5 + 0.02 * i }]); kS.push([t - 0.06, 'guard', { z: 4.6 + 0.03 * i }], [t + 0.01, i % 3 === 2 ? 'swipe' : 'guard', { z: 4.5 + 0.03 * i, x: i % 2 ? 0.08 : -0.08 }]); }); return [kT, kS]; };
const [bT, bS] = barrage();
Object.assign(PRE, { run1: { Rf: -0.9, Lf: 1.5, Lab: 0.2, lean: 0.4, lr: 1.0, ll: -1.0, headP: -0.15 }, run2: { Rf: 1.5, Rab: 0.2, Lf: -0.9, lean: 0.4, lr: -1.0, ll: 1.0, headP: -0.15 }, guard: { Rf: 1.3, Rab: -0.3, Lf: 1.3, Lab: -0.3, lean: 0.25, lr: 0.4, ll: -0.3 }, walkB: { Rf: 0.5, Lf: -0.5, lr: -0.6, ll: 0.6, Rab: 0.1, Lab: 0.1, lean: 0.08 }, cross: { Rf: 1.15, Rab: -0.6, Lf: 1.15, Lab: -0.6, lean: -0.04, headP: 0.08 }, swipe: { Rf: 1.5, Rab: 0, Lf: 0.3, Lab: 0.3, twist: -1.0, lean: 0.3, lr: 0.7, ll: -0.6 }, raiseS: { Rf: 2.7, Rab: 0.2, Lf: 0.3, Lab: 0.3, lean: -0.2, headP: -0.1 }, roarS: { Rf: 0.8, Rab: 1.0, Lf: 0.8, Lab: 1.0, lean: -0.3, headP: -0.5, lr: 0.3, ll: -0.3 }, sealS: { Rf: 1.6, Rab: -0.3, Lf: 1.6, Lab: -0.3, lean: 0.12, headP: 0.2 } });
const TK = compile([
  [0, 'slashR', { x: 0, y: 0, z: -1.0, yaw: 0 }], [0.9, 'slashR'], [0.95, 'walkA', { z: -16, e: 'snap' }], [1.6, 'walkB', { z: -12.5 }], [2.2, 'walkA', { z: -9.5 }], [2.8, 'walkB', { z: -7.6 }], [3.1, 'idle', { z: -7 }],
  [3.45, 'crouch', { z: -7 }], [3.62, 'jumpT', { x: -1.3, y: 1.4, z: -6.4 }], [3.95, 'jumpT', { x: 1.2, y: 1.6, z: -5.8 }], [4.3, 'landing', { x: 0.4, y: 0, z: -4.6 }], [4.55, 'run1', { x: 0, z: -1.0 }], [4.75, 'slashR', { x: 0, z: 1.8 }],
  ...bT, [7.0, 'hurt', { z: 2.6 }], [7.25, 'tumble', { y: 1.6, z: -3 }], [7.65, 'tumble', { y: 1.2, z: -9.5 }], [8.05, 'landing', { y: 0, z: -13.5 }], [8.7, 'stern', { z: -13 }], [10.2, 'stern'],
  [10.55, 'crouch', { x: 0, z: -12 }], [10.9, 'run1', { x: -2, z: -10.5 }], [11.3, 'run2', { x: 2, z: -9.8 }], [11.7, 'jumpT', { x: -1.5, y: 1.1, z: -9.3 }], [12.1, 'run1', { x: 2, y: 0, z: -8.8 }], [12.6, 'stagger', { x: 0.4, z: -8.6 }], [13.0, 'crouch', { x: 0, z: -9 }], [13.6, 'spearUp', { x: 0, z: -9.2 }], [15.0, 'spearUp'], [15.2, 'spearCut', { z: -9 }], [15.7, 'idle', { z: -9 }],
  [16.3, 'run1', { z: -9 }], [16.6, 'run2', { z: -6.4 }], [16.95, 'run1', { z: -4.0 }], [17.3, 'run2', { z: -2.2 }], [17.65, 'slashR', { z: -1.0 }], [17.9, 'slashR', { z: -1.0 }], [30, 'slashR'],
]);
const SKK = compile([
  [0, 'swipe', { x: 0, y: 0, z: 1.0, yaw: PI }], [0.9, 'swipe'], [0.95, 'cross', { z: 5, e: 'snap' }], [3.0, 'cross'], [3.2, 'raiseS', { z: 5 }], [3.5, 'swipe'], [3.55, 'swipe'], [3.85, 'swipe', { x: 0.2 }], [4.15, 'swipe', { x: -0.2 }], [4.4, 'guard', { z: 4.8 }], [4.75, 'guard', { x: 0 }],
  ...bS, [6.95, 'kick', { z: 4.9 }], [7.3, 'idle', { z: 4.6 }], [8.5, 'idle'], [8.7, 'sealS', { z: 4.6 }], [9.4, 'sealS'], [9.7, 'roarS'], [10.5, 'roarS'], [10.7, 'swipe'], [11.0, 'raiseS'], [11.5, 'swipe'], [12.0, 'raiseS'], [12.5, 'swipe'], [13.0, 'raiseS'], [13.5, 'swipe'], [14.2, 'roarS'], [15.0, 'roarS'], [15.5, 'stagger', { z: 5.2 }], [16.0, 'guard', { z: 4.8 }], [17.0, 'guard', { z: 4.2 }], [17.35, 'guard', { z: 2.6 }], [17.65, 'swipe', { z: 1.0 }], [17.9, 'swipe', { z: 1.0 }], [30, 'swipe'],
]);
// ---------- 状態 ----------
let flashW = 0, invert = 0, shakeAmp = 0, caBoost = 0, bd = null; const SPEED = [[T.melee, 0.3], [T.kick, 0.3], [T.dash, 0.4], [T.clash, 0.2]];
const inDomain = t => t >= T.domain && t < T.shatter;
function updateScene(t, tvid) {
  const dm = inDomain(t) ? clamp((t - T.domain) / 0.7) : 0; ENV.S.g.visible = !inDomain(t) || dm < 0.4;
  const sky = WORLD.anim.skyS.material.uniforms; sky.t.value.set(0x03061e).lerp(new THREE.Color(0x200006), dm); sky.b.value.set(0x2a2078).lerp(new THREE.Color(0x6a0610), dm); scene.fog.color.set(0x14123c).lerp(new THREE.Color(0x2a0008), dm); hemi.intensity = 1.0 - 0.3 * dm; hemi.color.set(0x8090e0).lerp(new THREE.Color(0xff7060), dm * 0.7); sunL.color.set(0x9ab0ff).lerp(new THREE.Color(0xff5040), dm);
  WORLD.anim.blink.forEach(b => (b.m.visible = Math.sin(tvid * 3 + b.ph) > 0.2));
  WORLD.anim.cut.forEach(c => { const tt = t - T.bldCut; const sx = c.sx; if (tt < 0) { c.up.position.copy(c.base0); c.up.rotation.set(0, 0, 0); c.up.visible = true; c.edge.visible = false; return; } const e = easeOut(clamp(tt / 0.7)), fall = Math.max(0, tt - 0.7); c.up.position.set(c.base0.x - sx * (7 * e + 9 * fall * fall), c.base0.y + 0.5 * e - 16 * fall * fall, c.base0.z); c.up.rotation.set(0, 0, sx * (0.16 * e + 0.55 * fall)); c.up.visible = c.up.position.y > -70; c.edge.visible = tt < 0.7; });
  setPose(TJ, evalActor(TK, t, 0)); setPose(SK, evalActor(SKK, t, 1.7));
  TJ.shadow.visible = TJ.root.position.y < 0.5; SK.shadow.visible = SK.root.position.y < 0.5;
  KAT.visible = true; SPEAR.visible = t >= T.spearUp && t < T.shatter + 0.2; if (SPEAR.visible) KAT.visible = false;
  DOMEI.visible = dm > 0; if (dm > 0) { DOMEI.position.set(0, -1, 0); DOMEI.scale.setScalar(70 * easeOut(dm)); DOMEI.material.uniforms.time.value = tvid; }
  DFLOOR.visible = dm > 0.2; DFLOOR.scale.set(40 * easeOut(dm), 40 * easeOut(dm), 1); DRING.forEach((r, i) => { r.visible = dm > 0.2; r.scale.set(40 * easeOut(dm), 40 * easeOut(dm), 1); r.material.color.set(i === 1 ? 0xffd0c0 : 0xff2a30); });
}
// ---------- エフェクト ----------
const SLASHZ = T.slashes;
const burstAt = (t0, p, n, o) => burst(t0, p, n, o);
burst(0.0, [0, 1.4, 0], 90, { speed: 9, up: 3, life: 1.0, size: 0.14, g: 6, cols: [0xffffff, 0xff3040, 0x9ad0ff, 0xffd060], seed: 1, spread: 1.5, glowing: true });
burst(T.bldCut, [27, 36, 4], 160, { speed: 6, up: 3, life: 2.4, size: 0.9, g: 9, cols: [0x16243e, 0x9ad0ff, 0x3a3e4c], seed: 2, spread: 5 });
burst(T.kick, [0, 1.2, 3.5], 120, { speed: 10, up: 3, life: 1.4, size: 0.3, g: 8, cols: [0xffffff, 0xffd060, 0xff4040], seed: 3, spread: 2 });
burst(T.shatter, [0, 5, 0], 520, { speed: 24, up: 8, life: 2.6, size: 0.7, g: 6, cols: [0x120004, 0xff2a30, 0xffffff, 0x9a0a14], seed: 4, spread: 12, glowing: true });
burst(T.clash, [0, 1.4, 0], 320, { speed: 16, up: 3, life: 1.6, size: 0.3, g: 6, cols: [0xffffff, 0xffd060, 0xff3040, 0x9ad0ff], seed: 5, spread: 1.6, glowing: true });
function holdFx(t, tvid, frame) { // 冒頭とラストで同じ: 刀と宿儺の斬撃が真ん中でぶつかり続ける(ループ用)
  const c = V3(0, 1.4, 0); crescent.visible = true; crescent.position.set(0, 1.4, 0); crescent.rotation.set(0, PI / 2, 0.3); crescent.scale.set(2.8, 1, 2.8); crescent.material.uniforms.rev.value = 1; crescent.material.uniforms.fade.value = 0.8 + 0.2 * Math.sin(tvid * 40); crescent.material.uniforms.tint.value.set(1.0, 0.25, 0.3);
  for (let b = 0; b < 10; b++) { const dir = V3(rnd(b * 1.7 + frame) - .5, rnd(b * 2.9 + frame) - .3, rnd(b * 4.1 + frame) - .5).normalize(); bolt(c, c.clone().addScaledVector(dir, 1.8), { n: 4, jit: .3, w: 0.06, color: b % 2 ? 0xffffff : 0xffd060, seed: frame * 3 + b }); }
  ringFx(c, 1 + 3 * Math.sin(tvid * 18), 0xffffff, 0.5, 'x'); flashW = Math.max(flashW, 0.12 + 0.1 * Math.sin(tvid * 40)); shakeAmp = Math.max(shakeAmp, 0.5); glow(c, 3.2, 0xffe0b0, 0.5); if (t < 0.04) invert = 1; }
function updateFx(t, tvid, frame) {
  flashW = 0; invert = 0; shakeAmp = 0; caBoost = 0; fxLight.intensity = 0; gi = 0; si = 0; ri = 0;
  GLOWS.forEach(s => (s.visible = false)); SEGS.forEach(s => (s.visible = false)); RINGS.forEach(r => (r.visible = false)); crescent.visible = false;
  TJ.root.updateMatrixWorld(true); SK.root.updateMatrixWorld(true); const tj = TJ.root.position, sk = SK.root.position, mid = V3(0, 1.3, (tj.z + sk.z) / 2);
  if (t < 0.95 || t >= T.clash + 0.6) holdFx(t, tvid, frame);
  // 宿儺の斬撃(解): 赤い線が通りを横切る
  if (t >= T.dismantle && t < T.dismantle + 0.35) { const k = (t - T.dismantle) / 0.35; const hh = handW(SK, 'R'); glow(hh, 0.6 + 1.6 * k, 0xff3040, 0.8); for (let b = 0; b < 5; b++) bolt(hh, hh.clone().add(V3(rnd(frame + b) - .5, rnd(frame * 3 + b) - .5, rnd(frame * 5 + b) - .5).normalize().multiplyScalar(0.5 + 1.0 * k)), { n: 3, jit: .1, w: 0.02, color: 0xff4050, seed: frame * 3 + b }); shakeAmp = Math.max(shakeAmp, 0.1 + 0.2 * k); }
  SLASHZ.forEach((ts, i) => { const d = t - ts; if (d < 0 || d > 0.5) return; const k = clamp(d / 0.28); const z = 5 - 13.5 * k; for (let b = 0; b < 4; b++) { const y = 0.4 + rnd(b * 3.3 + i * 5) * 2.0, x = (rnd(b * 7.1 + i * 3) - 0.5) * 3.2; seg(V3(x, y, z + 3.5), V3(x, y, z), 0.06, b % 2 ? 0xffffff : 0xff3040, 1 - d / 0.5); } if (d > 0.2) { const c = V3((rnd(i) - .5) * 1.5, 0.1, -6.5); ringFx(c, 0.4 + 3 * easeOut((d - 0.2) / 0.3), 0xff3040, 0.7 * (1 - (d - 0.2) / 0.3), 'y'); shakeAmp = Math.max(shakeAmp, 0.5 * (1 - d / 0.5)); } });
  { const d = t - T.bldCut; if (d >= 0 && d < 0.9) { for (let b = 0; b < 3; b++) { const y = 30 + b * 4; seg(V3(-40, y, 4), V3(40, y, 4), 0.14 * (1 - d / 0.9), 0xff3040, 0.9 * (1 - d / 0.9)); } flashW = Math.max(flashW, d < 0.05 ? 0.35 : 0); shakeAmp = Math.max(shakeAmp, 0.9 * (1 - d / 0.9)); } }
  // 乱打
  HITS.forEach((th, i) => { const d = t - th; if (d < 0 || d > 0.16) return; const lf = 1 - d / 0.16; const c = V3((i % 2 ? 0.3 : -0.3), 1.1 + (i % 3) * 0.25, (tj.z + sk.z) / 2); sparks(c, i, lf, [0xffffff, 0xffe070, 0xff4050]); ringFx(c, 0.4 + 1.3 * easeOut(d / 0.16), 0xffffff, 0.5 * lf, 'x'); if (i % 3 === 2) { seg(c.clone().add(V3(-1.2, 0.8, 0)), c.clone().add(V3(1.2, -0.8, 0)), 0.07, 0xffffff, lf); seg(c.clone().add(V3(-1.2, 0.8, 0)), c.clone().add(V3(1.2, -0.8, 0)), 0.2, 0xff3040, 0.5 * lf); } flashW = Math.max(flashW, (i % 4 === 3 ? 0.22 : 0.07) * lf); shakeAmp = Math.max(shakeAmp, (i % 4 === 3 ? 0.9 : 0.35) * lf); if (i % 4 === 3 && d < 0.02) invert = 1; fxLight.color.set(0xffd080); fxLight.position.copy(c); fxLight.intensity = 25 * lf; });
  { const d = t - T.kick; if (d >= 0 && d < 0.6) { const c = V3(0, 1.0, tj.z + 0.8); ringFx(c, 0.5 + 6 * easeOut(clamp(d / 0.4)), 0xffffff, 0.8 * (1 - d / 0.6), 'x'); ringFx(V3(0, 0.15, 3.0), 1 + 8 * easeOut(clamp(d / 0.5)), 0xd8d0c0, 0.6 * (1 - d / 0.6), 'y'); flashW = Math.max(flashW, d < 0.05 ? 0.5 : 0); shakeAmp = Math.max(shakeAmp, 1.0 * (1 - d / 0.6)); if (d < 0.025) invert = 1; } }
  if (t >= T.kick && t < T.kick + 1.2) { const pts = []; for (let k = 1; k < 8; k++) { const p = evalActor(TK, Math.max(T.kick, t - k * 0.05), 0); pts.push(V3(p.x, p.y + 1.2, p.z)); } let pv = V3(tj.x, tj.y + 1.2, tj.z); pts.forEach((p, k) => { seg(pv, p, 0.3 * (1 - k / 8) + 0.03, 0xffffff, 0.45 * (1 - k / 8)); pv = p; }); }
  // 領域展開
  if (t >= T.seal && t < T.domain) { const k = (t - T.seal) / 1.0; const hh = handW(SK, 'R').add(handW(SK, 'L')).multiplyScalar(0.5); glow(hh, 0.4 + 1.6 * k, 0xff2a30, 0.8); for (let b = 0; b < 6; b++) bolt(hh, hh.clone().add(V3(rnd(frame + b) - .5, rnd(frame * 3 + b) - .5, rnd(frame * 5 + b) - .5).normalize().multiplyScalar(0.6 + 2 * k)), { n: 3, jit: .2, w: 0.03, color: b % 2 ? 0xffd0c0 : 0xff2a30, seed: frame * 3 + b }); shakeAmp = Math.max(shakeAmp, 0.1 + 0.3 * k); }
  { const d = t - T.domain; if (d >= 0 && d < 1.3) { const k = easeOut(clamp(d / 0.8)); ringFx(V3(0, 0.2, 0), 2 + 44 * k, 0xff2a30, 0.9 * (1 - clamp(d / 1.1)), 'y'); ringFx(V3(0, 0.2, 0), 1 + 28 * k, 0xffffff, 0.8 * (1 - clamp(d / 0.7)), 'y'); flashW = Math.max(flashW, d < 0.05 ? 0.85 : 0.12 * (1 - clamp(d / 0.7))); if (d < 0.03) invert = 1; shakeAmp = Math.max(shakeAmp, 1.2 * (1 - clamp(d / 1.2))); caBoost = 0.012 * (1 - clamp(d / 0.8)); } }
  if (t >= T.rain && t < T.shatter) { for (let b = 0; b < 4; b++) { const a = rnd(frame * 3 + b) * PI * 2, rr = 2 + rnd(b + frame) * 9; const px = tj.x + Math.cos(a) * rr * 0.6, pz = tj.z + Math.sin(a) * rr * 0.6; const dx = (rnd(b * 5 + frame) - .5) * 14, dz = (rnd(b * 7 + frame) - .5) * 14; seg(V3(px - dx, 1 + rnd(b * 9 + frame) * 3, pz - dz), V3(px + dx, 0.2 + rnd(b * 11 + frame) * 2, pz + dz), 0.05, b % 2 ? 0xffffff : 0xff3040, 0.9); } if (frame % 2 === 0) { const gx = tj.x + (rnd(frame) - .5) * 6, gz = tj.z + (rnd(frame * 2) - .5) * 6; seg(V3(gx - 3, 0.12, gz), V3(gx + 3, 0.12, gz + (rnd(frame * 3) - .5) * 4), 0.1, 0x050005, 1); ringFx(V3(gx, 0.15, gz), 0.5 + rnd(frame) * 1.5, 0xff3040, 0.6, 'y'); } shakeAmp = Math.max(shakeAmp, 0.18); }
  // 天逆鉾
  if (t >= T.spearUp && t < T.spearCut) { const k = (t - T.spearUp) / (T.spearCut - T.spearUp); const sp = worldOf(SPEAR, [0, -2.4, 0]); glow(sp, 0.8 + 3.0 * k, 0xff7ab0, 0.8); glow(worldOf(SPEAR, [0, -1.0, 0]), 1 + 2 * k, 0xffd860, 0.5); for (let b = 0; b < 5; b++) bolt(sp, sp.clone().add(V3(rnd(frame + b) - .5, rnd(frame * 3 + b) - .5, rnd(frame * 5 + b) - .5).normalize().multiplyScalar(0.8 + 2.5 * k)), { n: 3, jit: .2, w: 0.03, color: b % 2 ? 0xffd860 : 0xff7ab0, seed: frame * 3 + b }); shakeAmp = Math.max(shakeAmp, 0.1 + 0.3 * k); }
  { const d = t - T.spearCut; if (d >= 0 && d < 1.2) { crescent.visible = true; crescent.position.set(0, 3.0, -9 + 7); crescent.rotation.set(0.0, PI / 2, 0.0); crescent.scale.set(16, 1, 16); crescent.material.uniforms.rev.value = clamp(d / 0.07); crescent.material.uniforms.fade.value = 1 - smooth(clamp((d - 0.2) / 0.9)); crescent.material.uniforms.tint.value.set(1.0, 0.5, 0.8); flashW = Math.max(flashW, d < 0.04 ? 0.7 : 0.1 * (1 - clamp(d / 0.6))); if (d < 0.02) invert = 1; shakeAmp = Math.max(shakeAmp, 1.3 * (1 - clamp(d / 1.1))); } }
  { const d = t - T.shatter; if (d >= 0 && d < 1.2) { flashW = Math.max(flashW, 0.9 * (1 - d / 1.2)); if (d < 0.04) invert = 1; shakeAmp = Math.max(shakeAmp, 1.4 * (1 - d / 1.2)); caBoost = 0.012 * (1 - clamp(d / 0.8)); ringFx(V3(0, 0.3, 0), 2 + 44 * easeOut(clamp(d / 0.8)), 0xffffff, 0.9 * (1 - clamp(d / 0.8)), 'y'); } }
  // 突進と最後のぶつかり合い
  if (t >= T.dash && t < T.clash) { const pts = []; for (let k = 1; k < 10; k++) { const p = evalActor(TK, Math.max(T.dash, t - k * 0.04), 0); pts.push(V3(p.x, p.y + 1.3, p.z)); } let pv = V3(tj.x, tj.y + 1.3, tj.z); pts.forEach((p, k) => { seg(pv, p, 0.35 * (1 - k / 10) + 0.03, 0xffffff, 0.5 * (1 - k / 10)); pv = p; }); shakeAmp = Math.max(shakeAmp, 0.2); }
  { const d = t - T.clash; if (d >= 0 && d < 3.5) { const c = V3(0, 1.4, 0); const k = easeOut(clamp(d / 0.6)); ringFx(c, 1 + 10 * k, 0xffffff, 0.9 * (1 - clamp(d / 0.6)), 'x'); ringFx(c, 1 + 6 * k, 0xff3040, 0.8 * (1 - clamp(d / 0.8)), 'z'); ringFx(V3(0, 0.2, 0), 1 + 14 * k, 0xffd060, 0.7 * (1 - clamp(d / 0.9)), 'y'); glow(c, 2.4 * (1 - clamp(d / 1.5)) + 0.5, 0xffe0b0, 0.5); for (let b = 0; b < 10; b++) { const dir = V3(rnd(b * 1.7 + frame * 0.3) - .5, rnd(b * 2.9 + frame * 0.3) - .5, rnd(b * 4.1) - .5).normalize(); bolt(c, c.clone().addScaledVector(dir, 1.5 + 2.5 * rnd(b * 5)), { n: 4, jit: .4, w: 0.07 * (1 - clamp(d / 2.5)) + 0.01, color: b % 2 ? 0xffffff : 0xff3040, seed: b + Math.floor(tvid * 20) }); }
      flashW = Math.max(flashW, d < 0.05 ? 0.9 : 0.05 * (1 - clamp(d / 0.6))); if (d < 0.03) invert = 1; shakeAmp = Math.max(shakeAmp, 1.0 * (1 - clamp(d / 1.2))); caBoost = 0.01 * (1 - clamp(d / 1.0)); fxLight.color.set(0xffd0b0); fxLight.position.copy(c); fxLight.intensity = 80 * (1 - clamp(d / 1.0)); } }
}
// ---------- カメラ ----------
function shot(t, tvid) {
  bd = null; if (q.has('cam')) { const c = q.get('cam').split(',').map(Number); camera.position.set(c[0], c[1], c[2]); camera.up.set(0, 1, 0); camera.lookAt(c[3], c[4], c[5]); camera.fov = c[6] || 50; camera.updateProjectionMatrix(); return; }
  let p, l, fov = 44, roll = 0, sh = 0.01; const tj = TJ.root.position, sk = SK.root.position; const th = headOf(TJ), sh2 = headOf(SK); const mid = V3(0, 1.3, (tj.z + sk.z) / 2);
  const CY = [[4.2, 0.6, -1.2, 48, 0.05], [-3.8, 1.2, 2.0, 44, -0.07], [0.6, 0.4, -5.0, 46, 0], [2.4, 2.6, 5.2, 50, 0.09], [-5.5, 0.3, 0.5, 50, -0.04], [0.0, 3.8, -3.0, 52, 0.0]];
  const cyc = (t0, per, m, sc = 1) => { const k = Math.floor((t - t0) / per); const c = CY[((k % 6) + 6) % 6]; p = m.clone().add(V3(c[0] * sc, c[1], c[2] * sc)); l = m.clone(); fov = c[3]; roll = c[4]; sh = 0.02; };
  if (t < T.cut) { p = V3(5.6, 1.6, 0.6); l = V3(0, 1.4, 0); fov = 46; sh = 0.04; roll = 0.06; }
  else if (t < T.face1) { p = V(kf(t, [[T.cut, [-6.5, 1.9, -12.5]], [T.face1, [-6, 1.7, -8.6]]], lin)); l = V3(0, 1.4, tj.z + 0.5); fov = 50; roll = 0.04; }
  else if (t < T.face2) { p = V3(0.3, sh2.y + 0.02, sk.z - 1.9); l = sh2.clone(); fov = 22; sh = 0.004; }
  else if (t < T.dismantle) { p = V3(-0.4, th.y - 0.03, tj.z + 1.9); l = th.clone(); fov = 22; sh = 0.004; roll = 0.03; }
  else if (t < T.melee - 0.15) { p = V3(1.8, 1.7, tj.z - 3.8); l = V3(0, 1.5, tj.z + 4); fov = 56; sh = 0.03; roll = -0.05; }
  else if (t < T.kick - 0.05) cyc(T.melee, 0.3, V3(0, 1.3, (tj.z + sk.z) / 2), 0.75);
  else if (t < T.seal - 0.4) { p = V3(-9.2, 2.2, -6); l = V3(0, 1.5, -6); fov = 50; sh = 0.04; roll = 0.06; }
  else if (t < T.domain - 0.1) { p = V3(0.3, 1.45, sk.z - 1.9); l = V3(0, 1.45, sk.z); fov = 28; sh = 0.012; }
  else if (t < T.rain) { const a = (t - T.domain) / 0.9 * PI * 0.8 - 0.4; p = V3(Math.sin(a) * 18, kf(t, [[T.domain, 3], [T.domain + 1, 8]], smooth), -Math.cos(a) * 18 - 4); l = V3(0, 2.2, -2); fov = 60; sh = 0.05; roll = 0.06; }
  else if (t < 11.9) { p = V3(9, 2.0, tj.z + 2.6); l = V3(0, 1.4, tj.z); fov = 46; sh = 0.04; roll = -0.06; }
  else if (t < 12.8) { p = V3(-3.2, 1.0, tj.z + 4.4); l = th.clone(); fov = 40; sh = 0.04; roll = 0.1; }
  else if (t < T.spearUp) { p = V3(5.6, 3.2, tj.z - 4.6); l = V3(0, 1.4, tj.z + 1.0); fov = 50; sh = 0.04; roll = -0.08; }
  else if (t < T.spearCut) { p = V3(2.4, 2.6, tj.z + 2.6); l = worldOf(SPEAR, [0, -2.0, 0]); fov = 36; sh = 0.02; roll = 0.05; }
  else if (t < T.dash) { p = V3(0, 9, -26); l = V3(0, 3, 0); fov = 58; sh = 0.04; roll = 0.04; }
  else if (t < T.clash - 0.1) { p = V3(5.6, 1.3, tj.z - 3.0); l = V3(0, 1.4, tj.z + 3); fov = 52; sh = 0.05; roll = 0.1; }
  else { p = V3(5.6, 1.6, 0.6); l = V3(0, 1.4, 0); fov = 46; sh = 0.04; roll = 0.06; }
  const total = Math.max(sh, shakeAmp); camera.up.set(0, 1, 0); camera.position.copy(p).add(shake(tvid, total)); camera.lookAt(l);
  if (roll) { const fwd = l.clone().sub(p).normalize(); camera.up.applyAxisAngle(fwd, roll); camera.lookAt(l); } camera.fov = fov; camera.updateProjectionMatrix();
}
// ---------- 英語の字幕 ----------
function txt(c, s, x, y, size, fill, stroke = '#05060f', lw = 12) { c.font = `900 ${size}px "IPAGothic", sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = lw * SC; c.strokeStyle = stroke; c.strokeText(s, x, y); c.fillStyle = fill; c.fillText(s, x, y); }
function drawUI(c, t, tvid) {
  c.save(); const cap = (a0, a1, s, y, size, fill, st = '#05060f') => { if (t < a0 || t > a1) return; c.globalAlpha = clamp((t - a0) / 0.12) * (1 - clamp((t - (a1 - 0.2)) / 0.2)); txt(c, s, W / 2, H * y, size * SC, fill, st, 14); c.globalAlpha = 1; };
  cap(0.0, 3.1, 'What If Toji Fought Sukuna?', 0.08, 60, '#ffffff'); cap(0.15, 0.95, 'TOJI vs SUKUNA', 0.2, 120, '#ffd040');
  cap(T.face1, T.face2, 'KING OF CURSES', 0.8, 84, '#ff5060'); cap(T.face2, T.dismantle, 'ZERO CURSED ENERGY', 0.8, 70, '#ffffff');
  cap(T.domain, T.domain + 1.4, 'DOMAIN EXPANSION', 0.82, 76, '#ff3040'); cap(T.spearUp + 0.2, T.spearCut + 0.3, 'INVERTED SPEAR OF HEAVEN', 0.82, 60, '#ffd860');
  if (t >= 18.7) { const a = clamp((t - 18.7) / 0.25) * (1 - clamp((t - (END - 0.45)) / 0.4)); c.globalAlpha = a; txt(c, 'WHO WINS?', W / 2, H * 0.72, 150 * SC, '#ffffff', '#05060f', 20); txt(c, '1 = TOJI    2 = SUKUNA', W / 2, H * 0.8, 62 * SC, '#ffd040', '#05060f', 14); c.globalAlpha = 1; }
  c.restore();
}
