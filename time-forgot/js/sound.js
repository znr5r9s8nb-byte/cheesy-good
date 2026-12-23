/* Time Forgot – the heavy sounds. Gunshots, Husk voices and impacts are built sample by sample when the game starts
   (no audio files), several takes of each, then played back from where they happen with echo to suit the place. */
'use strict';
const SR = 32000;
/* tunable filter: returns low, band and high outputs */
class Svf { constructor() { this.l = this.b = this.h = 0; } run(x, f, q) { const w = PI * Math.min(f, SR * .44) / SR, g = w * (15 - w * w) / (15 - 6 * w * w), k = 1 / q, a = 1 / (1 + g * (g + k)); const v3 = x - (this.i2 || 0), v1 = a * (this.i1 || 0) + g * a * v3, v2 = (this.i2 || 0) + g * v1; this.i1 = 2 * v1 - (this.i1 || 0); this.i2 = 2 * v2 - (this.i2 || 0); this.b = v1; this.l = v2; this.h = x - k * v1 - v2; return this; } }
const sat = x => Math.tanh(x);
function norm(y, pk = .95) { let m = 1e-6; for (const v of y) m = Math.max(m, Math.abs(v)); const k = pk / m; for (let i = 0; i < y.length; i++) y[i] *= k; const n = Math.min(600, y.length); for (let i = 0; i < n; i++) y[y.length - 1 - i] *= i / n; return y; }
/* phone speakers cannot play deep bass, so its overtones are added where they can be heard */
function bite(y) { const a = new Svf(), b = new Svf(); for (let i = 0; i < y.length; i++) { const l = a.run(y[i], 230, .7).l, h = y[i] - l; y[i] = sat((h * 1.7 + l * .75 + b.run(sat(l * 6), 640, .6).b * .75) * 1.15); } return y; }
/* metal parts: short ringing clacks */
function clack(y, at, g, R, fs = [2300, 3900, 5600], d = .011) { const s = at * SR | 0, f = new Svf(), ph = fs.map(() => R() * 6); for (let i = 0; i < SR * .06 && s + i < y.length; i++) { const t = i / SR; let v = f.run(R() * 2 - 1, 3800, 1.4).b * Math.exp(-t / .004) * 1.4; fs.forEach((q, k) => { v += Math.sin(ph[k] + TAU * q * t) * Math.exp(-t / (d / (1 + k * .4))) * .3; }); y[s + i] += v * g; } }
/* a gunshot: supersonic crack, chest punch, burning gas, then the walls answering */
function gunshot(o, seed) {
  const R = seeded(seed), n = SR * o.len | 0, y = new Float32Array(n), a = new Svf(), b = new Svf(), c = new Svf(), e = new Svf(); let ph = 0; const j = 1 + (R() - .5) * .1;
  for (let i = 0; i < n; i++) { const t = i / SR, w = R() * 2 - 1; let v = a.run(w, 3200, .8).h * Math.exp(-t / o.cd) * o.crack; v += (t < .0011 ? Math.sin(t / .0011 * PI * 2) : 0) * o.crack * 1.5; v += b.run(w, (o.hi * Math.exp(-t / o.bs) + o.lo) * j, 1.1).b * Math.exp(-t / o.bd) * o.body * 2.2; ph += TAU * (o.t0 * Math.exp(-t / .028) + o.t1) * j / SR; v += sat(Math.sin(ph) * 2.2) * Math.exp(-t / o.td) * o.thump; v += c.run(w, 260 + 1700 * Math.exp(-t / .12), .7).l * Math.exp(-t / o.tail) * o.air; y[i] = sat(v * o.drive); }
  for (const [d, g] of o.slap) { const k = (d + R() * .006) * SR | 0; for (let i = n - 1; i >= k; i--) y[i] += e.run(y[i - k], 2100, .6).l * g; }
  if (o.mech) for (const [t, g] of o.mech) clack(y, t + R() * .004, g, R); return norm(bite(y));
}
/* a throat: ragged vocal folds through a moving mouth, with breath, wet rattle and distortion */
function voice(o, seed) {
  const R = seeded(seed), n = SR * o.len | 0, y = new Float32Array(n), F = [new Svf(), new Svf(), new Svf()], nz = new Svf(), ch = new Svf(), v = 1 + (R() - .5) * .22, at = (c, u) => { const k = u * (c.length - 1), i = Math.min(c.length - 2, k | 0); return lerp(c[i], c[i + 1], k - i); }; let ph = 0, jit = 0, rat = 0, rt = 0;
  for (let i = 0; i < n; i++) {
    const u = i / n, t = i / SR; if (i % 90 === 0) jit = jit * .6 + (R() - .5) * o.rough; const f = at(o.f0, u) * v * (1 + jit); ph += f / SR; const p = ph % 1, cyc = Math.floor(ph) % 3; let s = (1 - 2 * p) * (cyc ? .72 : 1.15) + (p < .12 ? .8 : 0);
    s *= 1 - o.growl * (.5 + .5 * Math.sin(TAU * o.gr * t + jit * 9)); if (o.wet) { if ((rt -= 1) < 0) { rt = SR * (.012 + R() * .03); rat = .3 + R() * .7; } s *= lerp(1, rat, o.wet); }
    const w = R() * 2 - 1; s += nz.run(w, 1900, .7).b * o.breath * 1.6; let m = 0; for (let k = 0; k < 3; k++) m += F[k].run(s, at(o.fm[k], u) * (1 + (v - 1) * .5), o.q || 5).b * [1, .75, .5][k]; m += ch.run(s, 240, .8).l * o.chest; y[i] = sat(m * o.drive) * Math.min(1, u / o.a) * Math.pow(Math.max(0, 1 - Math.max(0, u - o.h) / (1 - o.h)), 1.4);
  }
  return norm(y, .9);
}
function impact(o, seed) { /* fists, bullets and bodies meeting something */
  const R = seeded(seed), n = SR * o.len | 0, y = new Float32Array(n), a = new Svf(), b = new Svf(); let ph = 0, g = 0, gt = 0; for (let i = 0; i < n; i++) { const t = i / SR, w = R() * 2 - 1; ph += TAU * (o.f0 * Math.exp(-t / .03) + o.f1) / SR; let v = sat(Math.sin(ph) * 2) * Math.exp(-t / o.td) * o.thud; if ((gt -= 1) < 0) { gt = SR * (.003 + R() * .012); g = R() * R(); } v += a.run(w, 500 + 1900 * Math.exp(-t / .05), 1.6).b * g * Math.exp(-t / o.wd) * o.wet * 3; v += b.run(w, 3000, .8).h * Math.exp(-t / .005) * o.snap; y[i] = sat(v * 1.7); }
  for (let k = 0; k < (o.crunch || 0); k++) { const s = (R() * .09) * SR | 0, f = new Svf(), q = 900 + R() * 3400, d = .003 + R() * .008; for (let i = 0; i < SR * .04 && s + i < n; i++) y[s + i] += f.run(R() * 2 - 1, q, 4).b * Math.exp(-i / SR / d) * 2.4; } return norm(y);
}
const G0 = { cd: .0035, bs: .03, td: .07, tail: .16, air: .5, drive: 2.4 };
const TAKES = {
  pop: [3, s => gunshot({ ...G0, len: .62, crack: 1.5, hi: 2600, lo: 520, bd: .05, body: 1.5, t0: 190, t1: 62, thump: 1.1, slap: [[.055, .22], [.12, .14]], mech: [[.045, .5], [.075, .35]] }, s)],
  buzz: [4, s => gunshot({ ...G0, len: .4, crack: 1.4, hi: 3100, lo: 640, bd: .036, body: 1.6, t0: 170, t1: 70, td: .05, thump: .95, tail: .1, slap: [[.05, .18], [.1, .1]], mech: [[.03, .5]] }, s)],
  drum: [3, s => gunshot({ ...G0, len: 1.15, crack: 1.2, hi: 2100, lo: 300, bs: .06, bd: .12, body: 2.1, t0: 150, t1: 40, td: .15, thump: 1.9, tail: .3, air: 1, drive: 3.4, slap: [[.07, .3], [.16, .22], [.29, .12]] }, s)],
  comet: [4, s => gunshot({ ...G0, len: .6, crack: 2, cd: .005, hi: 2700, lo: 420, bd: .055, body: 1.8, t0: 200, t1: 52, td: .08, thump: 1.4, tail: .18, air: .7, drive: 3, slap: [[.06, .26], [.13, .16], [.22, .08]], mech: [[.035, .45]] }, s)],
  long: [2, s => gunshot({ ...G0, len: 1.9, crack: 2.6, cd: .007, hi: 2500, lo: 260, bs: .07, bd: .13, body: 2, t0: 170, t1: 34, td: .2, thump: 2.1, tail: .55, air: 1.2, drive: 3.8, slap: [[.09, .34], [.21, .28], [.37, .2], [.58, .12]] }, s)],
  star: [2, s => gunshot({ ...G0, len: .7, crack: .5, hi: 900, lo: 190, bd: .09, body: 1.4, t0: 230, t1: 60, td: .13, thump: 2.1, tail: .2, air: .9, slap: [[.07, .2]], mech: [[.12, .5], [.17, .4]] }, s)],
  boom: [3, s => gunshot({ ...G0, len: 1.8, crack: 1.1, hi: 1300, lo: 120, bs: .12, bd: .32, body: 2.2, t0: 110, t1: 28, td: .34, thump: 2.4, tail: .7, air: 1.7, drive: 4.2, slap: [[.1, .3], [.24, .22], [.43, .14]] }, s)],
  coil: [3, s => { const R = seeded(s), y = gunshot({ ...G0, len: .7, crack: 2, hi: 4200, lo: 900, bd: .06, body: 1, t0: 260, t1: 60, thump: 1.2, slap: [[.05, .25]] }, s); let a = 0, at = 0, ph = 0; for (let i = 0; i < y.length; i++) { if ((at -= 1) < 0) { at = SR * (.002 + R() * .014); a = R() < .6 ? R() : 0; } ph += (96 + a * 40) / SR; y[i] += (ph % 1 < .5 ? 1 : -1) * a * (.6 + .4 * (R() * 2 - 1)) * Math.exp(-i / SR / .16) * .8; } return norm(y); }],
  pump: [2, s => { const R = seeded(s), y = new Float32Array(SR * .42), f = new Svf(); for (let i = 0; i < y.length; i++) { const t = i / SR, k = Math.exp(-(((t - .06) / .035) ** 2)) + Math.exp(-(((t - .22) / .035) ** 2)); y[i] = f.run(R() * 2 - 1, 1500, 1.2).b * k * .35; } clack(y, .1, 1, R, [1200, 2100, 3300], .02); clack(y, .26, 1.2, R, [900, 1700, 2900], .024); return norm(y, .8); }],
  /* Husks */
  groan: [5, s => voice({ len: 1.25, f0: [78, 96, 70, 58], rough: .3, growl: .65, gr: 27, breath: .5, wet: .45, chest: 1.1, fm: [[420, 620, 500], [980, 1150, 900], [2300, 2500, 2200]], drive: 2.6, a: .16, h: .5 }, s)],
  snarl: [4, s => voice({ len: .75, f0: [92, 150, 120], rough: .5, growl: .8, gr: 34, breath: .9, wet: .5, chest: 1, fm: [[520, 820, 640], [1350, 1700, 1400], [2600, 3000, 2600]], drive: 4.4, a: .07, h: .5 }, s)],
  attack: [4, s => voice({ len: .62, f0: [130, 265, 190], rough: .45, growl: .6, gr: 41, breath: 1.1, wet: .3, chest: .7, fm: [[600, 1020, 760], [1300, 1750, 1450], [2700, 3200, 2800]], drive: 6, a: .05, h: .55 }, s)],
  pain: [4, s => voice({ len: .32, f0: [170, 125, 92], rough: .5, growl: .5, gr: 38, breath: .9, wet: .4, chest: 1, fm: [[700, 560], [1400, 1150], [2700, 2400]], drive: 4.5, a: .03, h: .3 }, s)],
  die: [4, s => voice({ len: 1.15, f0: [185, 140, 88, 52], rough: .6, growl: .75, gr: 24, breath: 1.1, wet: .9, chest: 1, fm: [[820, 640, 460], [1500, 1150, 900], [2800, 2400, 2100]], drive: 4.2, a: .03, h: .28 }, s)],
  shriek: [3, s => voice({ len: .85, f0: [310, 560, 640, 420], rough: .3, growl: .45, gr: 47, breath: 1.4, wet: .2, chest: .3, fm: [[900, 1250, 1050], [1900, 2300, 2000], [3200, 3700, 3300]], drive: 6.5, a: .06, h: .55, q: 4 }, s)],
  bellow: [3, s => voice({ len: 1.35, f0: [52, 74, 60, 42], rough: .45, growl: .85, gr: 21, breath: .8, wet: .5, chest: 2, fm: [[300, 470, 360], [760, 940, 800], [1900, 2200, 1900]], drive: 5, a: .09, h: .5 }, s)],
  roar: [2, s => voice({ len: 2.1, f0: [70, 118, 104, 60, 44], rough: .5, growl: .8, gr: 29, breath: 1.1, wet: .4, chest: 1.9, fm: [[420, 760, 640, 420], [980, 1300, 1150, 900], [2300, 2900, 2500, 2100]], drive: 6.5, a: .07, h: .55 }, s)],
  hiss: [3, s => voice({ len: .55, f0: [150, 230, 170], rough: .7, growl: .9, gr: 52, breath: 2.6, wet: .2, chest: .2, fm: [[900, 1300], [2400, 2900], [4200, 4800]], drive: 3.6, a: .05, h: .4 }, s)],
  /* contact */
  flesh: [5, s => impact({ len: .2, f0: 150, f1: 58, td: .04, thud: 1.2, wd: .055, wet: 1.2, snap: .9 }, s)], crunch: [4, s => impact({ len: .3, f0: 190, f1: 60, td: .05, thud: 1.3, wd: .1, wet: 1.4, snap: 1.4, crunch: 9 }, s)],
  fall: [3, s => impact({ len: .42, f0: 95, f1: 36, td: .1, thud: 2, wd: .07, wet: .6, snap: .25 }, s)], smash: [3, s => impact({ len: .45, f0: 170, f1: 55, td: .07, thud: 1.4, wd: .05, wet: .2, snap: 1.8, crunch: 13 }, s)], claw: [3, s => impact({ len: .34, f0: 130, f1: 48, td: .06, thud: 1.4, wd: .12, wet: 1.8, snap: 1.6, crunch: 4 }, s)]
};
/* how loud each sits: guns on top, then Husks, then everything else */
const LOUD = { pop: .8, buzz: .72, drum: 1.15, comet: .88, long: 1.25, star: .9, boom: 1.05, coil: .8, pump: .42, groan: .5, snarl: .68, attack: .85, pain: .5, die: .7, shriek: .74, bellow: .9, roar: 1.15, hiss: .55, flesh: .55, crunch: .8, fall: .55, smash: .8, claw: .95 };
const ECHO = { pop: .3, buzz: .22, drum: .42, comet: .3, long: .6, star: .3, boom: .55, coil: .3, groan: .35, snarl: .3, attack: .28, die: .38, shriek: .5, bellow: .5, roar: .7, hiss: .25, fall: .2, smash: .3 };
Object.assign(A, {
  smp: {}, live: 0,
  /* build one sound at a time between frames, guns and voices first */
  bake() {
    if (this.baking || !this.cx) return; this.baking = 1; const jobs = []; for (const k in TAKES) for (let i = 0; i < TAKES[k][0]; i++) jobs.push([k, i, 101 + i * 37 + k.length * 7 + k.charCodeAt(0)]); jobs.sort((a, b) => a[1] - b[1]);
    const got = (k, i, y) => { const r = this.raw = this.raw || {}; (r[k] = r[k] || []).push(y); this.put(k, y); }, left = new Map(jobs.map(j => [j[0] + j[1], j])); let w = null, slow = false;
    const here = () => { if (slow) return; slow = true; if (w) w.terminate(); const q = [...left.values()], run = () => { const j = q.shift(); if (!j) return; got(j[0], j[1], TAKES[j[0]][1](j[2])); if (G.mode === 'play') setTimeout(run, 120); else setTimeout(run, 20); }; run(); };
    /* off to a second thread if we can, so the menus stay smooth */
    try {
      const src = `const PI=Math.PI,TAU=PI*2,SR=${SR},lerp=(a,b,t)=>a+(b-a)*t,seeded=${seeded},sat=${sat},norm=${norm},G0=${JSON.stringify(G0)};${Svf}\n${bite}\n${clack}\n${gunshot}\n${voice}\n${impact}\n${bell}\n${clang}\n${whistle}\n${chant}\n${trainS}\nconst T={${Object.keys(TAKES).map(k => k + ':' + TAKES[k][1])}};onmessage=e=>{for(const [k,i,s] of e.data){const y=T[k](s);postMessage([k,i,y],[y.buffer]);}}`;
      w = new Worker(URL.createObjectURL(new Blob([src], { type: 'text/javascript' }))); w.onerror = here; w.onmessage = e => { if (slow) return; const [k, i, y] = e.data; left.delete(k + i); got(k, i, y); if (!left.size) w.terminate(); }; w.postMessage(jobs); setTimeout(() => { if (left.size === jobs.length) here(); }, 5000);
    } catch (e) { here(); }
  },
  put(k, y) { const b = this.cx.createBuffer(1, y.length, SR); b.copyToChannel(y, 0); (this.smp[k] = this.smp[k] || []).push(b); },
  /* the room: a synthetic echo for each arena */
  room(i) {
    if (!this.cx || this.rm === i && this.rmc === this.cx) return; this.rm = i; this.rmc = this.cx; const c = this.cx; if (!this.xg || this.xgc !== c) { this.xgc = c; this.xg = c.createGain(); this.xs = c.createGain(); this.cv = c.createConvolver(); this.xl = c.createDynamicsCompressor(); this.xl.threshold.value = -10; this.xl.ratio.value = 4; this.xl.attack.value = .002; this.xl.release.value = .12; this.xg.connect(this.xl); this.xs.connect(this.cv); this.cv.connect(this.xl); this.xl.connect(this.comp); this.setVol(); }
    const [len, d, lp] = [[1.1, .22, 2600], [1.5, .38, 3400], [2.6, .8, 2200], [2, .5, 2800], [1.7, .42, 3000], [1.6, .36, 3200]][i], sr = c.sampleRate, n = sr * len | 0, b = c.createBuffer(2, n, sr); for (let q = 0; q < 2; q++) { const y = b.getChannelData(q), R = seeded(9 + q), f = new Svf(); for (let k = 0; k < n; k++) { const t = k / sr; y[k] = f.run(R() * 2 - 1, lp * Math.exp(-t * .8) + 300, .7).l * Math.exp(-t / d) * (t < .012 ? 0 : .5); } for (const [t, g] of [[.021, .9], [.037, .7], [.058, .55], [.083, .4]]) y[(t + q * .004) * sr | 0] += g; } this.cv.buffer = b;
  },
  duck(a, t) { if (!this.dk) return; const n = this.cx.currentTime; this.dk.gain.cancelScheduledValues(n); this.dk.gain.setTargetAtTime(a, n, .012); this.dk.gain.setTargetAtTime(1, n + t, .35); },
  /* play a baked sound. x,z: where in the world; left out means on you */
  hit(k, o) { try { return this.hit2(k, o); } catch (e) { return true; } }, /* a sound fault must never stop the game */
  hit2(k, o = {}) {
    const L = this.smp[k]; if (!L || !this.on || this.cx.state !== 'running') return false; if (this.live > 26 && !o.top) return true; this.room(G.lvi || 0); const c = this.cx, s = c.createBufferSource(), g = c.createGain(); let v = (LOUD[k] || .6) * (o.g || 1), pan = 0, lp = 0, wet = ECHO[k] || .15; s.buffer = L[Math.random() * L.length | 0]; s.playbackRate.value = (o.rate || 1) * rnd(.94, 1.06);
    if (o.x !== undefined) { const dx = o.x - G.cam.x, dz = o.z - G.cam.z, d = Math.hypot(dx, dz), a = Math.atan2(dx, -dz) - G.cam.yaw; pan = Math.sin(a) * Math.min(1, d / 2.5) * .85; v /= 1 + Math.pow(d / (o.far || 6), 1.5); lp = 15000 / (1 + d * .09) * (Math.cos(a) < -.2 ? .55 : 1); wet *= 1 + d * .07; if (v < .02) return true; }
    g.gain.value = v; let n = s; if (lp) { const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = lp; n.connect(f); n = f; } n.connect(g); let out = g; if (c.createStereoPanner && pan) { const p = c.createStereoPanner(); p.pan.value = pan; g.connect(p); out = p; } out.connect(this.xg); const e = c.createGain(); e.gain.value = wet; out.connect(e); e.connect(this.xs); this.live++; s.onended = () => { this.live--; }; s.start(o.when ? c.currentTime + o.when : 0); if (o.duck) this.duck(o.duck, o.dt || .12); return true;
  },
  /* one Husk speaking; not all at once */
  say(e, k, g = 1) { const n = G.time; if (n - (e.said || -9) < .35 && k !== 'die') return; if (n - (this.vt || -9) < (k === 'groan' ? .22 : .06)) return; this.vt = n; e.said = n; const r = e.boss ? .8 : e.type === 'brute' ? .72 : e.type === 'runner' ? 1.18 : e.vp || (e.vp = rnd(.84, 1.14)); if (e.type === 'fox') k = 'hiss'; else if (e.type === 'brute' && (k === 'snarl' || k === 'attack' || k === 'groan')) k = 'bellow'; else if (e.type === 'runner' && (k === 'snarl' || k === 'attack')) k = 'shriek'; this.hit(k, { x: e.x, z: e.z, g, rate: k === 'bellow' || k === 'shriek' || k === 'hiss' ? 1 : r, far: k === 'groan' ? 5.5 : 8 }); }
});
