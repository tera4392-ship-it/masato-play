// パート1: 渋谷の対峙 → 脱兎 → 満象(横動画)
export const END = 16.6;
export const T = { crane: 0, cuM: 2.4, cuT: 3.3, sign: 4.0, release: 4.9, swarm: 5.0, hidden: 6.6, look: 7.6, shadow: 8.0, drop: 8.4, impact: 9.8, push: 11.2, wind: 11.7, throw: 12.0, crash: 13.1, dust: 14.2, wide: 15.4 };
export const WARP = [[9.5, 10.1, 0.3], [12.0, 12.25, 0.35], [13.05, 13.2, 0.2]];
export function tau(t) { let v = 0, a = 0; for (const [s0, s1, r] of WARP) { const free = s0 - a; if (t <= v + free) return a + (t - v); v += free; a = s0; const seg = (s1 - s0) / r; if (t <= v + seg) return a + (t - v) * r; v += seg; a = s1; } return a + (t - v); }
export function tv(x) { let v = 0, a = 0; for (const [s0, s1, r] of WARP) { if (x <= s0) return v + (x - a); v += s0 - a; a = s0; if (x <= s1) return v + (x - a) / r; v += (s1 - s0) / r; a = s1; } return v + (x - a); }
export const VID_DUR = tv(END);
export const SE = [
  [0.0, 'wind', 0.6], [0.8, 'step', 0.4], [1.4, 'step', 0.4], [2.0, 'step', 0.4], [3.0, 'drone', 0.8], [4.2, 'zap', 0.7], [4.9, 'boom', 0.8],
  ...Array.from({ length: 14 }, (_, i) => [5.0 + i * 0.1, i % 2 ? 'pop' : 'whoosh', 0.45]), [6.2, 'impact', 0.5],
  [8.0, 'rumble', 1.0], [8.4, 'whoosh', 1.0], [9.4, 'wind', 0.9], [9.8, 'impact', 1.6], [9.8, 'crack', 1.3], [9.8, 'boom', 1.5], [10.5, 'rumble', 0.9],
  [11.2, 'whoosh', 0.8], [12.0, 'whoosh', 1.4], [12.0, 'hit', 1.2], [13.1, 'impact', 1.6], [13.1, 'shatter', 1.3], [13.2, 'crack', 1.2], [14.4, 'step', 0.4], [15.0, 'drone', 0.6],
];
