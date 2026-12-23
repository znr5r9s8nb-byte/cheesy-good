/* Time Forgot – everything on the walk that is not simply "they come at you": the guns you carry, captains, cover from a rooftop
   with a rifle, holding out against the clock, lost minutes to shoot out of the air, the foundry bells, and last stands.
   A stage asks for these with a word in its step: scope, last, mins, bells, endless. A type with a ! after it is a captain. */
'use strict';
Object.assign(GUN.drum, { mag: 7, res: 28 }); Object.assign(GUN.buzz, { mag: 36, res: 144 }); Object.assign(GUN.comet, { mag: 30, res: 90 }); Object.assign(GUN.long, { mag: 5, res: 20 }); Object.assign(GUN.star, { mag: 3, res: 9, dmg: 380 }); Object.assign(GUN.coil, { mag: 10, res: 40, dmg: 130 });
/* what the third and last upgrade does, gun by gun */
{ const top = { pop: [{ pierce: 2 }, 'Goes through one and into the next'], buzz: [{ rate: 16 }, 'Fires a third faster'], drum: [{ pel: 12 }, 'Half as many pellets again'], comet: [{ pierce: 3 }, 'Goes through three'], long: [{ rate: 2 }, 'Fires nearly twice as fast'], star: [{ mag: 6 }, 'Twice the rockets before a reload'], coil: [{ chain: 9 }, 'Jumps to nine'] }; for (const k in top) { GUN[k].top = top[k][0]; GUN[k].topD = top[k][1]; } }
const KIT = {
  IDS: ['pop', 'buzz', 'drum', 'comet', 'long', 'star', 'coil'], COST: [250, 500, 900],
  D: { pop: 'Never runs out', buzz: 'Hold to spray', drum: 'Clears a crowd up close', comet: 'Steady and hits hard', long: 'Slow. One shot, one zombie', star: 'Rockets. Not at your feet', coil: 'Jumps from one to the next' },
  ICON: { pop: 'M4 5h30v6H20l-2 9h-8l2-9H4z', buzz: 'M2 6h38v5H28v8h-5v-8h-5l-2 7H9l2-7H2z', drum: 'M0 6h46v4H30v3H18l-3 4H4l3-7H0z', comet: 'M0 5h46v4H34l-1 3h-4l2 8h-6l-2-8h-5l-2 6H9l2-6H0z', long: 'M0 9h48v3H26l-2 3h-6l-3 5H7l3-8H0zM16 3h14v4H16z', star: 'M0 3h42v10H28l-2 7h-6l1-7H0z', coil: 'M2 7h12l3-4 4 8 4-8 4 8 4-8 3 4h8v5H22l-2 8h-7l2-8H2z' },
  svg(id) { return `<svg viewBox="0 0 48 22" aria-hidden="true"><path d="${this.ICON[id]}" transform="matrix(-1 0 0 1 48 0)"/></svg>`; },
  slots() { return EXTRA.has('slot') ? 3 : 2; }, lv(id) { return SAVE.d.lv[id] || 0; }, has(id) { return id === 'pop' || SAVE.d.guns.includes(id); },
  found(id) { if (this.has(id)) return false; SAVE.d.guns.push(id); if (SAVE.d.kit.length < this.slots()) SAVE.d.kit.push(id); SAVE.put(); return true; },
  /* someone who played before guns were kept gets the ones they have already met, and some scrap for the stages they finished */
  old() { const d = SAVE.d; if (d.kv) return; d.kv = 1; const g = Object.keys(d.grades).map(Number), G0 = [['buzz'], ['drum', 'comet'], ['star'], ['coil'], [], ['long']]; for (const i of g) for (const id of G0[i] || []) if (!d.guns.includes(id)) d.guns.push(id); d.kit = d.guns.filter(q => /comet|drum/.test(q)).slice(0, 2); d.scrap += g.length * 300; if (d.grades[5] && !d.grades[6] && !d.run) d.run = { st: 6, score: 0, id: Date.now(), conts: 0 }; SAVE.put(); }
};
/* folk who can be shot in groups swap places when you come back to a stage you have finished */
const CROWD = [['husk', 'lamp', 'warden', 'ludd'], ['runner', 'fox'], ['knight', 'monk', 'annis', 'hexer', 'brute']];

{
  const N0 = {}; for (const k of ['next', 'arrive', 'walk', 'camera', 'extras', 'gun', 'down', 'move', 'up', 'boss', 'draw', 'touch', 'put', 'begin', 'enemies', 'open', 'hud']) N0[k] = NIGHT[k];
  Object.assign(NIGHT, {
    /* ---------- what you carry ---------- */
    begin(i, run) { this.sc = null; el('scope').style.opacity = 0; el('hud').classList.remove('scoping'); this.bar = null; this.scrap = 0; this.mix = i < 12 && !!SAVE.d.grades[i]; this.bz = null; this.mn = null; this.en2 = null; this.gsig = ''; N0.begin.call(this, i, run); P.guns = [blankGun('pop'), ...SAVE.d.kit.filter(id => KIT.has(id)).slice(0, KIT.slots()).map(id => blankGun(id))]; P.guns[0].res = 999; P.gi = 0; if (this.mix) UI.toast('A different crowd tonight', 2200); },
    select(i) { const g = P.guns[i]; if (!g || i === P.gi || this.sc || P.dead) return; if (i && !g.mag && !g.res) { A.play('empty'); UI.toast(gstat(g).n + ' is empty', 900); return; } P.gi = i; P.relT = 0; P.swap = .12; P.cool = 0; A.play('swap'); },
    ammo(f) { for (const g of P.guns.slice(1)) { const s = gstat(g); g.res = Math.min(s.res, g.res + Math.ceil(s.res * f)); if (!g.mag || f >= 1) g.mag = s.mag; } P.guns[0].mag = gstat(P.guns[0]).mag; },
    give(id) {
      const neu = KIT.found(id), at = P.guns.findIndex(g => g.id === id), spent = P.guns.findIndex((g, k) => k && !g.mag && !g.res), n = GUN[id].n; P.relT = 0; P.cool = 0;
      if (at > 0) { P.guns[at] = blankGun(id); P.gi = at; P.swap = .12; UI.call(n + ' full up'); return; }
      if (P.guns.length <= KIT.slots()) { P.guns.push(blankGun(id)); P.gi = P.guns.length - 1; } else if (spent > 0) { P.guns[spent] = blankGun(id); P.gi = spent; } else { this.ammo(.6); UI.call(neu ? n + ' stored' : 'More ammo'); if (neu) UI.toast('It’s in Nan’s van. Pick it before the next stage', 2400); return; }
      P.swap = .12; UI.call(n + '!'); UI.toast(KIT.D[id] + (neu ? '. Yours to keep' : ''), 2200);
    },
    open() { const c = this.crate; if (c && c.kind === 'ammo') { this.crate = null; burst(c.x, c.y, c.z, C('#ffe27a'), 1.6, .2, 9); sparks(c.x, c.y, c.z, C('#ffd23a'), 14, 7, .14); A.play('prize'); this.ammo(1); UI.call('Guns full'); return; } N0.open.call(this); },

    /* ---------- moving from step to step ---------- */
    next() {
      if (this.sc) this.scopeEnd(); this.bar = null; this.mn = null; if (this.bz) { for (const o of this.objs) if (o.k === 'tune') o.gone = 1; this.bz = null; }
      const s = this.steps[this.i]; if (s && s.warp) { const w = s.warp; P.x = w[0]; P.z = w[1]; P.y = P.cy = w.length > 2 ? w[2] : Math.max(0, G.lv.ground(P.x, P.z, 1, 3)); this.wipe = 1; for (const e of G.en) e.gone = 1; G.shots = []; const l = s.look || s.at; if (l) P.yaw = this.yawTo(l); P.pitch = 0; } N0.next.call(this);
    },
    arrive() {
      const s = this.st; if (s.boss) { this.ammo(1); UI.toast('Every gun topped up', 1800); } N0.arrive.call(this); this.lastN = 0;
      if (s.scope) this.scopeStart(s); if (s.last) { this.go = 0; this.lastT = s.last; this.spT = .4; } if (s.mins) { this.go = 0; this.mn = { left: s.mins, n: s.mins, hit: 0, t: 1.2 }; UI.call('Lost minutes!'); UI.toast('Shoot them out of the air', 2000); }
      if (s.bells) { this.go = 0; this.bz = { r: 0, seq: [], at: 0, t: 1.4, st: 'wait' }; s.bells.forEach((q, i) => this.objs.push({ k: 'tune', i, x: q[0], y: q[1], z: q[2], r: .6, lit: 0 })); }
      if (s.endless) { this.go = 0; this.en2 = { n: 0, t: 1.5, q: [], rest: 1 }; }
    },
    walk(w) { if (this.sc) { P.vx = P.vz = 0; P.yaw = this.sc.yaw; P.pitch = this.sc.pitch; return; } N0.walk.call(this, w); },
    camera(dt) { N0.camera.call(this, dt); const s = this.sc; if (s) { const c = G.cam, k = s.z * .0016; c.yaw += Math.sin(G.time * .9) * k; c.pitch += Math.sin(G.time * 1.3 + 1) * k; c.fov = lerp(.92, .23, ease(s.z)); c.roll = 0; } },
    put(type, o = {}) {
      let cap = 0; if (type.endsWith('!')) { cap = 1; type = type.slice(0, -1); } else if (this.mix && !o.at && Math.random() < .45) { const g = CROWD.find(q => q.includes(type)); if (g) type = pick(g); }
      const e = N0.put.call(this, type, o); if (e && cap) { e.T = { ...e.T, s: e.T.s * 1.24, r: e.T.r * 1.15 }; e.hp = e.mhp = e.lhp = hpFor(G.eff) * Math.max(6.5, e.T.hp * 2.4); e.elite = 1; A.say(e, 'attack', 1.3); if (!this.capT) { this.capT = 1; UI.toast('A captain. He’s carrying ammo', 2000); } } return e;
    },
    enemies(w) {
      for (const e of G.en) { if (e.elite && e.dead && !e.paid) { e.paid = 1; P.score += 1500; this.scrap += 20; this.ammo(.4); UI.reward('Captain down', 'More ammo for every gun'); A.play('prize'); } if (e.sn && !e.dead && !(e.rise > 0)) this.snipe(e, w); }
      const L = G.en, far = L.filter(e => e.sn && !e.dead && !(e.rise > 0)); if (far.length) { G.en = L.filter(e => !far.includes(e)); const A0 = G.en; N0.enemies.call(this, w); L.length = 0; L.push(...A0, ...far); G.en = L; } else N0.enemies.call(this, w);
    },

    /* ---------- cover them: you are on a roof with a rifle ---------- */
    scopeStart(s) {
      const q = s.scope, a = q.path[0], pts = this.find(a, q.path[1]), W = q.who === 'nana' ? { n: 'Nan', nan: 1 } : { n: OPEN.FOLK[q.who].n, f: OPEN.FOLK[q.who] }; this.go = 0;
      this.sc = { q, z: 0, yaw: this.yawTo(a), pitch: -.2, on: 0, rest: 0, hold: 0, gy: 0, gp: 0, gt: 0, kick: 0, eye: [P.x, P.y + 1.62, P.z], w: { ...W, x: a[0], z: a[1], pts, i: 0, hp: 3, ph: 0, len: pts.reduce((n, p, i) => n + Math.hypot(p[0] - (i ? pts[i - 1][0] : a[0]), p[1] - (i ? pts[i - 1][1] : a[1])), 0), gone: 0 }, list: q.list.slice(), t: 1.2, guns: P.guns, gi: P.gi };
      P.guns = [{ ...blankGun('long'), res: 999 }]; P.gi = 0; P.swap = 0; P.relT = 0; P.cool = 0; this.low = 0; this.hold = null; this.duckId = null; el('hud').classList.add('scoping'); this.gsig = ''; UI.banner('Cover ' + W.n.replace(/^The/, 'the'), 'Hold and slide to aim. Let go to fire'); this.home = this.sc.yaw;
    },
    scopeEnd() { const s = this.sc; this.sc = null; P.guns = s.guns; P.gi = s.gi; P.relT = 0; P.swap = .1; el('hud').classList.remove('scoping'); el('scope').style.opacity = 0; this.gsig = ''; },
    scopeStep(w) {
      const s = this.sc, W = s.w, L = G.lv; if (s.over) { if ((s.over -= w) <= 0) this.next(); return; }
      let near = 9; const live = G.en.filter(e => !e.dead && e.sn); for (const e of live) near = Math.min(near, Math.hypot(e.x - W.x, e.z - W.z)); W.scared = near < 2.6; const p = W.pts[W.i];
      if (p) { const dx = p[0] - W.x, dz = p[1] - W.z, d = Math.hypot(dx, dz), sp = (W.scared ? .25 : s.q.sp || 1.55) * w; if (d < sp + .05) W.i++; else { W.x += dx / d * sp; W.z += dz / d * sp; W.gone += sp; W.yaw = Math.atan2(dx, -dz); W.ph += sp * 4.2; } }
      this.bar = [W.n + ' ' + '♥'.repeat(W.hp) + '♡'.repeat(3 - W.hp), W.gone / W.len];
      if (s.list.length && (s.t -= w) <= 0 && live.length < [2, 3, 4][SET.diff] + (this.stage > 7 ? 1 : 0)) { const t = s.list.shift(); let at = null; for (let k = 0; k < 60 && !at; k++) { const a = rnd(TAU), r = rnd(8, 14), x = W.x + Math.cos(a) * r, z = W.z + Math.sin(a) * r; if (L.walk(x, z) && L.clearWalk(x, z, W.x, W.z, .4) && L.sees(s.eye, [x, 1.3, z]) && Math.hypot(x - P.x, z - P.z) > 11) at = [x, undefined, z]; } if (at) { const e = this.put(t, { at, set: { sn: 1, quick: 1, cool: 0 } }); if (e) { e.air = 0; e.y0 = Math.max(0, L.ground(e.x, e.z, 2, 3)); } } else s.list.unshift(t); s.t = rnd(1.8, 3) - Math.min(.7, this.stage * .06); }
      if (W.i >= W.pts.length && W.hp > 0) { s.over = 1.7; for (const e of live) killEnemy(e, false, 'boom2'); const n = 2000 + W.hp * 1000; P.score += n; this.scrap += 25 + W.hp * 10; A.play('epic'); UI.banner(W.n + (W.hp === 3 ? ' never felt a thing' : ' made it'), '+' + nf(n)); if (s.q.gift) { const g = s.q.gift; s.guns = [...s.guns]; if (KIT.found(g)) { if (s.guns.length <= KIT.slots()) s.guns.push(blankGun(g)); UI.reward(GUN[g].n, 'The rifle’s yours to keep'); } } }
    },
    snipe(e, w) {
      const s = this.sc; if (!s) { e.gone = 1; return; } const W = s.w, dx = W.x - e.x, dz = W.z - e.z, d = Math.hypot(dx, dz) || 1; e.fl = Math.max(0, e.fl - w); e.hr = Math.max(0, (e.hr || 0) - w * 4.5); e.stag = Math.max(0, e.stag - w); e.ward = 0; e.cool -= w; e.hitA = Math.max(0, (e.hitA || 0) - w); e.yaw += angDiff(e.yaw, Math.atan2(dx, -dz)) * Math.min(1, w * 6); let v = 0;
      if (e.wind > 0) { e.wind -= w; if (e.wind <= 0) { e.wind = 0; e.hitA = .22; e.cool = 2.4; e.kx = -dx / d * 7; e.kz = -dz / d * 7; if (!s.over) { W.hp--; UI.call(W.n + '’s been hit!'); A.play('hurt'); if (W.hp <= 0) { s.over = 2; for (const q of G.en) if (q.sn && !q.dead) killEnemy(q, false, 'boom2'); UI.banner(W.n + ' had to run for it', 'One life lost'); this.lives = Math.max(1, this.lives - 1); this.lost++; } } } }
      else if (d < 1.7 && e.cool <= 0) { e.wind = e.wmax = 2.2; } else if (d > 1.5) v = this.PACE[e.type] * (e.stag > 0 ? .2 : 1) * (/fox|runner/.test(e.type) ? .75 : 1.05);
      e.kx = damp(e.kx, 0, 6, w); e.kz = damp(e.kz, 0, 6, w); e.x += (dx / d * v + e.kx) * w; e.z += (dz / d * v + e.kz) * w; G.lv.slide(e, e.T.r, 1); e.mv = damp(e.mv, clamp(v / 2.2, 0, 1), 8, w); e.S = damp(e.S || strideOf(v), strideOf(v) * e.T.s, 6, w); e.ph += e.type === 'fox' ? w * 15 * Math.max(.3, e.mv) : w * TAU * v / e.S; e.y0 = Math.max(0, G.lv.ground(e.x, e.z, .5, 1)); e.y = e.y0;
    },
    /* the rifle: hold and it zooms to your thumb, slide to aim, let go and it fires */
    scopeGun(w) {
      const s = this.sc, g = P.guns[0], q = gstat(g); s.z = clamp(s.z + (s.on || s.rest > 0 ? w / .16 : -w / .3), 0, 1); s.rest -= w; if (s.on) s.hold += w;
      if (s.gt > 0) { const u = Math.min(1, w / s.gt); s.yaw += s.gy * u; s.pitch += s.gp * u; s.gy -= s.gy * u; s.gp -= s.gp * u; s.gt -= w; } if (s.kick) { const u = s.kick * Math.min(1, w * 7); s.pitch -= u; s.kick -= u; if (s.kick < 1e-4) s.kick = 0; }
      s.yaw = this.home + clamp(angDiff(this.home, s.yaw), -1.1, 1.1); s.pitch = clamp(s.pitch, -1.1, .3); if (g.mag <= 0 && P.relT <= 0 && P.cool < .3) { P.relT = P.relD = q.rel; A.play('rel1'); } if (P.relT > 0) { const o = P.relT; P.relT -= w * 1.5; if (o > P.relD * .35 && P.relT <= P.relD * .35) A.play('rel2'); if (P.relT <= 0) { P.relT = 0; g.mag = q.mag; } }
    },
    gun(w, real = w) {
      if (this.sc) return this.scopeGun(real); const g = P.guns[P.gi], s = gstat(g), down = this.low > .5; if (P.gi && EXTRA.has('endless')) g.res = Math.max(g.res, 1);
      if (P.gi && down && !P.relT && g.mag < s.mag && g.res > 0) { P.swap = 0; reload(); P.swap = this.low * .12; }
      if (P.gi && g.mag <= 0 && g.res <= 0) { let k = P.guns.findIndex((q, i) => i && q.mag > 0); if (k < 0) k = 0; UI.toast(s.n + ' is empty', 1200); P.gi = k; P.swap = .16; P.relT = 0; if (!k && !P.guns[0].mag) P.guns[0].mag = gstat(P.guns[0]).mag; } N0.gun.call(this, w, real);
    },
    down(e, inp) {
      const b = e.target.closest('[data-b]'); if (b && b.dataset.b === 'gun') { this.select(+b.dataset.i); return; } if (!this.sc || b || this.fork || this.cine) return N0.down.call(this, e, inp);
      const s = this.sc, [x, y] = inp.xy(e), c = G.cam, k = Math.tan(c.fov / 2); if (s.on) return; s.on = 1; s.id = e.pointerId; s.x = x; s.y = y; s.hold = 0; s.mv = 0; if (s.z < .5) { s.gy = Math.atan((x / VIEW.w * 2 - 1) * k * R.w / R.h); s.gp = Math.atan((1 - y / VIEW.h * 2) * k); s.gt = .13; }
    },
    move(e, inp) {
      const s = this.sc; if (!s) return N0.move.call(this, e, inp); if (!s.on || e.pointerId !== s.id) return; const [x, y] = inp.xy(e), dx = x - s.x, dy = y - s.y; s.x = x; s.y = y; s.mv += Math.hypot(dx, dy);
      const t = s.z > .6 && this.target(VIEW.w / 2, VIEW.h / 2, 1.4), k = lerp(.92, .23, s.z) / VIEW.h * 1.35 * (t ? .6 : 1); s.yaw += dx * k; s.pitch -= dy * k; /* it drags a little over a target, so you can settle on it */
    },
    up(e, inp) {
      const s = this.sc; if (!s || e.pointerId !== s.id || !s.on) return N0.up.call(this, e, inp); s.on = 0; s.rest = 1; if (e.type === 'pointercancel') return; if (s.hold < .17 && s.mv < 14) { s.rest = 1.6; if (!s.told) { s.told = 1; UI.toast('Hold and slide to aim. Let go to fire', 2200); } return; }
      this.scopeFire();
    },
    scopeFire() { const s = this.sc, k = G.kills, f = G.shotsF; if (s.over) return; if (s.gt > 0) { s.yaw += s.gy; s.pitch += s.gp; s.gt = 0; } this.walk(0); this.camera(0); this.shoot(VIEW.w / 2, VIEW.h / 2, true); this.buf = null; if (G.shotsF > f) { s.kick += .022; s.pitch += .022; if (G.kills > k) { P.score += 150; this.scrap += 1; } } },

    /* ---------- the others ---------- */
    extras(w) {
      if (this.sc) return this.scopeStep(w); const s = this.st, live = G.en.filter(e => !e.dead).length; if (P.dead || !s || !this.arrived) return N0.extras.call(this, w);
      if (s.boss) { const b = G.boss; if (b && !b.cr && b.hp < b.mhp * .5) { b.cr = 1; const q = this.spots(6, 10, .5).filter(q => Math.abs(q.a) > .22), o = q.length ? pick(q) : this.spot(6, 10); this.crate = { x: o.x, z: o.z, y: (o.y ?? Math.max(0, G.lv.ground(o.x, o.z, 2, 3))) + 1.35, kind: 'ammo' }; UI.toast('Ammo! Shoot the box', 2000); } return N0.extras.call(this, w); }
      if (s.last) { this.civStep(w); if (this.lastT > 0) { this.lastT -= w; this.bar = [s.why || 'Hold them off', clamp(1 - this.lastT / s.last, 0, 1)]; if (live < (s.cap || 4) + (SET.diff - 1) && (this.spT -= w) <= 0) { this.spT = rnd(.5, 1.1); this.put(s.pool[Math.min(s.pool.length - 1, Math.random() * (s.pool.length * Math.min(1, .45 + (1 - this.lastT / s.last))) | 0)]); } if (this.lastT <= 0) { for (const e of G.en) if (!e.dead) killEnemy(e, false, 'boom2'); shock(.06, [1, .9, .6]); A.hit('bell', { top: 1 }); this.bar = null; P.score += 1500; this.scrap += 15; UI.call(s.did || 'Held them!'); this.wv = 1.3; } } else if ((this.wv -= w) <= 0) this.next(); return; }
      if (s.mins) { const m = this.mn; if (!m) return this.next(); if (m.left > 0 && (m.t -= w) <= 0) { const k = m.left > 4 && m.left < m.n - 3 && Math.random() < .5 ? 2 : 1; for (let q = 0; q < Math.min(k, m.left); q++) { const side = rnd(-1, 1), f = P.yaw, D = rnd(7.5, 10), X0 = side * 4.2; this.objs.push({ k: 'min', x: P.x + Math.sin(f) * D + Math.cos(f) * X0, z: P.z - Math.cos(f) * D + Math.sin(f) * X0, y: P.y - 1, vx: -Math.cos(f) * side * rnd(.6, 1.8), vz: -Math.sin(f) * side * rnd(.6, 1.8), vy: rnd(7, 8.2), r: .5, a: rnd(TAU) }); } m.left -= k; m.t = lerp(1.15, .65, 1 - m.left / m.n); A.play('orb'); }
        for (const o of this.objs) if (o.k === 'min' && !o.gone) { o.vy -= 5.2 * w; o.x += o.vx * w; o.y += o.vy * w; o.z += o.vz * w; if (o.y < P.y - 2) o.gone = 1; } this.bar = ['Minutes caught: ' + m.hit, m.hit / m.n];
        if (m.left <= 0 && !this.objs.some(o => o.k === 'min' && !o.gone)) { const all = m.hit >= m.n; P.score += m.hit * 100 + (all ? 3000 : 0); this.scrap += m.hit * 3 + (all ? 20 : 0); UI.banner(m.hit + ' of ' + m.n, all ? 'Every last one. A life back' : 'minutes caught'); if (all) this.lives = Math.min(this.max, this.lives + 1); A.play(all ? 'epic' : 'prize'); this.next(); } return; }
      if (s.bells) { this.ringers(w, live); return; }
      if (s.endless) { this.stand(w, live); return; }
      N0.extras.call(this, w);
    },
    /* four bells and a tune. Listen, then play it back */
    RATE: [.84, 1, 1.26, 1.5],
    ringers(w, live) {
      const b = this.bz, B = this.objs.filter(o => o.k === 'tune'); if (!b) return; for (const o of B) o.lit = Math.max(0, o.lit - w * 2.2); this.bar = [b.st === 'play' ? 'Play it back' : 'Listen', b.r / 3]; const strike = o => { o.lit = 1; o.sw = 1.2; A.hit('bell', { top: 1, rate: this.RATE[o.i], g: .8 }); };
      if (b.st === 'wait') { if (!live && (b.t -= w) <= 0) { b.st = 'show'; b.at = 0; b.t = .3; if (b.seq.length < b.r + 3) while (b.seq.length < b.r + 3) { let n; do n = Math.random() * 4 | 0; while (n === b.seq[b.seq.length - 1]); b.seq.push(n); } } }
      else if (b.st === 'show') { if ((b.t -= w) <= 0) { if (b.at >= b.seq.length) { b.st = 'play'; b.at = 0; UI.call('Your turn'); } else { const n = b.seq[b.at++]; strike(B.find(o => o.i === n)); b.t = .62; } } }
      else if (b.st === 'done' && (b.t -= w) <= 0) this.next();
    },
    tune(o) {
      const b = this.bz; if (!b || b.st !== 'play') return; const ok = b.seq[b.at] === o.i; o.lit = 1; o.sw = 1.2; A.hit('bell', { top: 1, rate: this.RATE[o.i], g: .8 });
      if (!ok) { A.play('deny'); UI.call('Wrong bell'); b.st = 'wait'; b.t = 1.2; for (const t of ['husk', 'ludd', 'runner'].slice(0, 2 + (b.r > 0 ? 1 : 0))) this.put(t); return; }
      if (++b.at >= b.seq.length) { b.r++; P.score += 800; if (b.r >= 3) { b.st = 'done'; b.t = 1.6; this.scrap += 40; this.lives = Math.min(this.max, this.lives + 1); UI.banner('Rung true', 'A life back'); A.play('epic'); } else { b.st = 'wait'; b.t = 1.1; UI.call('Good. Once more'); A.play('prize'); } }
    },
    /* a last stand: it does not end, you do */
    stand(w, live) {
      const s = this.en2; this.bar = ['Wave ' + Math.max(1, s.n), s.size ? clamp((live + s.q.length) / s.size, 0, 1) : 1];
      if (s.q.length) { if ((s.t -= w) <= 0 && live < 5 + Math.min(3, s.n / 4 | 0)) { s.t = rnd(.25, .7); this.put(s.q.shift()); } return; } if (live) return; if (!s.rest) { s.rest = 2.4; if (s.n) { P.score += s.n * 250; this.scrap += 8 + s.n * 2; } return; } if ((s.rest -= w) > 0) return; s.rest = 0; s.n++; const n = s.n; G.eff = 1 + n * .22; UI.banner('Wave ' + n, n % 5 === 0 ? 'A captain with this lot' : n % 3 === 0 ? 'There’s a crate' : ''); A.play('gong'); let m = 3 + n * 1.35; const T = [['husk', 1, 1], ['ludd', 1, 1], ['lamp', 1, 2], ['runner', 1.3, 2], ['fox', 1, 3], ['warden', 1.4, 4], ['knight', 2, 4], ['monk', 2, 5], ['annis', 2, 6], ['hexer', 2, 6], ['brute', 3, 7]].filter(q => q[2] <= n); if (n % 5 === 0) { s.q.push(pick(['knight!', 'brute!', 'ludd!', 'annis!'])); m -= 4; } while (m > 0 && s.q.length < 24) { const t = Math.random() < .35 ? T[0] : pick(T); s.q.push(t[0]); m -= t[1]; } s.size = s.q.length; if (n > 1 && Math.random() < .5) this.crowQ = Math.min(4, n >> 1);
      if (n % 3 === 0) { const q = this.spots(6, 11, .5).filter(q => Math.abs(q.a) > .2), o = q.length ? pick(q) : this.spot(6, 10); this.crate = { x: o.x, z: o.z, y: Math.max(0, G.lv.ground(o.x, o.z, 2, 3)) + 1.35, kind: n % 6 === 0 ? 'heart' : Math.random() < .5 ? 'ammo' : pick(KIT.IDS.slice(1)) }; } if (this.crowQ > 0) for (; this.crowQ > 0; this.crowQ--) this.put('crow');
    },
    touch(o, d) { if (o.k === 'min') { o.gone = 1; if (this.mn) this.mn.hit++; P.score += 100 * this.mult; UI.pop(100, o.x, o.y + .4, o.z); burst(o.x, o.y, o.z, C('#ffe27a'), .9, .16, 9); sparks(o.x, o.y, o.z, C('#ffd23a'), 10, 5, .08); A.hit('clang', { top: 1, rate: 1.5, g: .5 }); return; } if (o.k === 'tune') return this.tune(o); N0.touch.call(this, o, d); },
    /* a boss in the second hour comes dressed differently and in a worse mood */
    boss(s) { N0.boss.call(this, s); const e = G.boss, V = this.S.v2; if (!e) return; e.hp = e.mhp = e.lhp = e.hp * (V ? V.hp || 2.1 : 1.45); if (V) { e.v2 = V; e.gd = 0; e.T = { ...e.T, s: e.T.s * (V.s || 1.08) }; e.dress = { ...LOOK[e.k === 'bull' ? 'bull' : e.k], ...(V.look || {}) }; } },
    draw(t) {
      N0.draw.call(this, t); if (!this.S || G.mode === 'title' || G.mode === 'cut') return;
      for (const e of G.en) { if (e.dead || e.rise > .3) continue; if (e.elite) { R.P('glow', e.x, e.y + 1.2 * e.T.s, e.z, 1.5 * e.T.s, 0, 0, 0, 0, C('#ffb02a'), .2 + .06 * Math.sin(t * 6)); const h = headOf(e); R.P('glow', h[0], h[1] + .55, h[2], .28, t * 2, 5, 0, 4, C('#ffd23a'), .9); } if (e.sn && this.sc) { const k = lerp(.62, .2, this.sc.z), h = headOf(e); R.P('glow', e.x, h[1] + .55 + k * .4, e.z, k * (1 + .15 * Math.sin(t * 9)), 0, .2, 0, 2, C('#ff4a3a'), .9); } }
      for (const o of this.objs) { if (o.gone) continue; if (o.k === 'min') { const y = Math.atan2(G.cam.x - o.x, -(G.cam.z - o.z)) + PI, M = X(IDENT, o.x, o.y, o.z, Math.sin(t * 5 + o.a) * .5, y, Math.sin(t * 3 + o.a) * .5, .36); R.draw('dial', M, [1, 1, .95], -1, 0, .25); R.draw('hand', X(M, 0, 0, .18, 0, 0, -t * 9 - o.a, .085, .84, 1), [1, 1, 1], -1); R.P('glow', o.x, o.y, o.z, .8, 0, 0, 0, 0, C('#ffe27a'), .3); }
        else if (o.k === 'tune') { const c = [[1, .4, .35], [1, .85, .3], [.4, 1, .7], [.45, .7, 1]][o.i], a = o.sw > 0 ? Math.sin(t * 9) * .35 * o.sw : 0; R.draw('hangbell', X(IDENT, o.x, o.y + .75, o.z, 0, 0, a, .62), [1, 1, 1], -1, 0, o.lit * .25); R.P('glow', o.x, o.y - .1, o.z, 1 + o.lit * .35, 0, 0, 0, 0, c, .16 + o.lit * .3); R.P('glow', o.x, o.y - .1, o.z, .75, 0, .08, 0, 2, c, this.bz && this.bz.st === 'play' ? .9 : .35); if (o.lit > .05) R.light(o.x, o.y, o.z, 7, c.map(v => v * o.lit * .9)); } }
      const s = this.sc, W = s && s.w; if (W) { const y = Math.max(0, G.lv.ground(W.x, W.z, .5, 1)), mv = W.i < W.pts.length && !W.scared, h = { x: W.x, y, z: W.z, yaw: W.yaw || 0, mv: mv ? 1 : 0 }, p = mv ? walkPose(W.ph, .8, 'run', { S: 1 }) : POSE.kneel(t); if (W.nan) { drawHuman({ ...h, s: SIZE.nana, face: 'nana' }, p, LOOK.nana); if (s.q.cart) R.draw('trolley', X(IDENT, W.x + Math.sin(h.yaw) * .95, y + .02, W.z - Math.cos(h.yaw) * .95, 0, h.yaw + PI, 0, 1), [.6, .6, .66], -1); } else drawHuman({ ...h, s: 1, face: W.f.f }, p, { skin: C('#e8b48c'), boot: C('#2a2420'), belt: C('#4a3420'), glove: C('#e8b48c'), hair: 'hHusk', hairC: C('#4a2e1e'), ...W.f.look }); R.P('glow', W.x, y + 2.3, W.z, lerp(.5, .16, s.z), 0, 0, 0, 0, C('#6aff8a'), .8); R.light(W.x, y + 2.2, W.z, 9, [.6, .75, .6]); }
    },
    hud() {
      N0.hud.call(this); UI.vis('#rclock', !(this.S && this.S.stand)); const sig = this.sc ? 'sc' : P.guns.map((g, i) => g.id + (g.lv || 0)).join(); if (sig !== this.gsig) { this.gsig = sig; el('rguns').innerHTML = this.sc ? '' : P.guns.length < 2 ? '' : P.guns.map((g, i) => `<button data-b="gun" data-i="${i}" aria-label="${gstat(g).n}">${KIT.svg(g.id)}<b></b></button>`).join(''); this.gn = []; }
      [...el('rguns').children].forEach((b, i) => { const g = P.guns[i]; if (!g) return; const n = i ? g.mag + g.res : -1, v = n + '|' + (P.gi === i); if (this.gn[i] === v) return; this.gn[i] = v; b.className = (P.gi === i ? 'cur' : '') + (n === 0 ? ' out' : n > 0 && n <= gstat(g).mag * .5 ? ' few' : ''); b.lastChild.textContent = n < 0 ? '∞' : n; });
      const s = this.sc; if (s) { el('scope').style.opacity = clamp(s.z * 1.6 - .6, 0, 1).toFixed(2); const W = s.w, q = UI.proj(W.x, 2.7, W.z), tag = el('rfriend'); tag.textContent = W.n; tag.hidden = !(q && q[2] > 0 && q[0] > 0 && q[0] < VIEW.w && q[1] > 0 && q[1] < VIEW.h); if (!tag.hidden) tag.style.transform = `translate(${q[0].toFixed(1)}px,${clamp(q[1], 20, VIEW.h - 20).toFixed(1)}px) translate(-50%,-100%)`; this.tg = 1; } else if (this.tg) { this.tg = 0; el('rfriend').textContent = 'Save them'; }
    }
  });
  const step0 = FOE.step; FOE.step = function (e, w) {
    if (e.v2) { const live = G.en.some(q => q.gdn && !q.dead && !q.gone); if (e.wall && !live) { e.wall = 0; this.stun(e, 2.6, 'Now he’s on his own'); } if (!e.wall && !(e.stun > 0) && e.st !== 'intro' && e.st !== 'rewind' && !e.air0 && e.hp < e.mhp * [.68, .34][e.gd]) { e.gd++; e.wall = 1; for (const t of e.v2.guard || ['knight!', 'ludd!']) { const q = NIGHT.put(t); if (q) q.gdn = 1; } UI.call('Shoot his guards first'); A.play('charge'); } if (e.wall && Math.random() < w * 20) ring(e.x, e.y + 1.4, e.z, C('#ffd23a'), 1.2, 1.9, .3); }
    step0.call(this, e, w);
  };
}
for (const [k, i] of [['Digit1', 0], ['Digit2', 1], ['Digit3', 2], ['Digit4', 3]]) addEventListener('keydown', e => { if (e.code === k && G.mode === 'play') NIGHT.select(i); });
addEventListener('keydown', e => { if (e.code === 'KeyQ' && G.mode === 'play') NIGHT.select((P.gi + 1) % P.guns.length); });
