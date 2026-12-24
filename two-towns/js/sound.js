/* Time Forgot – the heavy sounds. Gunshots, Husk voices and impacts are built sample by sample when the game starts
   (no audio files), several takes of each, then played back from where they happen with echo to suit the place. */
'use strict';
const SR = 44100, VR = 24000; /* VR: throats, which have little to say above 12 kHz */
/* tunable filter: returns low, band and high outputs */
class Svf { constructor() { this.l = this.b = this.h = 0; } run(x, f, q) { const w = PI * Math.min(f, SR * .44) / SR, g = w * (15 - w * w) / (15 - 6 * w * w), k = 1 / q, a = 1 / (1 + g * (g + k)); const v3 = x - (this.i2 || 0), v1 = a * (this.i1 || 0) + g * a * v3, v2 = (this.i2 || 0) + g * v1; this.i1 = 2 * v1 - (this.i1 || 0); this.i2 = 2 * v2 - (this.i2 || 0); this.b = v1; this.l = v2; this.h = x - k * v1 - v2; return this; } }
const sat = x => Math.tanh(x);
function norm(y, pk = .95) { let m = 1e-6; for (const v of y) m = Math.max(m, Math.abs(v)); const k = pk / m; for (let i = 0; i < y.length; i++) y[i] *= k; const n = Math.min(600, y.length); for (let i = 0; i < n; i++) y[y.length - 1 - i] *= i / n; return y; }
/* metal parts: short ringing clacks */
function clack(y, at, g, R, fs = [2300, 3900, 5600], d = .011) { const s = at * SR | 0, f = new Svf(), ph = fs.map(() => R() * 6); for (let i = 0; i < SR * .06 && s + i < y.length; i++) { const t = i / SR; let v = f.run(R() * 2 - 1, 3800, 1.4).b * Math.exp(-t / .004) * 1.4; fs.forEach((q, k) => { v += Math.sin(ph[k] + TAU * q * t) * Math.exp(-t / (d / (1 + k * .4))) * .3; }); y[s + i] += v * g; } }
/* ---------- gunshots ----------
   A real shot has no note in it. It is one very short pressure spike, the same spike off the ground a few milliseconds later,
   and a burst of gas in which the high end dies first and the low end last. Everything after that is the street answering.
   So each shot here is put together as it is fired, from three things kept apart: a blast, the gun's own metal, and an echo. */
function blastS(o, seed) {
  const R = seeded(seed), n = SR * o.len | 0, y = new Float32Array(n), v = q => 1 + (R() * 2 - 1) * q, F = [[90, 260, .095, 1], [260, 800, .058, 1.15], [800, 2000, .032, 1], [2000, 5000, .017, .85], [5000, 12000, .0085, .7]].map(([a, b, d, g], k) => ({ hp: new Svf(), lp: new Svf(), a, b, d: d * o.dur * v(.22), g: g * o.eq[k] * v(.26) })), add = (at, tau, g) => { const k = at * SR | 0; for (let i = 0; i < SR * tau * 7 && k + i < n; i++) { const t = i / SR / tau; y[k + i] += (1 - t) * Math.exp(-1.15 * t) * g; } };
  const lump = []; for (let i = 0; i < n; i += 64) lump.push(.55 + R() * .9); /* burning gas comes out in lumps, not as a smooth hiss */
  for (let i = 0; i < n; i++) { const t = i / SR, w = R() * 2 - 1, q = i / 64, l = lerp(lump[q | 0], lump[Math.min(lump.length - 1, (q | 0) + 1)], q % 1), up = 1 - Math.exp(-t / .00022); let x = 0; for (const f of F) { const b = f.lp.run(f.hp.run(w, f.a, .75).h, f.b, .75).l; x += b * f.g * Math.exp(-t / f.d); } y[i] = x * up * l * 1.9; }
  add(0, o.tau, o.spike); add(.0021 + R() * .0032, o.tau * 1.5, -o.spike * .55 * v(.3)); add(.0065 + R() * .005, o.tau * 2.4, o.spike * .3 * v(.4)); if (o.two) add(o.two * v(.1), o.tau * 1.3, o.spike * .5);
  /* a microphone near a gun is always overloaded a little: that squash is half of what we call loud */
  let e = 0; for (let i = 0; i < n; i++) { const a = Math.abs(y[i]); e = a > e ? a : e * .9975; y[i] = Math.tanh(y[i] * o.drive / (1 + e * .55)); }
  const lo = new Svf(), mid = new Svf(); for (let i = 0; i < n; i++) { const l = lo.run(y[i], 210, .7).l; y[i] += mid.run(Math.tanh(l * 5), 420, .7).l * .3 * o.eq[0]; } return norm(y);
}
/* the street answering: separate slaps off the near walls, then a wash that gets darker as it goes. Two channels, one after the other */
function tailS(o, seed) {
  const R = seeded(seed), n = SR * o.len | 0, y = new Float32Array(n * 2), slaps = Array.from({ length: o.n }, (_, i) => [o.near + Math.pow((i + R() * .8) / o.n, 1.35) * o.span, (.9 - .55 * i / o.n) * (.6 + R() * .8), R() * 2 - 1, .006 + R() * .016, 900 + R() * 2600]);
  for (let c = 0; c < 2; c++) { const f = new Svf(), h = new Svf(), S = c * n; let m = 1, mt = 0, mv = 1; for (let i = 0; i < n; i++) { const t = i / SR; if ((mt -= 1) < 0) { mt = SR * (.03 + R() * .07); mv = .55 + R() * .9; } m += (mv - m) * .0008; const x = f.run(R() * 2 - 1, 380 + o.top * Math.exp(-t / (o.d * .45)), .7).l; y[S + i] = h.run(x, 110, .7).h * Math.exp(-t / o.d) * Math.min(1, t / o.near) * o.wash * m; }
    for (const [at, g, pan, d, q] of slaps) { const f2 = new Svf(), k = (at + (c ? pan : -pan) * .0018) * SR | 0, G2 = g * (1 + (c ? pan : -pan) * .55); for (let i = 0; i < SR * d * 6 && k + i < n; i++) { const t = i / SR; y[S + k + i] += f2.run(R() * 2 - 1, q * Math.exp(-t / .03) + 260, .8).l * Math.exp(-t / d) * Math.min(1, t / .0012) * G2 * o.slap; } } }
  return norm(y, .9);
}
/* the gun's own metal: slide, bolt, magazine */
function metalS(o, seed) { const R = seeded(seed), y = new Float32Array(SR * o.len | 0), f = new Svf(), h = new Svf(); for (const [at, g, fs, d, z] of o.hits) { const j = 1 + (R() - .5) * .12; clack(y, at * (1 + (R() - .5) * .14), g * (.8 + R() * .4), R, fs.map(q => q * j * (1 + (R() - .5) * .05)), d); if (z) { const k = at * SR | 0; for (let i = 0; i < SR * z && k + i < y.length; i++) y[k + i] += f.run(R() * 2 - 1, 2600 * j, 1.1).b * Math.sin(i / SR / z * PI) * g * .22; } } for (let i = 0; i < y.length; i++) y[i] = h.run(Math.tanh(y[i] * 1.6), 420, .7).h; return norm(y, .85); }
function brassS(seed) { const R = seeded(seed), y = new Float32Array(SR * .55 | 0), b = 3300 + R() * 2100; let t = 0, g = 1, gap = .13 + R() * .06; for (let k = 0; k < 5; k++) { const s = t * SR | 0; for (const m of [1, 1.53, 2.37, 3.1]) { const p = R() * 6, w = TAU * b * m * (1 + (R() - .5) * .02) / SR; for (let i = 0; i < SR * .07 && s + i < y.length; i++) y[s + i] += Math.sin(p + w * i) * Math.exp(-i / SR / (.012 / Math.sqrt(m))) * g * .3; } t += gap; gap *= .55 + R() * .15; g *= .55; } return norm(y, .7); }

/* ---------- throats ----------
   Air pushed through folds that no longer close properly (each beat a different length and strength), a mouth that keeps moving, and
   something wet in the way. z is the size of the body: under 1 is smaller and higher, over 1 bigger and lower. */
function throat(o, seed) {
  const R = seeded(seed), n = VR * o.len | 0, y = new Float32Array(n), z = (o.z || 1) * (1 + (R() - .5) * .1), at = (c, u) => { if (c.length < 2) return c[0]; const k = Math.min(.9999, u) * (c.length - 1), i = k | 0; return lerp(c[i], c[i + 1], k - i); }, FR = [0, 1, 2, 3].map(() => new Svf()), nz = new Svf(), wn = [0, 0, 0, 0], bub = []; let ph = 1, per = 1, amp = 1, cyc = 0, drift = 0, m1 = 0;
  if (o.wet) for (let t = R() * .04; t < o.len;) { bub.push([t, 240 + R() * 520, .006 + R() * .02, .3 + R() * .9]); t += (.012 + R() * R() * .12) / o.wet; }
  const f0 = o.f0.map(f => f * (1 + (R() - .5) * .22) / z), V = o.v.map(q => q.map(f => f * (1 + (R() - .5) * .16))), seg = o.seg || [[0, 1]];
  for (let i = 0; i < n; i++) {
    const t = i / VR, u = i / n; if (i % 120 === 0) { drift = drift * .9 + (R() - .5) * .06; for (let k = 0; k < 4; k++) wn[k] = wn[k] * .93 + (R() - .5) * .05; }
    ph += at(f0, u) * (1 + drift) * per / (VR); if (ph >= 1) { ph -= 1; cyc++; per = 1 + (R() - .5) * o.rough + (R() < o.fry ? -.45 * R() : 0); amp = (1 - o.fry * .7 * R()) * (cyc % 2 ? 1 : 1 - o.sub) * (.75 + R() * .5); }
    const oq = .62, g = ph < oq ? Math.sin(ph / oq * PI) * (ph / oq) : ph < oq + .07 ? -1.5 * (1 - (ph - oq) / .07) : 0, w = R() * 2 - 1, air = nz.run(w, 2400 / z, .6).b * o.air * (.45 + (ph < oq ? .75 : 0)); let x = g * o.vo * amp + air, m = 0;
    for (let k = 0; k < 4; k++) { const f = (k < 3 ? at(V.map(q => q[k]), u) : 3600) * (1 + wn[k]) / z; m += FR[k].run(x, Math.min(f, VR * .42), k ? 7 : 5).b * [1, .8, .5, .28][k]; } m += x * .06; if (o.br) { const h = m - m1; m1 = m; m += h * o.br * 2.4; }
    for (const b of bub) { const q = t - b[0]; if (q >= 0 && q < b[2] * 5) m += Math.sin(TAU * b[1] * q * (1 + q * 14)) * Math.exp(-q / b[2]) * b[3] * o.wet * .35 * Math.min(1, q / .001); }
    let e = 0; for (const [a, b] of seg) if (u >= a && u < b) { const q = (u - a) / (b - a); e = Math.min(1, q / o.a) * Math.pow(Math.min(1, (1 - q) / (1 - o.h)), 1.3); }
    y[i] = Math.tanh(m * o.drive) * e;
  } return norm(y, .9);
}
const VOW = { uh: [600, 1150, 2500], oh: [470, 880, 2450], ah: [760, 1250, 2600], er: [500, 1350, 1750], eh: [560, 1750, 2500], oo: [340, 760, 2250], ih: [420, 1950, 2600], mm: [260, 980, 2100] };
/* what a throat can do. k picks the kind, z the size, and the seed makes sure no two are the same */
const GROANS = [
  R => ({ len: 1.3 + R() * .9, f0: [86, 98, 82, 64], v: [VOW.uh, VOW.oh, VOW.oo], rough: .12, fry: .25, sub: .25, vo: 1, air: .5, wet: .25, drive: 1.7, a: .22, h: .55 }), /* long low moan */
  R => ({ len: 1 + R() * .7, f0: [30, 25, 34, 22], v: [VOW.eh, VOW.uh, VOW.eh], rough: .7, fry: .5, sub: .1, vo: 1.5, air: .12, wet: .1, drive: 2, a: .06, h: .7 }), /* the slow croak at the back of the throat */
  R => ({ len: .9 + R() * .6, f0: [66, 74, 58], v: [VOW.er, VOW.oh, VOW.uh], rough: .5, fry: .6, sub: .5, vo: .9, air: .5, wet: 1.6, drive: 1.9, a: .12, h: .5 }), /* drowning in it */
  R => ({ len: .8 + R() * .6, f0: [110, 130, 150], v: [VOW.uh, VOW.eh, VOW.ih], rough: .5, fry: .7, sub: .3, vo: .16, air: 2.1, wet: .3, drive: 1.7, a: .6, h: .82 }), /* breath dragged in */
  R => ({ len: 1.4 + R() * .6, f0: [92, 118, 84, 104, 70], v: [VOW.ah, VOW.uh, VOW.ah, VOW.oh], rough: .22, fry: .35, sub: .35, vo: 1, air: .6, wet: .4, drive: 2, a: .12, h: .5, seg: [[0, .24 + R() * .1], [.4 + R() * .06, 1]] }), /* starts, stops, tries again */
  R => ({ len: 1.5 + R() * .7, f0: [70, 72, 66], v: [VOW.mm, VOW.mm, VOW.oo, VOW.uh], rough: .18, fry: .3, sub: .6, vo: 1, air: .35, wet: .5, drive: 2.1, a: .3, h: .6 }) /* mouth shut, humming */
], SNARLS = [
  R => ({ len: .6 + R() * .4, f0: [82, 128, 104], v: [VOW.er, VOW.ah, VOW.eh], rough: .45, fry: .75, sub: .6, vo: 1.2, air: 1, wet: .5, br: .9, drive: 3, a: .08, h: .5 }),
  R => ({ len: .5 + R() * .3, f0: [150, 175, 130], v: [VOW.ih, VOW.eh, VOW.uh], rough: .6, fry: .8, sub: .45, vo: .7, air: 1.9, wet: .2, br: .9, drive: 2.8, a: .1, h: .45 }),
  R => ({ len: .8 + R() * .4, f0: [60, 90, 140], v: [VOW.mm, VOW.er, VOW.ah], rough: .4, fry: .6, sub: .7, vo: 1.2, air: .8, wet: .8, br: .9, drive: 2.9, a: .3, h: .72 }),
  R => ({ len: .7 + R() * .3, f0: [120, 96, 134, 90], v: [VOW.ah, VOW.er, VOW.ah, VOW.uh], rough: .5, fry: .6, sub: .5, vo: 1.1, air: 1.1, wet: .3, br: .9, drive: 3, a: .06, h: .5, seg: [[0, .38], [.46, 1]] })
], ATTACKS = [
  R => ({ len: .55 + R() * .25, f0: [130, 255, 290, 200], v: [VOW.uh, VOW.ah, VOW.ah], rough: .3, fry: .45, sub: .45, vo: 1.2, air: 1.1, wet: .15, br: 1.5, drive: 3.6, a: .07, h: .6 }),
  R => ({ len: .5 + R() * .2, f0: [210, 320, 260], v: [VOW.eh, VOW.ah, VOW.eh], rough: .4, fry: .6, sub: .55, vo: .9, air: 1.7, wet: .1, br: 1.5, drive: 3.4, a: .05, h: .5 }),
  R => ({ len: .75 + R() * .3, f0: [80, 120, 215, 180], v: [VOW.mm, VOW.er, VOW.ah], rough: .35, fry: .5, sub: .6, vo: 1.3, air: .9, wet: .5, br: 1.5, drive: 3.6, a: .35, h: .75 }),
  R => ({ len: .65 + R() * .2, f0: [240, 190, 270, 170], v: [VOW.ah, VOW.uh, VOW.ah], rough: .4, fry: .55, sub: .4, vo: 1, air: 1.3, wet: .2, br: 1.5, drive: 3.6, a: .05, h: .55, seg: [[0, .3], [.37, 1]] })
], PAINS = [
  R => ({ len: .24 + R() * .12, f0: [185, 130, 95], v: [VOW.uh, VOW.oh], rough: .35, fry: .4, sub: .3, vo: 1.1, air: .9, wet: .1, br: .9, drive: 2.8, a: .04, h: .3 }),
  R => ({ len: .3 + R() * .14, f0: [240, 280, 190], v: [VOW.ah, VOW.eh], rough: .4, fry: .5, sub: .3, vo: .9, air: 1.2, wet: 0, br: .9, drive: 2.6, a: .05, h: .35 }),
  R => ({ len: .2 + R() * .1, f0: [90, 70], v: [VOW.er, VOW.uh], rough: .6, fry: .7, sub: .4, vo: .8, air: 1.6, wet: .9, br: .9, drive: 2.6, a: .03, h: .3 }),
  R => ({ len: .34 + R() * .14, f0: [140, 165, 110], v: [VOW.uh, VOW.uh, VOW.oh], rough: .3, fry: .4, sub: .5, vo: 1, air: .8, wet: .3, br: .9, drive: 2.8, a: .04, h: .35, seg: [[0, .42], [.52, 1]] })
], DEATHS = [
  R => ({ len: 1 + R() * .5, f0: [210, 160, 98, 60], v: [VOW.ah, VOW.uh, VOW.oh], rough: .25, fry: .4, sub: .35, vo: 1.1, air: .8, wet: .3, drive: 2.8, a: .03, h: .25 }),
  R => ({ len: 1.2 + R() * .6, f0: [110, 84, 60, 44], v: [VOW.er, VOW.uh, VOW.oo], rough: .5, fry: .7, sub: .4, vo: .9, air: .7, wet: 2.1, drive: 2.3, a: .04, h: .35 }),
  R => ({ len: .8 + R() * .4, f0: [160, 120, 80], v: [VOW.uh, VOW.oh, VOW.uh], rough: .3, fry: .5, sub: .3, vo: .3, air: 2, wet: .2, drive: 1.9, a: .03, h: .2 }),
  R => ({ len: .42 + R() * .2, f0: [230, 120], v: [VOW.ah, VOW.er], rough: .5, fry: .7, sub: .3, vo: 1.1, air: 1, wet: .8, drive: 2.8, a: .03, h: .75 }), /* cut short */
  R => ({ len: 1.3 + R() * .5, f0: [40, 30, 22, 16], v: [VOW.eh, VOW.uh, VOW.oo], rough: .8, fry: .5, sub: .1, vo: 1.6, air: .3, wet: .5, drive: 2, a: .04, h: .3 })
];
const kin = (L, i, s, o) => { const R = seeded(s * 7 + 3); return throat({ ...L[i % L.length](R), z: [1, .8, 1.2][Math.floor(i / L.length + i) % 3], ...o }, s); };
/* dogs and crows are not people */
function dogS(k, i, s) { const R = seeded(s); if (k === 'growl') return throat({ len: 1 + R() * .5, f0: [58, 66, 74, 60], v: [VOW.mm, VOW.er, VOW.eh], rough: .5, fry: .7, sub: .8, vo: 1.2, air: 1, wet: .3, drive: 3, a: .2, h: .7, z: .95 }, s); if (k === 'yelp') return throat({ len: .22 + R() * .12, f0: [620, 1050, 780, 420], v: [VOW.eh, VOW.ih], rough: .08, fry: .1, sub: .15, vo: 1, air: .5, wet: 0, drive: 2, a: .05, h: .4, z: .8 }, s); const two = i % 2; return throat({ len: two ? .46 : .2, f0: two ? [190, 400, 170, 210, 430, 160] : [200, 430, 190], v: [VOW.oh, VOW.ah, VOW.uh], rough: .35, fry: .5, sub: .5, vo: 1.2, air: 1.3, wet: 0, br: 1, drive: 3.8, a: .06, h: .35, z: .92, ...(two ? { seg: [[0, .4], [.56, 1]] } : {}) }, s); }
function cawS(i, s) { const n = 1 + i % 3, seg = Array.from({ length: n }, (_, k) => [k / n + .02, (k + .78) / n]), f = []; for (let k = 0; k < n; k++) f.push(430, 540, 470); return throat({ len: .34 * n, f0: f, v: [[1150, 1750, 2900], [1350, 1900, 3000]], rough: .3, fry: .65, sub: .75, vo: 1.1, air: 1.5, wet: 0, br: .8, drive: 3.4, a: .1, h: .5, z: 1, seg }, s); }
function impact(o, seed) { /* fists, bullets and bodies meeting something */
  const R = seeded(seed), n = SR * o.len | 0, y = new Float32Array(n), a = new Svf(), b = new Svf(); let ph = 0, g = 0, gt = 0; for (let i = 0; i < n; i++) { const t = i / SR, w = R() * 2 - 1; ph += TAU * (o.f0 * Math.exp(-t / .03) + o.f1) / SR; let v = sat(Math.sin(ph) * 2) * Math.exp(-t / o.td) * o.thud; if ((gt -= 1) < 0) { gt = SR * (.003 + R() * .012); g = R() * R(); } v += a.run(w, 500 + 1900 * Math.exp(-t / .05), 1.6).b * g * Math.exp(-t / o.wd) * o.wet * 3; v += b.run(w, 3000, .8).h * Math.exp(-t / .005) * o.snap; y[i] = sat(v * 1.7); }
  for (let k = 0; k < (o.crunch || 0); k++) { const s = (R() * .09) * SR | 0, f = new Svf(), q = 900 + R() * 3400, d = .003 + R() * .008; for (let i = 0; i < SR * .04 && s + i < n; i++) y[s + i] += f.run(R() * 2 - 1, q, 4).b * Math.exp(-i / SR / d) * 2.4; } return norm(y);
}
const G0 = { len: .5, dur: 1, tau: .0006, spike: 2.6, drive: 1.7, eq: [1, 1, 1, 1, 1] };
const TAKES = {
  /* blasts: enough of each that you do not hear the same one twice running */
  pop: [8, (s) => blastS({ ...G0, len: .34, dur: .85, tau: .00045, eq: [.7, 1.1, 1.1, 1, 1] }, s)], buzz: [9, (s) => blastS({ ...G0, len: .24, dur: .62, tau: .0004, spike: 2.2, eq: [.55, 1, 1.25, 1.1, 1] }, s)],
  drum: [6, (s) => blastS({ ...G0, len: .8, dur: 1.55, tau: .0009, spike: 6, drive: 1.6, eq: [1.15, 1.35, 1.2, .95, .8] }, s)], comet: [9, (s) => blastS({ ...G0, len: .4, dur: 1.05, tau: .0005, spike: 4.6, drive: 1.8, eq: [.95, 1.15, 1.15, 1.15, 1.2], two: .009 }, s)],
  star: [4, (s) => blastS({ ...G0, len: .5, dur: 1.5, tau: .0022, spike: 2, eq: [1.8, 1.2, .5, .3, .2] }, s)], boom: [5, (s) => blastS({ ...G0, len: 1.5, dur: 4.2, tau: .003, spike: 3, drive: 2.6, eq: [1.9, 1.4, .8, .5, .35] }, s)],
  long: [2, (s) => blastS({ ...G0, len: .7, dur: 1.6, tau: .0007, spike: 6, drive: 1.8, eq: [1.2, 1.2, 1.1, 1.1, 1.1], two: .012 }, s)],
  coil: [4, s => { const R = seeded(s), y = blastS({ ...G0, len: .5, dur: .7, spike: 2, eq: [.6, .9, 1, 1.2, 1.2] }, s); let a = 0, at = 0, ph = 0; const f = new Svf(); for (let i = 0; i < y.length; i++) { if ((at -= 1) < 0) { at = SR * (.0015 + R() * .012); a = R() < .55 ? R() : 0; } ph += (92 + a * 60) / SR; y[i] += f.run((ph % 1 < .5 ? 1 : -1) * a * (R() * 2 - 1), 2600, .8).b * Math.exp(-i / SR / .13) * 1.7; } return norm(y); }],
  /* echoes, by place */
  tStreet: [5, s => tailS({ len: 1.5, d: .3, near: .016, span: .2, n: 9, top: 3600, wash: .5, slap: 1 }, s)], tRoof: [3, s => tailS({ len: 1.8, d: .42, near: .09, span: .75, n: 6, top: 1900, wash: .4, slap: .8 }, s)], tHall: [3, s => tailS({ len: 2.4, d: .62, near: .012, span: .14, n: 14, top: 4200, wash: 1, slap: .8 }, s)],
  /* metal */
  act: [6, s => metalS({ len: .16, hits: [[.022, .8, [2100, 3400, 5200], .008, .03], [.066, 1, [1500, 2700, 4300], .012, 0]] }, s)], pump: [4, s => metalS({ len: .46, hits: [[.05, .9, [1200, 2100, 3300], .02, .09], [.24, 1.1, [900, 1700, 2900], .026, .07]] }, s)],
  magout: [3, s => metalS({ len: .3, hits: [[.02, .6, [2400, 3900], .006, 0], [.07, .8, [800, 1600, 2700], .016, .12]] }, s)], magin: [3, s => metalS({ len: .5, hits: [[.03, .5, [1100, 2300], .01, .06], [.1, 1.1, [620, 1300, 2500], .022, 0], [.31, .7, [1900, 3100, 4700], .012, .06], [.375, 1.1, [1400, 2500, 4100], .018, 0]] }, s)], click: [3, s => metalS({ len: .08, hits: [[.004, 1, [2900, 4300, 6100], .004, 0]] }, s)], brass: [6, s => brassS(s)],
  /* the dead: six kinds of groan, in three sizes of body */
  groan: [18, (s, i) => kin(GROANS, i, s)], snarl: [12, (s, i) => kin(SNARLS, i, s)], attack: [12, (s, i) => kin(ATTACKS, i, s)], pain: [12, (s, i) => kin(PAINS, i, s)], die: [15, (s, i) => kin(DEATHS, i, s)],
  shriek: [6, (s, i) => throat({ len: .6 + (i % 3) * .16, f0: [[330, 610, 700, 460], [520, 760, 420], [280, 420, 820, 640]][i % 3], v: [VOW.eh, VOW.ah, VOW.ih], rough: .3, fry: .4, sub: .5, vo: 1, air: 1.7, wet: .1, br: 1.4, drive: 3.6, a: .08, h: .6, z: .85 }, s)],
  bellow: [6, (s, i) => throat({ ...[GROANS[0], SNARLS[2], ATTACKS[2]][i % 3](seeded(s)), z: 1.45 }, s)], roar: [3, (s, i) => throat({ len: 1.9 + i * .2, f0: [72, 130, 120, 84, 50], v: [VOW.er, VOW.ah, VOW.ah, VOW.oh], rough: .4, fry: .55, sub: .75, vo: 1.4, air: 1.3, wet: .6, drive: 4, a: .1, h: .6, z: 1.35 }, s)], hiss: [3, s => throat({ len: .6, f0: [140, 180], v: [VOW.ih, VOW.eh], rough: .7, fry: .8, sub: .3, vo: .1, air: 2.6, wet: .1, drive: 1.8, a: .1, h: .4 }, s)],
  growl: [5, (s, i) => dogS('growl', i, s)], bark: [8, (s, i) => dogS('bark', i, s)], yelp: [4, (s, i) => dogS('yelp', i, s)], caw: [6, (s, i) => cawS(i, s)],
  step: [6, s => impact({ len: .16, f0: 120, f1: 52, td: .028, thud: 1.1, wd: .03, wet: .7, snap: .5 }, s)],
  drag: [6, s => { const R = seeded(s), n = SR * (.24 + R() * .2) | 0, y = new Float32Array(n), a = new Svf(), h = new Svf(); let g = 1; for (let i = 0; i < n; i++) { const u = i / n; if (i % 300 === 0) g = .35 + R() * .9; y[i] = h.run(a.run(R() * 2 - 1, 900 + 1500 * u, .8).b, 260, .7).h * Math.pow(Math.sin(u * PI), 1.4) * g; } return norm(y, .8); }],
  claws: [6, s => { const R = seeded(s), y = new Float32Array(SR * .13 | 0); for (let k = 0; k < 2 + R() * 2; k++) clack(y, k * (.018 + R() * .02), .5 + R() * .5, R, [2200 + R() * 900, 3900 + R() * 1200], .003); return norm(y, .7); }],
  mail: [6, s => { const R = seeded(s), y = new Float32Array(SR * .34 | 0); for (let k = 0; k < 5 + R() * 4; k++) clack(y, R() * .17, .2 + R() * .7, R, [1700 + R() * 900, 3100 + R() * 1500, 5200 + R() * 1500], .014 + R() * .02); return norm(y, .75); }],
  stone: [7, s => { const R = seeded(s), n = SR * .3 | 0, y = new Float32Array(n), f = new Svf(), g = new Svf(), b = 900 + R() * 1500, d = .008 + R() * .012; for (let i = 0; i < n; i++) { const t = i / SR, w = R() * 2 - 1; y[i] = f.run(w, b, 1.1).b * Math.exp(-t / d) * 1.6 + g.run(w, 5200, .7).h * Math.exp(-t / .004) * .7; } for (let k = 0; k < 6; k++) clack(y, .03 + R() * .2, .06 + R() * .16, R, [1900 + R() * 2600], .003); return norm(y); }],
  ric: [5, s => { const R = seeded(s), n = SR * .55 | 0, y = new Float32Array(n), f = new Svf(), a = 2600 + R() * 1900, z = .3 + R() * .35; let ph = 0; for (let i = 0; i < n; i++) { const u = i / n, q = a * Math.pow(z, u) * (1 + .012 * Math.sin(i / SR * TAU * (38 + R() * .2))); ph += q / SR; y[i] = (Math.sin(TAU * ph) * .5 + f.run(R() * 2 - 1, q, 9).b * .9) * Math.exp(-u * 4.2) * Math.min(1, i / (SR * .004)); } return norm(y, .7); }],
  /* contact */
  flesh: [9, s => impact({ len: .2, f0: 150, f1: 58, td: .04, thud: 1.2, wd: .055, wet: 1.2, snap: .9 }, s)], crunch: [8, s => impact({ len: .3, f0: 190, f1: 60, td: .05, thud: 1.3, wd: .1, wet: 1.4, snap: 1.4, crunch: 9 }, s)],
  fall: [6, s => impact({ len: .42, f0: 95, f1: 36, td: .1, thud: 2, wd: .07, wet: .6, snap: .25 }, s)], smash: [5, s => impact({ len: .45, f0: 170, f1: 55, td: .07, thud: 1.4, wd: .05, wet: .2, snap: 1.8, crunch: 13 }, s)], claw: [4, s => impact({ len: .34, f0: 130, f1: 48, td: .06, thud: 1.4, wd: .12, wet: 1.8, snap: 1.6, crunch: 4 }, s)]
};
/* which are throats, which are in stereo */
const THROAT = /^(groan|snarl|attack|pain|die|shriek|bellow|roar|hiss|growl|bark|yelp|caw)$/, WIDE = /^t[SRH]/;
/* how loud each sits: guns on top, then the dead, then everything else */
const LOUD = { pop: .8, buzz: .72, drum: 1.1, comet: .86, long: 1.15, star: .85, boom: 1.05, coil: .8, tStreet: .5, tRoof: .5, tHall: .55, act: .2, pump: .42, magout: .4, magin: .5, click: .4, brass: .13, groan: .52, snarl: .66, attack: .84, pain: .5, die: .66, shriek: .7, bellow: .9, roar: 1.15, hiss: .55, growl: .62, bark: .85, yelp: .6, caw: .6, step: .3, drag: .17, claws: .22, mail: .2, stone: .3, ric: .24, flesh: .55, crunch: .75, fall: .55, smash: .8, claw: .95 };
const KINDS = { groan: GROANS.length, snarl: SNARLS.length, attack: ATTACKS.length, pain: PAINS.length, die: DEATHS.length };
const ECHO = { boom: .4, groan: .35, snarl: .3, attack: .26, die: .36, shriek: .5, bellow: .5, roar: .7, hiss: .25, growl: .2, bark: .4, yelp: .35, caw: .5, fall: .2, smash: .3, step: .12, stone: .3, ric: .6 };
/* each gun: how much echo it raises, at what pitch, and which metal goes with it */
const GUNS = { pop: { t: .8, r: 1.06, m: 'act' }, buzz: { t: .55, r: 1.15, m: 'act' }, drum: { t: 1.25, r: .84, m: 'pump', mt: .3, mg: 1 }, comet: { t: .95, r: .97, m: 'act' }, long: { t: 1.4, r: .82, m: 'act' }, star: { t: .7, r: .8, m: 'act' }, coil: { t: .6, r: 1.1 } };
Object.assign(A, {
  smp: {}, live: 0,
  /* build one sound at a time between frames, guns and voices first */
  bake() {
    if (this.baking || !this.cx) return; this.baking = 1; const jobs = []; for (const k in TAKES) for (let i = 0; i < TAKES[k][0]; i++) jobs.push([k, i, 101 + i * 37 + k.length * 7 + k.charCodeAt(0)]); jobs.sort((a, b) => a[1] - b[1]);
    const got = (k, i, y) => { const r = this.raw = this.raw || {}; y.sz = KINDS[k] ? Math.floor(i / KINDS[k] + i) % 3 : undefined; (r[k] = r[k] || []).push(y); this.put(k, y); }, left = new Map(jobs.map(j => [j[0] + j[1], j])); let w = null, slow = false;
    const here = () => { if (slow) return; slow = true; if (w) w.terminate(); const q = [...left.values()], run = () => { const j = q.shift(); if (!j) return; got(j[0], j[1], TAKES[j[0]][1](j[2], j[1])); if (G.mode === 'play') setTimeout(run, 120); else setTimeout(run, 20); }; run(); };
    /* off to a second thread if we can, so the menus stay smooth */
    try {
      const src = `const PI=Math.PI,TAU=PI*2,SR=${SR},VR=${VR},lerp=(a,b,t)=>a+(b-a)*t,seeded=${seeded},sat=${sat},norm=${norm},G0=${JSON.stringify(G0)},VOW=${JSON.stringify(VOW)},GROANS=[${GROANS}],SNARLS=[${SNARLS}],ATTACKS=[${ATTACKS}],PAINS=[${PAINS}],DEATHS=[${DEATHS}],kin=${kin};${Svf}\n${clack}\n${blastS}\n${tailS}\n${metalS}\n${brassS}\n${throat}\n${dogS}\n${cawS}\n${impact}\n${bell}\n${clang}\n${whistle}\n${chant}\n${trainS}\nconst T={${Object.keys(TAKES).map(k => k + ':' + TAKES[k][1])}};onmessage=e=>{for(const [k,i,s] of e.data){const y=T[k](s,i);postMessage([k,i,y],[y.buffer]);}}`;
      w = new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' }))); w.onerror = here; w.onmessage = e => { if (slow) return; const [k, i, y] = e.data; left.delete(k + i); got(k, i, y); if (!left.size) w.terminate(); }; w.postMessage(jobs); setTimeout(() => { if (left.size === jobs.length) here(); }, 5000);
    } catch (e) { here(); }
  },
  put(k, y) { const w = WIDE.test(k), n = w ? y.length / 2 : y.length, b = this.cx.createBuffer(w ? 2 : 1, n, THROAT.test(k) ? VR : SR); b.copyToChannel(w ? y.subarray(0, n) : y, 0); if (w) b.copyToChannel(y.subarray(n), 1); b.sz = y.sz; (this.smp[k] = this.smp[k] || []).push(b); },
  /* pick a take, never one of the last few heard. sz: 0 middling, 1 small, 2 big, for throats that come in sizes */
  choose(k, L, sz) { const H = this.heard = this.heard || {}, h = H[k] = H[k] || [], keep = Math.min(h.length, Math.floor(L.length * .55)), old = h.slice(h.length - keep); let c = L.filter(b => !old.includes(b)); if (sz !== undefined) { const q = c.filter(b => b.sz === sz); if (q.length) c = q; } const b = pick(c.length ? c : L); h.push(b); if (h.length > 24) h.shift(); return b; },
  /* the room: a synthetic echo for each arena */
  room(i) {
    if (!this.cx || this.rm === i && this.rmc === this.cx) return; this.rm = i; this.rmc = this.cx; const c = this.cx; if (!this.xg || this.xgc !== c) { this.xgc = c; this.xg = c.createGain(); this.xs = c.createGain(); this.cv = c.createConvolver(); this.xl = c.createDynamicsCompressor(); this.xl.threshold.value = -10; this.xl.ratio.value = 4; this.xl.attack.value = .002; this.xl.release.value = .12; this.xg.connect(this.xl); this.xs.connect(this.cv); this.cv.connect(this.xl); this.xl.connect(this.comp); this.setVol(); }
    const [len, d, lp] = [[1.1, .22, 2600], [1.5, .38, 3400], [2.6, .8, 2200], [2, .5, 2800], [1.7, .42, 3000], [1.6, .36, 3200]][i], sr = c.sampleRate, n = sr * len | 0, b = c.createBuffer(2, n, sr); for (let q = 0; q < 2; q++) { const y = b.getChannelData(q), R = seeded(9 + q), f = new Svf(); for (let k = 0; k < n; k++) { const t = k / sr; y[k] = f.run(R() * 2 - 1, lp * Math.exp(-t * .8) + 300, .7).l * Math.exp(-t / d) * (t < .012 ? 0 : .5); } for (const [t, g] of [[.021, .9], [.037, .7], [.058, .55], [.083, .4]]) y[(t + q * .004) * sr | 0] += g; } this.cv.buffer = b;
  },
  duck(a, t) { if (!this.dk) return; const n = this.cx.currentTime; this.dk.gain.cancelScheduledValues(n); this.dk.gain.setTargetAtTime(a, n, .012); this.dk.gain.setTargetAtTime(1, n + t, .35); },
  /* play a baked sound. x,z: where in the world; left out means on you */
  hit(k, o) { try { return this.hit2(k, o); } catch (e) { return true; } }, /* a sound fault must never stop the game */
  hit2(k, o = {}) {
    const L = this.smp[k]; if (!L || !this.on || this.cx.state !== 'running') return false; if (this.live > 26 && !o.top) return true; this.room(G.lvi || 0); const c = this.cx, s = c.createBufferSource(), g = c.createGain(); let v = (LOUD[k] || .6) * (o.g || 1), pan = 0, lp = 0, wet = ECHO[k] || .15; s.buffer = this.choose(k, L, o.sz); s.playbackRate.value = (o.rate || 1) * rnd(.96, 1.04);
    if (o.x !== undefined) { const dx = o.x - G.cam.x, dz = o.z - G.cam.z, d = Math.hypot(dx, dz), a = Math.atan2(dx, -dz) - G.cam.yaw; pan = Math.sin(a) * Math.min(1, d / 2.5) * .85; v /= 1 + Math.pow(d / (o.far || 6), 1.5); lp = 15000 / (1 + d * .09) * (Math.cos(a) < -.2 ? .55 : 1); wet *= 1 + d * .07; if (v < .02) return true; }
    g.gain.value = v; let n = s; if (lp) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; n.connect(f); n = f; } if (o.fx === 'helm') { const a = c.createBiquadFilter(), b = c.createBiquadFilter(); a.type = 'bandpass'; a.frequency.value = 760; a.Q.value = .9; b.type = 'peaking'; b.frequency.value = 1700; b.Q.value = 5; b.gain.value = 13; n.connect(a); a.connect(b); n = b; g.gain.value *= .85; } n.connect(g); let out = g; if (c.createStereoPanner && pan) { const p = c.createStereoPanner(); p.pan.value = pan; g.connect(p); out = p; } out.connect(this.xg); const e = c.createGain(); e.gain.value = wet; out.connect(e); e.connect(this.xs); this.live++; s.onended = () => { this.live--; }; s.start(o.when ? c.currentTime + o.when : 0); if (o.duck) this.duck(o.duck, o.dt || .12); return true;
  },
  /* one shot: a blast, the metal, and the street. The echo of a burst is one echo, topped up, not a pile of them */
  shot(id, far) {
    const Q = GUNS[id], c = this.cx, L = this.smp[id], M = this.smp[this.place || 'tStreet']; if (!Q || !L || !this.on || c.state !== 'running') return false; this.room(G.lvi || 0); const now = c.currentTime, gap = now - (this.gt0 || -9); this.gt0 = now; const T = now + .001;
    if (!this.gb || this.gb.context !== c) { this.gb = c.createGain(); this.gb.connect(this.lim); } this.gb.gain.value = this.vol.sfx * .62;
    const src = (b, rate, g, at, lp) => { const s = c.createBufferSource(), v = c.createGain(); s.buffer = b; s.playbackRate.value = rate; let n = s; if (lp) { const f = c.createBiquadFilter(); f.type = 'highshelf'; f.frequency.value = 2600; f.gain.value = lp; n.connect(f); n = f; } v.gain.value = g; n.connect(v); v.connect(this.gb); s.start(at); return v; };
    /* the first shot after a pause is the loudest: nothing is covering it */
    src(this.choose(id, L), rnd(.955, 1.05), LOUD[id] * rnd(.88, 1.04) * (gap < .2 ? .86 : 1), T, rnd(-3.5, 2.5));
    if (M) { if (this.tl && gap < .5) this.tl.gain.setTargetAtTime(0, T, .05); this.tl = src(this.choose(this.place || 'tStreet', M), Q.r * rnd(.93, 1.07), LOUD.tStreet * Q.t * (gap < .16 ? .8 : 1), T, 0); }
    if (Q.m) this.hit(Q.m, { when: Q.mt || .004, g: Q.mg || rnd(.7, 1.2), top: 1 }); if (id !== 'star' && id !== 'coil' && Math.random() < .75) this.hit('brass', { when: rnd(.34, .52), g: rnd(.5, 1.1), rate: id === 'drum' ? .55 : 1 });
    this.duck(id === 'drum' ? .4 : .62, .1); return true;
  },
  /* one of the dead speaking. Everyone has a voice of their own and keeps it; not all at once */
  say(e, k, g = 1) {
    const n = G.time; if (n - (e.said || -9) < .35 && k !== 'die') return; if (n - (this.vt || -9) < (k === 'groan' ? .3 : .05)) return; this.vt = n; e.said = n; const t = e.type; if (e.vz === undefined) { e.vz = t === 'runner' || t === 'annis' ? 1 : t === 'knight' || t === 'monk' ? 2 : e.look && e.look.legs && e.look.robe ? 1 : pick([0, 0, 1, 2]); e.vp = rnd(.93, 1.07); } let rate = e.vp, sz = e.vz, fx, far = k === 'groan' ? 6 : 9;
    if (t === 'fox') { k = k === 'groan' ? 'growl' : k === 'snarl' ? pick(['growl', 'bark']) : k === 'attack' ? 'bark' : 'yelp'; sz = undefined; } else if (t === 'crow') { k = 'caw'; sz = undefined; }
    else if (t === 'brute' && k !== 'die' && k !== 'pain') { k = 'bellow'; sz = undefined; } else if (t === 'brute') rate *= .76; else if ((t === 'annis' || t === 'runner' && Math.random() < .4) && k === 'attack') { k = 'shriek'; sz = undefined; } if (e.boss) rate *= .78; if (t === 'knight' && !e.bare) fx = 'helm';
    this.hit(k, { x: e.x, z: e.z, g, rate, sz, far, fx });
  },
  /* a boot, a dragged foot, armour, or claws on stone */
  foot(e, d) { const n = G.time, t = e.type; if (n - (this.ft || -9) < .07) return; this.ft = n; const o = { x: e.x, z: e.z, far: 4 }; if (t === 'fox') return this.hit('claws', o); this.hit(t === 'brute' ? 'step' : pick(['step', 'drag']), { ...o, g: t === 'brute' ? 2.4 : e.crawl ? 1.3 : 1, rate: t === 'brute' ? .7 : e.crawl ? .8 : 1 }); if (t === 'knight') this.hit('mail', o); if (t === 'warden' || t === 'lamp') { if (Math.random() < .3) this.hit('mail', { ...o, g: .4, rate: 1.4 }); } },
  /* a bullet that found the wall instead */
  wall(x, z) { this.hit('stone', { x, z, far: 10, when: .015 }); if (Math.random() < .16) this.hit('ric', { x, z, far: 12, when: .03 }); },
  /* what is always there: wind, and the rain once it remembers to fall */
  bed(rain, wind) {
    const c = this.cx; if (!this.on || !c || c.state !== 'running') return; if (!this.wb || this.wb.c !== c) { const mk = (ty, f, q) => { const s = c.createBufferSource(), a = c.createBiquadFilter(), g = c.createGain(); s.buffer = this.noise; s.loop = true; a.type = ty; a.frequency.value = f; a.Q.value = q; g.gain.value = 0; s.connect(a); a.connect(g); g.connect(this.comp); s.playbackRate.value = rnd(.8, 1); s.start(0, Math.random()); return { a, g }; }; this.wb = { c, w: mk('bandpass', 320, .9), r: mk('highpass', 2300, .3), r2: mk('bandpass', 700, .4) }; }
    const t = c.currentTime, v = this.vol.sfx, B = this.wb, gust = .55 + .45 * Math.sin(t * .23) * Math.sin(t * .37 + 1); B.w.g.gain.setTargetAtTime(wind * gust * .16 * v, t, .4); B.w.a.frequency.setTargetAtTime(230 + 260 * gust, t, .5); B.r.g.gain.setTargetAtTime(rain * .05 * v, t, .3); B.r2.g.gain.setTargetAtTime(rain * .06 * v, t, .3);
  }
});
