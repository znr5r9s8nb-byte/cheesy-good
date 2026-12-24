/* Time Forgot – central Sleaford, laid out from the real map: station to Northgate, Westgate to Eastgate.
   Street layout traced from OpenStreetMap (© OpenStreetMap contributors). Coordinates below are points on that trace
   (x east, y south); the game squeezes distances to about half and widens the roads so there is room to play.
   Building heights and materials follow the district council's conservation area appraisal. Shop names are not real. */
'use strict';
const SLEAFORD = {
  X0: 290, Y0: 70, S: 4.5, W: 224, H: 232,
  /* map point to cell */
  c(x, y) { return [clamp(Math.round((x - this.X0) / this.S), 0, this.W - 1), clamp(Math.round((y - this.Y0) / this.S), 0, this.H - 1)]; },
  /* half width in cells, pavement included */
  ROADS: {
    northgate: { w: 3, p: [[655, 70], [660, 130], [664, 200], [658, 262], [660, 336]] },
    southgate: { w: 3, p: [[660, 336], [662, 388], [668, 432], [690, 490], [714, 537], [740, 588], [762, 628], [782, 668], [797, 705], [810, 745], [820, 795], [824, 835], [826, 870]] },
    eastgate: { w: 3, p: [[668, 350], [720, 346], [770, 336], [815, 322], [860, 302], [915, 281], [965, 262], [1000, 248], [1030, 225], [1050, 185], [1068, 140], [1085, 100]] },
    westgate: { w: 2, p: [[660, 333], [600, 337], [540, 342], [480, 354], [420, 366], [360, 372], [290, 378]] },
    watergate: { w: 2, p: [[665, 383], [620, 388], [570, 394], [510, 404], [480, 410]] },
    carre: { w: 3, p: [[781, 340], [795, 372], [815, 402], [832, 450], [860, 500], [890, 532], [915, 570], [933, 605], [945, 640], [938, 668]] },
    boston: { w: 3, p: [[800, 708], [830, 697], [885, 682], [938, 660], [990, 632], [1045, 612], [1090, 600]] },
    handley: { w: 2, p: [[782, 660], [820, 640], [870, 610], [915, 585]] },
    jermyn: { w: 2, p: [[712, 540], [690, 557], [640, 600], [590, 630]] },
    market: { w: 1, p: [[660, 265], [700, 258], [740, 250]] },
    navyard: { w: 1, p: [[820, 405], [860, 390], [890, 372], [915, 355], [925, 325]] },
    nagshead: { w: 1, p: [[795, 690], [750, 700], [700, 718], [650, 735]] },
    station: { w: 3, p: [[816, 838], [770, 832], [720, 822], [660, 813], [590, 800], [520, 788], [450, 770]] },
    newst: { w: 2, p: [[1045, 612], [1020, 570], [1000, 530], [985, 495]] },
    riverside: { w: 1, p: [[668, 440], [625, 437], [580, 432], [540, 415], [515, 405]] },
    kesteven: { w: 1, p: [[968, 262], [985, 305], [1000, 340], [1010, 380]] },
    /* the edges of town: out to the watermill, down Mareham Lane to the maltings, and round by the castle */
    coggles: { w: 2, p: [[1085, 100], [1130, 88], [1190, 84], [1290, 80]] }, riverwalk: { w: 1, p: [[1010, 380], [1060, 362], [1108, 300], [1140, 215], [1168, 140], [1178, 86]] },
    mareham: { w: 2, p: [[826, 870], [832, 930], [880, 985], [960, 1010], [1060, 1014], [1180, 1012], [1290, 1010]] }, maltyard: { w: 1, p: [[960, 1010], [966, 1064], [1120, 1068], [1282, 1066], [1282, 1012]] },
    castle: { w: 1, p: [[420, 366], [410, 420], [405, 500], [395, 560], [378, 600], [380, 690], [420, 735], [450, 770]] },
    church: { w: 2, p: [[752, 70], [756, 130], [748, 180], [735, 215], [700, 232], [664, 232]] }
  },
  RIVER: [{ w: 2, p: [[290, 480], [330, 470], [380, 458], [440, 450], [490, 428], [525, 415], [570, 420], [640, 430], [700, 440], [760, 460], [830, 455], [890, 462], [960, 470], [1010, 468], [1045, 445], [1075, 420], [1095, 392], [1135, 335], [1170, 255], [1200, 185], [1224, 140], [1232, 100], [1236, 70]] },
    { w: 1, p: [[290, 525], [340, 515], [420, 500], [500, 495], [580, 490], [640, 500], [690, 480], [720, 462]] }],
  RAIL: [[290, 773], [380, 793], [480, 818], [580, 844], [680, 868], [760, 880], [830, 887], [920, 894], [1090, 898], [1290, 902]],
  /* rectangles in map points: x0, y0, x1, y1 */
  PAVE: [[668, 252, 776, 338], [915, 350, 975, 420], [600, 640, 680, 700], [470, 500, 560, 560], [800, 500, 850, 545]],
  GREEN: [[742, 240, 830, 318], [900, 430, 990, 455], [1000, 110, 1090, 400], [290, 560, 440, 730], [880, 735, 1090, 860], [290, 75, 560, 280], [860, 75, 1000, 190], [290, 800, 480, 900], [1050, 110, 1160, 400], [1250, 100, 1290, 600], [1100, 420, 1290, 880], [900, 918, 1290, 990], [290, 915, 790, 1105], [990, 1080, 1290, 1105]],
  CARS: [[520, 620, 640, 690], [800, 500, 870, 560], [950, 330, 1000, 420], [440, 500, 500, 560], [460, 400, 520, 420], [310, 390, 420, 420]],
  /* landmarks: kind, map rectangle, height */
  LAND: [
    ['church', 763, 246, 821, 309, 0], ['sess', 618, 268, 645, 322, 11.5], ['timber', 686, 364, 720, 384, 6.35],
    ['hub', 925, 420, 962, 450, 12.4], ['mill', 870, 500, 896, 526, 21.6], ['museum', 832, 735, 870, 775, 7], ['stn', 650, 842, 745, 854, 6.6], ['library', 792, 356, 816, 392, 9], ['cog', 1190, 112, 1209, 140, 7.6], ['ruin', 340, 632, 354, 644, 5.4], ['ruin', 318, 664, 334, 668, 1.6],
    ...Array.from({ length: 9 }, (_, i) => [i === 4 ? 'mtow' : 'malt', 990 + i * 31, 1026, 1014 + i * 31, 1053, i === 4 ? 25 : 13.4]), ['timber', 620, 222, 642, 258, 6.35]
  ],
  /* each frontage: road, side (-1 left of travel, +1 right), from/to along the road 0..1, depth in cells, storeys, styles */
  ROWS: [
    ['northgate', -1, 0, .93, 4, 3, 'br st cr br ho'], ['northgate', 1, 0, .34, 4, 2, 'br ho br cr'], ['northgate', 1, .42, .66, 4, 2, 'cr br st'], ['northgate', 1, .76, .93, 4, 3, 'st br'],
    ['southgate', -1, .02, .17, 4, 3, 'st br cr'], ['southgate', -1, .24, .43, 4, 3, 'br cr ho st'], ['southgate', -1, .47, .68, 4, 3, 'cr br st br'], ['southgate', -1, .72, .91, 4, 2, 'br cr br'],
    ['southgate', 1, .02, .16, 4, 3, 'br cr st'], ['southgate', 1, .24, .42, 4, 3, 'br ho cr br'], ['southgate', 1, .46, .66, 4, 3, 'st br cr ho'], ['southgate', 1, .72, .92, 4, 2, 'br br ho'],
    ['eastgate', -1, .14, .55, 4, 2, 'st ho br bh'], ['eastgate', -1, .62, .9, 4, 2, 'ho br ho'], ['eastgate', 1, .03, .2, 4, 3, 'br st cr'], ['eastgate', 1, .28, .55, 4, 2, 'ho bh br st'],
    ['westgate', -1, .04, .95, 4, 2, 'br ho cr bh br st'], ['westgate', 1, .04, .42, 3, 2, 'st br ho'], ['westgate', 1, .5, .9, 3, 2, 'br cr br'],
    ['watergate', 1, .05, .8, 3, 2, 'br cr ho'],
    ['carre', -1, .02, .28, 4, 2, 'br cr ho'], ['carre', -1, .48, .92, 4, 2, 'br ho bh'], ['carre', 1, .05, .3, 4, 2, 'st br br'], ['carre', 1, .52, .9, 3, 2, 'cr br ho'],
    ['boston', -1, .08, .95, 4, 2, 'br ho cr br bh'], ['boston', 1, .06, .95, 4, 2, 'br br ho cr'],
    ['handley', -1, .1, .9, 3, 3, 'br br cr'], ['handley', 1, .1, .9, 3, 2, 'br cr'],
    ['jermyn', -1, .12, .92, 3, 2, 'ho br cr'], ['jermyn', 1, .12, .92, 3, 2, 'br ho'],
    ['station', 1, .06, .95, 4, 2, 'br br ho br'], ['newst', -1, .1, .9, 3, 2, 'br ho'], ['newst', 1, .1, .9, 3, 2, 'ho br'], ['church', -1, .05, .6, 3, 2, 'ho br cr'], ['market', 1, .1, .9, 3, 2, 'br cr'], ['kesteven', -1, .1, .95, 3, 2, 'br ho']
  ],
  /* points along a road, every step cells */
  walk(name, step = .5) { const p = this.ROADS[name].p.map(([x, y]) => [(x - this.X0) / this.S, (y - this.Y0) / this.S]), out = []; let L0 = 0; for (let i = 1; i < p.length; i++) { const [a, b] = p[i - 1], [c, d] = p[i], l = Math.hypot(c - a, d - b) || 1; for (let t = 0; t < l; t += step) out.push([a + (c - a) * t / l, b + (d - b) * t / l, (c - a) / l, (d - b) / l, L0 + t]); L0 += l; } out.len = L0; return out; },
  seg(pts, fn) { for (let i = 1; i < pts.length; i++) { const [a, b] = [(pts[i - 1][0] - this.X0) / this.S, (pts[i - 1][1] - this.Y0) / this.S], [c, d] = [(pts[i][0] - this.X0) / this.S, (pts[i][1] - this.Y0) / this.S], l = Math.hypot(c - a, d - b); for (let t = 0; t <= l; t += .4) fn(a + (c - a) * t / l, b + (d - b) * t / l, (c - a) / l, (d - b) / l); } },
  disc(x, z, r, fn) { for (let j = Math.floor(z - r); j <= z + r; j++) for (let i = Math.floor(x - r); i <= x + r; i++) if (i >= 0 && j >= 0 && i < this.W && j < this.H && Math.hypot(i + .5 - x, j + .5 - z) <= r) fn(i, j); },
  /* what is where: returns a grid of codes and the list of buildings (in cells) */
  layout() {
    if (this.L0) return this.L0; const W = this.W, H = this.H, g = new Uint8Array(W * H), B = [], R0 = seeded(1794), I = (x, z) => z * W + x;
    /* 0 ground, 1 road, 2 paving, 3 green, 4 car park, 5 water, 6 rail, 7 building, 8 bridge */
    const rect = (x0, y0, x1, y1, v) => { const [a, b] = this.c(x0, y0), [c, d] = this.c(x1, y1); for (let z = b; z <= d; z++) for (let x = a; x <= c; x++) g[I(x, z)] = v; };
    for (const r of this.GREEN) rect(...r, 3); for (const r of this.PAVE) rect(...r, 2); for (const r of this.CARS) rect(...r, 4);
    for (const r of this.RIVER) this.seg(r.p, (x, z) => this.disc(x, z, r.w + .6, (i, j) => g[I(i, j)] = 5));
    this.seg(this.RAIL, (x, z) => this.disc(x, z, 2.2, (i, j) => g[I(i, j)] = 6));
    for (const n in this.ROADS) { const r = this.ROADS[n]; this.seg(r.p, (x, z) => this.disc(x, z, r.w + .3, (i, j) => { const k = I(i, j); g[k] = g[k] === 5 || g[k] === 8 ? 8 : 1; })); }
    const free = (x0, z0, x1, z1, gap = 0) => { if (x0 < 1 || z0 < 1 || x1 > W - 2 || z1 > H - 2) return false; for (let z = z0 - gap; z <= z1 + gap; z++) for (let x = x0 - gap; x <= x1 + gap; x++) { const v = g[I(x, z)]; if (v === 1 || v >= 5) return false; } return true; };
    const add = (x0, z0, x1, z1, kind, h, ax, f, o) => { const b = { c: [x0, z0, x1, z1], kind, h, ax, f, ...o }; B.push(b); for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) g[I(x, z)] = 7; return b; };
    for (const [kind, x0, y0, x1, y1, h] of this.LAND) { const [a, b] = this.c(x0, y0), [c, d] = this.c(x1, y1); add(a, b, c, d, kind, h, c - a > d - b ? 'x' : 'z', 'nsew', { land: 1 }); }
    let row = 0; for (const [road, side, from, to, depth, storeys, styles] of this.ROWS) {
      const pts = this.walk(road, .25), hw = this.ROADS[road].w, seq = styles.split(' '); let s = from * pts.len, n = 0; row++;
      while (s < to * pts.len - 2.5) {
        const w = R0() < .5 ? 3 : 4, part = pts.filter(q => q[4] >= s && q[4] < s + w); if (part.length < 4) break;
        const mid = part[part.length >> 1], vert = Math.abs(mid[3]) >= Math.abs(mid[2]); /* side: right of travel is (-dz, dx) */
        const nx = -mid[3] * side, nz = mid[2] * side, sg = vert ? Math.sign(nx) : Math.sign(nz), along = part.map(q => vert ? q[1] : q[0]), a0 = Math.round(Math.min(...along)), a1 = Math.max(a0 + 2, Math.round(Math.max(...along)));
        const slope = vert ? Math.abs(mid[3]) : Math.abs(mid[2]), edge = part.map(q => (vert ? q[0] : q[1]) + sg * (hw + .5) / Math.max(.6, slope));
        let placed = false;
        for (let push = 0; push < 4 && !placed; push++) { const near = Math.round((sg > 0 ? Math.max(...edge) : Math.min(...edge)) + sg * push); for (let d = depth; d >= 2 && !placed; d--) { const far = near + sg * (d - 1), lo = Math.min(near, far), hi = Math.max(near, far), r = vert ? [lo, a0, hi, a1 - 1] : [a0, lo, a1 - 1, hi]; if (free(...r)) { add(...r, seq[n % seq.length], 3.8 + (storeys - 1 + (R0() < .18 ? (storeys > 2 ? -1 : 1) : 0)) * 2.75, vert ? 'z' : 'x', vert ? (sg > 0 ? 'we' : 'ew') : (sg > 0 ? 'ns' : 'sn'), { row: n, run: row }); placed = true; } } }
        s += placed ? a1 - a0 : 1; if (placed) n++;
      }
    }
    return this.L0 = { g, B };
  },
  /* ---- where the game's people and things go, as map points ---- */
  RND: [[705, 300], [790, 334], [655, 300], [648, 244], [885, 300], [955, 268], [1055, 150], [1172, 160], [900, 372], [930, 462], [868, 512], [772, 722], [678, 440], [702, 832], [1118, 1066], [372, 640], [430, 348], [655, 90]],
  FOLK: { post: [[345, 368], [712, 266]], baker: [[660, 100], [700, 325]], lolly: [[975, 635], [745, 268]], butcher: [[700, 815], [748, 325]], smith: [[1062, 140], [690, 340]], bell: [[790, 290], [760, 318]], ticket: [[735, 826], [685, 285]], brew: [[955, 455], [735, 318]] },
  RACE: [{ n: 'Market roofs', at: [715, 325], t: [75, 55], p: [[760, 340], [860, 305], [900, 350], [860, 400], [812, 395], [780, 345], [690, 350], [690, 300], [720, 300]] }, { n: 'Down to the station', at: [662, 360], t: [95, 70], p: [[668, 432], [714, 537], [762, 628], [797, 712], [826, 800], [770, 830], [700, 820], [797, 712], [938, 660], [860, 500], [781, 345]] }],
  COAL: [[700, 290], [750, 340], [662, 200], [660, 130], [720, 232], [755, 100], [600, 340], [450, 360], [350, 375], [560, 397], [430, 500], [350, 470], [870, 300], [1000, 248], [1068, 140], [1050, 350], [930, 440], [860, 390], [915, 355], [990, 340], [815, 402], [890, 532], [933, 605], [1045, 612], [1000, 530], [690, 490], [740, 588], [640, 600], [590, 630], [782, 668], [870, 610], [750, 700], [820, 795], [660, 813], [520, 788], [330, 700], [940, 800], [1040, 760], [500, 540], [830, 520]],
  CHEST: [[752, 255], [640, 255], [500, 412], [915, 325], [1085, 100], [560, 540], [320, 580], [975, 450], [650, 735], [870, 880], [430, 290], [930, 150], [985, 500], [450, 770], [300, 378], [1060, 620]],
  TAXI: [['the Market Place', 705, 300], ['St Denys’ Church', 790, 334], ['the Sessions House', 652, 300], ['Northgate', 660, 100], ['Eastgate', 965, 262], ['Lollycocks Field', 1068, 150], ['Navigation House', 890, 372], ['the Hub', 940, 462], ['Money’s Mill', 870, 512], ['Boston Road', 1045, 612], ['the Monument', 778, 722], ['Jermyn Street', 600, 626], ['Westgate', 360, 372], ['the station', 700, 815]],
  TROL: [[712, 330], [662, 210], [450, 358], [965, 262], [890, 532], [797, 720], [690, 815], [985, 640]],
  /* the nearest open cell to a map point that can be walked to from the Market Place */
  snap(L, x, y, seen) { const [cx, cz] = this.c(x, y); for (let r = 0; r < 30; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue; const a = cx + i, b = cz + j; if (a < 1 || b < 1 || a >= this.W - 1 || b >= this.H - 1) continue; const q = L.I(a, b); if (seen[q] && L.k[q] === K.FLOOR) return [a, b]; } return this.SEED || [96, 51]; },
  /* the nearest reachable spot with a building at its shoulder, for things that hang on walls */
  wall(L, x, y, seen) { const [cx, cz] = this.c(x, y), D = [[0, -1], [1, 0], [0, 1], [-1, 0]]; for (let r = 0; r < 30; r++) for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) { if (Math.max(Math.abs(i), Math.abs(j)) !== r) continue; const a = cx + i, b = cz + j; if (a < 2 || b < 2 || a >= this.W - 2 || b >= this.H - 2 || !seen[L.I(a, b)]) continue; for (let d = 0; d < 4; d++) { const [u, v] = D[d], h = L.hid[L.I(a + u, b + v)]; if (h >= 0 && L.hid[L.I(a + u + Math.abs(v), b + v + Math.abs(u))] === h && L.hid[L.I(a + u - Math.abs(v), b + v - Math.abs(u))] === h) return [a, b, d]; } } return [96, 51, 0]; },
  reach(L) { const seen = new Uint8Array(L.W * L.H), s = L.I(...(this.SEED || [96, 55])), q = [s]; seen[s] = 1; for (let h = 0; h < q.length; h++) for (const d of [1, -1, L.W, -L.W]) { const n = q[h] + d; if (n >= 0 && n < seen.length && !seen[n] && L.k[n] === K.FLOOR) { seen[n] = 1; q.push(n); } } return seen; },
  /* ================= building it ================= */
  plan(L) {
    const { g, B } = this.layout(), T = TOWN, H = L.houses = [], R0 = seeded(1066), W = this.W, HH = this.H; L.things = []; L.hill = () => 0;
    const FL = [[21, '#6c675e'], [14, '#565a60'], [21, '#8a8276'], [7, '#5f6f3e'], [14, '#6c6a6c'], [2, '#3a4a4a'], [2, '#4c4038'], [21, '#6c675e'], [21, '#8a8478']].map(([m, c]) => [m, ...C(c)]);
    for (let z = -1; z <= HH; z++) for (let x = -1; x <= W; x++) { const i = L.I(x, z), edge = x < 0 || z < 0 || x >= W || z >= HH, v = edge ? 3 : g[z * W + x]; L.k[i] = edge ? K.WALL : v === 5 ? K.POND : K.FLOOR; L.fm.set(FL[v], i * 4); }
    /* buildings */
    const KIND = { st: ['shop', T.LIM, 22], ho: ['home', T.HON, 22], br: ['shop', T.BRK, 4], bh: ['home', T.BR2, 4], cr: ['shop', T.PAL, 0] }, LK = { church: [T.CHU, 22], sess: [T.HON, 22], timber: ['#e6ddca', 0], hub: [T.BR2, 4], mill: [T.BR2, 4], stn: [T.BRK, 4], museum: [T.LIM, 22], library: [T.BR2, 4], cog: [T.BRK, 4], ruin: ['#a89a7c', 22], malt: [T.BR2, 4], mtow: [T.BR2, 4] };
    const put = (b) => { const [x0, z0, x1, z1] = b.c, k = KIND[b.kind], lk = LK[b.kind], q = { x0: x0 * 2, z0: z0 * 2, x1: x1 * 2 + 2, z1: z1 * 2 + 2, h: b.h, kind: k ? k[0] : b.kind === 'museum' || b.kind === 'library' ? 'home' : b.kind, col: k ? k[1] : lk[0], mat: k ? k[2] : lk[1], ax: b.ax, f: b.f, id: H.length, row: b.row, run: b.run, land: b.land }; H.push(q); for (let z = z0; z <= z1; z++) for (let x = x0; x <= x1; x++) { const i = L.I(x, z); L.k[i] = K.WALL; L.hid[i] = q.id; } return q; };
    for (const b of B) { const q = put(b); if (q.kind === 'church') { q.dx = q.x0 - 22; q.dz = q.z0 + 6; q.h = 12; this.ch0 = q; } if (q.kind === 'timber') { q.f = 'ew'; q.ax = 'z'; } }
    /* back yards: sheds and rear ranges, so the streets feel closed in without filling every gap */
    const clear = (x0, z0, x1, z1) => { if (x0 < 1 || z0 < 1 || x1 >= W - 1 || z1 >= HH - 1) return false; for (let z = z0 - 2; z <= z1 + 2; z++) for (let x = x0 - 2; x <= x1 + 2; x++) { if (x < 0 || z < 0 || x >= W || z >= HH) continue; const v = g[z * W + x]; if (v === 1 || v >= 5 || L.hid[L.I(x, z)] >= 0 || x >= x0 && x <= x1 && z >= z0 && z <= z1 && v !== 0) return false; } return true; };
    for (let n = 0, tries = 0; n < 55 && tries < 2000; tries++) { const w = 3 + (R0() * 4 | 0), d = 3 + (R0() * 3 | 0), x = 2 + (R0() * (W - 10) | 0), z = 2 + (R0() * (HH - 10) | 0); if (!clear(x, z, x + w - 1, z + d - 1)) continue; const s = ['br', 'bh', 'br', 'ho'][n % 4]; put({ c: [x, z, x + w - 1, z + d - 1], kind: s, h: 3.8 + (R0() < .4 ? 2.75 : 0), ax: w > d ? 'x' : 'z', f: ['n', 's', 'e', 'w'][n % 4] }); n++; }
    for (let z = 0; z < HH; z++) for (let x = 0; x < W; x++) { const i = L.I(x, z); if (L.hid[i] >= 0) { const h = H[L.hid[i]], y = h.kind === 'mill' ? (Math.hypot(x * 2 + 1 - (h.x0 + h.x1) / 2, z * 2 + 1 - (h.z0 + h.z1) / 2) < 5.6 ? 23 : .1) : OPEN.roofY(h, x * 2 + 1, z * 2 + 1); L.top[i] = Math.min(y, 40); } }
    let seen = this.reach(L);
    /* ways up: a ladder or a shop awning every few doors */
    const D = { n: [0, -1], e: [1, 0], s: [0, 1], w: [-1, 0] }, lad = (h, f) => { const [a, b] = D[f], mx = (h.x0 + h.x1) / 4 | 0, mz = (h.z0 + h.z1) / 4 | 0, x = a ? (a > 0 ? h.x1 / 2 - 1 : h.x0 / 2) : mx, z = b ? (b > 0 ? h.z1 / 2 - 1 : h.z0 / 2) : mz, o = L.I(x + a, z + b); if (!seen[o] || L.k[o] !== K.FLOOR) return false; const px = x * 2 + 1 + a * 1.04, pz = z * 2 + 1 + b * 1.04; L.lads.push({ x: px, z: pz, nx: a, nz: b, y1: OPEN.roofY(h, x * 2 + 1 + a * .9, z * 2 + 1 + b * .9), y0: 0 }); return true; };
    for (const h of H) { if (h.row === undefined) continue; const f = h.f[0], [a, b] = D[f], mx = (h.x0 + h.x1) / 2, mz = (h.z0 + h.z1) / 2; if (h.row % 4 === 1) lad(h, f); else if (h.kind === 'shop' && h.row % 2 === 0) { const fx = a > 0 ? h.x1 : a < 0 ? h.x0 : mx, fz = b > 0 ? h.z1 : b < 0 ? h.z0 : mz, w = (a ? h.z1 - h.z0 : h.x1 - h.x0) / 2 - .5; h.awn = [f, w]; L.slab(a ? Math.min(fx, fx + a * 1.7) : fx - w, b ? Math.min(fz, fz + b * 1.7) : fz - w, a ? Math.max(fx, fx + a * 1.7) : fx + w, b ? Math.max(fz, fz + b * 1.7) : fz + w, 2.65, { b: 1 }); } }
    /* the church: up to the aisle roof, then the nave */
    const ch = this.ch0; lad(ch, 'e') || lad(ch, 'w'); L.lads.push({ x: ch.x0 + 7, z: ch.z0 + 16, nx: -1, nz: 0, y0: 9.5, y1: 13.9 });
    for (const h of H) if (h.kind === 'sess' || h.kind === 'hub' || h.kind === 'mtow') h.kind === 'mtow' && lad(h, 'n') || lad(h, 'e') || lad(h, 'w') || lad(h, 's');
    /* planks spiralling up Money's Mill */
    const mill = H.find(h => h.kind === 'mill'), mx = (mill.x0 + mill.x1) / 2, mz = (mill.z0 + mill.z1) / 2; this.mill = [mx, mz];
    for (let i = 0; i < 14; i++) { const a = 2.4 + i * .47, r = 6.6, x = mx + Math.cos(a) * r, z = mz + Math.sin(a) * r; L.slab(x - 1.15, z - 1.15, x + 1.15, z + 1.15, 1.5 + i * 1.52, { w: 1 }); } L.slab(mx - 5.3, mz - 5.3, mx + 5.3, mz + 5.3, 21.45, {}); L.cyls = [{ x: mx, z: mz, r: 5, y0: -5, y1: 21.2 }, { x: mx, z: mz, r: 3.6, y0: 21.2, y1: 27 }];
    /* lines to slide down */
    const zip = (a, b, sag = .9) => L.zips.push({ a, b, sag, l: Math.max(4, Math.hypot(b[0] - a[0], b[1] - a[1], b[2] - a[2])) }), P2 = (x, y, h) => { const [cx, cz] = this.c(x, y); return [cx * 2 + 1, h, cz * 2 + 1]; };
    zip([ch.x0 + 14, 17.2, ch.z0 + 19], P2(660, 360, 5), .8); zip([mx, 24.6, mz - 4.5], P2(800, 420, 6), 1.4); zip([mx, 24.6, mz + 4.5], P2(940, 640, 5), 1.4); { const t = H.find(h => h.kind === 'mtow'); if (t) { zip([(t.x0 + t.x1) / 2, 28.4, t.z0 + 1.5], P2(1090, 940, 4), 1.6); zip([t.x0 + 1.5, 28.4, (t.z0 + t.z1) / 2], P2(900, 985, 4), 2.2); } }
    /* things standing about */
    const used = new Set(), T1 = (k, x, z, o = {}) => { const tall = /tree|yew|lamp|fountain|cross|phone/.test(k), i = L.I(x, z); if (x < 1 || z < 1 || x >= W - 1 || z >= HH - 1 || L.k[i] !== K.FLOOR || L.lads.some(q => Math.hypot(q.x + q.nx - x * 2 - 1, q.z + q.nz - z * 2 - 1) < 1.3)) return false; L[tall ? 'tall' : 'low'](x, z); if (k === 'stall') { L.std[i] = 2.5; L.bnc.add(i); } else if (k === 'car') L.std[i] = 1.4; else if (k === 'grave') L.std[i] = 1; if (!o.off) L.things.push({ k, x: L.world(x, z)[0], z: L.world(x, z)[1], ...o }); used.add(i); return true; };
    const at = (k, x, y, o) => T1(k, ...this.c(x, y), o);
    /* the Market Place: stalls, fountain, phone boxes */
    for (const [x, y, c, yel] of [[696, 280, 0], [714, 280, 1, 1], [734, 280, 2], [696, 316, 1], [748, 300, 2], [748, 316, 0, 1]]) at('stall', x, y, { c, y: yel, ry: x > 730 ? -PI / 2 : 0 });
    at('fountain', 722, 297); at('phone', 752, 338); at('post', 676, 316); at('phone', 700, 798);
    { const [x, z] = this.c(770, 716); T1('cross', x, z, { dx: 1, dz: 1 }); for (const [a, b] of [[1, 0], [0, 1], [1, 1]]) T1('cross', x + a, z + b, { off: 1 }); }
    /* lamps down both sides of every street */
    let n = 0; for (const name in this.ROADS) { const r = this.ROADS[name], pts = this.walk(name, 1); for (let i = 4; i < pts.length; i += 11) { const [x, z, dx, dz] = pts[i], s = n++ % 2 ? 1 : -1; T1('lamp', Math.floor(x - dz * s * (r.w - .2)), Math.floor(z + dx * s * (r.w - .2))); } }
    /* cars in the car parks, and at the kerb */
    for (const [x0, y0, x1, y1] of this.CARS) { const [a, b] = this.c(x0, y0), [c, d] = this.c(x1, y1); for (let z = b + 2; z < d - 2; z += 7) for (let x = a + 2; x < c - 1; x += 3) if (R0() < .45 && L.k[L.I(x, z + 1)] === K.FLOOR && T1('car', x, z, { ry: 0, c: ['#7a2a2c', '#c8b88a', '#3a5a6a', '#4a6a3a', '#8a8a90'][n++ % 5] })) T1('car', x, z + 1, { off: 1 }); }
    for (const [a, b] of [[842, 290], [868, 280]]) { at('grave', a, b); }
    for (const [x, y] of [[752, 250], [760, 258], [748, 270], [830, 258], [836, 280], [826, 300], [756, 240], [806, 240], [822, 240], [838, 296], [830, 246]]) at('grave', x, y); at('yew', 745, 245); at('yew', 838, 252);
    /* trees on the green places, barrels behind the buildings */
    for (const [x0, y0, x1, y1] of this.GREEN) { const [a, b] = this.c(x0, y0), [c, d] = this.c(x1, y1), count = Math.round((c - a) * (d - b) / 120); for (let i = 0; i < count; i++) { const x = a + (R0() * (c - a) | 0), z = b + (R0() * (d - b) | 0); if (g[z * W + x] === 3) T1('tree', x, z); } }
    for (let k = 0, t = 0; k < 24 && t < 600; t++) { const h = H[R0() * H.length | 0], x = (R0() < .5 ? h.x0 / 2 - 1 : h.x1 / 2), z = h.z0 / 2 + (R0() * (h.z1 - h.z0) / 2 | 0); if (x > 1 && z > 1 && x < W - 1 && z < HH - 1 && g[z * W + x] === 0 && T1('barrel', x, z)) k++; }
    for (const [x, y] of [[640, 140], [900, 440], [960, 440], [505, 560], [1030, 640], [560, 360]]) at('tree', x, y);
    /* everyone and everything the game needs, on ground that can be reached */
    this.front = new Uint8Array(W * HH); for (let z = 0; z < HH; z++) for (let x = 0; x < W; x++) { const v = g[z * W + x]; if (v === 1 || v === 2 || v === 8) this.disc(x + .5, z + .5, 3, (i, j) => this.front[j * W + i] = 1); }
    seen = this.reach(L); const S = (p) => this.snap(L, p[0], p[1], seen), world = ([a, b]) => [a * 2 + 1, b * 2 + 1];
    L.put('phoenix', ...S([680, 260]), 3); L.put('gacha', ...S([680, 322]), 1); L.put('forge', ...S([690, 340]), 0); L.put('chai', ...S([360, 378]), 2); L.put('matcha', ...S([1070, 135]), 3); L.put('oolong', ...S([700, 820]), 3); L.put('double', ...S([930, 455]), 3);
    for (const [w, x, y] of [['buzz', 740, 345], ['drum', 480, 355], ['comet', 660, 110], ['long', 795, 430], ['star', 955, 440], ['comet', 735, 825], ['buzz', 940, 660]]) L.gun(w, ...this.wall(L, x, y, seen));
    for (const [s, x, y] of [['sMkt', 752, 330], ['sNgate', 640, 230], ['sSgate', 700, 420], ['sBull', 700, 500]]) { L.deco(s, ...this.wall(L, x, y, seen), 2.75); }
    const O = OPEN; O.RND = O.SL.RND; O.FOLK = O.SL.FOLK; O.RND.forEach((r, i) => { const [a, b] = S(this.RND[i]); r[2] = a; r[3] = b; r[4] = 0; });
    for (const f of O.FOLK) { const q = this.FOLK[f.id]; f.at = S(q[0]); f.st = S(q[1]); f.up = 0; }
    { const f = O.FOLK.find(q => q.id === 'bell'); f.at = [(ch.x0 + 14) / 2 | 0, (ch.z0 + 5) / 2 | 0]; f.up = 1; }
    O.RACE = this.RACE.map(r => ({ n: r.n, at: S(r.at), t: r.t, p: r.p.map(S) }));
    O.COAL = this.COAL.map(S); O.CHEST = this.CHEST.map(S); O.TROL = this.TROL.map(S); TAXI.STOPS = this.TAXI.map(([n, x, y]) => [n, ...S([x, y])]);
    const wick = S([722, 300]); O.W = { x: world(wick)[0], z: world(wick)[1] }; L.def.start = S([722, 336]); L.def.stage = world(S([722, 320])); L.def.bolt = [ch.dx + 36, 46, ch.dz + 19]; O.seen = seen; L.town = { RND: O.RND, FOLK: O.FOLK, RACE: O.RACE, COAL: O.COAL, CHEST: O.CHEST, TROL: O.TROL, TAXI: TAXI.STOPS, W: O.W, seen };
  },
  /* ================= how it looks ================= */
  scenery(L, g, S) {
    const O = OPEN, [mx, mz] = this.mill, W = O.W, wm = this.W * 2, hm = this.H * 2;
    TOWN.lite = 1.6; for (const h of L.houses) TOWN.house(L, g, h, S); TOWN.lite = 0; for (const t of L.things) TOWN.thing(L, g, t, S);
    O.ways(L, g, S);
    /* railway, with sleepers and two rails */
    this.seg(this.RAIL, () => { }); const rp = this.RAIL.map(([x, y]) => [(x - this.X0) / this.S * 2, (y - this.Y0) / this.S * 2]);
    for (let i = 1; i < rp.length; i++) { const [a, b] = rp[i - 1], [c, d] = rp[i], l = Math.hypot(c - a, d - b), yaw = Math.atan2(c - a, d - b), ux = (c - a) / l, uz = (d - b) / l; for (let t = 0; t < l; t += 1.6) g.at(a + ux * t, 0, b + uz * t, 0, yaw, 0, () => { g.set(C('#4a3626'), 1); g.box(0, .04, 0, 2.8, .08, .32); }); g.set(C('#a8a098'), 15); for (const s of [-.75, .75]) g.tube([a - uz * s, .14, b + ux * s], [c - uz * s, .14, d + ux * s], .06, .06, 4); }
    /* stone parapets where the roads cross the river */
    const L0 = this.layout().g, N = this.W; for (let z = 1; z < this.H - 1; z++) for (let x = 1; x < N - 1; x++) { if (L0[z * N + x] !== 8) continue; for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (L0[(z + dz) * N + x + dx] === 5) { const px = x * 2 + 1 + dx * .9, pz = z * 2 + 1 + dz * .9; g.set(C('#a89a7c'), 22); g.box(px, .45, pz, dx ? .3 : 2, .9, dx ? 2 : .3); g.set(C('#c8bc9c'), 0); g.box(px, .94, pz, dx ? .42 : 2, .1, dx ? 2 : .42); } }
    /* Wick's post: the stepped market cross */
    g.at(W.x, 0, W.z, 0, PI / 8, 0, () => { g.set(C('#9a8c70'), 22); g.cyl(2.7, 2.7, .3, 8); g.cyl(2.1, 2.1, .3, 8, .3); g.cyl(1.5, 1.5, .3, 8, .6); g.set(C('#b8a888'), 0); g.cyl(.3, .2, 2.7, 8, .9); g.set(C('#2a2624'), 15); g.tube([0, 3.5, 0], [0, 3.95, 0], .07, .05, 6); for (const s of [-1, 1]) g.tube([0, 3.55, 0], [s * .7, 3.95, 0], .05, .04, 6); });
    /* the country beyond: ground, rooftops, trees, and the maltings on the skyline */
    g.set(C('#39402c'), 7); g.poly([[-300, -.14, -300], [wm + 300, -.14, -300], [wm + 300, -.14, hm + 300], [-300, -.14, hm + 300]], 0, -9, 0);
    for (let i = 0; i < 70; i++) { const a = i / 70 * TAU + S() * .08, x = wm / 2 + Math.cos(a) * (wm * .72 + S() * 50), z = hm / 2 + Math.sin(a) * (hm * .72 + S() * 50), w = 9 + S() * 7, d = 8 + S() * 4, h = 5 + S() * 5; if (x > -8 && x < wm + 8 && z > -8 && z < hm + 8) continue; g.at(x, 0, z, 0, S() * 3, 0, () => { g.set(C(['#7a4c40', '#8e8268', '#6e665c'][i % 3]), 0); g.box(0, h / 2, 0, w, h, d); g.set(C(i % 2 ? '#40454c' : '#6a4236'), 3); for (const s of [-1, 1]) g.poly([[-w / 2, h, s * d / 2], [w / 2, h, s * d / 2], [w / 2, h + 3, 0], [-w / 2, h + 3, 0]], 0, 0, 0); }); }
  }
};
