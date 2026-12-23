/* Time Forgot – rules: player, weapons, husks, bosses, rounds, points, power-ups and checkpoints. */
'use strict';

const GUN = {
  pop: { n: 'Spite', up: 'Malice', dmg: 36, rate: 5.2, mag: 12, res: 96, sp: .008, rec: .02, zoom: 1.3, sy: 0.1, rel: 1.1, cost: 0 },
  buzz: { n: 'Hornet', up: 'Hornet Queen', dmg: 27, rate: 12.5, mag: 36, res: 252, sp: .022, rec: .011, zoom: 1.3, sy: 0.131, rel: 1.5, cost: 1000 },
  drum: { n: 'War Drum', up: 'Doom Drum', dmg: 27, pel: 8, rate: 1.55, mag: 7, res: 56, sp: .058, rec: .07, zoom: 1.18, sy: 0.1, rel: 1.9, cost: 1200, push: 3.2, fall: 1 },
  comet: { n: 'Black Comet', up: 'Extinction', dmg: 44, rate: 8, mag: 30, res: 240, sp: .011, rec: .014, zoom: 1.6, sy: 0.139, rel: 1.6, cost: 1600 },
  long: { n: 'Last Word', up: 'Full Stop', dmg: 340, rate: 1.15, mag: 6, res: 48, sp: .03, asp: .0005, rec: .085, zoom: 3.2, sy: 0.125, rel: 2, cost: 1900, pierce: 6, scope: 1, crit: 2.6 },
  star: { n: 'Jawbreaker', up: 'Worldbreaker', dmg: 420, rate: 1.25, mag: 4, res: 28, sp: .004, rec: .075, zoom: 1.25, sy: 0.169, rel: 2.2, cost: 3000, lob: 1 },
  coil: { n: 'Live Wire', up: 'Dead Circuit', dmg: 230, rate: 2.7, mag: 16, res: 112, sp: .004, rec: .035, zoom: 1.3, sy: 0.132, rel: 1.8, cost: 0, chain: 5 }
};
const PERK = {
  phoenix: { n: 'Second Life', d: 'Get back up once when you fall', cost: 500, c: C('#ff6a2a') },
  oolong: { n: 'Double Health', d: 'Take twice the hits', cost: 2000, c: C('#c8202e') },
  matcha: { n: 'Fast Reload', d: 'Reload in half the time', cost: 1500, c: C('#2fbf71') },
  chai: { n: 'Fast Feet', d: 'Move faster, dodge more often', cost: 1500, c: C('#ffd22e') },
  double: { n: 'Rapid Fire', d: 'Shoot a third faster', cost: 2500, c: C('#8a5aff') }
};
const DROP = { pAmmo: 'Max ammo', pX2: 'Double points', pStar: 'Instant kill', pBoom: 'Wipe-out', pFix: 'Windows sealed' };
const DIFF = [{ n: 'Easy', d: .5, hp: .85 }, { n: 'Standard', d: 1, hp: 1 }, { n: 'Merciless', d: 1.45, hp: 1.2 }];
const BOSSES = ['brack', 'static', 'nox', 'brack', 'ludd'];
const BNAME = { brack: 'General Brack', static: 'Madame Static', nox: 'Emperor Nox' };
const TOWNS = [3, 4], chOf = i => LEVELS[i].ch || 0; /* the towns you can visit, in story order; the first three maps are kept in the code but hidden */
const bossName = b => G.lvi >= 3 && b === 'brack' ? 'The Black Bull' : BNAME[b];
const STORY_ROUNDS = 6;

const AS = () => [0, 1, 1.5][SET.assist];
const G = { mode: 'boot', time: 0, dt: 0, fx: {}, shake: 0, en: [], shots: [], waves: [], strikes: [], drops: [], parts: [], cam: { x: 0, y: 1.6, z: 0, yaw: 0, pitch: 0, roll: 0, fov: 1, vfov: .95 }, hitstop: 0, slow: 0 };
const P = {};
/* where shots start: your eyes, or in third person the same line of sight level with your body */
const eyeP = () => { const c = G.cam; if (!G.tp) return [c.x, c.y, c.z]; const f = R.basis(c).f, b = G.boom || 0; return [c.x + f[0] * b, c.y + f[1] * b, c.z + f[2] * b]; };
const IN = { mx: 0, my: 0, lx: 0, ly: 0, fire: false, aim: false, use: false, tap: {}, touch: false };
/* fm = who pulls the trigger: 0 the gun fires itself on target, 1 fire buttons on both sides, 2 right button only */
const SET = { sens: 1, assist: 1, fm: 0, gfx: 0, map: 1, gore: 1, invert: 0, lefty: 0, sfx: 1, music: .6, flash: 1, diff: 1 };

/* ---------- particles ---------- */
function part(o) { if (G.parts.length > 420) G.parts.shift(); G.parts.push(Object.assign({ x: 0, y: 0, z: 0, vx: 0, vy: 0, vz: 0, g: 0, dr: 0, s0: .2, s1: 0, t: 0, l: .4, ty: 1, rot: rnd(TAU), spin: 0, a: 0, b: 0, k: 'glow', c: [1, 1, 1], al: 1 }, o)); }
const puff = (x, y, z, c, n = 5, s = .5, sp = 1.4) => { for (let i = 0; i < n; i++) { const a = rnd(TAU); part({ x, y, z, vx: Math.cos(a) * sp * rnd(.4, 1), vy: rnd(.3, 1.3), vz: Math.sin(a) * sp * rnd(.4, 1), dr: 3, s0: s * rnd(.5, .8), s1: s * rnd(1, 1.4), l: rnd(.35, .6), ty: 3, a: rnd(), k: 'soft', c, al: .95 }); } };
const sparks = (x, y, z, c, n = 6, sp = 6, s = .1) => { for (let i = 0; i < n; i++) { const a = rnd(TAU), e = rnd(-.4, 1.2); part({ x, y, z, vx: Math.cos(a) * Math.cos(e) * sp * rnd(.4, 1), vy: Math.sin(e) * sp, vz: Math.sin(a) * Math.cos(e) * sp * rnd(.4, 1), g: 11, dr: 1.5, s0: s * rnd(.7, 1.4), l: rnd(.2, .5), ty: 1, spin: 6, c }); } };
const burst = (x, y, z, c, s, l = .14, n = 7) => { s *= clamp(Math.hypot(x - G.cam.x, z - G.cam.z) / 7, .3, 1); part({ x, y, z, s0: s * .7, s1: s, l, ty: 4, a: n + 2, b: rnd(), c }); };
const ring = (x, y, z, c, s0, s1, l = .3, ty = 2, th = .14) => part({ x, y, z, s0, s1, l, ty, a: th, c, rot: 0 });
const word = (w, x, y, z, s = .8, l = .55) => part({ x, y, z, vy: 1.1, dr: 2, s0: s * .72, s1: s * .55, l: l * .8, ty: 6, a: CELL[w], k: 'soft', rot: rnd(-.2, .2) });
const shock = (n, t) => { if (SET.flash) { G.fx.impact = 1; G.impactT = n; G.fx.tint = t || [1, .95, .8]; } };

const MARKS = [];
function mark(x, y, z, n, s, ty = 12, c = [.05, .03, .06]) { if (MARKS.length > 90) MARKS.shift(); MARKS.push([x, y, z, s, n[0], n[1], n[2], ty, c]); }
/* blood: nearly black, so it reads as the shadow leaking out. All of it is behind one setting */
const BLOOD = C('#5e0410');
function blood(p, d, k) {
  if (!SET.gore) { sparks(p[0], p[1], p[2], C('#ffd9a0'), 2, 4, .08); return; }
  part({ x: p[0], y: p[1], z: p[2], vx: d[0] * .8, vy: .3, vz: d[2] * .8, s0: .035, s1: .075 + k * .035, l: .16 + k * .03, ty: 3, a: rnd(), k: 'soft', c: C('#6e0814'), al: .9 }); const n = 3 + k * 4 | 0;
  for (let i = 0; i < n; i++) { const b = Math.random() < .62 ? 1 : -.7, v = rnd(1.5, 4.5) * (1 + k * .25); part({ x: p[0], y: p[1], z: p[2], vx: d[0] * v * b + rnd(-1.3, 1.3), vy: d[1] * v * b + rnd(.2, 2.4), vz: d[2] * v * b + rnd(-1.3, 1.3), g: 10, s0: rnd(.014, .036) * (1 + k * .22), s1: .012, l: rnd(.4, .8), ty: 14, k: 'soft', c: BLOOD }); }
  part({ seg: 1, x: p[0], y: p[1], z: p[2], x2: p[0] + d[0] * (.35 + k * .3) + rnd(-.2, .2), y2: p[1] + d[1] * .4 + rnd(-.05, .3), z2: p[2] + d[2] * (.35 + k * .3) + rnd(-.2, .2), s0: .03 + k * .014, l: .13, ty: 5, k: 'soft', c: BLOOD, dk: 1 });
  if (Math.random() < .3 + k * .25) { const f = rnd(.2, .9 + k * .3); if (G.lv.walk(p[0] + d[0] * f, p[2] + d[2] * f)) mark(p[0] + d[0] * f + rnd(-.25, .25), .003 + rnd(.004), p[2] + d[2] * f + rnd(-.25, .25), [0, 1, 0], rnd(.1, .2) * (1 + k * .35), 13, BLOOD); }
  if (Math.random() < .35 + k * .3) { const e = [d[0] + rnd(-.25, .25), d[1] + rnd(-.3, .15), d[2] + rnd(-.25, .25)], l = Math.hypot(...e), q = e.map(v => v / l), h = G.lv.ray(p, q, 3.6); if (h) mark(p[0] + q[0] * h.t, p[1] + q[1] * h.t, p[2] + q[2] * h.t, h.n, rnd(.16, .3) * (1 + k * .35), 13, BLOOD); }
}
function wound(e, p, crit, r) {
  if (e.type === 'fox') return; const L = e.wounds = e.wounds || [], c = Math.cos(e.yaw), s = Math.sin(e.yaw), o = crit ? headOf(e) : [e.x, 0, e.z], dx = p[0] - o[0], dz = p[2] - o[2], a = Math.atan2(dx * c + dz * s, dx * s - dz * c); if (L.length > 8) L.splice(L.findIndex(q => !q.h) + 1 || 1, 1);
  L.push(crit ? { h: 1, a: clamp(a, -1.4, 1.4) + rnd(-.12, .12), e: clamp(Math.asin(clamp((p[1] - o[1]) / o[3], -.9, .9)) * .6, -.5, .75), r, k: Math.random() * 3 | 0, t: rnd(-.5, .5) } : { a: a + rnd(-.15, .15), y: clamp((p[1] - e.y) / e.T.s - .98, .05, .46), r, k: Math.random() * 3 | 0, t: rnd(-.4, .4) });
}
/* spent brass */
const CASES = [];
function eject(id) { if (G.tp || id === 'coil' || id === 'star') return; const B = R.basis(G.cam), o = G.cam, a = P.aim; if (CASES.length > 22) CASES.shift(); const q = (r, u, f, i) => B.r[i] * r + B.u[i] * u + B.f[i] * f, v = rnd(1.6, 2.4); CASES.push({ m: id === 'drum' ? 'shell' : 'case', s: id === 'drum' ? .62 : id === 'pop' || id === 'buzz' ? .7 : 1.05, x: o.x + q(.24 * (1 - a) + .03, -.15, .5, 0), y: o.y + q(.24 * (1 - a) + .03, -.15, .5, 1), z: o.z + q(.24 * (1 - a) + .03, -.15, .5, 2), vx: q(v, 1.5, rnd(-.5, .2), 0) + P.vx, vy: q(v, 1.5, 0, 1) + .8, vz: q(v, 1.5, rnd(-.5, .2), 2) + P.vz, a: rnd(TAU), b: rnd(TAU), w: rnd(14, 26), t: 0 }); }
/* what hangs in the air: embers over the dojo, motes in the citadel */
function air(c) { const T = G.lvi, t = G.time; if (T === 1) return; for (let i = 0; i < (R.tier > 2 ? 80 : 34); i++) { const h = i * 12.9898, sp = .25 + (i % 7) * .07, w = 15, x = c.x + ((Math.sin(h) * 43.7 + t * sp * (T ? .3 : 1.1) - c.x) % w + w * 1.5) % w - w / 2, z = c.z + ((Math.cos(h) * 51.3 + t * sp * .5 - c.z) % w + w * 1.5) % w - w / 2, y = ((i * .37 + t * sp * .55) % 4.4), fl = .5 + .5 * Math.sin(t * 5 + i * 2.1), a = Math.sin(y / 4.4 * PI); if (Math.hypot(x - c.x, z - c.z) < 1.2) continue; R.P('glow', x + Math.sin(t + i) * .3, y + .1, z, .012 + .012 * fl, 0, 0, 0, 0, T >= 3 ? C('#d8c890') : T ? C('#6ff0d8') : C('#ff7a2a'), a * (.4 + .6 * fl)); } }
function drawParts(dt) {
  for (const m of MARKS) R.P('soft', m[0], m[1], m[2], m[3], m[4], m[5], m[6], m[7], m[8], 1);
  for (let i = CASES.length - 1; i >= 0; i--) { const q = CASES[i]; q.t += dt; if (q.t > 4) { CASES.splice(i, 1); continue; } if (!q.still) { q.vy -= 11 * dt; q.x += q.vx * dt; q.y += q.vy * dt; q.z += q.vz * dt; q.a += q.w * dt; q.b += q.w * .6 * dt; if (q.y < .012) { q.y = .012; if (Math.abs(q.vy) < .9) { q.still = 1; q.a = PI / 2; } q.vy *= -.38; q.vx *= .5; q.vz *= .5; q.w *= .5; } } R.draw(q.m, X(IDENT, q.x, q.y, q.z, q.a, q.b, 0, q.s), [1, 1, 1], -1); }
  for (let i = G.parts.length - 1; i >= 0; i--) {
    const p = G.parts[i]; p.t += dt; if (p.t >= p.l) { G.parts.splice(i, 1); continue; }
    const k = Math.exp(-p.dr * dt); p.vx *= k; p.vy = p.vy * k - p.g * dt; p.vz *= k; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.g && p.y < .04) { p.y = .04; p.vy *= -.4; } p.rot += p.spin * dt;
    const u = p.t / p.l, s = p.ty === 1 ? p.s0 * (1 - u) : lerp(p.s0, p.s1, 1 - (1 - u) * (1 - u)), al = p.ty === 3 ? 1 - u * u : p.ty === 6 ? 1 : u > .6 ? 1 - (u - .6) / .4 : 1;
    if (p.seg) R.P(p.k, p.x, p.y, p.z, p.s0 * (1 - u), p.x2, p.y2, p.z2, p.dk ? 15 : p.ty, p.c); else R.P(p.k, p.x, p.y, p.z, s, p.rot, p.ty === 2 || p.ty === 7 ? p.a * (1 - u) + .02 : p.a, 0, p.ty, p.c, al * p.al);
  }
}

/* ---------- run set-up ---------- */
/* a gun has four levels. Each adds damage and ammo; the last changes how it works (GUN[id].top, in missions.js) */
const gstat = w => { const g = GUN[w.id], n = w.lv || 0, m = n > 2 && g.top || {}, k = [1, 1.2, 1.4, 1.6][n]; return { ...g, ...m, n: n > 2 ? g.up : g.n, dmg: g.dmg * [1, 1.25, 1.5, 1.8][n], rel: g.rel / (1 + .15 * n), mag: m.mag || Math.round(g.mag * k), res: Math.round(g.res * k * (EXTRA.has('ammo') ? 1.5 : 1)) }; };
const blankGun = id => { const lv = SAVE.d.lv[id] || 0, g = gstat({ id, lv }); return { id, lv, up: lv > 2, mag: g.mag, res: g.res }; };
function newRun(lvi, story, cp) {
  const roam = !!(G.openNext || cp && cp.open); G.openNext = 0;
  const tour = lvi >= 3 && lvi <= 4 && !roam && !G.railNext && !G.taxiNext, map = tour && lvi === 3 ? 5 : lvi; if (!G.lv || G.lv.i !== map || G.lvUsed) G.lv = new Level(map); G.lvi = lvi; G.lvUsed = true;
  const L = G.lv, [x, z] = L.world(...L.def.start);
  const rail = G.railNext || 0; G.railNext = 0; el('hud').classList.toggle('rail', !!rail);
  const taxi = G.taxiNext || 0; G.taxiNext = 0; el('hud').classList.toggle('taxi', !!taxi);
  Object.assign(G, { tour, rail, taxi, open: (roam || !!LEVELS[lvi].open) && !rail && !taxi, story, round: 0, state: 'inter', stT: 1.5, en: [], shots: [], waves: [], strikes: [], drops: [], parts: [], toSpawn: 0, spT: 0, kills: 0, crits: 0, perfects: 0, x2: 0, insta: 0, boss: null, clash: null, slow: 0, hitstop: 0, shake: 0, time0: G.time, flowT: 0, dropGap: 0, later: [], stk: 0, stkT: -9, trk: null, endT: 0, seals: 0, hint: 0, shotsF: 0, shotsH: 0, bossSaid: 0, met: null, hello: null, helloT: 0, bolt: 0, burns: [], quakes: [], dark: 0, train: null });
  MARKS.length = 0; CASES.length = 0;
  Object.assign(P, { x, z, y: 0, yaw: L.def.yaw, pitch: 0, vx: 0, vz: 0, hp: 100, max: 100, pts: [500, 1500, 2500, 3000][story ? chOf(lvi) : 0], score: 0, guns: [blankGun('pop')], gi: 0, cool: 0, relT: 0, relD: 1, aim: 0, dashT: 0, dashCd: 0, inv: 0, up: {}, slots: 2, shotN: 0, zm: 0, adsT: 0, idleT: 0, melT: 0, dirT: 0, perks: {}, rec: 0, recY: 0, bob: 0, hurtT: 9, swap: 0, kick: 0, dead: false, swayX: 0, swayY: 0, down: 0, run: 0, lr: 0, back: 0, perf: 0, drink: 0, autoRel: 0, flash: 0, vy: 0, air: 0, dj: 1, jb: 0, coy: 0, mant: null, zip: null, ride: null, climb: 0, flip: 0, cy: 0, by: L.def.yaw, ph: 0, land: 0, jumps: 0, bounces: 0, safe: [x, z], pz: null, muz: null }); G.boom = 0; G.cam.fov = 1; G.ts = 1;
  { const s = SAVE.d.start; if (s !== 'pop' && unlocked('g', s)) { P.guns.push(blankGun(s)); P.gi = 1; } else if (story && chOf(lvi) > 0) { P.guns.push(blankGun('buzz')); P.gi = 1; } P.pts += perk('pts'); P.max = P.hp = 100 + perk('hp'); if (perk('life')) P.perks.phoenix = 1; }
  Object.assign(G, { xp: 0, ups: [], conDone: [], goal: null, goalT: 0, pickDue: false, hitR: 0, left: 0, xp0: SAVE.d.xp, best0: SAVE.d.best[lvi] || 0 });
  if (cp) { Object.assign(P, { pts: cp.pts, score: cp.score, guns: cp.guns.map(g => ({ ...blankGun(g.id, g.up), res: Math.max(g.res, gstat(g).res * .5 | 0) })), perks: { ...cp.perks }, up: { ...cp.up }, slots: cp.slots || 2, gi: 0 }); P.max = P.hp = (100 + perk('hp') + 25 * U('hp')) * (P.perks.oolong ? 2 : 1); for (const d of cp.doors) if (L.doors[d]) { L.doors[d].opening = true; L.doors[d].open = 1; } L.power = cp.power; G.round = cp.round - 1; G.kills = cp.kills || 0; }
  SAY.reset(); L.reachDirty = true; L.flow(P.x, P.z); G.fx = { speed: 0, impact: 0, hurt: 0, slow: 0, fade: 1 }; A.music('battle' + lvi); UI.hudReset(); if (G.open) OPEN.begin(cp); if (G.tour) TOUR.begin(cp);
}
function checkpoint() { return { lvi: G.lvi, story: G.story, round: G.round, pts: P.pts, score: P.score, guns: P.guns.map(g => ({ id: g.id, up: g.up, res: g.res })), perks: { ...P.perks }, up: { ...P.up }, slots: P.slots, doors: G.lv.doors.filter(d => d.opening).map(d => d.id), power: G.lv.power, kills: G.kills, open: G.open ? OPEN.save() : 0 }; }

/* ---------- rounds ---------- */
const isBossRound = () => G.story ? G.round === STORY_ROUNDS : G.round % 8 === 0;
const isFoxRound = () => G.story ? G.round === 4 : G.round % 5 === 0 && !isBossRound();
function startRound() {
  G.round++; const r = G.round, e = r + (G.story ? chOf(G.lvi) * 3 : 0); G.eff = e; G.state = 'fight'; G.spT = 1.2; G.roundDrops = 0; G.seals = 0; G.toSpawn = Math.min(90, Math.round(7 + r * 4 + (G.story ? chOf(G.lvi) * 4 : 0))); G.fox = isFoxRound();
  if (G.fox) G.toSpawn = Math.round(8 + r * 1.6 + chOf(G.lvi) * 2);
  G.hitR = 0; G.total = G.toSpawn; if (!G.story) tally('round', r); SAVE.cp(checkpoint());
  if (isBossRound()) { G.toSpawn = 0; const b = !G.story && G.round % 16 === 0 ? 'toll' : BOSSES[G.lvi]; for (const w of P.guns) Object.assign(w, blankGun(w.id, w.up)); if (G.tour) TOUR.arrive();
    if (G.story && !G.bossSaid) { G.bossSaid = 1; UI.cut('boss' + G.lvi, () => { if (G.tour) { if (G.lvi === 3) TOUR.reload(); TOUR.arrive(); } spawnBoss(b); A.music('boss'); G.mode = 'play'; }); return; } spawnBoss(b); A.music('boss'); UI.banner('Round ' + r, bossName(b)); A.play('gong'); return; }
  if (G.tour) TOUR.arrive(); UI.banner('Round ' + r, G.fox ? (G.lvi >= 3 ? 'The black dogs are out' : 'Shade foxes!') : G.tour ? TOUR.at(r)[0].replace(/^the/, 'The') : r === 1 ? LEVELS[G.lvi].name : ''); if (G.lvi >= 3) { G.bolt = LEVELS[G.lvi].bolt ? .5 : 0; A.hit('bell', { top: 1 }) || A.play('gong'); } else A.play('gong'); G.later.push({ t: 2.4, say: r === 1 ? 'start' : 'r' + r });
}
const hpFor = e => 70 * (e < 9 ? 1 + .42 * (e - 1) : (1 + .42 * 8) * Math.pow(1.12, e - 9)) * DIFF[SET.diff].hp;
const TYPE = {
  husk: { hp: 1, s: 1, r: .4, reach: 1.7, dmg: 30, wind: .5 }, runner: { hp: .7, s: .97, r: .38, reach: 1.7, dmg: 26, wind: .38 }, brute: { hp: 4, s: 1.36, r: .62, reach: 2.4, dmg: 48, wind: .75 }, hexer: { hp: 1.2, s: 1.04, r: .4, reach: 0, dmg: 28, wind: .8 }, fox: { hp: .5, s: 1, r: .36, reach: 1.9, dmg: 20, wind: .32 }
};
function spawn(type, w) {
  const T = TYPE[type], e = G.eff, lv = G.lvi; w = w || (G.tour ? TOUR.spot() : pickWin()); if (!w) return;
  const sp = type === 'husk' ? Math.min(3.4, 1.35 + e * .13 + rnd(.7)) : type === 'runner' ? 4.5 + rnd(.8) : type === 'brute' ? 1.9 : type === 'hexer' ? 2.3 : type === 'fox' ? 6 : type === 'knight' ? Math.min(2.3, 1.3 + e * .06 + rnd(.3)) : type === 'annis' ? 2.7 : type === 'monk' ? 1.9 : Math.min(3.2, 1.7 + e * .1 + rnd(.4)); ERA.hello(type);
  const o = { type, T, x: w.sx + (w.rift ? 0 : rnd(-1, 1) * (w.dz ? 1 : .2)), z: w.sz + (w.rift ? 0 : rnd(-1, 1) * (w.dx ? 1 : .2)), y: 0, yaw: 0, hp: hpFor(e) * T.hp, sp, rise: 1, ph: rnd(TAU), mv: 0, wind: 0, cool: 0, fl: 0, stag: 0, kx: 0, kz: 0, look: type === 'fox' ? null : huskLook(type, lv), face: type === 'husk' ? pick(['husk1', 'husk2']) : CELL[type] !== undefined ? type : 'husk1', brk: 0, dT: rnd(.2), direct: false, orbT: rnd(1.5, 3), stuck: 0, lx: 0, lz: 0, id: Math.random(), gait: { limp: Math.random() < .35 ? rnd(.4, 1) : 0, hunch: rnd(), arm: Math.random() < .55 ? rnd(.75, 1) : rnd(.0, .4), tilt: rnd(-.3, .3), sway: rnd(.7, 1.5) }, jerk: 0, jT: rnd(1, 5), dv: Math.random() };
  o.mhp = o.hp; o.yaw = Math.atan2(P.x - o.x, -(P.z - o.z)); if (w.rift) w.busy = 1.2; puff(o.x, .2, o.z, C('#3a1a5a'), 5, .6); G.en.push(o); return o;
}
function pickWin() { const a = G.lv.wins.filter(w => w.active && Math.hypot(w.x - P.x, w.z - P.z) > (w.rift ? 5 : 2)); if (!a.length) return G.lv.wins.find(w => w.active); a.sort((p, q) => Math.hypot(p.x - P.x, p.z - P.z) - Math.hypot(q.x - P.x, q.z - P.z)); return a[Math.random() * Math.min(5, a.length) | 0]; }
function rollType() { if (G.fox) return 'fox'; const e = G.eff, r = Math.random(), br = e >= 4 ? Math.min(.12, .03 + (e - 4) * .012) : 0, hx = e >= 5 ? Math.min(.14, .05 + (e - 5) * .012) : 0, ru = e >= 2 ? Math.min(.45, (e - 1) * .07) : 0; const n = t => G.en.filter(x => x.type === t && !x.dead).length; if (G.lvi >= 3) { const q = ERA.roll(n); if (q) return q; } if (r < br && n('brute') < 3) return 'brute'; if (r < br + hx && n('hexer') < 3) return 'hexer'; if (r < br + hx + ru) return 'runner'; return 'husk'; }

/* ---------- damage ---------- */
function award(n, at) { if (G.open && at && OPEN.has('ticket')) n *= 1.2; n = Math.round(n * (G.x2 > 0 ? 2 : 1) * (1 + .15 * U('pts')) / 5) * 5; if (at && n) UI.pop(n, at[0], at[1], at[2], at[3]); P.pts += n; P.score += n; UI.pts(n); }
function hurtEnemy(e, d, crit, how) {
  if (e.dead || e.rise > .55) return false;
  if (!e.boss) d = LBORO.guard(e, d); if (G.open) d = OPEN.boost(d);
  if (e.boss) { if (e.wall) d *= .06; if (e.shield > 0) { d *= .25; if (Math.random() < .3) A.play('empty'); } if (e.stun > 0) d *= 1.6; if (G.clash) return false; }
  else if (G.insta > 0) d = 1e9; else if (e.type === 'knight') d = ERA.hit(e, d, crit, how); else if (e.type === 'brute' && !crit && how !== 'beam' && how !== 'boom') d *= .65;
  if (crit && !e.boss && !e.elite && !(e.ward > 0) && /^(husk|runner|lamp|ludd|warden|fox)$/.test(e.type)) d = Math.max(d, e.hp); /* a clean headshot always drops the ordinary ones */
  e.hp -= d; e.fl = .05; e.stag = Math.min(U('slow') ? .9 : .25, e.stag + (e.boss ? 0 : U('slow') ? .3 : .09)); if (e.boss && G.story && e.k === 'nox' && !e.clashed && e.hp < e.mhp * .1) { e.hp = e.mhp * .1; startClash(e); return false; }
  if (e.hp > 0) return false; killEnemy(e, crit, how); return true;
}
function killEnemy(e, crit, how) {
  e.dead = .0001; e.wind = 0; const h = e.boss ? 2 : e.type === 'fox' ? .6 : 1.15 * e.T.s; G.kills++; streak(how); const c = pick([C('#ff2f45'), C('#f4f0ff'), C('#5ff5ff')]);
  { const fx = Math.sin(e.yaw), fz = -Math.cos(e.yaw), dx = e.hx ?? e.x - P.x, dz = e.hz ?? e.z - P.z, l = Math.hypot(dx, dz) || 1; e.fd = e.dv > .62 ? -1 : fx * dx + fz * dz < 0 ? 1 : -1; if (!e.boss && e.type !== 'fox' && e.dv < .3) e.spin = (e.hs || 1) * -1.1; const k = how === 'boom' || how === 'mel' ? 5 : crit ? 2.6 : 3.4; e.kx = dx / l * k; e.kz = dz / l * k; if (SET.gore && !e.boss && how !== 'boom2') { const c = crit ? headOf(e) : [e.x, 1.1 * e.T.s, e.z]; blood([c[0], c[1], c[2]], [dx / l, .1, dz / l], crit || how === 'boom' ? 3 : 1.8); if (crit) for (let i = 0; i < 3; i++) wound(e, [c[0] - dx / l * .2 + rnd(-.12, .12), c[1] + rnd(-.1, .12), c[2] - dz / l * .2 + rnd(-.12, .12)], true, rnd(.05, .085)); } }
  if (crit || e.boss || how === 'mel') slash(e.x, h, e.z, e.boss ? 5 : 2.4, true);
  burst(e.x, h, e.z, crit ? C('#ffffff') : C('#ff5a5a'), e.boss ? 5 : crit ? 1 : .6, .12, 9); if (e.boss || !SET.gore) ring(e.x, h, e.z, c, .2, e.boss ? 7 : 1.1, .24); if (e.boss || e.type === 'fox' || !SET.gore) { sparks(e.x, h, e.z, c, 9, 7, .15); puff(e.x, h * .6, e.z, C('#1c1026'), 6, .7); }
  e.wisp = c;
  if (e.boss) { bossDown(e); return; } ERA.die(e, how);
  if (Math.random() < (crit ? .45 : .85) && how !== 'boom2') A.say(e, 'die');
  if (crit) G.crits++; else if (Math.random() < .12) word(pick(['don', 'baki', 'zudo']), e.x, h + .8, e.z, .7);
  A.play('kill', Math.min(12, G.stk || 1)); award(how === 'boom2' ? 0 : how === 'mel' ? 130 : crit ? 100 : 60, [e.x, h + .55, e.z, crit || how === 'mel']); addXp(crit ? 12 : 8); tally('kill'); if (crit) tally('head'); const wid = P.guns[P.gi].id; if (how !== 'boom2') tally(wid);
  if (U('leech')) P.hp = Math.min(P.max, P.hp + 4 * U('leech')); if (crit && U('ammo')) { const w = P.guns[P.gi]; w.mag = Math.min(gstat(w).mag, w.mag + 2 * U('ammo')); } if (U('boom') && how !== 'boom' && how !== 'boom2' && Math.random() < .12 * U('boom')) G.later.push({ t: .08, x: e.x, z: e.z }); if (crit && U('zap') && how !== 'zap') chain(e, [e.x, h, e.z], { dmg: hpFor(G.eff) * .55 * U('zap') / .7, chain: 2 }); if (crit) G.hitstop = Math.max(G.hitstop, .035);
  if (!G.rail && G.dropGap <= 0 && G.roundDrops < 3 && !G.boss && Math.random() < (.05 + (G.roundDrops ? 0 : Math.max(0, .14 - G.toSpawn * .004))) * (1 + .6 * U('luck')) || !G.rail && G.boss && Math.random() < .22) dropAt(e.x, e.z, G.boss ? pick(['pAmmo', 'pAmmo', 'pX2']) : null);
  if (G.fox && G.toSpawn <= 0 && !G.en.some(q => !q.dead)) dropAt(e.x, e.z, 'pAmmo');
}
/* a cut across the frame at the moment a Husk breaks */
function slash(x, y, z, l, big) { const B = R.basis(G.cam), a = rnd(-.9, .9) + (Math.random() < .5 ? PI : 0), c = Math.cos(a) * l * .5, s = Math.sin(a) * l * .5, q = (k, w, col, t) => part({ seg: 1, x: x - B.r[0] * c - B.u[0] * s - B.f[0] * .3, y: y - B.r[1] * c - B.u[1] * s, z: z - B.r[2] * c - B.u[2] * s - B.f[2] * .3, x2: x + B.r[0] * c + B.u[0] * s - B.f[0] * .3, y2: y + B.r[1] * c + B.u[1] * s, z2: z + B.r[2] * c + B.u[2] * s - B.f[2] * .3, s0: w, l: t, ty: 5, k, c: col }); q('soft', l * .045, C('#0c0612'), .2); q('glow', l * .02, big ? C('#ff2f45') : C('#ffffff'), .2); }
const RANK = [[4, 'Vicious', 50], [7, 'Savage', 100], [11, 'Merciless', 200], [16, 'Unstoppable', 400]];
function streak(how) { if (how === 'boom2') return; G.stk = G.time - (G.stkT || -9) < 2.8 ? (G.stk || 0) + 1 : 1; G.stkT = G.time; const r = RANK.find(q => q[0] === G.stk); if (r) { if (G.stk === 7) tally('streak'); UI.kick(r[1] + '!'); award(r[2]); A.play('perfect'); if (r[2] > 100) shock(.05, [1, .12, .2]); } }
function dropAt(x, z, ty) { if (G.open) { const y = G.lv.ground(x, z, 60); G.roundDrops++; G.dropGap = 12; G.drops.push({ x, z, y: y > 0 ? y : 0, ty: ty || pick(['pAmmo', 'pX2', 'pStar', 'pBoom']), t: 20 }); return; } if (!G.lv.walk(x, z)) { const w = G.lv.wins.reduce((a, b) => Math.hypot(a.x - x, a.z - z) < Math.hypot(b.x - x, b.z - z) ? a : b); x = w.x - w.dx * 1.8; z = w.z - w.dz * 1.8; } G.roundDrops++; G.dropGap = 12; G.drops.push({ x, z, ty: ty || pick(['pAmmo', 'pX2', 'pStar', 'pBoom', 'pFix']), t: 20 }); }
function hurtPlayer(d, x, z, kind) {
  return NIGHT.hurt(x, z);
  if (P.dead || G.mode !== 'play' || G.clash) return; if (P.dashT > 0 || P.perf > 0) { if (!(P.perf > 0)) perfect(); return; } if (P.inv > 0) return;
  P.hp -= d * DIFF[SET.diff].d; P.hurtT = 0; P.inv = .28; G.hitR = 1; G.shake = Math.max(G.shake, .5); A.play('hurt'); UI.hitDir(Math.atan2(x - P.x, -(z - P.z)) - P.yaw);
  if (P.hp <= 0) { if (P.perks.phoenix) { delete P.perks.phoenix; P.hp = P.max; P.inv = 3; UI.banner('Second Life', 'Back on your feet'); A.play('blast'); shock(.08, [1, .7, .3]); blast(P.x, 1, P.z, 7, 1e6, 'boom'); return; } P.hp = 0; P.dead = true; P.zip = P.mant = P.ride = null; G.endT = 0; A.play('down'); A.music('calm'); G.slow = 2; }
}
function perfect() { P.perf = .4; G.slow = 1.25; G.perfects++; A.play('perfect'); award(50); const f = R.basis(G.cam).f; word('dodge', P.x + f[0] * 3, 2, P.z + f[2] * 3, .7, .5); }
function blast(x, y, z, r, d, how) {
  mark(x, 0, z, [0, 1, 0], r * .42); burst(x, y, z, C('#ffb03a'), r * .55, .18, 11); burst(x, y, z, C('#ff5a2a'), r * .75, .12, 13); ring(x, y, z, C('#fff2c0'), .4, r * 1.2, .35); puff(x, y, z, C('#ffd0a0'), 9, r * .32, r * .9); sparks(x, y, z, C('#ffd23a'), 12, 10, .2); G.flash = [x, y + .5, z, 9, [1, .6, .2], .2]; G.shake = Math.max(G.shake, clamp(1.2 - Math.hypot(x - P.x, z - P.z) / 16, 0, .8)); A.play('boom'); word('don', x, y + 1.3, z, r * .22);
  let n = 0; for (const e of G.en) { if (e.dead) continue; const q = Math.hypot(e.x - x, e.z - z, (e.boss ? 1.6 : 1) - y); if (q < r + (e.boss ? 1 : 0)) { const f = 1 - .55 * clamp(q / r, 0, 1); hurtEnemy(e, e.boss ? Math.min(d * f, 900) : d * f, false, how); push(e, e.x - x, e.z - z, 5); n++; } } return n;
}
function push(e, dx, dz, f) { if (e.boss) return; const l = Math.hypot(dx, dz) || 1, k = f / (e.type === 'brute' ? 3 : 1); e.kx += dx / l * k; e.kz += dz / l * k; }

/* ---------- shooting ---------- */
function rayEnemy(e, o, d, fat) {
  const s = e.T.s, k = fat; if (e.dead || e.rise > .55) return null; const sph = (c, r) => { const x = o[0] - c[0], y = o[1] - c[1], z = o[2] - c[2], b = x * d[0] + y * d[1] + z * d[2], q = b * b - (x * x + y * y + z * z - r * r); if (q < 0) return -1; const t = -b - Math.sqrt(q); return t > 0 ? t : -1; };
  if (e.type === 'crow') { const t = sph([e.x, e.y, e.z], .5 * k); return t > 0 ? { t, crit: false } : null; } const hd = headOf(e), th = sph(hd, hd[3] * k); let tb = -1;
  if (e.type === 'fox') tb = sph([e.x, (e.wind > 0 ? .8 : .55) + e.y, e.z], .5 * k); else { const r = e.T.r * (e.boss ? 1.05 : .92) * k, x = o[0] - e.x, z = o[2] - e.z, a = d[0] * d[0] + d[2] * d[2], b = x * d[0] + z * d[2], c = x * x + z * z - r * r, q = b * b - a * c; if (q > 0 && a > 1e-6) { const t = (-b - Math.sqrt(q)) / a, y = o[1] + d[1] * t - e.y; if (t > 0 && y > .05 && y < 1.62 * s) tb = t; } }
  if (th > 0 && (tb < 0 || th < tb + .35 * s)) return { t: th, crit: true }; return tb > 0 ? { t: tb, crit: false } : null;
}
function headOf(e) { if (e.type === 'crow') return [e.x, e.y, e.z, .3]; const s = e.T.s, f = e.type === 'fox' ? .6 : e.type === 'runner' ? .5 : e.type === 'husk' ? .24 : e.type === 'brute' ? .26 : .05, y = e.type === 'fox' ? (e.wind > 0 ? 1.16 : .76) : /* rearing up to bite */ (e.type === 'runner' ? 1.5 : e.type === 'husk' ? 1.66 : 1.72) * s; return [e.x + Math.sin(e.yaw) * f * s, y + e.y - (e.drop || 0), e.z - Math.cos(e.yaw) * f * s, (e.type === 'fox' ? .22 : .235) * s]; }
function fire() {
  const w = P.guns[P.gi], g = gstat(w); if (P.cool > 0 || P.relT > 0 || P.swap > 0 ) return; if (w.mag <= 0) { if (w.res > 0) reload(); else { A.play('empty'); P.cool = .3; UI.toast('Out of ammo'); } return; }
  w.mag--; P.cool = 1 / (g.rate * (P.perks.double ? 1.34 : 1)); P.kick = 1; P.rec += g.rec * lerp(1, .6, P.aim) * (IN.touch ? .5 : 1); P.recY += rnd(-.35, .35) * g.rec; G.shotsF++; const trip = U('triple') && ++P.shotN % Math.max(2, 6 - U('triple')) === 0; A.play(w.id === 'pop' ? 'pop' : w.id); G.shake = Math.max(G.shake, g.rec * 2.2); P.flash = .045; eject(w.id); P.heat = Math.min(1, (P.heat || 0) + .14);
  const B = R.basis(G.cam), o = eyeP(), mz = G.tp && P.muz ? P.muz : [o[0] + B.r[0] * .16 * (1 - P.aim) + B.f[0] * .7 - B.u[0] * .1, o[1] - .1 + B.f[1] * .7, o[2] + B.r[2] * .16 * (1 - P.aim) + B.f[2] * .7]; G.flash = [mz[0], mz[1], mz[2], g.pel || g.dmg > 200 ? 7 : 6, SET.flash ? [.95, .66, .3] : [.4, .28, .13], .05];
  if (g.lob) { G.shots.push({ k: 'star', x: mz[0], y: mz[1], z: mz[2], vx: B.f[0] * 24, vy: B.f[1] * 24 + 2.4, vz: B.f[2] * 24, g: 13, t: 3, r: .2, d: g.dmg, own: 1, up: w.up }); return; }
  const sp = lerp(g.sp * (1 + Math.hypot(P.vx, P.vz) * .06), g.asp !== undefined ? g.asp : g.sp * .45, Math.max(P.aim, P.zm * .85)) * (g.pel ? 1 : G.sure ?? 1), fat = IN.touch || IN.pad ? 1 + .16 * AS() : 1.02; let any = false, crits = 0;
  for (let i = 0; i < (g.pel || 1); i++) {
    const a = rnd(TAU), q = Math.sqrt(rnd()) * sp, ux = Math.cos(a) * q, uy = Math.sin(a) * q; let d = [0, 1, 2].map(k => B.f[k] + B.r[k] * ux + B.u[k] * uy); const l = Math.hypot(...d); d = d.map(v => v / l);
    const wh = G.lv.ray(o, d), mt = wh ? wh.t : 90, hits = []; for (const e of G.en) { const h = rayEnemy(e, o, d, fat); if (h && h.t < mt) hits.push({ e, ...h }); } for (const s of G.shots) if (!s.own && s.r) { const x = o[0] - s.x, y = o[1] - s.y, z = o[2] - s.z, b = x * d[0] + y * d[1] + z * d[2], c = b * b - (x * x + y * y + z * z - .45 * .45); if (c > 0 && -b > 0 && -b < mt) hits.push({ s, t: -b - .3 }); } hits.sort((p, q) => p.t - q.t);
    let n = 0, end = mt; for (const h of hits) {
      const p = [o[0] + d[0] * h.t, o[1] + d[1] * h.t, o[2] + d[2] * h.t]; if (h.s) { h.s.t = 0; any = true; burst(p[0], p[1], p[2], C('#7dfff0'), .8); A.play('crit'); end = h.t; break; }
      let dm = g.dmg * (trip ? 3 : 1) * (h.crit ? (g.crit || 2) * (1 + .35 * U('head')) : 1); if (g.fall) dm *= clamp(1.25 - h.t / 16, .2, 1.1); any = true; if (h.crit) crits++;
      if (!SET.gore || h.e.type === 'fox') burst(p[0], p[1], p[2], h.crit ? C('#ffe14a') : C('#fff6e0'), h.crit ? .5 : .3, .1, h.crit ? 9 : 6); else burst(p[0], p[1], p[2], C('#ff3a3a'), h.crit ? .26 : .14, .07, 8); blood(p, d, (h.crit ? 1.6 : .7) * (g.pel ? .5 : g.dmg > 200 ? 1.8 : 1)); wound(h.e, p, h.crit, (h.crit ? 1 : 1.55) * (g.pel ? rnd(.022, .034) : g.dmg > 200 ? rnd(.06, .075) : rnd(.03, .046))); h.e.hx = d[0]; h.e.hz = d[2]; h.e.hr = 1; h.e.hy = p[1]; h.e.hs = (d[0] * Math.cos(h.e.yaw) + d[2] * Math.sin(h.e.yaw)) > 0 ? 1 : -1; h.e.hc = h.crit;
      if (!h.e.dead) { if (!h.e.ptT || G.time - h.e.ptT > .05) { h.e.ptT = G.time; award(10); } const k = hurtEnemy(h.e, dm, h.crit); A.hit(h.crit ? 'crunch' : 'flesh', { x: p[0], z: p[2], far: 14, top: h.crit }) || A.play(h.crit ? 'crit' : 'hit'); if (!k && Math.random() < .3) A.say(h.e, 'pain'); UI.mark(k ? 2 : h.crit ? 1 : 0); if (g.push) push(h.e, d[0], d[2], g.push * (1 - h.t / 20) * .4); if (g.chain) chain(h.e, p, g, h.crit); }
      end = h.t; if (++n >= (g.pierce || 1)) break; end = mt;
    }
    if (end === mt && wh) { mark(o[0] + d[0] * mt, o[1] + d[1] * mt, o[2] + d[2] * mt, wh.n, .09 + rnd(.05)); const p = [o[0] + d[0] * mt + wh.n[0] * .05, o[1] + d[1] * mt + wh.n[1] * .05, o[2] + d[2] * mt + wh.n[2] * .05]; burst(p[0], p[1], p[2], C('#ffe9b0'), .22, .08, 5); if (i < 3) puff(p[0], p[1], p[2], C('#e8dcd0'), 1, .22, .4); if (!i) A.wall(p[0], p[2]); }
    const c = w.up ? C('#ff5ad8') : w.id === 'long' || w.id === 'coil' ? C('#5ff5ff') : C('#ffd23a'); if (i < 4) { const s0 = Math.min(1.2, end * .5), e2 = Math.min(end, 60); part({ seg: 1, x: mz[0] + d[0] * s0, y: mz[1] + d[1] * s0, z: mz[2] + d[2] * s0, x2: o[0] + d[0] * e2, y2: o[1] + d[1] * e2, z2: o[2] + d[2] * e2, s0: w.id === 'long' ? .09 : .028, l: w.id === 'long' ? .22 : .07, ty: w.id === 'coil' ? 8 : 5, c }); }
  }
  if (any) G.shotsH++;
  if (w.mag <= 0 && w.res > 0) P.autoRel = .22;
}
/* Aim help for thumbs and sticks. It slows the view near a target, follows the target as you both move, pulls gently
   sideways, and handles most of the up-and-down for you. Lifting the aim to the head is still yours to do. */
function aimAssist(dt, lx, ly) {
  G.tgt = null; if (!((IN.touch || IN.pad) && SET.assist)) { G.trk = null; return [lx, ly]; }
  const a = AS(), o = eyeP(); let best = .24; P.lyT = Math.abs(ly) > .0015 ? 0 : (P.lyT || 0) + dt;
  for (const e of G.en) { if (e.dead || e.rise > .4) continue; const h = headOf(e), dx = e.x - o[0], dz = e.z - o[2], l = Math.hypot(dx, dz); if (l > 34 || l < .3) continue; const br = Math.atan2(dx, -dz), dy = angDiff(P.yaw, br); if (Math.abs(dy) > .5) continue; const y = h[1] - .42 * e.T.s, pd = Math.atan2(y - o[1], l) - P.pitch, an = Math.max(0, Math.hypot(dy, pd * .4) - .28 * e.T.s / l) + l * .0006; if (an < best && L_sees(o, [e.x, h[1] - .2, e.z])) { best = an; G.tgt = { e, l, an, dy, pd, br, hi: Math.atan2(h[1] + h[3] * .5 - o[1], l), lo: Math.atan2(h[1] - 1.05 * e.T.s - o[1], l) }; } }
  const t = G.tgt; if (!t) { G.trk = null; if (IN.touch && P.lyT > .5 && Math.hypot(P.vx, P.vz) > 1) P.pitch *= Math.exp(-dt * 1.3); return [lx, ly]; }
  const q = clamp(1 - t.an / .15, 0, 1); lx *= 1 - .36 * q * Math.min(1.5, a); ly *= 1 - .4 * q * Math.min(1.5, a);
  if (G.trk === t.e) P.yaw += clamp(angDiff(G.trkB, t.br), -.07, .07) * Math.min(.92, .6 * a) * clamp(1.35 - t.an / .15, 0, 1); G.trk = t.e; G.trkB = t.br;
  if (P.firing || Math.abs(lx) + Math.abs(ly) > 0 || t.an < .06) P.yaw += t.dy * (1 - Math.exp(-dt * 2.9 * a)) * clamp(1.4 - t.an / .16, 0, 1);
  if (P.pitch > t.hi || P.pitch < t.lo) { if (P.lyT > .12) P.pitch += t.pd * (1 - Math.exp(-dt * 6 * a)) * clamp(1.4 - Math.abs(t.dy) / .2, 0, 1); }
  return [lx, ly];
}
const L_sees = (a, b) => G.lv.sees(a, b);
/* the gun fires itself while the crosshair is on something worth shooting, so the right thumb only aims */
function autoAim(w, g, dt) {
  P.adsT = Math.max(0, (P.adsT || 0) - dt); if (!IN.touch) return false; const B = R.basis(G.cam), o = eyeP(), h = G.lv.ray(o, B.f), mt = h ? h.t : 60, far = g.fall ? 11 : 48, near = g.lob ? 5 : 0; let on = false;
  for (const e of G.en) { const q = rayEnemy(e, o, B.f, g.lob ? 1.5 : 1.2); if (q && q.t < mt && q.t < far && q.t > near) { on = true; if (q.t > 8) P.adsT = .5; break; } }
  if (!on) for (const s of G.shots) if (!s.own) { const x = s.x - o[0], y = s.y - o[1], z = s.z - o[2], t = x * B.f[0] + y * B.f[1] + z * B.f[2]; if (t > 1 && t < 25 && Math.hypot(x - B.f[0] * t, y - B.f[1] * t, z - B.f[2] * t) < .5) { on = true; break; } }
  if (SET.fm !== 0 || P.relT || w.mag <= 0) return false; P.autoT = on ? .09 : Math.max(0, (P.autoT || 0) - dt); return on || P.autoT > 0 && g.rate > 7;
}
/* a shove with the blade when a Husk is on top of you and the gun is empty */
function melee(dt, w) {
  P.melT -= dt; if (P.melT > 0 || !(P.relT > 0 || w.mag <= 0)) return; const f = R.basis(G.cam).f; let b = null, bd = 2.3; for (const e of G.en) { if (e.dead || e.boss || e.rise > .3) continue; const dx = e.x - P.x, dz = e.z - P.z, d = Math.hypot(dx, dz); if (d < bd && (dx * f[0] + dz * f[2]) / (d || 1) > .45) { bd = d; b = e; } }
  if (!b) return; P.melT = .95; P.kick = 1.6; const h = headOf(b); slash(b.x, h[1] - .3, b.z, 2.6, true); A.play('crit'); push(b, b.x - P.x, b.z - P.z, 6); b.wind = 0; b.cool = .8; if (!hurtEnemy(b, 90 + 34 * G.eff, false, 'mel')) award(10);
}
function chain(e0, p, g, crit) { let f = p, last = e0; const seen = new Set([e0]); for (let i = 0; i < g.chain; i++) { let b = null, bd = 6.5; for (const e of G.en) { if (e.dead || seen.has(e)) continue; const d = Math.hypot(e.x - last.x, e.z - last.z); if (d < bd) { bd = d; b = e; } } if (!b) break; seen.add(b); const q = [b.x, 1.1 * b.T.s + b.y, b.z]; part({ seg: 1, x: f[0], y: f[1], z: f[2], x2: q[0], y2: q[1], z2: q[2], s0: .3, l: .22, ty: 8, c: C('#7dfff0') }); burst(q[0], q[1], q[2], C('#7dfff0'), .5); hurtEnemy(b, g.dmg * .7, false); f = q; last = b; } }
function reload() { const w = P.guns[P.gi], g = gstat(w); if (P.relT > 0 || w.mag >= g.mag || w.res <= 0 || P.swap > 0) return; P.relD = g.rel * (P.perks.matcha ? .5 : 1); P.relT = P.relD; P.relS = 0; A.play('rel1'); }
function swapGun(i) { if (P.guns.length < 2) return; P.gi = i === undefined ? (P.gi + 1) % P.guns.length : i; P.swap = .32; P.relT = 0; P.cool = 0; P.autoRel = 0; A.play('swap'); UI.gunName(); }
function giveGun(id, up) { const i = P.guns.findIndex(g => g.id === id); if (i >= 0) { P.guns[i] = blankGun(id, up || P.guns[i].up); P.gi = i; } else if (P.guns.length < (P.slots || 2)) { P.guns.push(blankGun(id, up)); P.gi = P.guns.length - 1; } else P.guns[P.gi] = blankGun(id, up); P.swap = .32; P.relT = 0; UI.gunName(); }
function dash() { if (P.dashCd > 0 || P.dashT > 0 || P.dead || G.clash) return; let mx = IN.mx, my = IN.my; if (Math.hypot(mx, my) < .2) { if (G.time - P.dirT < .7) { mx = P.dirX; my = P.dirY; } else { mx = 0; my = -1; } } const l = Math.hypot(mx, my), c = Math.cos(P.yaw), s = Math.sin(P.yaw); mx /= l; my /= l; P.dx = c * mx + s * my; P.dz = s * mx - c * my; P.dashT = .24; P.dashCd = P.perks.chai ? .7 : 1.05; A.play('dash'); P.dashRoll = -mx * .06; if (U('dodge')) for (const e of G.en) if (!e.dead && Math.hypot(e.x - P.x, e.z - P.z) < 3.2) { push(e, e.x - P.x, e.z - P.z, 13); e.wind = 0; hurtEnemy(e, 60 * G.eff * U('dodge') * .5, false, 'dash'); } }

/* ---------- points sinks ---------- */
function useTarget() {
  const L = G.lv, F = R.basis(G.cam).f; let b = null, bs = -9; const C2 = (x, z, r, o) => { const dx = x - P.x, dz = z - P.z, d = Math.hypot(dx, dz); if (d > r) return; const s = (dx * F[0] + dz * F[2]) / (d || 1) - d * .12; if (s > bs && s > -.1) { bs = s; b = o; } };
  for (const d of L.doors) if (!d.opening) C2(d.x, d.z, 3.2, { t: 'Open ' + d.name, cost: d.cost, go() { d.opening = true; L.reachDirty = true; A.play('door'); tally('door'); SAY.on(d.name); G.shake = .3; for (const c of d.cells) { const w = L.world(...c); puff(w[0], .4, w[1], C('#e8d8c0'), 6, .7); } } });
  for (const g of L.guns) { const o = P.guns.find(q => q.id === g.w), G2 = GUN[g.w]; C2(g.x, g.z, 2.9, o ? { t: G2.n + ' ammo', cost: o.up ? 2500 : G2.cost / 2, no: o.mag + o.res >= gstat(o).mag + gstat(o).res ? 'Ammo is full' : 0, go() { Object.assign(o, blankGun(o.id, o.up)); } } : { t: 'Buy ' + G2.n, cost: G2.cost, go() { giveGun(g.w); } }); }
  for (const w of L.wins) if (!w.rift && w.seal < 5) C2(w.x - w.dx * 1.2, w.z - w.dz * 1.2, 2, { t: 'Repairing window', cost: 0, hold: 1, go() { w.seal++; w.shake = 1; A.play('plank'); tally('repair'); if (G.seals++ < 12) award(10); } });
  for (const p of L.props) {
    if (p.type === 'bell' || p.type === 'signal') { TOWN.useMachine(p, C2); continue; }
    const K2 = PERK[p.type];
    if (K2) C2(p.x, p.z, 2.7, { t: K2.n, d: K2.d, cost: K2.cost, no: P.perks[p.type] ? 'You have this' : !L.power && p.type !== 'phoenix' ? 'Needs the power on' : 0, go() { P.perks[p.type] = 1; A.play('prize'); if (p.type === 'oolong') P.max = P.hp = P.max * 2; tally('perk'); UI.call(K2.n); UI.perks(); P.drink = .7; } });
    else if (p.type === 'gen') { if (!L.power) C2(p.x, p.z, 2.8, { t: 'Turn on the power', cost: 0, go() { L.power = true; A.play('power'); SAY.on('power'); shock(.05, [.6, 1, .95]); UI.banner('Power on', 'Perks and the weapon forge are live'); G.shake = .5; } }); }
    else if (p.type === 'forge') { const w = P.guns[P.gi]; C2(p.x, p.z, 3, { t: w.up ? GUN[w.id].up : 'Forge ' + GUN[w.id].n, d: 'Much more damage, bigger magazine', cost: G.open ? 3000 : 4000, no: !L.power ? 'Needs the power on' : G.open && !OPEN.has('smith') ? 'Free ' + OPEN.FOLK.find(f => f.id === 'smith').n.replace('The', 'the') + ' first' : w.up ? 'Already forged' : 0, go() { giveGun(w.id, true); tally('forge'); SAY.on('forge'); A.play('blast'); shock(.08, [1, .9, .4]); UI.banner(GUN[w.id].up, 'Forged'); burst(p.x, 1.8, p.z, C('#ffd23a'), 3, .3, 9); } }); }
    else if (p.type === 'gacha') { if (p.got && !p.spin) C2(p.x, p.z, 2.8, { t: 'Take ' + GUN[p.got].n, cost: 0, go() { giveGun(p.got); p.got = null; A.play('buy'); } }); else if (!p.spin) C2(p.x, p.z, 2.8, { t: 'Tombola', d: 'A random weapon', cost: 950, go() { p.spin = 2.6; p.got = null; tally('box'); SAY.on('box'); const own = P.guns.map(q => q.id), pool = ['buzz', 'drum', 'comet', 'comet', 'long', 'star', 'star', 'coil', 'coil'].filter(k => !own.includes(k)); p.nx = pick(pool); p.got = p.nx; p.sn = 0; } }); }
  }
  if (G.open) { if (P.ride) return null; OPEN.use(C2); }
  return b;
}
function useNow(u) { if (!u) return; if (u.no) { A.play('deny'); UI.toast(u.no); return; } if (P.pts < u.cost) { A.play('deny'); UI.toast('Need ' + (u.cost - P.pts) + ' more points'); return; } P.pts -= u.cost; if (u.cost) { A.play('buy'); tally('spend', u.cost); } u.go(); G.goalT = 0; }

/* ---------- player ---------- */
function stepPlayer(dt) {
  const L = G.lv, w = P.guns[P.gi], g = gstat(w); P.hurtT += dt; P.inv -= dt; P.perf = Math.max(0, (P.perf || 0) - dt); P.cool = Math.max(0, P.cool - dt); P.swap = Math.max(0, P.swap - dt); P.dashCd = Math.max(0, P.dashCd - dt); P.kick = damp(P.kick, 0, 16, dt); P.flash = Math.max(0, (P.flash || 0) - dt); P.drink = Math.max(0, (P.drink || 0) - dt);
  if (P.dead) { P.down = Math.min(1, P.down + dt * 1.6); return; }
  if (P.hurtT > 4.2 && P.hp < P.max) P.hp = Math.min(P.max, P.hp + dt * 42);
  /* look */
  const z = lerp(1, 1 / g.zoom, P.aim * .8) * lerp(1, .85, P.zm); let lx = IN.lx * SET.sens * z, ly = IN.ly * SET.sens * z * (SET.invert ? -1 : 1); IN.lx = IN.ly = 0;
  P.lookX = lx; [lx, ly] = aimAssist(dt, lx, ly);
  P.yaw += lx; P.pitch = clamp(P.pitch + ly, -1.35, 1.35); P.swayX = damp(P.swayX, clamp(-lx * 1.6, -.09, .09), 12, dt); P.swayY = damp(P.swayY, clamp(-ly * 1.6, -.07, .07), 12, dt);
  const rk = P.rec * (1 - Math.exp(-dt * 26)); P.pitch += rk; P.rec -= rk; P.back = (P.back || 0) + rk; const rb = P.back * (1 - Math.exp(-dt * 5)); P.pitch -= rb * .75; P.back -= rb; P.yaw += P.recY * dt * 14; P.recY = damp(P.recY, 0, 14, dt);
  if (Math.hypot(IN.mx, IN.my) > .3) { P.dirX = IN.mx; P.dirY = IN.my; P.dirT = G.time; }
  /* top up quietly when nothing is close */
  if (IN.touch) { P.idleT = G.en.some(e => !e.dead && Math.hypot(e.x - P.x, e.z - P.z) < 13) ? 0 : P.idleT + dt; if (P.idleT > .9 && w.mag < g.mag * .6) reload(); }
  if ((G.goalT -= dt) <= 0) { G.goalT = .6; G.goal = G.tour ? TOUR.goal() : findGoal(); }
  for (let i = G.later.length - 1; i >= 0; i--) if ((G.later[i].t -= dt) <= 0) { const q = G.later.splice(i, 1)[0]; if (q.say) SAY.on(q.say); else if (q.lamp) ERA.boom(q); else blast(q.x, 1, q.z, 3.4, hpFor(G.eff) * 1.3, 'boom'); }
  /* move */
  stepMove(dt);
  P.bob += (P.air ? 0 : Math.hypot(P.vx, P.vz)) * dt * 1.75;
  /* weapon */
  if (P.autoRel > 0) { P.autoRel -= dt; if (P.autoRel <= 0) reload(); }
  if (P.relT > 0) { const o = P.relT; P.relT -= dt; if (o > P.relD * .35 && P.relT <= P.relD * .35) A.play('rel2'); if (P.relT <= 0) { P.relT = 0; const n = Math.min(g.mag - w.mag, w.res); w.mag += n; w.res -= n; } }
  P.zm = damp(P.zm, P.adsT > 0 && !P.relT ? 1 : 0, P.adsT > 0 ? 7 : 3, dt); melee(dt, w); let f = IN.fire; if (autoAim(w, g, dt)) f = true; if (f) fire(); P.firing = f;
  if (IN.tap.reload) reload(); if (IN.tap.swap) swapGun(); if (IN.tap.dash) dash();
  G.use = useTarget(); if (G.use) { if (G.use.hold) { P.repT = (P.repT || 0) - dt; if (P.repT <= 0) { P.repT = .5; useNow(G.use); } } else if (IN.tap.use) useNow(G.use); }
  for (let i = G.drops.length - 1; i >= 0; i--) { const d = G.drops[i]; d.t -= dt; if (d.t <= 0) { G.drops.splice(i, 1); continue; } const dd = Math.hypot(d.x - P.x, d.z - P.z); if (dd < 4.5 && dd > .1) { d.x += (P.x - d.x) / dd * 5 * dt; d.z += (P.z - d.z) / dd * 5 * dt; } if (dd < 1.5 && Math.abs((d.y || 0) - P.y) < 3) { G.drops.splice(i, 1); A.play('item'); tally('drop'); UI.banner(DROP[d.ty], ''); if (d.ty === 'pAmmo') for (const q of P.guns) Object.assign(q, blankGun(q.id, q.up)); if (d.ty === 'pX2') G.x2 = 25 * (U('long') ? 2 : 1); if (d.ty === 'pStar') G.insta = 20 * (U('long') ? 2 : 1); if (d.ty === 'pFix') for (const q of L.wins) if (!q.rift) q.seal = 5; if (d.ty === 'pBoom') { shock(.07); blast(P.x, 1, P.z, 60, 1e6, 'boom2'); award(400); } } }
  for (const p of L.props) if (p.spin) { p.spin -= dt; const n = p.spin * (4 + p.spin * 5) | 0; if (n !== p.sn) { p.sn = n; A.play('spin', 1 - p.spin / 2.6); } if (p.spin <= 0) { p.spin = 0; A.play('prize'); burst(p.x, 1.8, p.z, C('#ffe27a'), 1.6, .3, 9); } }
}

/* ---------- husks ---------- */
function stepDead(e, i, dt) {
  const L = G.lv, T = e.T;
  e.dead += dt; const fox = e.type === 'fox', end = e.boss ? 2.4 : fox ? .62 : 1.8; if (!e.boss) { e.x += e.kx * dt; e.z += e.kz * dt; e.kx = damp(e.kx, 0, 5, dt); e.kz = damp(e.kz, 0, 5, dt); e.y = damp(e.y, G.open ? e.gy || 0 : G.rail ? e.y0 || 0 : 0, 8, dt); if (G.open) L.slideY(e, T.r, e.y, 1); else L.slide(e, T.r, 1); }
  if (!fox && !e.boss && !e.pool && e.dead > (e.dv > .62 ? .8 : .42)) { e.pool = 1; A.hit('fall', { x: e.x, z: e.z }); const f = -e.fd * 1.05 * T.s; if (SET.gore) mark(e.x + Math.sin(e.yaw + (e.spin || 0)) * f, .004, e.z - Math.cos(e.yaw + (e.spin || 0)) * f, [0, 1, 0], rnd(.8, 1.05) * T.s, 13, BLOOD); puff(e.x + Math.sin(e.yaw + (e.spin || 0)) * f, .05, e.z - Math.cos(e.yaw + (e.spin || 0)) * f, C('#5a4c50'), 2, .14, 1.4); }
  if (!e.freed && e.dead > (fox || e.boss ? 0 : 1.25)) { e.freed = 1; const f = fox || e.boss ? 0 : -e.fd * .8 * T.s; part({ x: e.x + Math.sin(e.yaw + (e.spin || 0)) * f, y: .4, z: e.z - Math.cos(e.yaw + (e.spin || 0)) * f, vy: 2.6, s0: .3, s1: .5, l: .9, ty: 10, a: rnd(), rot: 0, c: e.wisp }); }
  if (e.dead > end) G.en.splice(i, 1);
}
function stepEnemies(dt) {
  ERA.tick(dt); SAY.tick(dt); if (P.hp < P.max * .35 && !P.dead) SAY.on('low');
  const L = G.lv; G.flowT -= dt; if (G.flowT <= 0) { G.flowT = .22; L.flow(P.x, P.z); }
  for (let i = G.en.length - 1; i >= 0; i--) {
    const e = G.en[i], T = e.T; e.fl = Math.max(0, e.fl - dt); e.hr = Math.max(0, (e.hr || 0) - dt * 4.5); e.stag = Math.max(0, e.stag - dt); e.cool -= dt;
    if (e.dead) { stepDead(e, i, dt); continue; }
    if (e.rise > 0) { e.rise -= dt * 1.25; e.y = -1.9 * T.s * Math.max(0, e.rise); if (Math.random() < dt * 9) puff(e.x, .1, e.z, C('#3a1a5a'), 1, .5); if (e.rise <= 0) { e.y = 0; A.say(e, Math.random() < .4 ? 'snarl' : 'groan'); e.vT = rnd(1.5, 5); } continue; }
    if (e.boss) { stepBoss(e, dt); continue; } if (G.open || G.tour) { OPEN.ai(e, dt); if (e.gone) { G.en.splice(i, 1); if (G.tour) G.toSpawn++; } continue; }
    if (e.daze > 0) { e.daze -= dt; e.mv = damp(e.mv, 0, 9, dt); e.wind = 0; e.kx = damp(e.kx, 0, 7, dt); e.kz = damp(e.kz, 0, 7, dt); e.x += e.kx * dt; e.z += e.kz * dt; L.slide(e, T.r, 1); continue; }
    const dx = P.x - e.x, dz = P.z - e.z, d = Math.hypot(dx, dz) || 1; if ((e.vT = (e.vT ?? rnd(3)) - dt) < 0) { e.vT = rnd(2.2, 6.5) * (d < 7 ? .6 : 1); A.say(e, d < 8 && e.direct && Math.random() < .6 ? 'snarl' : 'groan'); } if (e.direct && !e.seen) { e.seen = 1; if (Math.random() < .6) A.say(e, 'snarl', 1.15); }
    e.dT -= dt; if (e.dT <= 0) { e.dT = .22 + rnd(.1); e.direct = d < 16 && L.walk(e.x, e.z) && (P.y > .3 && d < 3.4 || L.clearWalk(e.x, e.z, P.x, P.z, T.r * .8)); }
    let sp = e.sp * (e.stag > 0 ? .35 : 1) * (G.lvi >= 3 ? ERA.step(e, dt, d) : 1), tx = dx, tz = dz, go = true;
    if (e.wind > 0) { e.wind -= dt; sp *= e.type === 'fox' ? 1.5 : .3; if (e.wind <= 0) { if (e.type === 'hexer') orb(e, dx, dz); else if (d < T.reach + .5 && P.y < 2.2) { hurtPlayer(T.dmg, e.x, e.z); if (G.lvi === 4) LBORO.land(e); } e.cool = e.type === 'hexer' ? .6 : .65; e.hitA = .22; } }
    else if (e.type === 'hexer') { e.orbT -= dt; if (e.direct && d < 15) { if (d < 7) { tx = -dx; tz = -dz; } else if (d < 12) { tx = -dz; tz = dx; sp *= .5; } if (e.orbT <= 0 && d > 3) { e.orbT = rnd(2.6, 4); e.wind = T.wind; A.play('orb'); } } }
    else if (d < T.reach && e.direct && e.cool <= 0 && !P.dead) { e.wind = T.wind; A.say(e, 'attack', 1.1); const h = headOf(e); part({ x: h[0], y: h[1] + .1, z: h[2], s0: .55, l: .3, ty: 1, rot: .4, c: C('#ff5a3a') }); }
    if (e.run > 0) { tx = e.rx; tz = e.rz; } else if (G.lvi === 3 && e.type === 'runner' && e.direct && d > 3.2 && e.wind <= 0) { const w = Math.sin(G.time * 2.6 + e.id * 9) * .85; tx = dx - dz * w; tz = dz + dx * w; }
    e.hitA = Math.max(0, (e.hitA || 0) - dt);
    if (!(e.direct) ) {
      const n = L.next(e.x, e.z), w = L.k[n[2]] === K.WIN || L.kindAt(e.x, e.z) === K.OUT ? L.wins.find(q => q.ci === n[2] || q.ci >= 0 && Math.abs(q.x - e.x) < 2.6 && Math.abs(q.z - e.z) < 2.6) : null; tx = n[0] - e.x; tz = n[1] - e.z;
      if (w && !w.rift && L.kindAt(e.x, e.z) === K.OUT) { const ox = (e.x - w.x) * w.dx + (e.z - w.z) * w.dz; if (Math.abs((e.x - w.x) * w.dz + (e.z - w.z) * w.dx) > .5 && ox < 2.6) { tx = w.x + w.dx * 1.9 - e.x; tz = w.z + w.dz * 1.9 - e.z; } if (w.seal > 0 && ox < 2.05) { go = false; e.yaw += angDiff(e.yaw, Math.atan2(-w.dx, w.dz)) * Math.min(1, dt * 9); e.brk += dt * (e.type === 'brute' ? 2.4 : e.type === 'ludd' ? 3.2 : e.type === 'runner' ? 1.3 : 1); if (e.brk > 1.25) { e.brk = 0; w.seal--; w.shake = 1; e.hitA = .22; A.hit('smash', { x: w.x, z: w.z, far: 9 }) || A.play('crack'); if (Math.random() < .4) A.say(e, 'snarl'); puff(w.x, 1.4, w.z, C('#d8b890'), 3, .3); } } }
    }
    if (go) { const l = Math.hypot(tx, tz) || 1; let vx = tx / l * sp, vz = tz / l * sp; if (e.direct && d < T.reach * .72 && e.type !== 'hexer') { vx = vz = 0; } for (const o of G.en) { if (o === e || o.dead || o.rise > .3) continue; const ax = e.x - o.x, az = e.z - o.z, q = Math.hypot(ax, az), m = (T.r + o.T.r) * 1.15; if (q < m && q > .001) { const f = (m - q) / m * 5; vx += ax / q * f; vz += az / q * f; } } e.mv = damp(e.mv, clamp(Math.hypot(vx, vz) / 2.2, 0, 1), 8, dt); e.x += (vx + e.kx) * dt; e.z += (vz + e.kz) * dt; const ya = e.direct || e.wind > 0 ? Math.atan2(dx, -dz) : Math.atan2(vx, -vz); e.yaw += angDiff(e.yaw, ya) * Math.min(1, dt * (e.type === 'brute' ? 4 : 8)); { const v = Math.hypot(vx, vz); e.S = damp(e.S || strideOf(v), strideOf(v) * T.s, 6, dt); e.ph += e.type === 'fox' ? dt * 15 * Math.max(.3, e.mv) : dt * TAU * v / e.S; const tr = angDiff(e.py ?? e.yaw, e.yaw) / Math.max(dt, .001); e.py = e.yaw; e.bank = damp(e.bank || 0, clamp(tr * .05, -.22, .22), 7, dt); } } else e.mv = damp(e.mv, 0, 8, dt);
    e.kx = damp(e.kx, 0, 7, dt); e.kz = damp(e.kz, 0, 7, dt); L.slide(e, T.r, 1);
    if (L.kindAt(e.x, e.z) === K.WIN) { const w = L.wins.find(q => Math.abs(q.x - e.x) < 1.2 && Math.abs(q.z - e.z) < 1.2); if (w) { const o = Math.abs((e.x - w.x) * w.dx + (e.z - w.z) * w.dz); e.y = .72 * Math.cos(clamp(o / 1.05, 0, 1) * PI / 2); } } else if (e.lp !== 2) e.y = damp(e.y, 0, 14, dt);
    e.stuck += dt; if (e.stuck > 3.5) { if (Math.hypot(e.x - e.lx, e.z - e.lz) < .6 && d > 3.5 && e.brk === 0 && !(e.type === 'hexer' && e.direct)) { const w = pickWin(); if (w) { puff(e.x, 1, e.z, C('#3a1a5a'), 5, .6); e.x = w.sx; e.z = w.sz; e.rise = 1; } } e.stuck = 0; e.lx = e.x; e.lz = e.z; }
  }
}
function orb(e, dx, dz, a = 0, sp = 9, o = {}) { const y = (e.boss ? 1.5 : 1.35) * e.T.s + e.y, x = e.x + Math.sin(e.yaw) * .5, z = e.z - Math.cos(e.yaw) * .5, l = Math.hypot(dx, dz) || 1, c = Math.cos(a), s = Math.sin(a), ux = dx / l, uz = dz / l; G.shots.push({ k: 'orb', x, y, z, vx: (ux * c - uz * s) * sp, vz: (ux * s + uz * c) * sp, vy: (1.35 + P.y - y) / (l / sp), g: 0, t: 5, r: .34, d: o.d || 28, c: o.c || C('#7dfff0') }); }
function stepShots(dt) {
  for (let i = G.shots.length - 1; i >= 0; i--) {
    const s = G.shots[i]; s.t -= dt; s.vy -= s.g * dt; const l = Math.hypot(s.vx, s.vy, s.vz) * dt, d = [s.vx * dt / l, s.vy * dt / l, s.vz * dt / l], h = l > 0 ? G.lv.ray([s.x, s.y, s.z], d, l) : null; s.x += s.vx * dt; s.y += s.vy * dt; s.z += s.vz * dt; let end = s.t <= 0;
    if (s.own) { if (h) end = true; for (const e of G.en) if (!e.dead && Math.hypot(e.x - s.x, e.z - s.z) < e.T.r + .35 && s.y < 2 * e.T.s) end = true; if (Math.random() < .5) part({ x: s.x, y: s.y, z: s.z, s0: .16, l: .3, ty: 1, spin: 5, c: C('#ffe27a') }); if (end) { const n = blast(s.x, Math.max(.4, s.y), s.z, s.up ? 6 : 4.6, s.d, 'boom'); if (n) G.shotsH++; const pd = Math.hypot(P.x - s.x, P.z - s.z); if (pd < 2.2) hurtPlayer(15, s.x, s.z); } }
    else { if (h && s.k === 'orb') end = true; if (Math.hypot(P.x - s.x, P.z - s.z) < .62 && s.y > P.y + .2 && s.y < P.y + 2.1) { hurtPlayer(s.d, s.x - s.vx, s.z - s.vz); end = true; } if (end) burst(s.x, s.y, s.z, s.c, .6); }
    if (end) G.shots.splice(i, 1);
  }
  for (let i = G.waves.length - 1; i >= 0; i--) { const w = G.waves[i], o = w.r; w.r += w.sp * dt; if (w.r > w.max) { G.waves.splice(i, 1); continue; } const d = Math.hypot(P.x - w.x, P.z - w.z); if (!w.hit && P.y < .85 && d > o - .5 && d < w.r + .5) { w.hit = 1; hurtPlayer(w.d, w.x, w.z); } }
  for (let i = G.strikes.length - 1; i >= 0; i--) { const s = G.strikes[i]; s.t -= dt; if (s.t <= 0) { part({ seg: 1, x: s.x, y: 0, z: s.z, x2: s.x + 1, y2: 16, z2: s.z, s0: 1.5, l: .3, ty: 8, c: C('#fff04a') }); burst(s.x, .5, s.z, C('#fff04a'), 1.7, .14, 9); ring(s.x, .1, s.z, C('#fff04a'), .5, s.r * 1.4, .3, 7); A.play('boom'); G.flash = [s.x, 2, s.z, 10, [1, 1, .4], .15]; if (Math.hypot(P.x - s.x, P.z - s.z) < s.r) hurtPlayer(s.d, s.x, s.z); G.strikes.splice(i, 1); } }
}

/* ---------- bosses ---------- */
const BT = { brack: { hp: 6200, s: 1.75, r: .95, reach: 3, dmg: 40, wind: .7 }, static: { hp: 7600, s: 1.15, r: .6, reach: 0, dmg: 30, wind: .7 }, nox: { hp: 13500, s: 1.3, r: .65, reach: 2.6, dmg: 40, wind: .6 } };
function spawnBoss(k) {
  const L = G.lv, T = BT[k], [sx, sz] = G.tour && G.bossAt || L.def.stage; let x = sx, z = sz - 6; if (Math.hypot(x - P.x, z - P.z) < 6 || !L.walk(x, z)) { let b = 0; for (let i = 0; i < 60; i++) { const a = rnd(TAU), r = rnd(7, 13), q = P.x + Math.cos(a) * r, w = P.z + Math.sin(a) * r; if (L.walk(q, w) && L.clearWalk(q, w, P.x, P.z, .9) && r > b) { b = r; x = q; z = w; } } }
  const n = G.story ? 1 : 1 + (G.round / 8 - 1) * .9, hp = T.hp * n * DIFF[SET.diff].hp; G.boss = { boss: true, k, T, type: 'boss', x, z, y: 0, yaw: PI, hp, mhp: hp, rise: 0, ph: 0, mv: 0, fl: 0, stag: 0, cool: 0, kx: 0, kz: 0, st: 'intro', t: 1.1, act: 'power', stun: 0, shield: 0, n: 0, add: 7, wind: 0, id: 1 }; G.en.push(G.boss); A.play('roar'); G.shake = .9; ring(x, .1, z, C('#ff5a7a'), .5, 9, .6, 7); puff(x, .4, z, C('#e8d0c0'), 12, 1.2, 5);
}
function bossDown(e) { G.boss = null; G.slow = 2.2; shock(.16, [1, .95, .8]); G.shake = 1.4; A.play('blast'); e.act = 'kneel'; for (const o of G.en) if (!o.dead && !o.boss) killEnemy(o, false, 'boom2'); G.shots = []; G.strikes = []; G.waves = []; award(2000); addXp(500); tally('boss'); if (G.story && e.k === 'nox') SAVE.put(); for (let i = 0; i < 3; i++) word(['don', 'zudo', 'don'][i], e.x + rnd(-2, 2), 2 + rnd(2), e.z + rnd(-1, 1), 1.3, 1); if (!G.story) { dropAt(e.x, e.z, 'pAmmo'); A.music('battle' + G.lvi); } }
function tele(e, r0 = 7, r1 = 12) { const L = G.lv; puff(e.x, 1.2, e.z, C('#5a3aa8'), 9, .9, 3); ring(e.x, 1.4, e.z, C('#ff9ad2'), 2, .2, .25); for (let i = 0; i < 50; i++) { const a = rnd(TAU), r = rnd(r0, r1), x = P.x + Math.cos(a) * r, z = P.z + Math.sin(a) * r; if (L.walk(x, z) && L.clearWalk(x, z, P.x, P.z, .7)) { e.x = x; e.z = z; break; } } puff(e.x, 1.2, e.z, C('#5a3aa8'), 6, .8, 2); ring(e.x, 1.4, e.z, C('#ff9ad2'), .2, 2.4, .3); A.play('dash'); e.yaw = Math.atan2(P.x - e.x, -(P.z - e.z)); }
const slam = (e, n = 1) => { G.waves.push({ x: e.x, z: e.z, r: .8, sp: 11.5, max: 24, d: 32 }); if (n > 1) G.waves.push({ x: e.x, z: e.z, r: -5.5, sp: 11.5, max: 24, d: 32 }); A.play('boom'); G.shake = 1; puff(e.x, .3, e.z, C('#ffe0c0'), 10, 1.1, 5); word('don', e.x, 3, e.z, 1.4); };
function stepBoss(e, dt) {
  const L = G.lv, dx = P.x - e.x, dz = P.z - e.z, d = Math.hypot(dx, dz) || 1, face = r => { e.yaw += angDiff(e.yaw, Math.atan2(dx, -dz)) * Math.min(1, dt * r); }, rage = e.hp < e.mhp * .5, say = (s, t, a) => { e.st = s; e.t = t; e.act = a; };
  e.t -= dt; e.mv = damp(e.mv, 0, 6, dt); if (G.clash) { face(9); e.act = 'aim'; return; }
  const walk = sp => { const c = L.clearWalk(e.x, e.z, P.x, P.z, e.T.r * .8); let tx = dx, tz = dz; if (!c) { const n = L.next(e.x, e.z); tx = n[0] - e.x; tz = n[1] - e.z; } const l = Math.hypot(tx, tz) || 1; e.x += tx / l * sp * dt; e.z += tz / l * sp * dt; e.mv = damp(e.mv, 1, 9, dt); e.S = strideOf(sp) * e.T.s; e.ph += dt * TAU * sp / e.S; L.slide(e, e.T.r, 0); return c; };
  /* helpers join in */
  e.add -= dt; if (e.add <= 0) { e.add = e.k === 'nox' ? 8 : 9; const n = G.en.filter(o => !o.dead).length; if (n < 6) for (let i = 0; i < (rage ? 3 : 2); i++) spawn(e.k === 'brack' || e.k === 'ludd' ? 'husk' : pick(['husk', 'runner'])); }
  if (e.stun > 0) { e.stun -= dt; e.act = e.stuck ? 'stuck' : 'kneel'; if (Math.random() < dt * 10) part({ x: e.x + rnd(-.7, .7), y: 2.2 * e.T.s, z: e.z + rnd(-.7, .7), s0: .22, l: .5, ty: 1, vy: .6, spin: 4, c: C('#ffe27a') }); if (e.stun <= 0) { e.stuck = 0; say('walk', 1, 'walk'); } return; }
  if (e.st === 'intro') { face(6); if (e.t <= 0) say('walk', 1.2, 'walk'); return; }

  if (e.k === 'ludd') return LBORO.boss(e, dt, { L, dx, dz, d, face, walk, say, rage });
  if (e.k === 'brack') {
    if (e.st === 'walk') { const c = walk(rage ? 3.6 : 2.8); face(5); if (e.t <= 0 && c) { e.n++; if (d < 4.2) { say('jump', .8, 'power'); A.play('wind'); } else if (e.n % 3 === 2) { say('jump', .9, 'power'); A.play('charge'); } else { say('aimc', .95, 'fight'); A.play('roar'); } } else if (e.t < -5) say('jump', .8, 'power'); }
    else if (e.st === 'aimc') { face(e.t > .25 ? 7 : 0); e.cx = Math.sin(e.yaw); e.cz = -Math.cos(e.yaw); for (let i = 1; i < 6; i++) R.P('glow', e.x + e.cx * i * 2.2, .06, e.z + e.cz * i * 2.2, .55, 0, .3, 0, 7, C('#ff4a3a')); if (e.t <= 0) { say('charge', 1.5, 'charge'); A.play('dash'); e.hitP = 0; } }
    else if (e.st === 'charge') { const sp = 15, ox = e.x, oz = e.z; e.x += e.cx * sp * dt; e.z += e.cz * sp * dt; e.mv = 1; e.ph += dt * 24; const ax = e.x, az = e.z; L.slide(e, e.T.r, 0); if (Math.random() < .6) puff(e.x, .3, e.z, C('#ffe0c0'), 1, .8); if (!e.hitP && d < 1.9) { e.hitP = 1; hurtPlayer(42, e.x, e.z); } if (Math.hypot(e.x - ax, e.z - az) > .05 && Math.hypot(e.x - ox, e.z - oz) < sp * dt * .6) { e.stun = 2.6; A.play('boom'); G.shake = 1; burst(e.x, 2, e.z, C('#ffe27a'), 3, .2, 9); UI.call('Stunned! Hit him'); return; } if (e.t <= 0) say('walk', .9, 'walk'); }
    else if (e.st === 'jump') { face(6); e.y = e.t < .45 ? Math.sin(clamp(1 - e.t / .45, 0, 1) * PI) * 2.6 : 0; if (e.t <= 0) { e.y = 0; slam(e, rage ? 2 : 1); if (d < 3) hurtPlayer(34, e.x, e.z); say('walk', rage ? 1.5 : 2.2, 'walk'); } }
  } else if (e.k === 'static') {
    e.y = damp(e.y, .5 + Math.sin(G.time * 2) * .12, 4, dt); face(8);
    if (e.st === 'walk') { e.act = 'float'; const s = Math.sin(G.time * .7) > 0 ? 1 : -1; if (d < 6) { e.x -= dx / d * 3.4 * dt; e.z -= dz / d * 3.4 * dt; } else if (d > 13) walk(4); else { e.x += -dz / d * 2.4 * s * dt; e.z += dx / d * 2.4 * s * dt; } L.slide(e, e.T.r, 0); if (e.t <= 0) { e.n++; const c = e.n % 4; if (!L.sees([e.x, 1.5, e.z], [P.x, 1.5, P.z]) || c === 3) { tele(e); e.shield = 0; say('walk', .7, 'float'); } else if (c === 1) { say('fan', .75, 'laugh'); A.play('orb'); } else if (c === 2) { say('call', .6, 'cheer'); A.play('charge'); } else { say('fan', .75, 'point'); A.play('orb'); } } }
    else if (e.st === 'fan') { if (e.t <= 0) { const n = rage ? 7 : 5; for (let i = 0; i < n; i++) orb(e, dx, dz, (i - (n - 1) / 2) * .2, rage ? 10.5 : 9, { d: 24, c: C('#fff04a') }); A.play('coil'); say('walk', rage ? .9 : 1.4, 'float'); } }
    else if (e.st === 'call') { if (e.t <= 0) { const n = rage ? 6 : 4; for (let i = 0; i < n; i++) G.strikes.push({ x: P.x + (i ? rnd(-4.5, 4.5) : P.vx * .4), z: P.z + (i ? rnd(-4.5, 4.5) : P.vz * .4), t: .95 + i * .16, t0: .95 + i * .16, r: 1.7, d: 32 }); say('walk', rage ? 1.6 : 2.2, 'float'); } }
  } else {
    if (!e.two && rage) { e.two = 1; say('trans', 2, 'power'); e.shield = 2; A.play('charge'); A.play('roar'); UI.call('He’s calling in the debt'); G.shake = 1; return; }
    const two = e.two; if (!two) e.y = damp(e.y, e.st === 'slam' ? e.y : .25, 4, dt);
    if (e.st === 'trans') { G.shake = Math.max(G.shake, .4); e.shield = 1; if (e.t <= 0) { e.shield = 0; shock(.1, [1, .5, .35]); A.play('blast'); ring(e.x, .1, e.z, C('#ff7a4a'), .5, 14, .6, 7); say('walk', .8, 'walk'); } return; }
    if (e.st === 'walk') { face(8); const c = walk(two ? 4.6 : 3.2); if (d < e.T.reach && e.cool <= 0 && e.t > 0) { say('punch', .42, 'fight'); A.play('wind'); part({ x: e.x + dx / d * .6, y: 2, z: e.z + dz / d * .6, s0: .8, l: .3, ty: 1, rot: .4, c: C('#ff5a3a') }); return; } if (e.t <= 0) { e.n++; const o = e.n % 5; if (!c || o === 1) { tele(e, 6, 11); say('fan', .6, 'point'); } else if (o === 2) { say('slam', .85, 'power'); A.play('wind'); } else if (o === 3) { say('lock', 1.05, 'aim'); A.play('charge'); } else if (o === 4) { say('call', .5, 'laugh'); } else { tele(e, 5, 8); say('walk', 1, 'walk'); } } }
    else if (e.st === 'punch') { face(7); if (e.t <= 0) { if (d < e.T.reach + .5) hurtPlayer(36, e.x, e.z); e.cool = 1.1; say('walk', rnd(.8, 1.6), 'walk'); } }
    else if (e.st === 'fan') { face(9); if (e.t <= 0) { const n = two ? 9 : 6; for (let i = 0; i < n; i++) orb(e, dx, dz, (i - (n - 1) / 2) * .19, 10, { d: 24, c: C('#ff5a7a') }); A.play('coil'); say('walk', two ? .9 : 1.5, 'walk'); } }
    else if (e.st === 'slam') { e.y = Math.sin(clamp(1 - e.t / .85, 0, 1) * PI) * 2.4; if (e.t <= 0) { e.y = 0; slam(e, two ? 2 : 1); say('walk', 1.6, 'walk'); } }
    else if (e.st === 'call') { if (e.t <= 0) { for (let i = 0; i < (two ? 6 : 4); i++) G.strikes.push({ x: P.x + (i ? rnd(-5, 5) : 0), z: P.z + (i ? rnd(-5, 5) : 0), t: .9 + i * .14, t0: .9 + i * .14, r: 1.7, d: 30 }); say('walk', 1.6, 'walk'); } }
    else if (e.st === 'lock') { if (e.t > .3) face(6); if (e.t <= 0) { say('beam', two ? 1.6 : 1.1, 'aim'); A.play('blast'); G.shake = .8; } }
    else if (e.st === 'beam') { face(two ? .75 : .5); if ((e.sn = (e.sn || 0) - dt) <= 0) { e.sn = .1; A.play('beam'); } const fx = Math.sin(e.yaw), fz = -Math.cos(e.yaw), t = dx * fx + dz * fz; e.bl = (L.ray([e.x, 1.4, e.z], [fx, 0, fz]) || { t: 60 }).t; if (t > 0 && t < e.bl && Math.abs(dx * fz - dz * fx) < 1) hurtPlayer(26, e.x, e.z); if (e.t <= 0) say('walk', 1.3, 'walk'); }
  }
}
/* the last stand: tap to push the beam back */
function startClash(e) { e.clashed = 1; G.clash = { e, v: .5, t: 0, taps: 0 }; G.shots = []; G.waves = []; G.strikes = []; e.shield = 0; P.relT = 0; for (const o of G.en) if (!o.boss && !o.dead) killEnemy(o, false, 'boom2'); if (!G.lv.clearWalk(e.x, e.z, P.x, P.z, .6) || Math.hypot(e.x - P.x, e.z - P.z) < 6) tele(e, 8, 12); A.play('blast'); shock(.12, [1, .9, .5]); UI.clash(true); }
function stepClash(dt) {
  const c = G.clash, e = c.e; c.t += dt; const ya = Math.atan2(e.x - P.x, -(e.z - P.z)); P.yaw += angDiff(P.yaw, ya) * Math.min(1, dt * 6); P.pitch = damp(P.pitch, .03, 6, dt); P.aim = damp(P.aim, 0, 9, dt); G.shake = Math.max(G.shake, .35); G.fx.speed = 1; G.fx.line = [1, 1, 1]; IN.lx = IN.ly = 0;
  if (c.t > .8) { c.v -= dt * ([.12, .17, .22][SET.diff]) * (1 - (c.soft || 0)); if (IN.tap.fire) { c.v += .055; c.taps++; A.play('clash', c.v); } } if ((c.sn = (c.sn || 0) - dt) <= 0) { c.sn = .12; A.play('beam'); }
  UI.clashV(c.v); if (c.v >= 1) { G.clash = null; UI.clash(false); G.fx.speed = 0; e.hp = 0; killEnemy(e, true, 'beam'); } else if (c.v <= 0) { c.v = .5; c.t = 0; c.soft = Math.min(.6, (c.soft || 0) + .2); UI.call('Again! Tap faster'); A.play('hurt'); G.shake = 1; }
}

/* ---------- main step ---------- */
function step(dt) {
  return NIGHT.step(dt);
  G.time += dt; if (G.hitstop > 0) { G.hitstop -= dt; dt *= .08; }
  if (G.slow > 0) { G.slow -= dt; } G.ts = damp(G.ts ?? 1, G.slow > 0 ? .3 : 1, 10, dt); const w = dt * G.ts; G.dt = w; G.fx.slow = damp(G.fx.slow || 0, G.slow > 0 && !P.dead ? 1 : 0, 9, dt);
  G.x2 = Math.max(0, G.x2 - w); G.insta = Math.max(0, G.insta - w); G.dropGap -= w; if (G.fx.impact > 0) { G.impactT -= dt; if (G.impactT <= 0) G.fx.impact = 0; } if (G.flash && (G.flash[5] -= dt) <= 0) G.flash = null;
  if (G.clash) stepClash(dt); else { stepPlayer(dt * lerp(.62, 1, G.ts)); }
  stepEnemies(w); stepShots(w);
  G.fx.hurt = damp(G.fx.hurt || 0, P.dead ? 1 : clamp(1 - P.hp / (P.max * .62), 0, 1), 8, dt); if (!G.clash) G.fx.speed = damp(G.fx.speed || 0, P.dashT > 0 ? .8 : 0, P.dashT > 0 ? 30 : 9, dt); if (P.dashT > 0) G.fx.line = [1, 1, 1];
  if (G.open) { OPEN.tick(w); if (G.mode === 'pick') return; } else if (G.state === 'inter') { G.stT -= dt; if (G.pickDue && G.stT < 5.6 && !P.dead) { G.pickDue = false; UI.pick3(); return; } if (G.tour) TOUR.tick(w); if (G.stT <= 0 && (!G.tour || !G.round || TOUR.ready())) startRound(); }
  else if (G.state === 'fight') {
    if (G.tour) TOUR.stragglers(w);
    const alive = G.en.reduce((n, e) => n + (e.dead ? 0 : 1), 0); G.left = alive + G.toSpawn; const cap = Math.min(24, 8 + G.round * 1.7 + chOf(G.lvi) * 2);
    if (G.toSpawn > 0) { G.spT -= w; if (G.spT <= 0 && alive < cap) { spawn(rollType()); G.toSpawn--; G.spT = Math.max(.28, 1.45 - G.eff * .11) * rnd(.6, 1.3); } }
    else if (!alive && !G.boss && !G.en.length && !P.dead) { A.play('end'); if (G.story && G.round >= STORY_ROUNDS) { G.state = 'won'; G.stT = .6; } else { G.state = 'inter'; G.stT = 7; G.pickDue = true; if (!G.hitR) tally('clean'); addXp(60 + 20 * G.round); UI.banner('Round ' + G.round + ' clear', G.hitR ? '' : 'Untouched. +250'); if (!G.hitR) award(250); } }
  } else if (G.state === 'won') { G.stT -= dt; G.fx.fade = clamp(G.stT / .5, 0, 1); if (G.stT <= 0) { G.state = 'done'; UI.chapterDone(); } }
  if (P.dead) { G.endT += dt; if (!G.open && G.endT > 1.9 && G.mode === 'play') { G.mode = 'over'; UI.over(); } }
  IN.tap = {}; cameraFollow(dt);
}
function cameraFollow(dt) {
  const c = G.cam, w = P.guns[P.gi], g = GUN[w.id], bobA = Math.min(1, Math.hypot(P.vx, P.vz) / 5) * (1 - P.aim * .8) * (P.dashT > 0 ? 0 : 1); G.shake = Math.max(0, damp(G.shake, 0, 6, dt)); const s = G.shake * .032 * (SET.flash ? 1 : .4), t = G.time * 38;
  P.cy = P.air || P.mant || P.climb ? P.y : damp(P.cy ?? P.y, P.y, 16, dt); if (Math.abs(P.cy - P.y) > 1.2) P.cy = P.y; P.land = Math.max(0, (P.land || 0) - dt * 4);
  c.x = P.x; c.z = P.z; c.y = P.cy + 1.62 + Math.sin(P.bob * 2) * .035 * bobA - P.down * 1.25 - (P.dashT > 0 ? .12 : 0) - Math.sin(P.land * PI) * .16; c.yaw = P.yaw + Math.sin(t * 1.1) * s; c.pitch = P.pitch + Math.sin(t * 1.37 + 2) * s; c.roll = Math.sin(t * .9 + 4) * s + damp(c.roll0 || 0, 0, 1, 0) + P.down * .5; P.lr = damp(P.lr || 0, IN.mx * -.014 + (P.dashT > 0 ? P.dashRoll || 0 : 0), 9, dt); c.roll += P.lr; const base = 1.0 + P.run * .05 + (P.dashT > 0 ? .16 : 0); c.fov = damp(c.fov, 2 * Math.atan(Math.tan(base / 2) / lerp(1, g.zoom, P.aim) / lerp(1, 1.22, P.zm * (1 - P.aim))), 16, dt); c.vfov = .95; G.tp = tpOn(); if (G.tp) camBehind(dt);
}

/* ---------- drawing the play scene ---------- */
function drawEnemy(e) {
  if (e.type === 'crow') return FOE.drawCrow(e);
  const T = e.T, F = e.fl > 0 ? (e.boss ? .22 : .4) : 0, down = e.dead && !e.boss && e.type !== 'fox', D = e.dead ? down ? clamp((e.dead - 1.12) / .66, 0, 1) : clamp(e.dead / (e.boss ? 2.2 : .55), 0, 1) : 0, base = { x: e.x, y: e.y, z: e.z, yaw: e.yaw, s: T.s, flash: e.dead && e.dead < .05 ? .6 : SET.gore && !e.boss ? F * .4 : F, dis: D, mv: e.mv, face: e.face, wounds: SET.gore ? e.wounds : null, fall: down ? e.fd * (u => u * u * (1.18 - .18 * u))(clamp((e.dead - (e.dv > .62 ? .36 : 0)) / .46, 0, 1)) : 0 };
  if (down && e.spin) base.yaw += e.spin * ease(Math.min(1, e.dead / .5));
  if (e.type === 'fox') { const j = Math.abs(Math.sin(e.ph)) * .16 + (e.wind > 0 ? .25 : 0), m = X(IDENT, e.x, .55 + e.y + j, e.z, Math.sin(e.ph) * .16 + (e.wind > 0 ? .35 : 0), e.yaw, 0); R.draw('fox', m, G.lvi >= 3 ? C('#141012') : C('#4a3088'), 11, base.flash, 0, 0, D); R.draw('foxeye', m, G.lvi >= 3 ? C('#ff3a22') : C('#ffd23a'), 12, 0, 1, 0, D); for (const [x, z, o] of [[-.11, -.34, 0], [.11, -.34, .6], [-.11, .32, PI], [.11, .32, PI + .6]]) R.draw('fore', X(m, x, -.05, z, Math.sin(e.ph + o) * .9, 0, 0, .06, .46, .06), G.lvi >= 3 ? C('#0e0b0c') : C('#2f1f60'), 11, base.flash, 0, 0, D); return; }
  if (e.boss) {
    let k = e.k, p; if (k === 'nox' && e.two) k = 'nox2'; const L = e.dress || LOOK[k === 'brack' && G.lvi >= 3 ? 'bull' : k]; if (e.act === 'walk') { const w = walkPose(e.ph, e.mv, 'brute', { S: (e.S || 1.2) / T.s }), f = POSE.fight(G.time); p = lerpPose(w, f, .55); p.lL = w.lL; p.lR = w.lR; p.y = w.y; } else if (e.act === 'charge') p = walkPose(e.ph, 1, 'run', { S: 2 }); else p = (POSE[e.act] || POSE.idle)(G.time); if (e.act === 'float') p.y -= .5; { const l = e.act === 'walk' || e.act === 'charge' ? [p.lL, p.lR] : null; p = settle(e, p, G.dt, 11); if (l) { p.lL = l[0]; p.lR = l[1]; } } base.hold = { raise: -1, stuck: -1.45, spin: -1.5 }[e.act]; if (e.spinA) base.yaw += e.spinA; { const f = TALK[k], t = f + 'T'; base.face = k === 'nox2' ? 'noxS' : k === 'bull' || L === LOOK.bull ? 'brute' : ['power', 'laugh', 'charge', 'aim'].includes(e.act) && CELL[t] !== undefined ? t : f; } e.J = drawHuman(base, p, L);
    if (!e.dead) { const c = k === 'nox2' ? C('#ff7a4a') : k === 'nox' ? C('#a45aff') : k === 'static' ? C('#fff04a') : C('#ff5a3a'); if (e.act === 'power' || k === 'nox2') for (let i = 0; i < 3; i++) R.P('glow', e.x, e.y + 1.35 * T.s, e.z, 1.9 * T.s * (1 - i * .16), 0, i * .37 + e.id, 0, 10, c, i ? .55 : .3); if (e.shield > 0) R.P('glow', e.x, 1.3 * T.s, e.z, 1.7 * T.s, 0, .08, 0, 2, C('#ffd0f0')); }
    if (e.st === 'lock' || e.st === 'beam') { const fx = Math.sin(e.yaw), fz = -Math.cos(e.yaw), l = (G.lv.ray([e.x, 1.4, e.z], [fx, 0, fz]) || { t: 60 }).t, x = e.x + fx * .9, z = e.z + fz * .9; if (e.st === 'lock') { R.P('glow', x, 1.45, z, .03, e.x + fx * l, 1.45, e.z + fz * l, 5, C('#ff2f5f')); R.P('glow', x, 1.5, z, .5 * (1.1 - e.t) + .1, G.time * 4, 4, 1, 4, C('#ff5a7a')); } else { R.P('glow', x, 1.45, z, .85, e.x + fx * l, 1.45, e.z + fz * l, 9, C('#ff4a6a')); R.light(x, 1.6, z, 9, [1, .25, .35]); } }
    return;
  }
  base.noHat = e.bare; const L = e.look, st = e.type === 'runner' ? 'run' : e.type === 'brute' ? 'brute' : 'z'; let p = walkPose(e.ph, e.mv, st, { S: (e.S || 1) / T.s, gait: e.gait }); const legs = [p.lL, p.lR];
  if (!e.dead) {
    /* eyes on you, weight into turns, and the odd nasty twitch */
    const dx = P.x - e.x, dz = P.z - e.z, look = clamp(angDiff(e.yaw, Math.atan2(dx, -dz)), -.9, .9); p.hd[1] += look * .8; p.roll += e.bank || 0; if ((e.jT -= G.dt) < 0) { e.jT = rnd(1.5, 6); e.jerk = 1; e.js = rnd(-1, 1); } e.jerk = Math.max(0, (e.jerk || 0) - G.dt * 4); if (e.jerk > 0) { const j = Math.sin(e.jerk * 22) * e.jerk; p.hd[2] += j * .4 * e.js; p.hd[0] += j * .15; p.aL[2] += j * .4; }
    if (e.rise > 0) { const u = Math.min(1, e.rise * 1.6), t = G.time * 9 + e.id * 9; p = lerpPose(p, { ...p, lean: .35, aL: [2.5 + Math.sin(t) * .35, .25, .7], aR: [2.5 + Math.sin(t + 2) * .35, .25, .7], hd: [-.3, 0, 0] }, u); }
    else if (e.climb > 0) { const u = 1; p = lerpPose(p, { ...p, y: -.2, lean: .75, aL: [1.7, .2, .5], aR: [1.2, .3, 1], lL: [1.5, .1, 1.7], lR: [.2, .1, 1.1], hd: [-.35, 0, 0] }, u); }
    else if (L.brk || e.brk > 0) { const u = Math.sin(e.brk * 9); p = lerpPose(p, { ...p, lean: .3, aL: [1.9 + u * .5, .2, .6], aR: [1.9 - u * .5, .2, .6], tw: u * .25 }, .8); }
  }
  if (e.lp && !e.dead) p = LBORO.pose(e, p);
  if (e.type === 'hexer') { p = POSE.idle(e.ph); p.y = .12 + Math.sin(G.time * 2 + e.ph) * .05; if (e.wind > 0) { p.aL = [1.6, .2, .3]; p.aR = [1.6, .2, .3]; const h = [e.x + Math.sin(e.yaw) * .7, 1.45, e.z - Math.cos(e.yaw) * .7]; R.P('glow', h[0], h[1] + e.y, h[2], .4 * clamp(1 - e.wind / (e.wmax || T.wind), 0, 1) + .06, 0, 0, 0, 0, C('#7dfff0')); } }
  else if (e.wind > 0) { const u = clamp(1 - e.wind / (e.wmax || T.wind), 0, 1), q = { ...p, lean: -.1, tw: -.5 * u, aR: [2.7 * u + .4, .35, 1.1], aL: [1.2, .2, .7], hd: [.1, .3 * u, 0] }; p = lerpPose(p, q, Math.min(1, u * 2.5)); } else if (e.hitA > 0) { const q = { ...p, lean: .55, tw: .7, aR: [1.3, -.1, .1], aL: [.3, .4, .9] }; p = lerpPose(p, q, e.hitA / .22); }
  if (e.daze > 0 && !e.dead) { const j = Math.sin(G.time * 31 + e.id * 9) * .05; p = lerpPose(p, { ...p, y: -.14, lean: .42, tw: j, aL: [2.35 + j, .55, 2.05], aR: [2.35 - j, .55, 2.05], hd: [-.35, j * 3, 0] }, Math.min(1, e.daze * 3)); }
  if (e.stag > 0) { p.lean -= e.stag * 2.2; p.hd = [.35, 0, p.hd[2]]; } if (e.hr > 0 && !e.dead) { const q = e.hr * e.hr; if (e.hc) p.hd = [p.hd[0] + .75 * q, p.hd[1], p.hd[2] + e.hs * .3 * q]; p.tw += e.hs * .55 * q; p.lean -= .22 * q; }
  if (e.crawl && !e.dead) { const s = Math.sin(e.ph); p = { ...p, y: -.72, lean: 1.32, tw: s * .25, aL: [2.5 + s * .5, .35, .5 - s * .3], aR: [2.5 - s * .5, .35, .5 + s * .3], lL: [-.9, .15, .5], lR: [-1, .2, .35], hd: [-.95, 0, 0] }; }
  if (e.kneel > 0 && !e.dead) p = lerpPose(p, { ...p, y: -.46, lean: .42, lL: [.35, .12, 1.75], lR: [1.25, .14, 1.5], aL: [.5, .35, .5], aR: [.2, .2, .4], hd: [-.25, 0, .2] }, Math.min(1, e.kneel * 4));
  if (e.dead) { const u = Math.min(1, e.dead * 5), b = e.fd > 0; p = lerpPose(p, { ...p, y: 0, tw: 0, lean: b ? -.18 : .15, aL: b ? [-.25, 1.25, .5] : [1.9, .5, .4], aR: b ? [.2, .95, .7] : [2.3, .7, .3], lL: [b ? .3 : -.1, .16, .5], lR: [b ? .05 : -.05, .2, .15], hd: [b ? .35 : -.3, .35, .2] }, u); }
  if (e.dead && e.dv > .62) { const k = Math.min(1, e.dead / .22) * (1 - clamp((e.dead - .42) / .25, 0, 1)); p = lerpPose(p, { ...p, y: -.44, lean: .3, tw: 0, lL: [.35, .12, 1.75], lR: [.2, .14, 1.65], aL: [.15, .25, .3], aR: [.1, .3, .35], hd: [-.5, .2, .3] }, k); }
  { const keep = !e.dead && !(e.climb > 0) && !e.crawl && e.rise <= 0; p = settle(e, p, G.dt, e.dead ? 16 : 15); if (keep && !(e.kneel > 0)) { p.lL = legs[0]; p.lR = legs[1]; } }
  const J = drawHuman(base, p, L); if (!e.dead && e.rise < .5) { const q = [-1, 1].map(s => mpos(J.head, s * .4, -.08, -1.02)), o = e.eye, d = Math.hypot(e.x - G.cam.x, e.z - G.cam.z); if (o && d < 22) for (let i = 0; i < 2; i++) if (Math.hypot(q[i][0] - o[i][0], q[i][2] - o[i][2]) > .015) R.P('glow', o[i][0], o[i][1], o[i][2], .014 * T.s, ...q[i], 5, C('#ff2f3f'), .7); const k = 1 - Math.exp(-G.dt * 11); e.eye = o ? o.map((a, i) => a.map((v, j) => lerp(v, q[i][j], k))) : q; }
}
function drawView() {
  if (NIGHT.sc && NIGHT.sc.z > .25) return; if (G.tp) return drawHero();
  R.view = 1; const c = G.cam, B = R.basis(c), M = newM(); M.set([B.r[0], B.u[0], -B.f[0], c.x, B.r[1], B.u[1], -B.f[1], c.y, B.r[2], B.u[2], -B.f[2], c.z]); const w = P.guns[P.gi], g = GUN[w.id], sc = g.scope && P.aim > .75;
  if (G.clash) { const u = 1, j = Math.sin(G.time * 60) * .006; for (const s of [-1, 1]) { const m = X(M, s * lerp(.3, .075, u) + j, lerp(-.34, -.15, u) + j, lerp(-.34, -.5, u), .15, -s * lerp(.2, .55, u), s * lerp(.5, 1.25, u), 1.15); R.draw('glove', m, [1, 1, 1], -1); R.draw('sleeve', X(m, 0, -.005, .05, -.12, 0, 0), [1, 1, 1], -1); } const p = mpos(M, 0, -.12, -.66); R.fx.view.push(p[0], p[1], p[2], (.05 + u * .14) * (1 + Math.sin(G.time * 50) * .1), G.time * 6, 4.5, 1, 4, .4, .6, 1, 1); R.view = 0; return; }
  if (P.dead || sc) { R.view = 0; return; }
  const a = ease(P.aim), sp = P.swap > 0 ? P.swap / .32 : 0, rl = P.relT > 0 ? 1 - P.relT / P.relD : 0, rk = P.relT > 0 ? Math.sin(Math.min(1, rl * 1.0) * PI) : 0, bA = Math.min(1, Math.hypot(P.vx, P.vz) / 5) * (1 - a * .85), run = (P.run || 0) * (1 - a), dr = P.drink > 0 ? Math.sin(P.drink / .7 * PI) : 0;
  const bx = Math.cos(P.bob) * .012 * bA, by = Math.abs(Math.sin(P.bob)) * -.014 * bA + Math.sin(G.time * 1.6) * .0025; const sd = SET.lefty ? -1 : 1;
  const m = X(M, sd * lerp(.215, 0, a) + bx + P.swayX * .5 - sd * run * .05, lerp(-.225, -g.sy - .012, a) + by + P.swayY * .4 - sp * .3 - rk * .1 - run * .035 - dr * .25, lerp(-.52, -.34, a) + P.kick * .055 * (1 + g.rec * 9), P.kick * .1 * (1 + g.rec * 8) * (1 - a * .6) + P.swayY + rk * .45 - run * .32 - sp * .7, P.swayX * 1.5 + sd * (-run * .5 + rk * .25), sd * (rk * -.55 + P.swayX * 1.2 - run * .1), 1.12);
  const tint = w.up ? [1.0, .86, .55] : [1, 1, 1]; R.draw('g_' + w.id, m, SAVE.d.fin ? [1, 1, 1] : tint, -1, 0, w.up ? .12 + .08 * Math.sin(G.time * 5) : 0, SAVE.d.fin);
  R.draw('glove', X(m, 0, -.022, .036, -.12, 0, 0), [1, 1, 1], -1); R.draw('sleeve', X(m, .004, -.034, .098, .62, sd * -.18, 0), [1, 1, 1], -1); const pump = w.id === 'drum' ? .07 * Math.max(0, Math.sin(clamp((P.cool * g.rate - .1) / .7, 0, 1) * PI)) : 0; if (w.id !== 'pop') { const f = { buzz: [0, .026, -.262], drum: [0, .026, -.31 + pump], comet: [0, .04, -.29], long: [0, .014, -.27], star: [0, .0, -.262], coil: [0, .03, -.15] }[w.id], q = Math.sin(clamp(rl * 1.15, 0, 1) * TAU) * (P.relT > 0 ? 1 : 0), h = X(m, f[0] - sd * .012, f[1] - Math.abs(q) * .16, f[2] + .01 + Math.abs(q) * .09, .5, sd * .42, sd * -1.2); R.draw('glove', h, [1, 1, 1], -1); R.draw('sleeve', X(h, .004, 0, .068, 0, 0, 0), [1, 1, 1], -1); } else if (a > .3 || P.relT > 0) { const q = P.relT > 0 ? Math.abs(Math.sin(rl * TAU)) : 0, h = X(m, -sd * .024, -.045 - q * .12, .03, .42, sd * .5, sd * -.55); R.draw('glove', h, [1, 1, 1], -1); R.draw('sleeve', X(h, .004, 0, .068, 0, 0, 0), [1, 1, 1], -1); }
  if (P.flash > 0) { const L = { pop: -.19, buzz: -.44, drum: -.6, comet: -.61, long: -.86, star: -.45, coil: -.53 }[w.id], p = mpos(m, 0, w.id === 'star' ? .096 : .072, L), k = w.id === 'drum' || w.id === 'long' ? .13 : .075, c2 = w.up ? [1, .4, .85] : w.id === 'coil' || w.id === 'long' ? [.4, .95, 1] : [1, .72, .2]; R.fx.view.push(p[0], p[1], p[2], k * rnd(.8, 1.2) * lerp(1, .7, a), rnd(TAU), rnd(2, 3.4), 0, 4, ...c2, 1); }
  P.heat = Math.max(0, (P.heat || 0) - G.dt * .35); if (P.heat > .25 && !P.relT) { const L = { pop: -.17, buzz: -.41, drum: -.57, comet: -.58, long: -.83, star: -.42, coil: -.5 }[w.id]; for (let i = 0; i < 2; i++) { const a = (G.time * .9 + i * .5) % 1, q = mpos(m, Math.sin(G.time * 3 + i * 2) * .008, .075 + a * .12, L); R.fx.view.push(q[0], q[1], q[2], .012 + a * .03, 0, i * .4, 0, 16, .55, .52, .56, P.heat * .28 * (1 - a)); } }
  R.view = 0;
}
function drawPlay() {
  R.reset(); const L = G.lv, c = G.cam; L.draw(G.time); for (const e of G.en) drawEnemy(e); drawParts(G.dt); air(c); NIGHT.weather(c); if (!G.cine && (G.mode === 'play' || G.mode === 'pause')) drawView();
  for (const s of G.shots) { if (s.k === 'lob') FOE.drawLob(s); else if (s.k === 'star') R.draw('starM', X(IDENT, s.x, s.y, s.z, G.time * 9, G.time * 7, 0, .8), C('#ffd23a'), 8, 0, .8); else { R.P('glow', s.x, s.y, s.z, s.r * 1.5, G.time * 5, 3.5, s.x, 4, s.c); R.P('glow', s.x, s.y, s.z, s.r * .75, 0, 0, 0, 0, s.c); } }
  for (const w of G.waves) if (w.r > .3) { R.P('glow', w.x, .08, w.z, w.r, 0, Math.min(.5, 1 / w.r), 0, 7, C('#ffb03a')); const n = 18; for (let i = 0; i < n; i++) { const a = i / n * TAU + w.x; R.P('glow', w.x + Math.cos(a) * w.r, .45, w.z + Math.sin(a) * w.r, .62, 0, i * .31, 0, 10, C('#ff8a2a')); } }
  for (const s of G.strikes) { R.P('glow', s.x, .07, s.z, s.r, 0, 0, 0, 11, C('#ff4a5a'), .8); R.P('glow', s.x, .08, s.z, s.r * (1 - s.t / s.t0), 0, .12, 0, 7, C('#fff04a')); }
  for (const d of G.drops) { if (d.t < 5 && Math.sin(d.t * 14) > .2) continue; const y = (d.y || 0) + 1.15 + Math.sin(G.time * 3) * .1; R.P('soft', d.x, y, d.z, .95, G.time, 11, 0, 4, C('#3fbf2a')); R.P('soft', d.x, y, d.z, .6, 0, CELL[d.ty], 0, 6, [1, 1, 1]); R.P('glow', d.x, .06, d.z, .9, 0, .15, 0, 7, C('#7dff5a')); R.P('glow', d.x, 0, d.z, .16, d.x, 9, d.z, 9, C('#7dff5a'), .75); }
  if (G.clash) { const e = G.clash.e, B = R.basis(c), a = [c.x + B.f[0] * .9 - B.u[0] * .16, c.y - .16 + B.f[1] * .9, c.z + B.f[2] * .9], b = [e.x + Math.sin(e.yaw) * .9, 1.5 + e.y, e.z - Math.cos(e.yaw) * .9], u = .15 + G.clash.v * .75, m = [0, 1, 2].map(i => lerp(a[i], b[i], u)); R.P('glow', ...a, .7, ...m, 9, C('#2f62ff')); R.P('glow', ...b, .8, ...m, 9, C('#ff3a6a')); R.P('glow', ...m, 1.7 + Math.sin(G.time * 45) * .25, G.time * 11, 6, 1, 4, C('#ffffff')); R.P('glow', ...m, 2.4 + rnd(.4), -G.time * 7, 4.5, 2, 4, C('#ffb03a'), .5); R.light(...m, 16, [1, .7, .5]); if (Math.random() < .6) sparks(...m, C('#ffe27a'), 3, 10, .2); }
  if (G.lvi === 4) LBORO.drawFx(G.time); if (G.open) OPEN.draw(G.time); NIGHT.draw(G.time); const th = TOWN.bolt(L);
  if (G.flash) R.light(...G.flash.slice(0, 5)); lamps(c); R.render(c, th, G.time, G.fx);
}
function rain(c) { const t = G.time; for (let i = 0; i < 70; i++) { const a = i * 2.399, r = 1.6 + (i * 7 % 23) * .55, x = c.x + Math.cos(a) * r, z = c.z + Math.sin(a) * r, y = 7 - ((t * 15 + i * 1.7) % 7.4); R.P('soft', x, y, z, .009, x + .1, y + .75, z, 5, C('#9ab0e8'), .5); if (i < 16 && ((t * 5 + i * .7) % 1) < .4) R.P('soft', c.x + Math.cos(a * 3) * r * .8, .05, c.z + Math.sin(a * 3) * r * .8, .13, 0, .25, 0, 7, C('#aebcf0'), .5); } }
function lamps(c) { const l = G.lv.lamps; if (G.open && OPEN.nt < .3) return; if (l.length && !(G.dark > 0)) { const s = l.map(q => [Math.hypot(q[0] - c.x, q[2] - c.z), q]).sort((a, b) => a[0] - b[0]); for (let i = 0; i < Math.min(7, s.length); i++) if (s[i][0] < 26) R.light(...s[i][1]); } }
