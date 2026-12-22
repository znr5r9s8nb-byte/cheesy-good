/* Aurabreak – the story, staged with the game's own characters and sets.
   Positions are metres from each level's stage mark. a: {who: [x, z, yaw in degrees, pose, height]}
   c: camera [x, y, z, look-at x, y, z]; c2: where it drifts to. */
'use strict';
const WHO = { kai: ['Kai', '#ff3348', { f: 205, w: 'square' }], ren: ['Ren', '#c8ccd8', { f: 210, w: 'square', g: .045 }], nana: ['Nana Boom', '#f5d90a', { f: 330, w: 'triangle', g: .12 }], pip: ['Pip', '#7dfff0', { f: 720, w: 'sine', g: .09 }], brack: ['General Brack', '#ff7a4a', { f: 92, w: 'sawtooth', g: .08 }], static: ['Madame Static', '#ff7ac8', { f: 410, w: 'sawtooth', g: .04 }], nox: ['Emperor Nox', '#b98aff', { f: 128, w: 'sawtooth', g: .07 }], nox2: ['Emperor Nox', '#ff8a5a', { f: 110, w: 'sawtooth', g: .08 }] };
const SCENES = {
  intro0: { lv: 0, music: 'calm', shots: [
    { c: [0, 3, 6, -14, 16, -26], c2: [0, 2.4, 6, -6, 6, -26], f: 1.1, a: {}, say: 'The night the black comet came back, nobody in Thunder Peak screamed. They just stopped.', d: 4.4 },
    { a: { kai: [-.7, 0, 160, 'idle'], nana: [.9, .2, 172, 'talk'], pip: [1.7, -.6, 178] }, c: [2.6, 1.2, 4.6, .1, 1.25, 0], c2: [1.2, 1.3, 4.2, .1, 1.25, 0], f: .8, who: 'nana', say: 'Get behind me, Kai. Don’t look at the sky.' },
    { c: [-.2, 1.62, 1.55, -.72, 1.66, 0], c2: [-.35, 1.62, 1.35, -.72, 1.66, 0], f: .72, who: 'kai', act: { kai: 'talk' }, say: 'Too late. Where’s my brother?' },
    { a: { nox: [0, -6, 180, 'float', 1.6] }, c: [0, .7, .2, 0, 3.7, -6], c2: [0, .6, -1, 0, 3.6, -6], f: .85, who: 'nox', music: 'villain', aura: ['nox', '#a45aff'], fx: { speed: .5 }, say: 'I am Nox. I have taken your fire. What is left of you will kneel.' },
    { a: { h1: [-3, -3, 170], renH: [-1.1, -1.4, 176, 'husk'], h3: [1.6, -3.4, 195], h4: [3.6, -5, 200], pip: [.3, 1, 172, 'idle', .1] }, c: [.7, 1.9, 3.6, .2, 1.2, -3], c2: [.5, 1.7, 2.6, .2, 1.2, -3], f: .95, who: 'pip', say: 'One hundred and twelve life signs. Three awake. Kai… Ren isn’t one of the three.' },
    { a: { nana: [0, 0, 168, 'talk'], h1: [-2.2, -3.4, 170], h2: [1.9, -4, 190] }, c: [.5, 1.05, 1.5, 0, 1.12, 0], c2: [.35, 1.05, 1.3, 0, 1.12, 0], f: .75, who: 'nana', music: 'calm', say: 'Husks. Hollowed out, still breathing. Break the shadow and they come back.' },
    { a: { nana: [.75, 0, 235, 'point'], kai: [-.7, 0, 125, 'aim'] }, gun: { kai: 'pop' }, c: [0, 1.5, 3.1, 0, 1.25, 0], c2: [.4, 1.4, 2.7, 0, 1.25, 0], f: .85, who: 'kai', say: 'And if I miss?' },
    { a: { nana: [.75, 0, 158, 'talk'] }, c: [1.4, 1.2, 1.7, .75, 1.1, 0], f: .7, who: 'nana', say: 'Then you join them. So don’t.' },
    { a: { kai: [0, 0, 180, 'power'] }, c: [.9, .5, 2.6, 0, 1.45, 0], c2: [.4, .4, 1.9, 0, 1.5, 0], f: .85, who: 'kai', music: 'battle0', aura: ['kai', '#3a6cff'], fx: { speed: 1, impact: 1, shake: .5 }, say: 'You took my brother. I’m taking everything.' } ] },
  boss0: { lv: 0, music: 'villain', shots: [
    { a: { brack: [0, -3, 180, 'cross'] }, c: [1.4, .5, 2.4, 0, 2.5, -3], c2: [.7, .6, 1.6, 0, 2.5, -3], f: .9, who: 'brack', fx: { shake: .5 }, say: 'A whole village, and only one of you has teeth. I’m Brack. I pull teeth.' },
    { a: { kai: [0, 0, 214, 'fight'] }, c: [-.7, 1.55, 1.6, 0, 1.6, 0], f: .75, who: 'kai', say: 'Start with mine.' },
    { a: { brack: [0, -3, 200, 'power'] }, c: [-1.6, .5, 1, 0, 2.6, -3], f: .95, who: 'nana', aura: ['brack', '#ff2f45'], fx: { speed: .8, shake: .4 }, say: 'Dash through his shockwave. Make him charge a wall, and he’s yours.' } ] },
  out0: { lv: 0, music: 'calm', shots: [
    { a: { brack: [0, -1, 180, 'kneel'], kai: [-1.7, .6, 100, 'idle'], nana: [1.7, .3, 230, 'idle'] }, c: [.4, 1.4, 4.4, 0, 1.4, -.6], c2: [.1, 1.5, 3.8, 0, 1.4, -.6], f: .85, who: 'brack', say: 'That voice in my head. It’s gone. What… what did he make me do?' },
    { a: { kai: [-1.7, .6, 150, 'talk'] }, c: [-1.2, 1.6, 2.1, -1.7, 1.6, .6], f: .75, who: 'kai', say: 'Hate yourself later. Where is Nox?' },
    { a: { brack: [0, -1, 165, 'talk'] }, c: [.9, 2.3, 2.1, 0, 2.55, -1], f: .8, who: 'brack', say: 'Ask Static. Neon Harbour. She sings, and cities stop moving.' },
    { a: { brack: [-.3, -1.6, 160, 'idle'], nana: [1.5, .3, 215, 'talk'] }, c: [.9, 1.1, 2.9, .8, 1.45, 0], f: .85, who: 'nana', say: 'On your feet. You’ve got a village to answer to.' } ] },
  intro1: { lv: 1, music: 'villain', shots: [
    { c: [-1, 1.6, 9, 4, 12, -30], c2: [1, 1.8, 7, 2, 8, -30], f: 1.1, a: {}, say: 'Neon Harbour. Four million people, standing in the rain. Not one of them blinking.', d: 4 },
    { a: { kai: [-.9, 1, 180, 'idle'], nana: [.7, 1.2, 180, 'idle'], pip: [1.7, .6, 180] }, c: [-2.4, 1.5, 4.6, 0, 1.3, 1], c2: [-1.2, 1.5, 4.3, 0, 1.3, 1], f: .85, who: 'pip', say: 'Correction. Some of them are blinking. They are blinking at us.' },
    { a: { static: [0, -4, 180, 'laugh', .8] }, c: [.9, .8, -1, 0, 2.5, -4], c2: [.2, 1, -1.6, 0, 2.6, -4], f: .85, who: 'static', aura: ['static', '#fff04a'], fx: { speed: .6 }, say: 'This is Static, all night, forever. Stand still and let me in.' },
    { a: { kai: [0, 0, 172, 'fight'] }, c: [.7, 1.55, 1.5, 0, 1.62, 0], f: .75, who: 'kai', music: 'battle1', fx: { speed: .4 }, say: 'I’d rather pull the plug.' } ] },
  boss1: { lv: 1, music: 'villain', shots: [
    { a: { static: [0, -3, 180, 'cheer', .5] }, c: [-.9, 1, .4, 0, 2.1, -3], c2: [-.3, 1.2, -.2, 0, 2.2, -3], f: .85, who: 'static', aura: ['static', '#fff04a'], fx: { speed: .5 }, say: 'Every scream in this city is mine. I’ve saved a slot for yours.' },
    { a: { pip: [0, 0, 180] }, c: [.3, 1.5, 1.4, 0, 1.4, 0], f: .75, who: 'pip', say: 'Red circles mean lightning. Move or burn. Her orbs break if you shoot them.' } ] },
  out1: { lv: 1, music: 'calm', shots: [
    { a: { static: [0, -.6, 180, 'kneel'], kai: [-1.5, .4, 115, 'cross'] }, c: [.9, 1.2, 2.8, -.2, 1.1, -.3], c2: [.6, 1.2, 2.4, -.2, 1.1, -.3], f: .8, who: 'static', say: 'Silence. I’d forgotten it. He’s in the Citadel… and he knows you’re coming.' },
    { a: { nana: [.6, .4, 200, 'talk'], kai: [-.6, .4, 168, 'idle'] }, c: [.9, 1.05, 2.2, .5, 1.1, .4], f: .78, who: 'nana', say: 'Good. Let him sweat.' },
    { c: [-.4, 1.65, 1.9, -.6, 1.64, .4], f: .7, who: 'kai', say: 'He said your name, Nana. How does he know your name?' },
    { c: [.8, 1, 1.7, .6, 1.12, .4], f: .7, who: 'nana', say: 'Because I’m the one who let him live.' } ] },
  intro2: { lv: 2, music: 'villain', shots: [
    { c: [2, 2, 9, 6, 16, -30], c2: [0, 2.2, 7, 3, 12, -30], f: 1.15, a: {}, say: 'The Comet Citadel. Ninety-nine years of stolen fire, and one way in.', d: 4 },
    { a: { nox: [0, -3.4, 180, 'cross', .3] }, c: [.9, .7, 1, 0, 2.2, -3.4], c2: [.3, .8, .3, 0, 2.3, -3.4], f: .8, who: 'nox', aura: ['nox', '#a45aff'], say: 'Boom. You got old. I got hungry.' },
    { a: { nana: [.6, 0, 166, 'cross'], kai: [-.7, .1, 165, 'idle'] }, c: [.95, .95, 1.6, .6, 1.12, 0], f: .75, who: 'nana', say: 'I spared you once, Nox. Worst thing I ever did.' },
    { c: [-.3, 1.62, 1.6, -.7, 1.64, .1], f: .72, who: 'kai', say: 'You should have told me. We talk about that after.' },
    { a: { nox: [0, -3.4, 180, 'power', .3] }, c: [-1.2, .5, .4, 0, 2.2, -3.4], c2: [-.7, .5, -.2, 0, 2.3, -3.4], f: .9, who: 'nox', aura: ['nox', '#a45aff'], fx: { speed: 1, shake: .5 }, music: 'battle2', say: 'There is no after. Open the rifts.' } ] },
  boss2: { lv: 2, music: 'villain', shots: [
    { a: { nox: [0, -3, 180, 'float'] }, c: [0, .6, .8, 0, 2.3, -3], c2: [0, .8, 0, 0, 2.4, -3], f: .85, who: 'nox', aura: ['nox', '#a45aff'], fx: { speed: .5 }, say: 'Your brother’s fire burned the longest. He kept saying your name.' },
    { a: { kai: [0, 0, 175, 'fight'] }, c: [.6, 1.5, 1.5, 0, 1.62, 0], f: .75, who: 'kai', say: 'Say that again. Slowly.' },
    { a: { kai: [0, 0, 180, 'power'] }, c: [0, .5, 2.3, 0, 1.5, 0], c2: [0, .4, 1.7, 0, 1.55, 0], f: .85, who: 'kai', aura: ['kai', '#3a6cff'], fx: { speed: 1, impact: 1, shake: .6 }, say: 'I want to remember this.' } ] },
  out2: { lv: 2, music: 'calm', shots: [
    { a: { nox: [0, -1.4, 180, 'kneel'], kai: [0, 1.6, 0, 'idle'] }, c: [1.9, 1.5, 3.6, 0, 1.2, -.8], c2: [1.4, 1.6, 3.2, 0, 1.2, -.8], f: .85, who: 'nox', say: 'It’s so quiet. Is this what you feel? All the time?' },
    { a: { kai: [-.7, 0, 160, 'idle'], pip: [.2, -.4, 180], nana: [1, 0, 176, 'idle'] }, c: [.2, 1.5, 3.4, .1, 1.3, 0], c2: [.1, 1.5, 3, .1, 1.3, 0], f: .8, who: 'pip', music: 'calm', say: 'Vael is leaving. They’re waking up, all of them. Kai… behind you.' },
    { c: [-.3, 1.62, 1.6, -.7, 1.64, 0], f: .72, who: 'kai', act: { kai: 'talk' }, say: '…Ren?' },
    { a: { ren: [.9, 0, 172, 'talk'] }, c: [1.1, 1.72, 1.6, .9, 1.74, 0], f: .72, who: 'ren', say: 'You look terrible. What did I miss?' },
    { a: { kai: [-.9, .3, 180, 'cross'], ren: [.35, .2, 180, 'cross'], nana: [-2.1, .6, 172, 'idle'], brack: [2.5, -.9, 188, 'cross'], static: [1.4, 0, 184, 'cross'], pip: [-2.9, .2, 170] }, c: [.4, 1.2, 6, .5, 1.6, 0], c2: [.4, 1.4, 5, .5, 1.6, 0], f: .85, music: 'battle0', fx: { impact: 1 }, say: 'Ninety-nine years until it comes back. This time, they’ll be ready.', d: 6 } ] }
};
const CUT = {
  play(key, done) {
    const S = SCENES[key]; this.S = S; this.done = done; this.i = -1; this.cast = {}; this.key = key; if (!G.lv || G.lvi !== S.lv) { G.lv = new Level(S.lv); G.lvi = S.lv; } G.lvUsed = false; if (key.startsWith('boss')) G.lvUsed = true;
    this.hl = [0, 1, 2, 3].map(() => huskLook('husk', S.lv)); G.mode = 'cut'; G.parts = []; G.fx = { fade: 0, speed: 0, impact: 0 }; A.music(S.music); UI.cutShow(true); this.next();
  },
  next() {
    this.i++; const s = this.S.shots[this.i]; if (!s) return this.end(); this.s = s; this.t = 0; this.n = 0; this.gun = s.gun || null; if (s.a) { this.cast = s.a; for (const k in POSED) delete POSED[k]; } /* a new set-up is a hard cut: no easing from the last pose */
    this.len = s.d || Math.max(2.5, s.say.length * .058 + 1.5); if (s.music) A.music(s.music); if (s.fx && s.fx.impact) { shock(.09); A.play('blast'); } if (s.fx && s.fx.shake) G.shake = s.fx.shake * 1.5; if (s.aura) A.play('charge', 1); UI.cutLine(s.who ? WHO[s.who] : null, s.say);
  },
  tap() { if (this.n < this.s.say.length) { this.n = this.s.say.length; UI.cutType(this.n); this.t = Math.max(this.t, this.len - 2); } else this.next(); },
  end() { const d = this.done; if (!d) return; this.done = null; UI.cutShow(false); G.fx = { fade: 1, speed: 0, impact: 0, hurt: 0, slow: 0 }; G.shake = 0; G.parts = []; d(); },
  step(dt) {
    const s = this.s; G.time += dt; G.dt = dt; this.t += dt; if (G.fx.impact > 0) { G.impactT -= dt; if (G.impactT <= 0) G.fx.impact = 0; } G.fx.fade = Math.min(1, (G.fx.fade ?? 1) + dt * 3); G.fx.speed = damp(G.fx.speed || 0, s.fx && s.fx.speed || 0, 9, dt); G.fx.line = s.aura ? C(s.aura[1]) : [1, 1, 1]; G.shake = damp(G.shake, s.fx && s.fx.shake ? s.fx.shake * .3 : 0, 5, dt);
    const n = Math.min(s.say.length, this.t * 46 | 0); if (n > this.n) { if (s.who && n % 3 === 0 && /\w/.test(s.say[n - 1])) A.play('talk', WHO[s.who][2]); this.n = n; UI.cutType(n); } this.talk = this.n < s.say.length; if (this.t > this.len + .4) this.next();
  },
  draw() {
    const s = this.s, [sx, sz] = LEVELS[this.S.lv].stage, u = ease(clamp(this.t / (this.len + .5), 0, 1)), a = s.c, b = s.c2 || a, v = a.map((q, i) => lerp(q, b[i], u)); R.reset(); G.lv.draw(G.time);
    const dx = v[3] - v[0], dy = v[4] - v[1], dz = v[5] - v[2], j = G.shake * .03, t = G.time * 40, cam = { x: sx + v[0], y: v[1], z: sz + v[2], yaw: Math.atan2(dx, -dz) + Math.sin(t) * j, pitch: Math.atan2(dy, Math.hypot(dx, dz)) + Math.sin(t * 1.3) * j, roll: s.fx && s.fx.speed > .7 ? .08 : 0, fov: s.f };
    let hi = 0; for (const k in this.cast) { const q = this.cast[k]; if (!q) continue; const act = s.act && s.act[k] || q[3], yaw = q[2] * PI / 180, x = sx + q[0], z = sz + q[1], y = q[4] || 0;
      if (k[0] === 'h' && k.length === 2) { const ph = G.time * 4 + hi * 1.7; drawHuman({ x, y: 0, z: z + this.t * .22, yaw, s: 1, face: hi % 2 ? 'husk2' : 'husk1', mv: 1 }, walkPose(ph, .7, 'z'), this.hl[hi++ % 4]); continue; }
      const J = drawActor(k, x, y, z, yaw, act, G.time + k.length, s.who === k && this.talk); if (this.gun && this.gun[k] && J) R.draw('g_' + this.gun[k], X(J.hR, 0, -.1, -.02, PI / -2, 0, 0, 1.2), [1, 1, 1], -1);
      if (s.aura && s.aura[0] === k) { const c = C(s.aura[1]), h = SIZE[k] || 1; for (let i = 0; i < 4; i++) { const an = i * 1.7 + G.time; R.P('glow', x + Math.sin(an) * .3 * h, y + 1.25 * h, z - Math.cos(yaw) * -.55 * h + Math.cos(an) * .1, 1.75 * h * (1 - i * .1), 0, i * .31, 0, 10, c, .5); } R.light(x, y + 1.4, z + .9, 5, c); if (Math.random() < .5) part({ x: x + rnd(-1, 1), y: .1, z: z + rnd(-1, 1), vy: rnd(2, 5), s0: rnd(.05, .12), l: .8, ty: 1, spin: 3, c }); } }
    drawParts(G.dt); air(cam); if (this.S.lv === 1) rain(cam); lamps(cam); { const w = s.who && this.cast[s.who], q = w ? Math.hypot(sx + w[0] - cam.x, sz + w[1] - cam.z) : 0; G.fx.dof = w && q < 6 ? q : 0; } R.render(cam, G.lv.th, G.time, G.fx);
  }
};
