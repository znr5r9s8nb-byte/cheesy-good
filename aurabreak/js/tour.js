/* Time Forgot – the rounds in both towns: Story and Endless, fought on the big town maps. Each round is in a different part
   of town. Clear it, then follow the marker to the next one. */
'use strict';
const TOUR = {
  /* name, map point (see sleaford.js), the chatter it sets off */
  STOPS: [['the Market Place', 722, 312], ['Northgate', 660, 165, 'Northgate'], ['Eastgate', 880, 295, 'the churchyard'], ['Money’s Mill', 862, 505, 'Money’s Yard'], ['Handley’s Monument', 772, 685, 'Southgate'], ['the station', 735, 815], ['Westgate', 470, 355, 'Westgate']],
  town() { return G.lvi === 4 ? BORO : SLEAFORD; },
  at(r) { const S = G.lvi === 4 ? BORO.STOPS : this.STOPS; return S[(Math.max(1, r) - 1) % (G.story ? 5 : S.length)]; },
  pos(s) { const [a, b] = this.town().snap(G.lv, s[1], s[2], G.lvi === 4 ? BORO.seen : OPEN.seen); return [a * 2 + 1, b * 2 + 1]; },
  /* ---- a fresh copy of the town, set up for rounds (also after a cutscene has borrowed the screen) ---- */
  setUp() { const L = G.lv; OPEN.load(L); L.power = true; OPEN.S = { light: 0, folk: {}, chest: {}, lvl: 1 }; OPEN.nt = .68; this.to = null; this.walkT = 0; this.met = 0; G.bossAt = null; },
  begin(cp) { this.setUp(); if (cp) { const [x, z] = this.pos(this.at(cp.round)); Object.assign(P, { x, z, safe: [x, z] }); } },
  reload() { const k = { x: P.x, y: P.y, z: P.z }; G.lv = new Level(5); G.lvUsed = true; this.setUp(); Object.assign(P, k); G.lv.reachDirty = true; G.lv.flow(P.x, P.z); },
  /* between rounds: has the player reached the next place? A few loiterers on the way */
  ready() { const s = this.at(G.round + 1); if (!this.to || this.to.s !== s) { const [x, z] = this.pos(s); this.to = { s, x, z }; this.walkT = 0; this.met = 0; } return Math.hypot(P.x - this.to.x, P.z - this.to.z) < 13; },
  tick(dt) {
    if (G.stT > 0 || this.ready()) return; if (!this.met && (this.walkT += dt) > 3) { this.met = 1; for (let i = Math.min(5, 1 + G.round); i > 0; i--) spawn('husk'); }
  },
  /* the last few can get lost down a back yard: after a while with no kill, bring them round the corner */
  stragglers(dt) { const left = G.en.filter(e => !e.dead && !e.boss); if (G.toSpawn > 0 || !left.length || left.length > 3 || G.kills !== this.k) { this.k = G.kills; this.lostT = 0; return; } if ((this.lostT += dt) < 14) return; this.lostT = 0; for (const e of left) if (Math.hypot(e.x - P.x, e.z - P.z) > 9 || Math.abs(e.y - P.y) > 2) { const q = this.spot(); Object.assign(e, { x: q.sx, z: q.sz, y: 0, vy: 0, rise: 1, climb: 0 }); } },
  arrive() { const s = this.at(G.round); if (s[3]) SAY.on(s[3]); const q = this.spot(); G.bossAt = [q.sx, q.sz + 6]; },
  goal() { if (G.state !== 'inter' || G.stT > 0 || this.ready()) return null; return { t: 'Head to ' + this.to.s[0], sub: 'Round ' + (G.round + 1), x: this.to.x, y: 2.6, z: this.to.z, cost: 0, u: 1 }; },
  /* somewhere nearby for one of them to claw up out of the road: a short walk from the player, mostly out of sight */
  spot() {
    const L = G.lv, W = L.W, f = [Math.sin(P.yaw), -Math.cos(P.yaw)]; let best = null;
    for (let k = 0; k < 240; k++) { const i = Math.random() * L.dist.length | 0, d = L.dist[i]; if (d < 5 || d > 18 || L.k[i] !== K.FLOOR) continue; const x = (i % W - OFF + .5) * CS, z = ((i / W | 0) - OFF + .5) * CS, m = Math.hypot(x - P.x, z - P.z); if (m < 9 || m > 34) continue; best = [x, z]; if (((x - P.x) * f[0] + (z - P.z) * f[1]) / m < .5 || m > 22) break; }
    if (!best) best = [P.x + rnd(-6, 6), P.z + rnd(-6, 6)];
    return { rift: 1, sx: best[0], sz: best[1], dx: 1, dz: 1 };
  }
};
