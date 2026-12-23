/* Time Forgot – the Night Walk: a light-gun game in the arcade manner. The town walks you through itself and you tap
   what you want to shoot. Townsfolk run across the line of fire, crates hold better guns, the road forks once,
   and the Black Bull is waiting back in the Market Place. Uses the Open Town map after dark. */
'use strict';
const RAIL = {
  SPEED: 6.2,
  HP: { ludd: 1.6, monk: 1.6, husk: 1.7, runner: 3.7, brute: 1.4, knight: 1.5, lamp: 2.1, hexer: 1.7 }, /* how fast each kind walks at you */
  WIND: { ludd: 1.4, monk: 1.35, husk: 1.25, runner: .95, brute: 1.7, knight: 1.45, lamp: 1.3, hexer: .9 }, /* warning before it lands a blow */
  route() {
    if (PLACE.is4()) return PLACE.walk();
    const C2 = (x, y) => SLEAFORD.snap(G.lv, x, y, OPEN.seen), S = (at, look, waves, o = {}) => ({ at: C2(...at), look: C2(...look), waves, ...o });
    return [
      { act: 'The Monument' },
      S([788, 684], [760, 615], [['husk', 'husk'], ['husk', 'husk', 'husk']]),
      S([740, 588], [700, 510], [['husk', 'runner', 'husk'], ['husk', 'husk', 'lamp']], { folk: 0, crate: 'buzz' }),
      S([664, 405], [660, 330], [['husk', 'husk', 'knight'], ['runner', 'husk', 'runner'], ['brute', 'husk', 'husk']], { folk: 1 }),
      { fork: [
        { n: 'Northgate', d: 'A long street. Runners', steps: [S([660, 280], [660, 200], [['runner', 'runner'], ['husk', 'runner', 'runner', 'husk']], { folk: 2 }), S([664, 190], [658, 100], [['lamp', 'husk', 'husk'], ['knight', 'runner', 'runner']], { crate: 'drum' })] },
        { n: 'Eastgate', d: 'Past the church. Things that throw', steps: [S([760, 340], [850, 305], [['husk', 'husk', 'husk'], ['hexer', 'husk', 'husk']], { folk: 3 }), S([860, 302], [960, 265], [['husk', 'husk', 'husk', 'husk'], ['knight', 'hexer', 'husk']], { crate: 'drum' })] }] },
      { act: 'The wharf' },
      S([760, 340], [800, 390], [['husk', 'runner', 'husk'], ['lamp', 'lamp', 'husk']]),
      S([832, 450], [870, 510], [['knight', 'husk', 'runner'], ['hexer', 'runner', 'runner'], ['brute', 'lamp']], { folk: 4, crate: 'buzz' }),
      S([885, 525], [930, 600], [['husk', 'husk', 'runner', 'runner'], ['knight', 'knight', 'lamp']], { folk: 6, crate: 'heart' }),
      S([815, 402], [890, 372], [['runner', 'husk', 'husk', 'runner'], ['knight', 'lamp', 'hexer'], ['brute', 'husk', 'husk']], { folk: 7, crate: 'drum' }),
      { act: 'The Black Bull' },
      S([712, 338], [715, 290], [], { boss: 1 })
    ];
  },
  full() { return [6, 5, 4][SET.diff]; },
  /* ---------- starting ---------- */
  start(from, four = PLACE.is4()) {
    G.railNext = 1; newRun(four ? 4 : 5, false); OPEN.load(G.lv); OPEN.nt = .78;
    const L = G.lv, c = from || null, steps = this.route(); el('hud').classList.add('rail'); P.guns = [blankGun('pop')]; P.gi = 0; P.guns[0].res = 999; G.dropGap = 1e9; G.eff = 1; G.state = 'fight';
    Object.assign(this, { steps, i: c ? c.i : 0, st: null, path: null, pi: 0, lives: c ? c.lives : this.full(), max: this.full(), combo: 0, best: 0, saved: c ? c.saved : 0, lost: c ? c.lost : 0, civ: null, crate: null, queue: [], wave: 0, spT: 0, t: 0, inv: 0, hold: null, fork: null, overT: 0, won: 0, ended: 0, done: 0, civAt: 0, warns: [], act: c ? c.act : null, cp: c || null, taken: c ? c.taken : null, tries: c ? c.tries : 0, run: c ? c.run : Date.now(), low: 0, cover: 1, spent: 0, duckId: null, keyDuck: 0, unblock: 0, mult: 1, dodges: c ? c.dodges : 0, throwT: 5 });
    if (c) { steps.splice(0, steps.length, ...c.steps); this.seg = null; P.score = c.score; G.kills = c.kills; G.crits = c.crits; G.shotsF = c.shotsF; G.shotsH = c.shotsH; [P.x, P.z] = c.pos; P.yaw = c.yaw; } else { [P.x, P.z] = L.world(...(four ? BORO.snap(L, ...BORO.F(930, 960), OPEN.seen) : SLEAFORD.snap(L, 815, 775, OPEN.seen))); P.yaw = 0; }
    P.y = L.ground(P.x, P.z, 1, 3); P.pitch = 0; A.music('battle5'); this.mark(); this.next(); this.say(c ? 'Once more' : 'Tap a zombie to shoot it', c ? this.act : 'Hold Duck to reload and dodge');
  },
  say(a, b) { UI.banner(a, b || ''); },
  /* the next thing on the road */
  next() {
    const s = this.steps[this.i];
    if (!s) return;
    if (s.act) { const g = this.i > 1 ? this.grade() : null; this.act = s.act; this.i++; this.cp = { i: this.i, act: s.act, lives: Math.max(this.lives, 3), saved: this.saved, lost: this.lost, steps: this.steps.slice(), score: P.score, kills: G.kills, crits: G.crits, shotsF: G.shotsF, shotsH: G.shotsH, pos: [P.x, P.z], yaw: P.yaw, tries: this.tries, taken: this.taken, run: this.run, dodges: this.dodges }; if (this.i > 1) { this.say(g ? `Grade ${g.r}  +${g.bonus.toLocaleString('en-GB')}` : s.act, g ? `${g.acc}% accuracy, ${g.crits} headshots. Next: ${s.act}` : ''); this.lives = Math.min(this.max, this.lives + 1); A.play('gong'); } return this.next(); }
    if (s.fork) { this.st = null; this.path = null; this.fork = { o: s.fork, t: 7 }; const f = el('rfork'); f.hidden = false; f.innerHTML = '<p>Which way?</p>' + s.fork.map((o, i) => `<button data-fork="${i}"><b>${o.n}</b><span>${o.d}</span></button>`).join('') + '<i></i>'; A.play('card'); el('banner').classList.remove('go'); return; }
    this.st = s; G.eff = 1 + Math.min(2.2, this.i * .22); this.path = this.find([P.x, P.z], G.lv.world(...s.at)); this.pi = 0; this.wave = 0; this.queue = []; this.spT = .35; this.t = 0; this.arrived = 0; this.civ = null; this.crate = null;
  },
  mark() { this.seg = { f: G.shotsF || 0, h: G.shotsH || 0, c: G.crits || 0, l: this.lost }; },
  grade() {
    const a = this.seg; if (!a) return null; const f = G.shotsF - a.f, acc = f ? Math.min(100, Math.round((G.shotsH - a.h) / f * 100)) : 0, crits = G.crits - a.c, k = acc * .6 + Math.max(0, 25 - (this.lost - a.l) * 10) + Math.min(15, crits * 1.5), r = k >= 82 ? 'S' : k >= 68 ? 'A' : k >= 50 ? 'B' : 'C', bonus = { S: 3000, A: 1500, B: 700, C: 200 }[r];
    P.score += bonus; A.play('prize'); this.mark(); return { r, bonus, acc, crits };
  },
  choose(i) { if (!this.fork) return; const o = this.fork.o[i]; this.fork = null; el('rfork').hidden = true; this.taken = o.n; this.steps.splice(this.i, 1, ...o.steps); A.play('ui'); this.say(o.n); this.next(); },
  /* shortest way over the map's squares, then pulled tight wherever there is a clear line */
  find(from, to) {
    const L = G.lv, N = L.W - 10, M = L.H - 10, id = (x, z) => z * N + x, ok = (x, z) => x >= 0 && z >= 0 && x < N && z < M && L.walk(x * 2 + 1, z * 2 + 1), a = [clamp(from[0] >> 1, 0, N - 1), clamp(from[1] >> 1, 0, M - 1)], b = [to[0] >> 1, to[1] >> 1], prev = new Int32Array(N * M).fill(-1), q = [id(...a)]; prev[q[0]] = q[0];
    for (let h = 0; h < q.length; h++) { const c = q[h], x = c % N, z = c / N | 0; if (x === b[0] && z === b[1]) break; for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) { const u = x + dx, v = z + dz; if (!ok(u, v) || prev[id(u, v)] >= 0 || dx && dz && (!ok(x + dx, z) || !ok(x, z + dz))) continue; prev[id(u, v)] = c; q.push(id(u, v)); } }
    if (prev[id(...b)] < 0) return [to];
    const cells = []; for (let c = id(...b); c !== id(...a); c = prev[c]) cells.push([c % N * 2 + 1, (c / N | 0) * 2 + 1]); cells.reverse(); if (!cells.length) return [to];
    const out = []; let at = from, i = 0; while (i < cells.length) { let j = cells.length - 1; while (j > i && !L.clearWalk(at[0], at[1], cells[j][0], cells[j][1], .7)) j--; at = cells[j]; out.push(at); i = j + 1; }
    return out;
  },
  /* places ahead of you, in view, with a clear run at you */
  spots(min, max, half) {
    const L = G.lv, o = [], yaw = this.yawTo(this.st.look);
    for (let r = min; r <= max; r += 1) for (let a = -half; a <= half; a += .07) { const x = P.x + Math.sin(yaw + a) * r, z = P.z - Math.cos(yaw + a) * r; if (L.walk(x, z) && L.clearWalk(x, z, P.x, P.z, .5)) o.push({ x, z, r, a }); }
    return o;
  },
  yawTo(c) { const [x, z] = G.lv.world(...c); return Math.atan2(x - P.x, -(z - P.z)); },
  spot() {
    let o = this.spots(8, 17, .55); if (o.length < 6) o = o.concat(this.spots(5, 20, .75)); if (!o.length) o = this.spots(3, 12, .75);
    if (!o.length) { const yaw = this.yawTo(this.st.look); return { x: P.x + Math.sin(yaw) * 6, z: P.z - Math.cos(yaw) * 6 }; }
    let best = null, bd = -1; for (let k = 0; k < 7; k++) { const q = pick(o); let d = 9; for (const e of G.en) if (!e.dead) d = Math.min(d, Math.hypot(e.x - q.x, e.z - q.z)); if (d > bd) { bd = d; best = q; } } return best;
  },
  put(type) {
    const q = this.spot(), e = spawn(type, { sx: q.x, sz: q.z, x: q.x, z: q.z, rift: true, dx: 0, dz: 0 }); if (!e) return;
    e.y = -1.9 * e.T.s; e.lhp = e.hp; e.gy = 0; e.orbT = rnd(.8, 1.8); e.cool = 0; e.y0 = G.lv.ground(e.x, e.z, 2, 3);
  },
  /* ---------- every frame ---------- */
  step(dt) {
    G.time += dt; if (G.hitstop > 0) { G.hitstop -= dt; dt *= .12; }
    if (G.slow > 0) G.slow -= dt; G.ts = damp(G.ts ?? 1, G.slow > 0 ? .35 : 1, 10, dt); const w = dt * G.ts; G.dt = w; G.fx.slow = damp(G.fx.slow || 0, G.slow > 0 && !P.dead ? 1 : 0, 9, dt);
    if (G.fx.impact > 0) { G.impactT -= dt; if (G.impactT <= 0) G.fx.impact = 0; } if (G.flash && (G.flash[5] -= dt) <= 0) G.flash = null;
    this.inv -= w; P.hurtT += w; P.cool = Math.max(0, P.cool - w); P.kick = damp(P.kick, 0, 16, w); P.flash = Math.max(0, (P.flash || 0) - w); P.swap = Math.max(0, P.swap - w); P.rec = 0; P.back = 0;
    this.duck(w); this.gun(w);
    for (let i = G.later.length - 1; i >= 0; i--) if ((G.later[i].t -= w) <= 0) { const q = G.later.splice(i, 1)[0]; if (q.lamp) ERA.boom(q); else if (q.x !== undefined) blast(q.x, 1, q.z, 3.4, hpFor(G.eff) * 1.3, 'boom'); }
    ERA.tick(w); SAY.tick(w);
    this.walk(w); this.enemies(w); this.extras(w); stepShots(w);
    if (this.fork && (this.fork.t -= dt) <= 0) this.choose(Math.random() < .5 ? 0 : 1);
    G.fx.hurt = damp(G.fx.hurt || 0, P.dead ? 1 : 0, P.dead ? 8 : 3, dt); G.fx.speed = 0;
    if (P.dead) { P.down = Math.min(1, P.down + dt); if ((this.overT += dt) > 1.6 && G.mode === 'play') { G.mode = 'over'; UI.railOver(); } }
    if (this.won && (this.won -= dt) <= 0) { this.won = 0; G.mode = 'over'; UI.railWin(); }
    IN.tap = {}; cameraFollow(dt); G.cam.y -= this.low * .9; G.cam.pitch -= this.low * .1;
  },
  /* cover: hold to get your head down. It reloads you and things miss, but only for so long */
  duck(w) {
    if (this.duckId !== null && !INPUT.p.has(this.duckId)) this.duckId = null;
    const held = this.duckId !== null || this.keyDuck; if (!held) this.spent = 0;
    const want = held && !this.spent && this.cover > 0 && !P.dead && !this.fork;
    this.cover = clamp(this.cover + (want ? -w / 2.6 : w / 1.8), 0, 1); if (want && this.cover <= 0) this.spent = 1;
    this.low = damp(this.low, want ? 1 : 0, 16, w); if (this.low > .1) P.swap = Math.max(P.swap, this.low * .22);
  },
  walk(w) {
    const L = G.lv, s = this.st; if (!s || P.dead) { P.vx = P.vz = 0; return; }
    let want = P.yaw, pitch = 0;
    if (!this.arrived) {
      const q = this.path[this.pi], dx = q[0] - P.x, dz = q[1] - P.z, d = Math.hypot(dx, dz), v = this.SPEED * w;
      if (d <= v) { P.x = q[0]; P.z = q[1]; if (++this.pi >= this.path.length) { this.arrived = 1; this.t = 0; this.arrive(); } } else { P.x += dx / d * v; P.z += dz / d * v; }
      P.bob += w * this.SPEED * 1.6; P.vx = P.vz = 0;
      if (!this.arrived) { const a = this.path[this.pi], far = Math.hypot(a[0] - P.x, a[1] - P.z), b = far < 5 && this.path[this.pi + 1] || a; want = Math.atan2(b[0] - P.x, -(b[1] - P.z)); }
    } else {
      want = this.yawTo(s.look); let sum = 0, n = 0, near = 30; for (const e of G.en) if (!e.dead) { sum += angDiff(want, Math.atan2(e.x - P.x, -(e.z - P.z))); n++; near = Math.min(near, Math.hypot(e.x - P.x, e.z - P.z)); } if (n) want += clamp(sum / n * .5, -.3, .3);
      let worst = null; for (const e of G.en) if (!e.dead && e.wind > 0 && (!worst || e.wind < worst.wind)) worst = e; if (worst) { const b = Math.atan2(worst.x - P.x, -(worst.z - P.z)), off = angDiff(want, b); if (Math.abs(off) > .45) want += off - Math.sign(off) * .45; } /* swing to face whoever is about to land one */
      pitch = -.035; if (G.boss) pitch = clamp(Math.atan2(2 - 1.62, Math.hypot(G.boss.x - P.x, G.boss.z - P.z)), 0, .3);
    }
    P.y = damp(P.y, L.ground(P.x, P.z, P.y + .5, 1.5), 12, w);
    P.yaw += angDiff(P.yaw, want) * Math.min(1, w * (this.arrived ? 3 : 4.5)); P.pitch = damp(P.pitch, pitch, 5, w);
  },
  arrive() {
    const s = this.st;
    if (s.boss) { this.boss(); return; }
    if (s.crate) { const o = this.spots(7, 11, .5).filter(q => Math.abs(q.a) > .2), q = o.length ? pick(o) : this.spot(); this.crate = { x: q.x, z: q.z, y: G.lv.ground(q.x, q.z, 2, 3) + 1.35, kind: s.crate }; }
    if (s.folk !== undefined) this.civAt = rnd(1.2, 3.2);
  },
  enemies(w) {
    const L = G.lv; if (this.arrived) this.throwT -= w; let winding = 0; for (const e of G.en) if (!e.dead && e.wind > 0) winding++;
    for (let i = G.en.length - 1; i >= 0; i--) {
      const e = G.en[i], T = e.T; e.fl = Math.max(0, e.fl - w); e.hr = Math.max(0, (e.hr || 0) - w * 4.5); e.stag = Math.max(0, e.stag - w);
      if (e.dead) { stepDead(e, i, w); continue; }
      const gy = e.y0 || 0;
      if (e.rise > 0) { e.rise -= w * 1.7; e.y = gy - 1.9 * T.s * Math.max(0, e.rise); if (Math.random() < w * 9) puff(e.x, gy + .1, e.z, C('#3a1a5a'), 1, .5); if (e.rise <= 0) A.say(e, 'groan'); continue; }
      if (e.boss) { this.bull(e, w); continue; }
      const dx = P.x - e.x, dz = P.z - e.z, d = Math.hypot(dx, dz) || 1, reach = e.type === 'brute' ? 3 : 2.3, base = this.WIND[e.type] * [1.25, 1, .8][SET.diff];
      if (e.hp < e.lhp) {
        e.lhp = e.hp; const rel = ((e.hy ?? e.y + 1.2) - e.y) / T.s, k = e.hc ? 5 : 3.2, big = e.type === 'brute' ? .35 : 1;
        e.kx -= dx / d * k * big; e.kz -= dz / d * k * big; e.stag = e.hc ? .55 : .35; if (e.wind > 0) e.wind = Math.min(base, e.wind + .4);
        if (e.hc) { const h = headOf(e); word('gan', h[0], h[1] + .35, h[2], .55); G.hitstop = Math.max(G.hitstop, .05); }
        else if (rel < .85 && e.type !== 'brute' && !(e.kneel > 0)) { e.kneel = 1.3; e.wind = 0; e.cool = Math.max(e.cool, 1.6); }
      }
      e.kneel = Math.max(0, (e.kneel || 0) - w); e.drop = damp(e.drop || 0, e.kneel > 0 ? .48 * T.s : 0, 14, w);
      if ((e.vT = (e.vT ?? rnd(2)) - w) < 0) { e.vT = rnd(2.5, 6); A.say(e, d < 8 ? 'snarl' : 'groan'); }
      e.cool -= w; let go = d > reach && !(e.kneel > 0);
      if (e.throwing && !(e.wind > 0)) e.throwing = 0; /* shot out of their hand */
      if (this.arrived && this.throwT <= 0 && e.type !== 'hexer' && !(e.wind > 0) && !(e.kneel > 0) && d > 6 && d < 19 && winding < 2 && !P.dead) { this.throwT = [7, 5, 3.6][SET.diff] + rnd(2); e.throwing = 1; e.wind = e.wmax = 1.5; winding++; A.say(e, 'attack', 1.1); UI.toast('Incoming! Duck or shoot'); }
      if (e.type === 'hexer' && d < 12) { go = false; if (!(e.wind > 0) && (e.orbT -= w) <= 0) { e.wind = base; e.wmax = base; A.play('orb'); } }
      if (e.wind > 0) { go = false; e.wind -= w * (e.stag > 0 ? .25 : 1); if (e.wind <= 0) { e.wind = 0; e.hitA = .22; if (e.throwing) { e.throwing = 0; orb(e, dx, dz, 0, 8, { c: C('#ff8a3a') }); A.play('orb'); } else if (e.type === 'hexer') { orb(e, dx, dz, 0, 6); e.orbT = rnd(2.8, 4); } else { this.hurt(e.x, e.z); e.cool = 1.6; } } }
      else if (e.type !== 'hexer' && !(e.kneel > 0) && d <= reach && e.cool <= 0 && winding < 2 && !P.dead) { e.wind = e.wmax = base; winding++; A.say(e, 'attack', 1.1); }
      let vx = 0, vz = 0; if (go) { const sp = this.HP[e.type] * (e.stag > 0 ? .25 : 1) * (d < 4 ? .7 : 1); vx = dx / d * sp; vz = dz / d * sp; }
      for (const o of G.en) { if (o === e || o.dead || o.rise > .3) continue; const ax = e.x - o.x, az = e.z - o.z, q = Math.hypot(ax, az), m = (T.r + o.T.r) * 1.25; if (q < m && q > .001) { const f = (m - q) / m * 4; vx += ax / q * f; vz += az / q * f; } }
      const v = Math.hypot(vx, vz); e.mv = damp(e.mv, clamp(v / 2.2, 0, 1), 8, w); e.x += (vx + e.kx) * w; e.z += (vz + e.kz) * w; e.kx = damp(e.kx, 0, 7, w); e.kz = damp(e.kz, 0, 7, w); L.slide(e, T.r, 1);
      e.yaw += angDiff(e.yaw, Math.atan2(dx, -dz)) * Math.min(1, w * 7); e.S = damp(e.S || strideOf(v), strideOf(v) * T.s, 6, w); e.ph += w * TAU * v / e.S; e.hitA = Math.max(0, (e.hitA || 0) - w);
      e.y0 = damp(gy, Math.max(0, L.ground(e.x, e.z, gy + .5, 1)), 10, w); e.y = e.y0;
    }
  },
  /* waves, crates and townsfolk at a stop */
  extras(w) {
    const s = this.st; if (s && s.boss && this.arrived && !G.boss && !P.dead && !this.ended) { this.ended = 1; this.won = 3.2; this.say(PLACE.t.down, 'The market is yours again'); }
    if (!s || !this.arrived || s.boss || P.dead) return this.civStep(w);
    this.t += w; const alive = G.en.filter(e => !e.dead).length;
    if (this.queue.length) { if ((this.spT -= w) <= 0) { this.put(this.queue.shift()); this.spT = rnd(.35, .75); } }
    else if (this.wave < s.waves.length) { if (alive <= (this.wave ? 1 : 0) || this.t > 14) { this.queue = s.waves[this.wave++].slice(); this.spT = .25; this.t = 0; if (this.wave > 1) A.play('gong'); } }
    else if (!alive && !this.civ && !(this.civAt > 0) && (this.done = (this.done || 0) + w) > .7) { this.done = 0; this.crate = null; this.i++; this.next(); return; }
    if (this.civAt > 0 && (this.civAt -= w) <= 0) this.civStart(s.folk);
    this.civStep(w);
  },
  civStart(i) {
    const f = OPEN.FOLK[i], L = G.lv, yaw = this.yawTo(this.st.look); let a = null, b = null;
    for (const r of [8, 7, 9, 6, 5]) { const p = k => [P.x + Math.sin(yaw + k) * r, P.z - Math.cos(yaw + k) * r], side = Math.random() < .5 ? 1 : -1; for (const k of [.75, .6, .45, .3]) { const u = p(-k * side), v = p(k * side); if (L.walk(...u) && L.walk(...v) && L.clearWalk(u[0], u[1], v[0], v[1], .4)) { a = u; b = v; break; } } if (a) break; }
    if (!a) return;
    this.civ = { f, x: a[0], z: a[1], bx: b[0], bz: b[1], y: L.ground(a[0], a[1], 2, 3), ph: 0, cheer: 0, L: { skin: C('#e8b48c'), boot: C('#2a2420'), belt: C('#4a3420'), glove: C('#e8b48c'), hair: 'hHusk', hairC: C('#4a2e1e'), ...f.look } };
    UI.toast('Hold your fire: ' + f.n);
  },
  civStep(w) {
    const c = this.civ; if (!c) return;
    if (c.cheer > 0) { if ((c.cheer -= w) <= 0) { puff(c.x, 1, c.z, C('#ffe9b0'), 6, .6); this.civ = null; } return; }
    const dx = c.bx - c.x, dz = c.bz - c.z, d = Math.hypot(dx, dz), v = 2.6 * w; c.ph += w * TAU * 2.6 / 1.6;
    if (d > v) { c.x += dx / d * v; c.z += dz / d * v; c.yaw = Math.atan2(dx, -dz); return; }
    c.cheer = 1; c.yaw = Math.atan2(P.x - c.x, -(P.z - c.z)); this.saved++; P.score += 500; A.play('prize'); UI.pop(500, c.x, c.y + 2, c.z, true);
    if (this.saved % 2 === 0 && this.lives < this.max) { this.lives++; UI.toast(c.f.n + ': here, have a pie. One life back'); } else UI.toast(c.f.n + ' got away safe');
  },
  /* ---------- the Black Bull ---------- */
  boss() {
    this.say(PLACE.t.bossName, 'Duck or shoot the fire he throws. Drive him back when he closes in'); spawnBoss(PLACE.t.boss); const e = G.boss, o = this.spots(14, 18, .25), q = o.length ? pick(o) : this.spot();
    Object.assign(e, { x: q.x, z: q.z, hp: 2000 * DIFF[SET.diff].hp, st: 'walk', t: 2.2, act: 'walk', stun: 0, shield: 0, mv: 1, S: 2, y0: 0 }); e.mhp = e.lhp = e.hp; e.home = [q.x, q.z]; A.music('boss');
  },
  bull(e, w) {
    const dx = P.x - e.x, dz = P.z - e.z, d = Math.hypot(dx, dz) || 1, angry = e.hp < e.mhp / 2;
    e.yaw += angDiff(e.yaw, Math.atan2(dx, -dz)) * Math.min(1, w * 6); e.t -= w; const hurt = e.lhp - e.hp; e.lhp = e.hp;
    if (e.st === 'walk') { const sp = angry ? 1.7 : 1.25; e.x += dx / d * sp * w; e.z += dz / d * sp * w; e.act = 'walk'; e.mv = 1; e.ph += w * TAU * sp / 2; if (d < 5.2) { e.st = 'near'; e.t = e.wmax = [3.4, 2.8, 2.2][SET.diff]; { const g = P.guns[P.gi]; if (!P.gi) { g.mag = gstat(g).mag; P.relT = 0; P.autoRel = 0; } } e.wind = e.t; e.act = 'power'; e.took = 0; A.play('roar'); UI.toast('Drive him back! Ducking won’t stop him'); } else if (e.t <= 0) { e.st = 'throw'; e.t = .8; e.wind = e.wmax = .8; e.act = 'power'; A.play('orb'); } }
    else if (e.st === 'throw') { e.wind = e.t; if (e.t <= 0) { const n = angry ? 3 : 2; for (let k = 0; k < n; k++) { orb(e, dx, dz, (k - (n - 1) / 2) * .03, 5.2 + k * .5, { c: C('#ff7a2a'), d: 20 }); } e.st = 'walk'; e.t = angry ? 2.4 : 3.2; e.wind = 0; } }
    else if (e.st === 'near') { e.wind = e.t; e.took += hurt; if (e.took >= 36 * 5) { this.knock(e); P.score += 500; UI.pop(500, e.x, 3, e.z, true); } else if (e.t <= 0) { this.unblock = 1; this.inv = 0; this.hurt(e.x, e.z); this.inv = 0; this.hurt(e.x, e.z); this.unblock = 0; this.knock(e); } }
    G.lv.slide(e, e.T.r, 1); e.y = Math.max(0, G.lv.ground(e.x, e.z, 1, 1));
  },
  knock(e) { puff(e.x, .3, e.z, C('#ffe0c0'), 12, 1.1, 5); word('don', e.x, 3, e.z, 1.2); A.play('boom'); G.shake = .8; const [hx, hz] = e.home, L = G.lv, k = Math.hypot(hx - e.x, hz - e.z); if (L.walk(hx, hz) && k > 3) { e.x = hx; e.z = hz; } e.st = 'walk'; e.t = 1.8; e.wind = 0; puff(e.x, .3, e.z, C('#ffe0c0'), 10, 1, 4); },
  /* ---------- you ---------- */
  hurt(x, z) {
    if (P.dead || G.mode !== 'play' || this.inv > 0 || this.won) return;
    if (this.low > .5 && !this.unblock) { this.inv = .25; this.dodges++; P.score += 100 * this.mult; UI.toast('Dodged'); A.play('ui'); return; }
    this.lives--; this.lost++; this.inv = 1.1; this.combo = 0; this.mult = 1; P.hurtT = 0; G.shake = Math.max(G.shake, .8); G.fx.hurt = 1; A.play('hurt'); UI.hitDir(Math.atan2(x - P.x, -(z - P.z)) - P.yaw);
    if (this.lives <= 0) { P.dead = true; this.overT = 0; this.hold = null; A.play('down'); A.music('calm'); G.slow = 2; }
  },
  /* ---------- shooting where you tap ---------- */
  down(e, inp) {
    const b = e.target.closest('[data-b]'), f = e.target.closest('[data-fork]'); if (e.pointerType === 'mouse') IN.touch = false;
    if (f) return this.choose(+f.dataset.fork);
    const [x, y] = inp.xy(e); if (b) { inp.setBtn(b, true); inp.p.set(e.pointerId, { b, x, y, t: 0 }); if (b.dataset.b === 'duck') { this.duckId = e.pointerId; this.hold = null; } return; }
    this.hold = { id: e.pointerId, x, y, t: 0 }; this.shoot(x, y, true);
  },
  move(e, inp) { const h = this.hold; if (h && e.pointerId === h.id) [h.x, h.y] = inp.xy(e); },
  up(e, inp) { if (this.hold && e.pointerId === this.hold.id) this.hold = null; const o = inp.p.get(e.pointerId); if (o) { inp.p.delete(e.pointerId); if (o.b) inp.setBtn(o.b, false); } },
  gun(w) {
    const g = P.guns[P.gi], s = gstat(g);
    P.autoRel = 0; const down = this.low > .5;
    if (!P.gi && down && !P.relT && g.mag < s.mag) { P.swap = 0; reload(); P.swap = this.low * .22; }
    if (P.relT > 0 && !down) P.relT = 0; /* up too soon: start again */
    if (P.relT > 0) { const o = P.relT; P.relT -= w * 1.8; if (o > P.relD * .35 && P.relT <= P.relD * .35) A.play('rel2'); if (P.relT <= 0) { P.relT = 0; const n = Math.min(s.mag - g.mag, g.res); g.mag += n; g.res -= n; } }
    if (P.gi && g.mag <= 0) { P.guns.length = 1; P.gi = 0; P.swap = .2; P.relT = 0; UI.toast('Back to the pistol'); }
    const h = this.hold; if (h && !down) { h.t += w; if (h.t > (s.rate > 7 ? .1 : .34) && P.cool <= 0 && g.mag > 0) this.shoot(h.x, h.y, false); }
    P.swayX = damp(P.swayX, this.aimX || 0, 14, w); P.swayY = damp(P.swayY, this.aimY || 0, 14, w);
  },
  /* what did you mean to hit? heads first, then bodies, then anything floating: generous, but a head still needs aiming at */
  target(sx, sy) {
    let best = null, bs = 1e9; const at = (x, y, z) => { const q = UI.proj(x, y, z); return q && q[2] > 0 ? q : null; }, seg = (a, b) => { const vx = b[0] - a[0], vy = b[1] - a[1], u = clamp(((sx - a[0]) * vx + (sy - a[1]) * vy) / (vx * vx + vy * vy || 1), 0, 1); return Math.hypot(sx - a[0] - vx * u, sy - a[1] - vy * u); };
    for (const e of G.en) { if (e.dead || e.rise > .5) continue; const h = headOf(e), a = at(h[0], h[1], h[2]), f = at(e.x, e.y + .35, e.z); if (!a || !f) continue; const size = Math.abs(f[1] - a[1]), hr = Math.max(17, size * .17), br = Math.max(30, size * .28), dh = Math.hypot(sx - a[0], sy - a[1]), db = seg(a, f), depth = Math.hypot(e.x - P.x, e.z - P.z);
      if (dh < hr) { const k = dh / hr * .5 + depth * .02; if (k < bs) { bs = k; best = { p: [h[0], h[1], h[2]], depth }; } } else if (db < br) { const k = .6 + db / br + depth * .02, low = (sy - a[1]) / (f[1] - a[1] || 1) > .68; if (k < bs) { bs = k; best = { p: [e.x, e.y + (low ? .55 : 1.15) * e.T.s - (low ? 0 : e.drop || 0), e.z], depth }; } } }
    for (const s of G.shots) if (!s.own) { const a = at(s.x, s.y, s.z); if (a && Math.hypot(sx - a[0], sy - a[1]) < 44) { bs = 0; best = { p: [s.x, s.y, s.z], depth: 0 }; } }
    return best;
  },
  shoot(sx, sy, tap) {
    if (P.dead || G.mode !== 'play' || this.fork || this.won || this.low > .35) return; const g = P.guns[P.gi];
    if (P.relT > 0) return; if (g.mag <= 0) { A.play('empty'); return; }
    if (tap) { if (P.cool > 1 / gstat(g).rate - .07) return; P.cool = 0; } else if (P.cool > 0) return;
    const c = G.cam, t = this.target(sx, sy), B = R.basis(c), k = Math.tan(c.fov / 2), nx = sx / VIEW.w * 2 - 1, ny = 1 - sy / VIEW.h * 2;
    this.aimX = -nx * .05; this.aimY = ny * .03;
    let d = t ? [t.p[0] - c.x, t.p[1] - c.y, t.p[2] - c.z] : [0, 1, 2].map(i => B.f[i] + B.r[i] * nx * k * (R.w / R.h) + B.u[i] * ny * k); const l = Math.hypot(...d); d = d.map(v => v / l);
    /* crates and townsfolk stop a bullet too */
    const through = (x, y0, y1, z, r) => { const u = (x - c.x) * d[0] + (z - c.z) * d[2], h = d[0] * d[0] + d[2] * d[2]; if (u <= 0 || !h) return 0; const s = u / h, qx = c.x + d[0] * s - x, qz = c.z + d[2] * s - z, y = c.y + d[1] * s; return qx * qx + qz * qz < r * r && y > y0 && y < y1 ? Math.hypot(x - c.x, z - c.z) : 0; };
    const civ = this.civ && !this.civ.cheer && through(this.civ.x, this.civ.y, this.civ.y + 2, this.civ.z, .38), box = this.crate && through(this.crate.x, this.crate.y - .55, this.crate.y + .55, this.crate.z, .75);
    const yaw = c.yaw, pitch = c.pitch, aim = P.aim; c.yaw = Math.atan2(d[0], -d[2]); c.pitch = Math.asin(clamp(d[1], -1, 1)); P.aim = 1;
    const hits = G.shotsH, kills = G.kills; G.lv.thin = 1;
    if (civ && !(t && t.depth < civ)) { this.shot(); const q = this.civ; this.civ = null; puff(q.x, 1.2, q.z, C('#ffffff'), 6, .5); word('gan', q.x, 2.2, q.z, .8); this.inv = 0; this.hurt(q.x, q.z); UI.toast(q.f.n + ': Oi! I’m on your side!'); }
    else if (box && !(t && t.depth < box)) { this.shot(); G.shotsH++; this.open(); }
    else {
      const sc = P.score; fire(); P.kick = 1.35; P.pitch += P.gi && P.guns[P.gi].id === 'drum' ? .035 : .011;
      if (G.shotsH > hits) { this.combo++; this.best = Math.max(this.best, this.combo); } else this.combo = 0;
      const m = Math.min(5, 1 + (this.combo / 5 | 0)); if (m > this.mult) { UI.call('x' + m + '!'); A.play('perfect'); } this.mult = m; P.score += (P.score - sc) * (m - 1);
      if (G.kills > kills) this.lastKill();
    }
    G.lv.thin = 0; c.yaw = yaw; c.pitch = pitch; P.aim = aim;
  },
  /* the last one at a stop goes down slowly */
  lastKill() { const s = this.st; if (s && !s.boss && this.arrived && !this.queue.length && this.wave >= s.waves.length && !G.en.some(e => !e.dead)) { G.slow = .9; G.shake = Math.max(G.shake, .35); } },
  /* a shot that never reaches the zombie code */
  shot() { const g = P.guns[P.gi]; g.mag--; P.cool = 1 / gstat(g).rate; P.kick = 1; P.flash = .045; G.shotsF++; A.play(g.id); },
  open() {
    const c = this.crate; this.crate = null; burst(c.x, c.y, c.z, C('#ffe27a'), 1.6, .2, 9); sparks(c.x, c.y, c.z, C('#ffd23a'), 14, 7, .14); A.play('prize');
    if (c.kind === 'heart') { this.lives = Math.min(this.max, this.lives + 2); this.say('Two lives back'); return; }
    const n = c.kind === 'drum' ? 10 : 70; P.guns = [P.guns[0], { id: c.kind, up: false, mag: n, res: 0 }]; P.gi = 1; P.relT = 0; P.autoRel = 0; P.swap = .12; P.cool = 0; this.say(GUN[c.kind].n, c.kind === 'drum' ? 'Ten shells. A blast clears a crowd' : 'Hold your thumb down to spray');
  },
  /* ---------- drawing ---------- */
  draw(t) {
    const q = this.crate; if (q) { const m = X(IDENT, q.x, q.y - .35 + Math.sin(t * 2.4) * .12, q.z, 0, t * 1.4, 0, 1); R.draw('chestB', m, [1, 1, 1], -1); R.draw('chestL', X(m, 0, .6, .32, 0, 0, 0), [1, 1, 1], -1); R.P('glow', q.x, q.y, q.z, 1.1 + .15 * Math.sin(t * 6), 0, 0, 0, 0, C(q.kind === 'heart' ? '#ff6a8a' : '#ffe27a'), .35); R.P('glow', q.x, q.y - 1.3, q.z, .12, q.x, q.y + 7, q.z, 9, C('#ffe27a'), .4); }
    const c = this.civ; if (c) { drawHuman({ x: c.x, y: c.y, z: c.z, yaw: c.yaw || 0, s: 1, face: c.f.f, mv: c.cheer ? 0 : 1 }, c.cheer ? POSE.cheer(t) : walkPose(c.ph, 1, 'run', { S: 1.6 }), c.L); R.P('glow', c.x, c.y + 2.35, c.z, .22, 0, 0, 0, 0, C('#6aff8a'), .8); }
    for (const e of G.en) if (!e.dead && !(e.rise > .3)) R.P('glow', e.x, e.y + 1.1 * e.T.s, e.z, .9 * e.T.s, 0, 0, 0, 0, C('#9a5aff'), .09); /* a faint rim so they read against the night */
  },
  hud(dt) {
    const g = P.guns[P.gi], s = gstat(g);
    UI.tx('#rlives', '♥'.repeat(Math.max(0, this.lives)) + '♡'.repeat(Math.max(0, this.max - this.lives))); UI.cl('#rlives', 'low', this.lives <= 2);
    UI.tx('#rscore b', Math.round(P.score).toLocaleString('en-GB')); UI.tx('#rscore small', this.combo > 2 ? `${this.combo} in a row${this.mult > 1 ? ' · x' + this.mult : ''}` : this.act || '');
    UI.tx('#rammo b', g.mag); UI.tx('#rammo small', P.relT > 0 ? 'Reloading' : s.n); UI.cl('#rduck', 'low', g.mag <= s.mag * .25 && !P.gi);
    UI.tf('#rduck i', `scaleX(${this.cover.toFixed(3)})`); el('rcover').style.opacity = this.low.toFixed(2); UI.vis('#rmsg', !g.mag && !P.gi && !(this.low > .5) && !P.dead);
    UI.vis('#boss', !!G.boss); if (G.boss) { UI.tx('#boss span', PLACE.t.bossName); UI.tf('#boss i', `scaleX(${Math.max(0, G.boss.hp / G.boss.mhp).toFixed(3)})`); }
    if (this.fork) UI.tf('#rfork i', `scaleX(${clamp(this.fork.t / 7, 0, 1).toFixed(3)})`);
    { const c = this.civ, q = c && !c.cheer && UI.proj(c.x, c.y + 2.25, c.z), tag = el('rfriend'); tag.hidden = !(q && q[2] > 0 && q[0] > 0 && q[0] < VIEW.w); if (!tag.hidden) tag.style.transform = `translate(${q[0].toFixed(1)}px,${clamp(q[1], 20, VIEW.h - 20).toFixed(1)}px) translate(-50%,-100%)`; }
    /* a closing ring on anything about to hit you */
    const box = el('rwarn'); if (!this.pool || this.pool[0].parentNode !== box) { box.innerHTML = ''; this.pool = Array.from({ length: 4 }, () => box.appendChild(document.createElement('i'))); }
    let n = 0; for (const e of G.en) { if (n >= 4 || e.dead || !(e.wind > 0) || (e.boss && e.st !== 'near')) continue; const h = headOf(e), q = UI.proj(h[0], h[1] - .25, h[2]); if (!q || q[2] < 0) continue; const u = clamp(e.wind / (e.wmax || 1), 0, 1), r = this.pool[n++]; r.hidden = false; r.style.transform = `translate(${clamp(q[0], 30, VIEW.w - 30).toFixed(1)}px,${clamp(q[1], 30, VIEW.h - 30).toFixed(1)}px) scale(${(.55 + u * 1.3).toFixed(2)})`; r.classList.toggle('now', u < .35); r.classList.toggle('duck', !!e.throwing); }
    for (; n < 4; n++) this.pool[n].hidden = true;
  },
  rank() { const acc = G.shotsF ? G.shotsH / G.shotsF : 0, k = acc * 50 + Math.max(0, 30 - this.lost * 5) + Math.min(20, this.saved * 4) - this.tries * 15; return k >= 80 ? 'S' : k >= 65 ? 'A' : k >= 48 ? 'B' : 'C'; }
};
for (const [n, v] of [['keydown', 1], ['keyup', 0]]) addEventListener(n, e => { if (e.code === 'Space' || e.code === 'KeyS') RAIL.keyDuck = v; });
