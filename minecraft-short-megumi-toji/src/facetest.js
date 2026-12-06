import * as THREE from 'three';
import { makeSukuna, makeToji, setPose } from './chars.js';
const who = new URLSearchParams(location.search).get('who') || 'sukuna'; const roll = parseFloat(new URLSearchParams(location.search).get('r') || '0');
const W = 900, H = 800; const r = new THREE.WebGLRenderer({ antialias: true, preserveDrawingBuffer: true }); r.setSize(W, H); document.body.appendChild(r.domElement);
const sc = new THREE.Scene(); sc.background = new THREE.Color(0x5a78c8); sc.add(new THREE.HemisphereLight(0xffffff, 0x6a7a60, 1.6)); const dl = new THREE.DirectionalLight(0xffffff, 1.2); dl.position.set(3, 6, 8); sc.add(dl);
const C = who === 'toji' ? makeToji(sc) : makeSukuna(sc); setPose(C, { y: 0 }); const cam = new THREE.PerspectiveCamera(30, W / H, 0.1, 50);
sc.updateMatrixWorld(true); const hp = new THREE.Vector3(); C.headPivot.localToWorld(hp.set(0, 4 * 0.06, 0)); cam.position.set(hp.x + 0.0, hp.y + 0.0, hp.z + 1.9); cam.lookAt(hp); C.torso.rotation.z = roll; C.headPivot.rotation.z = roll;
r.render(sc, cam); window.READY = true;
