// 乙骨憂太 vs 秤金次: 映像・音で共有するタイムライン
export const END = 19.6;
const seq = (t0, n, dt) => Array.from({ length: n }, (_, i) => +(t0 + i * dt).toFixed(3));
export const HIT1 = [2.6, 2.85, 3.05, 3.25, 3.55, 3.8, 3.95, 4.1, 4.35];     // 最初の打ち合わせ
export const HITA = seq(6.9, 6, 0.15);                                         // 領域内 速い連打
export const HITB = seq(8.1, 8, 0.12);                                         // 溜めてからさらに速く
export const HITC = seq(10.6, 20, 0.1);                                        // ジャックポット中 超高速
export const HITS = [...HIT1, ...HITA, ...HITB, ...HITC];
export const T = { seal: 4.6, domain: 5.0, rika: 6.0, jackpot: 9.6, rushEnd: 12.6, grab: 12.9, slash: 13.3, beam: 14.3, beamEnd: 15.4, shatter: 15.8, dawn: 16.4 };
export const WARP = [
  [4.6, 5.0, 0.4], [9.6, 10.1, 0.3], [12.9, 13.3, 0.4], [14.3, 14.7, 0.4],
  ...HITS.filter((_, i) => i % 4 === 3).map(t => [t, t + 0.004, 0.04]),
].sort((a, b) => a[0] - b[0]);
export function tau(t) {
  let v = 0, a = 0;
  for (const [s0, s1, r] of WARP) { if (s0 < a) continue; const free = s0 - a; if (t <= v + free) return a + (t - v); v += free; a = s0; const seg = (s1 - s0) / r; if (t <= v + seg) return a + (t - v) * r; v += seg; a = s1; }
  return a + (t - v);
}
export function tv(x) {
  let v = 0, a = 0;
  for (const [s0, s1, r] of WARP) { if (s0 < a) continue; if (x <= s0) return v + (x - a); v += s0 - a; a = s0; if (x <= s1) return v + (x - a) / r; v += (s1 - s0) / r; a = s1; }
  return v + (x - a);
}
export const VID_DUR = tv(END);
const hitSE = HITS.map((t, i) => [t, 'hit', 0.55 + 0.4 * ((i * 7) % 5) / 4]);
export const SE = [
  [0.0, 'wind', 0.6], [1.5, 'step', 0.4], [2.2, 'whoosh', 0.8], ...hitSE, [4.6, 'charge2', 1.0], [5.0, 'domainG', 1.5], [5.0, 'crack', 1.0], [5.6, 'zap', 0.8],
  [6.0, 'rumble', 1.0], [6.1, 'boom', 1.0], [7.5, 'impact', 0.9], [9.0, 'impact', 1.0], [9.6, 'mega', 1.5], [9.65, 'zap', 1.2], [10.1, 'boom', 1.2],
  [12.9, 'impact', 1.4], [13.3, 'slash', 1.5], [13.35, 'crack', 1.2], [14.3, 'charge2', 1.2], [14.7, 'beam', 1.3], [14.7, 'mega', 1.6], [15.8, 'shatter', 1.5], [16.4, 'wind', 0.8], [17.2, 'dawn', 0.6],
];
