/* Time Forgot – the walk itself. The town walks you through; you tap what you want to shoot and duck what you can't.
   A stage is a list of steps (see stages.js): walk here, hold this corner, ride that, climb this, fight him, start the clock.
   Nobody pays for anything and nothing runs out for good: when you fall you can always carry on, but your score starts again. */
'use strict';
/* 0 is midnight. What the clock says so many minutes later */
const clockT = m => (m < 60 ? 12 : Math.floor(m / 60)) + ':' + String(Math.floor(m) % 60).padStart(2, '0'), stageAt = i => STAGES[i] || STAND[i - 12];
const NIGHT = {
  SPEED: 6.2,
  PACE: { husk: 1.7, runner: 3.8, fox: 5.6, brute: 1.4, knight: 1.5, lamp: 2.1, hexer: 1.7, warden: 1.8, ludd: 1.7, monk: 1.5, annis: 2.6 }, /* how fast each kind walks at you */
  WIND: { husk: 1.25, runner: .95, fox: 1.05, brute: 1.7, knight: 1.45, lamp: 1.3, hexer: 1.1, warden: 1.3, ludd: 1.4, monk: 1.35, annis: 1.05 }, /* warning before it lands a blow */
  steps: [], objs: [], lives: 6, max: 6, mult: 1, low: 0, cover: 1, flow: 0, dim: 0, spin: 0, stage: 0, perch: null,
  full() { return [7, 6, 5][SET.diff] + (EXTRA.has('heart') ? 1 : 0) + (EXTRA.has('heart2') ? 1 : 0); },

  /* ---------- starting a stage ---------- */
  begin(i, run) {
    const S = stageAt(i); this.stage = i; this.S = S; this.run = run;
    const lvi = S.town; if (G.lv && G.lv.i === lvi) G.lvUsed = false; G.railNext = 1; newRun(lvi, false); G.story = true; G.lvUsed = false; OPEN.load(G.lv); OPEN.nt = 1; OPEN.W = { x: -999, z: -999 }; G.lv.props.length = 0;
    el('hud').classList.add('rail'); P.guns = [blankGun('pop')]; P.gi = 0; P.guns[0].res = 999; G.dropGap = 1e9; G.state = 'fight'; G.cine = null; G.met = {}; G.hello = []; G.helloT = 6; G.burns = []; G.quakes = []; G.train = null;
    Object.assign(this, { i: 0, st: null, path: null, pi: 0, max: this.full(), lives: this.full(), combo: 0, best: 0, mult: 1, saved: 0, folk: 0, lost: 0, cogs: 0, dodges: 0, conts: 0, civ: null, crate: null, queue: [], wave: 0, spT: 0, t: 0, inv: 0, hold: null, fork: null, overT: 0, done: 0, civAt: 0, arrived: 0, objs: [], perch: null, low: 0, cover: 1, spent: 0, buf: null, calm: 0, yv: 0, duckId: null, keyDuck: 0, throwT: 5, dim: S.dim || 0, dimNow: S.dim || 0, flow: 0, flowTo: 0, fall: 0, spin: 0, mins: i * 10, minsTo: i * 10, won: 0, ended: 0, side: 0, glance: null, chase: null, gone: 0, t0: G.time, wipe: 1 });
    SAVE.d.fin = EXTRA.has('gold') ? 4 : 0;
    P.score = run.score; this.s0 = run.score; G.eff = 1 + i * .16;
    const at = S.at(); [P.x, P.z] = at; P.y = P.cy = at.length > 2 ? at[2] : G.lv.ground(P.x, P.z, 1, 3); this.steps = S.steps(); this.dial = S.clock ? S.clock() : null; this.total = this.steps.length;
    (S.cogs ? S.cogs() : S.stand ? [] : this.hide(i)).forEach((c, n) => { if (!SAVE.d.cogs[i + '-' + n]) this.objs.push({ k: 'cog', n, x: c[0], y: c[1], z: c[2], r: .55 }); });
    const f = this.steps.find(s => s.at); if (f) P.yaw = Math.atan2(f.at[0] - P.x, -(f.at[1] - P.z)); P.pitch = 0; A.music(S.music); this.next(); if (!S.stand) { SAVE.d.run = { st: i, score: run.score, id: run.id, conts: run.conts }; SAVE.put(); }
    UI.banner(S.name, S.sub);
  },
  next() {
    const s = this.steps[this.i++]; if (!s) return; this.minsTo = this.stage * 10 + Math.min(9, Math.floor((this.i - 1) / this.total * 10));
    if (s.say) for (const q of [].concat(s.say[0].map ? s.say : [s.say])) SAY.line(...q);
    if (s.fn) s.fn(); if (s.dim !== undefined) this.dim = s.dim; if (s.note) UI.banner(...[].concat(s.note)); if (s.music) A.music(s.music); if (s.life) this.lives = Math.min(this.max, this.lives + s.life);
    if (s.fork) { this.st = null; this.path = null; this.fork = { o: s.fork, t: 7 }; const f = el('rfork'); f.hidden = false; f.innerHTML = '<p>Which way?</p>' + s.fork.map((o, i) => `<button data-fork="${i}"><b>${o.n}</b><span>${o.d}</span></button>`).join('') + '<i></i>'; A.play('card'); el('banner').classList.remove('go'); return; }
    if (s.clock) return this.ring();
    if (!s.at && !s.path) return this.next();
    this.st = s; G.eff = 1 + this.stage * .16 + Math.min(.5, this.i * .04); this.path = s.path || this.find([P.x, P.z], s.at).map(q => [q[0], q[1]]); this.pi = 0; this.wave = 0; this.queue = []; this.spT = .3; this.t = 0; this.arrived = 0; this.civ = null; this.crate = null; this.chase = s.chase ? { t: 1, q: s.chase.slice(), trail: [[P.x, P.y, P.z]] } : null; this.crowQ = s.crows || 0; this.crowT = .8; if (s.snd) A.hit(s.snd, { top: 1 });
    if (s.jump) this.jumpAt = .5; else this.jumpAt = 0; if (s.perch) this.perch = s.perch;
  },
  choose(i) { if (!this.fork) return; const o = this.fork.o[i]; this.fork = null; el('rfork').hidden = true; this.steps.splice(this.i, 0, ...o.steps); this.total = this.steps.length; A.play('ui'); this.next(); },
  /* clock parts for a stage that does not say where its own are: up on a wall or in the air, in plain view of three of the stops */
  hide(i) {
    const L = G.lv, R0 = seeded(i * 71 + 5), st = this.steps.filter(s => s.at && s.look && !s.boss), out = []; for (let n = 0; n < 3; n++) { const s = st[Math.min(st.length - 1, Math.floor((n + .4) / 3 * st.length))], eye = [s.at[0], Math.max(0, L.ground(s.at[0], s.at[1], 1, 3)) + 1.62, s.at[1]], yaw = Math.atan2(s.look[0] - s.at[0], -(s.look[1] - s.at[1])); let best = null; for (let k = 0; k < 90; k++) { const a = yaw + (R0() < .5 ? -1 : 1) * (.2 + R0() * .3), p = .12 + R0() * .16, d = [Math.sin(a) * Math.cos(p), Math.sin(p), -Math.cos(a) * Math.cos(p)], h = L.ray(eye, d, 20), l = Math.min(15, (h ? h.t : 20) - .8), y = eye[1] + d[1] * l, sc = Math.abs(l - 11) + Math.abs(y - 4); if (l > 6 && y > 2.6 && (!best || sc < best.sc)) best = { sc, q: [eye[0] + d[0] * l, y, eye[2] + d[2] * l] }; } out.push(best ? best.q : [eye[0] + Math.sin(yaw) * 9, 4, eye[2] - Math.cos(yaw) * 9]); } return out;
  },
  /* shortest way over the map's squares, then pulled tight wherever there is a clear line */
  find(from, to) {
    const L = G.lv, N = L.W - 10, M = L.H - 10, id = (x, z) => z * N + x, ok = (x, z) => x >= 0 && z >= 0 && x < N && z < M && L.walk(x * 2 + 1, z * 2 + 1), a = [clamp(from[0] >> 1, 0, N - 1), clamp(from[1] >> 1, 0, M - 1)], b = [to[0] >> 1, to[1] >> 1], prev = new Int32Array(N * M).fill(-1), q = [id(...a)]; prev[q[0]] = q[0];
    for (let h = 0; h < q.length; h++) { const c = q[h], x = c % N, z = c / N | 0; if (x === b[0] && z === b[1]) break; for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) { const u = x + dx, v = z + dz; if (!ok(u, v) || prev[id(u, v)] >= 0 || dx && dz && (!ok(x + dx, z) || !ok(x, z + dz))) continue; prev[id(u, v)] = c; q.push(id(u, v)); } }
    if (b[0] < 0 || b[1] < 0 || b[0] >= N || b[1] >= M || prev[id(...b)] < 0) { console.warn('no way to', to); return [to]; }
    const cells = []; for (let c = id(...b); c !== id(...a); c = prev[c]) cells.push([c % N * 2 + 1, (c / N | 0) * 2 + 1]); cells.reverse(); if (!cells.length) return [to];
    const out = []; let at = from, i = 0; while (i < cells.length) { let j = cells.length - 1; while (j > i && !L.clearWalk(at[0], at[1], cells[j][0], cells[j][1], .7)) j--; at = cells[j]; out.push(at); i = j + 1; }
    return out;
  },
  /* keep whatever is close, or about to hit you, on the part of the screen you can tap: not off the edge, and not down in the
     corners behind the Duck button and your own hands. Turns the smallest amount that does it, nearest danger first */
  frame(want, pitch) {
    const V = Math.tan(G.cam.fov / 2), T = []; for (const e of G.en) { if (e.dead || e.vic || e.rise > .3 || e.fake) continue; const d = Math.hypot(e.x - P.x, e.z - P.z), dive = e.type === 'crow'; if (dive ? e.st !== 'dive' : d > 9 && !(e.wind > 0)) continue; T.push({ d, b: Math.atan2(e.x - P.x, -(e.z - P.z)), y: e.y + (dive ? 0 : e.type === 'fox' ? .6 : e.crawl ? .3 : 1), k: e.wind > 0 ? e.wind : 3 + d }); }
    if (!T.length) return [want, pitch]; T.sort((a, b) => b.k - a.k); const A = .5; for (const q of T) { const off = angDiff(want, q.b); if (Math.abs(off) > A) want += off - Math.sign(off) * A; }
    const eye = P.y + 1.62 - this.low * .9 + (this.st && this.st.seat && !this.arrived ? this.st.seat : 0), drop = Math.atan(V * .4); for (const q of T) pitch = Math.min(pitch, Math.atan2(q.y - eye, Math.max(1.2, q.d)) + drop); return [want, clamp(pitch, -.42, .4)];
  },
  yawTo(q) { return Math.atan2(q[0] - P.x, -(q[1] - P.z)); },
  lookYaw() { return this.st && this.st.look ? this.yawTo(this.st.look) : P.yaw; },
  /* places ahead of you, in view, with a clear run at you */
  spots(min, max, half) {
    const L = G.lv, o = [], yaw = this.lookYaw(); for (let r = min; r <= max; r += 1) for (let a = -half; a <= half; a += .07) { const x = P.x + Math.sin(yaw + a) * r, z = P.z - Math.cos(yaw + a) * r; if (L.walk(x, z) && L.clearWalk(x, z, P.x, P.z, .5)) o.push({ x, z, r, a }); } return o;
  },
  spot(min = 8, max = 17) {
    const S = this.st && this.st.spots; if (S) { let b = S[0], bd = -1; for (let k = 0; k < 6; k++) { const q = pick(S); let d = 9; for (const e of G.en) if (!e.dead) d = Math.min(d, Math.hypot(e.x - q[0], e.z - q[2])); if (d > bd) { bd = d; b = q; } } return { x: b[0], y: b[1], z: b[2] }; }
    let o = this.spots(min, max, .55); if (o.length < 6) o = o.concat(this.spots(5, 20, .75)); if (!o.length) o = this.spots(3, 12, .85);
    if (!o.length) { const yaw = this.lookYaw(); return { x: P.x + Math.sin(yaw) * 6, z: P.z - Math.cos(yaw) * 6 }; }
    let best = null, bd = -1; for (let k = 0; k < 7; k++) { const q = pick(o); let d = 9; for (const e of G.en) if (!e.dead) d = Math.min(d, Math.hypot(e.x - q.x, e.z - q.z)); if (d > bd) { bd = d; best = q; } } return best;
  },
  put(type, o = {}) {
    if (type === 'crow') { const f = P.yaw + rnd(-.9, .9); return FOE.crow(P.x + Math.sin(f) * 16, P.y + rnd(6, 9), P.z - Math.cos(f) * 16); }
    const q = o.at ? { x: o.at[0], y: o.at[1], z: o.at[2] } : this.spot(), e = spawn(type, { sx: q.x, sz: q.z, rift: true, dx: 0, dz: 0 }); if (!e) return null;
    e.y0 = q.y ?? Math.max(0, G.lv.ground(e.x, e.z, 2, 3)); e.air = q.y !== undefined ? 1 : 0; e.y = e.y0 - 1.9 * e.T.s; e.lhp = e.hp; e.orbT = rnd(.8, 1.8); e.cool = 0; Object.assign(e, o.set); return e;
  },

  /* ---------- every frame ---------- */
  step(dt) {
    const real = dt; G.time += dt; if (G.hitstop > 0) { G.hitstop -= dt; dt *= .12; } /* real: the gun and the thumb never wait for slow motion */
    if (G.slow > 0) G.slow -= dt; G.ts = damp(G.ts ?? 1, G.slow > 0 ? .32 : 1, 10, dt); const w = dt * G.ts; G.dt = w; G.fx.slow = damp(G.fx.slow || 0, G.slow > 0 && !P.dead ? 1 : 0, 9, dt);
    if (G.fx.impact > 0) { G.impactT -= dt; if (G.impactT <= 0) G.fx.impact = 0; } if (G.flash && (G.flash[5] -= dt) <= 0) G.flash = null;
    this.inv -= w; P.hurtT += w; P.cool = Math.max(0, P.cool - real); P.kick = damp(P.kick, 0, 16, w); P.flash = Math.max(0, (P.flash || 0) - w); P.swap = Math.max(0, P.swap - real); P.rec = 0; P.back = 0; if (this.wipe > 0) this.wipe = Math.max(0, this.wipe - dt * 1.6); G.fx.fade = 1 - this.wipe;
    this.dimNow = damp(this.dimNow, this.dim, 2.5, dt); this.flow = damp(this.flow, this.flowTo, 1.2, dt); this.fall += this.flow * w * 9; if (!this.cine) this.mins = damp(this.mins, this.minsTo + .02, 1.5, dt); if (this.spin > 0) this.spin -= dt;
    if (this.lives < 3 && this.lives > 0 && !this.cine && (this.hb = (this.hb || 0) - dt) < 0) { this.hb = this.lives < 2 ? .72 : .98; A.play('beat'); }
    this.clock = (this.clock || 0) + dt; this.calm = Math.max(0, (this.calm || 0) - real); this.duck(w); this.gun(w, real); A.place = this.S.echo || 'tStreet'; A.bed(this.S.wx === 'rain' && !this.cine ? this.flow : 0, this.S.air ?? .5);
    for (let i = G.later.length - 1; i >= 0; i--) if ((G.later[i].t -= w) <= 0) { const q = G.later.splice(i, 1)[0]; if (q.fn) q.fn(); else if (q.lamp) { blast(q.x, .8 + (q.y || 0), q.z, 3, hpFor(G.eff) * 1.6, 'boom'); if (Math.hypot(P.x - q.x, P.z - q.z) < 2.3) this.hurt(q.x, q.z); } }
    ERA.tick(w); SAY.tick(dt);
    if (this.cine) this.cineStep(dt); else { this.walk(w); this.enemies(w); this.extras(w); this.things(w); stepShots(w); }
    if (this.fork && (this.fork.t -= dt) <= 0) this.choose(Math.random() < .5 ? 0 : 1);
    G.fx.hurt = damp(G.fx.hurt || 0, P.dead ? 1 : 0, P.dead ? 8 : 3, dt); if (!(G.boss && G.boss.st === 'rewind')) G.fx.speed = damp(G.fx.speed || 0, this.st && !this.arrived && this.st.sp > 7.5 ? .32 : 0, 4, dt); G.fx.line = [1, 1, 1];
    if (P.dead) { P.down = Math.min(1, P.down + dt); if ((this.overT += dt) > 1.3 && G.mode === 'play') UI.cont(); } else P.down = Math.max(0, P.down - dt * 2.5);
    IN.tap = {}; this.camera(dt); this.trail();
  },
  camera(dt) {
    cameraFollow(dt); const c = G.cam, s = this.st, ride = s && !this.arrived && s.sp > 7.5; c.y -= this.low * .9; c.pitch -= this.low * .1; c.roll += this.side; this.side = damp(this.side, 0, 3, dt);
    if (s && s.seat !== undefined && !this.arrived) c.y += s.seat; if (ride) { const t = G.time; c.y += Math.sin(t * 17) * .02 + Math.sin(t * 7.3) * .02; c.roll += Math.sin(t * 5.1) * .012; } c.fov *= ride ? 1.12 : 1;
    if (this.cine) { const q = this.cine; Object.assign(c, q.cam); }
  },
  /* cover: hold to get your head down. It reloads you and things miss, but only for so long */
  duck(w) {
    if (this.duckId !== null && !INPUT.p.has(this.duckId)) this.duckId = null;
    const held = this.duckId !== null || this.keyDuck; if (!held) this.spent = 0;
    const want = held && !this.spent && this.cover > 0 && !P.dead && !this.fork && !this.cine;
    this.cover = clamp(this.cover + (want ? -w / 2.6 : w / 1.8), 0, 1); if (want && this.cover <= 0) this.spent = 1;
    this.low = damp(this.low, want ? 1 : 0, want ? 16 : 22, w); if (this.low > .1) P.swap = Math.max(P.swap, this.low * .12);
  },
  walk(w) {
    const L = G.lv, s = this.st; P.vx = P.vz = 0; if (!s || P.dead) return;
    let want = P.yaw, pitch = 0, turn = 4.5;
    if (!this.arrived) {
      let left = (s.sp || this.SPEED) * w * (this.slowIn ?? 1); const x0 = P.x, z0 = P.z;
      while (left > 0 && !this.arrived) { const q = this.path[this.pi], y1 = q.length > 2 ? q[2] : null, dx = q[0] - P.x, dz = q[1] - P.z, dy = y1 === null ? 0 : y1 - P.y, d = Math.hypot(dx, dz, dy); if (d <= left) { P.x = q[0]; P.z = q[1]; if (y1 !== null) P.y = y1; left -= d; if (++this.pi >= this.path.length) { this.arrived = 1; this.t = 0; this.arrive(); } } else { P.x += dx / d * left; P.z += dz / d * left; P.y += dy / d * left; left = 0; } }
      if (!(s.sp > 7.5) && !s.lad) P.bob += w * this.SPEED * 1.6;
      if (!this.arrived) {
        const a = this.path[this.pi], far = Math.hypot(a[0] - P.x, a[1] - P.z), b = far < 5 && this.path[this.pi + 1] || a, move = Math.atan2(b[0] - P.x, -(b[1] - P.z)); want = s.face ? this.yawTo(s.face) : s.back ? move + PI : Math.hypot(b[0] - P.x, b[1] - P.z) < .2 ? P.yaw : move; pitch = s.face && s.face[2] !== undefined ? Math.atan2(s.face[2] - P.y - 1.6, Math.hypot(s.face[0] - P.x, s.face[1] - P.z)) : s.back ? -.06 : a.length > 2 && !s.lad ? clamp((a[2] - P.y) / Math.max(3, far), -.35, .35) * .6 : 0;
        if (s.back || !s.lad && s.sp === undefined) { const y0 = want; [want, pitch] = this.frame(want, pitch); if (!s.back) want = y0; }
        const v = angDiff(P.yaw, want); if (!s.back) this.side = clamp(v * .12, -.09, .09); if (s.sp > 7.5) turn = 3;
      }
      if (this.path[Math.min(this.pi, this.path.length - 1)].length < 3) P.y = damp(P.y, L.ground(P.x, P.z, P.y + .5, 1.5), 12, w);
      if (this.chase) { const T = this.chase.trail, l = T[T.length - 1]; if (Math.hypot(l[0] - P.x, l[2] - P.z) > .8) { T.push([P.x, P.y, P.z]); if (T.length > 60) T.shift(); } }
    } else {
      want = this.lookYaw(); let sum = 0, n = 0; for (const e of G.en) if (!e.dead && !(e.type === 'crow')) { sum += angDiff(want, Math.atan2(e.x - P.x, -(e.z - P.z))); n++; } if (n) want += clamp(sum / n * .5, -.32, .32);
      const cr = this.crate || this.objs.find(o => o.k === 'signal' && !o.gone); if (cr && !G.boss) { const off = angDiff(want, Math.atan2(cr.x - P.x, -(cr.z - P.z))); if (Math.abs(off) > .5) want += off - Math.sign(off) * .5; }
      pitch = s.up ?? -.035; if (G.boss) pitch = clamp(Math.atan2(G.boss.y + 1.15 * G.boss.T.s - P.y - 1.62, Math.hypot(G.boss.x - P.x, G.boss.z - P.z)), -.1, .4);
      [want, pitch] = this.frame(want, pitch);
      if (s.path && s.path[s.path.length - 1].length > 2) P.y = s.path[s.path.length - 1][2]; else P.y = damp(P.y, L.ground(P.x, P.z, P.y + .5, 1.5), 12, w); turn = 3;
    }
    if (this.glance && this.glance.t > 0) { this.glance.t -= w; const g = this.glance; want = Math.atan2(g.x - P.x, -(g.z - P.z)); pitch = Math.atan2(g.y - P.y - 1.6, Math.hypot(g.x - P.x, g.z - P.z)); turn = g.k || 5; }
    { /* while you are shooting, hold the picture still; it catches up when you stop, or if something is about to leave the edge */
      const v = angDiff(P.yaw, want), far = clamp((Math.abs(v) - .3) / .3, 0, 1), k = this.arrived && !(this.glance && this.glance.t > 0) ? lerp(1, lerp(.3, 1, far), clamp(this.calm / .15, 0, 1)) : 1; this.yv = damp(this.yv || 0, v * turn * k, 14, w); P.yaw += clamp(this.yv * w, -Math.abs(v), Math.abs(v)); P.pitch = damp(P.pitch, pitch, 5 * lerp(.5, 1, k), w); }
  },
  arrive() {
    const s = this.st; this.chase = null; for (const e of G.en) if (e.ch) { e.ch = 0; e.y0 = Math.max(0, G.lv.ground(e.x, e.z, 1, 2)); }
    if (s.boss) return this.boss(s);
    if (s.crate) { const o = s.spots ? s.spots.map(q => ({ x: q[0], z: q[2], y: q[1] })) : this.spots(7, 11, .5).filter(q => Math.abs(q.a) > .2), q = o.length ? pick(o) : this.spot(); this.crate = { x: q.x, z: q.z, y: (q.y ?? G.lv.ground(q.x, q.z, 2, 3)) + 1.35, kind: s.crate }; }
    if (s.kegs) for (let k = 0; k < s.kegs; k++) { const q = this.spot(8, 13); this.objs.push({ k: 'keg', x: q.x, z: q.z, y: (q.y ?? Math.max(0, G.lv.ground(q.x, q.z, 2, 3))) + .5, r: .62, st: s }); }
    if (s.folk !== undefined) this.civAt = rnd(.8, 1.8); if (s.on) s.on(); if (!s.waves && !s.hold) this.go = .05; else this.go = 0;
  },

  /* ---------- the dead ---------- */
  enemies(w) {
    const L = G.lv; if (this.arrived) this.throwT -= w; let winding = 0; for (const e of G.en) if (!e.dead && e.wind > 0 && !e.vic) winding++;
    for (let i = G.en.length - 1; i >= 0; i--) {
      const e = G.en[i], T = e.T; if (e.gone) { G.en.splice(i, 1); continue; } e.fl = Math.max(0, e.fl - w); e.hr = Math.max(0, (e.hr || 0) - w * 4.5); e.stag = Math.max(0, e.stag - w); e.ward = Math.max(0, (e.ward || 0) - w); e.rush = Math.max(0, (e.rush || 0) - w);
      if (e.type === 'crow') { FOE.stepCrow(e, i, w); continue; }
      if (e.dead) { if (e.fake) { FOE.pop(e); for (let k = 0; k < 2; k++) FOE.crow(e.x, e.y + 1.5, e.z); G.en.splice(i, 1); continue; } stepDead(e, i, w); continue; }
      if (e.boss) { FOE.step(e, w); continue; }
      const gy = e.y0 || 0;
      if (e.fake) { e.y = damp(e.y, gy + .5 + Math.sin(G.time * 2 + e.id * 9) * .15, 5, w); e.yaw += angDiff(e.yaw, Math.atan2(P.x - e.x, -(P.z - e.z))) * Math.min(1, w * 8); e.ph += w; continue; }
      if (e.rise > 0) { e.rise -= w * (e.quick ? 4 : 1.7); e.climb = e.air ? 1 : 0; e.y = gy - 1.9 * T.s * Math.max(0, e.rise); if (Math.random() < w * 9) puff(e.x, gy + .1, e.z, C('#3a1a5a'), 1, .5); if (e.rise <= 0) { e.climb = 0; e.y = gy; A.say(e, 'groan'); } continue; }
      const dx = P.x - e.x, dz = P.z - e.z, d = Math.hypot(dx, dz) || 1, reach = e.type === 'brute' ? 3 : e.type === 'fox' ? 4.3 : e.crawl ? 2.7 : 2.5, base = this.WIND[e.type] * [1.25, 1, .8][SET.diff];
      if (e.hp < e.lhp) {
        e.lhp = e.hp; const rel = ((e.hy ?? e.y + 1.2) - e.y) / T.s, k = e.hc ? 5 : 3.2, big = e.type === 'brute' ? .35 : 1;
        e.kx -= dx / d * k * big; e.kz -= dz / d * k * big; e.stag = e.hc ? .55 : .35; if (e.wind > 0 && !e.vic) e.wind = Math.min(base, e.wind + .4);
        if (e.hc) { const h = headOf(e); word('gan', h[0], h[1] + .35, h[2], .55); G.hitstop = Math.max(G.hitstop, .05); }
        else if (rel < .85 && !e.crawl && !e.elite && /husk|lamp|ludd|warden|monk|runner/.test(e.type)) { e.legs = (e.legs || 0) + 1; e.wind = e.vic ? e.wind : 0; e.cool = Math.max(e.cool, 1.6); if (e.legs > 1 && !e.ch) { e.crawl = 1; e.kneel = 0; } else e.kneel = 1.3; } /* two in the legs and he has to crawl */
      }
      e.kneel = Math.max(0, (e.kneel || 0) - w); e.drop = damp(e.drop || 0, e.crawl ? 1.18 * T.s : e.kneel > 0 ? .48 * T.s : 0, 14, w);
      if ((e.vT = (e.vT ?? rnd(2)) - w) < 0) { e.vT = rnd(2.2, 6.5) * (1 + G.en.length * .08); A.say(e, d < 5 ? 'snarl' : d < 9 && Math.random() < .5 ? 'snarl' : 'groan', d < 9 ? 1 : rnd(.6, 1)); }
      e.cool -= w; e.hitA = Math.max(0, (e.hitA || 0) - w);
      if (e.type === 'monk') { for (const o of G.en) if (o !== e && !o.dead && !o.boss && o.type !== 'monk' && Math.hypot(o.x - e.x, o.z - e.z) < 8) { o.ward = .3; o.by = e; } if ((e.ct = (e.ct ?? rnd(1)) - w) < 0) { e.ct = 3.4; A.hit('chant', { x: e.x, z: e.z, far: 9 }); } }
      if (e.type === 'warden' && (e.wh = (e.wh ?? rnd(1.5, 3)) - w) < 0) { e.wh = rnd(5, 7); A.hit('whistle', { x: e.x, z: e.z, far: 12 }); const h = headOf(e); ring(h[0], h[1], h[2], C('#ffe27a'), .3, 3, .4); for (const o of G.en) if (o !== e && !o.dead && !o.boss) o.rush = 3.5; }
      if (e.vic) { /* busy with one of the townsfolk */
        const c = this.civ; e.yaw = c ? Math.atan2(c.x - e.x, -(c.z - e.z)) : e.yaw; e.mv = 0; if (!c) { e.vic = 0; e.wind = 0; } else if ((e.wind -= w) <= 0) { e.vic = 0; e.hitA = .22; this.taken(c); } e.y = gy; continue;
      }
      if (e.ch) { this.chased(e, w, d, base); continue; }
      let go = d > reach && !(e.kneel > 0); const sp0 = e.rush > 0 ? 1.55 : 1;
      if (e.throwing && !(e.wind > 0)) e.throwing = 0; /* shot out of their hand */
      if (this.arrived && this.throwT <= 0 && !/hexer|fox|runner|annis/.test(e.type) && !e.crawl && !(e.wind > 0) && !(e.kneel > 0) && d > 6 && d < 19 && winding < (this.stage > 5 ? 3 : 2) && !P.dead && !G.boss) { this.throwT = [7, 5, 3.6][SET.diff] + rnd(2) - Math.min(1.5, this.stage * .25); e.throwing = 1; e.wind = e.wmax = 1.2; winding++; A.say(e, 'attack', 1.1); }
      if (e.type === 'hexer' && d < 14) { go = false; if (!(e.wind > 0) && (e.orbT -= w) <= 0) { e.wind = base; e.wmax = base; A.play('orb'); } }
      if (e.wind > 0) { go = false; e.wind -= w * (e.stag > 0 ? .25 : 1); if (e.wind <= 0) { e.wind = 0; e.hitA = .22; if (e.throwing) { e.throwing = 0; const h = headOf(e); FOE.lob([h[0], h[1], h[2]], e.type === 'lamp' ? 'bottleM' : e.type === 'ludd' ? 'ironM' : pick(['brickM', 'bottleM'])); if (!this.toldL) { this.toldL = 1; UI.call('Duck, or shoot it down'); } } else if (e.type === 'hexer') { const h = headOf(e); FOE.lob([h[0], h[1] - .3, h[2]], 'bottleM', { T: 1.5 }); e.orbT = rnd(2.4, 3.6); } else { this.hurt(e.x, e.z); e.cool = 1.6; if (e.type === 'fox') { e.kx = -dx / d * 9; e.kz = -dz / d * 9; } } } }
      else if (e.type !== 'hexer' && !(e.kneel > 0) && d <= reach && e.cool <= 0 && winding < 2 && !P.dead) { e.wind = e.wmax = base; winding++; A.say(e, 'attack', 1.1); }
      let vx = 0, vz = 0; if (go) { let sp = this.PACE[e.type] * sp0 * (e.crawl ? .55 : 1) * (e.stag > 0 ? .25 : 1) * (d < 4 ? .7 : 1), tx = dx, tz = dz; if (/runner|fox|annis/.test(e.type) && d > 5) { const q = Math.sin(G.time * 2.4 + e.id * 9) * clamp((d - 4) / 8, .1, .7); tx = dx - dz * q; tz = dz + dx * q; } { const b = Math.atan2(-dx, dz), off = angDiff(P.yaw, b); if (d < 12 && Math.abs(off) > .36) { const k = Math.min(1.3, (Math.abs(off) - .36) * 4) * d * Math.sign(off); tx -= Math.cos(b) * k; tz -= Math.sin(b) * k; } } /* nobody creeps up the edge of the screen */ const l = Math.hypot(tx, tz) || 1; vx = tx / l * sp; vz = tz / l * sp; }
      for (const o of G.en) { if (o === e || o.dead || o.rise > .3 || o.type === 'crow') continue; const ax = e.x - o.x, az = e.z - o.z, q = Math.hypot(ax, az), m = (T.r + o.T.r) * 1.25; if (q < m && q > .001) { const f = (m - q) / m * 4; vx += ax / q * f; vz += az / q * f; } }
      const v = Math.hypot(vx, vz); e.mv = damp(e.mv, clamp(v / 2.2, 0, 1), 8, w); e.x += (vx + e.kx) * w; e.z += (vz + e.kz) * w; e.kx = damp(e.kx, 0, 7, w); e.kz = damp(e.kz, 0, 7, w); if (!e.air) L.slide(e, T.r, 1);
      e.yaw += angDiff(e.yaw, Math.atan2(dx, -dz)) * Math.min(1, w * 7); e.S = damp(e.S || strideOf(v), strideOf(v) * T.s, 6, w); const ph0 = e.ph; e.ph += e.type === 'fox' ? w * 15 * Math.max(.3, e.mv) : w * TAU * v / e.S;
      if (d < 11 && !e.air && Math.floor(ph0 / PI) !== Math.floor(e.ph / PI) && e.mv > .15 && e.type !== 'hexer') A.foot(e, d);
      if (!e.air) e.y0 = damp(gy, Math.max(0, L.ground(e.x, e.z, gy + .5, 1)), 10, w); e.y = e.y0;
      if (e.type === 'fox' && e.wind > 0 && e.wind < .42 && d > 1.5) { const u = 1 - e.wind / .42, m = Math.min(d - 1.4, w * 7); e.x += dx / d * m; e.z += dz / d * m; e.y = e.y0 + .95 * Math.sin(u * PI * .62); } /* a dog springs at you, up into plain view */
    }
  },
  /* running after the trolley: each keeps to the road you have just come down */
  chased(e, w, d, base) {
    const c = e.ch, T = this.chase ? this.chase.trail : null; if (!T) { e.ch = 0; return; } const sp = this.st.sp;
    if (e.kneel > 0 || e.stag > .3) c.d += w * sp * .55; else if (e.wind > 0) c.d = damp(c.d, e.type === 'fox' ? 3.1 : 2.7, 3, w); else c.d -= w * c.v;
    if (e.wind > 0) { e.wind -= w; if (e.wind <= 0) { e.wind = 0; e.hitA = .22; this.hurt(e.x, e.z); c.d = 6.5; e.cool = 1; } } else if (c.d < 3.5 && e.cool <= 0) { c.d = 3.5; e.wind = e.wmax = base; A.say(e, 'attack', 1.1); }
    if (c.d > 26) { e.gone = 1; return; }
    let left = c.d, i = T.length - 1, a = [P.x, P.y, P.z]; while (i > 0) { const b = T[i], l = Math.hypot(a[0] - b[0], a[2] - b[2]); if (l >= left || i === 0) break; left -= l; a = b; i--; } const b = T[i], l = Math.hypot(a[0] - b[0], a[2] - b[2]) || 1, ux = (b[0] - a[0]) / l, uz = (b[2] - a[2]) / l; const co = c.o * clamp((c.d - 2) / 7, .3, 1); let x = a[0] + ux * left, z = a[2] + uz * left; x += -uz * co; z += ux * co; if (G.lv.walk(x, z)) { e.x = x; e.z = z; } else { e.x = x + uz * co; e.z = z - ux * co; }
    e.y = e.y0 = Math.max(0, G.lv.ground(e.x, e.z, 1, 1)); if (e.type === 'fox' && e.wind > 0 && e.wind < .42) e.y += .95 * Math.sin((1 - e.wind / .42) * PI * .62); e.yaw += angDiff(e.yaw, Math.atan2(P.x - e.x, -(P.z - e.z))) * Math.min(1, w * 9); e.mv = 1; e.S = strideOf(sp) * e.T.s; e.ph += e.type === 'fox' ? w * 17 : w * TAU * sp / e.S;
  },
  /* waves, crates and townsfolk at a stop */
  extras(w) {
    const s = this.st; if (P.dead || !s) return this.civStep(w);
    if (s.boss && this.arrived && !G.boss && !this.ended) { this.ended = 1; this.won = 2.6; for (const o of this.objs) if (o.k !== 'cog') o.gone = 1; this.dim = this.S.dim || 0; UI.banner(this.S.down, ''); } if (this.won > 0 && (this.won -= w) <= 0) { this.won = 0; this.ended = 0; this.go = 0; G.shots = []; return this.next(); }
    if (this.jumpAt > 0 && !this.arrived && this.path && this.pi >= this.path.length - 1 && Math.hypot(this.path[this.pi][0] - P.x, this.path[this.pi][1] - P.z) < 4) { this.jumpAt = 0; const [t, side] = s.jump, f = P.yaw + side * .42, x = P.x + Math.sin(f) * 6.4, z = P.z - Math.cos(f) * 6.4; if (G.lv.walk(x, z)) { const e = this.put(t, { at: [x, undefined, z], set: { quick: 1, cool: .7 } }); if (e) { e.air = 0; e.y0 = Math.max(0, G.lv.ground(x, z, 1, 2)); A.hit('shriek', { top: 1, g: .9 }); this.side = side * .12; G.shake = .4; } } }
    if (this.crowQ > 0 && (this.crowT -= w) <= 0) { this.crowT = rnd(.5, 1.1); this.crowQ--; this.put('crow'); }
    if (this.chase && !this.arrived) { const c = this.chase; if (!c.q.length && this.pi < this.path.length - 3) c.q = [pick(['runner', 'fox', 'husk']), 'fox', 'runner']; if (c.q.length && (c.t -= w) <= 0 && G.en.filter(e => !e.dead).length < [2, 3, 4][SET.diff]) { c.t = rnd(.8, 1.35); const t = c.q.shift(), e = this.put(t, { at: [P.x, 0, P.z] }); if (e) { e.air = 0; e.rise = 0; e.ch = { d: rnd(15, 19), o: rnd(-1.6, 1.6), v: t === 'fox' ? 4.4 : t === 'runner' ? 3.6 : 2.8 }; } } }
    if (!this.arrived || s.boss) return this.civStep(w);
    if (this.go > 0) { if (G.en.some(e => !e.dead && e.type === 'crow') && s.hold) return; if ((this.go -= w) <= 0) { this.go = 0; this.next(); } return; }
    this.t += w; const W = s.waves || [], alive = G.en.filter(e => !e.dead).length;
    if (this.queue.length) { if ((this.spT -= w) <= 0) { const t = this.queue.shift(); this.put(t); this.spT = rnd(.3, .65); } }
    else if (this.wave < W.length) { if (alive <= (this.wave ? 1 : 0) || this.t > 14) { this.queue = W[this.wave++].slice(); this.spT = .2; this.t = 0; } }
    else if (!alive && !this.crowQ && !this.civ && !(this.civAt > 0) && !(s.until && !s.until()) && (this.done = (this.done || 0) + w) > .6) { this.done = 0; this.crate = null; for (const o of this.objs) if (o.st === s) o.gone = 1; this.next(); return; }
    if (this.civAt > 0 && (this.civAt -= w) <= 0) this.civStart(s.folk);
    this.civStep(w);
  },
  /* one of the townsfolk, cornered. Shoot whoever has hold of them before the ring closes */
  civStart(i) {
    const f = OPEN.FOLK[i], L = G.lv, S = this.st.spots; let q = null; if (S) { const s = pick(S); q = { x: s[0], y: s[1], z: s[2] }; } else { const o = this.spots(7, 10, .45); q = o.length ? pick(o) : null; } if (!q) return; this.folk++;
    const y = q.y ?? Math.max(0, L.ground(q.x, q.z, 2, 3)); this.civ = { f, x: q.x, z: q.z, y, cheer: 0, yaw: Math.atan2(P.x - q.x, -(P.z - q.z)), L: { skin: C('#e8b48c'), boot: C('#2a2420'), belt: C('#4a3420'), glove: C('#e8b48c'), hair: 'hHusk', hairC: C('#4a2e1e'), ...f.look } };
    const side = P.yaw + PI / 2 * (Math.random() < .5 ? 1 : -1), T = [6.5, 5.2, 4.2][SET.diff], e = this.put(this.stage > 2 ? 'ludd' : 'husk', { at: [q.x + Math.sin(side) * 1.15, y, q.z - Math.cos(side) * 1.15] }); if (e) { e.air = S ? 1 : 0; e.rise = .5; e.quick = 1; e.vic = 1; e.wind = e.wmax = T; } A.say(e || P, 'shriek'); UI.toast('Save ' + f.n.replace(/^The/, 'the') + '!', 2200);
  },
  taken(c) { this.civ = null; puff(c.x, c.y + 1, c.z, C('#5a3aa8'), 12, 1, 3); A.play('deny'); UI.toast(c.f.n + ' was taken'); },
  civStep(w) {
    const c = this.civ; if (!c) return; if (c.cheer > 0) { if ((c.cheer -= w) <= 0) { puff(c.x, c.y + 1, c.z, C('#ffe9b0'), 6, .6); this.civ = null; } return; }
    if (G.en.some(e => e.vic && !e.dead)) return; c.cheer = 1.1; this.saved++; P.score += 1000; UI.pop(1000, c.x, c.y + 2, c.z, true); A.play('prize'); if (this.lives < this.max) { this.lives++; UI.toast(c.f.n + ' owes you one. One life back'); } else UI.toast(c.f.n + ' got away safe');
  },
  /* cogs, barrels, the signal, the foundry bell, hourglasses */
  things(w) {
    for (let i = this.objs.length - 1; i >= 0; i--) { const o = this.objs[i]; if (o.gone) { this.objs.splice(i, 1); continue; } if (o.k === 'hourg') { if (!o.own || o.own.dead) { o.gone = 1; continue; } o.a += w * 1.1; const e = o.own, s = Math.sin(o.a), c = Math.cos(o.a), rx = Math.cos(P.yaw), rz = Math.sin(P.yaw); o.x = e.x + rx * c * 2.5; o.z = e.z + rz * c * 2.5; o.y = e.y + 1.5 + s * 1.35; } if (o.cd > 0) o.cd -= w; if (o.sw > 0) o.sw -= w; }
  },
  touch(o, d) { /* something on the list was shot */
    const at = [o.x, o.y, o.z];
    if (o.k === 'cog') { o.gone = 1; this.cogs++; SAVE.d.cogs[this.stage + '-' + o.n] = 1; SAVE.put(); P.score += 2500; UI.pop(2500, ...at, true); burst(...at, C('#ffd23a'), 1.6, .25, 11); sparks(...at, C('#ffd23a'), 16, 6, .1); A.play('epic'); const n = EXTRA.count(); UI.reward('Clock part ' + n + ' of 36', EXTRA.news(n)); }
    else if (o.k === 'keg') { o.gone = 1; const n = G.kills; blast(o.x, o.y + .3, o.z, 4.6, 1e5, 'boom'); const k = G.kills - n; if (k > 1) { P.score += k * 250; UI.kick(k + ' in one!'); } G.slow = Math.max(G.slow, k > 1 ? .5 : 0); }
    else if (o.k === 'hourg') { o.gone = 1; burst(...at, C('#ffe27a'), 1.2, .2, 9); sparks(...at, C('#ffd23a'), 12, 5, .08); A.hit('clang', { top: 1 }); P.score += 200; }
    else if (o.k === 'bell') { if (o.cd > 0) { A.hit('clang', { top: 1 }); return; } o.cd = 9; o.sw = 3; A.hit('bell', { top: 1, duck: .3, dt: 1 }) || A.play('gong'); G.shake = .5; ring(o.x, o.y - 1, o.z, C('#ffd87a'), .5, 14, .8, 2, .05); const e = G.boss; if (e && !(e.stun > 0)) FOE.stun(e, 2.6, 'That rattled him! Shoot'); for (const q of G.en) if (!q.dead && !q.boss) { q.kneel = 2.2; q.wind = 0; } }
    else if (o.k === 'signal') { if (o.cd > 0) return; o.cd = 12; G.train = { z: -34, t: 0, hit: 0 }; const O = BORO.SO; A.hit('train', { top: 1, x: 74 + O.x, z: 50 + O.z, far: 40 }) || A.play('charge'); UI.call('Here comes the train!'); o.used = 1; }
    else if (o.k === 'weak') FOE.weakHit(o.e);
  },

  /* ---------- bosses and the clock ---------- */
  boss(s) { let [k, x, z, y] = s.boss; if (x === undefined) { const o = this.spots(11, 16, .3).sort((a, b) => b.r - a.r), q = o[0] || this.spot(); x = q.x; z = q.z; } UI.call(s.tip || this.S.boss); FOE.arrive(k, x, z, y ?? 0); A.music('boss'); if (s.on) s.on(); },
  /* the clock starts: the camera goes and looks, the hands sweep round, and the weather remembers to fall */
  ring() {
    const D = this.dial, f = [-Math.sin(D.yaw), Math.cos(D.yaw)]; for (const e of G.en) e.gone = 1; G.en = []; G.shots = []; G.train = null; this.st = null; SAY.reset(); const R0 = D.r, far = D.far || R0 * 7.5, a = D.sway ?? .5; this.cine = { t: 0, from: [D.x + f[0] * far + f[1] * far * a, D.y - R0 * (D.low ?? 1.6), D.z + f[1] * far - f[0] * far * a], to: [D.x + f[0] * far * .62, D.y - R0 * .5, D.z + f[1] * far * .62], cam: {} }; G.cine = 1; A.music('calm'); this.wipe = .7; el('hud').classList.add('cine');
  },
  cineStep(dt) {
    const q = this.cine, D = this.dial; q.t += dt; const u = ease(clamp(q.t / 5.2, 0, 1)), p = q.from.map((v, i) => lerp(v, q.to[i], u)), dx = D.x - p[0], dy = D.y - p[1], dz = D.z - p[2]; q.cam = { x: p[0], y: p[1], z: p[2], yaw: Math.atan2(dx, -dz), pitch: Math.atan2(dy, Math.hypot(dx, dz)), roll: .05 * (1 - u), fov: .95 };
    const m0 = this.stage * 10, k = ease(clamp((q.t - 1.2) / 2.2, 0, 1)); this.mins = this.minsTo = m0 + 10 * k; const n = Math.floor(k * 10); if (n !== q.n) { q.n = n; if (n) A.play('tick', .4 + n * .04); }
    if (q.t > 3.4 && !q.rung) { q.rung = 1; A.hit('bell', { top: 1 }) || A.play('gong'); G.shake = .5; shock(.06, [1, .9, .6]); this.flowTo = 1; ring(D.x, D.y, D.z, C('#ffe9a0'), D.r, D.r * 7, .9, 2, .04); UI.banner(this.S.end, 'Ten minutes back'); for (let i = 0; i < 24; i++) part({ x: D.x + rnd(-1, 1) * D.r, y: D.y + rnd(-1, 1) * D.r, z: D.z + rnd(-1, 1), vx: rnd(-3, 3), vy: rnd(0, 4), vz: rnd(-3, 3), g: 5, s0: .14, l: 1.3, ty: 1, spin: 5, c: C('#ffd87a') }); }
    if (q.t > 7 && !q.end) { q.end = 1; UI.stageClear(); }
  },

  /* ---------- you ---------- */
  hurt(x, z, hard) {
    if (P.dead || G.mode !== 'play' || this.inv > 0 || this.won || this.cine) return;
    if (this.low > .5 && !hard) { this.inv = .25; this.dodges++; P.score += 100 * this.mult; UI.kick('Dodged'); A.play('dash'); return; }
    this.lives--; this.lost++; this.inv = 1.1; this.combo = 0; this.mult = 1; P.hurtT = 0; G.shake = Math.max(G.shake, .8); G.fx.hurt = 1; A.play('hurt'); this.side = (Math.random() < .5 ? -1 : 1) * .16; UI.hitDir(Math.atan2(x - P.x, -(z - P.z)) - P.yaw);
    if (this.lives <= 0) { P.dead = true; this.overT = 0; this.hold = null; A.play('down'); G.slow = 2; }
  },
  /* carry on from exactly here: full hearts, but the score goes back to nothing */
  revive() { P.dead = false; P.down = 1; this.lives = this.max; this.conts++; this.run.conts++; P.score = 0; this.s0 = 0; this.combo = 0; this.mult = 1; this.inv = 2.5; G.slow = 0; G.shots = []; this.ammo(1); for (const e of G.en) if (!e.dead && !e.boss) { e.wind = 0; e.cool = 1.5; if (e.vic) continue; } if (G.boss) { const e = G.boss; if (/charge|leap|swing/.test(e.st)) { [e.x, e.z] = e.home; e.st = 'walk'; e.t = 1; e.wind = 0; e.air = e.k === 'doc' || e.k === 'toll' ? 1 : 0; } } blast(P.x, P.y + 1, P.z, 1, 1, 'boom2'); shock(.07, [1, .8, .4]); A.play('blast'); },

  /* ---------- shooting where you tap ---------- */
  down(e, inp) {
    const b = e.target.closest('[data-b]'), f = e.target.closest('[data-fork]'); if (e.pointerType === 'mouse') IN.touch = false;
    if (f) return this.choose(+f.dataset.fork); if (this.cine) { if (this.cine.t > 4.4 && !this.cine.end) this.cine.t = 7; return; }
    const [x, y] = inp.xy(e); if (b) { inp.setBtn(b, true); inp.p.set(e.pointerId, { b, x, y, t: 0 }); if (b.dataset.b === 'duck') { this.duckId = e.pointerId; this.hold = null; } return; }
    this.hold = { id: e.pointerId, x, y, t: 0, lock: null }; this.shoot(x, y, true);
  },
  move(e, inp) { const h = this.hold; if (h && e.pointerId === h.id) { const o = [h.x, h.y]; [h.x, h.y] = inp.xy(e); h.dx = (h.dx || 0) + h.x - o[0]; h.dy = (h.dy || 0) + h.y - o[1]; if (Math.hypot(h.dx, h.dy) > 16) { h.lock = null; h.dx = h.dy = 0; } } }, /* slide the thumb and it lets go of the last one */
  up(e, inp) { if (this.hold && e.pointerId === this.hold.id) this.hold = null; const o = inp.p.get(e.pointerId); if (o) { inp.p.delete(e.pointerId); if (o.b) inp.setBtn(o.b, false); } },
  gun(w, real = w) {
    const g = P.guns[P.gi], s = gstat(g), down = this.low > .5; P.autoRel = 0;
    if (!P.gi && down && !P.relT && g.mag < s.mag) { P.swap = 0; reload(); P.swap = this.low * .22; }
    if (P.relT > 0 && !down) P.relT = 0; /* up too soon: start again */
    if (P.relT > 0) { const o = P.relT; P.relT -= w * 1.8; if (o > P.relD * .35 && P.relT <= P.relD * .35) A.play('rel2'); if (P.relT <= 0) { P.relT = 0; const n = Math.min(s.mag - g.mag, g.res); g.mag += n; g.res -= n; } }
    const h = this.hold; if (h && !down) { h.t += real; if (h.t > (s.rate > 7 ? .1 : .3)) { this.calm = Math.max(this.calm, .15); if (P.cool <= 0 && P.swap <= 0 && g.mag > 0) this.shoot(h.x, h.y, false); } }
    const q = this.buf; if (q) { if ((q.t -= real) <= 0 || P.dead) this.buf = null; else if (P.cool <= 0 && P.swap <= 0 && !(this.low > .35) && !(P.relT > 0)) { this.buf = null; if (!q.m || !q.m.e.dead) this.shoot(q.x, q.y, true, q.m); } }
    P.swayX = damp(P.swayX, this.aimX || 0, 14, w); P.swayY = damp(P.swayY, this.aimY || 0, 14, w);
  },
  /* where everything was on the glass over the last tenth of a second. A thumb lands on what the eye saw, not on what has moved since */
  trail() {
    const at = (x, y, z) => { const q = UI.proj(x, y, z); return q && q[2] > 0 ? q : null; }, t = this.clock;
    for (const e of G.en) { if (e.dead || e.rise > .5) { e.seen = null; continue; } const h = headOf(e), a = at(h[0], h[1], h[2]), f = at(e.x, e.y + (e.type === 'fox' ? (e.wind > 0 ? .5 : .3) : .35), e.z); if (!a || !f) { e.seen = null; continue; } const S = e.seen = e.seen || []; S.push([t, a[0], a[1], f[0], f[1], a[2]]); while (S.length > 1 && t - S[0][0] > .13) S.shift(); }
  },
  /* what did you mean to hit? heads first, then bodies, then anything floating: generous, but a head still needs aiming at.
     loose: how far outside a body still counts, for second looks */
  target(sx, sy, loose = 1) {
    let best = null, bs = 1e9; const at = (x, y, z) => { const q = UI.proj(x, y, z); return q && q[2] > 0 ? q : null; }, seg = (a, b, c, d) => { const vx = c - a, vy = d - b, u = clamp(((sx - a) * vx + (sy - b) * vy) / (vx * vx + vy * vy || 1), 0, 1); return Math.hypot(sx - a - vx * u, sy - b - vy * u); };
    for (const e of G.en) {
      if (e.dead || e.rise > .5) continue; const h = headOf(e), a = at(h[0], h[1], h[2]), f = at(e.x, e.y + (e.type === 'fox' ? (e.wind > 0 ? .5 : .3) : .35), e.z), depth = Math.hypot(e.x - P.x, e.z - P.z); if (!a || !f) continue; const past = [[0, a[0], a[1], f[0], f[1]]].concat(e.seen || []);
      if (e.type === 'crow') { const r = Math.max(38, 520 / Math.max(2, a[2])) * loose; let d = 1e9; for (const q of past) d = Math.min(d, Math.hypot(sx - q[1], sy - q[2])); if (d < r) { const k = d / r * .5; if (k < bs) { bs = k; best = { p: h.slice(0, 3), depth, e, part: 'head' }; } } continue; }
      const size = Math.abs(f[1] - a[1]), dog = e.type === 'fox', hr = Math.max(19, size * (dog ? .5 : .18)), br = Math.max(32, size * (dog ? 1 : .3)) * loose; let dh = 1e9, db = 1e9, low = 0; for (const q of past) { dh = Math.min(dh, Math.hypot(sx - q[1], sy - q[2])); const d = seg(q[1], q[2], q[3], q[4]); if (d < db) { db = d; low = (sy - q[2]) / (q[4] - q[2] || 1) > .68; } }
      if (dh < hr) { const k = dh / hr * .5 + depth * .02; if (k < bs) { bs = k; best = { depth, e, part: 'head' }; } } else if (db < br) { const k = .6 + db / br + depth * .02; if (k < bs) { bs = k; best = { depth, e, part: low ? 'legs' : 'body' }; } }
    }
    const px = (o, r) => { const a = at(o.x, o.y, o.z); if (!a) return; const q = Math.max(r, o.r * VIEW.h / Math.max(1, a[2]) * 1.1), d = Math.hypot(sx - a[0], sy - a[1]); if (d < q) { const k = d / q * .55 - .08; if (k < bs) { bs = k; best = { p: [o.x, o.y, o.z], depth: 0, o }; } } };
    for (const o of this.objs) if (!o.gone && !(o.k === 'bell' && !G.boss)) px(o, o.k === 'cog' ? 26 : 30);
    const e = G.boss, wk = e && !e.dead && FOE.weak(e); if (wk) px({ k: 'weak', e, x: wk[0], y: wk[1], z: wk[2], r: wk[3] }, 34);
    for (const s of G.shots) if (!s.own) { const a = at(s.x, s.y, s.z); if (a && Math.hypot(sx - a[0], sy - a[1]) < 46) { bs = -1; best = { p: [s.x, s.y, s.z], depth: 0, s }; } }
    if (this.crate) px({ k: 'crate', ...this.crate, r: .6 }, 30);
    if (best && best.e && !best.p) best.p = this.spotOn(best.e, best.part); return best || (loose < 1.2 && !this.sc ? this.target(sx, sy, 1.7) : null);
  },
  /* where that part of him is right now */
  spotOn(e, part) { if (part === 'head' || e.type === 'crow') return headOf(e).slice(0, 3); const low = part === 'legs'; return [e.x, e.y + (e.type === 'fox' ? (e.wind > 0 ? .8 : .55) : e.crawl ? .35 : low ? .55 : 1.15) * e.T.s - (low || e.crawl ? 0 : e.drop || 0), e.z]; },
  /* a tap that came a moment too soon is kept, not lost: it goes off the instant it can, at whatever it was meant for */
  early(sx, sy, tap, t) { if (tap) this.buf = { x: sx, y: sy, t: .32, m: t && t.e ? { e: t.e, part: t.part } : null }; },
  /* a small mark where the thumb came down: white for a miss, gold for a hit, red for a kill */
  dot(x, y, k) { const B = this.dots = this.dots || Array.from({ length: 6 }, () => { const i = document.createElement('i'); i.className = 'tapm'; return el('hud').appendChild(i); }), d = B[this.dotI = ((this.dotI || 0) + 1) % 6]; d.style.left = x + 'px'; d.style.top = y + 'px'; d.style.borderColor = ['#ffffffb0', '#ffd23a', '#ff4a3a', '#ffffff70'][k]; d.textContent = k === 3 ? 'Empty' : ''; if (d.animate) d.animate([{ opacity: 1, transform: `translate(-50%,-50%) scale(${k ? .5 : .7})` }, { opacity: 0, transform: `translate(-50%,-50%) scale(${k > 1 ? 1.5 : 1.05})` }], { duration: k === 3 ? 480 : k > 1 ? 340 : 240, easing: 'ease-out' }); },
  shoot(sx, sy, tap, mark) {
    if (P.dead || G.mode !== 'play' || this.fork || this.won || this.cine) return; if (this.low > .35 || P.swap > 0) return this.early(sx, sy, tap, tap && this.target(sx, sy)); const g = P.guns[P.gi];
    if (P.relT > 0) return; if (g.mag <= 0) { A.play('empty'); if (tap) this.dot(sx, sy, 3); return; }
    if (tap) { if (P.cool > 1 / gstat(g).rate - .06) return this.early(sx, sy, tap, this.target(sx, sy)); P.cool = 0; } else if (P.cool > 0) return;
    const lk = mark || (!tap && this.hold && this.hold.lock); let t = null; if (lk && lk.e && !lk.e.dead && !lk.e.gone) { const p = this.spotOn(lk.e, lk.part), q = UI.proj(...p); if (q && q[2] > 0 && q[0] > -20 && q[0] < VIEW.w + 20) t = { p, depth: Math.hypot(lk.e.x - P.x, lk.e.z - P.z), e: lk.e, part: lk.part }; } if (!t) t = this.target(sx, sy) || (tap ? null : this.target(sx, sy, 2.6)); if (!t && !tap && !P.gi) return; /* a thumb left resting does not waste the pistol */
    if (this.hold) this.hold.lock = t && t.e ? { e: t.e, part: t.part } : null; this.calm = .3;
    const c = G.cam, B = R.basis(c), k = Math.tan(c.fov / 2), nx = sx / VIEW.w * 2 - 1, ny = 1 - sy / VIEW.h * 2; this.aimX = -nx * .05; this.aimY = ny * .03;
    let d = t ? [t.p[0] - c.x, t.p[1] - c.y, t.p[2] - c.z] : [0, 1, 2].map(i => B.f[i] + B.r[i] * nx * k * (R.w / R.h) + B.u[i] * ny * k); const l = Math.hypot(...d); d = d.map(v => v / l);
    const through = (x, y0, y1, z, r) => { const u = (x - c.x) * d[0] + (z - c.z) * d[2], h = d[0] * d[0] + d[2] * d[2]; if (u <= 0 || !h) return 0; const s = u / h, qx = c.x + d[0] * s - x, qz = c.z + d[2] * s - z, y = c.y + d[1] * s; return qx * qx + qz * qz < r * r && y > y0 && y < y1 ? Math.hypot(x - c.x, z - c.z) : 0; };
    const civ = this.civ && !this.civ.cheer && !(t && t.o) && through(this.civ.x, this.civ.y, this.civ.y + 1.9, this.civ.z, .3), sc = P.score, hits = G.shotsH, kills = G.kills;
    if (civ && !(t && t.depth < civ + .3)) { this.shot(d, l); const q = this.civ; word('gan', q.x, q.y + 2.2, q.z, .8); this.inv = 0; const low = this.low; this.low = 0; this.hurt(q.x, q.z, 1); this.low = low; UI.toast('Careful! That was ' + q.f.n.replace(/^The/, 'the')); return; }
    if (t && t.o) { this.shot(d, l); G.shotsH++; if (t.o.k === 'crate') this.open(); else this.touch(t.o, d); }
    else { const yaw = c.yaw, pitch = c.pitch, aim = P.aim; c.yaw = Math.atan2(d[0], -d[2]); c.pitch = Math.asin(clamp(d[1], -1, 1)); P.aim = 1; G.lv.thin = 1; G.sure = t && t.e ? tap ? .12 : .5 : 1; fire(); G.sure = 1; G.lv.thin = 0; c.yaw = yaw; c.pitch = pitch; P.aim = aim; }
    P.kick = 1.35; P.pitch += P.guns[P.gi] && P.guns[P.gi].id === 'drum' ? .014 : tap ? .004 : .0015; if (!tap) G.shake = Math.min(G.shake, .05); this.dot(sx, sy, G.kills > kills ? 2 : G.shotsH > hits ? 1 : 0);
    if (G.shotsH > hits) { this.combo++; this.best = Math.max(this.best, this.combo); } else if (tap) this.combo = 0;
    const m = Math.min(5, 1 + (this.combo / 5 | 0)); if (m > this.mult) { UI.kick('×' + m + '!'); A.play('perfect'); } this.mult = m; P.score += (P.score - sc) * (m - 1); if (G.kills > kills) this.lastKill();
  },
  /* the last one at a stop goes down slowly */
  lastKill() { const s = this.st; if (s && !s.boss && !s.last && !s.scope && !s.bells && !s.endless && this.arrived && !this.queue.length && this.wave >= (s.waves || []).length && !G.en.some(e => !e.dead)) { G.slow = .9; G.shake = Math.max(G.shake, .35); } },
  /* a shot at a thing, not a zombie */
  shot(d, l) { const g = P.guns[P.gi], c = G.cam, B = R.basis(c), o = [c.x + B.r[0] * .16 + B.f[0] * .7, c.y - .1 + B.f[1] * .7, c.z + B.r[2] * .16 + B.f[2] * .7]; g.mag--; P.cool = 1 / gstat(g).rate; P.kick = 1; P.flash = .045; G.shotsF++; A.play(g.id); eject(g.id); G.flash = [...o, 6, [.95, .66, .3], .05]; const L = Math.min(l, 60); part({ seg: 1, x: o[0], y: o[1], z: o[2], x2: c.x + d[0] * L, y2: c.y + d[1] * L, z2: c.z + d[2] * L, s0: .028, l: .07, ty: 5, c: C('#ffd23a') }); },
  open() {
    const c = this.crate; this.crate = null; burst(c.x, c.y, c.z, C('#ffe27a'), 1.6, .2, 9); sparks(c.x, c.y, c.z, C('#ffd23a'), 14, 7, .14); A.play('prize');
    if (c.kind === 'heart') { this.lives = Math.min(this.max, this.lives + 2); UI.toast('Two lives back'); return; }
    this.give(c.kind);
  },

  /* ---------- light, weather and drawing ---------- */
  theme(L) {
    const a = this.S && THEMES[this.S.look] || L.th, k = this.dimNow || 0; let th = a; if (k > .01) th = { ...a, amb: a.amb.map(v => v * (1 - k * .82)), sunC: a.sunC.map(v => v * (1 - k * .9)), hor: a.hor.map(v => v * (1 - k * .7)), mid: a.mid.map(v => v * (1 - k * .7)), cl: a.cl.map(v => v * (1 - k * .7)), fog: a.fog.map(v => v * (1 - k * .8)) };
    if (G.bolt > 0 && SET.flash) { const b = G.bolt * 2; th = { ...th, amb: th.amb.map((v, i) => v + [.3, .36, .44][i] * b) }; } return th;
  },
  /* rain or snow, pinned to the town. While the clock is stopped it hangs where it was */
  weather(c) {
    const k = this.S ? this.S.wx : 'rain'; if (!k) return; const N = k === 'snow' ? 190 : 170, W = 17, f = this.flow, t = this.fall * (k === 'snow' ? .16 : k === 'leaf' ? .2 : k === 'ash' ? .1 : 1), fr = v => v - Math.floor(v), wrap = (v, o) => o + ((v - o) % W + W * 1.5) % W - W / 2;
    for (let i = 0; i < N; i++) {
      const a = fr(Math.sin(i * 12.9898) * 43758.5), b = fr(Math.sin(i * 78.233) * 12543.7), h = fr(Math.sin(i * 39.425) * 9871.3), x = wrap(a * 171 + (k !== 'rain' ? Math.sin(t * .5 + i) * .6 : 0), c.x), z = wrap(b * 163, c.z), y0 = Math.max(0, c.y - 3.2), y = y0 + ((h * 8.6 - t * (.8 + a * .5) - y0) % 8.6 + 8.6) % 8.6, d = Math.hypot(x - c.x, z - c.z); if (d < .7) continue; const s = Math.min(1, d / 4);
      if (k === 'snow') R.P('soft', x, y, z, .022 + .026 * b, 0, 0, 0, 0, C('#eef4ff'), .9); else if (k === 'leaf') { if (i % 2) R.P('soft', x, y, z, .05 + .04 * b, t * 1.4 + i, 0, 0, 0, C(['#c8622a', '#d89a3a', '#8a4a22', '#b8402a'][i >> 1 & 3]), .95); } else if (k === 'ash') R.P('glow', x, y, z, .012 + .014 * b, 0, 0, 0, 0, C(i % 3 ? '#ff7a2a' : '#ffd27a'), .8);
      else { const l = .07 + f * .75, q = .011 + .009 * s; R.P('soft', x, y, z, q * (1 - f * .35), x + f * .05, y + l, z, 5, C('#cfe2ff'), .8 - .25 * f); if (f < .5 && i % 2) R.P('glow', x, y + .02, z, .012 + .022 * s, 0, 0, 0, 0, C('#dcecff'), .35 + .25 * Math.sin(G.time * 1.3 + i)); }
    }
    if (k === 'rain' && f > .5) for (let i = 0; i < 14; i++) { const a = i * 2.4 + Math.floor(G.time * 5 + i * .3), u = (G.time * 5 + i * .3) % 1, x = c.x + Math.cos(a) * (2 + i % 5 * 1.4), z = c.z + Math.sin(a) * (2 + i % 5 * 1.4); R.P('soft', x, .05, z, .05 + u * .16, 0, .25, 0, 7, C('#c8dcf8'), .5 * (1 - u)); }
  },
  drawDial(D, m) {
    if (D.post) R.draw('clockpost', X(IDENT, D.x, D.y - 4.6, D.z, 0, D.yaw, 0), [1, 1, 1], -1); const sp = this.spin > 0 ? -this.spin * 200 : 0, on = this.flow > .02 || this.cine, o = D.post ? .2 : 0, M = X(IDENT, D.x - Math.sin(D.yaw) * o, D.y, D.z + Math.cos(D.yaw) * o, 0, D.yaw, 0, D.r), a = (m + sp) / 60 * TAU, g = on ? 1 : .55; R.draw('dial', M, [g, g, g * .95], -1);
    R.draw('hand', X(M, 0, 0, .15, 0, 0, -(m + sp) / 720 * TAU, .13, .55, 1), [1, 1, 1], -1); R.draw('hand', X(M, 0, 0, .18, 0, 0, -a, .085, .84, 1), [1, 1, 1], -1); if (D.post) { const Q = X(IDENT, D.x + Math.sin(D.yaw) * .2, D.y, D.z - Math.cos(D.yaw) * .2, 0, D.yaw + PI, 0, D.r); R.draw('dial', Q, [g, g, g * .95], -1); }
    R.P('glow', D.x - Math.sin(D.yaw) * .4, D.y, D.z + Math.cos(D.yaw) * .4, D.r * 2.2, 0, 0, 0, 16, C('#ffdf9a'), on ? .12 : .05); if (Math.hypot(D.x - G.cam.x, D.z - G.cam.z) < 40) R.light(D.x - Math.sin(D.yaw) * 2.6, D.y - .6, D.z + Math.cos(D.yaw) * 2.6, on ? 13 : 8, on ? [.62, .48, .28] : [.3, .24, .14]);
  },
  draw(t) {
    if (!this.S || G.mode === 'title') return; const c = G.cam; if (this.dial) this.drawDial(this.dial, this.stage * 10 + (this.cine ? this.mins - this.stage * 10 : 0));
    const near = o => Math.hypot(o.x - c.x, o.z - c.z);
    for (const o of this.objs) { if (o.gone) continue; const d = near(o); if (d > 60) continue;
      if (o.k === 'cog') { R.draw('cog', X(IDENT, o.x, o.y + Math.sin(t * 2 + o.n) * .06, o.z, 0, t * 2.2, 0, 1), [1, 1, 1], -1, 0, .15); R.P('glow', o.x, o.y, o.z, .75 + .12 * Math.sin(t * 5), 0, 0, 0, 0, C('#ffd23a'), .22); if ((t + o.n) % 1.6 < .25) R.P('glow', o.x, o.y, o.z, .5, t, 3.5, 0, 4, C('#fff2b0'), .7); }
      else if (o.k === 'keg') { R.draw('keg', X(IDENT, o.x, o.y - .5, o.z, 0, o.x, 0), [1, 1, 1], -1); R.P('glow', o.x, o.y, o.z, .9, 0, 0, 0, 0, C('#ff4a2a'), .12 + .08 * Math.sin(t * 6)); }
      else if (o.k === 'hourg') { R.draw('hourg', X(IDENT, o.x, o.y, o.z, 0, t * 2, Math.sin(t * 3 + o.a) * .3, 1.15), [1, 1, 1], -1); R.P('glow', o.x, o.y, o.z, .8, 0, .12, 0, 2, C('#ffd23a'), .8); if (o.own) R.P('glow', o.own.x, o.own.y + 1.7, o.own.z, .03, o.x, o.y, o.z, 5, C('#ffd23a'), .4); }
      else if (o.k === 'bell') { const a = o.sw > 0 ? Math.sin(t * 8) * .4 * o.sw / 3 : 0; R.draw('hangbell', X(IDENT, o.x, o.y + 1, o.z, 0, 0, a, 1), [1, 1, 1], -1); if (!(o.cd > 0) && G.boss) R.P('glow', o.x, o.y, o.z, 1.5, 0, .07, 0, 2, C('#ffd23a'), .5 + .4 * Math.sin(t * 5)); }
      else if (o.k === 'signal') { const m = X(IDENT, o.x, o.y - 1, o.z, 0, o.yaw || 0, 0, 1.25); R.draw('sigbox', m, [1, 1, 1], -1); R.draw('lever', X(m, 0, .72, 0, o.cd > 0 ? .7 : -.5, 0, 0, 1.7), [1, 1, 1], -1); if (!(o.cd > 0)) R.P('glow', o.x, o.y, o.z, 1, 0, .1, 0, 2, C('#ffd23a'), .5 + .4 * Math.sin(t * 5)); } }
    const q = this.crate; if (q) { const m = X(IDENT, q.x, q.y - .35 + Math.sin(t * 2.4) * .12, q.z, 0, t * 1.4, 0, 1); R.draw('chestB', m, [1, 1, 1], -1); R.draw('chestL', X(m, 0, .6, .32, 0, 0, 0), [1, 1, 1], -1); R.P('glow', q.x, q.y, q.z, 1.1 + .15 * Math.sin(t * 6), 0, 0, 0, 0, C(q.kind === 'heart' ? '#ff6a8a' : '#ffe27a'), .35); R.P('glow', q.x, q.y - 1.3, q.z, .12, q.x, q.y + 7, q.z, 9, C('#ffe27a'), .4); }
    const v = this.civ; if (v) { drawHuman({ x: v.x, y: v.y, z: v.z, yaw: v.yaw || 0, s: 1, face: v.f.f, mv: 0 }, v.cheer ? POSE.cheer(t) : lerpPose(POSE.kneel(t), { ...POSE.kneel(t), aL: [2.3 + Math.sin(t * 17) * .08, .3, .9], aR: [2.3 - Math.sin(t * 17) * .08, .3, .9] }, .9), v.L); R.P('glow', v.x, v.y + 2.1, v.z, .2, 0, 0, 0, 0, C('#6aff8a'), .8); }
    for (const e of G.en) { if (e.dead) continue; if (!(e.rise > .3) && !e.boss && e.type !== 'crow') { const dk = this.dimNow > .5; R.P('glow', e.x, e.y + 1.1 * e.T.s - (e.drop || 0) * .6, e.z, .9 * e.T.s, 0, 0, 0, 0, C('#9a5aff'), dk ? .05 : .09); }
      if (e.k === 'doc' || e.fake) { const h = e.boss ? 1 : 0; R.P('glow', e.x + Math.sin(e.yaw) * .4, e.y + 2, e.z - Math.cos(e.yaw) * .4, h ? .8 : .45, 0, 0, 0, 0, C(h ? '#ffb04a' : '#7a9aff'), h ? .75 : .3); if (h) R.light(e.x, e.y + 2, e.z, 7, [1.1, .7, .3]); }
      if (e.k === 'lampy') { const h = FOE.hand(e); R.P('glow', h[0], h[1], h[2], e.st === 'raise' ? 1.3 : .7, 0, 0, 0, 0, C('#ffb04a'), e.st === 'raise' ? .7 : .4); R.light(h[0], h[1], h[2], 10, [1.3, .8, .35]); }
      if (e.k === 'hag') { const h = headOf(e), f = [Math.sin(e.yaw), -Math.cos(e.yaw)]; for (const s of [-1, 1]) R.P('glow', h[0] + f[0] * .2 - f[1] * s * .1, h[1], h[2] + f[1] * .2 + f[0] * s * .1, .13, 0, 0, 0, 0, C('#ff3a2a'), 1); R.light(h[0] + f[0], h[1], h[2] + f[1], 4, [.5, .3, .8]); }
      if (e.k === 'toll' && e.shield > 0) R.P('glow', e.x, e.y + 1.6, e.z, 2.1, t, .06, 0, 2, C('#ffd23a'), .8); if (e.k === 'toll') R.light(e.x, e.y + 2.4, e.z, 9, [1, .7, .3]); }
    const b = G.boss, wk = b && !b.dead && FOE.weak(b); if (wk) { const r = (wk[3] + .25) * (1 + .12 * Math.sin(t * 12)); R.P('glow', wk[0], wk[1], wk[2], r, 0, .16, 0, 2, C('#fff04a'), 1); R.P('glow', wk[0], wk[1], wk[2], r * 1.3, t * 3, .06, 0, 2, C('#ff5a3a'), .8); }
    /* Wick keeps up with you, a little ahead and to one side */
    if (!this.cine && !this.noWick && !(this.sc && this.sc.z > .2)) { const B = R.basis(c), s = SET.lefty ? -1 : 1, k = this.wk = this.wk || [0, 0]; k[0] = damp(k[0], clamp(angDiff(this.wy ?? c.yaw, c.yaw) / Math.max(.008, G.dt || .016) * .25, -.7, .7), 5, G.dt || .016); this.wy = c.yaw; const X1 = -2.75 * s - k[0], Y1 = .86 + Math.sin(t * 1.9) * .07 + this.low * .5, w = [0, 1, 2].map(i => c['xyz'[i]] + B.f[i] * 4 + B.r[i] * X1 + B.u[i] * Y1); drawPip(w[0], w[1], w[2], c.yaw + .5 * s + PI, SAY.who === 'pip' && Math.sin(t * 22) > 0, .5); if (this.dimNow > .3) R.light(c.x + B.f[0] * 4, c.y + .6, c.z + B.f[2] * 4, 12, [.75, .5, .26]); }
    /* you are in the trolley, or on the wire */
    const s = this.st; if (s && !this.arrived && s.cart) { const y = s.back ? P.yaw : P.yaw + PI; R.draw('trolley', X(IDENT, P.x + Math.sin(P.yaw) * .5, P.y + .02, P.z - Math.cos(P.yaw) * .5, 0, y, 0, 1.15), [.42, .42, .48], -1); if (Math.random() < .5) sparks(P.x, P.y + .1, P.z, C('#ffd23a'), 1, 3, .05); }
  },
  hud() {
    const g = P.guns[P.gi], s = gstat(g);
    UI.tx('#rlives', '♥'.repeat(Math.max(0, this.lives)) + '♡'.repeat(Math.max(0, this.max - this.lives))); UI.cl('#rlives', 'low', this.lives <= 2);
    UI.tx('#rscore b', Math.round(P.score).toLocaleString('en-GB')); { const k = UI.kt > G.time; UI.cl('#rscore', 'kick', k); if (k) UI.tx('#rscore small', UI.kw); } if (!(UI.kt > G.time)) UI.tx('#rscore small', this.combo > 2 ? `${this.combo} in a row${this.mult > 1 ? ' · ×' + this.mult : ''}` : '');
    UI.tx('#rammo b', g.mag); UI.tx('#rammo small', P.relT > 0 ? 'Reloading' : s.n); UI.cl('#rduck', 'low', g.mag <= s.mag * .25); { const dry = !g.mag && g.res > 0 && !this.sc && !P.dead; UI.cl('#rduck', 'dry', dry && !(this.low > .5)); UI.tx('#rduck small', dry ? 'to reload' : 'reload'); UI.cl('#rammo', 'dry', dry); }
    UI.tf('#rduck i', `scaleX(${this.cover.toFixed(3)})`); el('rcover').style.opacity = this.low.toFixed(2);
    { const m = Math.floor(this.mins + .01), t = clockT(m); UI.tx('#rclock b', t); UI.tf('#rclock .m', `rotate(${(m * 6).toFixed(0)}deg)`); UI.tf('#rclock .h', `rotate(${(m / 2).toFixed(0)}deg)`); }
    { const b = G.boss ? [this.S.boss, G.boss.hp / G.boss.mhp] : this.bar; UI.vis('#boss', !!b); UI.cl('#boss', 'job', !G.boss); UI.cl('#rclock', 'off', !!b && !this.cine); if (b) { UI.tx('#boss span', b[0]); UI.tf('#boss i', `scaleX(${clamp(b[1], 0, 1).toFixed(3)})`); } }
    if (this.fork) UI.tf('#rfork i', `scaleX(${clamp(this.fork.t / 7, 0, 1).toFixed(3)})`);
    { const c = this.civ, q = c && !c.cheer && UI.proj(c.x, c.y + 1.9, c.z), tag = el('rfriend'); tag.hidden = !(q && q[2] > 0 && q[0] > 0 && q[0] < VIEW.w); if (!tag.hidden) tag.style.transform = `translate(${q[0].toFixed(1)}px,${clamp(q[1], 20, VIEW.h - 20).toFixed(1)}px) translate(-50%,-100%)`; }
    /* a closing ring on anything about to hit you, or about to take one of the townsfolk */
    const box = el('rwarn'); if (!this.pool || this.pool[0].parentNode !== box) { box.innerHTML = ''; this.pool = Array.from({ length: 5 }, () => box.appendChild(document.createElement('i'))); }
    let n = 0; for (const e of G.en) { if (n >= 5 || e.dead || !(e.wind > 0) || e.boss && (e.k === 'toll' || e.stun > 0)) continue; const h = headOf(e), q = UI.proj(h[0], h[1] - (e.type === 'crow' ? 0 : e.type === 'fox' ? .12 : .25), h[2]); if (!q || q[2] < 0) continue; const u = clamp(e.wind / (e.wmax || 1), 0, 1), r = this.pool[n++]; r.hidden = false; r.style.transform = `translate(${clamp(q[0], 30, VIEW.w - 30).toFixed(1)}px,${clamp(q[1], 30, VIEW.h - 30).toFixed(1)}px) scale(${(.55 + u * 1.3).toFixed(2)})`; r.classList.toggle('now', u < .35); r.classList.toggle('duck', !!e.throwing); r.classList.toggle('vic', !!e.vic); }
    for (; n < 5; n++) this.pool[n].hidden = true;
  },
  /* how the stage went */
  tally() {
    const acc = G.shotsF ? Math.min(100, Math.round(G.shotsH / G.shotsF * 100)) : 0, b = [['Accuracy ' + acc + '%', acc * 40], [G.crits + ' headshots', G.crits * 100], [this.saved + ' of ' + this.folk + ' townsfolk saved', this.saved * 1000], [this.lives + (this.lives === 1 ? ' life left' : ' lives left'), this.lives * 500]]; if (!this.lost) b.push(['Not touched once', 5000]);
    const k = acc * .5 + Math.max(0, 26 - this.lost * 4) + (this.folk ? this.saved / this.folk * 14 : 14) + Math.min(10, G.crits * .35) - this.conts * 18, r = k >= 92 && this.lost < 2 ? 'S' : k >= 76 ? 'A' : k >= 55 ? 'B' : 'C'; return { rows: b, r, sum: b.reduce((n, q) => n + q[1], 0) };
  }
};
TOWN.bolt = L => { if (G.bolt > 0) G.bolt = Math.max(0, G.bolt - (G.dt || 0)); return NIGHT.theme(L); };
/* clock parts: three are hidden on every stage, and each few you find unlock something for good */
const EXTRA = {
  LIST: [[3, 'heart', 'An extra life on every stage'], [7, 'gold', 'A gold pistol'], [12, 'slot', 'Carry a third gun'], [18, 'ammo', 'Half as much ammo again'], [26, 'heart2', 'One more life'], [36, 'endless', 'Guns that never run dry']],
  count() { return Object.keys(SAVE.d.cogs || {}).length; }, has(k) { const q = this.LIST.find(q => q[1] === k); return !!q && this.count() >= q[0]; },
  news(n) { const now = this.LIST.find(q => q[0] === n), nx = this.LIST.find(q => q[0] > n); return now ? 'Unlocked: ' + now[2] : nx ? nx[0] - n + ' more: ' + nx[2].toLowerCase() : 'That’s all of them'; }
};
for (const [n, v] of [['keydown', 1], ['keyup', 0]]) addEventListener(n, e => { if (e.code === 'Space' || e.code === 'KeyS') NIGHT.keyDuck = v; });
