// 五条の無下限（POV）の3D
import { THREE, scene, camera, toon, basic, mesh, box, ball, cyl, plane, canvasTex, clamp, lerp, eOut, eIn, eInOut, prog, hash, V, anchor, eye, makeArms, arms, setHand, makePerson, makeRipple, finish } from './common3d.js';
const T = window.T;
makeArms(0x1f2336);   // 黒っぽい袖
const ripple = makeRipple(0x7fd8ff);
// 自分を包む見えない膜（ふちだけ青く光る。止めた瞬間だけうっすら見える）
const shellMat = new THREE.ShaderMaterial({
  uniforms: { uA: { value: 0 } },
  vertexShader: `varying vec3 vN; varying vec3 vV; void main(){ vec4 wp = modelMatrix * vec4(position,1.); vN = normalize(mat3(modelMatrix) * normal); vV = normalize(cameraPosition - wp.xyz); gl_Position = projectionMatrix * viewMatrix * wp; }`,
  fragmentShader: `uniform float uA; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1. - abs(dot(normalize(vN), vV)), 2.5); gl_FragColor = vec4(vec3(0.5,0.85,1.0) * (0.5 + f), (0.04 + f * 0.6) * uA); }`,
  transparent: true, depthWrite: false, side: THREE.BackSide, blending: THREE.AdditiveBlending,
});
const shell = new THREE.Mesh(new THREE.SphereGeometry(0.5, 48, 32), shellMat); camera.add(shell);

// ---------- 公園 ----------
const park = new THREE.Group(); scene.add(park);
{
  const g = plane(200, 200, 0x8fd694); g.rotation.x = -Math.PI / 2; park.add(g);
  const path = plane(3, 60, 0xe9d8a6); path.rotation.x = -Math.PI / 2; path.position.set(0, 0.01, -20); park.add(path);
  for (let i = 0; i < 14; i++) {
    const s = i % 2 ? 1 : -1, z = -3 - i * 3.5, x = s * (4 + hash(i) * 4);
    const tr = cyl(0.18, 0.25, 2, 0x8d5a3b); tr.position.set(x, 1, z); park.add(tr);
    const lf = ball(1.3 + hash(i + 5) * 0.5, [0x52b788, 0x40916c, 0x74c69d][i % 3]); lf.position.set(x, 2.8, z); park.add(lf);
  }
  const bench = box(2, 0.12, 0.6, 0xb08968); bench.position.set(-3, 0.55, -5); park.add(bench);
}
const kid = makePerson({ shirt: 0xff6b6b, pants: 0x3d5a80, hair: 0x2b2118, scale: 0.75 }); park.add(kid);
const baseball = new THREE.Group(); scene.add(baseball);
{
  const b = ball(0.06, 0xffffff, { outline: 0.06 }); baseball.add(b);
  for (const s of [-1, 1]) { const st = new THREE.Mesh(new THREE.TorusGeometry(0.045, 0.004, 6, 24, Math.PI), basic(0xe63946)); st.position.x = 0.025 * s; st.rotation.y = Math.PI / 2; baseball.add(st); }
}
// ---------- 雨の街 ----------
const town = new THREE.Group(); scene.add(town);
{
  const road = plane(12, 120, 0x495057); road.rotation.x = -Math.PI / 2; road.position.z = -40; town.add(road);
  const cols = [0x9aa5b1, 0xb8c0cc, 0x8d99ae, 0xadb5bd];
  for (let i = 0; i < 16; i++) { const s = i % 2 ? 1 : -1, h = 6 + hash(i) * 10; const b = box(6, h, 6, cols[i % 4]); b.position.set(s * 9, h / 2, -4 - Math.floor(i / 2) * 7); town.add(b); }
}
const ND = 420;
const drops = new THREE.InstancedMesh(new THREE.CapsuleGeometry(0.008, 0.12, 2, 4), basic(0xdbe9ff, { transparent: true, opacity: 0.85 }), ND);
scene.add(drops);
const dropSeed = Array.from({ length: ND }, (_, i) => ({ x: (hash(i) - 0.5) * 3.2, z: (hash(i + 99) - 0.5) * 3.2 - 0.3, y0: hash(i + 7) * 5, sp: 5 + hash(i + 3) * 2 }));
const splashes = new THREE.InstancedMesh(new THREE.SphereGeometry(0.02, 6, 4), basic(0xeaf4ff, { transparent: true, opacity: 0.9 }), ND);
scene.add(splashes);
// ---------- 電車 ----------
const train = new THREE.Group(); scene.add(train);
{
  const fl = plane(6.4, 30, 0x868e96); fl.rotation.x = -Math.PI / 2; train.add(fl);
  const ce = plane(6.4, 30, 0xf1f3f5); ce.rotation.x = Math.PI / 2; ce.position.y = 2.4; train.add(ce);
  for (const s of [-1, 1]) {
    const wall = plane(30, 2.4, 0xdee2e6); wall.rotation.y = -s * Math.PI / 2; wall.position.set(s * 3.2, 1.2, 0); train.add(wall);
    for (let i = 0; i < 6; i++) { const w = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 0.8), basic(0xbde0fe)); w.rotation.y = -s * Math.PI / 2; w.position.set(s * 3.19, 1.55, -10 + i * 4); train.add(w); }
    const seat = box(0.6, 0.45, 28, 0x4c6ef5); seat.position.set(s * 2.85, 0.23, 0); train.add(seat);
    for (let i = 0; i < 8; i++) { const p = cyl(0.025, 0.025, 2.4, 0xced4da); p.position.set(s * 2.3, 1.2, -9 + i * 2.5); train.add(p); }
  }
  const back = plane(6.4, 2.4, 0xdee2e6); back.position.set(0, 1.2, -12); train.add(back);
}
const floorRing = new THREE.Mesh(new THREE.RingGeometry(0.95, 1, 64), basic(0x7fd8ff, { transparent: true, side: THREE.DoubleSide, depthWrite: false })); floorRing.rotation.x = -Math.PI / 2; train.add(floorRing);
const crowd = [];
const crowdCols = [0x4dabf7, 0xff8787, 0x69db7c, 0xffd43b, 0xb197fc, 0xffa94d, 0x868e96, 0x63e6be, 0xf783ac, 0x748ffc, 0xadb5bd, 0xe599f7];
for (let i = 0; i < 12; i++) {
  const p = makePerson({ shirt: crowdCols[i], pants: 0x343a40, hair: [0x2b2118, 0x5c3d2e, 0x1b1b22, 0xa0522d][i % 4], scale: 0.92 });
  const a = i / 12 * Math.PI * 2 + 0.3, r = 0.55 + (i % 3) * 0.35;
  p.userData.a = a; p.userData.r = r; train.add(p); crowd.push(p);
}
// ---------- 家 ----------
const home = new THREE.Group(); scene.add(home);
{
  const fl = plane(10, 10, 0xd9b382); fl.rotation.x = -Math.PI / 2; home.add(fl);
  const bk = plane(10, 4, 0xfff3e0); bk.position.set(0, 2, -2.5); home.add(bk);
  const win = new THREE.Mesh(new THREE.PlaneGeometry(1.6, 1.1), basic(0xbde0fe)); win.position.set(1.2, 2.2, -2.49); home.add(win);
  const table = box(1.6, 0.08, 1.0, 0xc08552); table.position.set(0, 0.9, -0.5); home.add(table);
  const cup = cyl(0.07, 0.06, 0.22, 0xe63946); cup.position.set(0.35, 1.05, -0.6); home.add(cup);
  const straw = cyl(0.008, 0.008, 0.25, 0xffffff); straw.position.set(0.37, 1.25, -0.6); straw.rotation.z = 0.2; home.add(straw);
  const plate = cyl(0.22, 0.2, 0.02, 0xffffff); plate.position.set(-0.1, 0.95, -0.45); home.add(plate);
}
const burger = new THREE.Group(); camera.add(burger);
{
  const bun = toon(0xd99a4e);
  const b1 = mesh(new THREE.CylinderGeometry(0.085, 0.08, 0.035, 24), bun, { outline: 0.05 }); b1.position.y = -0.04; burger.add(b1);
  const pat = cyl(0.09, 0.09, 0.03, 0x5c3d2e); pat.position.y = -0.008; burger.add(pat);
  const ch = box(0.16, 0.008, 0.16, 0xffd43b); ch.position.y = 0.01; ch.rotation.y = 0.4; burger.add(ch);
  const let_ = cyl(0.095, 0.095, 0.012, 0x69db7c); let_.position.y = 0.02; burger.add(let_);
  const top = mesh(new THREE.SphereGeometry(0.088, 24, 12, 0, Math.PI * 2, 0, Math.PI / 2), bun, { outline: 0.05 }); top.scale.y = 0.75; top.position.y = 0.025; burger.add(top);
  for (let i = 0; i < 8; i++) { const s = new THREE.Mesh(new THREE.SphereGeometry(0.006, 6, 4), basic(0xfff3bf)); const a = i * 0.8, r = 0.03 + (i % 3) * 0.015; s.position.set(Math.cos(a) * r, 0.085 - r * 0.25, Math.sin(a) * r); s.scale.y = 0.5; burger.add(s); }
}
const crumbs = [];
for (let i = 0; i < 9; i++) { const c = mesh(new THREE.BoxGeometry(0.012, 0.012, 0.012), toon(i % 3 ? 0xd99a4e : 0x69db7c), { outline: 0.1 }); camera.add(c); crumbs.push(c); }

const GROUPS = [park, kid, baseball, town, drops, splashes, train, home, burger, ...crumbs];
const m4 = new THREE.Matrix4(), q0 = new THREE.Quaternion(), s1 = V(1, 1, 1);
const tr = (t, k) => V(Math.sin(t * 61) * 0.003 * k, Math.cos(t * 53) * 0.003 * k, 0);   // 押し返されて震える

finish((t, id) => {
  GROUPS.forEach(g => g.visible = false);
  const fov = id === 2 ? 84 : 62; if (camera.fov !== fov) { camera.fov = fov; camera.updateProjectionMatrix(); }
  shellMat.uniforms.uA.value = 0; ripple.userData.set(0);
  const E = V(0, 1.6, 0);
  if (id === 0) {
    park.visible = kid.visible = baseball.visible = true;
    kid.position.set(0.3, 0, -9); kid.rotation.y = 0;
    const thr = prog(t, -0.15, 0.3); kid.userData.arms[1].rotation.x = -2.6 + thr * 2.8; kid.userData.arms[0].rotation.x = 0;
    // ボール：子どもの手元 → 目の前で止まる（近づくほど遅くなって止まる）
    const k = prog(t, T.throwT, T.ballStop - T.throwT);
    const stopP = V(0.02, 1.58, -0.45), from = V(0.55, 1.5, -8.6);
    const p = from.clone().lerp(stopP, 1 - Math.pow(1 - k, 2.2)); p.y += Math.sin(k * Math.PI) * 0.4;
    if (t >= T.ballStop) p.copy(stopP).add(V(0, Math.sin(t * 2) * 0.004, 0));
    baseball.position.copy(p); baseball.rotation.set(t * (t < T.ballStop ? 25 : 0.4), t * 0.3, 0);
    ripple.position.copy(stopP).add(V(0, 0, 0.07)); ripple.lookAt(E); ripple.userData.set(prog(t, T.ballStop, 0.5), 0.25);
    if (t > T.touch) { ripple.position.copy(stopP).add(V(0, -0.02, 0.1)); ripple.userData.set(prog(t, T.touch, 0.5), 0.15); }
    shellMat.uniforms.uA.value = Math.max(1 - prog(t, T.ballStop, 0.6), 0) * (t > T.ballStop ? 1 : 0) + (t > T.touch ? 0.6 * (1 - prog(t, T.touch, 0.6)) : 0);
    // 手：ボールに触ろうとして、手前で止まる
    const rk = eInOut(prog(t, T.reach, T.touch - T.reach));
    const handP = V(0.32, -0.45, -0.4).lerp(V(0.1, -0.12, -0.42), rk).add(t > T.touch ? tr(t, 1) : V(0, 0, 0));
    setHand(arms.R, handP, t > T.reach ? 'point' : 'fist', [0.2, 0.3, 0], t > T.reach - 0.1);
    setHand(arms.L, V(-0.3, -0.45, -0.3), 'fist', [0, 0, 0], false);
    const sh = t > T.ballStop && t < T.ballStop + 0.25 ? 0.01 * (1 - prog(t, T.ballStop, 0.25)) : 0;
    eye(E, Math.sin(t * 0.8) * 0.02 + Math.sin(t * 90) * sh, 0.02 - (t < T.ballStop ? 0.02 : 0), 0);
    anchor('ball', baseball);
  } else if (id === 1) {
    town.visible = drops.visible = splashes.visible = true;
    // 上を見上げる → 正面へ
    const look = 1 - eInOut(prog(t, T.rain + 0.8, 0.5));
    const E2 = V(0, 1.6, 0);
    eye(E2, 0.1 * Math.sin(t), 1.05 * look + 0.05, 0);
    const R = 0.55;
    for (let i = 0; i < ND; i++) {
      const d = dropSeed[i];
      let y = 1.6 + 4.5 - ((d.y0 + (t - T.rain + 0.5) * d.sp) % 5);
      let x = d.x, z = d.z;
      const r = Math.hypot(x, z);
      let sx = 0, sy = -100, sz = 0, sc = 0;
      if (r < R) {
        const surf = 1.6 + Math.sqrt(R * R - r * r);
        if (y < surf) {   // 膜に当たったら表面を外へ滑る
          const slide = (surf - y) * 0.6, nr = Math.min(R * 1.05, r + slide), ang = Math.atan2(z, x);
          x = Math.cos(ang) * nr; z = Math.sin(ang) * nr;
          y = nr < R ? 1.6 + Math.sqrt(R * R - nr * nr) : y;
          sx = x; sy = y; sz = z; sc = 1;
        }
      }
      m4.compose(V(x, y, z), q0, s1); drops.setMatrixAt(i, m4);
      m4.compose(V(sx, sy, sz), q0, V(sc, sc * 0.5, sc)); splashes.setMatrixAt(i, m4);
    }
    drops.instanceMatrix.needsUpdate = true; splashes.instanceMatrix.needsUpdate = true;
    shellMat.uniforms.uA.value = 0.5;
    setHand(arms.R, V(0.2, -0.3, -0.42), 'open', [-0.4, 0, 0.3], t > T.rain + 0.9);
    setHand(arms.L, V(-0.2, -0.3, -0.42), 'open', [-0.4, 0, -0.3], t > T.rain + 0.9);
  } else if (id === 2) {
    train.visible = true;
    const pk = eOut(prog(t, T.push, 0.5));
    crowd.forEach((p, i) => {
      const u = p.userData, r = lerp(u.r * 0.9 + 0.25, 2.6 + (i % 3) * 0.5, pk);
      p.position.set(Math.cos(u.a) * r, 0, Math.sin(u.a) * r - 1.0);
      p.lookAt(0, 0, -1.0);
      p.userData.body.rotation.x = -0.35 * Math.sin(Math.min(1, prog(t, T.push, 0.6)) * Math.PI);
      p.userData.arms.forEach((a, j) => a.rotation.z = (j ? 1 : -1) * (0.15 + 1.2 * pk * Math.sin(prog(t, T.push, 0.8) * Math.PI)));
    });
    const relax = eInOut(prog(t, T.relax, 0.5));
    const yaw = t < T.relax ? Math.sin((t - 4.65) * 2.2) * 0.55 : lerp(Math.sin((T.relax - 4.65) * 2.2) * 0.55, 0, relax);
    eye(V(0, 1.6 - 0.15 * relax, -1.0 + 0.9 * relax), yaw, -0.32 * pk + 0.18 * relax, 0);
    floorRing.visible = t > T.push; floorRing.position.set(0, 0.02, -1.0); floorRing.scale.setScalar(0.2 + 1.5 * pk); floorRing.material.opacity = 0.7 * pk;
    setHand(arms.R, V(0.34, -0.22 + 0.08 * relax, -0.38), 'open', [0, 0, -0.6], t > T.push - 0.05);
    setHand(arms.L, V(-0.34, -0.22 + 0.08 * relax, -0.38), 'open', [0, 0, 0.6], t > T.push - 0.05);
    shellMat.uniforms.uA.value = t > T.push ? 0.8 * (1 - prog(t, T.push + 0.3, 0.8)) : 0;
    anchor('me', V(0, 1.5, -1.6));
  } else {
    home.visible = true; burger.visible = true;
    // ハンバーガーを持ち上げて口へ → 口の前で止まる → 押しても震えるだけ
    const lk = eInOut(prog(t, T.lift, T.stop - T.lift));
    eye(V(0, 1.3, 0.25), Math.sin(t * 0.7) * 0.02, -0.25 + 0.2 * lk, 0);
    const bp = V(0, -0.15, -0.64).lerp(V(0, -0.07, -0.46), lk);
    const pressing = t > T.press;
    if (pressing) bp.add(tr(t, 1 + prog(t, T.press, 1.5) * 2));
    burger.position.copy(bp); burger.rotation.set(0.25 - 0.15 * lk, 0, 0);
    setHand(arms.R, bp.clone().add(V(0.11, -0.03, 0.02)), 'hold', [0, 0, 0.9]);
    setHand(arms.L, bp.clone().add(V(-0.11, -0.03, 0.02)), 'hold', [0, 0, -0.9]);
    crumbs.forEach((c, i) => {
      const k = prog(t, T.stop, 0.35); c.visible = t > T.stop;
      const dir = V((hash(i) - 0.5) * 0.18, 0.04 + hash(i + 3) * 0.06, 0.05 + hash(i + 6) * 0.04);
      c.position.copy(V(0, -0.04, -0.46)).addScaledVector(dir, eOut(k)); c.rotation.set(i, i * 2, 0);
    });
    camera.localToWorld(ripple.position.set(0, -0.03, -0.37)); ripple.lookAt(camera.position);
    ripple.userData.set(prog(t, T.stop, 0.5), 0.12);
    shellMat.uniforms.uA.value = t > T.stop ? 0.7 * (1 - prog(t, T.stop, 0.8)) + (pressing ? 0.25 : 0) : 0;
    const wp = V(); burger.getWorldPosition(wp); anchor('burger', wp);
  }
});
