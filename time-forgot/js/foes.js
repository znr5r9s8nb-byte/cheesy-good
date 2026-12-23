/* Time Forgot – what comes at you on the walk that the open-town game did not have: crows, things thrown in an arc,
   and the six bosses. Each boss has one trick to learn and one bright weak spot to shoot. */
'use strict';
Object.assign(TYPE, { crow: { hp: .35, s: 1, r: .4, reach: 1, dmg: 1, wind: .5 } });
{ /* the bosses are dressed from the same wardrobe as everyone else, only bigger */
  const s = Math.random; Math.random = () => .3;
  LOOK.lampy = { ...ERA.look('lamp'), w: 1.2, arm: 1.35, leg: 1.1, top: C('#1a1614'), sleeve: C('#1a1614'), robe: C('#1c1816'), legs: 1, chest: C('#7a3a1c'), hatM: 'tricorn', hatC: C('#0e0c0c'), held: 'lantern', heldS: 2.1, cape: C('#1a1210'), collar: C('#7a3a1c') };
  LOOK.doc = { ...ERA.look('hexer'), w: 1.1, arm: 1.2, cape: C('#0c0a10'), collar: C('#2a2620') };
  LOOK.hag = { ...LBORO.look('annis'), w: 1.05, arm: 1.5, skin: C('#3f6cb8'), sleeve: C('#3f6cb8'), wrist: C('#3f6cb8') };
  Math.random = s;
}
Object.assign(BT, { lampy: { hp: 1, s: 1.62, r: .7, reach: 3, dmg: 1, wind: .7 }, bull: { hp: 1, s: 1.75, r: .95, reach: 3, dmg: 1, wind: .7 }, doc: { hp: 1, s: 1.42, r: .6, reach: 3, dmg: 1, wind: .7 }, hag: { hp: 1, s: 1.5, r: .6, reach: 3, dmg: 1, wind: .7 } });
Object.assign(TALK, { lampy: 'husk2', doc: 'husk1', hag: 'husk2' });
POSE.crouch = t => { const p = pose(), j = Math.sin(t * 24) * .02; p.y = -.42 + j; p.lean = .75; p.lL = [1.1, .2, 1.7]; p.lR = [.7, .25, 1.6]; p.aL = [-.7, .5, .6]; p.aR = [-.7, .5, .6]; p.hd = [-.6, 0, 0]; return p; };
POSE.leap = () => { const p = pose(); p.y = .1; p.lean = .55; p.lL = [-.4, .15, 1]; p.lR = [-.1, .2, 1.3]; p.aL = [2.5, .25, .2]; p.aR = [2.3, .3, .3]; p.hd = [-.4, 0, 0]; return p; };
POSE.lift = t => { const p = POSE.idle(t); p.lean = -.12; p.aR = [2.75, .12, .15 + Math.sin(t * 20) * .03]; p.aL = [.5, .5, .9]; p.hd = [-.1, 0, 0]; return p; };

const FOE = {
  meshes() {
    const M = (n, fn) => { const g = new Geo(); fn(g); R.mesh(n, g); mreset(); };
    M('crowB', g => { g.set(C('#12101a'), 0); g.ball(0, 0, .05, .17, 10, .8, 1.7); g.ball(0, .1, -.27, .11, 9); g.set(C('#3a3228'), 0); g.spike([0, .09, -.35], [0, -.15, -1], [0, 0, 0], .16, .045, 1, 6); g.set(C('#12101a'), 0); g.poly([[-.07, .02, .28], [.07, .02, .28], [.12, .03, .62], [-.12, .03, .62]], 0, -1, 0); g.set(C('#ff3a2a'), 12); for (const s of [-1, 1]) g.ball(s * .085, .13, -.32, .022, 6); });
    M('crowW', g => { g.set(C('#181522'), 0); for (const q of [-1, 1]) g.poly([[0, 0, -.14], [.42, 0, -.2], [.86, 0, .02], [.74, 0, .2], [.5, 0, .17], [.3, 0, .26], [0, 0, .18]], .3, q, 0); });
    M('bottleM', g => { g.set(C('#7a4a1c'), 15); g.lathe([[-.2, .001], [-.2, .09], [.04, .09], [.12, .035], [.24, .035], [.24, .001]], 10); g.set(C('#ffb347'), 12); g.ball(0, .28, 0, .06, 6); });
    M('brickM', g => { g.set(C('#8a4234'), 4); g.box(0, 0, 0, .34, .16, .2, .015); });
    M('ironM', g => { g.set(C('#4a4a50'), 15); g.box(0, 0, 0, .3, .3, .3, .05); g.set(C('#ff7a2a'), 12); g.box(0, .02, 0, .31, .05, .31); });
    M('coinM', g => { g.set(C('#e0b04a'), 15); g.at(0, 0, 0, PI / 2, 0, 0, () => { g.cyl(.24, .24, .05, 18); g.cyl(.17, .17, .07, 18, -.01); }); });
    M('keg', g => { g.set(C('#a82418'), 0); g.lathe([[0, .001], [0, .38], [.5, .46], [1, .38], [1, .001]], 16); g.set(C('#2a2420'), 15); for (const y of [.14, .5, .86]) g.lathe([[y - .04, .4], [y, .475], [y + .04, .4]], 16); g.set(C('#f5d90a'), 0); g.box(0, .66, -.44, .26, .22, .03); });
    M('cog', g => { g.set(C('#e0b04a'), 15); g.at(0, 0, 0, PI / 2, 0, 0, () => { g.lathe([[-.05, .14], [-.05, .34], [.05, .34], [.05, .14], [-.05, .14]], 20); g.cyl(.07, .07, .12, 10, -.06); }); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; g.at(Math.cos(a) * .37, Math.sin(a) * .37, 0, 0, 0, a, () => g.box(0, 0, 0, .12, .11, .1)); } for (let i = 0; i < 3; i++) g.at(0, 0, 0, 0, 0, i / 3 * PI, () => g.box(0, 0, 0, .5, .05, .05)); });
    M('hourg', g => { g.set(C('#c8923a'), 15); for (const y of [-.34, .34]) g.cyl(.22, .22, .06, 14, y - .03); for (let i = 0; i < 3; i++) { const a = i / 3 * TAU; g.tube([Math.cos(a) * .18, -.33, Math.sin(a) * .18], [Math.cos(a) * .18, .33, Math.sin(a) * .18], .02, .02, 5); } g.set(C('#ffd23a'), 12); g.lathe([[-.3, .001], [-.3, .14], [0, .02], [.3, .14], [.3, .001]], 14); });
    /* the clock face: lit from behind, with raised numerals and separate hands */
    M('dial', g => { g.at(0, 0, 0, PI / 2, 0, 0, () => { g.set(C('#1a1612'), 0); g.cyl(1.12, 1.12, .1, 36, -.06); g.set(C('#7c6230'), 12); g.cyl(.99, .99, .06, 36, .02); g.set(C('#c8923a'), 15); g.lathe([[.02, .98], [.1, 1.05], [.1, 1.1], [0, 1.13]], 36); }); g.set(C('#16120e'), 0); for (let i = 0; i < 60; i++) { const a = i / 60 * TAU, b = i % 5 === 0; g.at(Math.sin(a) * (b ? .82 : .92), Math.cos(a) * (b ? .82 : .92), .1, 0, 0, -a, () => g.box(0, 0, 0, i % 15 === 0 ? .1 : b ? .06 : .015, b ? .2 : .05, .02)); } });
    M('hand', g => { g.set(C('#14100c'), 0); g.poly([[-.5, 0, 0], [.5, 0, 0], [.7, .72, 0], [0, 1, 0], [-.7, .72, 0]], 0, .5, -1); g.poly([[-.5, 0, 0], [.5, 0, 0], [.5, -.18, 0], [-.5, -.18, 0]], 0, 0, -1); });
    M('clockpost', g => { g.set(C('#14181a'), 15); g.cyl(.34, .28, .5, 12); g.cyl(.16, .1, 3, 12, .5); g.lathe([[3.4, .1], [3.5, .24], [3.62, .1]], 12); for (const s of [-1, 1]) g.tube([s * .1, 3.4, 0], [s * .5, 3.9, 0], .05, .04, 6); g.at(0, 4.6, 0, PI / 2, 0, 0, () => g.cyl(.98, .98, .34, 30, -.17)); g.cyl(.12, .001, .5, 8, 5.6); });
    M('hangbell', g => { LBORO.bell(g, 0, -1.6, 0, 1.15, '#d89a3a'); g.set(C('#2a2624'), 15); g.tube([0, 0, 0], [0, 3, 0], .04, .04, 6); });
  },

  /* ---------- thrown things ---------- */
  lob(from, m, o = {}) { const T = o.T || 1.35, g = 8, tx = P.x + (o.dx || 0), tz = P.z + (o.dz || 0), ty = P.y + 1.4; G.shots.push({ k: 'lob', m, x: from[0], y: from[1], z: from[2], vx: (tx - from[0]) / T, vz: (tz - from[2]) / T, vy: (ty - from[1]) / T + g * T / 2, g, t: T + .25, r: .4, d: 1, c: C(m === 'bottleM' ? '#ffa03a' : m === 'coinM' ? '#ffd23a' : '#d8c8b0'), rx: rnd(TAU), rs: rnd(6, 11), s: o.s || 1.5 }); A.play('swap'); },
  drawLob(s) { s.rx += s.rs * G.dt; R.draw(s.m, X(IDENT, s.x, s.y, s.z, s.rx, s.rx * .6, 0, s.s), [1, 1, 1], -1); if (s.m !== 'brickM') { R.P('glow', s.x, s.y, s.z, .5, 0, 0, 0, 0, s.c, .5); if (Math.random() < .5) part({ x: s.x, y: s.y, z: s.z, s0: .16, l: .35, ty: 1, spin: 5, c: s.c }); } },
  hand(e) { if (e.J) return mpos(e.J.hR, 0, -.25, 0); const s = e.T.s; return [e.x + Math.sin(e.yaw) * .4 * s, e.y + 1.5 * s, e.z - Math.cos(e.yaw) * .4 * s]; },

  /* ---------- crows ---------- */
  crow(x, y, z) { const e = spawn('crow', { sx: x, sz: z, rift: true, dx: 0, dz: 0 }); if (!e) return; Object.assign(e, { x, y, z, rise: 0, look: null, a: rnd(TAU), t0: rnd(1, 2.6), st: 'wheel', hp: 20, lhp: 20, mhp: 20 }); return e; },
  /* a crow stays where you can see it, even while the walk is turning */
  show(e, w) { const x = e.x - P.x, z = e.z - P.z, d = Math.hypot(x, z) || 1, b = Math.atan2(x, -z), off = angDiff(P.yaw, b), k = 1 - Math.exp(-w * 11); if (Math.abs(off) > .44) { const a = b - (off - Math.sign(off) * .44) * k; e.x = P.x + Math.sin(a) * d; e.z = P.z - Math.cos(a) * d; } const eye = P.y + 1.6, top = eye + d * Math.tan(P.pitch + .3), low = eye + d * Math.tan(P.pitch - .2); e.y += (clamp(e.y, Math.min(low, eye), top) - e.y) * k; },
  stepCrow(e, i, w) {
    if (e.dead) { e.dead += w; e.vy = (e.vy || 1.5) - 12 * w; e.y += e.vy * w; e.x += (e.kx || 0) * w * .5; e.z += (e.kz || 0) * w * .5; if (e.dead < .1) for (let k = 0; k < 3; k++) part({ x: e.x, y: e.y, z: e.z, vx: rnd(-1.5, 1.5), vy: rnd(.5, 2), vz: rnd(-1.5, 1.5), g: 2, dr: 2, s0: .07, l: .9, ty: 0, k: 'soft', spin: 5, c: C('#17141f') }); if (e.dead > .9) G.en.splice(i, 1); return; }
    const dx = P.x + Math.sin(P.yaw) * 1.1 - e.x, dy = P.y + 1.5 - e.y, dz = P.z - Math.cos(P.yaw) * 1.1 - e.z, d = Math.hypot(dx, dy, dz) || 1; e.a += w; /* it comes at a point just in front of you, so you see it all the way in */
    if (e.st === 'wheel') { /* circle in front, bobbing, then pick a moment */
      const f = P.yaw + Math.sin(e.a * .9 + e.id * 9) * .5, r = 8.5 + Math.sin(e.a * 1.3 + e.id * 20) * 2.5, tx = P.x + Math.sin(f) * r, tz = P.z - Math.cos(f) * r, ty = P.y + 2.7 + Math.sin(e.a * 2 + e.id * 5) * .9; const k = 1 - Math.exp(-w * 2.6); e.x += (tx - e.x) * k; e.y += (ty - e.y) * k; e.z += (tz - e.z) * k; e.yaw = P.yaw + Math.cos(e.a * .9 + e.id * 9) * 1.2; this.show(e, w); if ((e.t0 -= w) <= 0 && !P.dead && d < 15 && Math.abs(angDiff(P.yaw, Math.atan2(-dx, dz))) < .5) { e.st = 'dive'; e.wind = e.wmax = 1.05 * [1.25, 1, .85][SET.diff]; A.say(e, 'attack'); } }
    else { e.wind -= w; const u = Math.max(.02, e.wind), v = Math.min(1, w / u); if (e.wind > .3) { const s = 5.5 * w; e.x += dx / d * s; e.y += dy / d * s; e.z += dz / d * s; } else { e.x += dx * v; e.y += dy * v; e.z += dz * v; } this.show(e, w); e.yaw = Math.atan2(dx, -dz); if (e.wind <= 0) { e.wind = 0; NIGHT.hurt(e.x, e.z); e.st = 'wheel'; e.t0 = rnd(2, 3.6); e.y += 1.5; } }
  },
  drawCrow(e) { if (e.dead > .9) return; const f = e.dead ? .9 : Math.sin(G.time * (e.st === 'dive' ? 9 : 15) + e.id * 9) * .75, m = X(IDENT, e.x, e.y, e.z, e.st === 'dive' ? -.35 : 0, e.yaw + PI * 0, e.dead ? e.dead * 7 : 0, 1.35); R.draw('crowB', m, [1, 1, 1], -1, e.fl > 0 ? .5 : 0); R.draw('crowW', X(m, .06, .05, 0, 0, 0, f), [1, 1, 1], -1); R.draw('crowW', X(m, -.06, .05, 0, 0, PI, -f, 1, 1, -1), [1, 1, 1], -1); if (!e.dead) R.P('glow', e.x, e.y, e.z, .6, 0, 0, 0, 0, C('#b06aff'), .14); },

  /* ---------- bosses ---------- */
  HP: { lampy: 3400, bull: 5000, doc: 4200, hag: 4400, ludd: 6000, toll: 5800 },
  arrive(k, x, z, y = 0) { G.lv.def.stage = [x, z + 6]; spawnBoss(k); const e = G.boss; Object.assign(e, { x, z, y, y0: y, home: [x, z], hp: this.HP[k] * DIFF[SET.diff].hp, st: 'intro', t: 1.6, act: 'power', mv: 0, ph: 0, S: 2, n: 0, wind: 0 }); e.mhp = e.lhp = e.hp; e.yaw = Math.atan2(P.x - x, -(P.z - z)); return e; },
  stun(e, t, s) { e.stun = t; e.act = 'kneel'; e.st = 'stun'; e.wind = 0; UI.call(s || 'Now! Shoot him'); A.play('boom'); G.shake = Math.max(G.shake, .7); const h = headOf(e); burst(h[0], h[1], h[2], C('#ffe27a'), 2.4, .2, 9); },
  adds(list) { for (const t of list) NIGHT.put(t); },
  step(e, w) {
    const dx = P.x - e.x, dz = P.z - e.z, d = Math.hypot(dx, dz) || 1, hurt = Math.max(0, e.lhp - e.hp), rage = e.hp < e.mhp * (e.v2 ? .62 : .5), o = { dx, dz, d, w, hurt, rage, live: G.en.filter(q => !q.dead && !q.boss).length }; e.lhp = e.hp; e.t -= w;
    o.face = r => { e.yaw += angDiff(e.yaw, Math.atan2(dx, -dz)) * Math.min(1, w * r); };
    o.go = (tx, tz, sp) => { const ax = tx - e.x, az = tz - e.z, l = Math.hypot(ax, az); if (l > .15) { const s = Math.min(l, sp * w); e.x += ax / l * s; e.z += az / l * s; e.mv = damp(e.mv, 1, 9, w); e.S = strideOf(sp) * e.T.s; e.ph += w * TAU * sp / e.S; } else e.mv = damp(e.mv, 0, 9, w); if (!e.air) G.lv.slide(e, e.T.r, 0); return l; };
    o.say = (st, t, act) => { e.st = st; e.t = t; if (act) e.act = act; };
    if (e.stun > 0) { e.stun -= w; e.y = damp(e.y, e.y0, 9, w); if (Math.random() < w * 12) part({ x: e.x + rnd(-.7, .7), y: e.y + 2.2 * e.T.s, z: e.z + rnd(-.7, .7), s0: .22, l: .5, ty: 1, vy: .6, spin: 4, c: C('#ffe27a') }); if (e.stun <= 0) o.say('walk', .8, 'walk'); return; }
    if (e.st === 'intro') { o.face(6); if (e.t <= 0) o.say('walk', .6, 'walk'); return; }
    this[e.k](e, o); if (!e.air) e.y = damp(e.y, e.y0 = Math.max(0, G.lv.ground(e.x, e.z, e.y0 + .5, 1)), 12, w);
  },
  /* where to shoot for the big hit: [x, y, z, radius, label] or nothing */
  weak(e) {
    if (e.stun > 0) { const h = headOf(e); return e.act === 'kneel' ? [h[0], h[1] - .45 * e.T.s, h[2], .5] : [h[0], h[1], h[2], .5]; }
    if (e.k === 'lampy' && e.st === 'raise') { const h = this.hand(e); return [h[0], h[1], h[2], .5]; }
    if (e.k === 'hag' && e.st === 'leap') return [e.x, e.y + 1.2, e.z, .7];
    if (e.k === 'ludd' && e.st === 'swing') { const h = headOf(e); return [h[0], h[1], h[2], .4]; }
    return null;
  },
  weakHit(e) {
    if (e.k === 'lampy' && e.st === 'raise') { const h = this.hand(e); blast(h[0], h[1], h[2], 1, 1, 'boom2'); hurtEnemy(e, 230, true, 'boom2'); if (!e.dead) this.stun(e, 2, 'Lantern smashed! Shoot him'); return; }
    if (e.k === 'hag' && e.st === 'leap') { hurtEnemy(e, 160, true); if (!e.dead) { const L = Math.hypot(e.x - P.x, e.z - P.z) || 1; e.x = P.x + (e.x - P.x) / L * 5; e.z = P.z + (e.z - P.z) / L * 5; this.stun(e, 2, 'Out of the air! Shoot her'); } return; }
    { const g = gstat(P.guns[P.gi]); hurtEnemy(e, Math.min(700, g.dmg * (g.pel || 1) * (P.gi ? 1.7 : 3.2)), true); }
  },

  /* The Lamplighter: he lifts his lantern to throw. Shoot the lantern */
  lampy(e, o) {
    if (e.st === 'walk') { o.face(6); e.act = 'walk'; if (!e.to) { const q = NIGHT.spot(9, 13); e.to = [q.x, q.z]; } const l = o.go(...e.to, o.rage ? 3 : 2.3); if (l < .3 || e.t < -2.5) { e.to = null; o.say('raise', o.rage ? 1.35 : 1.7, 'lift'); e.wmax = e.t; A.hit('whistle', { x: e.x, z: e.z, g: .6 }) || A.play('wind'); if (!e.told) { e.told = 1; UI.call('Shoot the lantern!'); } } }
    else if (e.st === 'raise') { o.face(9); if (e.t <= 0) { e.n++; const n = o.rage ? 3 : 2; for (let k = 0; k < n; k++) G.later.push({ t: .05 + k * .32, fn: () => { if (!e.dead) FOE.lob(FOE.hand(e), 'bottleM', { dx: (k - (n - 1) / 2) * .25, T: 1.4 }); } }); o.say('rest', 1.5, 'point'); if (o.live < 2 && e.n % 2) this.adds(o.rage ? ['husk', 'lamp'] : ['husk', 'husk']); } }
    else if (e.t <= 0) o.say('walk', .4, 'walk');
    if (o.rage && !e.out) { e.out = 1; NIGHT.dim = .72; A.play('empty'); UI.call('He’s put the street lamps out'); }
  },

  /* The Black Bull: he paws the ground, then comes. Hit him hard enough on the way and he misses */
  bull(e, o) {
    const [hx, hz] = e.home;
    if (e.st === 'walk') { o.face(6); e.act = 'walk'; const l = o.go(hx, hz, 5.5); if (l < .6 && e.t <= 0) { e.n++; if (e.n % 3 === 0) { o.say('hurl', .9, 'power'); A.play('wind'); } else { o.say('paw', o.rage ? .95 : 1.3, 'fight'); A.play('roar'); if (!e.told) { e.told = 1; UI.call('He’s going to charge. Keep shooting!'); } } if (e.n % 2 === 0 && o.live < 2) this.adds(o.rage ? ['fox', 'husk'] : ['husk']); } }
    else if (e.st === 'paw') { o.face(9); e.mv = 0; if (Math.random() < o.w * 14) puff(e.x + rnd(-.6, .6), e.y + .15, e.z + rnd(-.6, .6), C('#d8c8b0'), 1, .6, 2); if (e.t <= 0) { o.say('charge', 5, 'charge'); e.took = 0; e.need = [150, 215, 290][SET.diff]; A.play('dash'); } }
    else if (e.st === 'charge') { o.face(5); e.took += o.hurt; e.ph += o.w * 14; e.mv = 1; const s = (o.rage ? 7 : 5.8) * o.w; e.x += o.dx / o.d * s; e.z += o.dz / o.d * s; e.wmax = 1.6; e.wind = Math.max(.01, (o.d - 2.6) / 7); G.shake = Math.max(G.shake, clamp(.6 - o.d / 30, 0, .4)); if (Math.random() < .5) puff(e.x, e.y + .2, e.z, C('#d8c8b0'), 1, .8); if (e.took >= e.need) { const side = Math.random() < .5 ? 1 : -1; e.x += -o.dz / o.d * 1.4 * side; e.z += o.dx / o.d * 1.4 * side; G.lv.slide(e, e.T.r, 0); P.score += 500; this.stun(e, o.rage ? 2.2 : 2.8, 'Turned him! Shoot him'); } else if (o.d < 2.7) { NIGHT.hurt(e.x, e.z, 1); e.wind = 0; word('don', e.x, 3, e.z, 1.2); G.shake = 1.2; o.say('walk', 1.4, 'walk'); } }
    else if (e.st === 'hurl') { o.face(9); if (e.t <= 0) { for (let k = 0; k < (o.rage ? 3 : 2); k++) G.later.push({ t: k * .3, fn: () => { if (!e.dead) FOE.lob(FOE.hand(e), 'brickM', { s: 2.6, dx: rnd(-.3, .3) }); } }); o.say('walk', 1.4, 'walk'); } }
  },

  /* The Plague Doctor: four of him, and only one is real. The real one's lamp is lit */
  doc(e, o) {
    e.air = 1; const S = NIGHT.perch || []; e.y = damp(e.y, e.y0 + .5 + Math.sin(G.time * 2) * .15, 5, o.w); o.face(8); e.act = 'float';
    if (e.st === 'walk') { if (e.t <= 0) this.shuffle(e, o); }
    else if (e.st === 'shuffled') { e.took = (e.took || 0) + o.hurt; if (e.took > (o.rage ? 700 : 850)) { for (const q of G.en) if (q.fake && !q.dead) this.pop(q); this.stun(e, 1.6, 'That’s him! Again'); return; } if (e.t < 1.1 && e.act !== 'lift') e.act = 'lift'; if (e.t <= 0) { for (const q of [e, ...G.en.filter(q => q.fake && !q.dead)]) this.lob([q.x, q.y + 2, q.z], 'bottleM', { T: rnd(1.2, 1.9) }); e.n++; o.say('walk', 2.3, 'float'); } }
  },
  pop(q) { q.gone = 1; puff(q.x, q.y + 1.2, q.z, C('#5a3aa8'), 9, .9, 3); ring(q.x, q.y + 1.4, q.z, C('#b09aff'), .3, 2, .3); },
  shuffle(e, o) {
    for (const q of G.en) if (q.fake) this.pop(q); const S = [...NIGHT.perch].sort(() => Math.random() - .5), n = Math.min(S.length, (o.rage ? 4 : 3) + (e.v2 ? 1 : 0)); puff(e.x, e.y + 1.2, e.z, C('#5a3aa8'), 9, .9, 3); A.play('dash'); [e.x, e.y0, e.z] = S[0]; e.y = e.y0; puff(e.x, e.y + 1.2, e.z, C('#5a3aa8'), 6, .9, 3); e.took = 0; e.pz = null; o.say('shuffled', o.rage ? 3.4 : 4.2, 'float');
    if (!e.told) { e.told = 1; UI.call('Only one is real. Look for the light'); }
    for (let i = 1; i < n; i++) { const q = spawn('hexer', { sx: S[i][0], sz: S[i][2], rift: true, dx: 0, dz: 0 }); if (!q) continue; Object.assign(q, { fake: 1, air: 1, rise: 0, y: S[i][1], y0: S[i][1], T: { ...TYPE.hexer, s: 1.42 }, look: e.dress || LOOK.doc, hp: 30, lhp: 30, mhp: 30, wind: 0 }); }
  },

  /* Black Annis: only her eyes show. She crouches, then she's in the air */
  hag(e, o) {
    if (e.st === 'walk') { o.face(9); e.act = 'walk'; if (!e.to) { const q = NIGHT.spot(10, 15); e.to = [q.x, q.z]; } if (o.go(...e.to, o.rage ? 9 : 7.5) < .4 || e.t < -2.2) { e.to = null; o.say('crouch', o.rage ? .85 : 1.15, 'crouch'); A.hit('shriek', { x: e.x, z: e.z, g: 1.1 }); if (!e.told) { e.told = 1; UI.call('Shoot her out of the air!'); } } }
    else if (e.st === 'crouch') { o.face(12); e.mv = 0; if (e.t <= 0) { e.a0 = [e.x, e.z]; o.say('leap', o.rage ? .95 : 1.15, 'leap'); e.wmax = e.t; e.lt = e.t; A.play('dash'); } }
    else if (e.st === 'leap') { const u = clamp(1 - e.t / e.lt, 0, 1), tx = P.x + (e.a0[0] - P.x) * .12, tz = P.z + (e.a0[1] - P.z) * .12; e.air = 1; e.x = lerp(e.a0[0], tx, u); e.z = lerp(e.a0[1], tz, u); e.y = e.y0 + Math.sin(u * PI) * 2.6; e.wind = Math.max(.01, e.t); o.face(14); if (e.t <= 0) { e.wind = 0; A.hit('claw', { top: 1 }); NIGHT.hurt(e.x, e.z); e.n++; e.y = e.y0; const q = NIGHT.spot(10, 14); e.x = q.x; e.z = q.z; e.pz = null; puff(e.x, .5, e.z, C('#2a2a3a'), 8, .9, 3); e.air = 0; o.say('walk', .6, 'walk'); if (e.n % 2 && o.live < 2) this.adds(o.rage ? ['runner', 'fox', 'fox'] : ['runner', 'husk']); } }
    if (e.st !== 'leap' && e.st !== 'stun') e.air = 0;
  },

  /* General Ludd: duck the swing. The bell over his head is as good as a hammer */
  ludd(e, o) {
    if (e.st === 'walk') { o.face(6); e.act = 'walk'; o.go(P.x, P.z, o.d > 4.4 ? (o.rage ? 3.1 : 2.4) : 0); if (o.d < 4.6) { o.say('swing', o.rage ? 1.05 : 1.35, 'raise'); e.wmax = e.t; A.play('wind'); if (!e.told) { e.told = 1; UI.call('Duck the hammer!'); } } else if (e.t < -2.6) { o.say('hurl', .9, 'power'); } }
    else if (e.st === 'swing') { o.face(e.t > .3 ? 8 : 0); e.wind = Math.max(.01, e.t); if (e.t <= 0) { e.wind = 0; A.hit('clang', { top: 1 }); G.shake = 1; word('don', e.x, 2.6, e.z, 1.2); const before = NIGHT.lives; NIGHT.hurt(e.x, e.z); e.n++; if (NIGHT.lives === before) { e.stun = o.rage ? 2 : 2.6; e.st = 'stun'; e.act = 'stuck'; UI.call('Hammer’s stuck! Shoot him'); } else { const [hx, hz] = e.home; e.x = hx; e.z = hz; e.pz = null; o.say('walk', 1, 'walk'); } if (o.live < 2) this.adds(o.rage && !e.v2 ? ['ludd', 'ludd', 'husk'] : e.wall ? [] : ['ludd', 'husk']); } }
    else if (e.st === 'hurl') { o.face(9); if (e.t <= 0) { for (let k = 0; k < (o.rage ? 3 : 2); k++) G.later.push({ t: k * .3, fn: () => { if (!e.dead) FOE.lob(FOE.hand(e), 'ironM', { dx: rnd(-.3, .3), s: 1.7 }); } }); o.say('walk', 1.6, 'walk'); } }
  },

  /* The Tollkeeper: break the hourglasses to bring him down. And he will not play fair */
  toll(e, o) {
    e.air = 1; const [hx, hz] = e.home; e.y = damp(e.y, e.y0 + 1.1 + Math.sin(G.time * 1.6) * .25, 4, o.w); o.face(7); const a = G.time * .5; o.go(hx + Math.sin(a) * 3.4, hz + Math.cos(a * 1.3) * 1.4, 2.4); e.act = e.st === 'coins' ? 'laugh' : e.st === 'glass' ? 'power' : 'float';
    if (!e.re && e.hp < e.mhp * .34 || e.v2 && e.re === 1 && e.hp < e.mhp * .2) { e.re = (e.re || 0) + 1; for (const q of NIGHT.objs) if (q.k === 'hourg') q.gone = 1; e.shield = 0; o.say('rewind', 3.2, 'power'); UI.banner('He turns it back', 'So do it again'); A.play('charge'); A.play('roar'); e.hr0 = e.hp; NIGHT.spin = 3.2; SAY.line('toll', 'Ten minutes ago I was winning. I think we shall go back to that.'); return; }
    if (e.st === 'rewind') { const u = clamp(1 - e.t / 3.2, 0, 1); e.hp = e.lhp = lerp(e.hr0, e.mhp * .6, ease(u)); e.shield = 1; G.fx.speed = .5; if (e.t <= 0) { e.shield = 0; G.fx.speed = 0; o.say('walk', .6); } return; }
    if (e.st === 'walk') { if (e.t <= 0) { e.n++; if (e.n % 2) { o.say('coins', o.rage ? 2.6 : 2.2); e.c = 0; } else { o.say('glass', o.rage ? 8 : 9); e.shield = 1; const n = o.rage ? 5 : 4; for (let i = 0; i < n; i++) NIGHT.objs.push({ k: 'hourg', x: e.x, y: e.y + 2, z: e.z, r: .42, a: i / n * TAU, own: e }); A.play('charge'); if (!e.told) { e.told = 1; UI.call('Break the hourglasses!'); } if (o.live < 2) this.adds(o.rage ? ['runner', 'monk', 'husk'] : ['husk', 'runner']); } } }
    else if (e.st === 'coins') { if ((e.c -= o.w) <= 0) { e.c = o.rage ? .42 : .55; this.lob([e.x + rnd(-1, 1), e.y + 2.2, e.z], 'coinM', { T: rnd(1.3, 1.8), dx: rnd(-.35, .35), s: 1.3 }); } if (e.t <= 0) o.say('walk', 1.1); }
    else if (e.st === 'glass') { const left = NIGHT.objs.filter(q => q.k === 'hourg' && !q.gone).length; e.wind = left ? Math.max(.01, e.t) : 0; e.wmax = 9; if (!left) { e.shield = 0; e.stun = o.rage ? 3.4 : 4; e.st = 'stun'; e.act = 'kneel'; P.score += 800; A.play('blast'); G.shake = 1; UI.call('He’s out of time! Shoot him'); } else if (e.t <= 0) { for (const q of NIGHT.objs) if (q.k === 'hourg') q.gone = 1; e.shield = 0; e.wind = 0; A.play('blast'); NIGHT.hurt(e.x, e.z, 1); UI.call('He took a minute off you'); o.say('walk', 1.2); } }
  }
};

/* what you are told the first time each turns up */
ERA.met = { knight: ['Medieval', 'Shoot the helmet off, then the head'], lamp: ['Victorian lamplighter', 'Goes up in flames. Shoot him next to the others'], warden: ['Wartime warden', 'His whistle speeds the others up'], runner: ['1970s', 'Fast, and never runs straight'], brute: ['The maltster', 'Slow. Takes a lot of stopping'], hexer: ['Plague doctor', 'Keeps back and throws. Take him first'], fox: ['Black dog', 'Lincolnshire’s had them for centuries. Aim low'], crow: ['Crows', 'Shoot them when they dive'] };
LBORO.met = { ludd: ['Luddite', 'Throws whatever he’s just broken'], monk: ['Chanting monk', 'He shields the others. Take him first'], annis: ['Annis’s daughters', 'Quick, and they weave. Go for the head'], runner: ['Student athlete', 'Fast, and never runs straight'], brute: ['Bell founder’s mate', 'Slow. Takes a lot of stopping'], hexer: ['Plague doctor', 'Keeps back and throws. Take him first'], fox: ['Black dog', 'Aim low'], crow: ['Crows', 'Shoot them when they dive'], knight: ['Medieval', 'Shoot the helmet off, then the head'], lamp: ['Victorian lamplighter', 'Goes up in flames. Shoot him next to the others'], warden: ['Wartime warden', 'His whistle speeds the others up'] };
