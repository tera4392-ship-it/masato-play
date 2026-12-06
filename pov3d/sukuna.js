// 宿儺の力でキッチン（POV）の3D
import { THREE, renderer, sun, scene, camera, toon, basic, mesh, box, ball, cyl, plane, canvasTex, clamp, lerp, eOut, eIn, eInOut, prog, hash, V, anchor, eye, makeArms, arms, setHand, makePerson, finish } from './common3d.js';
const T = window.T, DURATION = window.DURATION;
makeArms(0xf3efe4);   // 白っぽい着物の袖
renderer.localClippingEnabled = true;
sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.02;

const D = 2.7;                       // 壁の向こう（お隣のキッチン）までの距離
const E0 = V(0, 1.6, 0.5), P0 = -0.66;   // まな板を見下ろす目の位置
const BOARD = V(0, 0.95, -0.3);

const floor = plane(30, 30, 0xd8c3a5); floor.rotation.x = -Math.PI / 2; scene.add(floor);
const tileTex = canvasTex(512, 128, (c, w, h) => {
  c.fillStyle = '#f8f1e5'; c.fillRect(0, 0, w, h); c.strokeStyle = '#d9cbb3'; c.lineWidth = 4;
  for (let x = 0; x <= w; x += 16) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, h); c.stroke(); }
  for (let y = 0; y <= h; y += 16) { c.beginPath(); c.moveTo(0, y); c.lineTo(w, y); c.stroke(); }
});
// キッチン一式（自分の家とお隣で同じものを使う）
function makeKitchen(){
  const k = new THREE.Group();
  const add = (o, x, y, z) => { o.position.set(x, y, z); k.add(o); return o; };
  add(box(4, 3.2, 0.1, 0xf6e7cf), 0, 1.6, -0.85);
  const tiles = new THREE.Mesh(new THREE.PlaneGeometry(4, 1), toon(0xffffff, { map: tileTex })); tiles.receiveShadow = true; add(tiles, 0, 1.42, -0.795);
  add(box(4, 0.86, 0.72, 0x8d6e63), 0, 0.43, -0.45);
  add(box(4.02, 0.06, 0.78, 0xdee2e6), 0, 0.89, -0.44);
  for (let i = -3; i <= 3; i++) add(box(0.04, 0.12, 0.02, 0xced4da), i * 0.55, 0.7, -0.08);
  add(box(2.6, 0.7, 0.36, 0x9c6644), 0, 2.35, -0.62);
  for (let i = -2; i <= 2; i++) add(box(0.02, 0.66, 0.02, 0x7f5539), i * 0.52, 2.35, -0.43);
  add(box(0.5, 0.025, 0.32, 0xe0a96d), BOARD.x, 0.9325, BOARD.z);
  const pot = add(cyl(0.12, 0.11, 0.15, 0xe03131), 0.62, 0.995, -0.55);
  add(cyl(0.125, 0.125, 0.02, 0xc92a2a), 0.62, 1.08, -0.55);
  add(box(0.14, 0.2, 0.12, 0x6f4e37), -0.6, 1.02, -0.62);
  for (let i = 0; i < 3; i++) add(box(0.025, 0.08, 0.025, 0x212529), -0.64 + i * 0.04, 1.15, -0.62);
  for (let i = 0; i < 3; i++) add(cyl(0.03, 0.03, 0.09, [0xf08c00, 0x2b8a3e, 0xfab005][i]), 0.95 + i * 0.09, 0.965, -0.7);
  return k;
}
// 玉ねぎ（丸ごと）
function makeOnion(){
  const g = new THREE.Group();
  const b = ball(0.07, 0xc77dba, { outline: 0.05 }); b.scale.y = 0.88; g.add(b);
  const tip = cyl(0.008, 0.016, 0.04, 0xa9e34b); tip.position.y = 0.075; g.add(tip);
  return g;
}
const ONION_Y = 0.945 + 0.062;
const kitchen = makeKitchen(); scene.add(kitchen);
const onion = makeOnion(); onion.position.set(BOARD.x, ONION_Y, BOARD.z); scene.add(onion);
// お隣：同じキッチン＋玉ねぎ＋びっくりする人
const nKitchen = makeKitchen(); nKitchen.position.z = -D; scene.add(nKitchen);
const nOnion = makeOnion(); nOnion.position.set(BOARD.x, ONION_Y, BOARD.z - D); scene.add(nOnion);
const neighbor = makePerson({ shirt: 0x74c0fc, pants: 0x495057, hair: 0x5c3d2e, scale: 0.7 });
neighbor.position.set(0.9, 0, -2.3); neighbor.rotation.y = -0.2; scene.add(neighbor);
{ const m = new THREE.Mesh(new THREE.SphereGeometry(0.09, 12, 10), basic(0x5c1a1a)); m.scale.set(0.9, 1.2, 0.4); m.position.set(0, -0.2, 0.45); neighbor.userData.head.add(m); neighbor.userData.mouth = m; }
const apron = mesh(new THREE.BoxGeometry(0.5, 0.6, 0.05), toon(0xffffff), { outline: 0.04 }); apron.position.set(0, 0.8, 0.33); neighbor.userData.body.add(apron);

// みじん切り
const NM = 90;
const mince = new THREE.InstancedMesh(new THREE.BoxGeometry(0.016, 0.016, 0.016), toon(0xf1dcef), NM); mince.castShadow = true; scene.add(mince);
const minceSeed = Array.from({ length: NM }, (_, i) => {
  const a = hash(i) * Math.PI * 2, r = Math.sqrt(hash(i + 50)) * 0.11, u = hash(i + 7) * 2 - 1, v = hash(i + 13) * Math.PI * 2, rr = Math.cbrt(hash(i + 21)) * 0.065;
  return { from: V(Math.sqrt(1 - u * u) * Math.cos(v) * rr, u * rr * 0.88, Math.sqrt(1 - u * u) * Math.sin(v) * rr),
           to: V(Math.cos(a) * r, 0.008 + (0.11 - r) * 0.25 * hash(i + 3), Math.sin(a) * r * 0.8), d: hash(i + 30) * 0.12, rot: hash(i + 40) * 6 };
});
const m4 = new THREE.Matrix4(), q = new THREE.Quaternion(), sc1 = V(1, 1, 1), e3 = new THREE.Euler();

// パン（6枚に切れる）
const bread = new THREE.Group(); scene.add(bread);
const breadSl = [];
for (let i = 0; i < 6; i++) { const s = box(0.05, 0.11, 0.15, 0xd99a4e); const c = box(0.052, 0.02, 0.152, 0x9c5b25, { outline: 0 }); c.position.y = 0.055; s.add(c); bread.add(s); breadSl.push(s); }
// トマト（丸ごと → 輪切り）
const tomato = new THREE.Group(); scene.add(tomato);
{ const b = ball(0.055, 0xe03131, { outline: 0.06 }); tomato.add(b); const st = cyl(0.012, 0.02, 0.02, 0x37b24d); st.position.y = 0.055; tomato.add(st); }
const tomSl = [];
for (let i = 0; i < 5; i++) {
  const u = (i - 2) / 2.6, r = 0.055 * Math.sqrt(1 - u * u);
  const s = mesh(new THREE.CylinderGeometry(r, r, 0.016, 24), toon(0xe03131), { outline: 0.06 });
  const inner = new THREE.Mesh(new THREE.CylinderGeometry(r * 0.8, r * 0.8, 0.017, 24), toon(0xff8787)); s.add(inner);
  scene.add(s); tomSl.push(s);
}
// 冷凍肉
const meat = new THREE.Group();
{
  const m = box(0.27, 0.11, 0.2, 0xe76f7e); meat.add(m);
  const fat = box(0.272, 0.02, 0.202, 0xfff0f0, { outline: 0 }); fat.position.y = 0.02; meat.add(fat);
  const ice = new THREE.Mesh(new THREE.BoxGeometry(0.3, 0.135, 0.23), basic(0xd0ebff, { transparent: true, opacity: 0.45, depthWrite: false })); meat.add(ice);
  for (let i = 0; i < 10; i++) { const f = new THREE.Mesh(new THREE.BoxGeometry(0.02, 0.006, 0.02), basic(0xffffff)); f.position.set((hash(i) - 0.5) * 0.26, 0.069, (hash(i + 4) - 0.5) * 0.2); f.rotation.y = hash(i + 8) * 3; meat.add(f); }
}
meat.position.set(BOARD.x, 0.945 + 0.068, BOARD.z);

// ---------- 斬る：切断面より下のコピーと上のコピー（上はずり落ちる） ----------
const CUT_A = 0.2, CUT_P = V(0, 1.0, -0.3);
const nUp = V(-Math.sin(CUT_A), Math.cos(CUT_A), 0);
const planeLow = new THREE.Plane(nUp.clone().negate(), nUp.dot(CUT_P));
const planeUpBase = new THREE.Plane(nUp.clone(), -nUp.dot(CUT_P));
const planeUp = planeUpBase.clone();
function clipCopy(src, pl){
  const c = src.clone(true);
  c.traverse(o => { if (o.isMesh) { o.material = o.material.clone(); o.material.clippingPlanes = [pl]; if (o.material !== undefined && o.material.side !== THREE.BackSide) o.material.side = THREE.DoubleSide; } });
  return c;
}
const cutSrc = new THREE.Group(); cutSrc.add(makeKitchen()); cutSrc.add(meat);
const lower = clipCopy(cutSrc, planeLow); scene.add(lower);
const upper = clipCopy(cutSrc, planeUp); scene.add(upper);
// 切り口に残る赤い線
const cutLine = new THREE.Mesh(new THREE.PlaneGeometry(6, 0.012), basic(0xff2b3a, { transparent: true, depthWrite: false, side: THREE.DoubleSide }));
scene.add(cutLine);

const GROUPS = [kitchen, onion, mince, bread, tomato, ...tomSl, lower, upper, cutLine];
const cam = (x, y, z) => camera.localToWorld(V(x, y, z));

finish((t, id) => {
  GROUPS.forEach(g => g.visible = false);
  setHand(arms.L, V(0, 0, 0), 'fist', [0, 0, 0], false); setHand(arms.R, V(0, 0, 0), 'fist', [0, 0, 0], false);
  const sway = (a = 1) => [Math.sin(t * 0.9) * 0.012 * a, Math.sin(t * 1.3) * 0.008 * a];
  if (id === 0) {
    kitchen.visible = true;
    const [sy, sp] = sway(); eye(E0, sy, P0 + sp, 0);
    // 指を弾く：右手の人差し指 → 0.2秒後にみじん切り
    const up = eOut(prog(t, 1.75, 0.35)), fl = eInOut(prog(t, T.flick1 - 0.06, 0.1)), down = eIn(prog(t, T.flick1 + 0.5, 0.35));
    if (t > 1.7 && t < T.flick1 + 0.9) setHand(arms.R, V(0.36 - 0.12 * up - 0.16 * fl, -0.5 + 0.3 * up - 0.3 * down, -0.42), 'point', [0.3, 0.2 - 0.9 * fl, -0.2 + 0.6 * fl]);
    const tc = T.flick1 + 0.18;
    onion.visible = t < tc; onion.position.set(BOARD.x, ONION_Y, BOARD.z);
    if (t >= tc) {
      mince.visible = true;
      minceSeed.forEach((s, i) => {
        const k = eOut(prog(t, tc + 0.06 + s.d, 0.3)), b = Math.sin(prog(t, tc + 0.36 + s.d, 0.2) * Math.PI) * 0.01;
        const p = s.from.clone().add(V(0, ONION_Y - 0.945, 0)).lerp(s.to, k); p.y += b;
        const j = prog(t, tc, 0.06) < 1 ? 0.004 : 0;
        q.setFromEuler(e3.set(s.rot * k, s.rot * 0.5 * k, 0));
        m4.compose(p.add(V(BOARD.x + j, 0.945, BOARD.z)), q, sc1); mince.setMatrixAt(i, m4);
      });
      mince.instanceMatrix.needsUpdate = true;
    }
    anchor('food', V(BOARD.x, ONION_Y, BOARD.z));
  } else if (id === 1) {
    kitchen.visible = bread.visible = true;
    const [sy, sp] = sway(); eye(E0, sy, P0 + sp + 0.04, 0);
    // パン
    const bk = eOut(prog(t, T.bread + 0.15, 0.3));
    breadSl.forEach((s, i) => { const x = (i - 2.5) * (0.05 + 0.014 * bk); s.position.set(BOARD.x - 0.02 + x, 0.945 + 0.055, BOARD.z); s.rotation.z = (i - 2.5) * 0.07 * bk; });
    // 右手：パンを指で弾く → トマトを弾く → シェフのキス
    const kissK = prog(t, T.kiss - 0.15, 0.25), kissOut = eOut(prog(t, T.kiss + 0.12, 0.25));
    if (t < T.kiss - 0.15) {
      const f1 = eInOut(prog(t, T.bread - 0.06, 0.1)), f2 = eInOut(prog(t, T.flick2 - 0.06, 0.1));
      const f = t < T.flick2 - 0.2 ? f1 : 1 - eOut(prog(t, T.flick2 - 0.3, 0.12)) + f2;
      setHand(arms.R, V(0.26 - 0.15 * f, -0.2 + 0.03 * f, -0.42), 'point', [0.3, 0.2 - 0.8 * f, -0.2 + 0.5 * f]);
    } else {
      const p = V(0.2, -0.22, -0.4).lerp(V(0.03, -0.2, -0.3), eOut(kissK)).add(V(0.05 * kissOut, 0.06 * kissOut, -0.12 * kissOut));
      setHand(arms.R, p, kissOut > 0.3 ? 'open' : 'point', [0.6 - 0.8 * kissOut, 0, -0.3]);
    }
    // 左手でトマトを投げ上げる
    const tossK = prog(t, T.toss, 0.18);
    setHand(arms.L, V(-0.17 + 0.05 * tossK, -0.23 + 0.06 * Math.sin(tossK * Math.PI), -0.42), tossK > 0.5 ? 'open' : 'hold', [0, 0, -0.5], t < T.toss + 0.5);
    const tc = T.flick2 + 0.15, apex = V(0.02, 1.28, -0.32);
    if (t < tc) {
      tomato.visible = true;
      const start = cam(-0.17, -0.18, -0.42);
      if (t < T.toss) tomato.position.copy(start);
      else { const k = prog(t, T.toss, tc - T.toss); tomato.position.copy(start.clone().lerp(apex, eOut(k))); }
      tomato.rotation.set(t * 4, t * 3, 0);
      anchor('tomato', tomato);
    } else {
      tomSl.forEach((s, i) => {
        s.visible = true;
        const sep = eOut(prog(t, tc, 0.12)), fall = prog(t, tc + 0.05, T.land - tc - 0.05);
        const x0 = apex.x + (i - 2) * (0.018 + 0.02 * sep);
        const land = V(BOARD.x - 0.11 + i * 0.055, 0.945 + 0.112 + 0.009 + i * 0.002, BOARD.z + (hash(i) - 0.5) * 0.03);
        const p = V(x0, apex.y, apex.z).lerp(land, eIn(fall) * 0.85 + fall * 0.15);
        if (fall >= 1) p.copy(land).add(V(0, Math.sin(prog(t, T.land, 0.15) * Math.PI) * 0.01, 0));
        s.position.copy(p); s.rotation.set(0, 0, lerp(Math.PI / 2, 0, eInOut(fall)));
      });
      anchor('tomato', apex);
    }
    anchor('food', V(BOARD.x, 1.0, BOARD.z));
  } else {
    lower.visible = upper.visible = true;
    // 目：肉 → 引いて構える → 斬った後に部屋全体 → 最後は隣のまな板へ寄る（冒頭と同じ絵）
    const pull = eInOut(prog(t, T.pull, 0.45)), dol = eInOut(prog(t, T.dolly, DURATION - T.dolly));
    const EP = V(0, 1.68, 1.05), PP = -0.3;
    const sh = t > T.slash && t < T.slash + 0.4 ? (1 - prog(t, T.slash, 0.4)) * 0.03 : 0;
    const pos = E0.clone().lerp(EP, pull).lerp(V(E0.x, E0.y, E0.z - D), dol);
    const pitch = lerp(lerp(P0, PP, pull), P0, dol);
    const [sy, sp] = sway(1 - dol);
    eye(pos, sy + Math.sin(t * 80) * sh, pitch + sp * (1 - dol) + Math.cos(t * 70) * sh, -0.05 * eInOut(prog(t, T.wind, 0.3)) * (1 - prog(t, T.slash + 0.1, 0.4)));
    // 右手：コンコン（凍ってる）→ 振りかぶって横に振る
    const knock = Math.abs(Math.sin(prog(t, 6.85, 0.3) * Math.PI * 2)) * (t < 7.15 ? 1 : 0);
    if (t < T.pull) setHand(arms.R, V(0.15, -0.26 + 0.04 * knock, -0.45), 'fist', [0.2, 0, -0.3], t > 6.8);
    else if (t < T.slash + 0.4) {
      const w = eOut(prog(t, T.wind, 0.3)), s = eIn(prog(t, T.swing, 0.1));
      const p = V(0.3, -0.35, -0.45).lerp(V(0.32, 0.12, -0.42), w).lerp(V(-0.38, -0.26, -0.45), s);
      setHand(arms.R, p, 'open', [0, 0.4 - 0.8 * s, -0.9 + 1.4 * s], t > T.wind - 0.05);
    }
    // 上半分がずり落ちる
    const sl = eIn(prog(t, T.slide, 0.9)), fallT = Math.max(0, t - T.slide - 0.6);
    const dir = V(-Math.cos(CUT_A), -Math.sin(CUT_A), 0);
    upper.position.copy(dir.multiplyScalar(sl * 3.2)).add(V(0, -4.5 * fallT * fallT, 0));
    upper.rotation.set(0, 0, 0.25 * sl);
    upper.visible = t < T.slide + 2.0;
    upper.updateMatrixWorld(true); planeUp.copy(planeUpBase).applyMatrix4(upper.matrixWorld);
    // 切り口の赤い線
    cutLine.visible = t > T.slash && t < T.slide + 0.2;
    cutLine.position.copy(CUT_P).add(V(0, 0, 0.4)); cutLine.rotation.set(0, 0, CUT_A);
    cutLine.material.opacity = 0.9 * (1 - prog(t, T.slide - 0.1, 0.3));
    // お隣さん：びっくり
    const sk = prog(t, T.neighbor - 0.1, 0.2) * (1 - eInOut(prog(t, T.dolly, 0.5))), ud = neighbor.userData;
    ud.arms[0].rotation.z = lerp(-0.15, -2.5, eOut(sk)); ud.arms[1].rotation.z = lerp(0.15, 2.5, eOut(sk));
    ud.eyes.forEach(e => e.scale.set(0.85 + 0.6 * sk, 1.25 + 0.8 * sk, 0.5));
    ud.mouth.scale.set(0.9, 0.5 + 1.2 * sk, 0.4); ud.body.position.y = Math.sin(prog(t, T.neighbor - 0.1, 0.25) * Math.PI) * 0.12;
    // 切り口の両端（2Dで斬撃を描くため）
    const c1 = CUT_P.clone().add(V(-Math.cos(CUT_A), -Math.sin(CUT_A), 0).multiplyScalar(1.2)), c2 = CUT_P.clone().add(V(Math.cos(CUT_A), Math.sin(CUT_A), 0).multiplyScalar(1.2));
    c1.z = c2.z = -0.4; anchor('c1', c1); anchor('c2', c2);
    anchor("neighbor", neighbor, [0, 1.7, 0]);
  }
});
