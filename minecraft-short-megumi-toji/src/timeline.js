// 伏黒恵 vs 伏黒甚爾 フル(横動画)
export const END = 80.5;
const seq = (t0, n, dt) => Array.from({ length: n }, (_, i) => +(t0 + i * dt).toFixed(3));
export const HB = seq(28.4, 22, 0.13);                 // 玉犬と恵の猛攻
export const HT = seq(41.6, 12, 0.21);                 // 甚爾の瞬間移動斬り(魔虚羅)
export const HC = seq(54.6, 14, 0.2);                  // 魔虚羅をめった切り
export const T = {
  // 1〜4: 渋谷の対峙・脱兎・満象
  cuM: 2.4, cuT: 3.3, sign: 4.0, release: 4.9, swarm: 5.0, hidden: 6.6, look: 7.6, shadow: 8.0, drop: 8.4, impact: 9.8, push: 11.2, wind: 11.7, throw: 12.0, crash: 13.1, dust: 14.2, wide: 15.4,
  // 5〜10: 鵺・玉犬・蝦蟇・猛攻
  nue: 16.6, grab: 17.5, crouch: 18.6, jump: 19.0, apex: 20.3, slashNue: 21.0, land: 22.4, dogUp: 23.4, walk: 24.0, toads: 26.4, bind: 27.3,
  // 11〜20: 満象の突進・蹴り・魔虚羅
  eleCharge: 31.8, eleHit: 33.0, dogKill: [34.0, 34.3, 34.6], eleSplit: 35.3, kick: 36.2, wall: 36.8, chant: 38.0, maho: 40.0, adapt1: 44.4, grabKick: 45.0, chain: 46.2, mahoThrown: 47.2, grapple: 48.2, tojiThrown: 50.0, thru: 50.8, victory: 51.6, dropStab: 54.0, vanish: 58.4, megOut: 59.2,
  // 21〜24: 領域・降参
  urge: 60.0, seal: 61.0, domain: 62.0, swarm2: 63.0, over: 69.6, spear: 70.8, cut: 72.4, shatter: 72.8, kneel: 74.2,
};
export const WARP = [
  [9.5, 10.1, 0.3], [12.0, 12.25, 0.35], [13.05, 13.2, 0.2],
  [20.9, 21.2, 0.25], [21.9, 22.5, 0.5], [33.0, 33.3, 0.3], [35.3, 35.5, 0.3], [36.8, 37.0, 0.25], [40.0, 40.6, 0.5], [44.4, 44.8, 0.35], [50.0, 50.3, 0.3], [54.0, 54.25, 0.3], [58.4, 58.9, 0.3], [62.0, 62.5, 0.4], [72.4, 72.9, 0.3],
  ...HB.filter((_, i) => i % 5 === 4).map(t => [t, t + 0.004, 0.04]), ...HT.filter((_, i) => i % 4 === 3).map(t => [t, t + 0.004, 0.04]), ...HC.filter((_, i) => i % 4 === 3).map(t => [t, t + 0.004, 0.04]),
].sort((a, b) => a[0] - b[0]);
export function tau(t) { let v = 0, a = 0; for (const [s0, s1, r] of WARP) { if (s0 < a) continue; const free = s0 - a; if (t <= v + free) return a + (t - v); v += free; a = s0; const seg = (s1 - s0) / r; if (t <= v + seg) return a + (t - v) * r; v += seg; a = s1; } return a + (t - v); }
export function tv(x) { let v = 0, a = 0; for (const [s0, s1, r] of WARP) { if (s0 < a) continue; if (x <= s0) return v + (x - a); v += s0 - a; a = s0; if (x <= s1) return v + (x - a) / r; v += (s1 - s0) / r; a = s1; } return v + (x - a); }
export const VID_DUR = tv(END);
const hitSE = (arr, k = 'hit') => arr.map((t, i) => [t, k, 0.5 + 0.4 * ((i * 7) % 5) / 4]);
export const SE = [
  [0.0, 'wind', 0.6], [0.8, 'step', 0.4], [1.4, 'step', 0.4], [2.0, 'step', 0.4], [3.0, 'drone', 0.8], [4.2, 'zap', 0.7], [4.9, 'boom', 0.8],
  ...Array.from({ length: 14 }, (_, i) => [5.0 + i * 0.1, i % 2 ? 'pop' : 'whoosh', 0.45]), [6.2, 'impact', 0.5],
  [8.0, 'rumble', 1.0], [8.4, 'whoosh', 1.0], [9.4, 'wind', 0.9], [9.8, 'impact', 1.6], [9.8, 'crack', 1.3], [9.8, 'boom', 1.5], [10.5, 'rumble', 0.9],
  [11.2, 'whoosh', 0.8], [12.0, 'whoosh', 1.4], [12.0, 'hit', 1.2], [13.1, 'impact', 1.6], [13.1, 'shatter', 1.3], [13.2, 'crack', 1.2], [14.4, 'step', 0.4], [15.0, 'drone', 0.6],
  [16.6, 'zap', 1.0], [17.0, 'whoosh', 1.1], [17.5, 'zap', 1.2], [18.0, 'wind', 0.9], [19.0, 'launch', 1.1], [20.9, 'whoosh', 1.2], [21.0, 'slash', 1.5], [21.0, 'zap', 1.4], [21.1, 'shatter', 1.0], [22.4, 'impact', 1.1], [22.4, 'fall', 0.8],
  [23.4, 'rumble', 0.8], [23.6, 'boom', 0.9], [24.4, 'step', 0.4], [25.0, 'step', 0.4], [25.6, 'step', 0.4], [26.4, 'pop', 1.0], [26.5, 'whoosh', 0.9], [27.3, 'zap', 1.0], [27.3, 'crack', 0.9],
  ...hitSE(HB), [31.8, 'rumble', 1.0], [32.4, 'dash', 1.0], [33.0, 'impact', 1.7], [33.0, 'crack', 1.3], [34.0, 'slash', 1.2], [34.3, 'slash', 1.2], [34.6, 'slash', 1.4], [34.6, 'shatter', 1.0], [35.3, 'slash', 1.6], [35.3, 'shatter', 1.4], [36.2, 'hit', 1.5], [36.8, 'impact', 1.6], [36.8, 'crack', 1.2],
  [38.0, 'charge', 1.0], [39.6, 'charge2', 1.1], [40.0, 'boom', 1.6], [40.0, 'mega', 1.4], [40.6, 'rumble', 1.0], ...hitSE(HT, 'slash'), [44.4, 'charge2', 1.2], [44.5, 'sealY', 1.2], [45.0, 'impact', 1.3], [45.4, 'whoosh', 1.2], [46.2, 'chain', 1.2], [47.2, 'whoosh', 1.3], [47.8, 'impact', 1.5],
  [47.9, 'sealY', 1.0], [48.2, 'step', 0.8], [48.8, 'step', 0.8], [49.4, 'step', 0.8], [50.0, 'whoosh', 1.4], [50.8, 'impact', 1.7], [50.8, 'shatter', 1.4], [51.6, 'boom', 1.0], [52.5, 'drone', 0.9], [54.0, 'whoosh', 1.4], [54.3, 'pierce', 1.6], [54.3, 'impact', 1.2],
  ...hitSE(HC, 'slash'), [58.4, 'shatter', 1.6], [58.4, 'boom', 1.4], [59.2, 'fall', 0.8], [60.0, 'drone', 0.8], [61.0, 'charge2', 1.2], [62.0, 'domainG', 1.6], [62.0, 'crack', 1.2], [62.4, 'rumble', 1.2],
  ...Array.from({ length: 30 }, (_, i) => [63.0 + i * 0.2, i % 3 ? 'slash' : 'hit', 0.6]), [70.8, 'charge', 1.2], [72.4, 'slash', 1.7], [72.8, 'shatter', 1.8], [72.8, 'mega', 1.4], [74.2, 'fall', 0.8], [75.0, 'drone', 0.7], [77.0, 'wind', 0.8],
];
