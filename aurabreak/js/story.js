/* Time Forgot – the story, staged with the game's own characters and sets.
   A medieval market opened and closed by the bell. The bell never rang, so the market never closed.
   Positions are metres from each town's stage mark. a: {who: [x, z, yaw in degrees, pose, height]}; h1, h2... are the dead,
   with a type in place of a pose. c: camera [x, y, z, look-at x, y, z]; c2: where it drifts to.
   True: Sleaford's market was granted in 1154-65 and Loughborough's charter is from 1221; lightning hit the spire of St Denys'
   in 1884 and Taylor's of Loughborough rehung the bells in 1886; Luddites broke 55 lace frames in Loughborough on 28 June 1816.
   Everyone who speaks is made up. */
'use strict';
const WHO = { kai: ['Kai', '#ff3348', { f: 205, w: 'square' }], nana: ['Nan', '#f5d90a', { f: 300, w: 'triangle', g: .12 }], pip: ['Wick', '#ffb347', { f: 620, w: 'sine', g: .09 }], ada: ['Ada', '#7de0d0', { f: 390, w: 'triangle', g: .1 }], toll: ['The Tollkeeper', '#e0b04a', { f: 96, w: 'sawtooth', g: .07 }], ludd: ['General Ludd', '#ff8a3a', { f: 78, w: 'sawtooth', g: .09 }] };
const SCENES = {
  /* ---------- Sleaford: Closing time ---------- */
  intro3: { lv: 3, music: 'calm', shots: [
    { c: [0, 1.5, 11, 0, 15, -16], c2: [0, 2, 8, 0, 11, -16], f: 1.15, a: {}, say: 'Sleaford has had a market since the twelfth century. Every one of them ended the same way.', d: 5 },
    { c: [2.2, 8, -4, 1, 12.6, -16], c2: [1.6, 9, -6, 1, 13, -16], f: .95, a: {}, say: 'Somebody rang the bell, and everybody went home.', d: 4 },
    { c: [-3, 1.4, 9, 1, 20, -20], c2: [-3, 1.5, 8.4, 1, 20, -20], f: 1.35, a: {}, fx: { bolt: 1, shake: .5 }, snd: 'boom', say: 'Tonight, at three minutes to midnight, lightning hit the spire. The clock stopped. The bell never rang.', d: 5.4 },
    { a: { h1: [-2.6, -8, 172, 'knight'], h2: [-.2, -9.4, 180, 'lamp'], h3: [2.2, -8.2, 188, 'husk'], h4: [4.4, -9, 192, 'warden'], h5: [-4.8, -9.6, 168, 'husk'] }, c: [.6, 1.1, -1.4, .2, 1.3, -9], c2: [.4, 1.2, -2.6, .2, 1.3, -9], f: .9, music: 'villain', say: 'So the market never closed.', d: 3.8 },
    { a: { kai: [-.75, 0, 168, 'idle'], nana: [.75, .1, 190, 'talk'], pip: [1.75, -.3, 184, 'idle', -.1] }, c: [2, 1.25, 4.2, .2, 1.2, 0], c2: [1, 1.3, 3.8, .2, 1.2, 0], f: .8, who: 'nana', music: 'calm', say: 'Fifty years I’ve had a stall on this square. I know everybody who’s ever stood here. Including that lot.' },
    { c: [-.3, 1.62, 1.6, -.75, 1.62, 0], f: .72, who: 'kai', act: { kai: 'talk' }, say: 'Nan. That one’s got a sword.' },
    { c: [1.2, 1.1, 1.6, .75, .98, .1], f: .74, who: 'nana', say: 'He’ll want eels. They always wanted eels.' },
    { a: { pip: [0, 0, 180, 'idle', 0], kai: [-1.1, .4, 150, 'idle'] }, c: [.4, 1.35, 1.9, 0, 1.12, 0], f: .75, who: 'pip', say: 'Every market this town ever held, all open at once. Don’t follow me, by the way. Nobody ever listens to that part.' },
    { a: { toll: [0, -6, 180, 'float', 1.2] }, c: [.3, 1.4, -2.2, 0, 3.05, -6], c2: [.1, 1.6, -3, 0, 3.15, -6], f: .85, who: 'toll', music: 'villain', aura: ['toll', '#e0a030'], fx: { speed: .4 }, say: 'A charter is a bargain. You may trade here for ever. And whoever you forget belongs to me.' },
    { a: { kai: [-.7, 0, 160, 'idle'], nana: [.7, .1, 200, 'talk'] }, c: [.1, 1.3, 2.9, 0, 1.2, 0], c2: [.1, 1.3, 2.6, 0, 1.2, 0], f: .8, who: 'nana', music: 'calm', say: 'That’s the Tollkeeper. He signed the charter underneath the king. In smaller writing.' },
    { c: [-.35, 1.6, 1.5, -.7, 1.62, 0], f: .72, who: 'kai', act: { kai: 'talk' }, say: 'So how do you shut a market?' },
    { c: [1.1, 1.1, 1.5, .7, 1.08, .1], f: .74, who: 'nana', say: 'Same as always. You ring the bell. Trouble is, it’s up there, and they’re in the way.' },
    { a: { kai: [0, 0, 180, 'fight'] }, c: [.9, .6, 2.5, 0, 1.45, 0], c2: [.4, .5, 1.9, 0, 1.5, 0], f: .85, who: 'kai', music: 'battle3', fx: { speed: 1, impact: 1, shake: .5 }, say: 'Then we’d better clear the square.' } ] },
  boss3: { lv: 3, music: 'villain', shots: [
    { a: { nana: [.6, 0, 200, 'talk'], kai: [-.7, 0, 165, 'idle'] }, c: [1.3, 1.1, 2.2, .3, 1.15, 0], c2: [1, 1.1, 2, .3, 1.15, 0], f: .76, who: 'nana', say: 'They used to bait bulls for sport in towns like this. A ring, some dogs, a crowd. It’s still there on a pub sign.' },
    { a: { bull: [0, -4, 180, 'power'] }, c: [1.4, .5, .4, 0, 2.3, -4], c2: [.7, .6, -.6, 0, 2.4, -4], f: .9, who: 'pip', aura: ['bull', '#ff2f25'], fx: { speed: .6, shake: .6 }, snd: 'roar', say: 'One of them remembers.' },
    { a: { kai: [-.6, 0, 158, 'fight'], nana: [.75, .1, 215, 'point'] }, c: [.2, 1.4, 2.4, 0, 1.3, 0], f: .8, who: 'nana', say: 'Stand in front of a wall till he charges. Then don’t be there.' } ] },
  out3: { lv: 3, music: 'calm', shots: [
    { a: { bull: [0, -1.4, 180, 'kneel'], kai: [-1.8, .6, 120, 'idle'], nana: [1.6, .2, 235, 'idle'] }, c: [.5, 1.4, 4.4, 0, 1.4, -.8], c2: [.2, 1.4, 3.8, 0, 1.4, -.8], f: .85, who: 'nana', say: 'Go on, lad. Lie down. Nobody’s tying you up again.' },
    { a: { kai: [0, 0, 180, 'cheer'] }, c: [0, .7, 2.4, 0, 1.6, 0], f: .85, who: 'kai', say: 'Right. Closing time.' },
    { c: [1, 1.6, 6, 1, 15, -16], c2: [1, 1.8, 5, 1, 17, -16], f: 1.1, a: {}, snd: 'clang', fx: { shake: .3 }, say: 'He rang the bell of St Denys’. It went “clunk”.', d: 3.6 },
    { a: { nana: [.7, 0, 195, 'talk'], kai: [-.8, .1, 158, 'cross'], pip: [1.7, -.4, 185] }, c: [.8, 1.15, 2.4, .2, 1.2, 0], c2: [.6, 1.15, 2.2, .2, 1.2, 0], f: .8, who: 'nana', say: 'Cracked. Lightning hit that spire in 1884 as well. It took a Loughborough firm to put the bells right.' },
    { c: [2.1, 1.3, 1.5, 1.7, 1.1, -.4], f: .75, who: 'pip', say: 'Loughborough. Market town. Charter of 1221. Also not answering the phone.' },
    { a: { toll: [0, -5, 180, 'float', .5] }, c: [.7, 1.5, -1.6, 0, 2.5, -5], c2: [.4, 1.7, -2.3, 0, 2.55, -5], f: .78, who: 'toll', music: 'villain', aura: ['toll', '#e0a030'], say: 'Two charters. Two tolls. Do hurry. I have so many towns to get round.' },
    { a: { nana: [0, 0, 180, 'cross'] }, c: [.3, 1, 1.6, 0, 1.08, 0], f: .75, who: 'nana', music: 'battle3', fx: { impact: 1 }, say: 'Get in the van.' } ] },
  /* ---------- Loughborough: Cast in Loughborough ---------- */
  intro4: { lv: 4, music: 'calm', shots: [
    { c: [0, 1.5, 12, 0, 11, -16], c2: [0, 2.2, 8, 0, 9, -16], f: 1.1, a: {}, say: 'Loughborough. The Town Hall clock stopped at sixteen minutes past six, with the sun still on it.', d: 5 },
    { a: { h1: [-3.4, -5, 172, 'ludd'], h2: [.4, -7, 180, 'husk'], h3: [3.2, -5.6, 190, 'monk'], h4: [-1.4, -8, 178, 'runner'], h5: [5, -8.4, 195, 'husk'] }, c: [.4, 1.1, 1.4, .2, 1.4, -7], c2: [.2, 1.2, 0, .2, 1.4, -7], f: .9, music: 'villain', say: 'The stalls are up. The whole town’s out. Nobody is buying.', d: 4.2 },
    { a: { kai: [-.75, 0, 168, 'idle'], nana: [.75, .1, 190, 'talk'], pip: [1.75, -.3, 184, 'idle', -.1] }, c: [2, 1.25, 4.2, .2, 1.2, 0], c2: [1, 1.3, 3.8, .2, 1.2, 0], f: .8, who: 'nana', music: 'calm', say: 'They make bells here. Big ones. There’s a Loughborough bell in St Paul’s. The foundry’s past the stalls.' },
    { a: { ada: [0, -.6, 180, 'talk', .12], kai: [-1.3, .9, 140, 'idle'] }, c: [.7, 1.5, 1.6, 0, 1.45, -.6], c2: [.5, 1.5, 1.4, 0, 1.45, -.6], f: .78, who: 'ada', aura: ['ada', '#3fd0c0'], say: 'If you’re here about a bell, you’ll have to be quick. I can’t hold the furnace on my own.' },
    { c: [-.9, 1.62, 2.2, -1.3, 1.62, .9], f: .74, who: 'kai', act: { kai: 'talk' }, say: 'Are you… one of them?' },
    { c: [.35, 1.55, .9, 0, 1.5, -.6], f: .74, who: 'ada', say: 'Dead? Ages ago, duck. Forgotten? Not here. They put my name on a bell.' },
    { a: { toll: [-1.9, -6, 172, 'point', .8], ludd: [1.7, -6, 188, 'cross'] }, c: [-.4, .7, .2, 0, 2.6, -6], c2: [-.2, .8, -.8, 0, 2.7, -6], f: .92, who: 'toll', music: 'villain', aura: ['toll', '#e0a030'], fx: { speed: .4 }, say: 'General. There is a machine in this town that makes bells. Break it.' },
    { c: [1.1, 1, -2.4, 1.7, 2.7, -6], c2: [1.2, 1, -2.9, 1.7, 2.75, -6], f: .8, who: 'ludd', fx: { shake: .5 }, say: 'We broke fifty-five frames in one night. One furnace is nowt.' },
    { a: { nana: [.7, 0, 200, 'talk'], ada: [-.7, -.1, 158, 'cross', .12] }, c: [.1, 1.35, 2.6, 0, 1.25, 0], f: .78, who: 'nana', music: 'calm', say: 'General Ludd? He was never even real.' },
    { c: [-.3, 1.5, 1.5, -.7, 1.5, -.1], f: .72, who: 'ada', act: { ada: 'talk' }, say: 'He is now.' },
    { a: { kai: [0, 0, 180, 'fight'] }, c: [-.9, .6, 2.5, 0, 1.45, 0], c2: [-.4, .5, 1.9, 0, 1.5, 0], f: .85, who: 'kai', music: 'battle4', fx: { speed: 1, impact: 1, shake: .5 }, say: 'You cast it. I’ll hold the market.' } ] },
  boss4: { lv: 4, music: 'villain', shots: [
    { a: { ludd: [0, -4, 180, 'cross'] }, c: [1.3, .6, .2, 0, 2.5, -4], c2: [.7, .7, -.8, 0, 2.55, -4], f: .9, who: 'ludd', fx: { shake: .5 }, say: 'A bell’s only a machine for telling folk when to stop. I break machines.' },
    { a: { ada: [.7, 0, 200, 'point', .12], kai: [-.7, 0, 160, 'idle'] }, c: [.9, 1.45, 2.2, .2, 1.4, 0], f: .78, who: 'ada', aura: ['ada', '#3fd0c0'], say: 'Watch the hammer. When it sticks in the ground, give him everything.' },
    { a: { kai: [0, 0, 176, 'fight'] }, c: [.6, 1.5, 1.6, 0, 1.6, 0], f: .75, who: 'kai', say: 'You want to break something? Start here.' } ] },
  out4: { lv: 4, music: 'calm', shots: [
    { a: { ludd: [0, -1.4, 180, 'kneel'], kai: [-1.7, .6, 120, 'idle'], ada: [1.6, .2, 230, 'idle', .12] }, c: [.5, 1.4, 4.4, 0, 1.4, -.8], c2: [.2, 1.4, 3.8, 0, 1.4, -.8], f: .85, who: 'ludd', say: 'They had families, the lads who broke them frames. Nobody wrote that part down.' },
    { c: [-1.2, 1.6, 2.2, -1.7, 1.6, .6], f: .74, who: 'kai', act: { kai: 'talk' }, say: 'I’ll remember it.' },
    { a: { ada: [0, 0, 180, 'cheer', .12] }, c: [.4, 1.5, 1.8, 0, 1.5, 0], f: .78, who: 'ada', aura: ['ada', '#3fd0c0'], say: 'That’ll do him. And she’s cast. Sleaford’s bell. Go on, give her a ring.' },
    { c: [0, 1.6, 9, 0, 10, -16], c2: [0, 2, 7, 0, 13, -16], f: 1.15, a: {}, snd: 'bell', fx: { impact: 1, shake: .4 }, say: 'It rang at seventeen minutes past six. In two towns at once, the market closed.', d: 5.2 },
    { a: { kai: [-.8, 0, 165, 'talk'], nana: [.7, .1, 195, 'cross'] }, c: [.2, 1.3, 2.9, 0, 1.2, 0], f: .8, who: 'kai', say: 'Is that it? Did we win?' },
    { c: [1.1, 1.1, 1.5, .7, 1.08, .1], f: .74, who: 'nana', act: { nana: 'talk' }, say: 'Two down, lad.' },
    { a: { toll: [0, -5, 180, 'float', .5] }, c: [.7, 1.5, -1.6, 0, 2.5, -5], c2: [.3, 1.7, -2.3, 0, 2.55, -5], f: .78, who: 'toll', music: 'villain', aura: ['toll', '#e0a030'], fx: { speed: .4 }, say: 'There are a great many market towns in England. I have the paperwork for every one.' },
    { a: { kai: [-.9, .3, 180, 'fight'], nana: [.4, .5, 180, 'cross'], ada: [1.6, .1, 186, 'cross', .12], pip: [-2, .3, 176] }, c: [.2, 1.1, 5.4, 0, 1.5, 0], c2: [.2, 1.2, 4.6, 0, 1.5, 0], f: .85, music: 'battle4', fx: { impact: 1 }, say: 'Where next?', d: 5 } ] }
};
/* what they say while you play (story mode only). Each line is said once a run. */
const CHAT = {
  3: {
    start: ['nana', 'They won’t stick to one street. Clear this lot, then follow the marker.'], r2: ['kai', 'How many people has this town had?'], r2b: ['pip', 'All of them.'], r3: ['nana', 'See the tin hats? Get the wardens before they blow that whistle.'], r4: ['nana', 'Black dogs. Lincolnshire’s always had them. Keep your back to a wall.'], r5: ['pip', 'There’s something big on Southgate. It has horns. I’m only saying.'],
    'Northgate': ['nana', 'Northgate. I got married up here. Twice.'], 'the churchyard': ['pip', 'The churchyard. Yes, they come out of there as well. Where did you think?'], 'Southgate': ['nana', 'That’s the Handley Monument. Don’t you dare chip it.'], 'Money’s Yard': ['nana', 'Money’s Mill. No sails and no money. Never stopped anyone.'], 'Westgate': ['pip', 'A shortcut. Everyone who ever died of a shortcut says hello.'],
    power: ['nana', 'Lights are back. First time that’s worked since decimalisation.'], bell: ['nana', 'They know the rule. Bell goes, you stop. Now shoot.'], low: ['nana', 'Get away from them and breathe!'], box: ['nana', 'The tombola? I’ve been trying to win on that since 1974.'], forge: ['pip', 'Hot metal, old ground. That gun will hold a grudge now.']
  },
  4: {
    start: ['ada', 'I’ll get her up to heat. Clear this lot, then follow the marker.'], r2: ['kai', 'Why are they wearing trainers?'], r2b: ['nana', 'University town, duck. Some of them never left.'], r3: ['ada', 'If one of them’s chanting, drop him first. The rest won’t go down till you do.'], r4: ['pip', 'Dogs again. They’ll have followed the van.'], r5: ['ada', 'The hammers have stopped. That’s not a good sign.'],
    'Queen’s Park': ['nana', 'That’s the Carillon. Forty-seven bells, for the lads who didn’t come home. Mind where you’re shooting.'], 'the bell foundry': ['ada', 'Welcome to work. Don’t touch anything that’s glowing.'], 'the station': ['pip', 'The Great Central. Closed in 1969. Nobody’s told the trains.'], 'The Rushes': ['nana', 'The Rushes. Try not to live up to the name.'],
    power: ['ada', 'That’s it, power’s on. Bring me that gun and I’ll see to it.'], bell: ['ada', 'Lovely tone on that one. Look at them, stood like statues.'], low: ['ada', 'Get back! You’re no good to me dead. I’ve got plenty of dead.'], train: ['kai', 'Did we just hit them with a train?'], trainb: ['nana', 'It was on time, as well.'], box: ['nana', 'Is there one of these in every town?'], forge: ['ada', 'There. That’ll ring their ears.']
  }
};
const SAY = {
  q: [], t: 0, done: {},
  reset() { this.q = []; this.t = 0; this.done = {}; el('say').hidden = true; },
  on(k) { const L = CHAT[G.lvi]; if (!G.story || !L || !L[k] || this.done[k] || G.mode !== 'play') return; this.done[k] = 1; this.q.push(L[k]); if (L[k + 'b']) this.q.push(L[k + 'b']); },
  tip(a, b) { this.q.unshift([null, b, a]); },
  tick(dt) {
    if (this.t > 0) { this.t -= dt; const n = (this.len - this.t) * 34 | 0; if (this.v && n > this.n && n < this.s.length && n % 4 === 0) A.play('talk', this.v); this.n = n; if (this.t <= 0) el('say').hidden = true; return; }
    if ((this.gap = (this.gap || 0) - dt) > 0 || !this.q.length || P.dead) return; const [w, s, tt] = this.q.shift(), e = el('say'), W = w ? WHO[w] : [tt, '#ff5a4a', null]; this.s = s; this.v = W[2]; this.n = 0; this.len = this.t = 1.5 + s.length * .055; this.gap = this.t + .5; e.children[0].textContent = W[0]; e.children[1].textContent = s; e.style.setProperty('--wc', W[1]); e.hidden = false;
  }
};
const CUT = {
  play(key, done) {
    const S = SCENES[key]; this.S = S; this.done = done; this.i = -1; this.cast = {}; this.key = key; if (!G.lv || G.lv.i !== S.lv) G.lv = new Level(S.lv); G.lvi = S.lv; G.lvUsed = false; if (key.startsWith('boss')) G.lvUsed = true;
    this.hl = {}; G.mode = 'cut'; G.parts = []; G.fx = { fade: 0, speed: 0, impact: 0 }; A.music(S.music); UI.cutShow(true); this.next();
  },
  next() {
    this.i++; const s = this.S.shots[this.i]; if (!s) return this.end(); this.s = s; this.t = 0; this.n = 0; this.gun = s.gun || null; if (s.a) { this.cast = s.a; for (const k in POSED) delete POSED[k]; } /* a new set-up is a hard cut: no easing from the last pose */
    this.len = s.d || Math.max(2.5, s.say.length * .058 + 1.5); if (s.music) A.music(s.music); if (s.fx && s.fx.impact) { shock(.09); A.play('blast'); } if (s.fx && s.fx.shake) G.shake = s.fx.shake * 1.5; if (s.aura) A.play('charge', 1); if (s.fx && s.fx.bolt) G.bolt = .5; if (s.snd) A.hit(s.snd, { top: 1 }) || A.play(s.snd === 'bell' ? 'gong' : 'boom'); UI.cutLine(s.who ? WHO[s.who] : null, s.say);
  },
  tap() { if (this.n < this.s.say.length) { this.n = this.s.say.length; UI.cutType(this.n); this.t = Math.max(this.t, this.len - 2); } else this.next(); },
  end() { const d = this.done; if (!d) return; this.done = null; UI.cutShow(false); G.fx = { fade: 1, speed: 0, impact: 0, hurt: 0, slow: 0 }; G.shake = 0; G.parts = []; d(); },
  step(dt) {
    const s = this.s; G.time += dt; G.dt = dt; this.t += dt; G.bolt = Math.max(0, (G.bolt || 0) - dt); if (G.fx.impact > 0) { G.impactT -= dt; if (G.impactT <= 0) G.fx.impact = 0; } G.fx.fade = Math.min(1, (G.fx.fade ?? 1) + dt * 3); G.fx.speed = damp(G.fx.speed || 0, s.fx && s.fx.speed || 0, 9, dt); G.fx.line = s.aura ? C(s.aura[1]) : [1, 1, 1]; G.shake = damp(G.shake, s.fx && s.fx.shake ? s.fx.shake * .3 : 0, 5, dt);
    const n = Math.min(s.say.length, this.t * 46 | 0); if (n > this.n) { if (s.who && n % 3 === 0 && /\w/.test(s.say[n - 1])) A.play('talk', WHO[s.who][2]); this.n = n; UI.cutType(n); } this.talk = this.n < s.say.length; if (this.t > this.len + .4) this.next();
  },
  draw() {
    const s = this.s, [sx, sz] = LEVELS[this.S.lv].stage, u = ease(clamp(this.t / (this.len + .5), 0, 1)), a = s.c, b = s.c2 || a, v = a.map((q, i) => lerp(q, b[i], u)); R.reset(); G.lv.draw(G.time);
    const dx = v[3] - v[0], dy = v[4] - v[1], dz = v[5] - v[2], j = G.shake * .03, t = G.time * 40, cam = { x: sx + v[0], y: v[1], z: sz + v[2], yaw: Math.atan2(dx, -dz) + Math.sin(t) * j, pitch: Math.atan2(dy, Math.hypot(dx, dz)) + Math.sin(t * 1.3) * j, roll: s.fx && s.fx.speed > .7 ? .08 : 0, fov: s.f };
    let hi = 0; for (const k in this.cast) { const q = this.cast[k]; if (!q) continue; const act = s.act && s.act[k] || q[3], yaw = q[2] * PI / 180, x = sx + q[0], z = sz + q[1], y = q[4] || 0;
      if (k[0] === 'h' && k.length === 2) { const ph = G.time * 4 + hi * 1.7; drawHuman({ x, y: 0, z: z + this.t * .22, yaw, s: 1, face: hi % 2 ? 'husk2' : 'husk1', mv: 1 }, walkPose(ph, .7, 'z', { S: .6, gait: { limp: hi % 3 ? 0 : .6, hunch: (hi * .37) % 1, arm: hi % 2 ? .9 : .3, tilt: Math.sin(hi * 4) * .25, sway: 1 } }), this.hl[k + this.i] = this.hl[k + this.i] || huskLook(q[3] || 'husk', this.S.lv)); hi++; continue; }
      const J = drawActor(k, x, y, z, yaw, act, G.time + k.length, s.who === k && this.talk); if (this.gun && this.gun[k] && J) R.draw('g_' + this.gun[k], X(J.hR, 0, -.1, -.02, PI / -2, 0, 0, 1.2), [1, 1, 1], -1);
      if (s.aura && s.aura[0] === k) { const c = C(s.aura[1]), h = SIZE[k] || 1; for (let i = 0; i < 4; i++) { const an = i * 1.7 + G.time; R.P('glow', x + Math.sin(an) * .3 * h, y + 1.25 * h, z - Math.cos(yaw) * -.55 * h + Math.cos(an) * .1, 1.75 * h * (1 - i * .1), 0, i * .31, 0, 10, c, .5); } R.light(x, y + 1.4, z + .9, 5, c); if (Math.random() < .5) part({ x: x + rnd(-1, 1), y: .1, z: z + rnd(-1, 1), vy: rnd(2, 5), s0: rnd(.05, .12), l: .8, ty: 1, spin: 3, c }); } }
    drawParts(G.dt); air(cam); const th = TOWN.bolt(G.lv); lamps(cam); { const w = s.who && this.cast[s.who], q = w ? Math.hypot(sx + w[0] - cam.x, sz + w[1] - cam.z) : 0; G.fx.dof = w && q < 6 ? q : 0; } R.render(cam, th, G.time, G.fx);
  }
};
