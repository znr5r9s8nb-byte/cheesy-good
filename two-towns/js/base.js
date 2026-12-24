/* Two Towns – what this game changes in the shared engine. The engine files (core, actors, levels, game, town, open...) come
   from the open-town game in ../aurabreak; its shooting, waves and shops are left out, and stood in for here. */
'use strict';
const U = () => 0, perk = () => 0, unlocked = () => true, tally = () => { }, addXp = () => { };
const TAXI = { STOPS: [], map: null }, TOUR = {}, RAIL = {}, SAY = { reset() { }, on() { }, tick() { } }, CARD = {}, CUT = { tap() { }, end() { } };
/* no weapons on walls, no power-up machines */
Level.prototype.put = function () { }; Level.prototype.gun = function () { };
Object.assign(SET, { gore: 0, night: 1, vo: 1, aj: 1 });
/* extra tunes: brighter than the ones for shooting things to */
Object.assign(A.songs, {
  sleaf: { bpm: 100, ch: [[0, 7, 12, 16], [5, 12, 17, 21], [-3, 4, 9, 12], [-5, 2, 7, 11]], bass: 'x.....x.x.......', kick: 'x.......x.......', sn: '................', hat: '....x.......x...', arp: 1, pad: 1, lead: [28, , , 31, , , 28, , 24, , , , 26, , 28, , 29, , , 33, , , 31, , 29, , , , , , , , 28, , , 24, , , 21, , 24, , , , 26, , 28, , 26, , , 23, , , 19, , 23, , , , , , , ,] },
  lough: { bpm: 112, ch: [[0, 7, 12, 16], [-3, 4, 9, 12], [5, 12, 17, 21], [7, 14, 19, 23]], bass: 'x..x..x.x..x..x.', kick: 'x.......x.......', sn: '....x.......x...', hat: '..x...x...x...x.', arp: 1, pad: 1, lead: [24, , 28, , 31, , , , 36, , 35, , 31, , , , 33, , , , 31, , 28, , 24, , , , , , , , 29, , 33, , 36, , , , 33, , 31, , 29, , , , 31, , , , 35, , 38, , 31, , , , , , , ,] },
  rail: { bpm: 138, ch: [[0, 7, 12, 16], [0, 7, 12, 16], [5, 12, 17, 21], [7, 14, 19, 23]], bass: 'x.xxx.xxx.xxx.xx', kick: 'x...x...x...x...', sn: '..x...x...x...x.', hat: 'x.xxx.xxx.xxx.xx', arp: 1, lead: [28, , , 31, , , 36, , 31, , 28, , 31, , , , 28, , , 31, , , 36, , 38, , 36, , 31, , , , 33, , , 36, , , 41, , 36, , 33, , 36, , , , 35, , , 31, , , 26, , 31, , 35, , 38, , , ,] },
  dusk: { bpm: 80, ch: [[0, 7, 15], [3, 10, 15], [-4, 3, 12], [-2, 5, 14]], bass: 'x.......x.......', kick: 'x...............', sn: '................', hat: '................', pad: 1, arp: 1, lead: [] }
});
/* small sounds made on the spot */
A.cue = function (k, a = 1) {
  if (!this.on || !this.cx || this.cx.state !== 'running' || this.vol.sfx <= 0) return; const O = (...q) => this.osc(...q), N = (...q) => this.nz(...q);
  if (k === 'note') { const f = 392 * Math.pow(2, [0, 4, 7, 12][a] / 12); for (const [m, g, d] of [[1, .3, 1.5], [2, .14, 1.1], [2.76, .1, .7], [5.4, .05, .3]]) O('sine', f * m, f * m, d, g); }
  else if (k === 'bell') for (const [m, g, d] of [[.5, .3, 3.4], [1, .3, 2.6], [1.19, .16, 2], [1.5, .12, 1.6], [2, .16, 1.3], [2.7, .07, .7]]) O('sine', 220 * a * m, 220 * a * m * .998, d, g);
  else if (k === 'chuff') { N('bandpass', 620, 260, .16, .34 * a, 0, .7); N('highpass', 2600, 1400, .12, .1 * a); }
  else if (k === 'clack') { O('square', 130, 70, .04, .07); N('lowpass', 900, 300, .05, .12); O('square', 120, 65, .04, .06, .13); N('lowpass', 900, 300, .05, .1, .13); }
  else if (k === 'whistle') { for (const f of [587, 740, 880]) { O('triangle', f * .96, f, .7, .13); O('sine', f * 2, f * 2, .6, .03); } N('bandpass', 2200, 2400, .6, .05); }
  else if (k === 'quack') for (let i = 0; i < 2; i++) { O('sawtooth', 420 * a, 260 * a, .1, .12, i * .14); N('bandpass', 1300, 900, .08, .08, i * .14, 3); }
  else if (k === 'baa') { for (let i = 0; i < 7; i++) O('sawtooth', 300 + (i % 2) * 34, 280, .075, .07, i * .07); }
  else if (k === 'giggle') for (let i = 0; i < 4; i++) O('sine', (900 + Math.random() * 160) * a, 1180 * a, .07, .1, i * .1);
  else if (k === 'flap') for (let i = 0; i < 6; i++) N('bandpass', 700, 500, .05, .14 * (1 - i / 7), i * .075, 1);
  else if (k === 'snap') { N('highpass', 3000, 2000, .03, .4); N('highpass', 2600, 1500, .05, .3, .09); }
  else if (k === 'home') { O('sine', 440, 990, .5, .12); O('sine', 660, 1480, .5, .08, .06); N('highpass', 5000, 8000, .5, .04); }
  else if (k === 'cheer') { for (let i = 0; i < 9; i++) { const f = 260 + Math.random() * 320; O('sawtooth', f, f * 1.35, .5 + Math.random() * .3, .018, Math.random() * .25); } N('bandpass', 1500, 2100, .9, .12, 0, .8); }
  else if (k === 'chirp') for (let i = 0; i < 3; i++) O('sine', 2600 + Math.random() * 900, 3600, .06, .025, i * .11);
};
/* ---------- things this game needs that the engine didn't have ---------- */
const EXTRA = M => {
  const leg = (g, x, z, h, r, c) => { g.set(C(c), 0); g.at(x, 0, z, 0, 0, 0, () => g.cyl(r, r, h, 6)); };
  M('penny', g => { g.set(C('#ffc24a'), 15); g.at(0, .3, 0, PI / 2, 0, 0, () => g.lathe([[-.05, .001], [-.05, .26], [0, .3], [.05, .26], [.05, .2], [.025, .19], [.025, .001]], 20)); g.set(C('#fff0b0'), 15); for (const s of [-1, 1]) { g.box(-.04 * s, .3, s * .045, .045, .24, .02); g.box(.02 * s, .37, s * .045, .12, .045, .02); g.box(.02 * s, .29, s * .045, .12, .045, .02); g.box(.075 * s, .33, s * .045, .045, .1, .02); } });
  M('hbell', g => { g.set(C('#c89a4a'), 15); g.lathe([[-.5, .001], [-.5, .4], [-.44, .43], [-.3, .33], [-.02, .25], [.14, .2], [.2, .08], [.21, .001]], 18); g.set(C('#5a3a20'), 1); g.box(0, .3, 0, .5, .16, .16, .02); g.set(C('#2a2624'), 15); g.ball(0, -.52, 0, .08, 8); });
  M('duck', g => { g.set([1, 1, 1], 17); g.at(0, .2, 0, 0, 0, 0, () => g.ball(0, 0, 0, .17, 12)); g.at(0, .21, .12, .5, 0, 0, () => g.box(0, .02, .06, .16, .1, .2, .04)); g.at(0, .3, -.12, .35, 0, 0, () => g.cyl(.07, .06, .16, 8)); g.ball(0, .47, -.19, .095, 10); g.set(C('#f0a02a'), 0); g.box(0, .45, -.3, .09, .035, .12, .01); g.set(C('#141014'), 0); for (const s of [-1, 1]) g.ball(s * .07, .5, -.23, .016, 6); for (const s of [-1, 1]) leg(g, s * .06, 0, .1, .014, '#f0a02a'); });
  M('sheep', g => { const S = seeded(5); g.set(C('#efe8d8'), 7); g.ball(0, .62, 0, .34, 12); for (let i = 0; i < 22; i++) { const a = S() * TAU, b = (S() - .3) * 1.4; g.ball(Math.cos(a) * Math.cos(b) * .28, .64 + Math.sin(b) * .24, Math.sin(a) * Math.cos(b) * .42, .13 + S() * .05, 8); } g.set(C('#2c2624'), 0); g.box(0, .74, -.5, .2, .24, .3, .06); for (const s of [-1, 1]) { g.box(s * .16, .8, -.42, .16, .06, .09, .02); for (const z of [-.24, .24]) leg(g, s * .16, z, .36, .045, '#2c2624'); } g.set(C('#ffffff'), 0); for (const s of [-1, 1]) g.ball(s * .09, .79, -.63, .025, 6); });
  M('bird', g => { g.set(C('#8a8f9c'), 17); g.ball(0, .13, 0, .1, 9); g.at(0, .13, .1, .3, 0, 0, () => g.box(0, 0, .06, .09, .03, .16, .01)); g.set(C('#4a6a62'), 15); g.ball(0, .24, -.08, .055, 8); g.set(C('#d8a04a'), 0); g.box(0, .235, -.145, .02, .02, .04); for (const s of [-1, 1]) leg(g, s * .035, 0, .06, .008, '#c8504a'); });
  M('wing', g => { g.set(C('#a8adb8'), 17); g.poly([[0, 0, -.07], [.26, .02, -.03], [.24, .02, .07], [0, 0, .08]], 0, -1, 0); g.poly([[0, -.005, -.07], [.26, .015, -.03], [.24, .015, .07], [0, -.005, .08]], 0, 1, 0); });
  M('umb', g => { const n = 8, P1 = (i, r, y) => [Math.cos(i / n * TAU) * r, y, Math.sin(i / n * TAU) * r]; for (let i = 0; i < n; i++) { g.set(C(i % 2 ? '#f4efe2' : '#d8262e'), 17); for (const s of [-9, 9]) { g.poly([P1(i, .55, .28), P1(i + 1, .55, .28), [0, .4, 0]], 0, s, 0); g.poly([P1(i, 1.05, 0), P1(i + 1, 1.05, 0), P1(i + 1, .55, .28), P1(i, .55, .28)], 0, s, 0); } } g.set(C('#5a3a20'), 1); g.cyl(.022, .022, 1.25, 7, -.82); g.at(.07, -.82, 0, PI / 2, 0, 0, () => g.lathe([[-.02, .06], [0, .08], [.02, .06]], 10)); });
  M('lamp1', g => { g.set(C('#2a2624'), 15); g.box(0, -.3, 0, .22, .03, .22); g.box(0, -.02, 0, .22, .03, .22); g.at(0, 0, 0, 0, PI / 4, 0, () => g.cyl(.15, .03, .1, 4)); for (const a of [-1, 1]) for (const b of [-1, 1]) g.box(a * .095, -.16, b * .095, .02, .28, .02); g.at(0, .1, 0, PI / 2, 0, 0, () => g.lathe([[-.01, .05], [0, .065], [.01, .05]], 12)); g.set([2.2, 1.5, .6], 12); g.ball(0, -.17, 0, .065, 10); });
  M('sack', g => { g.set(C('#cdb890'), 17); g.lathe([[0, .001], [0, .24], [.14, .3], [.4, .26], [.52, .1], [.58, .15], [.6, .001]], 12, .8, (y, a) => 1 + .06 * Math.sin(a * 4 + y * 8)); g.set(C('#7a4a26'), 0); g.cyl(.115, .115, .04, 10, .5); });
  M('crate', g => { g.set(C('#a87a48'), 1); g.box(0, .24, 0, .66, .44, .46); g.set(C('#7a5430'), 1); for (const y of [.08, .24, .4]) for (const s of [-1, 1]) g.box(0, y, s * .235, .68, .1, .02); const S = seeded(3); for (let i = 0; i < 9; i++) { g.set(C(['#c8343a', '#e8a02a', '#5a9a3a'][i % 3]), 0); g.ball((i % 3 - 1) * .2, .48, ((i / 3 | 0) - 1) * .14, .085, 8); } });
  M('milk', g => { for (const [x, z] of [[-.1, 0], [.1, 0], [0, .15]]) g.at(x, 0, z, 0, 0, 0, () => { g.set(C('#f8f6ee'), 15); g.lathe([[0, .001], [0, .07], [.2, .07], [.28, .035], [.34, .04]], 10); g.set(C('#c8262e'), 15); g.cyl(.042, .042, .03, 10, .33); }); });
  M('paper', g => { g.set(C('#efe9da'), 0); g.at(0, .14, 0, 0, 0, PI / 2, () => g.cyl(.07, .07, .4, 9, -.2)); g.set(C('#2a2624'), 0); g.at(0, .14, 0, 0, 0, PI / 2, () => g.cyl(.074, .074, .05, 9, -.025)); });
  M('sock', g => { g.set([1, 1, 1], 17); g.box(0, .34, 0, .18, .4, .16, .05); g.box(0, .1, -.1, .18, .18, .36, .06); g.set(C('#f4efe2'), 17); g.box(0, .5, 0, .2, .09, .18, .03); });
  M('cabbage', g => { g.set(C('#7ab04a'), 7); g.ball(0, .2, 0, .2, 12); g.set(C('#a8d06a'), 7); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; g.at(Math.cos(a) * .1, .2, Math.sin(a) * .1, .4, -a, 0, () => g.ball(0, 0, 0, .15, 8)); } });
  M('balloon', g => { g.set([1, 1, 1], 15); g.lathe([[-.34, .001], [-.28, .1], [-.05, .27], [.12, .29], [.28, .2], [.35, .001]], 14); g.cyl(.03, .05, .05, 6, -.38); g.set(C('#efe9da'), 0); g.cyl(.006, .006, .9, 4, -1.28); });
  M('mask', g => { g.set(C('#f0d060'), 15); g.lathe([[-.2, .001], [-.16, .12], [0, .2], [.14, .17], [.2, .001]], 14, .4); g.set(C('#141014'), 0); for (const s of [-1, 1]) g.box(s * .08, .04, -.075, .07, .05, .03); g.box(0, -.08, -.075, .13, .03, .03); });
  M('flour', g => { g.set(C('#efe9da'), 17); g.lathe([[0, .001], [0, .22], [.12, .27], [.38, .24], [.5, .1], [.56, .13], [.57, .001]], 12, .8); g.set(C('#24487a'), 0); g.box(0, .24, -.2, .2, .14, .02); });
  M('pole', g => { g.set(C('#e8e4d8'), 0); g.cyl(.05, .04, 3.4, 8); g.set(C('#d8262e'), 17); for (const s of [-9, 9]) g.poly([[.04, 3.3, 0], [1.3, 3.1, .1], [1.2, 2.5, -.1], [.04, 2.4, 0]], 0, 2.8, s); g.set(C('#f4efe2'), 17); for (const s of [-9, 9]) g.poly([[.04, 2.95, s > 0 ? .02 : -.02], [1.26, 2.86, s > 0 ? .06 : -.06], [1.25, 2.74, s > 0 ? .06 : -.06], [.04, 2.78, s > 0 ? .02 : -.02]], 0, 2.8, s * 9); });
  M('bstop', g => { g.set(C('#5a5e64'), 15); g.cyl(.045, .045, 2.5, 8); g.set(C('#d8262e'), 0); g.box(0, 2.35, 0, .5, .5, .05, .02); g.set(C('#f4efe2'), 0); for (const s of [-1, 1]) { g.box(0, 2.42, s * .03, .3, .16, .01); g.box(-.09, 2.31, s * .03, .06, .06, .01); g.box(.09, 2.31, s * .03, .06, .06, .01); } });
  M('fold', g => { g.set(C('#9a7248'), 1); for (let i = 0; i < 14; i++) { if (i === 0 || i === 1) continue; const a = i / 14 * TAU, b = (i + 1) / 14 * TAU, r = 3.6, p = q => [Math.cos(q) * r, 0, Math.sin(q) * r]; const A1 = p(a), B1 = p(b); g.tube(A1, [A1[0], 1, A1[2]], .06, .06, 5); for (const y of [.4, .8]) g.tube([A1[0], y, A1[2]], [B1[0], y, B1[2]], .04, .04, 5); } });
};
{ const m0 = OPEN.meshes; OPEN.meshes = function (M) { m0.call(this, M); EXTRA(M); }; }
