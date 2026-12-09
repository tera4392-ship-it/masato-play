// サスケの天手力（POV・一人称）の3D
import { THREE, scene, camera, toon, basic, OUTLINE, mesh, box, ball, cyl, plane, canvasTex, clamp, lerp, eOut, eIn, eInOut, prog, hash, V, anchor, eye, makeArms, arms, setHand, makePerson, finish } from './common3d.js';
const T = window.T, DURATION = window.DURATION;
makeArms(0x4c3a6e);   // 紫がかった服の袖

const label = (text, bg, fg, w = 512, h = 128, size = 70) => canvasTex(w, h, (c) => { c.fillStyle = bg; c.fillRect(0, 0, w, h); c.fillStyle = fg; c.font = `400 ${size}px 'Dela Gothic One', sans-serif`; c.textAlign = 'center'; c.textBaseline = 'middle'; c.fillText(text, w / 2, h / 2 + 4); });

// ---------- 購買（長い廊下の先にカウンター） ----------
const Z_END = 0.6, Z_FRONT = -11.0, Z_COUNTER = -11.9;
{
  const f = plane(8, 30, 0xd8c8a8); f.rotation.x = -Math.PI / 2; f.position.z = -6; scene.add(f);
  for (let i = 0; i < 14; i++) { const tl = plane(8, 0.03, 0xc2b291, { shadow: false }); tl.rotation.x = -Math.PI / 2; tl.position.set(0, 0.003, 2 - i * 2); scene.add(tl); }
  for (const s of [-1, 1]) {
    const w = plane(30, 3.2, 0xf1e6cf); w.rotation.y = -s * Math.PI / 2; w.position.set(s * 3, 1.6, -6); scene.add(w);
    for (let i = 0; i < 6; i++) { const wi = new THREE.Mesh(new THREE.PlaneGeometry(1.4, 1.0), basic(0xbde0fe)); wi.rotation.y = -s * Math.PI / 2; wi.position.set(s * 2.99, 1.8, 1 - i * 2.6); scene.add(wi); }
  }
  const back = plane(8, 3.2, 0xe7dcc4); back.position.set(0, 1.6, -13.2); scene.add(back);
  const ceil = plane(8, 30, 0xfaf6ee); ceil.rotation.x = Math.PI / 2; ceil.position.set(0, 3.2, -6); scene.add(ceil);
  const behind = plane(8, 3.2, 0xe7dcc4); behind.position.set(0, 1.6, 3.5); behind.rotation.y = Math.PI; scene.add(behind);
  const door = box(1.2, 2.2, 0.06, 0x8d6e63); door.position.set(2.97, 1.1, -10.4); door.rotation.y = Math.PI / 2; scene.add(door);
  const counter = box(4, 1.0, 0.7, 0xe8590c); counter.position.set(0, 0.5, Z_COUNTER); scene.add(counter);
  const top = box(4.1, 0.06, 0.8, 0xf8f9fa); top.position.set(0, 1.03, Z_COUNTER); scene.add(top);
  const sign = new THREE.Mesh(new THREE.PlaneGeometry(2.4, 0.6), toon(0xffffff, { map: label('SCHOOL STORE', '#c92a2a', '#fff', 768, 192, 96) })); sign.position.set(0, 2.55, -13.18); scene.add(sign);
  const shelf = box(3, 0.05, 0.4, 0xadb5bd); shelf.position.set(0, 1.7, -13.0); scene.add(shelf);
  for (let i = 0; i < 8; i++) { const b = box(0.22, 0.16, 0.18, [0xffd8a8, 0xfab005, 0xffe8cc][i % 3]); b.position.set(-1.3 + i * 0.37, 1.81, -13.0); scene.add(b); }
}
// サンドイッチ（最後の1個）
function sandwich(){
  const g = new THREE.Group();
  const geo = new THREE.CylinderGeometry(0.09, 0.09, 0.03, 3);
  const b1 = mesh(geo, toon(0xfff3d6), { outline: 0.06 }); b1.position.y = -0.022; g.add(b1);
  const l = mesh(geo, toon(0x69db7c), { outline: 0 }); l.scale.set(1.08, 0.5, 1.08); l.position.y = -0.002; g.add(l);
  const tm = mesh(geo, toon(0xff6b6b), { outline: 0 }); tm.scale.set(1.04, 0.4, 1.04); tm.position.y = 0.008; g.add(tm);
  const b2 = mesh(geo, toon(0xfff3d6), { outline: 0.06 }); b2.position.y = 0.026; g.add(b2);
  return g;
}
const lastOne = sandwich(); lastOne.position.set(0, 1.09, Z_COUNTER + 0.1); scene.add(lastOne);
const tag = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.12), basic(0xffffff, { map: label('LAST ONE!', '#ffe066', '#c92a2a', 400, 120, 56) })); tag.position.set(0.3, 1.2, Z_COUNTER + 0.15); scene.add(tag);
const held = sandwich(); camera.add(held);
// 購買のおばちゃん
const lady = makePerson({ shirt: 0xffffff, pants: 0x495057, hair: 0x868e96, scale: 0.95 }); lady.position.set(0, 0, Z_COUNTER - 0.75); scene.add(lady);
{ const net = mesh(new THREE.SphereGeometry(0.55, 16, 8, 0, Math.PI * 2, 0, Math.PI * 0.45), toon(0xf1f3f5), { outline: 0.04 }); net.rotation.x = -0.25; lady.userData.head.add(net); }
// 行列
const line = [];
const cols = [0x4dabf7, 0xff8787, 0x69db7c, 0xffd43b, 0xb197fc, 0xffa94d, 0x63e6be, 0xf783ac, 0x748ffc];
const NQ = 17;
for (let i = 0; i < NQ; i++) {
  const p = makePerson({ shirt: i === 0 ? 0xf03e3e : cols[i % cols.length], pants: 0x343a40, hair: [0x2b2118, 0x5c3d2e, 0x1b1b22, 0xa0522d][i % 4], scale: 0.68 + hash(i) * 0.06 });
  p.userData.base = V((hash(i + 3) - 0.5) * 0.35, 0, i === 0 ? Z_FRONT : Z_FRONT + 1.3 + (i - 1) * 0.66);
  scene.add(p); line.push(p);
}
const loser = line[0];   // 先頭にいた奴（赤い服）
// 輪廻眼で見ている間は、人ごみ越しに紫に光って見える
const XRAY_OUT = new THREE.MeshBasicMaterial({ color: 0xb197fc, side: THREE.BackSide, depthTest: false });
const xr = [];
loser.traverse(o => { if (o.isMesh) xr.push([o, o.material, o.material === OUTLINE ? XRAY_OUT : (() => { const m = o.material.clone(); m.depthTest = false; if (m.emissive) m.emissive.set(0x4a1f8a); return m; })()]); });
function xray(on){ xr.forEach(([o, m0, m1]) => { o.material = on ? m1 : m0; o.renderOrder = on ? (m1 === XRAY_OUT ? 998 : 999) : 0; }); }
{ const m = new THREE.Mesh(new THREE.SphereGeometry(0.08, 12, 10), basic(0x5c1a1a)); m.scale.set(1, 1.3, 0.4); m.position.set(0, -0.2, 0.46); loser.userData.head.add(m); loser.userData.mouth = m; }

const toCam = p => camera.worldToLocal(p.clone());
const wp = V();
const setFov = f => { if (camera.fov !== f) { camera.fov = f; camera.updateProjectionMatrix(); } };

finish((t, id) => {
  setHand(arms.L, V(0, 0, 0), 'fist', [0, 0, 0], false); setHand(arms.R, V(0, 0, 0), 'fist', [0, 0, 0], false);
  held.visible = false; setFov(62);
  const swapped = t >= T.swap;
  // 行列の人たち（少しゆれる）
  line.forEach((p, i) => {
    p.position.copy(p.userData.base); p.rotation.y = Math.PI + Math.sin(t * 0.8 + i) * 0.15;
    p.userData.body.position.y = 0; p.userData.head.rotation.set(0, 0, 0);
    p.userData.arms[0].rotation.set(0, 0, -0.15); p.userData.arms[1].rotation.set(0, 0, 0.15);
  });
  lastOne.visible = !swapped || t < T.give;
  xray((id === 1 && t > T.zoom) || (id === 2 && t > T.lookBack + 0.15 && t < T.lookFwd + 0.2));
  if (swapped) {
    // 先頭の奴は最後尾（さっきの自分の場所）でパニック
    const k = prog(t, T.swap + 0.2, 0.3);
    loser.position.set(0, 0, Z_END + 0.2); loser.rotation.y = Math.PI + Math.sin(t * 9) * 0.5 * k;
    loser.userData.arms[0].rotation.z = -2.4 * k + Math.sin(t * 20) * 0.2 * k; loser.userData.arms[1].rotation.z = 2.4 * k - Math.sin(t * 20) * 0.2 * k;
    loser.userData.body.position.y = Math.abs(Math.sin(t * 12)) * 0.08 * k;
    // 追いかけてくる
    if (t > T.chase) {
      const c = eInOut(prog(t, T.chase, T.chidori - T.chase)), back = eOut(prog(t, T.chidori + 0.15, 0.5));
      loser.position.set(lerp(0, 1.6, c), 0, lerp(Z_END + 0.2, -6.4, c) + back * 0.9); loser.rotation.y = lerp(Math.PI, -0.4, Math.min(1, c * 3));
      loser.userData.body.position.y = Math.abs(Math.sin(t * 14)) * 0.08 * (1 - back);
      loser.userData.arms[0].rotation.z = lerp(-0.4, -1.6, back); loser.userData.arms[1].rotation.z = lerp(0.4, 1.6, back);
    }
  }
  lady.userData.arms[1].rotation.x = 0;
  if (id === 0) {
    // 最後尾から長い行列を見る（ため息で目線が下がる）
    const sg = Math.sin(prog(t, T.sigh, 0.9) * Math.PI);
    eye(V(0.55, 1.75, Z_END + 0.7), 0.06 + Math.sin(t * 0.6) * 0.03, -0.08 - 0.12 * sg, 0);
  } else if (id === 1) {
    // 輪廻眼でピントを合わせて先頭をロックオン
    const z = eInOut(prog(t, T.zoom, 0.5));
    setFov(lerp(62, 20, z));
    loser.getWorldPosition(wp); const tg = wp.clone().add(V(0, 0.9, 0)).sub(V(0.55, 1.75, Z_END + 0.7));
    const yaw = Math.atan2(-tg.x, -tg.z), pit = Math.atan2(tg.y, Math.hypot(tg.x, tg.z));
    eye(V(0.55, 1.75, Z_END + 0.7), lerp(0.06, yaw, z), lerp(-0.08, pit, z), 0);
    anchor('front', wp.clone().add(V(0, 0.9, 0)));
    // 先頭の奴にサンドイッチが渡されそう
    lady.userData.arms[1].rotation.x = -1.2 * eInOut(prog(t, 3.6, 0.8));
  } else if (id === 2) {
    // 最前列：サンドイッチを受け取る → 振り返って最後尾を見る
    const lb = eInOut(prog(t, T.lookBack, 0.45)) * (1 - eInOut(prog(t, T.lookFwd, 0.4)));
    setFov(lerp(62, 22, lb));
    const E = V(0, 1.75, Z_FRONT + 0.25);
    const tg = V(0, 1.2, Z_END).sub(E);
    eye(E, lerp(Math.sin(t) * 0.02, Math.PI, lb), lerp(-0.38, Math.atan2(tg.y, tg.z), lb), 0);
    lady.userData.arms[1].rotation.x = -1.3 * (1 - prog(t, T.give + 0.2, 0.3));
    // サンドイッチ：カウンター → 自分の手
    const gk = eInOut(prog(t, T.give, 0.35));
    lastOne.getWorldPosition(wp);
    const hp = toCam(wp).lerp(V(0.08, -0.25, -0.42), gk);
    if (t > T.give) { held.visible = true; held.position.copy(hp).add(V(0, 0.03, 0)); held.rotation.set(0.6, 0.3, 0); }
    if (t > T.give - 0.3) setHand(arms.R, hp.clone().add(V(0.02, -0.02, 0.03)), 'hold', [0.3, 0, 0.4]);
    loser.getWorldPosition(wp); anchor('loser', wp.add(V(0, 1.5, 0)));
  } else {
    // 歩き去る → 振り返って千鳥でけん制 → また歩く
    const wk = t - T.walk, tr = eInOut(prog(t, T.turn, 0.35)) * (1 - eInOut(prog(t, T.away, 0.4)));
    const walking = 1 - tr;
    const E = V(Math.min(1.2, wk * 0.45), 1.75 + Math.abs(Math.sin(wk * 7)) * 0.03 * walking, Z_FRONT + 0.4);
    eye(E, lerp(-Math.PI / 2 + Math.sin(wk * 3.5) * 0.02, -Math.PI + 0.25, tr), lerp(-0.06, -0.02, tr), 0);
    held.visible = true; held.position.set(-0.1, -0.27, -0.42); held.rotation.set(0.6, -0.3, 0);
    setHand(arms.L, V(-0.08, -0.3, -0.42), 'hold', [0.3, 0, -0.4]);
    const ck = eOut(prog(t, T.chidori - 0.15, 0.2)) * (1 - eIn(prog(t, T.away, 0.3)));
    if (ck > 0) { setHand(arms.R, V(0.14, lerp(-0.5, -0.12, ck), -0.42), 'open', [1.1, -0.3, 0.3]); anchor('hand', arms.R.hand); }
  }
});
