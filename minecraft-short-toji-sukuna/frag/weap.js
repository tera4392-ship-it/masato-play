const swordMat = new THREE.MeshBasicMaterial({ color: 0xf2f6ff, toneMapped: false });
const KAT = new THREE.Group(); { const bl = new THREE.Mesh(BOX, swordMat); bl.scale.set(0.045, 1.15, 0.03); bl.position.y = -0.76; KAT.add(bl); const gd = new THREE.Mesh(BOX, new THREE.MeshLambertMaterial({ color: 0xd8b848 })); gd.scale.set(0.16, 0.04, 0.1); gd.position.y = -0.18; KAT.add(gd); const hl = new THREE.Mesh(BOX, new THREE.MeshLambertMaterial({ color: 0x1a1214 })); hl.scale.set(0.05, 0.3, 0.05); hl.position.y = -0.02; KAT.add(hl); KAT.position.y = -12 * PX; TJ.armR.add(KAT); KAT.visible = false; }
const SPEAR = new THREE.Group(); { const mk = (c, w, h, d, x, y, z = 0) => { const m = new THREE.Mesh(BOX, new THREE.MeshBasicMaterial({ color: c, toneMapped: false })); m.scale.set(w, h, d); m.position.set(x, y, z); SPEAR.add(m); return m; };
  /* 天逆鉾: 縄を巻いた柄 + 小さな鍔 + 幅広の板状の刃(根元に溝と鉤爪) */
  mk(0x1a1a22, 0.075, 1.0, 0.075, 0, -0.5); for (let k = 0; k < 6; k++) mk(0x08080c, 0.09, 0.05, 0.09, 0, -0.12 - k * 0.15);
  mk(0xb8b4c4, 0.16, 0.08, 0.13, 0, -1.02); mk(0x8a8696, 0.1, 0.05, 0.1, 0, -1.08);
  mk(0x9a96ac, 0.246, 0.62, 0.05, 0.138, -1.38); /* 刃の根元(右の帯) */
  mk(0x9a96ac, 0.145, 0.4, 0.05, -0.174, -1.24); mk(0x9a96ac, 0.232, 0.1, 0.05, -0.217, -1.5); /* 左の鉤爪(溝を挟む) */
  mk(0x15151c, 0.072, 0.42, 0.052, -0.051, -1.27); /* 溝 */
  mk(0x9a96ac, 0.522, 0.9, 0.05, 0, -2.0); /* 本体の板 */
  mk(0x9a96ac, 0.29, 0.55, 0.05, -0.116, -2.72); mk(0x9a96ac, 0.145, 0.25, 0.05, 0.189, -2.55); /* 斜めに切れた先端 */
  mk(0x6c6880, 0.043, 1.5, 0.056, 0.217, -2.0); mk(0x6c6880, 0.043, 0.8, 0.056, -0.217, -2.1); /* 刃の縁 */
  mk(0x6a6678, 0.07, 0.05, 0.06, 0.07, -1.02); /* 留め金 */
  SPEAR.position.y = -12 * PX; TJ.armR.add(SPEAR); SPEAR.visible = false; }
