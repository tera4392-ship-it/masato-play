// マイクラ風ブロックキャラ(ドット絵テクスチャは自作)
import * as THREE from 'three';

export const PX = 0.06; // 1ドット = 6cm(身長32ドット=1.92m)

function tex(w, h, fn) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  const x = c.getContext('2d'); x.imageSmoothingEnabled = false; fn(x, w, h);
  const t = new THREE.CanvasTexture(c);
  t.magFilter = t.minFilter = THREE.NearestFilter; t.generateMipmaps = false; t.colorSpace = THREE.SRGBColorSpace;
  return t;
}
const dot = (x, c, xx, yy, w = 1, h = 1) => { x.fillStyle = c; x.fillRect(xx, yy, w, h); };
const noise = (x, w, h, base, amt, seed = 1) => { // 微妙なピクセルノイズで質感を出す
  for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) {
    const r = Math.sin((i * 12.9898 + j * 78.233 + seed * 37.7) * 1.7) * 43758.5453; const f = (r - Math.floor(r) - 0.5) * amt;
    const c = new THREE.Color(base); c.offsetHSL(0, 0, f); dot(x, '#' + c.getHexString(), i, j);
  }
};

// 面の順: left(+x) right(-x) top bottom front(+z) back(-z)
const FACES = ['left', 'right', 'top', 'bottom', 'front', 'back'];
function part(sw, sh, sd, paint, pivotTop = false, mats = []) {
  const dims = { left: [sd, sh], right: [sd, sh], top: [sw, sd], bottom: [sw, sd], front: [sw, sh], back: [sw, sh] };
  const m = FACES.map(f => { const [w, h] = dims[f]; const mm = new THREE.MeshLambertMaterial({ map: tex(w, h, (x) => paint(f, x, w, h)) }); mats.push(mm); return mm; });
  const g = new THREE.BoxGeometry(sw * PX, sh * PX, sd * PX);
  if (pivotTop) g.translate(0, -sh * PX / 2, 0);
  return new THREE.Mesh(g, m);
}

// ---------- 虎杖(モジュロ) ----------
const PINK = '#ec8aa0', PINK2 = '#d4708a', SKIN = '#f0c8a8', NAVY = '#1b2a8a', NAVY2 = '#16227a', RED = '#c0202e';
const yujiPaint = {
  head(f, x, w, h) {
    dot(x, SKIN, 0, 0, w, h);
    if (f === 'top') { noise(x, w, h, PINK, 0.12, 3); dot(x, '#101018', 1, 2); dot(x, '#101018', 4, 5); dot(x, '#101018', 6, 1); }
    else if (f === 'front') {
      noise(x, w, 2, PINK, 0.12, 4); dot(x, PINK, 0, 2); dot(x, PINK, 1, 2); dot(x, PINK2, 3, 2); dot(x, PINK, 4, 2); dot(x, PINK, 6, 2); dot(x, PINK, 7, 2);
      dot(x, '#2a1810', 1, 3, 2, 1); dot(x, '#2a1810', 5, 3, 2, 1); dot(x, '#2a1810', 3, 2); // 太い眉
      dot(x, '#ffffff', 1, 4, 2, 2); dot(x, '#ffffff', 5, 4, 2, 2);
      dot(x, '#6b3a1c', 2, 4, 1, 2); dot(x, '#6b3a1c', 5, 4, 1, 2); dot(x, '#1a0d06', 2, 5); dot(x, '#1a0d06', 5, 5);
      dot(x, '#b8806a', 3, 6, 2, 1); // 口
      dot(x, '#dfae92', 0, 5); dot(x, '#dfae92', 7, 5); // 頬の影(モジュロ=少し年齢を感じる)
    } else if (f === 'back') { noise(x, w, 6, PINK, 0.12, 5); }
    else if (f === 'left' || f === 'right') { noise(x, w, 3, PINK, 0.12, 6); dot(x, PINK, 0, 3); dot(x, PINK, w - 1, 3); dot(x, '#dfae92', 3, 4, 1, 2); }
  },
  body(f, x, w, h) {
    noise(x, w, h, NAVY, 0.08, 7);
    if (f === 'front') {
      dot(x, RED, 0, 0, w, 2); dot(x, SKIN, 3, 0, 2, 1); dot(x, RED, 2, 2, 1, 1); dot(x, RED, 5, 2, 1, 1);
      dot(x, '#e8c020', 3, 3); dot(x, '#e8c020', 4, 5); dot(x, '#101a60', 3, 4, 2, 8);
    } else if (f === 'back') { dot(x, RED, 0, 0, w, 2); }
    else dot(x, RED, 0, 0, w, 1);
  },
  arm(f, x, w, h) {
    noise(x, w, h, NAVY, 0.08, 8);
    dot(x, '#f4f4f4', 0, 9, w, 1); dot(x, RED, 0, 10, w, 1); dot(x, SKIN, 0, 11, w, 1);
    dot(x, RED, 0, 0, w, 1);
  },
  leg(f, x, w, h) { noise(x, w, h, NAVY2, 0.08, 9); dot(x, '#0c0c18', 0, 10, w, 2); },
};
// ---------- 宿儺 ----------
const SK = '#e8cab8', SK2 = '#d4a898', BK = '#101014', HAIR = '#a8403c', WH = '#f4f2ee';
const sukunaPaint = {
  head(f, x, w, h) {
    dot(x, SK, 0, 0, w, h);
    if (f === 'top') { noise(x, w, h, HAIR, 0.14, 10); }
    else if (f === 'front') {
      noise(x, w, 2, HAIR, 0.14, 11); dot(x, HAIR, 0, 2); dot(x, HAIR, 7, 2); dot(x, HAIR, 2, 2); dot(x, HAIR, 5, 2);
      dot(x, '#3a1010', 1, 3, 2, 1); dot(x, '#3a1010', 5, 3, 2, 1); dot(x, '#3a1010', 3, 3, 2, 0);
      dot(x, '#ffffff', 1, 4, 2, 1); dot(x, '#ffffff', 5, 4, 2, 1); dot(x, '#c01020', 2, 4); dot(x, '#c01020', 5, 4); // 目
      dot(x, '#ffffff', 1, 5); dot(x, '#ffffff', 6, 5); dot(x, '#c01020', 1, 5); dot(x, '#c01020', 6, 5); // 下の2つの目
      dot(x, BK, 0, 5); dot(x, BK, 7, 5); dot(x, BK, 0, 6); dot(x, BK, 7, 6); dot(x, BK, 3, 3); dot(x, BK, 4, 3); // 顔の紋様
      dot(x, '#7a2020', 2, 6, 4, 1); dot(x, WH, 2, 6); dot(x, WH, 3, 6); dot(x, WH, 4, 6); dot(x, WH, 5, 6); // にやり笑い
    } else if (f === 'back') { noise(x, w, 6, HAIR, 0.14, 12); }
    else { noise(x, w, 3, HAIR, 0.14, 13); dot(x, SK2, 3, 4, 1, 2); }
  },
  body(f, x, w, h) {
    dot(x, SK, 0, 0, w, h);
    if (f === 'front') {
      dot(x, SK2, 3, 1, 2, 4); dot(x, SK2, 1, 5, 6, 1); dot(x, SK2, 3, 6, 2, 5); dot(x, SK2, 1, 8, 6, 1);
      dot(x, BK, 0, 0, 2, 1); dot(x, BK, 6, 0, 2, 1); dot(x, BK, 1, 1); dot(x, BK, 6, 1); dot(x, BK, 2, 2); dot(x, BK, 5, 2); dot(x, BK, 3, 3); dot(x, BK, 4, 3); // 胸の紋様
      dot(x, WH, 0, 9, w, 3); dot(x, BK, 0, 9, w, 1); dot(x, '#c8c4bc', 2, 11, 1, 1); dot(x, '#c8c4bc', 5, 11, 1, 1); // 袴の帯
    } else if (f === 'back') { dot(x, SK2, 3, 2, 2, 7); dot(x, WH, 0, 9, w, 3); dot(x, BK, 0, 9, w, 1); }
    else { dot(x, WH, 0, 9, w, 3); }
  },
  arm(f, x, w, h) {
    dot(x, SK, 0, 0, w, h); dot(x, BK, 0, 3, w, 1); dot(x, BK, 0, 8, w, 1); dot(x, SK2, 1, 5, 2, 2);
  },
  leg(f, x, w, h) { dot(x, WH, 0, 0, w, h); dot(x, '#cfcbc2', 1, 2, 1, 7); dot(x, '#cfcbc2', 3, 3, 1, 6); dot(x, '#3a3a40', 0, 10, w, 2); },
};

export function makeChar(paint, scene) {
  const C = { mats: [] };
  const root = new THREE.Group(); C.root = root;
  const hips = new THREE.Group(); hips.position.y = 12 * PX; root.add(hips); C.hips = hips;
  const mk = (a, b, c, d, pt = false) => part(a, b, c, d, pt, C.mats);
  const body = mk(8, 12, 4, paint.body); body.position.y = 6 * PX; hips.add(body); C.body = body;
  C.torso = new THREE.Group(); hips.add(C.torso); // 腰を中心に傾く
  hips.remove(body); body.position.y = 6 * PX; C.torso.add(body);
  const head = mk(8, 8, 8, paint.head); head.position.y = 12 * PX + 4 * PX; C.torso.add(head); C.head = head;
  const headPivot = new THREE.Group(); headPivot.position.y = 12 * PX; C.torso.add(headPivot); C.headPivot = headPivot;
  C.torso.remove(head); head.position.y = 4 * PX; headPivot.add(head);
  const mkArm = (sx) => { const g = new THREE.Group(); g.position.set(sx * 6 * PX, 12 * PX, 0); const a = mk(4, 12, 4, paint.arm, true); g.add(a); C.torso.add(g); return g; };
  C.armL = mkArm(1); C.armR = mkArm(-1);
  const mkLeg = (sx) => { const g = new THREE.Group(); g.position.set(sx * 2 * PX, 0, 0); const l = mk(4, 12, 4, paint.leg, true); g.add(l); hips.add(g); return g; };
  C.legL = mkLeg(1); C.legR = mkLeg(-1);
  const sh = new THREE.Mesh(new THREE.CircleGeometry(0.55, 16), new THREE.MeshBasicMaterial({ color: 0, transparent: true, opacity: 0.4, depthWrite: false }));
  sh.rotation.x = -Math.PI / 2; sh.position.y = 0.02; root.add(sh); C.shadow = sh;
  scene.add(root); return C;
}
export const makeYuji = scene => makeChar(yujiPaint, scene);
// 宿儺の顔(参考画像): 赤い髪が額を覆い、目は4つ(主の目+その下の小さな目)、頬と顎に黒い紋様。口は描かない。
function sukunaFace(mask = false) {
  return tex(32, 32, (x0) => {
    const SKN = '#e4c8b8', SKS = '#c8a090', SKH = '#f0d8ca', HR = '#a8403c', HR2 = '#8a2e2c', HR3 = '#c25a52', EYEW = '#f6eeee', PUP = '#4a0610', BRW = '#6a2a24', MARK = '#101014', LID = '#2a0e10';
    const DARK = new Set([HR, HR2, HR3, PUP, BRW, MARK, LID]);
    const x = mask ? { fillRect: (a, b, c, d) => x0.fillRect(a, b, c, d), set fillStyle(c) { x0.fillStyle = DARK.has(c) ? '#000000' : '#30241e'; } } : x0;
    dot(x, SKN, 0, 0, 32, 32);
    // 自分から見て左の頬・目まわりの盛り上がり(縁に影・内側にハイライト)
    { const BUMP = ['#ad8c7e', '#a58476', '#b6978a', '#9d7c6e', '#c4a69a']; for (let j = 11; j < 27; j++) for (let i = (j > 23 ? 2 : 0); i < 15 - (j > 24 ? 3 : 0) + (j % 3 === 0 ? 1 : 0); i++) { const r = Math.abs(Math.sin((i * 3.7 + j * 9.1 + 5) * 127.1) * 43758.5453 % 1); dot(x, BUMP[r < 0.5 ? 0 : r < 0.68 ? 1 : r < 0.84 ? 2 : r < 0.93 ? 3 : 4], i, j); } dot(x, '#d8c4ba', 7, 14, 2, 1); dot(x, '#d8c4ba', 4, 19, 1, 3); dot(x, '#d8c4ba', 11, 25, 3, 1); }
    // 髪: 額を完全に覆うかたまり。下の縁は階段状で、左は高く、中央は低く、右の端は長く垂れる
    const edge = [9, 9, 9, 8, 8, 9, 9, 9, 10, 11, 12, 13, 13, 12, 12, 13, 13, 12, 12, 12, 11, 12, 12, 12, 12, 12, 12, 13, 14, 15, 15, 15];
    edge.forEach((e, cx) => dot(x, HR, cx, 0, 1, e));
    // 下の縁に、太く長いとげを並べる(幅3→2→1の三角形。長さはばらばら)
    const SP = [[1, 4], [4, 6], [7, 3], [10, 7], [13, 4], [16, 8], [19, 5], [22, 7], [25, 4], [28, 8], [30, 6]].map(([c, l]) => [c, l]);
    SP.forEach(([cx, len0]) => { const base = edge[cx] ?? 12; const len = Math.max(1, Math.min(len0, 15 - base)); for (let k = 0; k < len; k++) { const w = k < len * 0.4 ? 3 : (k < len * 0.75 ? 2 : 1); dot(x, HR, Math.max(0, cx - (w > 2 ? 1 : 0)), base + k, w, 1); } });
    for (let i = 1; i < 32; i += 4) { dot(x, HR2, i, 3 + (i % 3) * 2, 1, 4); dot(x, HR3, i + 2, 2 + (i % 4), 1, 2); }
    dot(x, HR2, 0, 0, 32, 1);
    // 眉と目: 参考画像の右側の眉と目を写し、左は左右反転
    // 参考: 横に長い太い眉の棒(右が外側)→ 内側で階段状に下へ折れる → 細いまぶたの線 → 内側に黒い瞳・外側に白目
    const side = (m) => { const X = (c) => (m ? 31 - c : c); const d = (c, r, w, h, col) => dot(x, col, m ? 32 - c - w : c, r, w, h);
      d(21, 15, 8, 2, BRW); d(19, 17, 5, 1, BRW); d(18, 18, 3, 2, BRW); d(17, 19, 2, 1, LID);   // 眉(棒+内側の折れ)
      d(21, 19, 8, 1, '#7a5256');                                                                 // まぶたの線
      d(23, 20, 4, 3, EYEW); d(27, 20, 1, 2, '#c8b8b4'); d(23, 23, 3, 1, '#bba4a0');              // 白目
      d(21, 20, 2, 3, PUP); d(21, 20, 1, 1, '#ffffff'); };                                        // 瞳(内側)
    side(false); side(true);
    // 下の小さな目
    dot(x, EYEW, 2, 25, 6, 2); dot(x, PUP, 4, 25, 2, 2); dot(x, EYEW, 24, 25, 6, 2); dot(x, PUP, 26, 25, 2, 2);
    // 頬・顎の黒い紋様
    for (const [px, py, w] of [[1, 28, 3], [3, 29, 3], [5, 30, 3], [26, 27, 3], [27, 28, 3], [28, 29, 3], [29, 30, 2]]) dot(x, MARK, px, py, w, 1);
    dot(x, MARK, 12, 28, 3, 4); dot(x, MARK, 10, 31, 2, 1); dot(x, MARK, 19, 28, 3, 3); dot(x, MARK, 21, 30, 3, 1);
  });
}
export function makeSukuna(scene) {
  const C = makeChar(sukunaPaint, scene);
  { const fm = C.head.material[4]; fm.map = sukunaFace(); fm.emissiveMap = sukunaFace(true); fm.emissive = new THREE.Color(0xffffff); fm.needsUpdate = true; }
  // 頭の上のギザギザ(参考の城壁のような毛先): 8x8の上面に、高さの違う小さな柱を並べる
  { const hm = new THREE.MeshLambertMaterial({ color: 0xa8403c, emissive: 0x2a0c0a }); C.mats.push(hm); const hm2 = new THREE.MeshLambertMaterial({ color: 0x8a2e2c, emissive: 0x200808 }); C.mats.push(hm2);
    for (let gx = 0; gx < 8; gx++) for (let gz = 0; gz < 8; gz++) { const edge = gx === 0 || gz === 0 || gx === 7 || gz === 7; const r = Math.abs(Math.sin((gx * 12.9 + gz * 78.2) * 3.1) * 43758.5453 % 1); if (!(edge ? r > 0.4 : r > 0.7)) continue; const h = (r > 0.8 ? 0.8 : r > 0.5 ? 0.55 : 0.35) * PX;
      const t = new THREE.Mesh(new THREE.BoxGeometry(PX * 0.98, h, PX * 0.98), r > 0.7 ? hm2 : hm); t.position.set((gx - 3.5) * PX, 4 * PX + h / 2, (gz - 3.5) * PX); C.head.add(t); } }
  return C;
}

// ポーズ: Rf/Lf=腕を前に上げる量, Rab/Lab=腕を横に開く量, lr/ll=脚を前に出す量
export function setPose(C, s) {
  const d = (k, v) => (s[k] ?? v);
  const legLen = 12 * PX;
  const lr = d('lr', 0), ll = d('ll', 0);
  C.root.position.set(d('x', 0), d('y', 0), d('z', 0));
  C.root.rotation.set(0, d('yaw', 0), 0);
  const ko = d('ko', 0);
  let hy = legLen * Math.cos(Math.max(Math.abs(lr), Math.abs(ll)));
  C.hips.position.y = hy;
  C.hips.rotation.set(d('flip', 0), d('spin', 0), d('roll', 0));
  C.torso.rotation.set(d('lean', 0), d('twist', 0), 0);
  C.headPivot.rotation.set(d('headP', 0), d('headY', 0), 0);
  C.armR.rotation.set(-d('Rf', 0.05), 0, -d('Rab', 0.1));
  C.armL.rotation.set(-d('Lf', 0.05), 0, d('Lab', 0.1));
  C.legR.rotation.x = -lr; C.legL.rotation.x = -ll;
  if (ko !== 0) { C.root.rotation.x = -ko * Math.PI / 2; C.root.position.y += Math.abs(ko) * 0.14; }
  C.root.visible = d('vis', true);
}
export function setTint(C, hex, amt) { // 煤で暗くする等
  const c = new THREE.Color(0xffffff).lerp(new THREE.Color(hex), amt);
  C.mats.forEach(m => m.color.copy(c));
}
export function worldOf(obj, off = [0, 0, 0]) { return obj.localToWorld(new THREE.Vector3(...off)); }

// ================= 乙骨憂太 =================
const OSKIN = '#f0cdb0', OHAIR = '#16161e', OWH = '#f2f2f6', ONAVY = '#1a2040';
const okkotsuPaint = {
  head(f, x, w, h) {
    dot(x, OSKIN, 0, 0, w, h);
    if (f === 'top') noise(x, w, h, OHAIR, 0.1, 21);
    else if (f === 'front') {
      noise(x, w, 2, OHAIR, 0.1, 22); dot(x, OHAIR, 0, 2, 2, 1); dot(x, OHAIR, 3, 2, 2, 1); dot(x, OHAIR, 6, 2, 2, 1); dot(x, OHAIR, 1, 3);
      dot(x, '#ffffff', 1, 4, 2, 2); dot(x, '#ffffff', 5, 4, 2, 2); dot(x, '#101018', 2, 4, 1, 2); dot(x, '#101018', 5, 4, 1, 2);
      dot(x, '#6a5a78', 1, 6, 2, 1); dot(x, '#6a5a78', 5, 6, 2, 1); // 目の下のくま
      dot(x, '#b8806a', 3, 6, 2, 1);
    } else if (f === 'back') noise(x, w, 6, OHAIR, 0.1, 23);
    else { noise(x, w, 3, OHAIR, 0.1, 24); dot(x, OHAIR, 0, 3); dot(x, OHAIR, w - 1, 3); dot(x, '#dfae92', 3, 4, 1, 2); }
  },
  body(f, x, w, h) {
    noise(x, w, h, OWH, 0.05, 25);
    if (f === 'front') { dot(x, '#2a2a38', 0, 0, w, 1); dot(x, OSKIN, 3, 0, 2, 1); dot(x, '#2a2a38', 3, 1, 2, 11); dot(x, '#d8b040', 2, 3); dot(x, '#d8b040', 5, 3); dot(x, '#d8b040', 2, 6); dot(x, '#d8b040', 5, 6); }
    else dot(x, '#2a2a38', 0, 0, w, 1);
  },
  arm(f, x, w, h) { noise(x, w, h, OWH, 0.05, 26); dot(x, '#2a2a38', 0, 8, w, 1); dot(x, OSKIN, 0, 11, w, 1); },
  leg(f, x, w, h) { noise(x, w, h, ONAVY, 0.06, 27); dot(x, '#0c0c14', 0, 10, w, 2); },
};
export function makeOkkotsu(scene) {
  const C = makeChar(okkotsuPaint, scene);
  const sw = new THREE.Group(); C.armR.add(sw); sw.position.y = -12 * PX;
  const add = (w, h, d, y, col, basic) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), basic ? new THREE.MeshBasicMaterial({ color: col, toneMapped: false }) : new THREE.MeshLambertMaterial({ color: col })); m.position.y = y; sw.add(m); };
  add(0.07, 0.3, 0.07, -0.05, 0x101018); add(0.22, 0.05, 0.1, -0.22, 0xd8b040); add(0.06, 1.15, 0.025, -0.82, 0xe8f0ff, true);
  C.sword = sw; return C;
}
// ================= 鹿紫雲一 =================
const KHAIR = '#62e8d8', KHAIR2 = '#3ab8b2', KWH = '#f4f4f0';
const kashimoPaint = {
  head(f, x, w, h) {
    dot(x, '#eec8aa', 0, 0, w, h);
    if (f === 'top') noise(x, w, h, KHAIR, 0.12, 31);
    else if (f === 'front') {
      noise(x, w, 2, KHAIR, 0.12, 32); dot(x, KHAIR2, 0, 2); dot(x, KHAIR2, 7, 2); dot(x, KHAIR, 2, 2); dot(x, KHAIR, 5, 2); dot(x, KHAIR2, 3, 2);
      dot(x, '#1a3a44', 1, 3, 2, 1); dot(x, '#1a3a44', 5, 3, 2, 1);
      dot(x, '#ffffff', 1, 4, 2, 2); dot(x, '#ffffff', 5, 4, 2, 2); dot(x, '#30b8c8', 2, 4, 1, 2); dot(x, '#30b8c8', 5, 4, 1, 2); dot(x, '#0a2030', 2, 5); dot(x, '#0a2030', 5, 5);
      dot(x, '#ffd83a', 0, 5); dot(x, '#ffd83a', 0, 6); dot(x, '#ffd83a', 7, 5); dot(x, '#ffd83a', 7, 6); // 頬の雷模様
      dot(x, '#a8706a', 2, 6, 4, 1);
    } else if (f === 'back') noise(x, w, 6, KHAIR, 0.12, 33);
    else { noise(x, w, 3, KHAIR, 0.12, 34); dot(x, '#dfae92', 3, 4, 1, 2); }
  },
  body(f, x, w, h) {
    noise(x, w, h, KWH, 0.05, 35);
    if (f === 'front') { dot(x, '#c8c8c0', 3, 0, 2, 12); dot(x, '#ffb030', 1, 3, 1, 3); dot(x, '#ffb030', 6, 5, 1, 3); dot(x, '#3a3a40', 0, 9, w, 1); }
  },
  arm(f, x, w, h) { noise(x, w, h, KWH, 0.05, 36); dot(x, '#ffb030', 0, 4, w, 1); dot(x, '#eec8aa', 0, 11, w, 1); },
  leg(f, x, w, h) { noise(x, w, h, '#e6e6e8', 0.05, 37); dot(x, '#2a2a30', 0, 10, w, 2); },
};
export function makeKashimo(scene) {
  const C = makeChar(kashimoPaint, scene);
  const hm = new THREE.MeshLambertMaterial({ color: 0x62e8d8 }); C.mats.push(hm);
  for (const sx of [-1, 1]) { const m = new THREE.Mesh(new THREE.BoxGeometry(2 * PX, 3 * PX, 2 * PX), hm); m.position.set(sx * 2.6 * PX, 4 * PX + 8 * PX / 2 + 1.5 * PX, -0.5 * PX); m.rotation.z = -sx * 0.3; C.head.add(m); }
  return C;
}
// ================= リカ(参考画像に合わせた造形) =================
// 骨ばった頭+赤い口と長い牙 / 後頭部に放射状に伸びる白い腕の冠 / 肋骨の胴 / 長く太い腕と爪の大きな手 / 脚はなく黒い尾
const LAV = '#dcd8ea', LAV2 = '#b8b3cc', GRY = '#8f8aa6', BLK = '#14141a';
const lmCache = {};
const lm = hex => (lmCache[hex] ??= new THREE.MeshLambertMaterial({ color: hex, emissive: new THREE.Color(hex).multiplyScalar(hex === '#14141a' || hex === '#1c1c24' ? 0.05 : 0.6) }));
export function makeRika(scene) {
  const R = { mats: [] }; const root = new THREE.Group(); R.root = root;
  const solid = (w, h, d, col, pivotTop = false) => { const g = new THREE.BoxGeometry(w * PX, h * PX, d * PX); if (pivotTop) g.translate(0, -h * PX / 2, 0); return new THREE.Mesh(g, lm(col)); };
  const mk = (a, b, c, d, pt = false) => part(a, b, c, d, pt, R.mats);
  // --- 黒い尾(脚の代わり) ---
  const tail = new THREE.Group(); tail.position.y = 26 * PX; root.add(tail); R.tail = [];
  for (let i = 0; i < 9; i++) {
    const g = new THREE.Group(); const seg = solid(6 - 0.55 * i, 3.4, 4.4 - 0.4 * i, i % 2 ? '#1c1c24' : BLK); seg.position.y = -1.7 * PX; g.add(seg);
    g.position.set(0, -i * 3 * PX, -(i * i) * 0.18 * PX); tail.add(g); R.tail.push(g);
  }
  // --- 腰・胴(肋骨) ---
  const waist = solid(6, 6, 4, GRY); waist.position.y = 29 * PX; root.add(waist);
  const ribs = (f, x, w, h) => {
    x.fillStyle = LAV; x.fillRect(0, 0, w, h);
    if (f === 'front') { for (let r = 1; r < h; r += 2) { x.fillStyle = LAV2; x.fillRect(1, r, w - 2, 1); } x.fillStyle = GRY; x.fillRect(Math.floor(w / 2) - 1, 0, 2, h); x.fillStyle = BLK; x.fillRect(0, 0, w, 1); }
    else if (f === 'back') { x.fillStyle = LAV2; for (let r = 1; r < h; r += 3) x.fillRect(2, r, w - 4, 1); x.fillStyle = GRY; x.fillRect(Math.floor(w / 2) - 1, 0, 2, h); }
    else { x.fillStyle = LAV2; x.fillRect(0, h - 3, w, 3); }
  };
  const torso = mk(10, 12, 5, ribs); torso.position.y = 38 * PX; root.add(torso); R.torso = torso;
  // --- 頭: 上顎+可動の下顎 ---
  const hp = new THREE.Group(); hp.position.y = 46 * PX; root.add(hp); R.headPivot = hp;
  const upper = mk(8, 4, 8, (f, x, w, h) => {
    x.fillStyle = LAV; x.fillRect(0, 0, w, h);
    if (f === 'front') { x.fillStyle = BLK; x.fillRect(1, 1, 1, 1); x.fillRect(6, 1, 1, 1); x.fillRect(0, 0, w, 1); // 目と眉
      x.fillStyle = '#8a0a1c'; x.fillRect(0, 2, w, 2); for (let i = 0; i < 8; i++) { x.fillStyle = '#fff'; x.fillRect(i, 2, 1, i % 2 ? 2 : 1); } }
    else if (f === 'bottom') { x.fillStyle = '#8a0a1c'; x.fillRect(0, 0, w, h); for (let i = 0; i < 8; i += 2) { x.fillStyle = '#fff'; x.fillRect(i, 0, 1, 2); } }
    else if (f === 'top') { x.fillStyle = LAV2; x.fillRect(3, 0, 2, h); }
  });
  upper.position.set(0, 2 * PX, 0); hp.add(upper); R.head = upper;
  const jaw = new THREE.Group(); jaw.position.set(0, 0, -4 * PX); hp.add(jaw); R.jaw = jaw;
  const low = mk(8, 3, 8, (f, x, w, h) => {
    x.fillStyle = LAV; x.fillRect(0, 0, w, h);
    if (f === 'top') { x.fillStyle = '#c01428'; x.fillRect(0, 0, w, h); x.fillStyle = '#7a0a16'; x.fillRect(2, 2, 4, 4); for (let i = 1; i < 8; i += 2) { x.fillStyle = '#fff'; x.fillRect(i, h - 1, 1, 1); x.fillRect(i, 0, 1, 1); } }
    else if (f === 'front') { x.fillStyle = '#8a0a1c'; x.fillRect(0, 0, w, 1); for (let i = 0; i < 8; i++) { x.fillStyle = '#fff'; x.fillRect(i, 0, 1, i % 2 ? 1 : 2); } }
  });
  low.position.set(0, -1.5 * PX, 4 * PX); jaw.add(low);
  for (const fx of [-3.2, -1.1, 1.1, 3.2]) { const fu = solid(1.0, 3.4, 1.0, '#fffdf5'); fu.position.set(fx * PX, -1.7 * PX + 0.2 * PX, 8.1 * PX); hp.add(fu); }
  for (const fx of [-2.2, 0, 2.2]) { const fl = solid(1.0, 3.0, 1.0, '#fffdf5'); fl.position.set(fx * PX, 1.2 * PX, 7.6 * PX); jaw.add(fl); }
  // --- 後頭部に放射状に伸びる白い腕の冠 ---
  const mane = new THREE.Group(); mane.position.set(0, 44 * PX, -2.5 * PX); mane.rotation.x = -0.3; root.add(mane); R.mane = mane;
  for (let i = 0; i < 11; i++) {
    const th = ((i - 5) / 5) * 1.35; let phi = th; let cx = 0, cy = 0; const sgn = Math.sign(th) || 1;
    for (let j = 0; j < 5; j++) { const L = 5.2, wd = 4.4 - 0.6 * j; const dx = Math.sin(phi), dy = Math.cos(phi);
      const seg = solid(wd, L, wd * 0.8, j % 2 ? LAV2 : LAV); seg.position.set((cx + dx * L / 2) * PX, (cy + dy * L / 2) * PX, -(Math.abs(th)) * 0.8 * PX); seg.rotation.z = -phi; mane.add(seg);
      cx += dx * L; cy += dy * L; phi += sgn * 0.2; if (j === 4) { const tip = solid(2.4, 2.4, 2.4, BLK); tip.position.set(cx * PX, cy * PX, -(Math.abs(th)) * 0.8 * PX); mane.add(tip); } }
  }
  // --- 腕(長く太い) ---
  const mkArm = sx => {
    const sh = new THREE.Group(); sh.position.set(sx * 8 * PX, 42 * PX, 0); root.add(sh);
    const pad = solid(7, 4, 7, LAV2); pad.position.y = 1.5 * PX; sh.add(pad);
    const up = solid(5, 14, 5, LAV, true); sh.add(up); for (const yy of [-4, -9]) { const b = solid(5.3, 0.8, 5.3, LAV2); b.position.y = yy * PX; sh.add(b); }
    const el = new THREE.Group(); el.position.y = -14 * PX; sh.add(el);
    const fo = solid(4.6, 14, 4.6, LAV, true); el.add(fo);
    const hand = new THREE.Group(); hand.position.y = -14 * PX; el.add(hand);
    const palm = solid(6.4, 5, 2.6, LAV2); palm.position.y = -2.5 * PX; hand.add(palm);
    for (let k = 0; k < 5; k++) { const fg = new THREE.Group(); fg.position.set((-2.5 + k * 1.25) * PX, -5 * PX, 0); fg.rotation.x = -0.25 - (k === 0 || k === 4 ? 0.2 : 0); hand.add(fg);
      const f1 = solid(1.1, 7, 1.1, LAV, true); fg.add(f1); const f2 = solid(0.9, 3, 0.9, BLK, true); f2.position.y = -7 * PX; fg.add(f2); }
    return { sh, el };
  };
  const aL = mkArm(1), aR = mkArm(-1); R.armL = aL.sh; R.elL = aL.el; R.armR = aR.sh; R.elR = aR.el;
  // --- 完全顕現: 光輪と鎖 ---
  const full = new THREE.Group(); full.visible = false; root.add(full); R.full = full;
  const halo = new THREE.Mesh(new THREE.TorusGeometry(0.85, 0.06, 6, 28), new THREE.MeshBasicMaterial({ color: 0xffb0d8, toneMapped: false })); halo.position.set(0, 50 * PX, -7 * PX); full.add(halo); R.halo = halo;
  const chm = lm(0x3a3a44);
  for (let i = 0; i < 16; i++) { const c = new THREE.Mesh(BOXG, chm); c.scale.setScalar(0.14); c.position.set(Math.sin(i * 0.9) * 0.45 + (i % 2 ? 0.75 : -0.75), 2.0 - i * 0.17, -0.3 + Math.cos(i) * 0.1); full.add(c); }
  root.traverse(o => { if (o.isMesh && Array.isArray(o.material)) o.material = o.material.map(mm => new THREE.MeshBasicMaterial({ map: mm.map })); }); hp.scale.setScalar(1.3);
  scene.add(root); return R;
}
const BOXG = new THREE.BoxGeometry(1, 1, 1);
export function setRika(R, s) {
  const d = (k, v) => (s[k] ?? v);
  R.root.position.set(d('x', 0), d('y', 0), d('z', 0)); R.root.rotation.set(d('lean', 0), d('yaw', 0), 0); R.root.scale.setScalar(d('sc', 1.6));
  R.headPivot.rotation.set(d('headP', 0), 0, 0);
  const Rf = d('Rf', 0.1), Lf = d('Lf', 0.1);
  R.armR.rotation.set(-Rf, 0, -d('Rab', 0.35)); R.armL.rotation.set(-Lf, 0, d('Lab', 0.35));
  R.elR.rotation.x = -(0.15 + 0.5 * (1 - clamp01(Rf / 1.5))); R.elL.rotation.x = -(0.15 + 0.5 * (1 - clamp01(Lf / 1.5)));
  R.jaw.rotation.x = d('jaw', 0.3);
  const tw = d('tw', 0); R.tail.forEach((g, i) => { g.rotation.y = Math.sin(tw * 2 + i * 0.5) * 0.12 * (i / 4); });
  R.mane.children.forEach((m, i) => { m.position.x += 0; }); R.mane.rotation.z = Math.sin(tw * 1.2) * 0.03;
  R.full.visible = !!d('full', false); R.root.visible = d('vis', true);
}
const clamp01 = x => Math.min(1, Math.max(0, x));

// ================= 五条悟(社長のスキン画像を再現: 白い冠の髪+黒い目隠し+暗い青紫の高襟ジャケット) =================
const GSKIN = '#fefff4', GSKIN2 = '#f3f4e4';
const mottle = (x, w, h, pal, seed, vert = 0.55) => { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) { const r = rnd2(i * 3.7 + seed) * vert + rnd2(i * 7.3 + j * 13.1 + seed * 1.7) * (1 - vert); dot(x, pal[Math.min(pal.length - 1, Math.floor(r * pal.length))], i, j); } };
const rnd2 = s => { const v = Math.sin(s * 127.1 + 311.7) * 43758.5453; return v - Math.floor(v); };
const PURP = ['#1c1830', '#241f3a', '#2f2744', '#3b3150', '#4a3d66', '#5a4a7c', '#6a5a8a'];
const HAIRP = ['#8f8da0', '#a9a7b8', '#c4c2d2', '#d8d8e6', '#e8e8f4'];
const BLINDP = ['#1a1a20', '#22222a', '#2a2a32', '#33333c'];
const gojoPaint = {
  head(f, x, w, h) {
    dot(x, GSKIN, 0, 0, w, h);
    if (f === 'top') { mottle(x, w, h, HAIRP, 61, 0.2); }
    else if (f === 'front') {
      mottle(x, w, 2, HAIRP, 62, 0.6); dot(x, '#e8e8f4', 1, 0); dot(x, '#e8e8f4', 3, 0); dot(x, '#e8e8f4', 4, 0); dot(x, '#e8e8f4', 6, 0); dot(x, '#8f8da0', 2, 0); dot(x, '#8f8da0', 5, 0);
      mottle(x, w, 1, HAIRP.slice(0, 3), 63, 0.3); x.fillStyle = '#a9a7b8'; x.fillRect(0, 2, w, 1); dot(x, '#c4c2d2', 3, 2, 2, 1);
      mottle(x, w, 3, BLINDP, 64, 0.3); // 目隠し(上段から3行目を上書き)
      x.save(); x.restore();
      for (let j = 3; j < 6; j++) for (let i = 0; i < w; i++) dot(x, BLINDP[Math.floor(rnd2(i * 5.1 + j * 9.7 + 64) * 4)], i, j);
      dot(x, GSKIN, 0, 6, w, 2); dot(x, GSKIN2, 0, 7, w, 1); dot(x, '#e2dcc4', 3, 7, 2, 1); dot(x, GSKIN2, 3, 6); dot(x, GSKIN2, 4, 6);
    } else if (f === 'back') { mottle(x, w, 6, HAIRP, 65, 0.5); for (let j = 3; j < 6; j++) for (let i = 0; i < w; i++) dot(x, BLINDP[Math.floor(rnd2(i * 5.1 + j * 9.7 + 66) * 4)], i, j); dot(x, GSKIN, 0, 6, w, 2); dot(x, GSKIN2, 0, 7, w, 1); }
    else { mottle(x, w, 3, HAIRP, 67, 0.3); for (let j = 3; j < 6; j++) for (let i = 0; i < w; i++) dot(x, BLINDP[Math.floor(rnd2(i * 5.1 + j * 9.7 + 68) * 4)], i, j); dot(x, GSKIN, 0, 6, w, 2); dot(x, GSKIN2, 0, 7, w, 1); dot(x, GSKIN2, 3, 6, 2, 1); }
  },
  body(f, x, w, h) {
    mottle(x, w, h, PURP, 71, 0.5);
    if (f === 'front') { dot(x, '#1c1830', 0, 0, w, 2); dot(x, '#2f2744', 1, 1, w - 2, 1); dot(x, '#15122a', 3, 1, 1, 11); dot(x, '#7a6a9a', 4, 2, 1, 10); dot(x, '#15122a', 0, 11, w, 1); }
    else if (f === 'back') { dot(x, '#1c1830', 0, 0, w, 2); }
    else { dot(x, '#1c1830', 0, 0, w, 1); }
  },
  arm(f, x, w, h) { mottle(x, w, h, PURP, 72, 0.6); dot(x, '#1c1830', 0, 0, w, 1); dot(x, '#15122a', 0, 10, w, 1); dot(x, GSKIN, 0, 11, w, 1); dot(x, GSKIN2, 0, 11, 1, 1); },
  leg(f, x, w, h) { mottle(x, w, h, PURP, 73, 0.6); dot(x, '#15122a', 0, 10, w, 2); dot(x, '#1e1a28', 0, 11, w, 1); },
};
export function makeGojo(scene) {
  const C = makeChar(gojoPaint, scene);
  // 髪(参考画像を完全再現): 頭の上3段を覆う、天面が平らな四角い白い板。天面の縁に小さな突起(スタッド)が並ぶ。下の縁は階段状にギザギザで、その下に黒い目隠しが見える。
  const HP = ['#fbf6ff', '#f7f1fd', '#f2eafb', '#ffffff'];
  const STEP = [0, 2, 3, 6]; // 下の縁で髪が欠ける列(階段状)
  const hairPaint = (f, x, w, h) => { mottle(x, w, h, HP, 81, 0.1); if (f !== 'top' && f !== 'bottom') STEP.forEach(c => x.clearRect(c % w, h - 1, 1, 1)); if (f === 'front') x.clearRect(5, h - 1, 1, 1); };
  const hmats = []; const slab = part(9, 3, 9, hairPaint, false, hmats); slab.scale.y = 1.12; slab.position.set(0, 2.62 * PX, 0); C.head.add(slab);
  hmats.forEach(m => { m.alphaTest = 0.5; m.emissive.set(0xd2cee0); });
  const sm = new THREE.MeshLambertMaterial({ color: 0xfbf6ff, emissive: 0xd2cee0 }); C.mats.push(sm);
  [[-3.3, -3.1, 1.0], [-1.4, -3.5, 1.0], [0.5, -3.7, 1.7], [2.5, -3.2, 1.0], [3.6, -1.4, 1.0], [-3.6, -0.7, 1.0], [3.4, 1.6, 1.0]].forEach(([x, z, hgt]) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(1.7 * PX, hgt * PX, 1.7 * PX), sm); m.position.set(x * PX, (4.3 + hgt / 2 - 0.05) * PX, z * PX); C.head.add(m); });
  C.mats.slice(0, -1).forEach((m, i) => m.emissive.set(i >= 6 && i < 12 ? 0x12101a : 0x30264a));
  // 肌(顔の下側・手首)だけを光らせて、夜でも淡いクリーム色に見せる(髪・目隠し・服はそのまま)
  const DIM = { left: [8, 8], right: [8, 8], top: [8, 8], bottom: [8, 8], front: [8, 8], back: [8, 8] };
  FACES.forEach((f, k) => { const m = C.mats[6 + k]; if (f === 'top' || f === 'bottom') return; m.emissive.set(0xffffff); m.emissiveMap = tex(8, 8, (x) => { x.fillStyle = '#12101a'; x.fillRect(0, 0, 8, 8); x.fillStyle = '#cbcbb8'; x.fillRect(0, 6, 8, 2); }); });
  [12, 18].forEach(base => FACES.forEach((f, k) => { const m = C.mats[base + k]; if (f === 'top' || f === 'bottom') return; const dw = (f === 'front' || f === 'back') ? 4 : 4; m.emissive.set(0xffffff); m.emissiveMap = tex(dw, 12, (x) => { x.fillStyle = '#30264a'; x.fillRect(0, 0, dw, 12); x.fillStyle = '#cbcbb8'; x.fillRect(0, 11, dw, 1); }); }));
  C.paint = gojoPaint; return C;
}
// 腕だけの別体(切断された腕など)
export function makeLimb(scene, paint) { const mats = []; const m = part(4, 12, 4, paint.arm, true, mats); m.visible = false; scene.add(m); return m; }
// 虎杖の白目
export function addWhiteEyes(C) {
  const g = new THREE.Group(); const m = new THREE.MeshBasicMaterial({ color: 0xffffff });
  for (const sx of [-1, 1]) { const b = new THREE.Mesh(new THREE.BoxGeometry(2.2 * PX, 2.2 * PX, 0.5 * PX), m); b.position.set(sx * 2 * PX, 0, 4.3 * PX); g.add(b); }
  g.visible = false; C.head.add(g); C.whiteEyes = g;
}
// 証印用の指ブロック(接写カット専用)
export function addHands(C) {
  const mk = (sx) => {
    const grp = new THREE.Group(); grp.position.y = -12 * PX; grp.visible = false; grp.scale.setScalar(1.9);
    const skin = new THREE.MeshLambertMaterial({ color: 0xfefff4, emissive: 0x6a6a58 }); const box = (w, h, d) => { const m = new THREE.Mesh(new THREE.BoxGeometry(w * PX, h * PX, d * PX), skin); return m; };
    const palm = box(3.8, 3.2, 2.4); palm.position.y = -1.6 * PX; grp.add(palm);
    const fingers = []; for (let i = 0; i < 4; i++) { const f = new THREE.Group(); f.position.set((-1.4 + i * 0.95) * PX, -3.2 * PX, 0); const b = box(1.0, 4.6, 1.0); b.position.y = -2.3 * PX; f.add(b); grp.add(f); fingers.push(f); }
    const th = new THREE.Group(); th.position.set(sx * 1.8 * PX, -1.2 * PX, 0.4 * PX); const tb = box(0.9, 3, 0.9); tb.position.y = -1.5 * PX; th.add(tb); grp.add(th);
    const glow = new THREE.Mesh(new THREE.SphereGeometry(0.055, 10, 8), new THREE.MeshBasicMaterial({ color: 0xaee8ff, toneMapped: false })); glow.visible = false; grp.add(glow);
    grp.userData = { palm, fingers, th, glow }; return grp;
  };
  C.handR = mk(-1); C.armR.add(C.handR); C.handL = mk(1); C.armL.add(C.handL);
}
export function setHand(G, pose, t = 0, u = 1) {
  if (!G) return; const { fingers, th, glow } = G.userData; G.visible = pose !== 'none'; if (!G.visible) return;
  fingers.forEach(f => { f.rotation.set(0, 0, 0); f.children[0].scale.set(1, 1, 1); f.position.z = 0; });
  th.rotation.set(0, 0, 0); glow.visible = false; G.rotation.set(0, 0, 0);
  if (pose === 'cross') { // 人差し指と中指を交差させて立てる
    G.rotation.x = -PI2; fingers[0].rotation.z = -0.25 + 0.57 * u; fingers[1].rotation.z = 0.25 - 0.57 * u; fingers[0].children[0].scale.y = 1.25; fingers[1].children[0].scale.y = 1.25;
    fingers[0].position.z = -0.25 * PX; fingers[1].position.z = 0.25 * PX;
    fingers[2].rotation.x = 1.5; fingers[3].rotation.x = 1.5; fingers[2].children[0].scale.y = 0.5; fingers[3].children[0].scale.y = 0.5; th.rotation.x = 1.2;
    glow.visible = u > 0.95; glow.position.set(0, -7.5 * PX, 0); glow.scale.setScalar(1 + 0.15 * Math.sin(t * 25));
  } else if (pose === 'cup') { G.rotation.x = -0.2; fingers.forEach((f, i) => { f.rotation.x = -0.3; }); th.rotation.z = 0.5; }
  else if (pose === 'fist') { fingers.forEach(f => { f.rotation.x = 1.6; f.children[0].scale.y = 0.55; }); th.rotation.x = 0; th.children[0].scale.y = 1.2; G.rotation.x = -0.4; }
  else if (pose === 'open') { fingers.forEach((f, i) => { f.rotation.z = (i - 1.5) * 0.18; }); th.rotation.z = 0.7; }
}
const PI2 = Math.PI / 2;
// 天逆鉾
export function makeSpear(scene) {
  const g = new THREE.Group(); const dark = new THREE.MeshLambertMaterial({ color: 0x3a3a46, emissive: 0x15151c }), gold = new THREE.MeshLambertMaterial({ color: 0xc8a850, emissive: 0x3a2a10 }), blade = new THREE.MeshBasicMaterial({ color: 0xe4f0ff, toneMapped: false });
  const add = (w, h, d, y, m) => { const b = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), m); b.position.y = y; g.add(b); return b; };
  add(0.07, 1.8, 0.07, 0.2, dark); add(0.11, 0.5, 0.11, -0.45, new THREE.MeshLambertMaterial({ color: 0x6a2a2a })); add(0.34, 0.07, 0.14, 1.18, gold);
  add(0.16, 0.9, 0.04, 1.68, blade); add(0.07, 0.4, 0.04, 1.3, blade).position.x = 0.14; add(0.07, 0.4, 0.04, 1.3, blade).position.x = -0.14; add(0.08, 0.3, 0.04, 2.25, blade);
  g.visible = false; scene.add(g); return g;
}

// ================= 伏黒恵(黒いツンツン髪・紺の制服・白い袖口と足元) =================
const MSK = '#f2cdb0', MSK2 = '#dca98a', MHAIR = '#14141c', MNAVY = '#1c2442', MNAVY2 = '#242c4e';
const megumiPaint = {
  head(f, x, w, h) {
    dot(x, MSK, 0, 0, w, h);
    if (f === 'top') noise(x, w, h, MHAIR, 0.08, 51);
    else if (f === 'front') {
      noise(x, w, 3, MHAIR, 0.08, 52); dot(x, MHAIR, 0, 3); dot(x, MHAIR, 7, 3); dot(x, MHAIR, 1, 2); dot(x, MHAIR, 3, 2); dot(x, MHAIR, 4, 2); dot(x, MHAIR, 6, 2);
      dot(x, '#101018', 1, 3, 2, 1); dot(x, '#101018', 5, 3, 2, 1); // 鋭い眉
      dot(x, '#ffffff', 1, 4, 2, 1); dot(x, '#ffffff', 5, 4, 2, 1); dot(x, '#2a5060', 2, 4); dot(x, '#2a5060', 5, 4); dot(x, '#06101a', 2, 5); dot(x, '#06101a', 5, 5);
      dot(x, MSK2, 1, 5); dot(x, MSK2, 6, 5); dot(x, '#d8a888', 3, 5, 2, 1); dot(x, '#9a5a4a', 3, 6, 2, 1);
    } else if (f === 'back') noise(x, w, h, MHAIR, 0.08, 53);
    else { noise(x, w, 4, MHAIR, 0.08, 54); dot(x, MHAIR, 0, 4); dot(x, MHAIR, 1, 4); dot(x, MSK2, 3, 5, 1, 2); }
  },
  body(f, x, w, h) { noise(x, w, h, MNAVY, 0.06, 55);
    if (f === 'front') { dot(x, '#10142a', 0, 0, w, 2); dot(x, '#f0f0f6', 3, 0, 2, 1); dot(x, '#d8b848', 3, 3); dot(x, '#d8b848', 3, 5); dot(x, '#d8b848', 3, 7); dot(x, '#d8b848', 3, 9); dot(x, '#0a0e1e', 4, 2, 1, 10); }
    else dot(x, '#10142a', 0, 0, w, 2); },
  arm(f, x, w, h) { noise(x, w, h, MNAVY, 0.06, 56); dot(x, '#f0f0f6', 0, 8, w, 2); dot(x, '#c8c8d4', 0, 9, w, 1); dot(x, MSK, 0, 10, w, 2); dot(x, '#10142a', 0, 0, w, 1); },
  leg(f, x, w, h) { noise(x, w, h, MNAVY2, 0.06, 57); dot(x, '#0a0e1e', 2, 3, 1, 6); dot(x, '#f0f0f6', 0, 9, w, 3); dot(x, '#c8c8d4', 0, 9, w, 1); },
};
export function makeMegumi(scene) {
  const C = makeChar(megumiPaint, scene); const hm = new THREE.MeshLambertMaterial({ color: 0x14141c }); C.mats.push(hm);
  [[-3.4, 0.2, -0.4, 0.9], [-2.6, 1.4, -1.2, 0.55], [-1.2, 2.0, -2, 0.25], [0.2, 2.3, -2.4, -0.05], [1.6, 2.1, -1.6, -0.35], [2.8, 1.4, -0.6, -0.6], [3.5, 0.4, 0.8, -0.95], [-3.4, 0.6, 1.4, 0.9], [-1.8, 1.8, 1.6, 0.4], [0.4, 2.2, 1.9, 0], [2.0, 1.8, 1.4, -0.4], [0, 1.4, -3.6, 0], [-3.6, -0.6, -1.2, 1.1], [3.6, -0.6, -1.0, -1.1]]
    .forEach(([x, y, z, rz], i) => { const sp = new THREE.Mesh(new THREE.ConeGeometry(0.95 * PX * 4 / 4, (3.8 + (i % 3) * 0.7) * PX, 4), hm); sp.position.set(x * PX, (4 + y + 1.2) * PX, z * PX); sp.rotation.set(z > 0 ? 0.35 : -0.35, 0.7, rz); C.head.add(sp); });
  return C;
}
// ================= 伏黒甚爾(黒い髪・褐色の腕・白いズボン・暗い紫の肩布・口元の傷) =================
const TSK = '#ecd0c0', TSK2 = '#cfa898', THAIR = '#0e121e';
const tojiPaint = {
  head(f, x, w, h) {
    dot(x, TSK, 0, 0, w, h);
    if (f === 'top') noise(x, w, h, THAIR, 0.08, 61);
    else if (f === 'front') {
      noise(x, w, 3, THAIR, 0.08, 62); dot(x, THAIR, 0, 3); dot(x, THAIR, 7, 3); dot(x, THAIR, 2, 3); dot(x, THAIR, 4, 3); dot(x, THAIR, 5, 3);
      dot(x, '#101014', 0, 3); dot(x, '#101014', 1, 3, 2, 1); dot(x, '#101014', 5, 3, 2, 1); // 太く下がった眉
      dot(x, '#ffffff', 1, 4, 2, 1); dot(x, '#ffffff', 5, 4, 2, 1); dot(x, '#2a3a2a', 2, 4); dot(x, '#2a3a2a', 5, 4); dot(x, TSK2, 1, 5, 2, 1); dot(x, TSK2, 5, 5, 2, 1);
      dot(x, TSK2, 3, 5, 2, 1); dot(x, '#8a4a3a', 3, 6, 2, 1); dot(x, '#d86a6a', 5, 6); dot(x, '#e89a9a', 5, 5); // 傷
    } else if (f === 'back') noise(x, w, h, THAIR, 0.08, 63);
    else { noise(x, w, 4, THAIR, 0.08, 64); dot(x, THAIR, 0, 4); dot(x, TSK2, 3, 5, 1, 2); }
  },
  body(f, x, w, h) { noise(x, w, h, '#1a1a20', 0.05, 65); dot(x, '#26262e', 0, 0, w, 2);
    if (f === 'front') { dot(x, '#101016', 3, 2, 2, 10); dot(x, '#26262e', 1, 3, 2, 2); dot(x, '#26262e', 5, 3, 2, 2); dot(x, '#0e0e14', 0, 10, w, 2); }
    else dot(x, '#0e0e14', 0, 10, w, 2); },
  arm(f, x, w, h) { noise(x, w, h, '#1a1a20', 0.05, 66); dot(x, TSK, 0, 3, w, 9); dot(x, TSK2, 0, 5, w, 1); dot(x, TSK2, 0, 8, w, 1); dot(x, '#14141a', 0, 11, w, 1); },
  leg(f, x, w, h) { noise(x, w, h, '#dcd8ea', 0.05, 67); dot(x, '#bcb8cc', 2, 3, 1, 6); dot(x, '#16161c', 0, 10, w, 2); },
};
// 甚爾の顔(参考画像の特徴に合わせた32x32): 重い上まぶた・長く垂れる前髪の束・口角の上がった笑み・口元の傷
function tojiFace(mask = false) {
  return tex(32, 32, (x0) => {
    const SKN = '#efc2a2', SK_D = '#d6a384', HR = '#0c1020', HR2 = '#1a2234', LID = '#06060c';
    const DARK = new Set([HR, HR2, LID, '#1a1420', '#0c0a12', '#ffffff']);
    const x = mask ? { fillRect: (a, b, c, d) => x0.fillRect(a, b, c, d), set fillStyle(c) { x0.fillStyle = DARK.has(c) ? '#000000' : '#2e221a'; } } : x0;
    dot(x, SKN, 0, 0, 32, 32);                                   // 顔は上から下まで同じ肌色
    dot(x, HR, 0, 0, 32, 9); for (let i = 1; i < 32; i += 4) dot(x, HR2, i, 1 + (i % 3), 2, 2);
    dot(x, HR, 0, 0, 3, 17); dot(x, HR, 29, 0, 3, 17); // 端の髪は短く(もみあげにしない)
    // 前髪: 長く、先がとがって垂れる束(額が見える)
    const strands = [[4, 3, 20], [7, 3, 22], [10, 3, 25], [13, 3, 20], [16, 3, 24], [19, 3, 20], [22, 3, 25], [25, 3, 22], [27, 3, 20], [5, 2, 18], [14, 2, 15], [18, 2, 15]];
    strands.forEach(([cx, w, tip]) => { for (let j = 8; j < tip; j++) { const k = (tip - j) / (tip - 8); const ww = Math.max(1, Math.round(w * (0.35 + 0.65 * k))); dot(x, HR, cx - Math.floor(ww / 2), j, ww, 1); } });
    // 眉(目の少し上・髪にかかる)
    dot(x, '#1a1420', 4, 17, 8, 1); dot(x, '#1a1420', 20, 17, 8, 1);
    // 目: 細く鋭いアーモンド形(位置を下げた)
    for (const [ex, sd] of [[5, 1], [18, -1]]) {
      dot(x, SK_D, ex, 19, 9, 1);                                   // まぶたのくぼみ
      dot(x, LID, ex, 20, 9, 1); dot(x, LID, ex + (sd > 0 ? -1 : 9), 21, 1, 1); dot(x, LID, ex + (sd > 0 ? 1 : 6), 19, 2, 1);
      dot(x, '#f4eef0', ex + 1, 21, 7, 1); dot(x, '#e4dce0', ex + 2, 22, 5, 1);
      dot(x, '#0c0a12', ex + 3, 21, 3, 2); dot(x, '#ffffff', ex + 3, 21, 1, 1);
      dot(x, '#c9967a', ex + 2, 23, 5, 1);
    }
    // (鼻は描かない)
    // 口元の傷(右の口角から下へ。口は描かない)
    // 参考画像と同じ位置: 顔の下側・やや左寄りの、短く細い茶色の縦傷(斜め)
    dot(x, '#a47656', 12, 26, 1, 3); dot(x, '#c2987a', 13, 26, 1, 2); // 顔に対してまっすぐ縦(参考の斜めは顔が傾いているため)
  });
}
export function makeToji(scene) {
  const C = makeChar(tojiPaint, scene);
  { const fm = C.head.material[4]; fm.map = tojiFace(); fm.emissiveMap = tojiFace(true); fm.emissive = new THREE.Color(0xffffff); fm.needsUpdate = true; }
  const pm = new THREE.MeshLambertMaterial({ color: 0x4a2a5a, emissive: 0x1a0c24 }); C.mats.push(pm); const pm2 = new THREE.MeshLambertMaterial({ color: 0x3a1e4c, emissive: 0x12081c }); C.mats.push(pm2);
  const cloth = new THREE.Mesh(new THREE.BoxGeometry(12.4 * PX, 3.4 * PX, 6.6 * PX), pm); cloth.position.set(0, 11.0 * PX, 0); C.torso.add(cloth);
  for (let k = 0; k < 6; k++) { const r = new THREE.Mesh(new THREE.BoxGeometry((4.6 - k * 0.2) * PX, 2.8 * PX, 3.4 * PX), k % 2 ? pm2 : pm); r.position.set((4.2 - k * 1.7) * PX, (9.0 - k * 1.9) * PX, -3.4 * PX); r.rotation.z = 0.5; C.torso.add(r); }
  const sash = new THREE.Mesh(new THREE.BoxGeometry(8.6 * PX, 2.2 * PX, 4.6 * PX), new THREE.MeshLambertMaterial({ color: 0x0c0c12 })); sash.position.set(0, 0.2 * PX, 0); C.hips.add(sash);
  [-1, 1].forEach(s => { const t = new THREE.Mesh(new THREE.BoxGeometry(1 * PX, 5 * PX, 0.5 * PX), sash.material); t.position.set(s * 1.4 * PX, -2.4 * PX, -2.5 * PX); t.rotation.set(0.1, 0, s * 0.12); C.hips.add(t); });
  C.root.scale.setScalar(1.1); return C;
}
