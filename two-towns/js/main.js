/* Two Towns – touches, screen handling, frame loop. */
'use strict';
const VIEW = { w: 0, h: 0, rot: false, q: .8, avg: 16, n: 0, up: 0, cap: 1 };

/* The game is always landscape. If the phone is held or locked upright, the whole stage is turned 90 degrees
   so you simply turn the phone; touches are mapped back below. */
function layout() {
  const W = innerWidth, H = innerHeight, coarse = matchMedia('(pointer:coarse)').matches, rot = H > W && (coarse || W < 620), s = el('stage'); VIEW.rot = rot; VIEW.w = rot ? H : W; VIEW.h = rot ? W : H; VIEW.W = W;
  s.style.width = VIEW.w + 'px'; s.style.height = VIEW.h + 'px'; s.style.transform = rot ? `translateX(${W}px) rotate(90deg)` : 'none'; s.classList.toggle('rot', rot); s.classList.toggle('short', VIEW.h < 378); s.style.setProperty('--h', VIEW.h + 'px');
  const p = document.createElement('div'); p.style.cssText = 'position:fixed;visibility:hidden;padding:env(safe-area-inset-top) env(safe-area-inset-right) env(safe-area-inset-bottom) env(safe-area-inset-left)'; document.body.append(p); const q = getComputedStyle(p), v = ['Top', 'Right', 'Bottom', 'Left'].map(k => parseFloat(q['padding' + k]) || 0); p.remove();
  if (VIEW.gfx !== SET.gfx) { VIEW.gfx = SET.gfx; R.tier = [2, 2, 0, 3][SET.gfx]; VIEW.q = [.8, 1, .75, 1][SET.gfx]; VIEW.cap = 1; }
  const [t, r, b, l] = v, m = rot ? { l: t, r: b, t: r, b: l } : { l, r, t, b }; for (const k in m) s.style.setProperty('--s' + k, Math.max(0, k === 'b' ? m[k] * .5 : m[k]) + 'px'); VIEW.in = m; size(); INPUT.home(); UI.fit(); scrollTo(0, 0);
}
/* iPhones report the new shape a little late after a turn, and can be left zoomed in: look again, and put the zoom back */
function turned() { for (const ms of [60, 300, 800]) setTimeout(layout, ms); if (window.visualViewport && visualViewport.scale > 1.01) { const v = $('meta[name=viewport]'), c = v.content; v.content = c + ',minimum-scale=1'; setTimeout(() => v.content = c, 100); } }
function size() { G.still = 0; const u = SET.gfx === 3, d = Math.min(devicePixelRatio || 1, u ? 3 : 2.5), k = Math.min(1, (u ? 1330 : 1250) / (VIEW.h * d)); R.resize(VIEW.w * d * k, VIEW.h * d * k, VIEW.q); }

const INPUT = {
  p: new Map(), keys: {}, st: null,
  xy(e) { return VIEW.rot ? [e.clientY, VIEW.W - e.clientX] : [e.clientX, e.clientY]; },
  home() { const s = el('stick'); if (this.st) return; s.classList.remove('on'); const i = VIEW.in || { l: 0, r: 0 }; s.style.left = (SET.lefty ? VIEW.w - 112 - i.r : 112 + i.l) + 'px'; s.style.top = VIEW.h - 100 + 'px'; s.firstElementChild.style.transform = ''; },
  setBtn(b, v) { const k = b.dataset.b; b.classList.toggle('on', v); if (k === 'fire') { IN.fire = v; if (v) IN.tap.fire = 1; } else if (k === 'use') { IN.use = v; if (v) IN.tap.use = 1; } else if (v) { if (k === 'pause') UI.pause(); else if (k === 'map') { if (!LINE.on) UI.map(); } else IN.tap[k] = 1; } },
  down(e) {
    if (e.pointerType !== 'mouse') { IN.touch = true; IN.pad = false; el('hud').classList.remove('keys'); }
    if (G.mode !== 'play') return; e.preventDefault();
    if (e.pointerType === 'mouse') { IN.touch = false; el('hud').classList.add('keys'); const b = e.target.closest('[data-b]'); if (b && !document.pointerLockElement && !this.drag) { this.setBtn(b, true); if (b.dataset.b === 'use') setTimeout(() => IN.use = false, 60); return; } if (!document.pointerLockElement) this.grab(); if (e.button === 0) { IN.fire = true; IN.tap.fire = 1; } if (e.button === 2) IN.aim = true; return; }
    const [x, y] = this.xy(e), b = e.target.closest('[data-b]'), o = { x, y, t: performance.now(), tot: 0 }; 
    if (b && /^(use|jump|map)$/.test(b.dataset.b)) { o.late = b; o.look = true; o.far = 0; } else if (b) { o.b = b; o.look = b.dataset.b === 'fire'; this.setBtn(b, true); } else if ((SET.lefty ? x > VIEW.w * .6 : x < VIEW.w * .4) && !this.st) { o.move = true; this.st = o; o.ox = x; o.oy = y; const s = el('stick'); s.style.left = x + 'px'; s.style.top = y + 'px'; s.classList.add('on'); } else o.look = true;
    this.p.set(e.pointerId, o);
  },
  move(e) {
    if (e.pointerType === 'mouse') { if (G.mode === 'play' && (document.pointerLockElement || this.drag)) { IN.lx += e.movementX * .0023; IN.ly -= e.movementY * .0023; } return; }
    const o = this.p.get(e.pointerId); if (!o) return; const ev = [e], [x, y] = this.xy(e);
    if (o.move) { let dx = x - o.ox, dy = y - o.oy, l = Math.hypot(dx, dy); const M = 54; if (l > M * 1.5) { const k = (l - M * 1.5) / l; o.ox += dx * k; o.oy += dy * k; const s = el('stick'); s.style.left = o.ox + 'px'; s.style.top = o.oy + 'px'; dx = x - o.ox; dy = y - o.oy; l = Math.hypot(dx, dy); } const c = Math.min(1, l / M), n = l ? [dx / l, dy / l] : [0, 0], q = c < .12 ? 0 : (c - .12) / .88; IN.mx = n[0] * q; IN.my = -n[1] * q; el('stick').firstElementChild.style.transform = `translate(${n[0] * c * 38}px,${n[1] * c * 38}px)`; }
    else if (o.look) { const dx = x - o.x, dy = y - o.y, l = Math.hypot(dx, dy), now = e.timeStamp || performance.now(), ms = clamp(now - (o.ts || now - 16), 4, 40), v = o.v = lerp(o.v || 0, l / ms, .5), k = .0054 * (.82 + clamp((v - .15) * .75, 0, .95)); o.ts = now; o.tot = (o.tot || 0) + l; if (o.late) { o.far += l; if (o.far < 12) { o.x = x; o.y = y; return; } } IN.lx += dx * k; IN.ly -= dy * k * .7; }
    o.x = x; o.y = y;
  },
  up(e) { if (e.pointerType === 'mouse') { if (e.button === 0) IN.fire = false; if (e.button === 2) IN.aim = false; document.querySelectorAll('#hud [data-b].on').forEach(b => b.classList.remove('on')); return; } const o = this.p.get(e.pointerId); if (!o) return; this.p.delete(e.pointerId); if (o.late && o.far < 12 && G.mode === 'play') { this.setBtn(o.late, true); IN.use = false; o.late.classList.remove('on'); } /* a quick tap on the aiming side is a jump, so there is still nothing to hit under that thumb */ if (o.look && !o.b && !(o.late && o.far < 12) && G.mode === 'play' && performance.now() - o.t < 240 && (o.tot || 0) < 15) IN.tap.jump = 1; if (o.b) this.setBtn(o.b, false); if (o.move) { this.st = null; IN.mx = IN.my = 0; this.home(); } },
  clear() { for (const o of this.p.values()) if (o.b) this.setBtn(o.b, false); this.p.clear(); this.st = null; IN.mx = IN.my = 0; IN.fire = IN.aim = IN.use = false; this.keys = {}; this.home(); },
  grab() { if (IN.touch || !matchMedia('(pointer:fine)').matches) return; el('hud').classList.add('keys'); try { const p = el('c').requestPointerLock(); this.drag = false; if (p && p.catch) p.catch(() => { this.drag = true; }); } catch (e) { this.drag = true; } },
  drop() { this.clear(); if (document.pointerLockElement) { this.quiet = true; document.exitPointerLock(); } },
  awake() { try { navigator.wakeLock && navigator.wakeLock.request('screen').catch(() => { }); } catch (e) { } },
  key(e, v) {
    const k = e.code; if (/^(Space|Arrow|Tab)/.test(k) && G.mode === 'play') e.preventDefault(); if (v && e.repeat) return; this.keys[k] = v; if (v) A.init();
    if (G.mode === 'pause' && v && (k === 'Escape' || k === 'KeyP')) return UI.play(); if (G.mode !== 'play') return; IN.touch = false; el('hud').classList.add('keys');
    const K2 = this.keys; IN.mx = (K2.KeyD || K2.ArrowRight ? 1 : 0) - (K2.KeyA || K2.ArrowLeft ? 1 : 0); IN.my = (K2.KeyW || K2.ArrowUp ? 1 : 0) - (K2.KeyS || K2.ArrowDown ? 1 : 0); if (k === 'KeyE') IN.use = v; if (!v) return;
    const t = { Space: 'jump', ShiftLeft: 'dash', KeyV: 'view', KeyE: 'use' }[k]; if (t) IN.tap[t] = 1; if (k === 'Escape' || k === 'KeyP') UI.pause(); if (k === 'KeyM' && !LINE.on) UI.map();
  },
  pad(dt) {
    const g = navigator.getGamepads ? [...navigator.getGamepads()].find(q => q && q.connected && q.mapping === 'standard') : null; if (!g) return; const B = i => g.buttons[i] && g.buttons[i].pressed, D = v => Math.abs(v) < .14 ? 0 : (Math.abs(v) - .14) / .86 * Math.sign(v), prev = this.pb || {}, now = {}; for (let i = 0; i < 16; i++) now[i] = B(i); const hit = i => now[i] && !prev[i]; this.pb = now; const ax = g.axes.map(D), any = ax.some(v => v) || Object.values(now).some(Boolean); if (any && !IN.pad) { IN.pad = true; IN.touch = false; el('hud').classList.add('keys'); } if (!IN.pad) return;
    if (G.mode === 'pause' && hit(9)) return UI.play(); if (G.mode !== 'play') { if (hit(0)) { const b = $('#menu .pk,#menu .btn.gold,#menu .btn.hot,#menu .card'); if (b) b.click(); } return; }
    IN.mx = ax[0]; IN.my = -ax[1]; IN.lx += ax[2] * Math.abs(ax[2]) * 3.4 * dt; IN.ly -= ax[3] * Math.abs(ax[3]) * 2.4 * dt; IN.fire = now[7]; if (hit(7)) IN.tap.fire = 1; IN.aim = now[6]; IN.use = now[2]; if (hit(2)) IN.tap.use = 1; if (hit(0)) IN.tap.jump = 1; if (hit(1)) IN.tap.dash = 1; if (hit(3)) IN.tap.swap = 1; if (hit(9)) UI.pause();
  }
};

/* title backdrop: a slow look round the Market Place, half the town still stopped */
function drawTitle() {
  R.reset(); const L = G.lv, t = G.time, [sx, sz] = L.def.stage; if (!TITLE.p) { TITLE.p = Array.from({ length: 9 }, (_, i) => ({ o: W.look(300 + i * 3 + TITLE.t), x: sx + 1.6 + (i % 3) * 2 + (i * .37 % 1), z: sz - 1 - (i / 3 | 0) * 2.6 - (i * .61 % 1), yaw: PI + ((i * .73) % 1 - .5) * 1.6, up: i % 3 === W.all() % 3 || i < W.all() / 2.6 })); }
  L.draw(t); drawPip(sx - .4, 1.5 + Math.sin(t * 1.4) * .08, sz + 2.2, PI + .3, 0, 1.4); drawHuman({ x: sx + 1.5, y: 0, z: sz + 2, yaw: PI + .35, s: 1, face: 'kai', mv: 0 }, settle(TITLE, POSE.idle(t), G.dt, 6), heroLook());
  for (const q of TITLE.p) drawHuman({ x: q.x, y: 0, z: q.z, yaw: q.yaw, s: q.o.s, face: q.o.f, mv: 0 }, q.up ? POSE.talk(t + q.x) : (q.f = q.f || POSE[q.x % 1 < .5 ? 'cross' : 'talk'](q.x * 9)), q.up ? q.o.L : W.stone(q.o));
  drawParts(G.dt); air({ x: sx, z: sz + 2 }); const cam = { x: sx - .4 + Math.sin(t * .13) * .5, y: 1.55, z: sz + 6.4, yaw: .12 + Math.sin(t * .13) * -.04, pitch: .12, roll: 0, fov: 1.05 }; R.render(cam, W.theme(), t, G.fx);
}
const TITLE = {};

let last = 0;
function frame(now) {
  requestAnimationFrame(frame); if (R.lost) return; const raw = Math.min(100, now - last); last = now; tick(Math.min(.05, raw / 1000)); 
  /* Auto graphics: if frames run late, give up a little sharpness, then reflections, then contact shadows; win sharpness back when there is room */
  if (G.mode === 'play' && raw < 100) { VIEW.avg = VIEW.avg * .96 + raw * .04; VIEW.seen = 1; if (++VIEW.n > 50 && SET.gfx === 3) { /* Ultra keeps every effect and only trades sharpness to hold 60 */ if (VIEW.avg > 19 && VIEW.q > .66) { VIEW.cap = Math.max(.65, VIEW.q - .04); VIEW.q = Math.max(.65, VIEW.q * .92); VIEW.n = -30; VIEW.avg = 16.7; VIEW.up = 0; size(); } else if (VIEW.avg < 17.3 && VIEW.q < 1) { /* win it back slowly, and now and then try for a little more */ VIEW.up++; if (VIEW.up > 2400) VIEW.cap = Math.min(1, VIEW.cap + .05); if (VIEW.up > 300 && VIEW.q < VIEW.cap) { VIEW.q = Math.min(VIEW.cap, VIEW.q + .04); VIEW.up = 0; VIEW.n = 0; size(); } } } else if (VIEW.n > 50 && SET.gfx === 0) { if (VIEW.avg > 18.6 && (VIEW.q > .5 || R.tier)) { VIEW.cap = Math.max(.5, VIEW.q - .04); if (VIEW.q > (R.tier === 2 ? .72 : R.tier ? .62 : .5)) VIEW.q = Math.max(.5, VIEW.q * .9); else if (R.tier) R.tier--; VIEW.n = -20; VIEW.avg = 16.7; VIEW.up = 0; size(); } else if (VIEW.avg < 17.2 && VIEW.q < VIEW.cap && ++VIEW.up > 300) { VIEW.q = Math.min(VIEW.cap, VIEW.q + .05); VIEW.up = 0; VIEW.n = 0; size(); } } }
}
function tick(dt) {
  INPUT.pad(dt); A.tick(false);
  if (G.mode === 'play') { if (dt > .026) { step(dt / 2); if (G.mode === 'play') step(dt / 2); } else step(dt); if (G.mode === 'play') { drawPlay(); UI.hud(dt); } }
  else if (G.mode === 'pause' || G.mode === 'pick') { G.dt = 0; if (!G.still) { drawPlay(); G.still = 1; } } else if (G.mode === 'title') { G.time += dt; G.dt = dt; drawTitle(); }
  if (G.mode !== 'pause' && G.mode !== 'pick') G.still = 0;
}

function boot() {
  const cv = el('c'); let ok = false; try { ok = R.init(cv); } catch (e) { console.error(e); } if (!ok) { el('load').children[1].textContent = 'This game needs WebGL 2. Try Safari on iOS 18 or later.'; return; }
  SAVE.load(); el('stage').classList.toggle('lefty', !!SET.lefty); R.atlas(buildAtlas()); buildMeshes(); layout();
  addEventListener('resize', turned); addEventListener('orientationchange', turned); if (document.fonts) document.fonts.ready.then(() => UI.fit()); if (window.visualViewport) visualViewport.addEventListener('resize', layout);
  const s = el('stage'); s.addEventListener('pointerdown', e => INPUT.down(e)); addEventListener('pointermove', e => INPUT.move(e)); for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => INPUT.up(e));
  for (const n of ['contextmenu', 'gesturestart', 'dblclick', 'selectstart']) document.addEventListener(n, e => e.preventDefault()); document.addEventListener('touchmove', e => { if (!e.target.closest('input')) e.preventDefault(); }, { passive: false }); for (const n of ['touchend', 'pointerup', 'click', 'keydown']) addEventListener(n, () => A.wake(), { capture: true, passive: true });
  /* stops Safari's edge-swipe-back stealing the movement thumb */
  s.addEventListener('touchstart', e => { if (G.mode === 'play') e.preventDefault(); }, { passive: false });
  addEventListener('keydown', e => INPUT.key(e, true)); addEventListener('keyup', e => INPUT.key(e, false));
  document.addEventListener('pointerlockchange', () => { if (!document.pointerLockElement) { if (INPUT.quiet) INPUT.quiet = false; else if (!INPUT.drag) UI.pause(); } }); document.addEventListener('visibilitychange', () => { if (document.hidden) { UI.pause(); INPUT.clear(); A.sleep(); } else if (A.cx) A.init(); }); addEventListener('blur', () => INPUT.clear());
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); R.lost = true; }); cv.addEventListener('webglcontextrestored', () => location.reload());
  UI.title(); el('load').classList.add('off'); setTimeout(() => el('load').remove(), 500); if (!window.__manual) requestAnimationFrame(t => { last = t; frame(t); });
  if ('serviceWorker' in navigator && /github\.io$/.test(location.hostname)) navigator.serviceWorker.register('sw.js').catch(() => { });
}
/* the sound words are painted once, so give the lettering font a moment to arrive */
(document.fonts && document.fonts.load ? Promise.race([document.fonts.load("90px 'Dela Gothic One'"), new Promise(r => setTimeout(r, 1800))]) : Promise.resolve()).then(() => setTimeout(boot, 30), () => setTimeout(boot, 30));
