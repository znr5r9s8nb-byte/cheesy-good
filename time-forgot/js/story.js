/* Time Forgot – the story. The Tollkeeper has taken the hour between midnight and one. Every clock that starts again wins
   ten minutes of it back. Scenes are staged with the game's own characters and streets, and every one can be skipped.
   a: {who: [x, z, yaw in degrees, pose, height]} in metres from where the scene stands, looking up the street. h1, h2... are the
   dead, with a type in place of a pose. c: camera [x, y, z, look-at x, y, z]; c2: where it drifts to.
   True: lightning hit the spire of St Denys' in 1884; Black Annis is an old Leicestershire story; passenger trains on the Great
   Central at Loughborough stopped in 1969 and steam trains run there now. Everyone who speaks is made up. */
'use strict';
const WHO = { kai: ['Kai', '#ff3348', { f: 205, w: 'square' }], nana: ['Nan', '#f5d90a', { f: 300, w: 'triangle', g: .12 }], pip: ['Wick', '#ffb347', { f: 620, w: 'sine', g: .09 }], ada: ['Ada', '#7de0d0', { f: 390, w: 'triangle', g: .1 }], toll: ['The Tollkeeper', '#e0b04a', { f: 96, w: 'sawtooth', g: .07 }] };
const SCENES = [ /* 0 to 5 open the first six stages, 6 ends the hour, 7 to 12 open the next six, 13 ends the night */
  { shots: [
    { c: [0, 1.4, 5, .4, 4.2, -12], c2: [0, 1.7, 2.5, .4, 3.4, -12], f: 1.05, a: {}, music: 'calm', say: 'Midnight. The last train into Sleaford opened its doors, and then nothing else happened.', d: 5 },
    { c: [.4, .5, .6, .2, 5, -9], c2: [.2, .8, .2, .2, 5, -9], f: 1, a: {}, say: 'The clock stopped. The rain stopped too, about halfway down.', d: 4.6 },
    { a: { kai: [-.5, 0, 165, 'idle'], pip: [.75, -.2, 195] }, c: [.5, 1.35, 3.1, 0, 1.3, 0], c2: [.3, 1.4, 2.6, 0, 1.3, 0], f: .8, who: 'pip', say: 'You’re moving. Nobody else is moving. That’s either very good or very bad.' },
    { c: [-.1, 1.6, 1.4, -.5, 1.62, 0], f: .72, who: 'kai', act: { kai: 'talk' }, say: 'You’re a lantern.' },
    { c: [1.1, 1.3, 1.3, .75, 1.3, -.2], f: .72, who: 'pip', say: 'Wick. And you’re late, by exactly nothing. That’s the problem.' },
    { a: { toll: [0, -7, 180, 'float', 1.1] }, c: [.4, 1.1, -2.6, 0, 3, -7], c2: [.1, 1.3, -3.6, 0, 3.1, -7], f: .85, who: 'toll', music: 'villain', aura: ['toll', '#e0a030'], fx: { speed: .4 }, say: 'Midnight to one. Nobody ever does anything useful with it. I have taken it, in lieu of fees.' },
    { a: { h1: [-2.6, -9, 172, 'knight'], h2: [-.2, -11, 180, 'lamp'], h3: [2.2, -9.4, 188, 'husk'], h4: [4, -10.6, 192, 'warden'] }, c: [.6, 1.1, -2, .2, 1.3, -10], c2: [.4, 1.2, -3.4, .2, 1.3, -10], f: .9, say: 'With no time passing, everyone the town ever forgot came out to see why.', d: 4.6 },
    { a: { kai: [-.5, 0, 165, 'cross'], pip: [.75, -.2, 195] }, c: [.6, 1.3, 2.7, 0, 1.35, 0], f: .78, who: 'pip', music: 'calm', say: 'There are six clocks, and ten minutes hidden in each. Start them all and you get the hour back.' },
    { a: { kai: [0, 0, 180, 'aim'] }, c: [.8, .7, 2.4, 0, 1.45, 0], c2: [.4, .6, 1.9, 0, 1.5, 0], f: .85, who: 'kai', music: 'battle5', fx: { speed: 1, impact: 1, shake: .5 }, say: 'I’ve got work in the morning.' } ] },
  { shots: [
    { c: [0, 1.4, 5, 0, 8, -14], c2: [0, 1.8, 3, 0, 9, -14], f: 1.05, a: {}, music: 'calm', say: 'Ten past twelve. The rain got as far as the ground, and stopped again.', d: 4.4 },
    { a: { nana: [.6, 0, 200, 'talk'], kai: [-.7, .1, 160, 'idle'], pip: [1.7, -.4, 190] }, c: [1.1, 1.2, 2.9, 0, 1.15, 0], c2: [.7, 1.2, 2.5, 0, 1.15, 0], f: .8, who: 'nana', say: 'There you are. You’ve not rung since August.' },
    { c: [-.3, 1.6, 1.5, -.7, 1.62, 0], f: .72, who: 'kai', act: { kai: 'talk' }, say: 'Nan? How are you moving?' },
    { c: [1, 1.05, 1.5, .6, 1.02, 0], f: .74, who: 'nana', act: { nana: 'cross' }, say: 'I was waiting up. Nobody stops me when I’m waiting up.' },
    { a: { nana: [.6, 0, 200, 'point'], kai: [-.7, .1, 160, 'idle'] }, c: [.2, 1.2, 2.6, 0, 1.15, 0], f: .8, who: 'nana', music: 'battle3', say: 'Sessions House clock, on the Market Place. I’ll meet you there. I’ve borrowed a trolley.' } ] },
  { shots: [
    { c: [0, 1.3, 4, 0, 12, -22], c2: [0, 2, 2, 0, 14, -22], f: .95, a: {}, music: 'calm', fx: { bolt: 1 }, say: 'Twenty past. The moon came out, because it hadn’t been told not to.', d: 4.2 },
    { a: { kai: [-.5, 0, 165, 'cross'], pip: [.7, -.2, 195] }, c: [.5, 1.35, 2.8, 0, 1.3, 0], f: .8, who: 'pip', say: 'St Denys’. Eight hundred years old, and the clock’s halfway up it.' },
    { c: [-.1, 1.6, 1.4, -.5, 1.62, 0], f: .72, who: 'kai', act: { kai: 'talk' }, say: 'There’ll be stairs, though.' },
    { c: [1.05, 1.3, 1.3, .7, 1.3, -.2], f: .72, who: 'pip', say: 'There’s a ladder.' },
    { a: { toll: [0, -6, 180, 'cross', .9] }, c: [.5, 1.2, -2.2, 0, 2.9, -6], c2: [.2, 1.4, -3, 0, 2.95, -6], f: .85, who: 'toll', music: 'villain', aura: ['toll', '#e0a030'], say: 'Twenty minutes gone. I do hope there’s a doctor in the house of God.' } ] },
  { shots: [
    { c: [0, 1.3, 5, 0, 4, -14], c2: [0, 1.6, 3, 0, 5, -14], f: 1.05, a: {}, music: 'calm', say: 'Half past twelve. Loughborough was having the same night, forty-odd miles away.', d: 4.8 },
    { a: { nana: [.6, 0, 200, 'talk'], kai: [-.7, .1, 160, 'idle'], pip: [1.7, -.4, 190] }, c: [1.1, 1.2, 2.9, 0, 1.15, 0], c2: [.7, 1.2, 2.5, 0, 1.15, 0], f: .8, who: 'nana', say: 'Got here in no time at all. Best run I’ve ever had down that road.' },
    { c: [1.9, 1.3, 1, 1.7, 1.2, -.4], f: .74, who: 'pip', say: 'Do you two hear that? On the roofs?' },
    { a: { h1: [0, -7, 180, 'annis'] }, c: [.3, .6, -3, 0, 1.6, -7], c2: [.1, .6, -4.4, 0, 1.6, -7], f: .8, music: 'villain', fx: { shake: .4 }, snd: 'shriek', say: 'They used to tell children about her in Leicestershire. It worked.', d: 4.2 },
    { a: { kai: [0, 0, 180, 'aim'] }, c: [.7, .7, 2.3, 0, 1.45, 0], f: .85, who: 'kai', music: 'battle5', fx: { impact: 1 }, say: 'Stay in the van, Nan.' } ] },
  { shots: [
    { c: [0, 1.4, 5, 0, 6, -14], c2: [0, 1.9, 3, 0, 7, -14], f: 1.05, a: {}, music: 'calm', say: 'Twenty to one. Past Baxter Gate the sky was the wrong colour.', d: 4.2 },
    { a: { ada: [.5, -.2, 190, 'talk', .1], kai: [-.7, .1, 155, 'idle'] }, c: [.6, 1.45, 2.4, .1, 1.4, 0], c2: [.4, 1.45, 2.1, .1, 1.4, 0], f: .78, who: 'ada', aura: ['ada', '#3fd0c0'], say: 'Bell founder. Third furnace on the left, 1889. I kept the works clock wound, and I’d like it back.' },
    { c: [-.3, 1.6, 1.5, -.7, 1.62, .1], f: .72, who: 'kai', act: { kai: 'talk' }, say: 'And General Ludd’s got it? I thought he was made up.' },
    { c: [.8, 1.45, 1.3, .5, 1.45, -.2], f: .74, who: 'ada', say: 'He was. That’s why nobody ever managed to arrest him.' },
    { a: { toll: [-1.7, -6, 172, 'point', .7], ludd: [1.7, -6, 188, 'cross'] }, c: [-.4, .7, .2, 0, 2.6, -6], c2: [-.2, .8, -.8, 0, 2.7, -6], f: .92, who: 'toll', music: 'villain', aura: ['toll', '#e0a030'], fx: { speed: .4 }, say: 'General. There is a machine in there that tells people when to stop. Break it.' } ] },
  { shots: [
    { c: [-.6, 1.5, .8, 2.4, 2.2, -10], c2: [-.4, 1.6, -.8, 2.4, 2.2, -10], f: 1.05, a: {}, music: 'calm', say: 'Ten to one. It had started to snow, and the snow had thought better of it.', d: 4.4 },
    { a: { kai: [-.5, 0, 165, 'idle'], pip: [.7, -.2, 195] }, c: [.5, 1.35, 2.8, 0, 1.3, 0], f: .8, who: 'pip', say: 'One clock left. Town Hall. He’ll be standing under it.' },
    { c: [-.1, 1.6, 1.4, -.5, 1.62, 0], f: .72, who: 'kai', act: { kai: 'talk' }, say: 'Good.' },
    { a: { toll: [0, -6, 180, 'laugh', .9] }, c: [.6, .9, -2, 0, 2.9, -6], c2: [.2, 1.1, -2.9, 0, 3, -6], f: .85, who: 'toll', music: 'villain', aura: ['toll', '#e0a030'], fx: { speed: .4, shake: .3 }, say: 'Fifty minutes, from me? In my own market? Let us talk about what you owe.' } ] },
  { shots: [ /* the end */
    { c: [0, 1.5, 9, 0, 9, -14], c2: [0, 1.9, 6, 0, 11, -14], f: 1.05, a: {}, music: 'calm', snd: 'bell', fx: { shake: .3 }, say: 'One o’clock. In two towns at once, the snow and the rain came down together.', d: 5 },
    { a: { toll: [0, -2.4, 180, 'kneel'], kai: [-1.7, .4, 125, 'idle'] }, c: [.6, 1.4, 3.8, -.3, 1.3, -1], c2: [.3, 1.4, 3.2, -.3, 1.3, -1], f: .85, who: 'toll', say: 'All those people. Who is going to remember them now, if I don’t?' },
    { c: [-1.2, 1.6, 2, -1.7, 1.62, .4], f: .74, who: 'kai', act: { kai: 'talk' }, say: 'You could put up a plaque.' },
    { a: { ada: [-.6, 0, 165, 'cheer', .1], pip: [.6, -.1, 195] }, c: [.4, 1.45, 2.5, 0, 1.4, 0], f: .78, who: 'ada', aura: ['ada', '#3fd0c0'], say: 'My name’s on a bell, duck. I’m sorted. Mind how you go.' },
    { c: [1, 1.3, 1.3, .6, 1.3, -.1], f: .74, who: 'pip', say: 'Well. That’s me. I only really work when it’s dark.' },
    { a: { nana: [.6, 0, 200, 'talk'], kai: [-.6, .1, 160, 'idle'] }, c: [.8, 1.2, 2.7, 0, 1.15, 0], c2: [.5, 1.2, 2.3, 0, 1.15, 0], f: .8, who: 'nana', say: 'It’s shepherd’s pie. It’ll have dried out a bit. It’s been in for an hour.' },
    { c: [-.2, 1.6, 1.5, -.6, 1.62, .1], f: .72, who: 'kai', act: { kai: 'talk' }, say: 'I’ll ring more, Nan.' },
    { a: { nana: [.45, 0, 10, 'idle'], kai: [-.45, 0, -6, 'idle'] }, c: [0, 1.3, 3.4, 0, 1.5, -6], c2: [0, 2.6, 6.5, 0, 1.6, -6], f: .9, music: 'title', say: 'Everyone gets forgotten in the end. The trick is to be late for it.', d: 6 } ] },
  /* ---------- the second hour ---------- */
  { shots: [
    { c: [0, 1.4, 5, 0, 5, -14], c2: [0, 1.8, 3, 0, 6, -14], f: 1.05, a: {}, music: 'calm', say: 'Two o’clock, on the last Sunday in October. The clocks went back to one. They do, once a year.', d: 5.4 },
    { a: { kai: [-.5, 0, 165, 'idle'], pip: [.75, -.2, 195] }, c: [.5, 1.35, 3.1, 0, 1.3, 0], c2: [.3, 1.4, 2.6, 0, 1.3, 0], f: .8, who: 'kai', act: { kai: 'talk' }, say: 'We did this. I was in the van. I had a biscuit.' },
    { c: [1.1, 1.3, 1.3, .75, 1.3, -.2], f: .72, who: 'pip', say: 'One till two happens twice tonight. We won the first one. Somebody’s been keeping the spare.' },
    { a: { toll: [0, -7, 180, 'laugh', 1.1] }, c: [.4, 1.1, -2.6, 0, 3, -7], c2: [.1, 1.3, -3.6, 0, 3.1, -7], f: .85, who: 'toll', music: 'villain', aura: ['toll', '#e0a030'], fx: { speed: .4, shake: .3 }, say: 'An extra hour, and what would you do with it? Lie in. I shall look after it.' },
    { a: { h1: [-2.6, -9, 172, 'knight'], h2: [-.2, -11, 180, 'ludd'], h3: [2.2, -9.4, 188, 'warden'], h4: [4, -10.6, 192, 'monk'] }, c: [.6, 1.1, -2, .2, 1.3, -10], c2: [.4, 1.2, -3.4, .2, 1.3, -10], f: .9, say: 'This time he had asked both towns.', d: 4 },
    { a: { nana: [.6, 0, 200, 'cross'], kai: [-.7, .1, 160, 'idle'] }, c: [1.1, 1.2, 2.9, 0, 1.15, 0], c2: [.7, 1.2, 2.5, 0, 1.15, 0], f: .8, who: 'nana', music: 'battle5', say: 'Well, that pie’s not going to keep. Come on.' } ] },
  { shots: [
    { c: [0, 1.4, 5, 0, 6, -14], c2: [0, 1.8, 3, 0, 7, -14], f: 1.05, a: {}, music: 'calm', say: 'Ten past one, again. A woman was standing on Baxter Gate, looking for her daughter.', d: 4.8 },
    { a: { kai: [-.5, 0, 165, 'cross'], ada: [.7, -.1, 195, 'talk', .1] }, c: [.5, 1.4, 2.7, .1, 1.35, 0], f: .8, who: 'ada', aura: ['ada', '#3fd0c0'], say: 'You shot Black Annis out of the air, duck. Did you not think she’d have a mother?' },
    { c: [-.1, 1.6, 1.4, -.5, 1.62, 0], f: .72, who: 'kai', act: { kai: 'talk' }, say: 'I did not think that. No.' } ] },
  { shots: [
    { c: [0, 1.3, 4, 0, 4, -14], c2: [0, 1.7, 2, 0, 5, -14], f: 1.0, a: {}, music: 'calm', say: 'Twenty past. There was still a queue for a train that stopped running before Kai was born.', d: 5 },
    { a: { ada: [.5, -.2, 190, 'talk', .1], pip: [-.7, -.2, 165] }, c: [.6, 1.45, 2.4, .1, 1.4, 0], f: .78, who: 'pip', say: 'The Night Mail. If it gets in, does everyone go home?' },
    { c: [.8, 1.45, 1.3, .5, 1.45, -.2], f: .74, who: 'ada', say: 'Not if the Stationmaster hasn’t signed for it.' } ] },
  { shots: [
    { c: [0, 1.4, 5, 0, 5, -14], c2: [0, 1.8, 3, 0, 6, -14], f: 1.05, a: {}, music: 'calm', fx: { bolt: 1 }, say: 'Half past one. Back up the road to Sleaford, in no time at all, for the second time.', d: 4.8 },
    { a: { nana: [.6, 0, 200, 'talk'], kai: [-.7, .1, 160, 'idle'], pip: [1.7, -.4, 190] }, c: [1.1, 1.2, 2.9, 0, 1.15, 0], f: .8, who: 'nana', say: 'I used to push you down here in a pram. You bit a vicar.' },
    { a: { h1: [0, -7, 180, 'knight'] }, c: [.3, .6, -3, 0, 1.6, -7], c2: [.1, .6, -4.4, 0, 1.6, -7], f: .8, music: 'villain', say: 'Westgate had been expecting them.', d: 3.4 } ] },
  { shots: [
    { c: [0, 1.4, 5, 0, 5, -14], c2: [0, 1.8, 3, 0, 5.6, -14], f: 1.05, a: {}, music: 'calm', say: 'Twenty to two. The Slea had stopped in the middle of a ripple.', d: 4.4 },
    { a: { toll: [0, -6, 180, 'cross', .9] }, c: [.5, 1.2, -2.2, 0, 2.9, -6], c2: [.2, 1.4, -3, 0, 2.95, -6], f: .85, who: 'toll', music: 'villain', aura: ['toll', '#e0a030'], say: 'You look peaky. I have asked for a second opinion.' },
    { a: { kai: [-.5, 0, 165, 'cross'], nana: [.6, 0, 200, 'idle'] }, c: [.4, 1.3, 2.7, 0, 1.2, 0], f: .8, who: 'nana', say: 'You do look peaky.' } ] },
  { shots: [
    { c: [0, 1.4, 5, 0, 5, -14], c2: [0, 1.9, 3, 0, 6, -14], f: 1.05, a: {}, music: 'calm', say: 'Ten to two. One clock left, and it was the one they passed on the way home from everything.', d: 5 },
    { a: { nana: [.6, 0, 200, 'talk'], kai: [-.7, .1, 160, 'idle'] }, c: [1, 1.05, 1.5, .6, 1.02, 0], f: .74, who: 'nana', say: 'You’ll walk me to my door first. Then you can go and shout at him.' },
    { a: { toll: [0, -6, 180, 'float', .9] }, c: [.6, .9, -2, 0, 2.9, -6], c2: [.2, 1.1, -2.9, 0, 3, -6], f: .85, who: 'toll', music: 'villain', aura: ['toll', '#e0a030'], fx: { speed: .4, shake: .3 }, say: 'It is only an hour. Nobody even counts it.' },
    { a: { kai: [0, 0, 180, 'aim'] }, c: [.8, .7, 2.4, 0, 1.45, 0], c2: [.4, .6, 1.9, 0, 1.5, 0], f: .85, who: 'kai', music: 'battle5', fx: { impact: 1 }, say: 'She does.' } ] },
  { shots: [ /* the end of the night */
    { c: [0, 1.5, 9, 0, 6, -14], c2: [0, 1.9, 6, 0, 8, -14], f: 1.05, a: {}, music: 'calm', snd: 'bell', fx: { shake: .3 }, say: 'Two o’clock, and this time it stayed there.', d: 4.4 },
    { a: { toll: [.7, -.4, 190, 'idle'], kai: [-1.1, .2, 150, 'idle'] }, c: [.4, 1.5, 3.6, -.1, 1.5, 0], c2: [.2, 1.5, 3.1, -.1, 1.5, 0], f: .85, who: 'toll', say: 'I counted everyone’s time for four hundred years. No one ever asked if I had any.' },
    { a: { nana: [.3, 0, 195, 'talk'], toll: [1.5, -.6, 200, 'idle'], kai: [-1.1, .1, 155, 'idle'] }, c: [.6, 1.2, 3.1, .2, 1.3, 0], f: .85, who: 'nana', say: 'There’s plenty of pie.' },
    { c: [1.6, 1.8, 1.2, 1.4, 2, -.6], f: .8, who: 'toll', act: { toll: 'idle' }, say: '…Is it shepherd’s?' },
    { a: { nana: [.6, -.6, 8, 'idle'], kai: [-.5, -.5, -4, 'idle'], toll: [1.8, -.8, 6, 'idle'], pip: [-1.3, -.7, 0] }, c: [0, 1.3, 3.4, 0, 1.5, -6], c2: [0, 2.6, 6.5, 0, 1.6, -6], f: .95, music: 'title', say: 'It was still dark when they got in, but there was an extra hour of it.', d: 6 } ] }
];
/* what they say as you go */
const SAY = {
  q: [], t: 0, who: null, reset() { this.q = []; this.t = 0; this.gap = 0; this.who = null; el('say').hidden = true; },
  line(w, s) { const i = this.q.findIndex(q => !q[0]); this.q.splice(i < 0 ? this.q.length : i, 0, [w, s]); }, on() { }, tip(a, b) { if (this.q.length < 2) this.q.push([null, b, a]); }, /* the story goes ahead of the hints */
  tick(dt) {
    if (this.t > 0) { this.t -= dt; const n = (this.len - this.t) * 34 | 0; if (this.v && n > this.n && n < this.s.length && n % 4 === 0) A.play('talk', this.v); this.n = n; if (n > this.s.length) this.who = null; if (this.t <= 0) { el('say').hidden = true; this.who = null; } return; }
    if ((this.gap = (this.gap || 0) - dt) > 0 || !this.q.length || P.dead) return; const [w, s, tt] = this.q.shift(); if (!w) { this.gap = 1.2; UI.note(s, tt, 3400); return; } const e = el('say'), W = w ? WHO[w] : [tt, '#ff5a4a', null]; this.who = w; this.s = s; this.v = W[2]; this.n = 0; this.len = this.t = 1.3 + s.length * .052; this.gap = this.t + .35; e.children[0].textContent = W[0]; e.children[1].textContent = s; e.style.setProperty('--wc', W[1]); e.hidden = false;
  }
};
const CUT = {
  play(n, done, st) {
    const S = SCENES[n], i = st ?? Math.min(n, 5), Q = STAGES[i], fin = n === 6 || n === 13; this.S = S; this.done = done; this.i = -1; this.cast = {}; this.hl = {}; NIGHT.stage = i; NIGHT.S = Q; NIGHT.dimNow = 0; NIGHT.cine = null; NIGHT.sc = null; NIGHT.flow = fin ? 1 : 0; NIGHT.flowTo = NIGHT.flow; NIGHT.mins = NIGHT.minsTo = (fin ? i + 1 : i) * 10; G.lvi = Q.town; OPEN.load(G.lv); G.en = []; G.shots = []; NIGHT.objs = [];
    if (n === 13) { const a = SL(716, 340), t = SL(792, 322); this.o = { x: a[0], z: a[1], y: Math.atan2(t[0] - a[0], -(t[1] - a[1])) }; } else if (n === 6) { const a = LB(716, 520), t = LR(690, 690); this.o = { x: a[0], z: a[1], y: Math.atan2(t[0] - a[0], -(t[1] - a[1])) }; } else { const a = Q.at(), b = Q.steps().find(s => s.at && !s.warp).at, p = NIGHT.find(a, b)[0]; this.o = { x: a[0], z: a[1], y: Math.atan2(p[0] - a[0], -(p[1] - a[1])) }; }
    this.o.g = 0; G.mode = 'cut'; G.parts = []; MARKS.length = 0; G.fx = { fade: 0, speed: 0, impact: 0 }; UI.cutShow(true); this.next();
  },
  at(x, z) { const o = this.o, s = Math.sin(o.y), c = Math.cos(o.y); return [o.x + c * x - s * z, o.z + s * x + c * z]; },
  next() {
    this.i++; const s = this.S.shots[this.i]; if (!s) return this.end(); this.s = s; this.t = 0; this.n = 0; if (s.a) { this.cast = s.a; for (const k in POSED) delete POSED[k]; } /* a new set-up is a hard cut */
    this.len = s.d || Math.max(2.5, s.say.length * .058 + 1.5); if (s.music) A.music(s.music); if (s.fx && s.fx.impact) { shock(.09); A.play('blast'); } if (s.fx && s.fx.shake) G.shake = s.fx.shake * 1.5; if (s.aura) A.play('charge', 1); if (s.fx && s.fx.bolt) G.bolt = .5; if (s.snd) A.hit(s.snd, { top: 1 }) || A.play('gong'); UI.cutLine(s.who ? WHO[s.who] : null, s.say);
  },
  tap() { if (this.n < this.s.say.length) { this.n = this.s.say.length; UI.cutType(this.n); this.t = Math.max(this.t, this.len - 2); } else this.next(); },
  end() { const d = this.done; if (!d) return; this.done = null; UI.cutShow(false); G.fx = { fade: 1, speed: 0, impact: 0, hurt: 0, slow: 0 }; G.shake = 0; G.parts = []; d(); },
  step(dt) {
    const s = this.s; G.time += dt; G.dt = dt; this.t += dt; NIGHT.fall += NIGHT.flow * dt * 9; if (G.fx.impact > 0) { G.impactT -= dt; if (G.impactT <= 0) G.fx.impact = 0; } G.fx.fade = Math.min(1, (G.fx.fade ?? 1) + dt * 3); G.fx.speed = damp(G.fx.speed || 0, s.fx && s.fx.speed || 0, 9, dt); G.fx.line = s.aura ? C(s.aura[1]) : [1, 1, 1]; G.shake = damp(G.shake, s.fx && s.fx.shake ? s.fx.shake * .3 : 0, 5, dt);
    const n = Math.min(s.say.length, this.t * 46 | 0); if (n > this.n) { if (s.who && n % 3 === 0 && /\w/.test(s.say[n - 1])) A.play('talk', WHO[s.who][2]); this.n = n; UI.cutType(n); } this.talk = this.n < s.say.length; if (this.t > this.len + .4) this.next();
  },
  draw() {
    const s = this.s, u = ease(clamp(this.t / (this.len + .5), 0, 1)), a = s.c, b = s.c2 || a, v = a.map((q, i) => lerp(q, b[i], u)); R.reset(); G.lv.draw(G.time);
    const p = this.at(v[0], v[2]), l = this.at(v[3], v[5]), dx = l[0] - p[0], dy = v[4] - v[1], dz = l[1] - p[1], j = G.shake * .03, t = G.time * 40, cam = { x: p[0], y: v[1], z: p[1], yaw: Math.atan2(dx, -dz) + Math.sin(t) * j, pitch: Math.atan2(dy, Math.hypot(dx, dz)) + Math.sin(t * 1.3) * j, roll: s.fx && s.fx.speed > .7 ? .08 : 0, fov: s.f };
    let hi = 0; for (const k in this.cast) { const q = this.cast[k]; if (!q) continue; const act = s.act && s.act[k] || q[3], yaw = q[2] * PI / 180 + this.o.y, [x, z] = this.at(q[0], q[1]), y = q[4] || 0;
      if (k[0] === 'h' && k.length === 2) { const ph = G.time * 4 + hi * 1.7, f = this.t * .22; drawHuman({ x: x + Math.sin(yaw) * f, y: 0, z: z - Math.cos(yaw) * f, yaw, s: 1, face: hi % 2 ? 'husk2' : 'husk1', mv: 1 }, walkPose(ph, .7, 'z', { S: .6, gait: { limp: hi % 3 ? 0 : .6, hunch: (hi * .37) % 1, arm: hi % 2 ? .9 : .3, tilt: Math.sin(hi * 4) * .25, sway: 1 } }), this.hl[k + this.i] = this.hl[k + this.i] || huskLook(q[3] || 'husk', G.lvi)); hi++; continue; }
      drawActor(k, x, y, z, yaw, act, G.time + k.length, s.who === k && this.talk);
      if (s.aura && s.aura[0] === k) { const c = C(s.aura[1]), h = SIZE[k] || 1; for (let i = 0; i < 4; i++) { const an = i * 1.7 + G.time; R.P('glow', x + Math.sin(an) * .3 * h, y + 1.25 * h, z + Math.cos(an) * .1, 1.75 * h * (1 - i * .1), 0, i * .31, 0, 10, c, .16); } const f = this.at(q[0], q[1] + .9); R.light(f[0], y + 1.4, f[1], 5, c); if (Math.random() < .5) part({ x: x + rnd(-1, 1), y: .1, z: z + rnd(-1, 1), vy: rnd(2, 5), s0: rnd(.05, .12), l: .8, ty: 1, spin: 3, c }); } }
    if (Object.keys(this.cast).length) { const f = this.at(.6, 1.8); R.light(f[0], 2.4, f[1], 7, [.55, .5, .5]); }
    drawParts(G.dt); air(cam); NIGHT.weather(cam); const th = TOWN.bolt(G.lv); lamps(cam); { const w = s.who && this.cast[s.who], q = w ? Math.hypot(...((r) => [r[0] - cam.x, r[1] - cam.z])(this.at(w[0], w[1]))) : 0; G.fx.dof = w && q < 6 ? q : 0; } R.render(cam, th, G.time, G.fx);
  }
};
