/* Time Forgot – central Loughborough, laid out from the real map: The Rushes to Woodgate, Queen's Park to Baxter Gate.
   Street layout traced from OpenStreetMap (© OpenStreetMap contributors). The numbers below are points on that trace
   (x east, y south). The game turns the town half round, so the Town Hall faces you, squeezes distances and widens the
   roads. The bell foundry and the Great Central are really further out; they are brought in to the edge of the map.
   Shop names are not real. The Carillon is a war memorial, so it stands railed off, outside the fighting. */
'use strict';
const BORO = Object.create(SLEAFORD);
(() => {
  const S = 7.5, F = (x, y) => [1310 - x, 1190 - y], road = (w, s) => ({ w, p: s.split(' ').map(q => F(...q.split(',').map(Number))) }), line = s => road(0, s).p;
  const rect = (x0, y0, x1, y1) => [...F(x1, y1), ...F(x0, y0)];
  Object.assign(BORO, {
    X0: 0, Y0: 0, S, W: 179, H: 243, L0: null, F,
    ROADS: {
      market: road(5, '735,330 720,450 700,550 682,640 668,700'),
      cattle: road(3, '668,690 625,730 620,800 630,860 610,920 575,1010 540,1090 510,1180'),
      george: road(2, '720,400 640,390 560,385'),
      swan: road(2, '725,345 700,325 620,318 540,295 480,275'),
      rushes: road(3, '480,275 400,190 345,120 290,30 250,-40 200,-80'),
      derby: road(2, '480,275 420,310 310,325 230,330'),
      biggin: road(2, '720,330 705,230 680,120 668,60 700,20 775,-35 865,-92'),
      churchgate: road(2, '715,300 725,230 780,170 860,105 930,40 990,0 1040,-70 1100,-110 1190,-135'),
      baxter: road(2, '735,430 840,430 950,350 1060,275 1140,222 1300,110'),
      high: road(2, '760,420 840,450 880,500 940,590 1000,660 1056,730'),
      mktst: road(2, '668,665 590,620 520,590 380,520 290,470 180,420 90,370'),
      granby: road(2, '-20,700 200,765 420,815 560,840 625,860'),
      pinfold: road(2, '1056,730 1180,660 1310,590'),
      woodgate: road(3, '1056,730 960,850 860,960 770,1080 700,1180'),
      fennel: road(3, '200,-230 553,-280 700,-230 830,-150 950,-75 1090,55 1160,170 1200,240 1270,320 1320,460'),
      steeple: road(1, '865,-92 900,-200 940,-285 1000,-255 1100,-135'),
      sparrow: road(1, '1100,-110 1240,-140 1300,-240'),
      south: road(1, '575,1010 700,1000 900,960'),
      park: road(1, '470,815 470,916 420,975 300,1040 190,1060 90,1055'),
      mills: road(1, '625,930 780,900 920,900'),
      /* the canal quarter, north of The Rushes: towpaths, two bridges and Meadow Lane beyond */
      towpath: road(1, '-20,-392 200,-390 700,-386 1300,-384'), farbank: road(1, '-20,-478 300,-476 700,-476 1300,-474'), chain: road(2, '200,-230 192,-330 186,-440 176,-540'), bridge2: road(2, '700,-230 704,-340 706,-440 706,-535'), meadow: road(2, '-20,-545 180,-540 450,-545 706,-538 1000,-548 1300,-540')
    },
    RIVER: [{ w: .8, p: line('180,480 250,520 330,575 420,650 470,760 468,916 430,1000 398,1086 340,1190') }, { w: 2.4, p: line('-32,-434 300,-432 700,-433 1312,-430') }, { w: 2.6, p: line('440,-330 440,-432') }],
    RAIL: [],
    PAVE: [rect(800, 410, 870, 470), rect(940, 440, 1125, 560), rect(930, 945, 1115, 1110), rect(180, -80, 320, 0), rect(760, 660, 900, 730), rect(480, -372, 660, -296), rect(260, -372, 402, -300)],
    GREEN: [rect(-30, 885, 455, 1190), rect(1040, -325, 1230, -150), rect(860, -325, 990, -290), rect(740, -376, 1300, -330), rect(-30, -632, 1310, -585), rect(-30, -376, 160, -300)],
    CARS: [rect(330, 90, 470, 200), rect(470, 640, 590, 710), rect(830, 600, 900, 700), rect(1000, 250, 1090, 330), rect(500, 900, 560, 990), rect(850, 870, 940, 930)],
    /* frontage: road, side, from/to along the road, depth in cells, storeys, styles */
    ROWS: [
      ['market', -1, .02, .42, 4, 3, 'br cr st br'], ['market', -1, .5, .97, 4, 2, 'st br cr'], ['market', 1, .02, .28, 4, 3, 'cr br br st'], ['market', 1, .36, .62, 4, 3, 'br cr'], ['market', 1, .7, .97, 4, 2, 'br st br'],
      ['swan', -1, .05, .9, 4, 2, 'br cr br'], ['swan', 1, .05, .9, 4, 2, 'cr br st'], ['rushes', -1, .06, .92, 4, 2, 'br br cr ho'], ['rushes', 1, .06, .92, 4, 2, 'br cr st'],
      ['derby', -1, .15, .95, 3, 2, 'br cr'], ['derby', 1, .15, .95, 3, 2, 'cr br'], ['biggin', -1, .08, .92, 4, 2, 'br cr br st'], ['biggin', 1, .08, .92, 4, 2, 'cr br br'],
      ['churchgate', -1, .1, .75, 3, 2, 'br cr st'], ['churchgate', 1, .1, .7, 3, 2, 'ho br cr'], ['baxter', -1, .14, .95, 4, 2, 'br cr br st'], ['baxter', 1, .14, .95, 4, 2, 'br br cr'],
      ['high', -1, .1, .95, 4, 3, 'cr br st br'], ['high', 1, .1, .95, 4, 2, 'br cr br'], ['mktst', -1, .08, .96, 4, 2, 'br cr ho br'], ['mktst', 1, .08, .96, 4, 2, 'br st br cr'],
      ['cattle', -1, .12, .96, 3, 2, 'br cr br'], ['cattle', 1, .12, .96, 3, 2, 'st br cr'], ['granby', -1, .04, .95, 4, 2, 'br ho br'], ['granby', 1, .04, .95, 4, 2, 'ho br cr'],
      ['pinfold', -1, .1, .95, 3, 2, 'br ho'], ['pinfold', 1, .1, .95, 3, 2, 'br cr'], ['woodgate', -1, .08, .95, 4, 2, 'br br ho'], ['woodgate', 1, .08, .95, 4, 2, 'br ho br'],
      ['george', -1, .1, .9, 3, 2, 'br cr'], ['george', 1, .1, .9, 3, 2, 'cr br'], ['fennel', -1, .12, .9, 3, 2, 'br ho br bh'], ['fennel', 1, .12, .9, 3, 2, 'bh br ho'], ['south', 1, .1, .9, 3, 2, 'br ho'], ['meadow', -1, .03, .97, 3, 2, 'br ho br bh'], ['meadow', 1, .03, .97, 3, 2, 'ho br cr br']
    ],
    MARKET: F(690, 642), SEED: null,
    /* rounds: name, point, the chatter it sets off */
    STOPS: [['the Market Place', ...F(700, 560)], ['Queen’s Park', ...F(300, 1030), 'Queen’s Park'], ['The Rushes', ...F(330, 90), 'The Rushes'], ['the bell foundry', ...F(1180, 500), 'the bell foundry'], ['the station', ...F(1150, 1030), 'the station'], ['All Saints', ...F(1030, -70)], ['Baxter Gate', ...F(1100, 250)]],
    /* the nearest reachable open cell, spelled out so it can be used with map-east-south points */
    at(x, y) { return this.snap(this.lv, ...F(x, y), this.seen); },
    hang(x, y) { return this.wall(this.lv, ...F(x, y), this.seen); },
    plan(L) {
      const T = TOWN, W = this.W, HH = this.H, R0 = seeded(1221), cell = (x, y) => this.c(...F(x, y));
      this.lv = L; this.SEED = this.c(...this.MARKET); L.things = []; L.hill = () => 0; L.hot = new Set();
      /* landmarks and the places kept clear of shop rows, as cells: kind, centre, size, height */
      const box = (kind, x, y, w, d, h) => { const [a, b] = cell(x, y), x0 = a - (w >> 1), z0 = b - (d >> 1); return { kind, x0, z0, w, d, h }; };
      const th = box('thall', 690, 735, 12, 8, 11), od = box('deco', 688, 870, 5, 8, 9.6), mu = box('museum', 45, 850, 9, 5, 7), as = box('allsaints', 1138, -245, 16, 6, 10), hall = box('hall', 1180, 495, 16, 21, 0), stn = box('stn', 1160, 1030, 12, 23, 0), car = box('car', 56, 1110, 10, 10, 0), park = box('park', 212, 1040, 62, 38, 0), yard = box('park', 1135, -240, 26, 24, 0);
      this.LAND = [th, od, mu, as, hall, stn, car, park, yard].map(b => [b.kind, b.x0 * S, b.z0 * S, (b.x0 + b.w - 1) * S, (b.z0 + b.d - 1) * S, b.h]);
      this.L0 = null; const { g, B } = this.layout(); this.L0 = null; const lands = new Set(['hall', 'stn', 'car', 'park']), keep = B.filter(b => !lands.has(b.kind));
      for (const b of B) if (lands.has(b.kind)) { const [x0, z0, x1, z1] = b.c, v = b.kind === 'park' ? 3 : 2; for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) g[z * W + x] = v; }
      /* the river runs on through the park */
      for (const r of this.RIVER) this.seg(r.p, (x, z) => this.disc(x, z, r.w + .6, (i, j) => { const k = j * W + i; if (g[k] === 3) g[k] = 5; }));
      const H = L.houses = [];
      const FL = [[21, '#6c675e'], [14, '#565a60'], [21, '#8c8076'], [7, '#54702f'], [14, '#6c6a6c'], [2, '#3a4a4a'], [2, '#4c4038'], [21, '#6c675e'], [21, '#8a8478']].map(([m, c]) => [m, ...C(c)]);
      for (let z = -1; z <= HH; z++) for (let x = -1; x <= W; x++) { const i = L.I(x, z), edge = x < 0 || z < 0 || x >= W || z >= HH, v = edge ? 3 : g[z * W + x]; L.k[i] = edge ? K.WALL : v === 5 ? K.POND : K.FLOOR; L.fm.set(FL[v], i * 4); }
      const KIND = { st: ['shop', T.LIM, 22], ho: ['home', T.HON, 22], br: ['shop', LBORO.BRK, 4], bh: ['home', LBORO.BR2, 4], cr: ['shop', LBORO.CRM, 0], thall: ['thall', LBORO.ASH, 22], deco: ['deco', LBORO.CRM, 0], museum: ['home', T.LIM, 22], allsaints: ['allsaints', '#a89478', 22], works: ['works', LBORO.BRK, 4], bridge: ['bridge', LBORO.BR2, 4], rail: ['rail', LBORO.PST, 0], car: ['rail', LBORO.PST, 0] };
      const put = (c, kind, h, ax, f, o = {}) => { const [x0, z0, x1, z1] = c, k = KIND[kind], q = { x0: x0 * 2, z0: z0 * 2, x1: x1 * 2 + 2, z1: z1 * 2 + 2, h, kind: k[0], col: k[1], mat: k[2], ax, f, id: H.length, ...o }; H.push(q); for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) { const i = L.I(x, z); L.k[i] = K.WALL; L.hid[i] = q.id; L.top[i] = 0; } return q; };
      for (const b of keep) put(b.c, b.kind, b.h, b.ax, b.kind === 'deco' ? 'ew' : b.row === undefined ? b.f : b.f[0], { row: b.row, run: b.run, land: b.land });
      const free = (x0, z0, x1, z1, gap) => { if (x0 < 1 || z0 < 1 || x1 >= W - 1 || z1 >= HH - 1) return false; for (let z = z0 - gap; z <= z1 + gap; z++) for (let x = x0 - gap; x <= x1 + gap; x++) { if (x < 0 || z < 0 || x >= W || z >= HH) continue; const v = g[z * W + x]; if (v === 1 || v >= 5 || L.hid[L.I(x, z)] >= 0 || x >= x0 && x <= x1 && z >= z0 && z <= z1 && v !== 0) return false; } return true; };
      for (let n = 0, tries = 0; n < 30 && tries < 2500; tries++) { const w = 3 + (R0() * 4 | 0), d = 3 + (R0() * 3 | 0), x = 2 + (R0() * (W - 10) | 0), z = 2 + (R0() * (HH - 10) | 0); if (!free(x, z, x + w - 1, z + d - 1, 2)) continue; put([x, z, x + w - 1, z + d - 1], ['br', 'bh', 'br', 'ho'][n % 4], 3.8 + (R0() < .4 ? 2.75 : 0), w > d ? 'x' : 'z', ['n', 's', 'e', 'w'][n % 4]); n++; }
      /* the casting hall: brick walls with doorways */
      const hx = hall.x0 + 2, hz = hall.z0 + 6, wallRun = (x0, z0, x1, z1, kind, h) => put([x0, z0, x1, z1], kind, h, x1 - x0 > z1 - z0 ? 'x' : 'z', '');
      const HO = this.HO = { x: (hx - 28) * 2, z: (hz - 7) * 2 };
      wallRun(hx, hz, hx + 11, hz, 'works', 6.8); wallRun(hx, hz + 13, hx + 2, hz + 13, 'works', 6.8); wallRun(hx + 5, hz + 13, hx + 11, hz + 13, 'works', 6.8);
      wallRun(hx, hz + 1, hx, hz + 3, 'works', 6.8); wallRun(hx, hz + 6, hx, hz + 12, 'works', 6.8); wallRun(hx + 11, hz + 1, hx + 11, hz + 7, 'works', 6.8); wallRun(hx + 11, hz + 10, hx + 11, hz + 12, 'works', 6.8);
      for (let z = hz + 1; z < hz + 13; z++) for (let x = hx + 1; x < hx + 11; x++) L.fm.set([14, ...C('#5a4c40')], L.I(x, z) * 4);
      /* the station: a road bridge at each end, two platform walls, the track down one side */
      const sx = stn.x0, sz = stn.z0 + 4, SO = this.SO = { x: (sx - 28) * 2, z: (sz - 21) * 2 };
      wallRun(sx, sz - 4, sx + 11, sz - 1, 'works', 6.4); wallRun(sx, sz, sx + 11, sz + 1, 'bridge', 6.4); wallRun(sx, sz + 14, sx + 11, sz + 14, 'bridge', 6.4); wallRun(sx, sz + 15, sx + 11, sz + 18, 'works', 6.4);
      wallRun(sx, sz + 2, sx, sz + 5, 'works', 3.3); wallRun(sx, sz + 8, sx, sz + 13, 'works', 3.3); wallRun(sx + 11, sz + 2, sx + 11, sz + 2, 'works', 3.3); wallRun(sx + 11, sz + 5, sx + 11, sz + 9, 'works', 3.3); wallRun(sx + 11, sz + 12, sx + 11, sz + 13, 'works', 3.3);
      for (let z = sz + 2; z < sz + 14; z++) for (let x = sx + 1; x < sx + 11; x++) L.fm.set(x === sx + 8 || x === sx + 9 ? [7, ...C('#5a5046')] : [21, ...C('#857c70')], L.I(x, z) * 4);
      /* the Carillon's railed garden, and the park railings with their gates */
      const cx = car.x0, cz = car.z0; for (const r of [[0, 0, 9, 0], [0, 9, 9, 9], [0, 1, 0, 8], [9, 1, 9, 8]]) wallRun(cx + r[0], cz + r[1], cx + r[2], cz + r[3], 'rail', 2.7); this.car = [(cx + 5) * 2, (cz + 5) * 2];
      { const [a, b] = cell(440, 885), [c] = cell(10, 885); for (let x = a; x < c - 4; x += 14) if (free(x, b, x + 9, b, 0) || g[b * W + x] === 3) wallRun(x, b, Math.min(c, x + 9), b, 'rail', 2.7); }
      for (const h of H) { const top = h.kind === 'thall' ? 11 : h.kind === 'deco' ? 12 : h.kind === 'allsaints' ? 14 : h.kind === 'works' || h.kind === 'bridge' || h.kind === 'rail' ? h.h : 0; for (let z = h.z0 / 2; z < h.z1 / 2; z++) for (let x = h.x0 / 2; x < h.x1 / 2; x++) L.top[L.I(x, z)] = Math.min(40, top || OPEN.roofY(h, x * 2 + 1, z * 2 + 1)); }
      /* narrowboats: tied up along the canal, and strung across the basin so you can hop over */
      L.boats = []; const boat = (x, y, turn, c, l = 7) => { const [a, b] = cell(x, y), X1 = a * 2 + 1, Z1 = b * 2 + 1, w = 1.15; L.boats.push({ x: X1, z: Z1, turn, c, l }); const sl = (hl, hw, y1) => turn ? L.slab(X1 - hw, Z1 - hl, X1 + hw, Z1 + hl, y1, {}) : L.slab(X1 - hl, Z1 - hw, X1 + hl, Z1 + hw, y1, {}); sl(l, w, .42); sl(l * .62, w * .86, 1.35); };
      [[40, 0], [110, 1], [275, 2], [342, 3], [409, 0], [476, 2], [543, 1], [610, 0], [800, 2], [880, 3], [975, 0], [1070, 1], [1190, 2]].forEach(([x, c], i) => boat(x, i % 2 ? -427 : -441, 0, c)); [[432, -345, 3], [448, -375, 0], [434, -403, 1]].forEach(([x, y, c]) => boat(x, y, 0, c, 4.4));
      let seen = this.seen = this.reach(L);
      /* ladders and shop awnings */
      const D = { n: [0, -1], e: [1, 0], s: [0, 1], w: [-1, 0] }, lad = (h, f) => { const [a, b] = D[f], mx = (h.x0 + h.x1) / 4 | 0, mz = (h.z0 + h.z1) / 4 | 0, x = a ? (a > 0 ? h.x1 / 2 - 1 : h.x0 / 2) : mx, z = b ? (b > 0 ? h.z1 / 2 - 1 : h.z0 / 2) : mz, o = L.I(x + a, z + b); if (!seen[o] || L.k[o] !== K.FLOOR) return false; L.lads.push({ x: x * 2 + 1 + a * 1.04, z: z * 2 + 1 + b * 1.04, nx: a, nz: b, y1: h.kind === 'thall' ? 11 : OPEN.roofY(h, x * 2 + 1 + a * .9, z * 2 + 1 + b * .9), y0: 0 }); return true; };
      for (const h of H) { if (h.row === undefined) continue; const f = h.f[0], [a, b] = D[f], mx = (h.x0 + h.x1) / 2, mz = (h.z0 + h.z1) / 2; if (h.row % 4 === 1) lad(h, f); else if (h.kind === 'shop' && h.row % 2 === 0) { const fx = a > 0 ? h.x1 : a < 0 ? h.x0 : mx, fz = b > 0 ? h.z1 : b < 0 ? h.z0 : mz, w = (a ? h.z1 - h.z0 : h.x1 - h.x0) / 2 - .5; h.awn = [f, w]; L.slab(a ? Math.min(fx, fx + a * 1.7) : fx - w, b ? Math.min(fz, fz + b * 1.7) : fz - w, a ? Math.max(fx, fx + a * 1.7) : fx + w, b ? Math.max(fz, fz + b * 1.7) : fz + w, 2.65, { b: 1 }); } }
      const TH = H.find(h => h.kind === 'thall'); lad(TH, 'e') || lad(TH, 'w');
      L.zips.push(...[[[TH.x0 + 1, 12.6, TH.z1 - 2], [TH.x0 - 12, 5, TH.z1 + 16]], [[TH.x1 - 1, 12.6, TH.z1 - 2], [TH.x1 + 12, 5, TH.z1 + 16]]].map(([a, b]) => ({ a, b, sag: .9, l: Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2]) })));
      /* things standing about */
      const T1 = (k, x, z, o = {}) => { const tall = /tree|lamp|phone|bigbell|column|bandstand|conifer/.test(k), i = L.I(x, z); if (x < 1 || z < 1 || x >= W - 1 || z >= HH - 1 || L.k[i] !== K.FLOOR || L.lads.some(q => Math.hypot(q.x + q.nx - x * 2 - 1, q.z + q.nz - z * 2 - 1) < 1.3)) return false; L[tall ? 'tall' : 'low'](x, z); if (k === 'stall') { L.std[i] = 2.5; L.bnc.add(i); } else if (k === 'car') L.std[i] = 1.4; if (!o.off) L.things.push({ k, x: L.world(x, z)[0], z: L.world(x, z)[1], ...o }); return true; };
      const at = (k, x, y, o) => T1(k, ...cell(x, y), o);
      /* the market: a row of stalls down each side, clear up the middle */
      for (const [x, y, c] of [[762, 375, 0], [758, 415, 3], [745, 505, 1], [735, 540, 0], [722, 585, 3], [700, 385, 1], [690, 440, 0], [672, 500, 3], [665, 535, 1], [652, 590, 0]]) at('stall', x, y, { c });
      for (const [x, y] of [[712, 355], [760, 465], [655, 560], [722, 690], [628, 640]]) at('lamp', x, y); at('post', 748, 448); at('phone', 640, 665);
      /* Queen's Park: bandstand, beds, conifers, the pond */
      { const [x, z] = cell(215, 1000); T1('bandstand', x, z, { dx: 1 }); for (const [a, b] of [[1, 0], [0, 1], [1, 1]]) T1('bandstand', x + a, z + b, { off: 1 }); const [p, q] = cell(150, 1110); for (let j = 0; j < 4; j++) for (let i = 0; i < 6; i++) if (L.k[L.I(p + i, q + j)] === K.FLOOR) L.pond(p + i, q + j); }
      for (const [x, y, c] of [[260, 940, 0], [150, 950, 1], [330, 1100, 1], [230, 1110, 0]]) at('bed', x, y, { c }); for (const [x, y] of [[380, 930], [120, 920], [60, 1000], [370, 1140], [290, 1160]]) at('conifer', x, y);
      for (const [x, y] of [[245, 985], [190, 985], [330, 1010], [120, 1040]]) at('bench', x, y, { ry: PI / 2 }); for (const [x, y] of [[440, 935], [300, 1070], [130, 1075]]) at('lamp', x, y);
      /* trees on the greens */
      for (const [x0, y0, x1, y1] of this.GREEN) { const [a, b] = this.c(x0, y0), [c, d] = this.c(x1, y1), count = Math.round((c - a) * (d - b) / 75); for (let i = 0; i < count; i++) { const x = a + (R0() * (c - a) | 0), z = b + (R0() * (d - b) | 0); if (x >= 0 && z >= 0 && x < W && z < HH && g[z * W + x] === 3) T1('tree', x, z); } }
      /* the foundry, inside and out */
      { const P1 = (k, a, b, o) => T1(k, hx + a, hz + b, o); P1('bigbell', 2, 2, { s: 1.25 }); P1('bigbell', 9, 10, { s: 1.5 }); P1('bigbell', 2, 7, { s: 1 }); P1('rack', 5, 11); P1('rack', 6, 11); P1('mould', 9, 5); P1('mould', 2, 11); P1('mould', 4, 2); for (const [a, b] of [[5, 6], [6, 6], [5, 7], [6, 7]]) { L.pond(hx + a, hz + b); L.hot.add(L.I(hx + a, hz + b)); } }
      /* the platform */
      { const P1 = (k, a, b, o) => T1(k, sx + a, sz + b, o); for (const b of [4, 8, 12]) P1('column', 3, b); P1('trolley', 5, 10); P1('bench', 2, 9, { ry: PI / 2 }); P1('lamp', 6, 3); P1('lamp', 6, 12); P1('barrel', 1, 13); P1('trolley', 5, 5); }
      /* lamps along every street, parked cars, a few barrels */
      let n = 0; for (const name in this.ROADS) { const r = this.ROADS[name], pts = this.walk(name, 1); if (name === 'market') continue; for (let i = 5; i < pts.length; i += 13) { const [x, z, dx, dz] = pts[i], s = n++ % 2 ? 1 : -1; T1('lamp', Math.floor(x - dz * s * (r.w - .2)), Math.floor(z + dx * s * (r.w - .2))); } }
      for (const [x0, y0, x1, y1] of this.CARS) { const [a, b] = this.c(x0, y0), [c, d] = this.c(x1, y1); for (let z = b + 1; z < d - 1; z += 6) for (let x = a + 1; x < c; x += 3) if (R0() < .45 && L.k[L.I(x, z + 1)] === K.FLOOR && T1('car', x, z, { ry: 0, c: ['#2a4a6a', '#8a2a22', '#3a5a6a', '#4a6a3a', '#8a8a90'][n++ % 5] })) T1('car', x, z + 1, { off: 1 }); }
      for (let k = 0, t = 0; k < 18 && t < 500; t++) { const h = H[R0() * H.length | 0], x = R0() < .5 ? h.x0 / 2 - 1 : h.x1 / 2, z = h.z0 / 2 + (R0() * (h.z1 - h.z0) / 2 | 0); if (x > 1 && z > 1 && x < W - 1 && z < HH - 1 && g[z * W + x] === 0 && T1('barrel', x, z)) k++; }
      /* shopfronts face these */
      this.front = new Uint8Array(W * HH); for (let z = 0; z < HH; z++) for (let x = 0; x < W; x++) { const v = g[z * W + x]; if (v === 1 || v === 2 || v === 8) this.disc(x + .5, z + .5, 3, (i, j) => this.front[j * W + i] = 1); }
      seen = this.seen = this.reach(L);
      for (const [t, x, y, d] of [['phoenix', 775, 475, 3], ['bell', 700, 470, 2], ['matcha', 360, 960, 1], ['gacha', 320, 320, 1], ['oolong', 920, 540, 3], ['chai', 640, 860, 0]]) L.put(t, ...this.at(x, y), d);
      L.put('double', ...this.snap(L, (sx + 2) * S, (sz + 3) * S, seen), 1); L.put('forge', ...this.snap(L, (hx + 7) * S, (hz + 3) * S, seen), 2); L.put('signal', ...this.snap(L, (sx + 6) * S, (sz + 8) * S, seen), 3);
      for (const [w, x, y] of [['buzz', 770, 560], ['drum', 540, 300], ['comet', 520, 600], ['long', 960, 340], ['star', 1140, 480], ['comet', 720, 80], ['buzz', 940, 870], ['drum', 560, 850]]) L.gun(w, ...this.hang(x, y));
      for (const [s, x, y] of [['sLMkt', 775, 520], ['sLMkt', 640, 470], ['sRush', 420, 230], ['sPie', 790, 410], ['sFound', 1120, 520], ['sStn', 1105, 1000], ['sPark', 450, 870]]) L.deco(s, ...this.hang(x, y), 2.75);
      PLACE.lay(L, this);
      const mk = this.c(...this.MARKET); L.def.start = this.at(700, 605); L.def.stage = L.world(...mk); L.def.thumb = [[mk[0] + .5, mk[1] + 4, 0, .2], ['ludd', 'monk', 'runner', 'annis']];
    },
    dress(L, g, h, S1, i, x, z) {
      if (h.kind === 'allsaints') return true;
      if (x !== undefined && !this.front[clamp(Math.floor(z / CS), 0, this.H - 1) * this.W + clamp(Math.floor(x / CS), 0, this.W - 1)]) { if (i % 3 === 0) TOWN.sash(g, 0, 1.7, 1.05, 1.5, S1() < .12, '#c8bca0'); return true; }
      return false;
    },
    /* All Saints: the pinnacled west tower and the long nave */
    allsaints(g, h) {
      const cz = (h.z0 + h.z1) / 2, d = h.z1 - h.z0, st = '#a89478', tx = h.x1 - 5.5, nx1 = h.x1 - 11;
      g.set(C(st), 22); g.b2(h.x0, WH, h.z0, nx1, 9.4, h.z1); TOWN.roof(g, { ...h, x1: nx1, h: 9.4, ax: 'x', col: st, mat: 22 }, 3, '#4a4c54');
      for (let x = h.x0 + 2.5; x < nx1 - 1; x += 4) for (const [zz, r] of [[h.z0, PI], [h.z1, 0]]) g.at(x, 0, zz, 0, r, 0, () => TOWN.gothic(g, 0, 3.8, 2, 6.4, { m: 1, t: .14, glass: '#22303a' }));
      g.at(tx, 0, cz, 0, 0, 0, () => { const q = Math.min(d, 11) / 2; g.set(C(st), 22); g.box(0, (WH + 27) / 2, 0, q * 2, 27 - WH, q * 2); for (const a of [-1, 1]) for (const b of [-1, 1]) { g.set(C(st), 22); g.box(a * (q - .1), 14.5, b * (q - .1), 1.5, 26, 1.5); g.at(a * (q - .2), 0, b * (q - .2), 0, 0, 0, () => TOWN.pinnacle(g, 0, 27, 0, 5.5, 1.3)); } for (const r of [0, PI / 2, -PI / 2, PI]) g.at(0, 0, 0, 0, r, 0, () => g.at(0, 0, q + .02, 0, 0, 0, () => { for (const s of [-1, 1]) TOWN.gothic(g, s * q * .36, 18.5, 1.6, 23, { m: 1, glass: '#1a1a1c', t: .14 }); g.set(C('#c0ac8c'), 0); for (const y of [9.4, 17, 26.8]) g.box(0, y, .1, q * 2 + .5, .35, .4); for (let k = 0; k < 6; k++) g.box(-q + .9 + k * (q * 2 - 1.8) / 5, 27.6, -.15, .8, 1.2, .5); })); });
    },
    scenery(L, g, R) {
      const wm = this.W * 2, hm = this.H * 2;
      TOWN.lite = 2.4; for (const h of L.houses) TOWN.house(L, g, h, R); TOWN.lite = 0; for (const t of L.things) TOWN.thing(L, g, t, R);
      OPEN.ways(L, g, R);
      const shift = (O, fn) => { const n = L.lamps.length; g.at(O.x, 0, O.z, 0, 0, 0, fn); for (let i = n; i < L.lamps.length; i++) { const q = L.lamps[i]; L.lamps[i] = [q[0] + O.x, q[1], q[2] + O.z, ...q.slice(3)]; } };
      shift(this.HO, () => LBORO.hall(L, g, R)); shift(this.SO, () => LBORO.station(L, g, R));
      LBORO.carillon(g, ...this.car);
      for (const b of L.boats) g.at(b.x, 0, b.z, 0, b.turn ? PI / 2 : 0, 0, () => { const c = ['#1f5a4a', '#8a2430', '#24487a', '#c8862e'][b.c], l = b.l; g.set(C('#16181c'), 0); g.box(0, .1, 0, l * 2, .62, 2.2, .1); g.poly([[l, .4, -1], [l + 1.2, .5, 0], [l, .4, 1]], 0, -9, 0); g.box(l + .4, .12, 0, 1.1, .56, 1.2, .1); g.set(C('#a89a7c'), 1); g.box(0, .42, 0, l * 2, .04, 2.1); g.set(C(c), 0); g.box(0, .86, 0, l * 1.24, .9, 1.9, .05); g.set(C('#efe6d0'), 0); g.box(0, 1.33, 0, l * 1.28, .07, 2); g.set(C('#f0c83a'), 0); for (const s of [-1, 1]) g.box(0, .62, s * .965, l * 1.1, .05, .02); g.set(C('#ffdf9a'), 12); for (const s of [-1, 1]) for (let i = 0; i < 4; i++) g.at(-l * .45 + i * l * .3, .98, s * .97, PI / 2, 0, 0, () => g.cyl(.17, .17, .03, 12, -.015)); g.set(C('#2a2624'), 15); g.cyl(.09, .09, .7, 8, 1.35); g.set(C('#b8242e'), 0); for (let i = 0; i < 3; i++) g.at(l * .3 + i * .4, 1.36, .4, 0, 0, 0, () => { g.cyl(.12, .15, .2, 8); }); });
      /* bunting across the Market Place */
      for (const [x, y, hy] of [[735, 380, 7], [724, 440, 7.2], [714, 495, 7], [700, 550, 7.2], [690, 600, 7]]) { const [a, b] = this.c(...F(x, y)); LBORO.bunting(g, (a - 5) * 2, (a + 6) * 2, b * 2 + 1, hy, R); }
      /* stone parapets where the streets cross the Wood Brook */
      this.L0 = null; const L0 = this.layout().g; this.L0 = null; const N = this.W; for (let z = 1; z < this.H - 1; z++) for (let x = 1; x < N - 1; x++) { if (L0[z * N + x] !== 8) continue; for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (L.k[L.I(x + dx, z + dz)] === K.POND) { const px = x * 2 + 1 + dx * .9, pz = z * 2 + 1 + dz * .9; g.set(C('#a89a7c'), 22); g.box(px, .45, pz, dx ? .3 : 2, .9, dx ? 2 : .3); } }
      /* the country beyond: ground, rooftops, mill chimneys, and the November fair */
      g.set(C('#4c5a30'), 7); g.poly([[-300, -.14, -300], [wm + 300, -.14, -300], [wm + 300, -.14, hm + 300], [-300, -.14, hm + 300]], 0, -9, 0);
      for (let i = 0; i < 80; i++) { const a = i / 80 * TAU + R() * .08, x = wm / 2 + Math.cos(a) * (wm * .72 + R() * 50), z = hm / 2 + Math.sin(a) * (hm * .72 + R() * 50), w = 9 + R() * 7, d = 8 + R() * 4, h = 5 + R() * 5; if (x > -8 && x < wm + 8 && z > -8 && z < hm + 8) continue; g.at(x, 0, z, 0, R() * 3, 0, () => { g.set(C(['#7a4436', '#8a5240', '#6e5a4c'][i % 3]), 0); g.box(0, h / 2, 0, w, h, d); g.set(C(i % 2 ? '#454850' : '#6a3c30'), 3); for (const s of [-1, 1]) g.poly([[-w / 2, h, s * d / 2], [w / 2, h, s * d / 2], [w / 2, h + 3, 0], [-w / 2, h + 3, 0]], 0, 0, 0); }); }
      for (const [x, z, h] of [[-40, 90, 34], [wm + 36, 130, 40], [wm + 50, 290, 30], [90, -40, 36], [260, hm + 50, 32]]) { g.set(C('#7a4436'), 0); g.at(x, 0, z, 0, 0, 0, () => { g.cyl(2.6, 1.5, h, 12); g.set(C('#4a2c26'), 0); g.cyl(1.9, 1.9, 1.2, 12, h - 1); }); }
      g.at(120, 16, -34, 0, .2, 0, () => { const M = 24, r = 14; for (let i = 0; i < M; i++) { const a = i / M * TAU; g.set(C(i % 2 ? '#f0c83a' : '#d8343a'), 12); g.at(Math.cos(a) * r, Math.sin(a) * r, 0, 0, 0, a, () => g.box(0, 0, 0, .4, r * TAU / M + .1, .5)); if (i % 3 === 0) { g.set(C('#e8e4d8'), 0); g.at(Math.cos(a) * r / 2, Math.sin(a) * r / 2, 0, 0, 0, a, () => g.box(0, 0, 0, r, .16, .2)); g.set(C(['#d8343a', '#3a9ac8', '#f0c83a', '#7a3a9a'][i / 3 % 4]), 0); g.box(Math.cos(a) * r, Math.sin(a) * r - 1.4, 0, 1.9, 1.7, 1.5, .2); } } g.set(C('#e8e4d8'), 0); for (const s of [-1, 1]) g.at(s * 4.6, -8, .8, 0, 0, s * .5, () => g.box(0, 0, 0, .8, 19, .8)); });
    }
  });
  Object.assign(LEVELS[4], { size: [BORO.W, BORO.H], big: 1, yaw: 0, plan(L) { BORO.plan(L); } }); delete LEVELS[4].look;
})();
