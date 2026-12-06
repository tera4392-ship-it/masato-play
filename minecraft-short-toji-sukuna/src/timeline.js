// 伏黒甚爾 vs 両面宿儺(縦ショート)
export const END = 18.25; // ラストは最後の殴り合いの瞬間で終わり、そのまま冒頭のフックにつながる
const seq = (t0, n, dt) => Array.from({ length: n }, (_, i) => +(t0 + i * dt).toFixed(3));
export const HITS = seq(4.85, 16, 0.13);
export const T = { clash0: 0.0, cut: 0.95, face1: 2.0, face2: 2.6, dismantle: 3.2, slashes: [3.55, 3.85, 4.15], bldCut: 4.2, melee: 4.85, kick: 7.0, seal: 8.7, domain: 9.7, rain: 10.6, spearUp: 13.6, spearCut: 15.2, shatter: 15.5, dash: 16.3, clash: 17.9, end: 18.4 };
export const WARP = [[0.95, 2.0, Infinity], [3.2, 3.55, 0.45], [6.95, 7.05, 0.3], [7.05, 8.35, Infinity], [15.15, 15.55, 0.3]].sort((a, b) => a[0] - b[0]); // 0.95〜2.0秒(歩いて近づく場面)は丸ごとカット
export function tau(t) { let v = 0, a = 0; for (const [s0, s1, r] of WARP) { const free = s0 - a; if (t <= v + free) return a + (t - v); v += free; a = s0; if (r === Infinity) { a = s1; continue; } const seg = (s1 - s0) / r; if (t <= v + seg) return a + (t - v) * r; v += seg; a = s1; } return a + (t - v); }
export function tv(x) { let v = 0, a = 0; for (const [s0, s1, r] of WARP) { if (x <= s0) return v + (x - a); v += s0 - a; a = s0; if (r === Infinity) { if (x <= s1) return v; a = s1; continue; } if (x <= s1) return v + (x - a) / r; v += (s1 - s0) / r; a = s1; } return v + (x - a); }
export const VID_DUR = tv(END);
export const SE = [
  [0.0, 'impact', 1.4], [0.0, 'slash', 1.3], [0.0, 'mega', 1.0], [2.05, 'drone', 0.8],
  [3.2, 'charge', 1.0], [3.55, 'slash', 1.2], [3.85, 'slash', 1.2], [4.15, 'slash', 1.3], [4.2, 'crack', 1.2], [4.4, 'dash', 1.0],
  ...HITS.map((t, i) => [t, i % 3 === 2 ? 'slash' : 'hit', 0.6 + 0.4 * ((i * 7) % 5) / 4]),
  [7.0, 'impact', 1.5], [7.1, 'whoosh', 1.0], [8.7, 'charge2', 1.0], [9.7, 'domainG', 1.6], [9.7, 'crack', 1.2], [9.9, 'rumble', 1.1],
  ...Array.from({ length: 26 }, (_, i) => [10.7 + i * 0.16, i % 2 ? 'slash' : 'whoosh', 0.7]),
  [13.6, 'charge', 1.1], [14.6, 'sealY', 1.0], [15.2, 'slash', 1.6], [15.5, 'shatter', 1.7], [15.5, 'mega', 1.3],
  [16.4, 'dash', 1.1], [17.9, 'impact', 1.8], [17.9, 'mega', 1.6], [17.9, 'crack', 1.3],
];
