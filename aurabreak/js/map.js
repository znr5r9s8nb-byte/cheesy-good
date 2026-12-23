/* Time Forgot – the round radar under the points. It turns with you (up is where you are looking) and
   fades out whenever a Husk or a shot you can see is behind it. */
'use strict';
const MAP = {
  R: 23, /* metres from you to the rim */ op: 1,
  base(L) { /* one still picture of the floor plan per level */
    const s = 12, c = document.createElement('canvas'); c.width = L.W * s; c.height = L.H * s; const g = c.getContext('2d'), K1 = i => L.k[i], open = k => k === K.FLOOR || k === K.LOW || k === K.TALL || k === K.POND || k === K.DOOR;
    for (let z = 0; z < L.H; z++) for (let x = 0; x < L.W; x++) { const k = K1(z * L.W + x); if (open(k) || k === K.WIN) { g.fillStyle = k === K.POND ? '#3a6a86' : '#5a5166'; g.fillRect(x * s, z * s, s + .6, s + .6); } if (k === K.LOW || k === K.TALL) { g.fillStyle = '#2a2432'; g.fillRect(x * s + 2, z * s + 2, s - 4, s - 4); } }
    g.strokeStyle = '#efe6da'; g.lineWidth = 2.4; g.beginPath(); for (let z = 1; z < L.H - 1; z++) for (let x = 1; x < L.W - 1; x++) { if (!open(K1(z * L.W + x))) continue; for (const [dx, dz, a, b, c2, d] of [[0, -1, 0, 0, 1, 0], [1, 0, 1, 0, 1, 1], [0, 1, 0, 1, 1, 1], [-1, 0, 0, 0, 0, 1]]) if (K1((z + dz) * L.W + x + dx) === K.WALL) { g.moveTo((x + a) * s, (z + b) * s); g.lineTo((x + c2) * s, (z + d) * s); } } g.stroke();
    this.img = c; this.s = s; this.lv = L;
  },
  init() { const c = this.cv = el('map'), d = Math.min(3, devicePixelRatio || 1); this.sz = 118; c.width = c.height = this.sz * d; this.g = c.getContext('2d'); this.d = d; },
  draw() {
    this.R = G.open ? 38 : 23;
    const L = G.lv; if (!this.cv) this.init(); if (this.lv !== L) this.base(L); const g = this.g, z = this.sz, h = z / 2, k = (h - 3) / this.R, t = G.time;
    g.setTransform(this.d, 0, 0, this.d, 0, 0); g.clearRect(0, 0, z, z); g.save(); g.beginPath(); g.arc(h, h, h - 2, 0, TAU); g.clip(); g.fillStyle = '#0c0810b8'; g.fillRect(0, 0, z, z);
    g.translate(h, h); g.rotate(-P.yaw); g.scale(k, k); g.translate(-P.x, -P.z); const u = CS / this.s; g.drawImage(this.img, -OFF * CS, -OFF * CS, this.img.width * u, this.img.height * u);
    const near = (x, y) => Math.hypot(x - P.x, y - P.z) < this.R + 2, dot = (x, y, r, c) => { g.fillStyle = c; g.beginPath(); g.arc(x, y, r, 0, TAU); g.fill(); };
    for (const w of L.wins) if (!w.rift && near(w.x, w.z)) { g.fillStyle = w.seal > 2 ? '#8f8698' : '#ff5a4a'; const a = w.dx ? [.5, 2] : [2, .5]; g.fillRect(w.x - w.dx * .8 - a[0] / 2, w.z - w.dz * .8 - a[1] / 2, a[0], a[1]); }
    for (const d of L.doors) if (!d.opening) for (const [x, y] of d.cells) { const w = L.world(x, y); g.fillStyle = P.pts >= d.cost ? '#f5d90a' : '#a8501e'; g.fillRect(w[0] - 1, w[1] - 1, 2, 2); }
    /* things worth walking to, kept upright */
    const tag = (x, y, s, c) => { if (!near(x, y)) return; g.save(); g.translate(x, y); g.rotate(P.yaw); g.fillStyle = '#0c0810'; g.beginPath(); g.arc(0, 0, 1.75, 0, TAU); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(0, 0, 1.4, 0, TAU); g.fill(); if (s) { g.fillStyle = '#0c0810'; g.font = '900 2.3px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, 0, .12); } g.restore(); };
    if (G.open) OPEN.tags((x, y, s, c, r) => { if (!near(x, y)) { if (s !== 'W') return; const dx = x - P.x, dz = y - P.z, l = Math.hypot(dx, dz), f = (this.R - 2.5) / l; x = P.x + dx * f; y = P.z + dz * f; } const k = (r || 1) * 1.5; g.save(); g.translate(x, y); g.rotate(P.yaw); g.fillStyle = '#0c0810'; g.beginPath(); g.arc(0, 0, 1.75 * k, 0, TAU); g.fill(); g.fillStyle = c; g.beginPath(); g.arc(0, 0, 1.35 * k, 0, TAU); g.fill(); if (s) { g.fillStyle = '#0c0810'; g.font = '900 3.6px sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText(s, 0, .15); } g.restore(); });
    for (const p of L.props) { const q = PERK[p.type]; if (q) { if (!P.perks[p.type] && (L.power || p.type === 'phoenix')) tag(p.x, p.z, '+', `rgb(${q.c.map(v => v * 255 | 0)})`); } else if (p.type === 'gen') { if (!L.power) tag(p.x, p.z, 'P', '#7dfff0'); } else if (p.type === 'gacha') tag(p.x, p.z, '?', '#efe6da'); else if (p.type === 'forge' && L.power) tag(p.x, p.z, 'F', '#f5d90a'); }
    for (const d of G.drops) if (d.t > 5 || Math.sin(d.t * 14) < .2) dot(d.x, d.z, 1.3, '#6dff4a');
    for (const e of G.en) { if (e.dead || e.rise > .6) continue; const dx = e.x - P.x, dz = e.z - P.z, l = Math.hypot(dx, dz), m = this.R - 1.3; if (l > m && !e.boss) { if (l < m + 12) dot(P.x + dx / l * m, P.z + dz / l * m, .7, '#ff2f45'); continue; } const f = l > m ? m / l : 1; dot(P.x + dx * f, P.z + dz * f, e.boss ? 2.3 : e.type === 'brute' ? 1.7 : 1.15, e.boss ? (Math.sin(t * 8) > 0 ? '#ff2f45' : '#fff') : '#ff2f45'); }
    if (G.goal && !G.boss) { const dx = G.goal.x - P.x, dz = G.goal.z - P.z, l = Math.hypot(dx, dz), m = this.R - 1.9, f = l > m ? m / l : 1; g.save(); g.translate(P.x + dx * f, P.z + dz * f); g.rotate(P.yaw + PI / 4); g.fillStyle = '#0c0810'; g.fillRect(-1.45, -1.45, 2.9, 2.9); g.fillStyle = P.pts >= G.goal.cost ? '#f5d90a' : '#efe6da'; g.fillRect(-1, -1, 2, 2); g.restore(); }
    g.restore(); g.fillStyle = '#fff'; g.strokeStyle = '#0c0810'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(h, h - 6.5); g.lineTo(h + 4.6, h + 5); g.lineTo(h, h + 2.4); g.lineTo(h - 4.6, h + 5); g.closePath(); g.stroke(); g.fill(); g.strokeStyle = '#efe6da'; g.lineWidth = 1.5; g.beginPath(); g.arc(h, h, h - 1.6, 0, TAU); g.stroke();
  },
  /* is anything dangerous and visible behind this box (stage coordinates)? */
  covers(b) {
    const hit = (x, y0, y1, z, wide) => { const a = UI.proj(x, y0, z), c = UI.proj(x, y1, z); if (!a || !c || a[2] < .3) return false; const h = Math.abs(a[1] - c[1]), w = Math.max(14, h * wide), top = Math.min(a[1], c[1]); return a[0] + w > b.l - 10 && a[0] - w < b.r + 10 && top < b.b + 8 && top + h > b.t - 8; }, o = [G.cam.x, G.cam.y, G.cam.z];
    for (const e of G.en) { if (e.dead || e.rise > .75) continue; const s = e.T.s; if (Math.hypot(e.x - o[0], e.z - o[2]) < 32 && hit(e.x, e.y, e.y + 1.95 * s, e.z, .34) && G.lv.sees(o, [e.x, 1.3 * s + e.y, e.z])) return true; }
    for (const s of G.shots) if (!s.own && hit(s.x, s.y - .4, s.y + .4, s.z, .6)) return true; for (const s of G.strikes) if (hit(s.x, 0, 1, s.z, 1.6)) return true; return false;
  },
  tick(dt) {
    const c = el('map'), on = SET.map && !P.dead && !G.clash; UI.vis('#map', on); if (!on) return; if ((this.n = (this.n || 0) + 1) % 2 === 0) this.draw(); const i = VIEW.in || { r: 0, t: 0 }, w = this.sz, x = VIEW.w - 14 - i.r - w, y = 60 + i.t; if ((this.ct = (this.ct || 0) - dt) <= 0) { this.ct = .05; this.busy = this.covers({ l: x, r: x + w, t: y, b: y + w }); this.gb = this.covers({ l: 16 + (i.l || 0), r: 226 + (i.l || 0), t: 40 + i.t, b: 92 + i.t }); }
    this.op = damp(this.op, this.busy ? .1 : .9, this.busy ? 16 : 4, dt); this.go = damp(this.go ?? 1, this.gb ? .25 : 1, this.gb ? 16 : 4, dt); const a = this.op.toFixed(2), b = this.go.toFixed(2); if (this.la !== a) { this.la = a; c.style.opacity = a; } if (this.lb !== b) { this.lb = b; el('goal').style.opacity = b; }
  }
};
