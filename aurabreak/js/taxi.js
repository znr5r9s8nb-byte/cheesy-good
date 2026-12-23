/* Time Forgot – Trolley Taxi. Against the clock: pick people up in a shopping trolley, get them across town, earn more time.
   Left thumb steers (pull back to brake and reverse), Boost goes faster, tap the right side to hop. */
'use strict';
const TAXI = {
  /* name, cell (snapped to the nearest open ground a trolley can get to) */
  STOPS: [['the Market Place', 33, 33], ['St Denys’ Church', 37, 29.5], ['the Sessions House', 26, 30], ['Carre’s Hospital', 29, 10], ['Lollycocks Field', 7, 10], ['Cogglesford Mill', 47, 8], ['Navigation House', 59, 27], ['Money’s Mill', 57, 41], ['the Monument', 65, 45], ['the Bull and Dog', 36, 46], ['the station', 70, 48], ['Sleaford Castle', 66, 60], ['the Playhouse', 27, 58], ['the Manor House', 9, 32]],
  WHO: ['post', 'baker', 'lolly', 'butcher', 'smith', 'bell', 'ticket', 'brew'],
  start() {
    G.taxiNext = 1; newRun(PLACE.is4() ? 4 : 5, false); OPEN.load(G.lv); OPEN.nt = .28;
    const L = G.lv; this.ease(L); this.cy = null; this.turn = 0; el('hud').classList.add('taxi'); $('#bdash small').textContent = 'Boost'; G.eff = 1; G.dropGap = 1e9; G.state = 'fight';
    const at = (x, z) => { const w = [x * 2 + 1, z * 2 + 1]; return w; };
    L.flow(...(PLACE.is4() ? [OPEN.W.x, OPEN.W.z + 6] : at(37, 40))); const home = L.dist.slice(), open = (x, z) => L.walk(x, z) && home[L.cell(x, z)] >= 0 && L.ground(x, z, 2, 1) < .4 && L.ground(x, z, 2, 1) > -.4;
    this.stops = this.STOPS.map(([n, cx, cz]) => { const [X0, Z0] = at(cx, cz); for (let r = 0; r <= 12; r += 1) for (let k = 0; k < Math.max(1, r * 6); k++) { const a = k / Math.max(1, r * 6) * TAU, x = X0 + Math.cos(a) * r, z = Z0 + Math.sin(a) * r; if (open(x, z) && [[1.2, 0], [-1.2, 0], [0, 1.2], [0, -1.2]].every(([i, j]) => L.walk(x + i, z + j))) return { n, x, z }; } return null; }).filter(Boolean);
    this.free = []; for (let i = 0; i < home.length; i++) if (home[i] >= 0) { const x = (i % L.W - OFF + .5) * CS, z = ((i / L.W | 0) - OFF + .5) * CS; if (open(x, z)) this.free.push([x, z]); }
    [P.x, P.z] = [this.stops[0].x, this.stops[0].z + 4]; if (!L.walk(P.x, P.z)) P.z -= 4; P.y = L.ground(P.x, P.z, 1, 2); P.cy = P.y; P.yaw = PLACE.is4() ? 0 : -PI / 2; P.pitch = -.14; P.safe = [P.x, P.z]; P.air = 0; P.inv = 1e9;
    P.ride = { x: P.x, z: P.z, yaw: P.yaw, v: 0 };
    Object.assign(this, { clock: [75, 60, 50][SET.diff], cash: 0, done: 0, run: 0, best: 0, hits: 0, boosts: 2, bT: 0, charge: 0, job: null, fares: [], field: null, trail: [], over: 0, t: 0, warn: 0, crashed: 0 });
    for (let i = 0; i < 3; i++) this.offer(i === 0); for (let i = 0; i < 36; i++) this.zombie();
    A.music('battle5'); UI.banner('Trolley Taxi', 'Drive into a glowing ring to pick someone up');
  },
  /* a lamp post used to block a whole two-metre square, which felt like driving into nothing: in the taxi only the post itself does */
  ease(L) {
    this.posts = []; const wide = { fountain: .9, cross: .9, tree: .45, yew: .45, grave: .4 };
    for (const q of L.things) { if (q.k === 'stall' || q.k === 'car') continue; const i = L.cell(q.x, q.z); if (L.k[i] !== K.LOW && L.k[i] !== K.TALL) continue; this.posts.push([i, L.k[i]]); L.k[i] = K.FLOOR; L.hgt[i] = L.std[i] = 0; (L.cyls = L.cyls || []).push({ x: q.x, z: q.z, r: wide[q.k] || .25, y0: 0, y1: 3 }); }
  },
  /* high behind the trolley. A wall lifts the view over it instead of shoving it into your face */
  camera(dt) {
    const c = G.cam, r = P.ride; this.cyaw = this.cy === null ? r.yaw : this.cyaw + angDiff(this.cyaw, r.yaw) * Math.min(1, dt * 5);
    const s = Math.sin(this.cyaw), k = Math.cos(this.cyaw), head = [P.x, P.y + 1.6, P.z], d = [-s * 6.4, 2.7, k * 6.4], l = Math.hypot(...d); G.lv.thin = 1; const w = G.lv.ray(head, d.map(v => v / l), l + .4); G.lv.thin = 0; const f = w ? clamp((w.t - .5) / l, .2, 1) : 1;
    const want = [head[0] + d[0] * f, head[1] + d[1] + (1 - f) * 5, head[2] + d[2] * f]; if (this.cy === null) { this.cx = want[0]; this.cy = want[1]; this.cz = want[2]; } else { this.cx = damp(this.cx, want[0], 12, dt); this.cy = damp(this.cy, want[1], 6, dt); this.cz = damp(this.cz, want[2], 12, dt); }
    const tx = P.x + s * 3.5, tz = P.z - k * 3.5, flat = Math.hypot(tx - this.cx, tz - this.cz) || .1; c.x = this.cx; c.y = this.cy; c.z = this.cz; c.yaw = Math.atan2(tx - this.cx, -(tz - this.cz)); c.pitch = Math.atan2(P.y + .7 - this.cy, flat); c.fov = 1.12; G.close = 9; P.yaw = this.cyaw;
  },
  /* someone new wants a lift */
  offer(near) {
    const busy = this.fares.map(f => f.from).concat(this.job ? [this.job.to] : []), d = s => Math.hypot(s.x - P.x, s.z - P.z), pool = this.stops.filter(s => !busy.includes(s) && d(s) > 14).sort((a, b) => d(a) - d(b)); if (!pool.length) return;
    const from = near ? pool[0] : pick(pool.slice(0, 7)), far = this.stops.filter(s => s !== from && Math.hypot(s.x - from.x, s.z - from.z) > 30), to = pick(far), who = pick(this.WHO.filter(w => !this.fares.some(x => x.f.id === w) && !(this.job && this.job.f.id === w))), f = OPEN.FOLK.find(q => q.id === who);
    this.fares.push({ from, to, f, m: Math.hypot(to.x - from.x, to.z - from.z), L: { skin: C('#e8b48c'), boot: C('#2a2420'), belt: C('#4a3420'), glove: C('#e8b48c'), hair: 'hHusk', hairC: C('#4a2e1e'), ...f.look } });
  },
  zombie() { for (let k = 0; k < 20; k++) { const [x, z] = pick(this.free); if (Math.hypot(x - P.x, z - P.z) < 24) continue; const e = spawn(Math.random() < .8 ? 'husk' : PLACE.is4() ? 'ludd' : 'lamp', { rift: 1, sx: x, sz: z, dx: 1, dz: 1 }); if (e) { e.rise = 0; e.y = e.gy = G.lv.ground(x, z, 1, 1); e.head = rnd(TAU); } return; } },
  /* the way there, round the buildings */
  route(to) { const L = G.lv, D = L.dist, rd = L.reachDirty; L.dist = new Int16Array(D.length); L.reachDirty = false; const posts = this.posts || []; for (const [i, k] of posts) L.k[i] = k; L.flow(to.x, to.z); for (const [i] of posts) L.k[i] = K.FLOOR; this.field = L.dist; L.dist = D; L.reachDirty = rd; this.rT = 0; },
  steps(n) { const L = G.lv, D = L.dist, out = []; L.dist = this.field; let x = P.x, z = P.z; for (let i = 0; i < n && this.field[L.cell(x, z)] > 0; i++) { const q = L.next(x, z); if (!q) break; [x, z] = q; out.push([x, z]); } L.dist = D; return out; },
  step(dt) {
    G.time += dt; const w = dt; G.dt = w; G.ts = 1; if (G.fx.impact > 0) { G.impactT -= dt; if (G.impactT <= 0) G.fx.impact = 0; } if (G.flash && (G.flash[5] -= dt) <= 0) G.flash = null;
    for (let i = G.later.length - 1; i >= 0; i--) if ((G.later[i].t -= w) <= 0) G.later.splice(i, 1);
    this.t += w; if (!this.over) { this.clock -= w; if (this.clock <= 10 && Math.ceil(this.clock) !== this.warn) { this.warn = Math.ceil(this.clock); A.play('tick', 1.6); } if (this.clock <= 0) { this.clock = 0; this.over = 1.6; A.play('gong'); UI.banner('Time!', ''); } }
    this.drive(w); this.fare(w); this.dead(w); ERA.tick(w); SAY.tick(w); stepShots(w);
    if (this.over && (this.over -= w) <= 0 && G.mode === 'play') { this.over = 1e-9; G.mode = 'over'; UI.taxiEnd(); }
    G.fx.speed = damp(G.fx.speed || 0, this.bT > 0 ? .8 : 0, 9, dt); G.fx.line = [1, 1, 1]; G.fx.hurt = 0; IN.lx = IN.ly = 0; IN.tap = {}; cameraFollow(dt); this.camera(dt);
  },
  drive(w) {
    const r = P.ride, L = G.lv, stop = this.over > 0; this.turn = damp(this.turn, stop ? 0 : IN.mx, 14, w); const steer = this.turn, brake = stop || IN.my < -.45;
    if (IN.tap.dash && this.boosts > 0 && !stop) { this.boosts--; this.bT = 1.5; r.v = Math.max(r.v, 15); A.play('dash'); G.shake = .35; }
    this.bT = Math.max(0, this.bT - w); if (this.boosts < 3 && (this.charge += w) > 9) { this.charge = 0; this.boosts++; }
    const want = brake ? (r.v < 1.2 && IN.my < -.45 && !stop ? -4.5 : 0) : this.bT > 0 ? 19 : 12.5; r.v = damp(r.v, want, brake ? 3.2 : this.bT > 0 ? 5 : 1.25, w);
    r.yaw += steer * w * 2.7 * clamp(Math.abs(r.v) / 4, .4, 1) * (r.v < -.3 ? -1 : 1) * (Math.abs(r.v) > 15 ? .8 : 1);
    P.vx = Math.sin(r.yaw) * r.v; P.vz = -Math.cos(r.yaw) * r.v; this.crashed = Math.max(0, this.crashed - w);
    for (let i = 0; i < 3; i++) { P.x += P.vx * w / 3; P.z += P.vz * w / 3; const h = L.slideY(P, .6, P.y, P.air); if (h && Math.abs(r.v) > 2) { const fx = Math.sin(r.yaw), fz = -Math.cos(r.yaw), head = -(fx * h.nx + fz * h.nz) * Math.sign(r.v); if (head > .25) { /* glance off and carry on, rather than stick */ const tx = -h.nz, tz = h.nx, along = fx * tx + fz * tz, k = along >= 0 ? 1 : -1; r.yaw += angDiff(r.yaw, Math.atan2(tx * k, -tz * k)) * Math.min(1, w * (head > .8 ? 5 : 3)); if (head > .7 && Math.abs(r.v) > 8 && !this.crashed) { this.crashed = .7; A.hit('clang', { top: 1, g: .6 }); G.shake = .5; this.run = 0; r.v *= .35; } else r.v *= 1 - head * w * 1.6; } } }
    const gy = L.ground(P.x, P.z, P.y); if (IN.tap.jump && !P.air && !stop) { P.vy = 8.5; P.air = 1; A.play('jump'); }
    if (P.air) { P.vy -= 24 * w; P.y += P.vy * w; if (P.y <= gy && gy > -1) { P.y = gy; P.air = 0; P.vy = 0; } } else if (P.y - gy > .5) { P.air = 1; P.vy = 0; } else P.y = gy;
    if (P.y < -.7) { A.play('splash'); for (let i = 0; i < 14; i++) part({ x: P.x + rnd(-.4, .4), y: .1, z: P.z + rnd(-.4, .4), vx: rnd(-2, 2), vy: rnd(3, 6), vz: rnd(-2, 2), g: 12, s0: rnd(.06, .16), l: .7, ty: 0, k: 'soft', c: C('#bfe8ea') }); [P.x, P.z] = P.safe; P.y = L.ground(P.x, P.z, 3, 3); P.air = 0; P.vy = 0; r.v = 0; this.clock = Math.max(1, this.clock - 3); this.run = 0; UI.toast('In ' + PLACE.t.brook + '! Minus 3 seconds'); }
    else if (!P.air && L.kindAt(P.x, P.z) === K.FLOOR && P.y < .4 && (this.safeT = (this.safeT || 0) + w) > 1) { this.safeT = 0; P.safe = [P.x, P.z]; }
    r.x = P.x; r.z = P.z; P.cy = P.y; P.hurtT += w; P.bob = 0; if ((this.rattle = (this.rattle || 0) - w * Math.abs(r.v)) < 0) { this.rattle = 2.4; if (Math.abs(r.v) > 3 && !P.air) A.play('tick', .3 + Math.random() * .3); }
  },
  fare(w) {
    const j = this.job, near = s => Math.hypot(s.x - P.x, s.z - P.z) < 3.4 && P.y < 1.2;
    if (this.over) return;
    if (!j) { for (let i = 0; i < this.fares.length; i++) { const f = this.fares[i]; if (near(f.from)) { this.fares.splice(i, 1); this.job = { ...f, t: 0, par: f.m / 8 + 7 }; this.route(f.to); A.play('coin', 1.3); UI.toast(f.f.n + ': ' + f.to.n.replace(/^t/, 'T') + ', quick as you like'); break; } } return; }
    j.t += w; if (near(j.to)) {
      const fast = j.t < j.par * .78, slow = j.t > j.par * 1.1, pay = Math.round((60 + j.m * 3) * (fast ? 1.5 : slow ? .7 : 1) * (1 + Math.min(8, this.run) * .1)), secs = Math.round((8 + j.m / 11) * (fast ? 1.3 : slow ? .7 : 1) * Math.max(.6, 1 - this.done * .025));
      this.cash += pay; this.clock += secs; this.done++; this.run++; this.best = Math.max(this.best, this.run); this.boosts = Math.min(3, this.boosts + 1); this.job = null; this.field = null;
      A.play(fast ? 'epic' : 'prize'); burst(P.x, P.y + 1.5, P.z, C('#ffe27a'), 1.6, .25, 9); UI.banner((fast ? 'Speedy! ' : slow ? 'Got there. ' : 'Nice one. ') + '£' + pay, '+' + secs + ' seconds' + (this.run > 1 ? ', ' + this.run + ' smooth trips' : '')); this.offer(this.fares.length < 2); if (G.en.length < 30) for (let i = 0; i < 5; i++) this.zombie();
    } else if (j.t > j.par * 2) { this.job = null; this.field = null; this.run = 0; UI.toast(j.f.n + ': I’ll walk, thanks'); A.play('empty'); this.offer(true); }
  },
  /* the dead wander the roads and are very much in the way */
  dead(w) {
    const L = G.lv, r = P.ride, v = Math.abs(r.v);
    for (let i = G.en.length - 1; i >= 0; i--) {
      const e = G.en[i]; e.fl = Math.max(0, e.fl - w); e.hr = Math.max(0, (e.hr || 0) - w * 4.5);
      if (e.dead) { stepDead(e, i, w); continue; }
      const dx = P.x - e.x, dz = P.z - e.z, d = Math.hypot(dx, dz) || 1; if (d > 60) { e.mv = 0; continue; }
      if (d < 1.35 && Math.abs(e.y - P.y) < 1.4) { if (v > 5) { e.hx = P.vx; e.hz = P.vz; push(e, P.vx, P.vz, 11); hurtEnemy(e, 1e6, false, 'mel'); this.cash += 10; this.hits++; A.hit('smash', { top: 1 }); G.shake = .3; r.v *= .93; continue; } r.v *= 1 - w * 3; e.x -= dx / d * w * 2; e.z -= dz / d * w * 2; }
      if (d < 9) e.head = Math.atan2(dx, -dz); else if ((e.tT = (e.tT ?? rnd(3)) - w) < 0) { e.tT = rnd(2, 5); e.head = rnd(TAU); }
      const sp = d < 9 ? 1.5 : .7; e.x += Math.sin(e.head) * sp * w; e.z -= Math.cos(e.head) * sp * w; L.slide(e, e.T.r, 1); e.yaw += angDiff(e.yaw, e.head) * Math.min(1, w * 6); e.mv = .6; e.S = strideOf(sp) * e.T.s; e.ph += w * TAU * sp / e.S; e.y = Math.max(0, L.ground(e.x, e.z, e.y + .5, 1));
    }
  },
  draw(t) {
    const near = s => Math.hypot(s.x - G.cam.x, s.z - G.cam.z) < 90, ringAt = (s, c, big) => { R.P('glow', s.x, .08, s.z, (big ? 3.4 : 2.6) + .2 * Math.sin(t * 5), 0, .012, 0, 7, c, .9); R.P('glow', s.x, 0, s.z, .28, s.x, big ? 40 : 22, s.z, 9, c, .5); };
    if (!this.job) for (const f of this.fares) { const c = C(f.m < 50 ? '#4aff7a' : f.m < 85 ? '#ffd83a' : '#ff5a3a'); ringAt(f.from, c); if (near(f.from)) drawHuman({ x: f.from.x, y: 0, z: f.from.z, yaw: Math.atan2(P.x - f.from.x, -(P.z - f.from.z)), s: 1.05, face: f.f.f }, POSE.cheer(t + f.from.x), f.L); }
    else { const j = this.job, r = P.ride; ringAt(j.to, C('#7dfff0'), 1); drawHuman({ x: P.x + Math.sin(r.yaw) * .28, y: P.y + .42, z: P.z - Math.cos(r.yaw) * .28, yaw: r.yaw, s: .8, face: j.f.f }, { ...POSE.cheer(t), y: -.35, lL: [1.4, .1, 1.7], lR: [1.4, .1, 1.7] }, j.L);
      /* chevrons on the road, running towards where you are going */
      let prev = [P.x, P.z], n = 0; for (const q of this.steps(14)) { if (n++ > 0) { const dx = q[0] - prev[0], dz = q[1] - prev[1], l = Math.hypot(dx, dz) || 1, ux = dx / l, uz = dz / l, u = (t * 2.2 + n * .0) % 1, x = prev[0] + dx * u, z = prev[1] + dz * u; for (const s of [-1, 1]) R.P('glow', x, .12, z, .09, x - ux * .7 + uz * .7 * s, .12, z - uz * .7 - ux * .7 * s, 9, C('#7dfff0'), .85); } prev = q; } }
  },
  hud(dt) {
    const j = this.job, box = el('thud');
    UI.tx('#tclock', Math.ceil(this.clock)); UI.cl('#tclock', 'low', this.clock <= 10); UI.tx('#tcash', '£' + this.cash.toLocaleString('en-GB'));
    UI.tx('#tjob', j ? 'To ' + j.to.n + ' · ' + Math.round(Math.hypot(j.to.x - P.x, j.to.z - P.z)) + ' m' : 'Pick someone up'); UI.tx('#tboost', '●'.repeat(this.boosts) + '○'.repeat(3 - this.boosts));
    UI.vis('#tbar', !!j); if (j) UI.tf('#tbar i', `scaleX(${clamp(1 - j.t / (j.par * 2), 0, 1).toFixed(3)})`); UI.cl('#tbar', 'low', !!j && j.t > j.par * 1.1);
    let aim = null; if (j) { const s = this.steps(5); aim = s.length ? s[s.length - 1] : [j.to.x, j.to.z]; } else if (this.fares.length) { let b = null, bd = 1e9; for (const f of this.fares) { const d = Math.hypot(f.from.x - P.x, f.from.z - P.z); if (d < bd) { bd = d; b = f.from; } } aim = [b.x, b.z]; }
    const a = el('tarrow'); a.hidden = !aim; if (aim) a.style.transform = `rotate(${angDiff(P.yaw, Math.atan2(aim[0] - P.x, -(aim[1] - P.z))).toFixed(3)}rad)`;
    const tgt = j ? j.to : this.fares[0] && this.fares[0].from; G.goal = tgt ? { x: tgt.x, z: tgt.z, cost: 0 } : null; el('map').hidden = false; MAP.tick(dt);
  },
  rank() { const k = this.cash; return k >= 5000 ? 'S' : k >= 3000 ? 'A' : k >= 1500 ? 'B' : 'C'; }
};
