// ---- ポーズ ----
const PRE = {
  idle: { Rf: .05, Rab: .1, Lf: .05, Lab: .1 },
  walkA: { Rf: -.5, Lf: .5, lr: .6, ll: -.6, Rab: .1, Lab: .1, lean: .08 }, walkB: { Rf: .5, Lf: -.5, lr: -.6, ll: .6, Rab: .1, Lab: .1, lean: .08 },
  stern: { Rf: .1, Rab: .1, Lf: .1, Lab: .1, headP: .05, lean: .08 },
  seal: { Rf: 1.5, Rab: -.4, Lf: 1.5, Lab: -.4, lean: .1, headP: .1, lr: .2, ll: -.2 },
  look: { headP: -.5, Rf: .1, Lf: .1, lean: -.15 },
  stagger: { lean: -.5, Rf: -.4, Lf: .5, lr: -.4, ll: .4, headP: -.4 },
  brace: { Rf: 3.0, Lf: 3.0, Rab: .15, Lab: .15, lean: -.1, lr: .7, ll: .7, headP: -.4 },
  strain: { Rf: 3.05, Lf: 3.05, Rab: .1, Lab: .1, lean: -.25, lr: 1.0, ll: 1.0, headP: -.5 },
  push: { Rf: 3.1, Lf: 3.1, Rab: .3, Lab: .3, lean: -.45, lr: .6, ll: -.2, headP: -.5 },
  windT: { Rf: 2.6, Lf: 2.2, Rab: .7, Lab: .7, lean: .1, twist: 1.1, lr: .6, ll: -.3 },
  throwT: { Rf: 1.9, Lf: 1.9, Rab: .5, Lab: .5, lean: .5, twist: -1.2, lr: .8, ll: -.6 },
  dust: { Rf: .5, Rab: .5, Lf: .9, Lab: .3, lean: .1, headP: .15 },
};
const POSEK = ['Rf', 'Rab', 'Lf', 'Lab', 'lr', 'll', 'lean', 'twist', 'headP', 'headY', 'ko', 'flip', 'spin', 'roll'];
const DEF = { Rf: .05, Rab: .1, Lf: .05, Lab: .1 };
function compile(keys) { let cur = { x: 0, y: 0, z: 0, yaw: 0 }; return keys.map(k => { const o = k[2] || {}; cur = { x: o.x ?? cur.x, y: o.y ?? cur.y, z: o.z ?? cur.z, yaw: o.yaw ?? cur.yaw }; const p = { ...DEF, ...PRE[k[1]] }; for (const n of POSEK) p[n] ??= 0; return { t: k[0], p, pos: { ...cur }, snap: o.e === 'snap' }; }); }
function evalActor(keys, t, bob) {
  let i = 0; while (i < keys.length - 1 && keys[i + 1].t <= t) i++; const a = keys[i], b = keys[Math.min(i + 1, keys.length - 1)]; const s = {}; const names = [...POSEK, 'x', 'y', 'z', 'yaw'];
  const val = (k, n) => (n === 'x' || n === 'y' || n === 'z' || n === 'yaw') ? k.pos[n] : k.p[n];
  if (a === b || b.snap) { for (const n of names) s[n] = val(a, n); }
  else { const h = b.t - a.t, u = clamp((t - a.t) / h), u2 = u * u, u3 = u2 * u; const prev = keys[i - 1], next = keys[i + 2]; const h00 = 2 * u3 - 3 * u2 + 1, h10 = u3 - 2 * u2 + u, h01 = -2 * u3 + 3 * u2, h11 = u3 - u2;
    for (const n of names) { const p0 = val(a, n), p1 = val(b, n), sl = (p1 - p0) / h; let m0 = (prev && !a.snap) ? (p1 - val(prev, n)) / (b.t - prev.t) : sl; let m1 = (next && !next.snap) ? (val(next, n) - p0) / (next.t - a.t) : sl; m0 *= 0.85; m1 *= 0.85; if (m0 * sl < 0) m0 = 0; if (m1 * sl < 0) m1 = 0;
      let v = h00 * p0 + h10 * h * m0 + h01 * p1 + h11 * h * m1; const lo = Math.min(p0, p1), hi = Math.max(p0, p1), ex = 0.18 * (hi - lo); s[n] = Math.min(hi + ex, Math.max(lo - ex, v)); } }
  const br = Math.sin(t * 2.4 + bob) * 0.02; s.lean = (s.lean ?? 0) + br; s.Rf += br; s.Lf += br; return s; }

Object.assign(PRE, {
  summon: { Rf: 1.5, Rab: 0.3, Lf: 0.6, Lab: 0.4, lean: 0.1, headP: -0.2 },
  hang: { Rf: 3.1, Lf: 3.1, Rab: 0.1, Lab: 0.1, lr: 0.2, ll: -0.2, lean: 0.05 },
  tumble: { flip: -3.0, lean: -0.2, Rf: -0.8, Lf: -0.8, Rab: 0.7, Lab: 0.7, lr: 0.4, ll: -0.3 },
  landing: { lean: 0.9, lr: 1.1, ll: 0.6, Rf: 1.0, Lf: 0.5, headP: -0.2 },
  crouch: { Rf: 0.9, Lf: 0.6, lean: 0.55, lr: 0.9, ll: 0.9, headP: -0.2 },
  jumpT: { Rf: 2.6, Lf: 1.2, Rab: 0.3, Lab: 0.4, lean: -0.1, lr: 1.1, ll: 0.1, headP: -0.2 },
  dive: { Rf: 3.0, Lf: 1.4, Rab: 0.2, Lab: 0.5, lean: 0.6, lr: 0.3, ll: 0.5, headP: 0.2 },
  slashDive: { Rf: 2.2, Lf: 0.8, Rab: 0.1, Lab: 0.4, lean: 1.0, lr: 0.9, ll: -0.4, twist: -0.6 },
  slashR: { Rf: 1.7, Rab: 0, Lf: 0.4, Lab: 0.3, lean: 0.5, lr: 0.9, ll: -0.7, twist: -1.0, headP: 0.1 },
  slashL: { Rf: 1.7, Rab: 0, Lf: 0.4, Lab: 0.3, lean: 0.5, lr: -0.7, ll: 0.9, twist: 1.0, headP: 0.1 },
  slashV: { Rf: 3.0, Lf: 1.0, lean: 0.7, lr: 0.8, ll: -0.5, twist: 0.2 },
  bound: { Rf: 0.5, Rab: 1.35, Lf: 0.5, Lab: 1.35, lr: -0.45, ll: 0.45, lean: 0.05, headP: 0.1 },
  hurt: { lean: -0.8, Rf: -0.6, Lf: -0.6, Rab: 0.9, Lab: 0.9, lr: -0.5, ll: 0.3, headP: -0.5 },
  kickW: { lean: 0.2, lr: -0.9, ll: 0.3, Rf: 0.8, Lf: 0.2 },
  kick: { lr: 1.5, ll: -0.3, lean: -0.3, Rf: 0.9, Lf: 0.2, Lab: 0.6 },
  punchR: { Rf: 1.57, Rab: 0, Lf: 1.1, Lab: -0.2, lean: 0.65, lr: 0.9, ll: -0.7, twist: -0.5, headP: 0.1 },
  punchL: { Lf: 1.57, Lab: 0, Rf: 1.1, Rab: -0.2, lean: 0.65, lr: -0.7, ll: 0.9, twist: 0.5, headP: 0.1 },
  windR: { Rf: -0.4, Lf: 1.3, Lab: -0.2, lean: -0.25, twist: 0.6, lr: 0.4, ll: -0.3, headP: 0.1 },
  windL: { Lf: -0.4, Rf: 1.3, Rab: -0.2, lean: -0.25, twist: -0.6, lr: -0.3, ll: 0.4, headP: 0.1 },
  sit: { lr: 1.4, ll: 1.4, lean: -0.15, Rf: 0.3, Lf: 0.3, headP: 0.5 },
  sealM: { Rf: 1.6, Rab: -0.3, Lf: 1.6, Lab: -0.3, lean: 0.1, headP: 0.2 },
  caught: { Rf: 2.4, Lf: 0.4, Rab: 0.5, lean: -0.3, lr: 0.3, ll: -0.3, headP: -0.2 },
  flung: { flip: -1.2, lean: -0.3, Rf: -0.6, Lf: -0.6, Rab: 0.8, Lab: 0.8, lr: 0.4, ll: -0.3 },
  chainT: { Rf: 1.9, Lf: 0.5, Rab: 0.4, lean: 0.4, twist: -0.8, lr: 0.9, ll: -0.5 },
  grapple: { Rf: 1.55, Lf: 1.55, Rab: -0.1, Lab: -0.1, lean: 0.45, lr: 0.9, ll: -0.5, headP: 0.1 },
  stab: { Rf: 3.14, Lf: 1.0, lean: 0.3, lr: 0.3, ll: 0.3, headP: 0.2 },
  urge: { Rf: 1.0, Rab: 0.6, Lf: 0.4, Lab: 0.3, lean: 0.05, headP: 0.1 },
  sealD: { Rf: 1.6, Rab: -0.3, Lf: 1.6, Lab: -0.3, lean: 0.15, headP: 0.3 },
  spearUp: { Rf: 3.14, Lf: 1.4, lean: -0.2, lr: 0.4, ll: -0.2, headP: -0.2 },
  spearCut: { Rf: 2.0, Lf: 1.0, lean: 0.9, lr: 1.0, ll: -0.6, twist: -0.9 },
  surrender: { Rf: 3.1, Lf: 3.1, Rab: 0.3, Lab: 0.3, lean: 0.05, headP: 0.3 },
  kneel: { Rf: 3.1, Lf: 3.1, Rab: 0.3, Lab: 0.3, lr: 1.3, ll: -0.5, lean: 0.35, headP: 0.4 },
});
