/* Time Forgot – getting about: run, jump, double jump, climb, bounce, zip lines, trolleys, and the view from behind. */
'use strict';
Object.assign(SET, { vo: 1, vs: 0, aj: 1 }); /* third person: on in the open town, off in Story and Endless. The View button swaps it */
const tpOn = () => !!(G.taxi || (G.open || G.tour ? SET.vo : SET.vs)) && !G.clash && !G.rail;
const JUMP = { get up() { return W.own('boots') ? 11.2 : 9.5; }, get two() { return W.own('boots') ? 10.4 : 9; }, gUp: 25, gDown: 31, reach: 2.35 };

function stepMove(dt) {
  const L = G.lv, open = G.open || G.tour, aiming = IN.aim && !P.relT; P.aim = damp(P.aim, aiming ? 1 : 0, 15, dt); if (IN.tap.view) { const k = open ? 'vo' : 'vs'; SET[k] = SET[k] ? 0 : 1; P.by = P.yaw; SAVE.put(); }
  P.lookT = Math.abs(P.lookX || 0) > .002 || P.fT > 0 || G.tgt ? 0 : (P.lookT || 0) + dt; if (G.tp && !P.zip && !P.climb && !P.mant && !P.ride && P.lookT > .45 && IN.my > .15) P.yaw += IN.mx * Math.min(1, IN.my * 1.4) * 2.1 * dt;
  const m = Math.hypot(IN.mx, IN.my), mm = Math.min(1, m), fast = IN.my > .72 || G.tp && m > .92, run = fast && !IN.fire && !aiming ? (open ? 1.5 : 1.38) : 1, c = Math.cos(P.yaw), s = Math.sin(P.yaw), ix = m ? IN.mx / m * mm : 0, iy = m ? IN.my / m * mm : 0;
  const sp = (open ? 5.5 : 4.9) * run * (P.perks.chai ? 1.16 : 1) * (1 + .08 * U('spd')) * lerp(1, .62, P.aim), tx = (c * ix + s * iy) * sp, tz = (s * ix - c * iy) * sp;
  P.jb = IN.tap.jump ? .17 : Math.max(0, P.jb - dt); P.run = damp(P.run || 0, run > 1 && mm > .5 && !P.air ? 1 : 0, 8, dt); P.flip = Math.max(0, P.flip - dt); const wx = m ? tx / sp / mm : 0, wz = m ? tz / sp / mm : 0; /* where the stick points in the world */
  if (P.mant) { const q = P.mant; q.t += dt; const u = Math.min(1, q.t / q.l), v = ease(Math.min(1, u * 1.5)), h = ease(clamp(u * 1.7 - .7, 0, 1)); P.y = lerp(q.y0, q.y1, v); P.x = lerp(q.x0, q.x1, h); P.z = lerp(q.z0, q.z1, h); P.vx = P.vz = P.vy = 0; if (u >= 1) { P.mant = null; P.air = 0; P.dj = 1; P.y = q.y1; const pl = L.pb.get(L.cell(P.x, P.z)); if (L.bnc.has(L.cell(P.x, P.z)) || pl && pl.some(p => p.b && Math.abs(p.y - P.y) < .02)) { P.air = 1; P.vy = -1; } } return; }
  if (P.zip) { const z = P.zip, l = z.z.l; z.v = Math.min(17, z.v + dt * 14); z.d += z.v * dt; const u = Math.min(1, z.d / l), a = z.z.a, b = z.z.b; P.x = lerp(a[0], b[0], u); P.z = lerp(a[2], b[2], u); P.y = lerp(a[1], b[1], u) - 2.05 - Math.sin(u * PI) * z.z.sag; P.air = 1; P.vy = 0; P.vx = (b[0] - a[0]) / l * z.v; P.vz = (b[2] - a[2]) / l * z.v; if (Math.random() < .6) sparks(P.x, P.y + 2.05, P.z, C('#ffe27a'), 1, 3, .05); if (u >= 1 || P.jb > 0) { P.zip = null; P.zipT = .6; P.vy = P.jb > 0 ? 8 : 3; P.jb = 0; P.dj = 1; A.play('dash'); } return; }
  if (P.ride) return OPEN.ride(dt, tx, tz, mm);
  const k = P.air ? 6 : 13; P.vx = damp(P.vx, tx, k, dt); P.vz = damp(P.vz, tz, k, dt);
  if (P.dashT > 0) { P.dashT -= dt; P.vx = P.dx * 17; P.vz = P.dz * 17; if (P.dashT <= 0) { P.vx *= .35; P.vz *= .35; } }
  let hit = null; const n = P.dashT > 0 || Math.hypot(P.vx, P.vz) > 9 ? 3 : 1; for (let i = 0; i < n; i++) { P.x += P.vx * dt / n; P.z += P.vz * dt / n; hit = L.slideY(P, .42, P.y, P.air) || hit; }
  /* ladders: just push into one */
  P.climb = 0; if (L.lads.length && m > .4) for (const q of L.lads) { if (P.y > q.y1 - .2 || P.y < (q.y0 || 0) - .6) continue; const dx = P.x - q.x, dz = P.z - q.z; if (dx * dx + dz * dz > 1.3 || -(wx * q.nx + wz * q.nz) < .45) continue; P.climb = 1; P.air = 0; P.vy = 0; P.dj = 1; P.x = damp(P.x, q.x + q.nx * .5, 14, dt); P.z = damp(P.z, q.z + q.nz * .5, 14, dt); P.vx = P.vz = 0; P.y += 5.2 * dt; if ((P.clT = (P.clT || 0) + dt) > .22) { P.clT = 0; A.play('plank'); } if (P.jb > 0) { P.jb = 0; P.climb = 0; P.air = 1; P.vy = 8; P.vx = q.nx * 7; P.vz = q.nz * 7; } else if (P.y >= q.y1 - .25) mantle(q.x - q.nx * .8, q.z - q.nz * .8, q.y1); return; }
  /* pull yourself up onto anything your hands can reach */
  P.vt = hit && m > .5 && -(wx * hit.nx + wz * hit.nz) > .55 ? (P.vt || 0) + dt : 0; if (P.vt > 0) { const r = hit.T - P.y; if (r > .5 && r < JUMP.reach && (P.air && P.vy < 6 || r < 1.5 && P.vt > .13)) { if (mantle(hit.x - hit.nx * .55, hit.z - hit.nz * .55, hit.T)) return; } else if (SET.aj && !P.air && r >= 1.5 && r < 3.6 && P.vt > .12) P.jb = .1; }
  if (P.air && P.vy < 4 && m > .5) { const b = L.pb.get(L.cell(P.x + wx * .8, P.z + wz * .8)); if (b) for (const p of b) { const r = p.y - P.y, x = P.x + wx * .9, z = P.z + wz * .9; if (r > .5 && r < 2.1 && x > p.x0 && x < p.x1 && z > p.z0 && z < p.z1 && !(P.x > p.x0 && P.x < p.x1 && P.z > p.z0 && P.z < p.z1)) { mantle(x, z, p.y); return; } } }
  /* zip lines: jump at one and you catch it */
  P.zipT = Math.max(0, (P.zipT || 0) - dt); if (P.air && !P.zipT) for (const z of L.zips) { const a = z.a, b = z.b, X1 = b[0] - a[0], Z1 = b[2] - a[2], u = clamp(((P.x - a[0]) * X1 + (P.z - a[2]) * Z1) / (X1 * X1 + Z1 * Z1), 0, 1); if (u > .82) continue; const dx = P.x - a[0] - X1 * u, dz = P.z - a[2] - Z1 * u, y = lerp(a[1], b[1], u) - Math.sin(u * PI) * z.sag; if (dx * dx + dz * dz < 1.7 && P.y + 2.6 > y && P.y + 1.1 < y) { P.zip = { z, d: u * z.l, v: 6 }; A.play('rel2'); P.dashT = 0; G.zips = (G.zips || 0) + 1; return; } }
  /* jump, land, bounce */
  const gy = L.ground(P.x, P.z, P.y); P.coy = Math.max(0, P.coy - dt);
  if (SET.aj) autoJump(L, m, mm, wx, wz);
  if (!P.air) { if (P.y - gy > .62) { P.air = 1; P.vy = 0; P.coy = .13; } else { P.y = gy; if (L.kindAt(P.x, P.z) === K.FLOOR && Math.random() < dt * 3) P.safe = [P.x, P.z]; } }
  if (P.jb > 0) { if (!P.air || P.coy > 0) { P.vy = JUMP.up; P.air = 1; P.coy = 0; P.jb = 0; P.dj = 1; P.jumps++; A.play('jump'); } else if (P.dj > 0) { P.dj--; P.vy = JUMP.two; P.jb = 0; P.flip = .5; P.jumps++; A.play('dash'); ring(P.x, P.y + .1, P.z, C('#fff6e0'), .2, 1.1, .25, 7); } }
  if (P.air) {
    P.vy = Math.max(-30, P.vy - (P.vy > 0 ? JUMP.gUp : JUMP.gDown) * dt);
    /* the umbrella opens by itself on a long way down. Jump again to fold it */
    if (P.umb) { if (P.jb > 0 && P.umbT > .3) { P.umb = 0; P.umbT = -1.2; P.jb = 0; } else { P.vy = Math.max(P.vy, -2.6); P.vx = damp(P.vx, tx * 1.25, 3, dt); P.vz = damp(P.vz, tz * 1.25, 3, dt); } } else if (W.own('umb') && P.vy < -7 && P.umbT >= 0 && P.y - gy > 3.2) { P.umb = 1; P.umbT = 0; A.cue('flap'); } P.umbT = (P.umbT || 0) + dt; P.y += P.vy * dt;
    if (P.vy < -4) for (const e of G.en) { if (e.dead || e.rise > .3 || Math.hypot(e.x - P.x, e.z - P.z) > e.T.r + .5) continue; const h = P.y - (e.y + 1.5 * e.T.s); if (h > -.5 && h < .5) { P.vy = 10.5; P.dj = 1; W.home(e); G.shake = .2; break; } }
    if (P.y <= gy && P.vy <= 0 && gy > -1) {
      const v = -P.vy, cell = L.cell(P.x, P.z); P.y = gy; P.air = 0; P.vy = 0; P.dj = 1; P.umb = 0; P.umbT = 0; const pl = L.pb.get(cell); if (gy > 1.5 && (L.bnc.has(cell) || pl && pl.some(p => p.b && Math.abs(p.y - gy) < .02))) { P.air = 1; P.vy = open ? 17.5 : 12; P.bounces++; A.play('boing'); ring(P.x, gy + .1, P.z, C('#ffe27a'), .3, 1.6, .25, 7); G.stretch = 1; }
      else if (v > 8) { P.land = Math.min(1, v / 18); puff(P.x, gy + .05, P.z, C('#cfc0a8'), v > 14 ? 5 : 2, .3, 1.6); A.hit('fall', { top: 1, g: .4 }); }
    }
    if (P.y < -.7) { const hot = L.hot && L.hot.has(L.cell(P.x, P.z)); for (let i = 0; i < 14; i++) part({ x: P.x + rnd(-.4, .4), y: .1, z: P.z + rnd(-.4, .4), vx: rnd(-2, 2), vy: rnd(3, 6), vz: rnd(-2, 2), g: 12, s0: rnd(.06, .16), l: .7, ty: 0, k: 'soft', c: C(hot ? '#ff8a2a' : '#bfe8ea') }); A.play('splash'); P.umb = 0; P.umbT = 0; W.splash && W.splash(); [P.x, P.z] = P.safe; P.y = L.ground(P.x, P.z, 3, 3); P.air = 0; P.vx = P.vz = P.vy = 0; P.inv = 1.6; UI.toast(hot ? 'Hot. Very hot' : 'Out you get'); }
  }
}
/* Auto jump: run at the edge of a roof or the river and, if there is somewhere to land, you leap for it. A second kick
   comes by itself if the first would fall short. Tapping still works for everything else. */
function autoJump(L, m, mm, wx, wz) {
  if (!P.air) {
    P.aj = null; if (mm < .75 || !m || P.jb > 0 || P.dashT > 0) return; const edge = L.ground(P.x + wx * .75, P.z + wz * .75, P.y, .55); if (edge > P.y - 1.1) return; /* no drop ahead */
    for (let d = 2.2; d <= 5.6; d += .4) { const y = L.ground(P.x + wx * d, P.z + wz * d, P.y + 1.2, .3); if (y > P.y - 1.3 && y > -1 && !(y < .5 && P.y > 2.5)) { P.jb = .1; P.aj = { y }; return; } }
  } else if (P.aj && P.dj > 0 && P.vy < -1 && P.y < P.aj.y + .5 && L.ground(P.x, P.z, P.y + .1, .1) < P.aj.y - .9) P.jb = .1;
}
function mantle(x, z, T) { const L = G.lv, y = L.ground(x, z, T + .5, .9); if (y < T - .6) return false; P.mant = { t: 0, l: .2 + clamp((y - P.y) * .07, 0, .2), x0: P.x, y0: P.y, z0: P.z, x1: x, y1: y, z1: z }; P.climb = 0; P.vt = 0; A.play('swap'); return true; }

/* ---------- the view from behind: over the right shoulder, pulled in by walls ---------- */
function camBehind(dt) {
  const c = G.cam, B = R.basis({ yaw: P.yaw, pitch: P.pitch, roll: 0 }), fire = P.fT > 0 || P.aim > .3, back = P.ride ? 6 : fire ? 3 : 4.6, side = (SET.lefty ? -1 : 1) * (fire ? .75 : .5), hy = P.cy + (P.ride ? 1.9 : 1.72) - P.down; P.fT = P.firing ? .7 : Math.max(0, (P.fT || 0) - dt);
  const o = [P.x, hy, P.z], d = [0, 1, 2].map(i => B.r[i] * side - B.f[i] * back + (i === 1 ? .18 : 0)), l = Math.hypot(...d), n = d.map(v => v / l); G.lv.thin = 1; /* lamp posts and stalls don't shove the camera about */ const w = G.lv.ray(o, n, l + .4); G.lv.thin = 0; let t = w ? Math.max(.5, w.t - .35) : l; { const was = isFinite(G.cT) ? G.cT : t; G.cT = damp(was, t, t < was ? 26 : 6, dt); } t = Math.min(G.cT, w ? Math.max(.4, w.t - .15) : 99);
  const s = [c.x - P.x, 0, c.z - P.z]; c.x = o[0] + n[0] * t + s[0]; c.y = Math.max(.25, o[1] + n[1] * t + Math.max(0, 2.6 - t) * (fire ? .15 : .42)); c.z = o[2] + n[2] * t + s[2]; G.boom = back * t / l; G.close = t; c.fov = damp(c.fov, c.fov, 1, dt); if (P.ride) c.fov = 1.12;
}
const HERO = {};
function heroLook() { const h = OPEN.hats[SAVE.d.hat || 0]; if (HERO.h !== h) { HERO.h = h; HERO.L = { ...LOOK.kai, ...(h && h.look || {}) }; } return HERO.L; }
function drawHero() {
  const dt = G.dt, w = P.guns[P.gi], v = Math.hypot(P.vx, P.vz), t = G.time, act = P.fT > 0 || P.aim > .3, mvY = Math.atan2(P.vx, -P.vz), back = act && v > 1 && Math.abs(angDiff(P.yaw, mvY)) > 1.9; const hide = G.close < 1.35;
  const want = P.ride ? P.ride.yaw : P.zip ? mvY : act || v < .8 ? P.yaw : mvY; P.by = (P.by ?? P.yaw) + angDiff(P.by ?? P.yaw, want) * Math.min(1, dt * (act ? 18 : 11)); const S = 1.0 + .26 * v; P.ph = (P.ph || 0) + (P.air ? 0 : dt * TAU * v / S * (back ? -1 : 1)); let p; const sn = Math.sin(P.ph);
  if (P.ride) { p = POSE.kneel(t); p.y = -.3; p.aL = [1.1, .2, .6]; p.aR = [1.1, .2, .6]; p.lean = .3; p.lR = [1.3, .1, 1.7]; }
  else if (P.zip) { p = pose(); p.aL = [3.0, .12, .1]; p.aR = [3.0, .12, .1]; p.lL = [.5 + Math.sin(t * 5) * .15, .1, .7]; p.lR = [.2 - Math.sin(t * 5) * .15, .1, .5]; p.lean = -.1; }
  else if (P.climb || P.mant) { const q = Math.sin(P.y * 4.2); p = pose(); p.lean = .12; p.aL = [2.5 + q * .4, .1, .5 - q * .3]; p.aR = [2.5 - q * .4, .1, .5 + q * .3]; p.lL = [.9 - q * .5, .15, 1.3 - q * .4]; p.lR = [.9 + q * .5, .15, 1.3 + q * .4]; }
  else if (P.air) { p = pose(); const u = clamp(P.vy / 9, -1, 1); p.lean = .12; if (P.flip > 0) { p.lL = [1.7, .1, 2]; p.lR = [1.7, .1, 2]; p.aL = [1.2, .2, 1.2]; p.aR = [1.2, .2, 1.2]; } else { p.lL = [1.05 + u * .3, .1, 1.2 + u * .3]; p.lR = [-.15 + u * .2, .1, .7]; p.aL = [.6 - u * .5, .75 - u * .3, .5]; p.aR = [-.3 + u * .9, .75 - u * .3, .6]; } }
  else if (v > .6) { p = walkPose(P.ph, Math.min(1, v / 3), 'run', { S }); const r = clamp((v - 5) / 3, 0, 1); p.lean = .12 + .16 * r; p.hd = [.1, 0, 0]; p.aL = [-sn * .95, .16, 1.35 + sn * .2]; p.aR = [sn * .95, .16, 1.35 - sn * .2]; p.y += .02; if (v > 7.8 && !act) { p.lean = .42; p.hd = [.36, 0, 0]; p.aL = [-1.15, .3, .15]; p.aR = [-1.15, .3, .15]; } }
  else p = POSE.idle(t);
  p = W.pose(p, t, v);
  if (act && !P.ride && !P.zip && !P.climb && !P.mant && !(P.flip > 0)) { p.aR = [1.42 + P.pitch * .95 + p.lean * .2, -.08, .16 + P.kick * .12]; p.aL = [1.5 + P.pitch * .9, -.42, .3]; p.tw = .22; p.hd = [-P.pitch * .5, -.2, 0]; p.lean *= .6; }
  if (P.dead) { p = lerpPose(p, POSE.kneel(t), Math.min(1, P.down * 1.4)); p.lean += P.down * .6; p.hd = [-.6, 0, 0]; }
  p = settle(P, p, dt, P.air || P.flip > 0 ? 20 : 15); const L = heroLook(), y = P.cy + (P.ride ? .42 : 0); const o = { x: P.x, y, z: P.z, yaw: P.by, s: 1, flash: P.inv > .1 && P.hurtT < .3 ? .4 : 0, face: P.hurtT < .4 || P.flip > 0 ? 'kaiT' : act ? 'kaiS' : 'kai', mv: Math.min(1, v / 7), flip: P.flip > 0 ? (1 - P.flip / .5) * TAU : 0 }, J = hide ? { hR: X(IDENT, P.x + Math.cos(P.yaw) * .25, P.cy + 1.25, P.z + Math.sin(P.yaw) * .25, 0, P.yaw, 0) } : drawHuman(o, p, L);
  if (P.ride) R.draw('trolley', X(IDENT, P.x, P.cy, P.z, 0, P.ride.yaw, 0), [1, 1, 1], -1);
  if (P.zip) R.draw('cyl', X(IDENT, P.x, P.cy + 2.02, P.z, 0, P.by, PI / 2, .03, .5, .03), C('#2a2624'), 15);
  /* the gun follows your aim, or hangs from your hand */
  const q = mpos(J.hR, 0, -.07, 0), g = GUN[w.id], ax = act && !P.zip, m = ax ? X(IDENT, q[0], q[1] + .03, q[2], P.pitch + P.kick * .12, P.yaw, 0, 1.15) : X(J.hR, 0, -.06, -.02, -1.25, 0, 0, 1.15); if (!hide) W.hand(J, t);
  P.muz = mpos(X(IDENT, q[0], q[1] + .03, q[2], P.pitch, P.yaw, 0, 1.15), 0, .072, { pop: -.19, buzz: -.44, drum: -.6, comet: -.61, long: -.86, star: -.45, coil: -.53 }[w.id]); if (0) { R.P('glow', ...P.muz, .34 * rnd(.8, 1.2), rnd(TAU), rnd(2, 3.4), 0, 4, w.up ? [1, .4, .85] : [1, .72, .2]); }
}
