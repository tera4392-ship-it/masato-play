// ============================================================
//  POV 3Dショート共通の2D部分（字幕・タイトル・記号・プレビュー）
//  各動画のHTMLで、先に CFG（TITLE, LINES, DEF_DUR）を決めてから読み込む。
//  字幕は英語を画面中央寄りに数単語ずつ大きく、日本語は小さく下に。
// ============================================================
const W = 1080, H = 1920;
const cv = document.getElementById('c');
const ctx = cv.getContext('2d');
const JP = "'Noto Sans JP', sans-serif";
const EN = "'Dela Gothic One', 'Noto Sans JP', sans-serif";
const INK = '#151318';
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const lerp = (a, b, k) => a + (b - a) * k;
const eOut = k => 1 - Math.pow(1 - clamp(k), 3);
const eIn = k => Math.pow(clamp(k), 3);
const eInOut = k => { k = clamp(k); return k < .5 ? 4*k*k*k : 1 - Math.pow(-2*k+2, 3)/2; };
const eBack = k => { k = clamp(k); const c = 1.9; return 1 + (c+1)*Math.pow(k-1,3) + c*Math.pow(k-1,2); };
const prog = (t, a, d) => clamp((t - a) / d);
const hash = n => { const x = Math.sin(n * 127.1) * 43758.5453; return x - Math.floor(x); };
function rr(x, y, w, h, r){ ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
function font(sz, f = JP){ ctx.font = `900 ${sz}px ${f}`; }
function line(x1, y1, x2, y2){ ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); }

// 字幕：ナレーションの長さ（CAP_DURS）に合わせて表示時間を決める
const CAPS = CFG.LINES.map((l, i) => {
  const d = window.CAP_DURS ? window.CAP_DURS[i] : CFG.DEF_DUR[i];
  return { t0: l.t, t1: l.t + d + 0.3, dur: d, text: l.en.replace(/\n/g, ' '), en: l.en, ja: l.ja, idx: i, voice: l.voice, speed: l.speed };
});
CAPS.forEach((c, i) => { if (CAPS[i + 1]) c.t1 = Math.min(c.t1, CAPS[i + 1].t0); });
const LAST = CAPS[CAPS.length - 1];
const LAST_END = LAST.t0 + LAST.dur;

function mark(text, x, y, sz, color = '#e63946', rot = 0.1){
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); font(sz, EN); ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineWidth = sz * 0.18; ctx.strokeStyle = '#fff'; ctx.lineJoin = 'round'; ctx.strokeText(text, 0, 0);
  ctx.fillStyle = color; ctx.fillText(text, 0, 0); ctx.restore();
}
function wrapCenter(lines, y, sz, f, fill, stroke, lw){
  font(sz, f); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.lineJoin = 'round';
  lines.forEach((l, i) => { const yy = y + i * sz * 1.16; ctx.lineWidth = lw; ctx.strokeStyle = stroke; ctx.strokeText(l, 540, yy); ctx.fillStyle = fill; ctx.fillText(l, 540, yy); });
}
function title(){
  ctx.save();
  ctx.fillStyle = 'rgba(20,19,24,0.82)'; rr(60, 70, 960, 150, 28); ctx.fill();
  font(40, EN); ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillStyle = CFG.TITLE_COLOR;
  ctx.fillText(CFG.TITLE[0], 540, 118);
  ctx.fillStyle = '#fff'; ctx.fillText(CFG.TITLE[1], 540, 172);
  ctx.restore();
}
// 英語字幕：1行ずつ（2〜4単語）を大きく、言っている長さに合わせて順番に出す
function captions(t){
  const cap = CAPS.find(c => t >= c.t0 && t < c.t1);
  if (!cap) return;
  const parts = cap.en.split('\n');
  // 行ごとの出るタイミング（文字数で按分）
  const tot = parts.reduce((a, p) => a + p.length, 0);
  let acc = 0, cur = 0;
  parts.forEach((p, i) => { if (t >= cap.t0 + acc / tot * cap.dur * 0.9) cur = i; acc += p.length; });
  const p0 = cap.t0 + parts.slice(0, cur).reduce((a, p) => a + p.length, 0) / tot * cap.dur * 0.9;
  const k = eBack(prog(t, p0, 0.16));
  const y = CFG.CAP_Y || 620;
  ctx.save(); ctx.translate(540, y); ctx.scale(k, k); ctx.translate(-540, -y);
  let sz = 104; font(sz, EN); while (ctx.measureText(parts[cur]).width > 980) { sz -= 4; font(sz, EN); }
  { const w = ctx.measureText(parts[cur]).width; ctx.fillStyle = 'rgba(15,12,25,0.35)'; rr(540 - w / 2 - 40, y - sz * 0.75, w + 80, sz * 1.5, 30); ctx.fill(); }
  wrapCenter([parts[cur]], y, sz, EN, cur === parts.length - 1 && CFG.HOT ? CFG.HOT : '#fff', INK, sz * 0.26);
  ctx.restore();
  wrapCenter([cap.ja], y + 105, 40, JP, '#ffe66d', INK, 12);
}
// 画面上のミーム文字（CFG.TOP = [{t0, t1, text}]、絵文字OK）
const EMOJI_FONT = "'Noto Sans JP', 'Noto Color Emoji', sans-serif";
function topText(t){
  const it = (CFG.TOP || []).find(o => t >= o.t0 && t < o.t1); if (!it) return;
  const k = eBack(prog(t, it.t0, 0.2)), lines = it.text.split('\n');
  ctx.save(); ctx.translate(540, 330); ctx.scale(k, k);
  ctx.font = `900 54px ${EMOJI_FONT}`; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  const w = Math.max(...lines.map(l => ctx.measureText(l).width)) + 60, h = lines.length * 66 + 34;
  ctx.fillStyle = '#fff'; rr(-w / 2, -h / 2 + (lines.length - 1) * 33, w, h, 18); ctx.fill();
  ctx.fillStyle = '#111'; lines.forEach((l, i) => ctx.fillText(l, 0, i * 66 + 4));
  ctx.restore();
}
// 揺れ（hits）
function shakeAt(t){ let s = 0; for (const h of (window.TIMELINE.hits || [])) { const d = t - h.t; if (d >= 0 && d < 0.3) s = Math.max(s, (1 - d / 0.3) * h.amp); } return s; }

function renderAt(t){
  ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.shadowBlur = 0;
  const sc = SCENES.findIndex(s => t >= s.t0 && t < s.t1);
  const id = sc < 0 ? SCENES.length - 1 : sc;
  const sh = shakeAt(t);
  ctx.save();
  if (sh) ctx.translate(Math.sin(t * 90) * sh, Math.cos(t * 70) * sh);
  background(t, id);
  if (window.render3D) ctx.drawImage(window.render3D(t, id), 0, 0);
  overlay(t, id);
  ctx.restore();
  if (window.post) post(t, id);
  if (CFG.TOP) topText(t);
  title();
  captions(t);
}
window.renderAt = renderAt;

function startPreview(){
  const ALLTEXT = CFG.LINES.map(l => l.en + l.ja).join('') + CFG.TITLE.join('') + (CFG.EXTRA_TEXT || '') + ' ?!.…0123456789';
  window.fontsReady = Promise.all([
    document.fonts.load(`900 60px 'Noto Sans JP'`, ALLTEXT),
    document.fonts.load(`400 60px 'Dela Gothic One'`, ALLTEXT),
    CFG.TOP ? document.fonts.load(`900 54px 'Noto Sans JP'`, CFG.TOP.map(o => o.text).join('')) : 0,
    CFG.TOP ? document.fonts.load(`900 54px 'Noto Color Emoji'`, CFG.TOP.map(o => o.text).join('')).catch(() => 0) : 0,
  ]).then(() => document.fonts.ready);
  let playing = false, start = 0, cur = 0;
  const seek = document.getElementById('seek'), tm = document.getElementById('tm');
  function frame(now){
    if (playing) { cur = (now - start) / 1000; if (cur > DURATION) { cur = 0; start = now; } }
    renderAt(cur); seek.value = cur / DURATION * 1000; tm.textContent = cur.toFixed(1) + ' / ' + DURATION.toFixed(1) + 's';
    requestAnimationFrame(frame);
  }
  document.getElementById('play').onclick = () => { playing = !playing; start = performance.now() - cur * 1000; };
  seek.oninput = () => { cur = seek.value / 1000 * DURATION; start = performance.now() - cur * 1000; };
  window.fontsReady.then(() => { if (!window.EXPORT) requestAnimationFrame(frame); });
}
