// ---------- 舞台とキャラ ----------
const WORLD = buildWorld(scene); const ENV = WORLD.env; ENV.S.g.visible = true;
const sunL = new THREE.DirectionalLight(0x9ab0ff, 0.8); sunL.position.set(-12, 40, 20); scene.add(sunL); scene.remove(moonL);
const camL = new THREE.PointLight(0xfff0e0, 2.0, 9, 1.6); camera.add(camL);
const TJ = makeToji(scene), SK = makeSukuna(scene);
const bodyOf = (C, y = 0.45) => worldOf(C.torso, [0, y, 0]); const headOf = C => worldOf(C.headPivot, [0, 4 * PX, 0]); const handW = (C, side) => worldOf(side === 'R' ? C.armR : C.armL, [0, -12 * PX - 0.05, 0]);
