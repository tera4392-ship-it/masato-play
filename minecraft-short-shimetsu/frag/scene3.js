// ---------- エフェクト ----------
function updateFx(t, tvid, frame) {
  flashW = 0; invert = 0; shakeAmp = 0; caBoost = 0; fxLight.intensity = 0; gi = 0; si = 0; ri = 0;
  GLOWS.forEach(s => (s.visible = false)); SEGS.forEach(s => (s.visible = false)); RINGS.forEach(r => (r.visible = false)); crescent.visible = false;
  const sc = sceneAt(t); const u = sc >= 0 ? UU(sc, t) : 0; const ev = (te, w = 0.5) => { const d = t - te; return d >= 0 && d < w ? d : -1; };
  { const d = ev(LS[0] + 1.6, 1.4); if (d >= 0) { const k = easeOut(clamp(d / 1.2)); ringFx(V3(0, 0.2, 0), 2 + 34 * k, 0x7a70ff, 0.9 * (1 - clamp(d / 1.2)), 'y'); ringFx(V3(0, 0.2, 0), 1 + 22 * k, 0xffffff, 0.7 * (1 - clamp(d / 0.8)), 'y'); flashW = Math.max(flashW, d < 0.05 ? 0.7 : 0.1 * (1 - d / 1.4)); if (d < 0.03) invert = 1; shakeAmp = Math.max(shakeAmp, 1.0 * (1 - d / 1.4)); caBoost = 0.01 * (1 - d / 1.4); } }
  if (sc === 1) { const lt1 = t - LS[1]; shakeAmp = Math.max(shakeAmp, 0.04); COL.forEach((p, i) => { const d = lt1 - (3.2 + i * 0.17); if (d >= 0 && d < 0.35) { flashW = Math.max(flashW, 0.12 * (1 - d / 0.35)); shakeAmp = Math.max(shakeAmp, 0.5 * (1 - d / 0.35)); ringFx(V3(p.x, 0.15, p.z), 0.4 + 2.2 * easeOut(d / 0.35), 0xffffff, 0.8 * (1 - d / 0.35), 'y'); } }); }
  { const d = ev(LS[3] + 0.3 * DUR(3), 0.6); if (d >= 0) { const hp = V3(-1.5, 1.3, 0.8); glow(hp, 1.2 * (1 - d / 0.6), 0x40ff90, 0.8); ringFx(V3(-1.5, 1.3, 0.8), 0.3 + 2 * easeOut(d / 0.5), 0x40ff90, 0.8 * (1 - d / 0.6), 'z'); } }
  { const d = ev(fallT3, 0.7); if (d >= 0) { flashW = Math.max(flashW, d < 0.04 ? 0.35 : 0); shakeAmp = Math.max(shakeAmp, 0.5 * (1 - d / 0.7)); ringFx(V3(1.5, 0.15, 3.4), 0.3 + 3 * easeOut(d / 0.6), 0x8a4aff, 0.8 * (1 - d / 0.7), 'y'); fxLight.color.set(0x8a4aff); fxLight.position.set(1.5, 1.2, 3.4); fxLight.intensity = 14 * (1 - d / 0.7); } }
  { const d = ev(fallT5, 0.7); if (d >= 0) { flashW = Math.max(flashW, d < 0.04 ? 0.35 : 0); shakeAmp = Math.max(shakeAmp, 0.5 * (1 - d / 0.7)); ringFx(V3(-0.5, 0.15, -1.4), 0.3 + 3 * easeOut(d / 0.6), 0x8a4aff, 0.8 * (1 - d / 0.7), 'y'); fxLight.color.set(0x8a4aff); fxLight.position.set(-0.5, 1.2, -1.4); fxLight.intensity = 14 * (1 - d / 0.7); } }
  if (sc === 5 || sc === 3) { /* 光の筋は無し */ }
  [hitT7a, hitT7b, hitT11].forEach((te, i) => { const d = ev(te, 0.4); if (d >= 0) { const c = V3(i === 2 ? 0.2 : 0.4, 1.3, 0); ringFx(c, 0.4 + 2.2 * easeOut(d / 0.3), 0xffffff, 0.8 * (1 - d / 0.4), 'x'); for (let b = 0; b < 6; b++) { const dir = V3(rnd(b * 1.7 + i) - .5, rnd(b * 2.9 + i) - .3, rnd(b * 4.1 + i) - .5).normalize(); bolt(c, c.clone().addScaledVector(dir, 1.2), { n: 3, jit: .15, w: 0.06 * (1 - d / 0.4) + 0.01, color: b % 2 ? 0xffffff : 0xffd040, seed: b + i * 9 }); } flashW = Math.max(flashW, d < 0.04 ? 0.5 : 0.08 * (1 - d / 0.4)); shakeAmp = Math.max(shakeAmp, 0.9 * (1 - d / 0.4)); if (d < 0.03) invert = 1; } });
  if (sc === 8) { const z = 14 - 17 * smooth(clamp(u / 0.8)); const d = clamp((5 - z) / 1.0); if (d > 0 && d < 1) { ringFx(V3(-1.0 + 0.6 * Math.sin(u * 3), 1.0, 5), 0.4 + 3 * d, 0x40ff90, 0.9 * (1 - d), 'z'); flashW = Math.max(flashW, 0.25 * (1 - d)); shakeAmp = Math.max(shakeAmp, 0.4 * (1 - d)); } }
  if (sc === 10) { const d = u - 0.78; if (d >= 0 && d < 0.08) { flashW = Math.max(flashW, 0.5 * (1 - d / 0.08)); shakeAmp = Math.max(shakeAmp, 1.2 * (1 - d / 0.08)); if (d < 0.012) invert = 1; } }
  { const d = ev(vanT12, 1.2); if (d >= 0) { ringFx(V3(0.9, 1.4, -1.5), 0.4 + 4 * easeOut(d / 0.8), 0x40ffb0, 0.8 * (1 - d / 1.2), 'x'); flashW = Math.max(flashW, d < 0.05 ? 0.4 : 0); shakeAmp = Math.max(shakeAmp, 0.5 * (1 - d / 1.2)); } }
  if (sc === 14) { const COLP = COL; const d = u - 0.8; if (d > 0) COLP.forEach((p, i) => { seg(V3(p.x, 0, p.z), V3(p.x, 40, p.z), 0.22 * (1 - clamp(d / 0.2)) + 0.04, [0x5a50ff, 0xff4a8a, 0x40d0ff, 0xffd040][i % 4], 0.8); }); const dd = t - finT; if (dd >= 0 && dd < 1.4) { flashW = Math.max(flashW, dd < 0.05 ? 0.9 : 0.15 * (1 - dd / 1.4)); if (dd < 0.03) invert = 1; shakeAmp = Math.max(shakeAmp, 1.4 * (1 - dd / 1.4)); caBoost = 0.012 * (1 - dd / 1.4); } }
}
// ---------- カメラ ----------
function shot(t, tvid) {
  bd = null; if (q.has('cam')) { const c = q.get('cam').split(',').map(Number); camera.position.set(c[0], c[1], c[2]); camera.up.set(0, 1, 0); camera.lookAt(c[3], c[4], c[5]); camera.fov = c[6] || 50; camera.updateProjectionMatrix(); return; }
  const sc = sceneAt(t); const u = sc >= 0 ? UU(sc, t) : 0; let p, l, fov = 50, roll = 0, sh = 0.01;
  if (sc < 0 || (sc === 0 && t < LS[0] + 1.6)) { const k = clamp(t / (LS[0] + 1.6)); p = V3(0, 70 - 56 * easeOut(k), 40 - 14 * easeOut(k)); l = V3(0, 1.5, 0); fov = 52; roll = 0.04 * (1 - k); }
  else if (sc === 0) { const a = 0.4 + (t - LS[0] - 1.6) * 0.28; p = V3(Math.sin(a) * 12, 2.2, Math.cos(a) * 12); l = V3(0, 2.6, 0); fov = 58; sh = 0.015; roll = 0.04; }
  else if (sc === 1) { p = V3(0, 23 - 3 * u, 9.5 - 1.5 * u); l = V3(0, 0, 0.4); fov = 50; sh = 0.006; }
  else if (sc === 2) { p = V3(0.8, 1.6, 10.4 - 1.6 * u); l = V3(0, 1.9, 2.4); fov = 46; sh = 0.012; roll = 0.03; }
  else if (sc === 3) { p = u < 0.7 ? V3(0, 1.5, 11.5 - 1.0 * u) : V3(1.2 - 1.0 * (u - 0.7), 1.2, 8.4 - 6.0 * (u - 0.7)); l = u < 0.7 ? V3(0, 1.4, 0.8) : V3(1.5, 0.9, 3.4); fov = 46; sh = 0.01; }
  else if (sc === 4) { p = V3(3.4 - 1.2 * u, 2.2 - 0.2 * u, 4.6 - 1.2 * u); l = V3(-1.2, 0.9, -1.2); fov = 44; sh = 0.014; roll = 0.05; }
  else if (sc === 5) { p = V3(1.8 - 0.6 * u, 2.5 - 0.5 * u, 3.8 - 0.8 * u); l = V3(-1.4, 0.8, -1.2); fov = 42; sh = 0.012; roll = -0.03 + 0.06 * u; }
  else if (sc === 6) { const cv = Math.min(2, Math.floor(u * 3)); if (cv === 0) { p = V3(0, 1.5, 7.0); l = V3(0, 1.2, 0); fov = 46; } else if (cv === 1) { p = V3(-1.1 + 1.6 * 0.93, 1.7, 1.3 * 0.36 + 0.9); l = V3(-1.1, 1.65, 0); fov = 34; } else { p = V3(1.1 - 1.6 * 0.93, 1.7, 1.3); l = V3(1.1, 1.65, 0); fov = 34; } sh = 0.01; }
  else if (sc === 7) { const k = u > 0.2 && u < 0.32 || u > 0.6 && u < 0.72; p = V3(0.4, 1.5, k ? 6.0 : 8.6); l = V3(0.2, 1.2, 0); fov = 46; sh = 0.012; roll = 0.04 * Math.sin(u * 5); }
  else if (sc === 8) { const z = 14 - 17 * smooth(clamp(u / 0.8)); p = V3(5.2, 1.8, z + 6.4); l = V3(-0.6, 1.2, z - 1.0); fov = 46; sh = 0.015; roll = 0.05; }
  else if (sc === 9) { const a = u * 1.4; p = V3(Math.sin(a) * 6.4, 1.9, Math.cos(a) * 6.4); l = V3(0, 1.9, 0); fov = 50; sh = 0.015; }
  else if (sc === 10) { p = V3(0, 5.0, 9.0); l = V3(0, 4.2, 0); fov = 48; sh = 0.012; }
  else if (sc === 11) { p = V3(2.0 - 1.0 * u, 1.5, 8.2 - 1.4 * u); l = V3(0.2, 1.2, 0); fov = 46; sh = 0.012; roll = 0.04; }
  else if (sc === 12) { p = V3(0.2, 2.3 - 0.1 * u, 5.6 - 1.0 * u); l = V3(-0.3, 1.7, -1.3); fov = 50; sh = 0.008; }
  else if (sc === 13) { const k = u; p = V3(-3.4 + 3.4 * k, 1.6 + 0.2 * k, 5.0 - 0.8 * k); l = V3(-0.2, 1.1, -0.2); fov = 48; sh = 0.01; }
  else { p = V3(0, 11 + 16 * easeOut(u), 11 + 7 * u); l = V3(0, 0, 0.4); fov = 50; sh = 0.01 + 0.006 * Math.sin(tvid * 3); }
  const total = Math.max(sh, shakeAmp); camera.up.set(0, 1, 0); camera.position.copy(p).add(shake(tvid, total)); camera.lookAt(l);
  if (roll) { const fwd = l.clone().sub(p).normalize(); camera.up.applyAxisAngle(fwd, roll); camera.lookAt(l); } camera.fov = fov; camera.updateProjectionMatrix();
}
// ---------- 字幕と解説の表示(解説動画なので文字を使う) ----------
function txt(c, s, x, y, size, fill, stroke = '#05060f', lw = 12, align = 'center') { c.font = `900 ${size}px "IPAGothic", sans-serif`; c.textAlign = align; c.textBaseline = 'middle'; c.lineJoin = 'round'; c.lineWidth = lw * SC; c.strokeStyle = stroke; c.strokeText(s, x, y); c.fillStyle = fill; c.fillText(s, x, y); }
function drawUI(c, t, tvid) {
  const sc = sceneAt(t); const u = sc >= 0 ? UU(sc, t) : 0; c.save();
  const fs = 64 * SC;
  // 字幕(下)
  for (let i = 0; i < NL; i++) { const a0 = LS[i] - 0.05, a1 = LE[i] + 0.3; if (t < a0 || t > a1) continue; const a = clamp((t - a0) / 0.15) * (1 - clamp((t - (LE[i] + 0.1)) / 0.2)); const lines = LINES[i].split('\n'); const y0 = H * 0.8 - (lines.length - 1) * fs * 0.62; c.globalAlpha = 0.55 * a; c.fillStyle = '#05060f'; const bh = lines.length * fs * 1.25 + 30 * SC; c.fillRect(0, y0 - fs * 0.85, W, bh); c.globalAlpha = a; lines.forEach((ln, k) => { const w = Math.min(1, (W * 0.94) / (c.measureText(ln).width + 1)); const s2 = fs * (ln.length > 17 ? 0.86 : 1); txt(c, ln, W / 2, y0 + k * fs * 1.25, s2, i === 14 && k === 2 ? '#ffd040' : '#ffffff', '#05060f', 10); }); c.globalAlpha = 1; }
  // 場面ごとの表示
  if (sc === 1) { const lt1 = t - LS[1]; const n = Math.min(1000, Math.floor(1000 * clamp((lt1 - 0.2) / 2.8))); txt(c, `術式の覚醒 ${n}人`, W / 2, H * 0.1, 66 * SC, '#9ad0ff'); const nd = COL.filter((_, i) => lt1 > 3.2 + i * 0.17 + 0.1).length; if (nd > 0) txt(c, `結界 ×${nd}`, W / 2, H * 0.16, 58 * SC, '#ffd040'); }
  if (sc === 3) { const days = Math.max(0, Math.round(19 - 19 * clamp((u - 0.1) / 0.62))); const a = clamp(u / 0.08) * (1 - clamp((u - 0.9) / 0.1)); c.globalAlpha = a; txt(c, '残り', W / 2, H * 0.1, 52 * SC, '#ffffff'); txt(c, `${days}日`, W / 2, H * 0.18, 150 * SC, days <= 5 ? '#ff4040' : '#ffd040', '#05060f', 18); c.globalAlpha = 1; if (u > 0.36 && u < 0.7) txt(c, '宣誓 OK', W * 0.3, H * 0.52, 54 * SC, '#40ff90'); if (u > 0.74) txt(c, '術式を剥奪', W * 0.7, H * 0.52, 54 * SC, '#ff6060'); }
  if (sc === 4 && u > 0.2) txt(c, '参加はした(隠れてる)', W / 2, H * 0.12, 56 * SC, '#40ff90');
  if (sc === 5) { const n = Math.min(19, Math.floor(19 * clamp(u / 0.84))); txt(c, '点: 0', W / 2, H * 0.09, 80 * SC, '#ffffff'); const cw = 40 * SC, g = 8 * SC, tot = 19 * cw + 18 * g, x0 = (W - tot) / 2, y = H * 0.16; for (let i = 0; i < 19; i++) { c.fillStyle = i < n ? (n >= 19 ? '#ff4040' : '#ffd040') : 'rgba(255,255,255,0.18)'; c.fillRect(x0 + i * (cw + g), y, cw, cw * 1.2); } txt(c, `${n}日 動きなし`, W / 2, H * 0.215, 48 * SC, '#ffffff'); }
  if (sc === 6 && u > 0.1) txt(c, '？', W / 2, H * 0.14, 150 * SC, '#ffd040', '#05060f', 18);
  if (sc === 7) { const pop = (a0, a1, s, col) => { if (u < a0 || u > a1) return; const k = (u - a0) / (a1 - a0); const sz = (70 + 150 * Math.min(1, k * 4) * (1 - 0.3 * k)) * SC; c.globalAlpha = 1 - clamp((k - 0.7) / 0.3); txt(c, s, W / 2, H * 0.3 - 40 * SC * k, sz, col, '#05060f', 18); c.globalAlpha = 1; }; pop(0.3, 0.56, '術師 +5点', '#ffd040'); pop(0.7, 0.98, '一般人 +1点', '#ffffff'); }
  if (sc === 8 && u > 0.45) { c.globalAlpha = clamp((u - 0.45) / 0.1); txt(c, '助けに来た人も', W / 2, H * 0.1, 54 * SC, '#ffffff'); txt(c, 'プレイヤーに', W / 2, H * 0.155, 84 * SC, '#40ff90', '#05060f', 16); c.globalAlpha = 1; }
  if (sc === 9) { const a = clamp(u / 0.1); c.globalAlpha = a; txt(c, 'ルールに不満が…', W / 2, H * 0.1, 64 * SC, '#ff8080'); c.globalAlpha = 1; }
  if (sc === 10) { const a = clamp(u / 0.12); const cw = W * 0.82, ch = H * 0.3, cx = (W - cw) / 2, cy = H * 0.22; c.globalAlpha = a; c.fillStyle = 'rgba(10,14,40,0.9)'; c.fillRect(cx, cy, cw, ch); c.strokeStyle = '#ffd040'; c.lineWidth = 8 * SC; c.strokeRect(cx, cy, cw, ch); txt(c, '100点', W / 2, cy + ch * 0.26, 130 * SC, '#ffd040', '#05060f', 14); txt(c, '新ルール 1つ追加', W / 2, cy + ch * 0.56, 62 * SC, '#ffffff'); const ok = u > 0.3; if (ok) { c.globalAlpha = clamp((u - 0.3) / 0.1); txt(c, '例:コロニー移動の自由 など', W / 2, cy + ch * 0.8, 38 * SC, '#9ad0ff', '#05060f', 8); }
    if (u > 0.62) { c.globalAlpha = clamp((u - 0.62) / 0.1); c.fillStyle = 'rgba(10,14,40,0.9)'; c.fillRect(cx, cy + ch + 30 * SC, cw, ch * 0.5); c.strokeStyle = '#ffffff'; c.strokeRect(cx, cy + ch + 30 * SC, cw, ch * 0.5); txt(c, 'ゲームを終わらせるルール', W / 2, cy + ch + 30 * SC + ch * 0.25, 48 * SC, '#ffffff'); }
    if (u > 0.78) { const k = clamp((u - 0.78) / 0.05); c.globalAlpha = k; c.save(); c.translate(W / 2, cy + ch + 30 * SC + ch * 0.25); c.rotate(-0.18); const sz = (150 - 70 * k) * SC; txt(c, '却下', 0, 0, sz, '#ff3030', '#ffffff', 14); c.strokeStyle = '#ff3030'; c.lineWidth = 12 * SC; c.strokeRect(-cw * 0.2, -sz * 0.62, cw * 0.4, sz * 1.24); c.restore(); } c.globalAlpha = 1; }
  if (sc === 11 && u > 0.45) { c.globalAlpha = clamp((u - 0.45) / 0.1); txt(c, '黒幕を倒したら…止まる?', W / 2, H * 0.1, 58 * SC, '#ff8080'); c.globalAlpha = 1; }
  if (sc === 12 && u > 0.1) { c.globalAlpha = clamp((u - 0.1) / 0.1); txt(c, '運営 = プログラム', W * 0.3, H * 0.14, 50 * SC, '#40ffb0'); if (u > 0.5) txt(c, '窓口 = 式神・小金', W * 0.7, H * 0.2, 50 * SC, '#ffd040'); c.globalAlpha = 1; }
  if (sc === 13) { c.globalAlpha = clamp(u / 0.1); txt(c, '黒幕を倒しても…', W / 2, H * 0.1, 60 * SC, '#ffffff'); txt(c, 'ゲーム続行', W / 2, H * 0.17, 110 * SC, '#40ffb0', '#05060f', 16); c.globalAlpha = 1; }
  if (sc === 14) { const tags = [[0.0, 0.3, '逃げても', '#9ad0ff'], [0.3, 0.55, '隠れても', '#40ff90'], [0.55, 0.8, '助けに来ても', '#ffd040']]; tags.forEach(([a0, a1, s, col]) => { if (u >= a0 && u < a1) txt(c, s, W / 2, H * 0.12, 90 * SC, col, '#05060f', 14); }); if (u >= 0.55 && u < 0.8) txt(c, '終われない', W / 2, H * 0.19, 56 * SC, '#ffffff'); if (u >= 0.8) { const k = clamp((u - 0.8) / 0.08); c.globalAlpha = k; txt(c, '死滅回遊', W / 2, H * 0.4, (190 - 40 * k) * SC, '#ffffff', '#3a30c0', 26); txt(c, '完成', W / 2, H * 0.5, 120 * SC, '#ffd040', '#05060f', 18); c.globalAlpha = 1; } }
  c.restore();
}

