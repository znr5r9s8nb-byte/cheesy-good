/* Time Forgot – touches, screen handling, frame loop. */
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
  home() { },
  setBtn(b, v) { const k = b.dataset.b; b.classList.toggle('on', v); if (k === 'fire') { IN.fire = v; if (v) IN.tap.fire = 1; } else if (k === 'use') { IN.use = v; if (v) IN.tap.use = 1; } else if (v) { if (k === 'pause') UI.pause(); else if (k === 'swap' && P.guns.length < 2) IN.tap.reload = 1; else IN.tap[k] = 1; } },
  down(e) {
    if (e.pointerType !== 'mouse') { IN.touch = true; IN.pad = false; el('hud').classList.remove('keys'); }
    if (G.mode === 'cut') { if (!e.target.closest('#skip')) CUT.tap(); return; } if (G.mode !== 'play') return; e.preventDefault(); NIGHT.down(e, this);
  },
  move(e) { if (G.mode === 'play') NIGHT.move(e, this); },
  up(e) { NIGHT.up(e, this); },
  clear() { for (const o of this.p.values()) if (o.b) this.setBtn(o.b, false); this.p.clear(); this.st = null; NIGHT.hold = null; NIGHT.duckId = null; NIGHT.keyDuck = 0; IN.mx = IN.my = 0; IN.fire = IN.aim = IN.use = false; this.keys = {}; this.home(); },
  grab() { }, drop() { this.clear(); },
  awake() { try { navigator.wakeLock && navigator.wakeLock.request('screen').catch(() => { }); } catch (e) { } },
  key(e, v) {
    const k = e.code; if (/^(Space|Arrow|Tab)/.test(k) && G.mode === 'play') e.preventDefault(); if (v && e.repeat) return; if (v) A.init();
    if (G.mode === 'cut' && v) { if (k === 'Escape' || k === 'Tab') CUT.end(); else if (k === 'Space' || k === 'Enter') CUT.tap(); return; } if (G.mode === 'pause' && v && (k === 'Escape' || k === 'KeyP')) return UI.play(); if (G.mode === 'play' && v && (k === 'Escape' || k === 'KeyP')) UI.pause();
  }
};

/* title backdrop: the Market Place with the rain hanging in it */
function drawTitle() {
  R.reset(); const L = G.lv, t = G.time; L.draw(t); const o = TITLE.o = TITLE.o || (() => { const a = SL(716, 338), b = SL(792, 322); return { x: a[0], z: a[1], y: Math.atan2(b[0] - a[0], -(b[1] - a[1])) - .1 }; })(), at = (x, z) => [o.x + Math.cos(o.y) * x - Math.sin(o.y) * z, o.z + Math.sin(o.y) * x + Math.cos(o.y) * z], put = (k, x, y, z, a, act) => { const p = at(x, z); return drawActor(k, p[0], y, p[1], o.y + a, act, t, false); };
  put('kai', 1.5, 0, -2.6, PI + .35, 'aim'); put('pip', .72, .25, -2.2, PI + .2, 'idle'); TITLE.h = TITLE.h || ['knight', 'lamp', 'husk', 'warden', 'husk', 'runner', 'husk'].map(k => huskLook(k, 5)); TITLE.h.forEach((l, i) => { const p = at(-4.6 + i * 1.75, -10.5 - (i * 7 % 4) * 1.7); drawHuman({ x: p[0], y: 0, z: p[1], yaw: o.y + PI, s: 1, face: i % 2 ? 'husk1' : 'husk2', mv: 0 }, walkPose(1.3 + i * 1.9, .5, 'z', { S: .5, gait: { limp: i % 3 ? 0 : .7, hunch: (i * .37) % 1, arm: i % 2 ? .9 : .2, tilt: Math.sin(i * 5) * .25, sway: 1 } }), l); });
  const c = at(.1 + Math.sin(t * .17) * .4, 1.4), cam = { x: c[0], y: 1.25, z: c[1], yaw: o.y + Math.sin(t * .17) * -.05, pitch: .16, roll: -.02, fov: .98 }; const k = at(1.2, -.4); R.light(k[0], 2.4, k[1], 7, [.8, .72, .66]); drawParts(G.dt); air(cam); NIGHT.weather(cam); lamps(cam); R.render(cam, TOWN.bolt(L), t, G.fx);
}
const TITLE = {};

let last = 0;
function frame(now) {
  requestAnimationFrame(frame); if (R.lost) return; const raw = Math.min(100, now - last); last = now; tick(Math.min(.05, raw / 1000)); 
  /* Auto graphics: if frames run late, give up a little sharpness, then reflections, then contact shadows; win sharpness back when there is room */
  if (G.mode === 'play' && raw < 100) { VIEW.avg = VIEW.avg * .96 + raw * .04; VIEW.seen = 1; if (++VIEW.n > 50 && SET.gfx === 3) { /* Ultra keeps every effect and only trades sharpness to hold 60 */ if (VIEW.avg > 19 && VIEW.q > .66) { VIEW.cap = Math.max(.65, VIEW.q - .04); VIEW.q = Math.max(.65, VIEW.q * .92); VIEW.n = -30; VIEW.avg = 16.7; VIEW.up = 0; size(); } else if (VIEW.avg < 17.3 && VIEW.q < 1) { /* win it back slowly, and now and then try for a little more */ VIEW.up++; if (VIEW.up > 2400) VIEW.cap = Math.min(1, VIEW.cap + .05); if (VIEW.up > 300 && VIEW.q < VIEW.cap) { VIEW.q = Math.min(VIEW.cap, VIEW.q + .04); VIEW.up = 0; VIEW.n = 0; size(); } } } else if (VIEW.n > 50 && SET.gfx === 0) { if (VIEW.avg > 18.6 && (VIEW.q > .5 || R.tier)) { VIEW.cap = Math.max(.5, VIEW.q - .04); if (VIEW.q > (R.tier === 2 ? .72 : R.tier ? .62 : .5)) VIEW.q = Math.max(.5, VIEW.q * .9); else if (R.tier) R.tier--; VIEW.n = -20; VIEW.avg = 16.7; VIEW.up = 0; size(); } else if (VIEW.avg < 17.2 && VIEW.q < VIEW.cap && ++VIEW.up > 300) { VIEW.q = Math.min(VIEW.cap, VIEW.q + .05); VIEW.up = 0; VIEW.n = 0; size(); } } }
}
function tick(dt) {
  A.tick(G.state === 'inter' && G.mode === 'play' && !G.boss);
  if (G.mode === 'play') { if (dt > .026) { step(dt / 2); if (G.mode === 'play') step(dt / 2); } else step(dt); if (G.mode === 'play' || G.mode === 'cont' || G.mode === 'over') { drawPlay(); UI.hud(); } }
  else if (G.mode === 'cont') { G.time += dt * .1; G.dt = 0; drawPlay(); UI.contTick(dt); } else if (G.mode === 'over') { G.time += dt; G.dt = dt; NIGHT.fall += NIGHT.flow * dt * 9; if (G.lv) drawPlay(); }
  else if (G.mode === 'pause') { G.dt = 0; if (!G.still) { drawPlay(); G.still = 1; } } else if (G.mode === 'cut') { CUT.step(dt); if (G.mode === 'cut') CUT.draw(); } else if (G.mode === 'title') { G.time += dt; G.dt = dt; drawTitle(); }
  if (G.mode !== 'pause') G.still = 0;
}

function boot() {
  const cv = el('c'); let ok = false; try { ok = R.init(cv); } catch (e) { console.error(e); } if (!ok) { el('load').children[1].textContent = 'This game needs WebGL 2. Try Safari on iOS 18 or later.'; return; }
  SAVE.load(); el('stage').classList.toggle('lefty', !!SET.lefty); R.atlas(buildAtlas()); buildMeshes(); FOE.meshes(); layout();
  addEventListener('resize', turned); addEventListener('orientationchange', turned); if (document.fonts) document.fonts.ready.then(() => UI.fit()); if (window.visualViewport) visualViewport.addEventListener('resize', layout);
  const s = el('stage'); s.addEventListener('pointerdown', e => INPUT.down(e)); addEventListener('pointermove', e => INPUT.move(e)); for (const n of ['pointerup', 'pointercancel']) addEventListener(n, e => INPUT.up(e));
  for (const n of ['contextmenu', 'gesturestart', 'dblclick', 'selectstart']) document.addEventListener(n, e => e.preventDefault()); document.addEventListener('touchmove', e => { if (!e.target.closest('input')) e.preventDefault(); }, { passive: false }); for (const n of ['touchend', 'pointerup', 'click', 'keydown']) addEventListener(n, () => A.wake(), { capture: true, passive: true });
  /* stops Safari's edge-swipe-back stealing the movement thumb */
  s.addEventListener('touchstart', e => { if ((G.mode === 'play' || G.mode === 'cut') && !e.target.closest('#skip')) e.preventDefault(); }, { passive: false });
  addEventListener('keydown', e => INPUT.key(e, true)); addEventListener('keyup', e => INPUT.key(e, false)); el('skip').addEventListener('click', () => CUT.end());
  document.addEventListener('visibilitychange', () => { if (document.hidden) { UI.pause(); INPUT.clear(); A.sleep(); } else if (A.cx) A.init(); }); addEventListener('blur', () => INPUT.clear());
  cv.addEventListener('webglcontextlost', e => { e.preventDefault(); R.lost = true; }); cv.addEventListener('webglcontextrestored', () => location.reload());
  UI.title(); el('load').classList.add('off'); setTimeout(() => el('load').remove(), 500); if (!window.__manual) requestAnimationFrame(t => { last = t; frame(t); });
  if ('serviceWorker' in navigator && /github\.io$/.test(location.hostname)) navigator.serviceWorker.register('sw.js').catch(() => { });
}
/* the sound words are painted once, so give the lettering font a moment to arrive */
(document.fonts && document.fonts.load ? Promise.race([document.fonts.load("90px 'Dela Gothic One'"), new Promise(r => setTimeout(r, 1800))]) : Promise.resolve()).then(() => setTimeout(boot, 30), () => setTimeout(boot, 30));
