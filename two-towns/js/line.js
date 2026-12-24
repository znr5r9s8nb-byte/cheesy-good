/* Two Towns – the railway between Sleaford and Loughborough. The real journey goes by way of Grantham and Nottingham with a
   change of train, and takes a good while. This one is yours to drive and takes a minute or two. The stations are in the
   right order and the distances are not. */
'use strict';
const LINE = {
  W: 30, H: 720, X: 30, /* cells wide and long; the track's x in metres */ LEN: 1440,
  /* metres from the Sleaford end. stop: you pull up here */
  ST: [['Sleaford', 60, 1], ['Rauceby', 190], ['Ancaster', 330], ['Grantham', 500, 1], ['Bottesford', 660], ['Bingham', 800], ['Nottingham', 970, 1], ['Beeston', 1110], ['East Midlands Parkway', 1240], ['Loughborough', 1380, 1]],
  z(s) { return this.H * 2 - s; },
  plan(L) {
    const T = TOWN, R0 = seeded(1857); L.hill = () => 0; L.houses = []; L.things = []; L.boats = []; for (let z = 0; z < this.H; z++) for (let x = 9; x < 21; x++) { const i = L.I(x, z); L.k[i] = K.FLOOR; L.fm.set(x > 12 && x < 17 ? [2, ...C('#5a5046')] : [7, ...C('#5f7a3a')], i * 4); }
    const styles = [['home', T.HON, 22], ['home', T.BR2, 4], ['home', T.LIM, 22], ['shop', T.BRK, 4]], put = (x, z, w, d, h, k) => { const s = styles[k]; L.houses.push({ x0: x, z0: z, x1: x + w, z1: z + d, h, kind: s[0], col: s[1], mat: s[2], ax: w > d ? 'x' : 'z', f: x > this.X ? 'w' : 'e', id: L.houses.length, row: 1, run: 1 }); };
    for (const [n, s, stop] of this.ST) { const Z = this.z(s), big = /Grantham|Nottingham/.test(n) ? 13 : stop ? 8 : 3; for (let i = 0; i < big; i++) { const side = i % 2 ? 1 : -1, w = 7 + R0() * 5 | 0, d = 7 + R0() * 4 | 0, off = 17 + (i / 2 | 0) % 3 * 13 + R0() * 4; put(side > 0 ? this.X + off : this.X - off - w, Z - 34 + (i / 2 | 0) * 13 % 68, w, d, 3.8 + (R0() * 3 | 0) * 2.75, R0() * 4 | 0); } }
    for (let i = 0; i < 26; i++) { const s = 30 + R0() * 1380, side = R0() < .5 ? 1 : -1; if (this.ST.some(q => Math.abs(q[1] - s) < 48)) continue; put(this.X + side * (26 + R0() * 40) - 5, this.z(s), 10, 8, 3.8 + (R0() * 2 | 0) * 2.75, R0() * 4 | 0); }
    for (let i = 0; i < 230; i++) { const side = R0() < .5 ? 1 : -1, x = this.X + side * (9 + R0() * R0() * 60), z = R0() * this.LEN; if (this.ST.some(q => Math.abs(this.z(q[1]) - z) < 42 && Math.abs(x - this.X) < 34) || L.houses.some(h => x > h.x0 - 3 && x < h.x1 + 3 && z > h.z0 - 3 && z < h.z1 + 3)) continue; L.things.push({ k: 'tree', x, z }); }
    L.def.start = [14, this.H - 30]; L.def.stage = [this.X, this.LEN - 60]; L.town = { W: { x: this.X, z: this.LEN - 60 } };
  },
  scenery(L, g, S) {
    TOWN.lite = 3; for (const h of L.houses) TOWN.house(L, g, h, S); TOWN.lite = 0; for (const t of L.things) TOWN.thing(L, g, t, S); const X1 = this.X, N = this.LEN;
    /* fields, each its own colour, and hedges between them */
    for (const side of [-1, 1]) for (let z = -120, i = 0; z < N + 120; i++) { const d = 46 + S() * 46, c = ['#6f8a3e', '#b8a04a', '#7f9a48', '#8a7a4a', '#c8b45a', '#5f7f3c'][S() * 6 | 0]; g.set(C(c), 7); const a = side > 0 ? X1 + 12 : X1 - 260, b = side > 0 ? X1 + 260 : X1 - 12; g.poly([[a, -.05, z], [b, -.05, z], [b, -.05, z + d], [a, -.05, z + d]], 0, -9, 0); g.set(C('#3f5a2a'), 7); const e = X1 + side * 60; g.b2(Math.min(X1 + side * 13, e), 0, z - .5, Math.max(X1 + side * 13, e), 1.1 + S() * .5, z + .5); z += d; }
    /* two tracks: one to ride, one for company */
    g.set(C('#4a3626'), 1); for (let z = 0; z < N; z += 1.7) g.box(X1, .04, z, 2.8, .08, .34); g.set(C('#a8a098'), 15); for (const s of [-.75, .75]) for (let z = 0; z < N; z += 120) g.b2(X1 + s - .05, .08, z, X1 + s + .05, .2, z + 120);
    /* telegraph poles */
    g.set(C('#4a3a2a'), 1); for (let z = 20; z < N; z += 34) { g.box(X1 - 7.4, 3.2, z, .2, 6.4, .2); g.box(X1 - 7.4, 5.8, z, 1.5, .12, .12); }
    /* platforms and name boards */
    for (const [n, s, stop] of this.ST) { const z = this.z(s), l = stop ? 34 : 14, s0 = -1; g.set(C('#a89a84'), 2); g.box(X1 + s0 * 4.1, .5, z, 4.4, 1, l * 2); g.set(C('#e8e4d8'), 0); g.box(X1 + s0 * 2.05, 1.01, z, .3, .03, l * 2);
      for (const q of stop ? [-20, 0, 20] : [0]) { g.set(C('#24483a'), 0); for (const w of [-1.5, 1.5]) g.box(X1 + s0 * 5.9, 2, z + q + w, .1, 2, .1); g.set(C('#f4f0e4'), 0); g.box(X1 + s0 * 5.9, 2.9, z + q, .08, .74, 3.9); }
      if (stop) { g.set(C('#24483a'), 0); for (let i = -3; i <= 3; i++) g.box(X1 + s0 * 5.2, 2.6, z + i * 5, .16, 3.4, .16); g.set(C('#3a3e44'), 3); g.box(X1 + s0 * 4.4, 4.3, z, 4, .16, 34); g.set(C('#ece2c4'), 0); for (let i = 0; i < 60; i++) g.box(X1 + s0 * 2.4, 4.05 - (i % 2) * .07, z - 16.5 + i * .56, .05, .42 + (i % 2) * .14, .44); } }
    /* road bridges to go under, and Nottingham and Grantham on their own skylines */
    for (const s of [265, 420, 590, 735, 885, 1040, 1175, 1310]) { const z = this.z(s); g.set(C('#7a4a3a'), 4); for (const q of [-1, 1]) g.b2(X1 + q * 4 - (q < 0 ? 3 : 0), 0, z - 3, X1 + q * 4 + (q > 0 ? 3 : 0), 5.4, z + 3); g.b2(X1 - 14, 5.4, z - 3, X1 + 14, 6.6, z + 3); g.set(C('#c8bc9c'), 0); for (const q of [-3.1, 3.1]) g.b2(X1 - 14, 6.6, z + q - .2, X1 + 14, 7.4, z + q + .2); g.set(C('#5f7a3a'), 7); for (const q of [-1, 1]) g.poly([[X1 + q * 14, 6.5, z - 3], [X1 + q * 14, 6.5, z + 3], [X1 + q * 34, 0, z + 5], [X1 + q * 34, 0, z - 5]], X1, -20, z); }
    { const z = this.z(520); g.set(C('#b8a888'), 22); g.b2(X1 + 52, 0, z, X1 + 74, 13, z + 11); g.b2(X1 + 74, 0, z + 1, X1 + 83, 30, z + 10); g.at(X1 + 78.5, 30, z + 5.5, 0, PI / 4, 0, () => g.cyl(5.6, .1, 28, 4)); } /* St Wulfram's, Grantham */
    { const z = this.z(985); g.set(C('#b0a48c'), 22); g.b2(X1 + 62, 0, z - 14, X1 + 84, 15, z + 16); g.b2(X1 + 68, 15, z - 4, X1 + 78, 24, z + 6); g.set(C('#8a9aa0'), 0); g.at(X1 + 73, 24, z + 1, 0, 0, 0, () => g.lathe([[0, 5.2], [3, 5], [6, 3.6], [8, 1.4], [8.6, .5], [12, .1]], 18)); } /* the Council House dome, Nottingham */
    { const z = this.z(1262); g.set(C('#c8c4bc'), 0); for (let i = 0; i < 4; i++) g.at(X1 + 110 + (i % 2) * 34, 0, z - 30 + i * 26, 0, 0, 0, () => g.lathe([[0, 14], [12, 10.5], [24, 8.6], [33, 8.4], [40, 9.4], [40.1, 8.9], [30, 7.8]], 20)); } /* Ratcliffe's cooling towers */
    g.set(C('#5a7038'), 7); g.poly([[X1 - 500, -.2, -400], [X1 + 500, -.2, -400], [X1 + 500, -.2, N + 400], [X1 - 500, -.2, N + 400]], 0, -9, 0);
  },
  /* ---------- the ride ---------- */
  begin(from) { /* 5: Sleaford to Loughborough. 4: the other way */
    const f = from === 5, L = this.ST.map(q => ({ n: q[0], s: f ? q[1] : this.LEN - q[1], stop: q[2] })); if (!f) L.reverse(); this.f = f; this.L = L; Object.assign(this, { s: L[0].s, v: 0, th: 0, k: 1, wait: 2.6, pax: 0, sc: 0, over: 0, done: 0, whT: 0, chT: 0, cy: 0, cp: .16, sheep: [], said: 0 });
    const R0 = seeded(Math.random() * 1e6 | 0); for (const q of [250, 610, 860, 1150]) if (R0() < .75) this.sheep.push({ s: q + R0() * 60, n: 3 + (R0() * 4 | 0), t: 0, off: 0 }); this.co = Array.from({ length: 26 }, () => ({ s: L[0].s + 90 + R0() * (L[L.length - 1].s - L[0].s - 150), got: 0 })); this.boarded = [];
    G.en = []; G.shots = []; UI.banner(f ? 'To Loughborough' : 'To Sleaford', 'Calling at ' + L.filter((q, i) => q.stop && i && i < L.length - 1).map(q => q.n).join(' and ')); UI.note('Push up to go. Pull back to brake', 'You’re driving', 5200); UI.note('Tap the right side to whistle', '', 5200); A.music('rail');
  },
  wz(s) { return this.f ? this.z(s) : s; }, dir() { return this.f ? -1 : 1; },
  next() { return this.L.slice(this.k).find(q => q.stop); },
  step(dt) {
    const last = this.L[this.L.length - 1], n = this.next(); let a = 0; const up = IN.my; if (this.wait > 0) { this.wait -= dt; this.v = 0; if (this.wait <= 0 && !this.done) { A.cue('whistle'); UI.call(this.k === 1 ? 'Right away!' : 'All aboard. Off you go'); } if (this.done && this.wait <= 0) return this.end(); } else { a = up > .15 ? 7.5 * up * (1 - this.v / 34) : up < -.15 ? 13 * up : -.35; this.v = clamp(this.v + a * dt, 0, 34); }
    /* sheep: whistle, or wait for them */
    for (const q of this.sheep) { const d = q.s - this.s; if (q.off || d < -5) continue; if (d < 130 && !q.said) { q.said = 1; UI.call('Sheep on the line. Whistle!'); } if (q.t > 0) { q.t += dt; if (q.t > 1.5) q.off = 1; } else if (d < 9) { this.v = Math.min(this.v, Math.max(0, d - 6)); } }
    if (IN.tap.jump || IN.tap.use) { if (this.whT <= 0) { this.whT = 1; A.cue('whistle'); for (const q of this.sheep) { const d = q.s - this.s; if (!q.t && !q.off && d > 0 && d < 140) { q.t = .01; UI.toast('Off they go'); W.pay(3); } } } } this.whT -= dt;
    this.s += this.v * dt; for (const c of this.co) if (!c.got && Math.abs(c.s - this.s - 5) < 2.4) { c.got = 1; W.pay(1); A.play('coin'); }
    if ((this.chT -= dt * (.6 + this.v * .32)) < 0) { this.chT = 1; if (this.v > .3 || a > 0) { A.cue('chuff', clamp(.45 + this.v / 45, 0, 1.1)); this.puff = 1; } } if (this.v > 1 && (this.ckT = (this.ckT || 0) - dt * this.v) < 0) { this.ckT = 18; A.cue('clack'); }
    for (const q of this.L) if (!q.seen && !q.stop && Math.abs(q.s - this.s) < 40) { q.seen = 1; UI.note('', q.n, 2200); }
    /* pulling up: the closer to the mark the more people get on without running */
    if (n && !this.done) { const d = n.s - this.s; if (d < 220 && !n.told) { n.told = 1; UI.call(n.n + ' next. Get ready to brake'); } if (this.v < .25 && Math.abs(d) < 26 && this.wait <= 0) this.pull(n, Math.abs(d)); else if (d < -26) { this.k = this.L.indexOf(n) + 1; if (n === last) this.pull(n, 26); else { UI.note('They’ll have to walk', 'You went past ' + n.n, 2600); A.play('deny'); } } if (n === last && d < 2 && this.v > 0) this.v = Math.max(0, this.v - 30 * dt); }
    G.shake = this.v > 20 ? .06 : 0; const z = this.wz(this.s); P.x = this.X; P.z = z; P.y = 0; this.cam(dt); this.nt = 0;
  },
  pull(n, d) { const last = n === this.L[this.L.length - 1], g = d < 4 ? 3 : d < 11 ? 2 : 1, c = g * 6 + (Math.random() * 4 | 0); this.v = 0; this.k = this.L.indexOf(n) + 1; this.wait = last ? 3 : 4.2; this.pax += c; this.sc += g; W.pay(g * 5); A.play(g > 2 ? 'epic' : 'prize'); A.cue('bell', 1.8); UI.banner(['', 'Bit of a walk', 'Nicely done', 'Spot on'][g], (last ? n.n + '. All change' : n.n + '. ' + c + ' more on board')); if (last) this.done = 1; },
  end() { const to = this.f ? 4 : 5; this.on = 0; W.d.rides = (W.d.rides || 0) + 1; W.d.bestRide = Math.max(W.d.bestRide || 0, this.sc); SAVE.put(); W.arriveBy(to, this.sc); },
  cam(dt) {
    const c = G.cam, D = this.dir(), z = this.wz(this.s); this.cy = clamp(this.cy + IN.lx * 1.2, -2.6, 2.6); this.cp = clamp(this.cp + IN.ly, -.5, .9); if (Math.abs(IN.lx) < .001) { this.ct = (this.ct || 0) + dt; if (this.ct > 2.5 && this.v > 3) { this.cy = damp(this.cy, 0, 1.6, dt); this.cp = damp(this.cp, .16, 1.6, dt); } } else this.ct = 0; IN.lx = IN.ly = 0;
    const yaw = (D < 0 ? 0 : PI) + this.cy + .22, r = 17, p = this.cp + .1; c.x = this.X - Math.sin(yaw) * r * Math.cos(p); c.z = z + D * -2 + Math.cos(yaw) * r * Math.cos(p); c.y = 3.6 + Math.sin(p) * r; c.y = Math.max(1.2, c.y); c.yaw = yaw; c.pitch = -p * .82; c.roll = Math.sin(G.time * 5) * .002 * Math.min(1, this.v / 15); c.fov = 1.02 + this.v * .004;
  },
  draw(t) {
    const D = this.dir(), z = this.wz(this.s), y = Math.sin(t * 11) * .012 * Math.min(1, this.v / 10), car = (m, o, b = 0) => R.draw(m, X(IDENT, this.X, y + b, z - D * o, 0, D < 0 ? PI : 0, 0), [1, 1, 1], -1); car('loco', 0); for (const o of [17.2, 32.4]) car('coach', o); R.light(this.X, 2.6, z + D * 9, 10, [.8, .7, .5]);
    { const c = G.cam, sx = this.X, sz = z + D * 5; if (this.puff) { this.puff = 0; for (let i = 0; i < 2; i++) part({ x: sx + rnd(-.15, .15), y: 4.1, z: sz, vx: rnd(-.6, .6), vy: rnd(3, 5), vz: D * this.v * .25, s0: .45, s1: 2.1, l: 1.7, ty: 3, k: 'soft', c: C('#ece8e0'), al: .8 }); } if (this.whT > .4) part({ x: sx, y: 3.7, z: z + D * 1.5, vx: rnd(-1, 1), vy: 6, vz: 0, s0: .15, s1: .9, l: .6, ty: 3, k: 'soft', c: C('#ffffff') }); }
    { const p = walkPose(0, 0, 'run', { S: 1 }); p.aR = [1.5, -.2, .4]; drawHuman({ x: this.X + .5 * D, y: 1.35 + y, z: z - D * 3.4, yaw: D < 0 ? 0 : PI, s: 1, face: 'kai', mv: 0 }, settle(P, p, G.dt, 9), heroLook()); }
    for (const q of this.L) if (q.stop) { const Z = this.wz(q.s); if (Math.abs(Z - z) > 130) continue; const at = q === this.next(); if (at) { R.P('glow', this.X - 2.4, 1.1, Z + D * 8, .3, this.X - 2.4, 9, Z + D * 8, 9, C('#ffe27a'), .7); R.P('glow', this.X - 3.4, 1.06, Z + D * 8, 1.6, 0, .1, 0, 7, C('#ffe27a'), .8); } for (let i = 0; i < 7; i++) { const w = q.crowd = q.crowd || Array.from({ length: 7 }, (_, j) => W.look(j * 17 + q.s | 0)), l = w[i], gone = this.k > this.L.indexOf(q) && this.wait <= 1; if (gone) continue; const jump = at && this.v < 6 && Math.abs(this.s - q.s) < 60; drawHuman({ x: this.X - 3.4 - (i % 3) * .7, y: 1, z: Z - 13 + i * 4.1, yaw: PI / 2, s: l.s, face: l.f, mv: 0 }, jump ? POSE.cheer(t + i) : POSE.idle(t + i), l.L); } }
    for (const q of this.sheep) { const d = q.s - this.s; if (q.off || d > 170 || d < -6) continue; for (let i = 0; i < q.n; i++) { const u = q.t > 0 ? q.t * 6 : 0, sd = i % 2 ? 1 : -1; R.draw('sheep', X(IDENT, this.X + (i - q.n / 2) * .9 + sd * u, Math.abs(Math.sin(t * 9 + i)) * (u ? .25 : .02), this.wz(q.s) + (i % 3 - 1) * 1.1, 0, u ? sd * PI / 2 : i * 2.1, 0), [1, 1, 1], -1); } }
    for (const q of this.co) { const d = q.s - this.s; if (q.got || d < -3 || d > 90) continue; R.draw('penny', X(IDENT, this.X, 5.1 + Math.sin(t * 3 + q.s) * .1, this.wz(q.s), 0, t * 3 + q.s, 0, 2.2), [1, 1, 1], -1, 0, .3); }
  },
  goal() { const n = this.next(); if (!n) return ['Pulling in', '']; const d = Math.round(n.s - this.s); return [this.wait > 0 && !this.done ? 'Passengers getting on' : 'Stop at ' + n.n, d > 0 ? d + ' m to go · ' + Math.round(this.v * 2.6) + ' mph' : 'Back a touch? You can’t. Brake!']; }
};
THEME.push({ ...THEME[5], fogP: [70, .0032, .6], puddle: .1 }); HUSK.push(HUSK[3]); LEVELS.push({ name: 'The line', short: 'The line', jp: '', blurb: '', ch: 0, title: '', open: 1, size: [LINE.W, LINE.H], start: [14, 690], yaw: 0, stage: [30, 1380], real: 1, stopped: [11, 57], thumb: [[14, 690, 0, 0], ['husk']], plan(L) { LINE.plan(L); } });
{ const s0 = TOWN.scenery, d0 = OPEN.dress; TOWN.scenery = function (L, g, S) { return L.i === 6 ? LINE.scenery(L, g, S) : s0.call(this, L, g, S); }; OPEN.dress = function (L, ...a) { return L.i === 6 ? true : d0.call(this, L, ...a); }; }
