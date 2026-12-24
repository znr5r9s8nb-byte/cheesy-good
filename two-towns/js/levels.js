/* Time Forgot – the three districts: colour scripts, floor plans, scenery, navigation and bullet tests. */
'use strict';
const CS = 2, WH = 3.3, OFF = 5;
const K = { VOID: 0, FLOOR: 1, WALL: 2, OUT: 3, WIN: 4, DOOR: 5, LOW: 6, TALL: 7, POND: 8 };
const nrm = a => { const l = Math.hypot(...a); return a.map(x => x / l); };

const THEME = [
  { style: 0, sun: nrm([-.52, .5, -.62]), skySun: nrm([-.46, .2, -.86]), sunC: [1.1, .84, .66], amb: [.46, .34, .58], rim: [1, .34, .26], top: C('#140c30'), mid: C('#7a1c3e'), hor: C('#ff6a34'), cl: C('#b83a3e'), cs: C('#2e0f2c'), fog: C('#8e3340'), fogP: [26, .0065, .62], ink: C('#0c0410'), ray: .42, puddle: .85, air: 1 },
  { style: 1, sun: nrm([.5, .62, -.55]), skySun: nrm([.42, .34, -.84]), sunC: [.78, .84, 1.12], amb: [.42, .36, .66], rim: [1, .2, .5], top: C('#07071f'), mid: C('#25104e'), hor: C('#c21a56'), cl: C('#43337e'), cs: C('#160e38'), fog: C('#471c66'), fogP: [18, .011, .76], ink: C('#04020c'), ray: .22, mirror: 1, air: 1.3 },
  { style: 2, sun: nrm([.45, .6, -.5]), skySun: nrm([.45, .6, -.5]), sunC: [.98, .92, 1.02], amb: [.38, .4, .64], rim: [1, .3, .4], top: C('#04040f'), mid: C('#0e2f42'), hor: C('#3f9c8a'), cl: C('#6a4a8e'), cs: C('#20143e'), fog: C('#1f5058'), fogP: [26, .008, .66], ink: C('#040210'), ray: .4, mirror: .8 }
];

const LEVELS = [
  {
    name: 'Thunder Peak Dojo', short: 'Dojo', jp: '雷峰道場', blurb: 'A dojo under a dying sun. Four rooms in a loop, with room to run.', start: [17, 22], yaw: 0, stage: [35, 37],
    plan(L) {
      L.room(11, 12, 22, 24, 2, '#a88470'); L.room(3, 12, 9, 24, 1, '#8a5a40'); L.room(24, 12, 30, 24, 7, '#6a7a40'); L.room(7, 3, 26, 10, 2, '#9c7068');
      L.door(750, [[10, 17], [10, 18]], 'Training hall'); L.door(750, [[23, 17], [23, 18]], 'Garden'); L.door(1000, [[7, 11], [8, 11]], 'Shrine'); L.door(1000, [[25, 11], [26, 11]], 'Shrine'); L.door(1250, [[16, 11], [17, 11]], 'Shrine gate');
      for (const w of [[13, 25], [17, 25], [21, 25], [2, 15], [2, 21], [31, 15], [31, 21], [12, 2], [21, 2], [6, 6], [27, 6]]) L.win(...w);
      for (const c of [[13, 13], [21, 13], [12, 22], [22, 22], [5, 16], [7, 21], [14, 7], [19, 7]]) L.low(...c); for (const c of [[9, 5], [9, 8], [24, 5], [24, 8], [6, 14], [6, 22]]) L.tall(...c); for (const c of [[26, 17], [27, 17], [26, 18], [27, 18], [28, 18]]) L.pond(...c);
      L.put('phoenix', 11, 21, 1); L.put('chai', 3, 23, 1); L.put('matcha', 30, 13, 3); L.put('oolong', 11, 3, 2); L.put('double', 22, 3, 2); L.put('gen', 16, 3, 2); L.put('forge', 17, 6, 0); L.put('gacha', 29, 23, 0);
      L.gun('buzz', 10, 14, 1); L.gun('drum', 23, 14, 3); L.gun('comet', 2, 18, 1); L.gun('long', 18, 2, 2);
      L.deco('sDojo', 14, 11, 2, 2.6);
    }
  },
  {
    name: 'Neon Harbour', short: 'Harbour', jp: 'ネオン港', blurb: 'Rain, tight alleys and a dockyard. Corners come fast.', start: [17, 25], yaw: 0, stage: [34, 40],
    plan(L) {
      L.room(13, 10, 20, 26, 14, '#4a4a7c'); L.room(3, 16, 11, 26, 6, '#6a5a9a'); L.room(6, 10, 8, 14, 14, '#4a4a7c'); L.room(22, 14, 33, 26, 14, '#454a78'); L.room(5, 2, 18, 8, 2, '#7a6aa8'); L.room(20, 2, 33, 8, 6, '#5a6a9a'); L.room(22, 9, 33, 12, 6, '#5a6a9a');
      L.door(750, [[12, 20], [12, 21]], 'Arcade'); L.door(1000, [[21, 22], [21, 23]], 'Dockyard'); L.door(1000, [[16, 9], [17, 9]], 'Night market'); L.door(750, [[7, 15]], 'Back alley'); L.gap(7, 9); L.door(1250, [[27, 13], [28, 13]], 'Control tower'); L.door(1250, [[19, 5], [19, 6]], 'Control tower');
      for (const w of [[14, 27], [17, 27], [20, 27], [2, 18], [2, 24], [7, 27], [34, 17], [34, 23], [28, 27], [8, 1], [14, 1], [24, 1], [30, 1], [34, 6]]) L.win(...w);
      for (const c of [[14, 13], [19, 16], [14, 23], [5, 19], [9, 23], [24, 17], [25, 17], [30, 20], [30, 21], [25, 24], [8, 5], [15, 5], [24, 8], [29, 5]]) L.low(...c); for (const c of [[19, 11], [6, 22], [28, 17], [11, 4], [23, 5], [30, 9]]) L.tall(...c);
      L.put('phoenix', 13, 17, 1); L.put('oolong', 3, 21, 1); L.put('chai', 5, 3, 1); L.put('matcha', 32, 26, 0); L.put('double', 33, 9, 3); L.put('gen', 27, 3, 2); L.put('forge', 27, 7, 0); L.put('gacha', 11, 17, 3);
      L.gun('buzz', 12, 15, 1); L.gun('drum', 21, 19, 3); L.gun('comet', 11, 1, 2); L.gun('long', 21, 25, 1); L.gun('comet', 34, 20, 3);
      L.deco('sPort', 14, 9, 2, 2.6); L.deco('sRamen', 12, 12, 1, 2.1); L.deco('sKara', 21, 12, 3, 2.1); L.deco('sGame', 12, 24, 1, 2.1); L.deco('sCafe', 21, 25, 3, 2.1); L.deco('sOpen', 12, 25, 3, 2.3); L.deco('sGame', 2, 21, 1, 2.1); L.deco('sRamen', 4, 6, 1, 2.1); L.deco('sKara', 19, 3, 3, 2.1);
    }
  },
  {
    name: 'Comet Citadel', short: 'Citadel', jp: '彗星城', blurb: 'A broken fortress in the sky. Rifts open under your feet and never close.', start: [17, 22], yaw: 0, stage: [36, 36],
    plan(L) {
      L.room(12, 12, 23, 23, 9, '#3c3a78'); L.room(13, 3, 22, 10, 2, '#5a4f98'); L.room(13, 25, 22, 31, 2, '#5a4f98'); L.room(3, 13, 10, 22, 6, '#4a5a98'); L.room(25, 13, 32, 22, 6, '#4a5a98'); L.room(4, 5, 11, 11, 9, '#3c3a78'); L.room(24, 24, 31, 30, 9, '#3c3a78');
      L.door(1000, [[11, 17], [11, 18]], 'West wing'); L.door(1000, [[24, 17], [24, 18]], 'East wing'); L.door(1500, [[17, 11], [18, 11]], 'Throne steps'); L.door(1250, [[17, 24], [18, 24]], 'Broken bridge'); L.door(1000, [[7, 12], [8, 12]], 'Observatory'); L.door(1000, [[12, 7], [12, 8]], 'Observatory'); L.door(1000, [[28, 23], [29, 23]], 'Crystal vault'); L.door(1000, [[23, 27], [23, 28]], 'Crystal vault');
      for (const w of [[2, 15], [2, 20], [33, 15], [33, 20], [15, 2], [20, 2], [15, 32], [20, 32], [3, 8], [7, 4], [32, 27], [28, 31]]) L.win(...w); for (const r of [[13, 13], [22, 13], [13, 22], [22, 22]]) L.rift(...r);
      for (const c of [[15, 15], [20, 15], [15, 20], [20, 20], [15, 7], [20, 7], [7, 17], [28, 18], [16, 28]]) L.tall(...c); for (const c of [[5, 15], [9, 20], [27, 15], [30, 20], [7, 8], [28, 27], [20, 28]]) L.low(...c);
      L.put('phoenix', 12, 20, 1); L.put('oolong', 3, 17, 1); L.put('matcha', 32, 17, 3); L.put('chai', 21, 31, 0); L.put('double', 11, 5, 2); L.put('gen', 17, 4, 2); L.put('forge', 30, 25, 0); L.put('gacha', 13, 30, 1);
      L.gun('buzz', 11, 14, 1); L.gun('drum', 24, 14, 3); L.gun('comet', 24, 20, 1); L.gun('long', 11, 20, 3); L.gun('star', 23, 25, 3);
    }
  }
];

class Level {
  constructor(i) {
    this.i = i; this.def = LEVELS[i]; this.th = THEME[i]; this.W = this.def.size ? this.def.size[0] + 10 : 48; this.H = this.def.size ? this.def.size[1] + 10 : 46; const n = this.W * this.H;
    this.k = new Uint8Array(n); this.fm = new Float32Array(n * 4); this.hgt = new Float32Array(n); this.dist = new Int16Array(n); this.reach = new Uint8Array(n); this.q = new Int32Array(n); this.did = new Int8Array(n).fill(-1);
    /* heights: how tall each solid cell is to a bullet, and what you can stand on */
    this.top = new Float32Array(n).fill(WH); this.std = new Float32Array(n).fill(1e3); this.hid = new Int16Array(n).fill(-1); this.houses = null; this.plats = []; this.pb = new Map(); this.lads = []; this.zips = []; this.bnc = new Set();
    this.doors = []; this.wins = []; this.props = []; this.guns = []; this.decos = []; this.lamps = []; this.power = false; this.reachDirty = true;
    this.def.plan(this); this.build(); this.flow(...this.world(...this.def.start));
  }
  id(x, z) { return z * this.W + x; }
  world(cx, cz) { return [(cx + .5) * CS, (cz + .5) * CS]; }
  cell(x, z) { return this.id(clamp(Math.floor(x / CS) + OFF, 0, this.W - 1), clamp(Math.floor(z / CS) + OFF, 0, this.H - 1)); }
  kindAt(x, z) { return this.k[this.cell(x, z)]; }
  /* ---- plan helpers (cell coordinates before the margin) ---- */
  I(x, z) { return this.id(x + OFF, z + OFF); }
  room(x0, z0, x1, z1, mat, col) {
    const c = C(col); for (let z = z0 - 1; z <= z1 + 1; z++) for (let x = x0 - 1; x <= x1 + 1; x++) { const i = this.I(x, z), inn = x >= x0 && x <= x1 && z >= z0 && z <= z1; if (inn) this.k[i] = K.FLOOR; else if (this.k[i] === K.VOID) this.k[i] = K.WALL; if (inn || !this.fm[i * 4 + 1]) this.fm.set([mat, ...c], i * 4); }
  }
  gap(x, z) { this.k[this.I(x, z)] = K.FLOOR; }
  door(cost, cells, name) { const id = this.doors.length, d = { id, cost, name, cells, open: 0, opening: false, x: 0, z: 0 }; for (const [x, z] of cells) { const i = this.I(x, z); this.k[i] = K.DOOR; this.did[i] = id; const w = this.world(x, z); d.x += w[0] / cells.length; d.z += w[1] / cells.length; } const [x, z] = cells[0]; d.ax = this.k[this.I(x - 1, z)] === K.FLOOR || this.k[this.I(x + 1, z)] === K.FLOOR ? 1 : 0; this.doors.push(d); }
  win(x, z, dep = 4) {
    for (const [dx, dz] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (this.k[this.I(x - dx, z - dz)] === K.FLOOR && this.k[this.I(x + dx, z + dz)] !== K.FLOOR) {
      this.k[this.I(x, z)] = K.WIN; for (let s = 1; s <= dep; s++) for (let t = -1; t <= 1; t++) { const i = this.I(x + dx * s + (dz ? t : 0), z + dz * s + (dx ? t : 0)); if (this.k[i] === K.VOID) this.k[i] = K.OUT; }
      const w = this.world(x, z); this.wins.push({ x: w[0], z: w[1], dx, dz, seal: 5, shake: 0, dep, sx: w[0] + dx * CS * (dep - .4), sz: w[1] + dz * CS * (dep - .4), inn: this.I(x - dx, z - dz), ci: this.I(x, z) }); return;
    }
    console.warn('window without a room', x, z);
  }
  rift(x, z) { const w = this.world(x, z); this.wins.push({ rift: true, x: w[0], z: w[1], sx: w[0], sz: w[1], dx: 0, dz: 0, seal: 0, inn: this.I(x, z), ci: -1, open: 0 }); }
  low(x, z) { const i = this.I(x, z); this.k[i] = K.LOW; this.hgt[i] = 1.15; this.std[i] = 1.15; } tall(x, z) { const i = this.I(x, z); this.k[i] = K.TALL; this.hgt[i] = 3; } pond(x, z) { this.k[this.I(x, z)] = K.POND; }
  /* dir the prop faces: 0 north(-z) 1 east 2 south 3 west */
  put(type, x, z, dir) { const i = this.I(x, z), w = this.world(x, z); this.k[i] = K.LOW; this.hgt[i] = type === 'gacha' ? 2.4 : type === 'gen' ? 1.9 : 1.6; this.props.push({ type, x: w[0], z: w[1], yaw: dir * PI / 2, t: 0 }); }
  gun(w, x, z, dir) { const p = this.world(x, z), d = [[0, -1], [1, 0], [0, 1], [-1, 0]][dir]; this.guns.push({ w, x: p[0] + d[0] * 1.03, z: p[1] + d[1] * 1.03, d, dir }); }
  deco(s, x, z, dir, y) { const p = this.world(x, z), d = [[0, -1], [1, 0], [0, 1], [-1, 0]][dir]; const o = this.i >= 3 ? 1.36 : 1.09; this.decos.push({ s, x: p[0] + d[0] * o, z: p[1] + d[1] * o, dir, y }); }
  /* ---- navigation ---- */
  passE(k, i) { return k === K.FLOOR || k === K.OUT || k === K.WIN || (k === K.DOOR && this.doors[this.did[i]].opening); }
  flow(px, pz) {
    const D = this.dist, q = this.q, W = this.W; D.fill(-1); let h = 0, t = 0, s = this.cell(px, pz); if (!this.passE(this.k[s], s)) { const sx = s % W, sz = s / W | 0; out: for (let r = 1; r < 9; r++) for (let z = -r; z <= r; z++) for (let x = -r; x <= r; x++) { if (Math.max(Math.abs(x), Math.abs(z)) !== r) continue; const X1 = sx + x, Z1 = sz + z; if (X1 < 1 || Z1 < 1 || X1 >= W - 1 || Z1 >= this.H - 1) continue; const j = Z1 * W + X1; if (this.passE(this.k[j], j)) { s = j; break out; } } } D[s] = 0; q[t++] = s;
    while (h < t) { const i = q[h++]; for (const o of [1, -1, W, -W]) { const j = i + o; if (D[j] < 0 && this.passE(this.k[j], j)) { D[j] = D[i] + 1; q[t++] = j; } } }
    if (this.reachDirty) { this.reachDirty = false; const V = this.reach; V.fill(0); h = t = 0; V[s] = 1; q[t++] = s; while (h < t) { const i = q[h++]; for (const o of [1, -1, W, -W]) { const j = i + o, k = this.k[j]; if (!V[j] && (k === K.FLOOR || k === K.DOOR && this.doors[this.did[j]].opening)) { V[j] = 1; q[t++] = j; } } } for (const w of this.wins) w.active = !!V[w.inn]; }
  }
  /* next walking target from (x,z) down the distance field */
  next(x, z) {
    const W = this.W, i = this.cell(x, z), D = this.dist; let b = i, bd = D[i] < 0 ? 1e9 : D[i]; const P = j => D[j] >= 0;
    for (const [o, a, c] of [[1], [-1], [W], [-W], [1 + W, 1, W], [1 - W, 1, -W], [-1 + W, -1, W], [-1 - W, -1, -W]]) { const j = i + o; if (!P(j)) continue; if (a !== undefined && (!P(i + a) || !P(i + c) || this.k[j] === K.WIN || this.k[i] === K.WIN)) continue; const d = D[j] + (a !== undefined ? .4 : 0) - (a !== undefined ? .5 : 0); if (d < bd) { bd = d; b = j; } }
    return [((b % W) - OFF + .5) * CS, ((b / W | 0) - OFF + .5) * CS, b];
  }
  clearWalk(x0, z0, x1, z1, r = .45) { const dx = x1 - x0, dz = z1 - z0, l = Math.hypot(dx, dz); if (l < .1) return true; const ux = dx / l, uz = dz / l; for (let t = 0; t < l; t += .5) for (const s of [-r, r]) if (!this.walk(x0 + ux * t - uz * s, z0 + uz * t + ux * s)) return false; return true; }
  walk(x, z) { const i = this.cell(x, z), k = this.k[i]; return k === K.FLOOR || (k === K.DOOR && this.doors[this.did[i]].opening); }
  /* circle against solid cells; mode 0 = player, 1 = husk (may use windows and outside) */
  slide(e, r, mode) {
    for (let n = 0; n < 2; n++) { const cx = Math.floor(e.x / CS), cz = Math.floor(e.z / CS); for (let z = cz - 1; z <= cz + 1; z++) for (let x = cx - 1; x <= cx + 1; x++) { const i = this.I(clamp(x, -OFF, this.W - OFF - 1), clamp(z, -OFF, this.H - OFF - 1)), k = this.k[i]; if (k === K.FLOOR || (k === K.DOOR && this.doors[this.did[i]].opening) || mode && (k === K.OUT || k === K.WIN)) continue; const nx = clamp(e.x, x * CS, x * CS + CS), nz = clamp(e.z, z * CS, z * CS + CS), dx = e.x - nx, dz = e.z - nz, d = dx * dx + dz * dz; if (d >= r * r) continue; if (d < 1e-8) { const L = e.x - x * CS, T = e.z - z * CS, m = Math.min(L, CS - L, T, CS - T); if (m === L) e.x = x * CS - r; else if (m === CS - L) e.x = x * CS + CS + r; else if (m === T) e.z = z * CS - r; else e.z = z * CS + CS + r; } else { const l = Math.sqrt(d); e.x = nx + dx / l * r; e.z = nz + dz / l * r; } } }
  }
  /* ---- up and down ----
     surf: height of the solid thing in a cell at this exact point (1000 = nothing you can climb) */
  surf(i, x, z) {
    const k = this.k[i]; if (k === K.FLOOR) return this.hill ? this.hill(x, z) : 0; if (k === K.POND) return -2; if (k === K.LOW) return this.std[i]; if (k === K.DOOR) return this.doors[this.did[i]].opening ? 0 : 1e3;
    if (k === K.WALL && this.hid[i] >= 0) return OPEN.roofY(this.houses[this.hid[i]], x, z); return 1e3;
  }
  slab(x0, z0, x1, z1, y, o = {}) { const p = { x0, z0, x1, z1, y, ...o }; this.plats.push(p); for (let z = Math.floor(z0 / CS); z <= Math.floor(z1 / CS); z++) for (let x = Math.floor(x0 / CS); x <= Math.floor(x1 / CS); x++) { const i = this.I(x, z); if (!this.pb.has(i)) this.pb.set(i, []); this.pb.get(i).push(p); } return p; }
  /* highest thing under your feet, counting anything up to a step above them */
  ground(x, z, y, up = .55) { const i = this.cell(x, z); let g = this.surf(i, x, z); if (g > y + up) g = this.k[i] === K.FLOOR ? g : -9; const L = this.pb.get(i); if (L) for (const p of L) if (p.y <= y + up && p.y > g && x > p.x0 && x < p.x1 && z > p.z0 && z < p.z1) g = p.y; return g; }
  /* circle against anything taller than a step. Returns the wall you are pressed against, if there is one */
  slideY(e, r, y, air, up = .55) {
    let hit = null; for (let n = 0; n < 2; n++) { const cx = Math.floor(e.x / CS), cz = Math.floor(e.z / CS); for (let z = cz - 1; z <= cz + 1; z++) for (let x = cx - 1; x <= cx + 1; x++) {
      const i = this.I(clamp(x, -OFF, this.W - OFF - 1), clamp(z, -OFF, this.H - OFF - 1)), k = this.k[i]; if (k === K.FLOOR) continue; const nx = clamp(e.x, x * CS, x * CS + CS), nz = clamp(e.z, z * CS, z * CS + CS), T = this.surf(i, clamp(nx, x * CS + .02, x * CS + CS - .02), clamp(nz, z * CS + .02, z * CS + CS - .02)); if (k === K.POND ? air || y > .3 : T <= y + up) continue; /* on a boat, water is no wall */
      const dx = e.x - nx, dz = e.z - nz, d = dx * dx + dz * dz; if (d >= r * r) continue; let ox, oz; if (d < 1e-8) { const L = e.x - x * CS, U2 = e.z - z * CS, m = Math.min(L, CS - L, U2, CS - U2); [ox, oz] = m === L ? [-1, 0] : m === CS - L ? [1, 0] : m === U2 ? [0, -1] : [0, 1]; if (ox) e.x = x * CS + (ox > 0 ? CS + r : -r); else e.z = z * CS + (oz > 0 ? CS + r : -r); } else { const l = Math.sqrt(d); ox = dx / l; oz = dz / l; e.x = nx + ox * r; e.z = nz + oz * r; }
      if (!hit || Math.abs(ox) + Math.abs(oz) < 1.2 && T < hit.T) hit = { T: k === K.POND ? 1e3 : T, nx: ox, nz: oz, x: nx, z: nz };
    }
      if (this.cyls) for (const c of this.cyls) { if (y + up < c.y0 || y + up > c.y1) continue; const dx = e.x - c.x, dz = e.z - c.z, d = Math.hypot(dx, dz) || .01; if (d < c.r + r) { e.x = c.x + dx / d * (c.r + r); e.z = c.z + dz / d * (c.r + r); hit = hit || { T: 1e3, nx: dx / d, nz: dz / d, x: e.x, z: e.z }; } }
    } return hit;
  }
  solidAt(i, y) { const k = this.k[i]; if (k === K.WALL) return y < this.top[i]; if (k === K.WIN) return y < .7 || y > 2.4 && y < WH; if (k === K.DOOR) return !this.doors[this.did[i]].opening && y < WH; if (k === K.LOW || k === K.TALL) return y < this.hgt[i]; return false; }
  ray(o, d, max = 90) {
    let cx = Math.floor(o[0] / CS), cz = Math.floor(o[2] / CS), t = 0; const sx = d[0] > 0 ? 1 : -1, sz = d[2] > 0 ? 1 : -1, ix = Math.abs(1 / (d[0] || 1e-9)), iz = Math.abs(1 / (d[2] || 1e-9)); let tx = ((sx > 0 ? (cx + 1) * CS - o[0] : o[0] - cx * CS)) * ix, tz = ((sz > 0 ? (cz + 1) * CS - o[2] : o[2] - cz * CS)) * iz, n = [0, 1, 0]; const fl = d[1] < 0 ? -o[1] / d[1] : 1e9;
    for (let s = 0; s < 120; s++) {
      const ex = Math.min(tx, tz), gx = cx + OFF, gz = cz + OFF; if (gx < 0 || gz < 0 || gx >= this.W || gz >= this.H) break; const i = gz * this.W + gx, k = this.k[i];
      if (k >= K.WALL && k !== K.OUT && k !== K.POND && !(this.thin && (k === K.LOW || k === K.TALL))) { if (this.solidAt(i, o[1] + d[1] * t) && t > 0) return t < max ? { t, n, k } : null; /* top or lintel hit inside the cell */ const h = k === K.WALL ? this.top[i] : k === K.DOOR ? WH : this.hgt[i]; if (d[1] < 0 && h && this.solidAt(i, h - .01)) { const q = (h - o[1]) / d[1]; if (q > t && q < ex && q < max) return { t: q, n: [0, 1, 0], k }; } if (k === K.WIN) { const y1 = o[1] + d[1] * ex; if (y1 < .7 || y1 > 2.4) return ex < max ? { t: ex, n: [0, 1, 0], k } : null; } }
      if (fl < ex) return fl < max ? { t: fl, n: [0, 1, 0], k: 1 } : null; if (ex > max) return null;
      t = ex; if (tx < tz) { tx += CS * ix; cx += sx; n = [-sx, 0, 0]; } else { tz += CS * iz; cz += sz; n = [0, 0, -sz]; }
    }
    return fl < max ? { t: fl, n: [0, 1, 0], k: 1 } : null;
  }
  sees(a, b) { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d) || 1, h = this.ray(a, d.map(x => x / l), l); return !h || h.t > l - .1; }

  /* ---- static mesh ---- */
  build() {
    const g = new Geo(), T = this.i, S = seeded(11 + T), at = (x, z) => x < -OFF || z < -OFF || x >= this.W - OFF || z >= this.H - OFF ? 0 : this.k[this.I(x, z)];
    const PAL = [
      { wall: '#d8bfa0', wall2: '#c4a684', wmat: 0, base: '#5c4650', post: '#3c1a1e', roof: '#2c3a4e', roof2: '#1c2638', out: '#6a6a3e' },
      { wall: '#4a4478', wall2: '#3e4a86', wmat: 6, base: '#2c2858', post: '#2c2858', roof: '#38306e', roof2: '#ff4aa8', out: '#3a3868' },
      { wall: '#4a4680', wall2: '#3c3a70', wmat: 2, base: '#1c1a40', post: '#565090', roof: '#4a4684', roof2: '#ff2f4a', out: '#363262' },
      { wall: '#b7a688', wall2: '#b7a688', wmat: 2, base: '#6a6252', post: '#2a2420', roof: '#4a4c54', roof2: '#2a2420', out: '#3a3a34' }][Math.min(T, 3)];
    if (T >= 3) TOWN.layout(this); const col = h => C(h);
    for (let z = -OFF; z < this.H - OFF; z++) for (let x = -OFF; x < this.W - OFF; x++) {
      const i = this.I(x, z), k = this.k[i], X0 = x * CS, Z0 = z * CS, mx = X0 + 1, mz = Z0 + 1; if (!k) continue;
      const f = this.fm.subarray(i * 4, i * 4 + 4), n = [at(x, z - 1), at(x + 1, z), at(x, z + 1), at(x - 1, z)], W = q => q === K.WALL || q === K.WIN;
      if (k === K.OUT) { this.litter(g, T, mx, mz, T === 0 ? 7 : 2, S); g.set(col(PAL.out), T === 0 ? 7 : T === 1 ? 14 : T >= 3 ? 7 : 2); g.poly([[X0, 0, Z0], [X0 + CS, 0, Z0], [X0 + CS, 0, Z0 + CS], [X0, 0, Z0 + CS]], mx, -1, mz); if (T === 2) for (let s = 0; s < 4; s++) if (!n[s]) { const d = [[0, -1], [1, 0], [0, 1], [-1, 0]][s]; g.set(col('#3a3478'), 2); g.box(mx + d[0] * .95, -.6, mz + d[1] * .95, d[0] ? .1 : CS, 1.2, d[1] ? .1 : CS); } continue; }
      if (k === K.POND) { const hot = this.hot && this.hot.has(i); g.set(hot ? [1.5, .5, .09] : C('#4ac0c8'), hot ? 12 : 13); const py = T >= 3 ? -.03 : -.22; g.poly([[X0, py, Z0], [X0 + CS, py, Z0], [X0 + CS, py, Z0 + CS], [X0, py, Z0 + CS]], mx, -1, mz); if (hot) { g.set(C('#3a1a10'), 7); for (let q = 0; q < 3; q++) { const a = S() * TAU, r = .1 + S() * .16, px = mx + S() * 1.4 - .7, pz = mz + S() * 1.4 - .7; g.poly([0, 1, 2, 3, 4].map(w => [px + Math.cos(a + w * 1.25) * r * (.7 + S() * .5), .0, pz + Math.sin(a + w * 1.25) * r]), px, -1, pz); } continue; } if (this.def.open) { g.set(C('#8f856e'), 2); [[0, -1], [1, 0], [0, 1], [-1, 0]].forEach((d, s) => { if (n[s] !== K.POND) g.box(mx + d[0] * .9, .04, mz + d[1] * .9, d[0] ? .36 : 2, .3, d[1] ? .36 : 2); }); continue; } g.set(C('#b8aca0'), 0); [[0, -1], [1, 0], [0, 1], [-1, 0]].forEach((d, s) => { if (n[s] !== K.POND) for (let q = 0; q < 3; q++) g.ball(mx + d[0] * .95 + (d[1] ? -.7 + q * .7 : 0), 0, mz + d[1] * .95 + (d[0] ? -.7 + q * .7 : 0), .38 + S() * .1, 8, .7); }); continue; }
      g.set([f[1], f[2], f[3]], f[0]); { const h = this.hill && k !== K.WALL ? (a, b) => this.hill(a, b) : () => 0; g.poly([[X0, h(X0, Z0), Z0], [X0 + CS, h(X0 + CS, Z0), Z0], [X0 + CS, h(X0 + CS, Z0 + CS), Z0 + CS], [X0, h(X0, Z0 + CS), Z0 + CS]], mx, -9, mz); }
      if (T >= 3 && (k === K.WALL || k === K.WIN)) TOWN.wall(this, g, x, z, k, n, mx, mz);
      else if (k === K.WALL || k === K.WIN) {
        const sides = [[0, -1], [1, 0], [0, 1], [-1, 0]], face = (y0, y1, c, m, o = 0) => { g.set(col(c), m); sides.forEach((d, s) => { if (k === K.WALL && n[s] === K.WALL) return; const a = [mx + d[0] * (1 + o), mz + d[1] * (1 + o)], px = d[1] ? 1 : 0, pz = d[0] ? 1 : 0; g.poly([[a[0] - px, y0, a[1] - pz], [a[0] + px, y0, a[1] + pz], [a[0] + px, y1, a[1] + pz], [a[0] - px, y1, a[1] - pz]], mx, (y0 + y1) / 2, mz); }); };
        const trim = (y0, y1, c, o, m = 0) => { g.set(col(c), m); const a = n.map((q, s) => W(q) || q === K.DOOR ? 1 : 1 + o); g.b2(mx - a[3], y0, mz - a[0], mx + a[1], y1, mz + a[2]); };
        if (k === K.WALL) { face(0, WH, (x + z) % 7 < 4 ? PAL.wall : PAL.wall2, PAL.wmat); trim(0, .45, PAL.base, .07, T === 0 ? 2 : 0); trim(WH - .28, WH - .05, PAL.post, .07); if (T !== 1) sides.forEach((d, s) => { if (W(n[s]) || n[s] === K.VOID) return; g.set(col(PAL.post), T === 2 ? 8 : 0); const px = d[1] ? .98 : 0, pz = d[0] ? .98 : 0; g.box(mx + d[0] * 1.03 + px, WH / 2, mz + d[1] * 1.03 + pz, .18, WH, .18); }); }
        else {
          const w = this.wins.find(q => q.ci === i), ax = w.dx ? 1 : 0; const B = (y0, y1, c, m) => { g.set(col(c), m); if (ax) g.b2(mx - .9, y0, Z0, mx + .9, y1, Z0 + CS); else g.b2(X0, y0, mz - .9, X0 + CS, y1, mz + .9); }; B(0, .7, PAL.base, T === 0 ? 2 : 0); B(2.4, WH, PAL.wall, PAL.wmat); g.set(col(PAL.post), 0);
          for (const s of [-1, 1]) for (const o of [-1, 1]) ax ? g.box(mx + o * .92, WH / 2, mz + s * .95, .2, WH, .2) : g.box(mx + s * .95, WH / 2, mz + o * .92, .2, WH, .2); for (const o of [-1, 1]) { ax ? g.box(mx + o * .92, .72, mz, .22, .14, 2) : g.box(mx, .72, mz + o * .92, 2, .14, .22); ax ? g.box(mx + o * .92, 2.4, mz, .22, .14, 2) : g.box(mx, 2.4, mz + o * .92, 2, .14, .22); }
        }
        /* wall caps */
        if (T === 0) { const runX = W(n[1]) || W(n[3]) || n[1] === K.DOOR || n[3] === K.DOOR, runZ = W(n[0]) || W(n[2]) || n[0] === K.DOOR || n[2] === K.DOOR; for (const a of [runX || !runZ, runZ]) { const zr = a === runZ && a !== (runX || !runZ); } const cap = zr => { g.set(col(PAL.roof), 3); const o = 1.55, y0 = WH - .05, y1 = WH + .85; const P = zr ? (a, y, b) => [mx + a, y, mz + b] : (a, y, b) => [mx + b, y, mz + a]; for (const s of [-1, 1]) g.poly([P(s * o, y0, -1), P(s * o, y0, 1), P(0, y1, 1), P(0, y1, -1)], mx, 0, mz); g.set(col('#c4a684'), 0); for (const s of [-1, 1]) { const q = zr ? n[s < 0 ? 0 : 2] : n[s < 0 ? 3 : 1]; if (!W(q) && q !== K.DOOR) g.poly([P(-o, y0, s), P(o, y0, s), P(0, y1, s)], mx, WH, mz); } g.set(col('#5a3a30'), 0); for (const s of [-1, 1]) g.poly([P(s * o, y0, -1), P(s * o, y0, 1), P(s * 1, y0 - .06, 1), P(s * 1, y0 - .06, -1)], mx, 9, mz); g.set(col(PAL.roof2), 0); const c = P(0, y1 + .04, 0); g.box(c[0], c[1], c[2], zr ? .3 : 2, .24, zr ? 2 : .3); for (const s of [-1, 1]) { const e = P(s * o, y0 - .02, 0); g.box(e[0], e[1], e[2], zr ? .14 : 2, .16, zr ? 2 : .14); } }; if (runX || !runZ) cap(false); if (runZ) cap(true); }
        else if (T === 1) { g.set(col(PAL.roof), 0); g.box(mx, WH + .06, mz, 2.24, .22, 2.24); sides.forEach((d, s) => { if (W(n[s]) || !n[s] || n[s] === K.DOOR) return; const c = ((x * 7 + z * 3) % 5 + 5) % 5 < 2 ? '#38e8ff' : '#ff4aa8'; g.set(col(c), 12); g.box(mx + d[0] * 1.13, WH - .16, mz + d[1] * 1.13, d[0] ? .06 : 2, .08, d[1] ? .06 : 2); }); if (k === K.WALL && S() < .22) { const h = 1.2 + S() * 2.6; g.set(col('#443c86'), 5); g.box(mx, WH + h / 2, mz, 1.9, h, 1.9); g.set(col('#2c2858'), 0); g.box(mx, WH + h + .06, mz, 2.1, .16, 2.1); } }
        else { g.set(col(PAL.roof), 0); g.box(mx, WH + .08, mz, 2.2, .2, 2.2); sides.forEach((d, s) => { if (W(n[s]) || !n[s] || n[s] === K.DOOR) return; g.set(col(PAL.roof2), 12); g.box(mx + d[0] * 1.06, 2.2, mz + d[1] * 1.06, d[0] ? .05 : 2, .07, d[1] ? .05 : 2); if ((x + z) % 3 === 0) { g.box(mx + d[0] * 1.06, 1.4, mz + d[1] * 1.06, d[0] ? .05 : .5, .5, d[1] ? .05 : .5); } }); if (k === K.WALL && S() < .3) { g.set(col('#8af0e0'), 8); g.at(mx, WH + .1, mz, 0, S() * 3, 0, () => { g.spike([0, 0, 0], [.1, 1, 0], [.1, 0, .1], 1 + S() * 1.7, .4, 1, 5); g.spike([.3, 0, .2], [.5, 1, .2], [.1, 0, .1], .8 + S(), .25, 1, 5); }); } }
      }
      if (k === K.WALL) for (const [d, q] of [[[0, -1], 0], [[1, 0], 1], [[0, 1], 2], [[-1, 0], 3]]) { const nk = n[q]; if (nk !== K.FLOOR && nk !== K.OUT) continue; const wx = mx + d[0], wz = mz + d[1]; if (this.guns.some(u => Math.hypot(u.x - wx, u.z - wz) < 1.3) || this.decos.some(u => Math.hypot(u.x - wx, u.z - wz) < 1.7)) continue; this.dress(g, T, wx, wz, d, S); }
      if (this.def.open || this.def.big) { if (k === K.FLOOR && S() < .14) g.at(0, this.hill(mx, mz), 0, 0, 0, 0, () => this.litter(g, T, mx, mz, f[0], S)); } else if (k === K.FLOOR || k === K.OUT) this.litter(g, T, mx, mz, k === K.FLOOR ? f[0] : 7, S);
      const isProp = this.props.some(p => p.x === mx && p.z === mz);
      if (k === K.LOW && !isProp) this.lowProp(g, T, mx, mz, S); if (k === K.TALL) this.tallProp(g, T, mx, mz, S);
      if (k === K.DOOR) { g.set(col(PAL.post), 0); g.box(mx, WH + .05, mz, 2.1, .4, 2.1); if (T === 0) { g.set(col(PAL.roof), 3); g.at(mx, WH + .22, mz, 0, PI / 4, 0, () => g.cyl(2.1, .3, .7, 4)); } }
    }
    for (const d of this.decos) { g.mat = 10; g.c = [1, 1, 1]; const v = /Ramen|Game|Kara|Cafe/.test(d.s); g.quad(d.x, d.y, d.z, v ? 2.1 : 3, v ? 2.1 : 3, [PI, -PI / 2, 0, PI / 2][d.dir], CELL[d.s]); if (T === 1) this.lamps.push([d.x, d.y, d.z, 7, C(/Ramen|Open/.test(d.s) ? '#ff4a3a' : /Game/.test(d.s) ? '#2ab0ff' : /Cafe/.test(d.s) ? '#7aff4a' : '#ff4ad8')]); }
    for (const u of this.guns) { g.set(col(T === 0 ? '#5a2a24' : T === 1 ? '#1c1848' : T >= 3 ? '#2a221c' : '#241e5c'), 0); const s = u.d; g.box(u.x + s[0] * .05, 1.55, u.z + s[1] * .05, s[0] ? .06 : 1.7, .95, s[1] ? .06 : 1.7); g.set(C('#ffd22e'), 12); for (const y of [1.1, 2]) g.box(u.x + s[0] * .08, y, u.z + s[1] * .08, s[0] ? .06 : 1.7, .05, s[1] ? .06 : 1.7); }
    /* lantern cables over the harbour streets */
    if (T === 1) for (const [x0, x1, z] of [[13, 20, 12], [13, 20, 16], [13, 20, 20.5], [13, 20, 24.5], [22, 33, 17], [22, 33, 21], [22, 33, 24.5], [5, 18, 3.5], [5, 18, 7]]) { const N = 14, a = x0 * CS, b = (x1 + 1) * CS, Z = z * CS, y = t => 3.7 - 1.15 * 4 * t * (1 - t) * .55, P = t => [lerp(a, b, t), y(t), Z]; g.set(C('#0e0c20'), 0); for (let i = 0; i < N; i++) g.tube(P(i / N), P((i + 1) / N), .018, .018, 5); for (let i = 1; i < N; i += 2) { const p = P(i / N); g.set(C(i % 4 === 1 ? '#ff4a3a' : '#ff9a3a'), 12); g.ball(p[0], p[1] - .3, p[2], .17, 12, 1.2); g.set(C('#1a0c14'), 0); g.box(p[0], p[1] - .09, p[2], .13, .05, .13); g.box(p[0], p[1] - .51, p[2], .13, .05, .13); if (i % 6 === 1) this.lamps.push([p[0], p[1] - .5, p[2], 7, [1, .34, .16]]); } }
    this.scenery(g, T, S); R.level(g); this.tris = g.n / 36; mreset();
  }
  /* wall dressing. (x,z) is on the wall face, d points into the room */
  dress(g, T, x, z, d, S) {
    if (T >= 3) return TOWN.dress(this, g, x, z, d, S);
    const v = S(), t = [-d[1], d[0]], at = (o, y, k) => [x + t[0] * o + d[0] * k, y, z + t[1] * o + d[1] * k], bx = (o, y, k, w, h, e, b = 0) => { const p = at(o, y, k); g.box(p[0], p[1], p[2], d[0] ? e : w, h, d[0] ? w : e, b); };
    if (T === 0) {
      g.set(C('#4a2220'), 1); for (const o of [-.5, 0, .5]) { bx(o, 3.02, .22, .12, .14, .5, .02); bx(o, 2.9, .12, .1, .12, .26, .02); } bx(0, 1.02, .05, 2, .09, .05);
      if (v < .16) { g.set(C('#8e1226'), 17); bx(0, 1.85, .07, .62, 1.7, .02); g.set(C('#0c0810'), 0); bx(0, 2.72, .08, .8, .07, .07, .02); bx(0, 1, .08, .7, .06, .06, .02); g.set(C('#efe6da'), 0); bx(0, 2.05, .085, .3, .3, .012); }
      else if (v < .34) { g.set(C('#ffb060'), 12); bx(0, 1.85, .025, 1.1, 1, .02); g.set(C('#3c1a1e'), 0); for (let i = 0; i < 4; i++) bx(-.55 + i * .366, 1.85, .05, .05, 1.08, .05); for (let i = 0; i < 4; i++) bx(0, 1.35 + i * .333, .05, 1.15, .045, .045); }
      else if (v < .46) { g.set(C('#6a4030'), 1); bx(0, 1.5, .1, 1.3, .08, .1); bx(0, 2, .1, 1.3, .08, .1); for (let i = 0; i < 4; i++) { const p = at(-.45 + i * .3, .75, .17); g.set(C('#8a8698'), 15); g.tube([p[0], .55, p[2]], [p[0], 2.45, p[2]], .022, .022, 8); g.set(C('#c8202e'), 17); g.tube([p[0], 2.2, p[2]], [p[0], 2.34, p[2]], .035, .035, 8); g.set(C('#c8c4d4'), 15); g.spike([p[0], 2.45, p[2]], [0, 1, 0], [0, 0, 0], .3, .045, .4); } }
    } else if (T === 1) {
      g.set(C('#1c1a3c'), 15); if (v < .42) for (const o of [-.62, -.44]) { const a = at(o, 0, .11); g.tube([a[0], .05, a[2]], [a[0], 3.1, a[2]], .055, .055, 10); g.set(C('#55507e'), 15); for (const y of [.7, 1.9]) bx(o, y, .1, .17, .08, .17, .02); g.set(C('#1c1a3c'), 15); }
      if (v > .2 && v < .44) { g.set(C('#9a96b0'), 6); bx(.4, 2.35, .24, .95, .62, .42, .05); g.set(C('#1c1a3c'), 0); const c = at(.4, 2.35, .455); g.at(c[0], c[1], c[2], PI / 2, d[0] ? PI / 2 : 0, 0, () => g.lathe([[-.01, .2], [0, .24], [.01, .2]], 16)); for (let i = 0; i < 5; i++) bx(.4, 2.17 + i * .09, .45, .78, .022, .02); g.set(C('#6a3428'), 0); bx(.4, 2, .15, .1, .5, .03); }
      else if (v >= .44 && v < .6) { g.set(C('#c8c4d8'), 6); bx(.1, 1.35, .1, .55, .75, .16, .03); g.set(C('#e0b020'), 0); bx(.1, 1.5, .185, .3, .2, .01); g.set(C('#38e8ff'), 12); bx(.27, 1.1, .185, .05, .05, .02); }
      else if (v >= .6 && v < .8) { for (let i = 0; i < 3; i++) { g.set(C(['#c41c4a', '#e0b020', '#2c7c98', '#d8d4e4'][S() * 4 | 0]), 0); bx(-.6 + i * .55, 1.35 + S() * .4, .02 + i * .004, .46, .64, .008); g.set(C('#0c0810'), 0); bx(-.6 + i * .55, 1.3 + S() * .3, .03 + i * .004, .3, .1, .006); } }
      g.set(C('#14122c'), 0); const a = at(-1, 2.75, .1), b = at(1, 2.75, .1), m = at(0, 2.62, .12); g.tube(a, m, .022, .022, 6); g.tube(m, b, .022, .022, 6);
    } else {
      g.set(C('#2c2958'), 2); if (v < .5) { bx(0, 1.3, .06, 1.2, 1.7, .12, .03); g.set(C('#4a4684'), 2); bx(0, 1.3, .13, .9, 1.35, .06, .02); g.set(C('#ff2f4a'), 12); bx(0, 1.62, .165, .06, .6, .02); bx(0, 1.62, .165, .34, .05, .02); } else if (v < .72) { for (const o of [-.5, .5]) { let y = 3.2; const L2 = 5 + S() * 9 | 0; g.set(C('#6a6688'), 15); for (let i = 0; i < L2; i++) { const p = at(o, y, .14); g.at(p[0], p[1], p[2], 0, i % 2 ? PI / 2 : 0, 0, () => g.at(0, 0, 0, PI / 2, 0, 0, () => g.lathe([[-.018, .04], [0, .066], [.018, .04]], 8))); y -= .1; } } }
      g.set(C('#6ff0d8'), 8); if (S() < .3) { const p = at(S() - .5, 0, .05); for (let i = 0; i < 3; i++) g.spike([p[0] + S() * .2, 0, p[2]], [d[0] * .5 + S() * .4 - .2, 1, d[1] * .5 + S() * .4 - .2], [0, 0, 0], .3 + S() * .5, .08, 1, 5); }
    }
  }
  litter(g, T, x, z, mat, S) {
    if ((T === 0 || T >= 3) && mat === 7) for (let i = 0; i < (this.def.open || this.def.big ? 20 : 38); i++) { const px = x + S() * 2 - 1, pz = z + S() * 2 - 1, h = .09 + S() * .2, a = S() * TAU, w = .032, c = Math.cos(a) * w, q = Math.sin(a) * w, lx = (S() - .5) * .16, lz = (S() - .5) * .16; g.set(mixC(C('#76863c'), C('#c2a85a'), S()), 16); const n = [0, 1, 0]; for (const [vx, vy, vz, u] of [[px - c, 0, pz - q, 0], [px + c, 0, pz + q, 0], [px + lx, h, pz + lz, 1]]) g.v(vx, vy, vz, ...n, u, u); }
    const k = S(); if ((T === 0 || T >= 3) && k < .5) for (let i = 0; i < 3; i++) { const px = x + S() * 1.8 - .9, pz = z + S() * 1.8 - .9, a = S() * TAU, e = .06; g.set(C(['#b8243a', '#d8502e', '#8e1c3a'][S() * 3 | 0]), 0); g.poly([[px + Math.cos(a) * e, .025, pz + Math.sin(a) * e], [px + Math.cos(a + 1.6) * e * .6, .015, pz + Math.sin(a + 1.6) * e * .6], [px - Math.cos(a) * e, .02, pz - Math.sin(a) * e], [px + Math.cos(a - 1.6) * e * .6, .03, pz + Math.sin(a - 1.6) * e * .6]], px, -1, pz); }
    else if (T === 1 && k < .16) { g.set(C(['#d8d4e4', '#c41c4a', '#2c7c98'][S() * 3 | 0]), 0); const px = x + S() - .5, pz = z + S() - .5; if (k < .08) g.at(px, .05, pz, 0, S() * 3, PI / 2, () => g.cyl(.045, .045, .16, 10)); else g.at(px, .012, pz, 0, S() * 3, 0, () => g.box(0, 0, 0, .3, .012, .22)); }
    else if (T === 2 && k < .4) for (let i = 0; i < 2; i++) { g.set(C('#3c3a70'), 2); const e = .05 + S() * .1; g.at(x + S() * 1.6 - .8, e * .5, z + S() * 1.6 - .8, S() * 3, S() * 3, 0, () => g.box(0, 0, 0, e * 1.6, e, e * 1.2, e * .2)); }
  }
  /* leafy crown: many small cards that share the crown's rounded normals, the trick anime games use */
  crown(g, x, y, z, r, cs, S, n = 70) { for (let i = 0; i < n; i++) { const a = S() * TAU, e = Math.asin(S() * 2 - 1), k = .62 + S() * .42, nx = Math.cos(a) * Math.cos(e), ny = Math.sin(e), nz = Math.sin(a) * Math.cos(e), px = x + nx * r * k, py = y + ny * r * k * .78, pz = z + nz * r * k, w = r * (.2 + S() * .16), b = S() * TAU, ux = Math.cos(b), uy = S() - .5, uz = Math.sin(b), vx = -uz * .5, vy = .9, vz = ux * .5; g.set(mixC(C(cs), [1, .55, .3], Math.max(0, ny) * .28 * S()), 16); const q = [[-1, -.6], [0, -1], [1, -.1], [.25, 1], [-.8, .6]].map(([s, t]) => [px + (ux * s + vx * t) * w, py + (uy * s + vy * t) * w, pz + (uz * s + vz * t) * w]); for (const j of [0, 1, 2, 0, 2, 3, 0, 3, 4]) g.v(...q[j], nx, ny + .25, nz, .7, .45 + .55 * k); } }
  lowProp(g, T, x, z, S) {
    if (T >= 3) return;
    if (T === 0) { if (S() < .5) for (let i = 0; i < 3; i++) { g.set(C(i % 2 ? '#d8b070' : '#c89a58'), 0); g.at(x + [-.45, .45, 0][i], i > 1 ? .62 : .32, z + [.1, -.05, .05][i], 0, 0, PI / 2, () => g.at(0, -.45, 0, 0, 0, 0, () => g.cyl(.4, .4, .9, 12))); g.set(C('#8a4a30'), 0); g.at(x + [-.45, .45, 0][i], i > 1 ? .62 : .32, z + [.1, -.05, .05][i], 0, 0, PI / 2, () => g.at(0, -.12, 0, 0, 0, 0, () => g.cyl(.42, .42, .24, 12))); } else { g.set(C('#a86a3a'), 1); g.box(x, .4, z, 1.6, .8, 1.3, .05); g.box(x - .2, 1, z + .1, .9, .4, .8, .04); g.set(C('#5a2a24'), 0); g.box(x, .4, z, 1.64, .12, 1.34); } }
    else if (T === 1) { if (S() < .45) for (let i = 0; i < 3; i++) { g.set(C(['#ff8a3a', '#38b8e8', '#ff4a8a'][i]), 0); g.at(x + [-.5, .45, .1][i], 0, z + [-.3, -.2, .5][i], 0, 0, 0, () => { g.cyl(.4, .4, 1.1, 12); g.set(C('#2c2858'), 0); g.lathe([[.32, .42], [.38, .44], [.44, .42]], 12); g.lathe([[.72, .42], [.78, .44], [.84, .42]], 12); }); } else { g.set(C(['#e8a03a', '#4a8ae0', '#d84a7a'][S() * 3 | 0]), 6); g.box(x, .55, z, 1.9, 1.1, 1.7, .05); g.set(C('#f4f0ff'), 0); g.box(x, .55, z, 1.94, .14, 1.74); } }
    else { g.set(C('#6ff0d8'), 8); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU + S(); g.spike([x + Math.cos(a) * .35, 0, z + Math.sin(a) * .35], [Math.cos(a) * .4, 1, Math.sin(a) * .4], [0, 0, 0], .8 + S() * .6, .32, 1, 5); } g.spike([x, 0, z], [0, 1, 0], [.1, 0, 0], 1.5, .42, 1, 6); g.set(C('#4c4898'), 2); g.at(x, 0, z, 0, 0, 0, () => g.cyl(.95, .8, .22, 8)); this.lamps.push([x, 1, z, 6, [.2, .8, .7]]); }
  }
  tallProp(g, T, x, z, S) {
    if (T >= 3) return;
    if (T === 0) { g.set(C('#6a5a60'), 2); g.box(x, .2, z, 1.2, .4, 1.2, .06); g.set(C('#c8382e'), 0); g.at(x, .4, z, 0, 0, 0, () => g.cyl(.32, .3, 2.7, 14)); g.set(C('#ffc23a'), 0); g.at(x, .45, z, 0, 0, 0, () => g.cyl(.36, .36, .2, 14)); g.at(x, 2.75, z, 0, 0, 0, () => g.cyl(.34, .46, .3, 14)); g.set(C('#7a3a2a'), 0); g.box(x, 3.15, z, 1.9, .2, .26); g.box(x, 3.15, z, .26, .2, 1.9); for (const s of [-1, 1]) { g.set(C('#ff9a3a'), 12); g.ball(x + s * .8, 2.62, z, .24, 12, 1.25); g.set(C('#5a2a24'), 0); g.box(x + s * .8, 2.95, z, .2, .06, .2); g.box(x + s * .8, 2.3, z, .2, .06, .2); } this.lamps.push([x, 2.5, z, 6, [1, .5, .18]]); }
    else if (T === 1) { g.set(C('#e83a6a'), 0); g.box(x, 1.05, z, 1.3, 2.1, 1.1, .06); g.set(C('#bff6ff'), 12); for (const s of [-1, 1]) { g.box(x - .15, 1.35, z + s * .56, .8, 1.1, .04); g.set(C('#2c2858'), 0); for (let i = 0; i < 3; i++) g.box(x - .15, 1.02 + i * .36, z + s * .59, .82, .05, .04); for (let i = 0; i < 12; i++) { g.set(C(['#ff6a2a', '#2fbf71', '#ffd22e', '#8a5aff'][i % 4]), 0); g.box(x - .45 + (i % 4) * .2, 1.16 + (i / 4 | 0) * .36, z + s * .59, .11, .2, .05); } g.set(C('#bff6ff'), 12); } g.set(C('#fff'.length > 4 ? '#ffffff' : '#ffffff'), 0); g.box(x, 2.3, z, 1.3, .35, 1.1, .05); g.set(C('#4a4a90'), 0); g.at(x + .5, 2.4, z, 0, 0, 0, () => g.cyl(.05, .05, .8, 6)); this.lamps.push([x, 1.6, z, 6, [.35, .75, 1]]); }
    else { g.set(C('#6a62b8'), 2); g.box(x, .2, z, 1.6, .4, 1.6, .08); g.at(x, .4, z, 0, PI / 4, 0, () => g.cyl(.72, .5, 2.6, 4)); g.set(C('#ff2f4a'), 12); for (const y of [1, 1.7, 2.4]) g.at(x, y, z, 0, PI / 4, 0, () => g.cyl(.7 - y * .055, .69 - y * .055, .08, 4)); g.set(C('#8af0e0'), 8); g.at(x, 3.5, z, 0, 0, 0, () => { g.cyl(0, .3, .4, 6, -.4); g.cyl(.3, 0, .6, 6); }); this.lamps.push([x, 2.2, z, 7, [1, .2, .28]]); }
  }
  scenery(g, T, S) {
    if (T >= 3) return TOWN.scenery(this, g, S);
    const cx = 34, cz = 32, ring = (n, r0, r1, fn) => { for (let i = 0; i < n; i++) { const a = (i + S() * .7) / n * TAU, r = lerp(r0, r1, S()); fn(cx + Math.cos(a) * r, cz + Math.sin(a) * r, i, r); } };
    const free = (x, z) => { const c = Math.floor(x / CS), d = Math.floor(z / CS); for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const X = c + a + OFF, Z = d + b + OFF; if (X >= 0 && Z >= 0 && X < this.W && Z < this.H && this.k[Z * this.W + X]) return false; } return true; };
    if (T === 0) {
      g.set(C('#5c5a34'), 7); g.poly([[-40, -.03, -40], [110, -.03, -40], [110, -.03, 110], [-40, -.03, 110]], 0, -9, 0);
      g.set(C('#6a2c34'), 7); g.poly([[-340, -6, -340], [400, -6, -340], [400, -6, 400], [-340, -6, 400]], 0, -99, 0);
      /* wind-carved mesas */
      ring(26, 95, 220, (x, z, i, r) => { const h = 18 + S() * 44, w = 6 + S() * 13, q = S() * 9; g.set(C(['#8a3a3e', '#702c3c', '#9a4640'][i % 3]), 0); g.at(x, -8, z, 0, S() * 3, 0, () => g.lathe([[0, w * 1.7], [h * .12, w * 1.15], [h * .45, w * .72], [h * .7, w * .8], [h * .86, w * 1.12], [h * .97, w * 1.08], [h, w * .9], [h, .001]], 14, .8, (y, t) => 1 + .13 * Math.sin(t * 3 + q) + .07 * Math.sin(t * 7 + y * .3))); g.set(C('#8aa048'), 7); g.at(x, -8 + h, z, 0, 0, 0, () => g.lathe([[-.4, w * .92], [1.2, w * .7], [2, .001]], 12)); });
      /* pagoda */
      g.at(-34, -2, -52, 0, .5, 0, () => { for (let i = 0; i < 5; i++) { const w = 9 - i * 1.3, y = i * 5.4; g.set(C('#cbb094'), 0); g.box(0, y + 2, 0, w, 4, w); g.set(C('#c8382e'), 0); for (const s of [-1, 1]) for (const t of [-1, 1]) g.box(s * w / 2, y + 2, t * w / 2, .6, 4, .6); g.set(C('#2f7f86'), 3); g.at(0, y + 4, 0, 0, PI / 4, 0, () => g.cyl(w * 1.06, w * .55, 1.7, 4)); } g.set(C('#ffc23a'), 0); g.at(0, 28.5, 0, 0, 0, 0, () => g.cyl(.4, .05, 6, 6)); });
      ring(46, 40, 72, (x, z, i) => { if (!free(x, z)) return; const s = 1.2 + S() * .9; g.set(C('#6a3f34'), 0); g.at(x, 0, z, 0, 0, 0, () => { g.cyl(.3 * s, .16 * s, 3 * s, 7); const c = ['#b8243a', '#8e1c3a', '#d8402e'][i % 3]; for (let j = 0; j < 4; j++) this.crown(g, (S() - .5) * 2.4 * s, (2.8 + S() * 1.5) * s, (S() - .5) * 2.4 * s, (1.1 + S() * .5) * s, c, S); }); });
      ring(30, 26, 44, (x, z) => { if (!free(x, z)) return; g.set(C('#a89a90'), 0); g.ball(x, .1, z, .5 + S() * .9, 7, .7); });
    } else if (T === 1) {
      g.set(C('#38366a'), 14); g.poly([[-30, -.03, -30], [100, -.03, -30], [100, -.03, 100], [-30, -.03, 100]], 0, -9, 0); g.set(C('#2a2f7a'), 13); g.poly([[-340, -2, -340], [400, -2, -340], [400, -2, 400], [-340, -2, 400]], 0, -99, 0);
      ring(74, 52, 170, (x, z, i, r) => { const h = 14 + S() * 34 + r * .16, w = 7 + S() * 8; g.set(C(['#443c8a', '#3a4494', '#5a3a8a'][i % 3]), 5); g.box(x, h / 2 - 3, z, w, h, w); g.set(C('#2c2858'), 0); g.box(x, h - 2.7, z, w * .7, 1.6, w * .7); if (i % 3 === 0) { g.set(C(['#ff4aa8', '#38e8ff', '#ffd22e'][i % 9 / 3 | 0]), 12); g.box(x, h - 1.4, z, w * .72, .35, w * .72); g.box(x, h * .6, z, w * 1.02, .3, w * 1.02); } if (i % 5 === 0) { g.set(C('#ff3a5a'), 12); g.ball(x, h + 5, z, .4, 6); g.set(C('#2c2858'), 0); g.at(x, h - 3, z, 0, 0, 0, () => g.cyl(.25, .1, 8, 5)); } });
      /* harbour wheel */
      g.at(26, 17, -34, 0, 0, 0, () => { g.set(C('#ff4aa8'), 12); const N = 28, r = 16; for (let i = 0; i < N; i++) { const a = i / N * TAU; g.at(Math.cos(a) * r, Math.sin(a) * r, 0, 0, 0, a, () => g.box(0, 0, 0, .5, r * TAU / N + .1, .6)); if (i % 4 === 0) { g.set(C('#38e8ff'), 12); g.at(Math.cos(a) * r / 2, Math.sin(a) * r / 2, 0, 0, 0, a, () => g.box(0, 0, 0, r, .18, .3)); g.set(C('#ffd22e'), 0); g.box(Math.cos(a) * r, Math.sin(a) * r - 1.4, 0, 1.8, 1.8, 1.4, .2); g.set(C('#ff4aa8'), 12); } } g.set(C('#4a4490'), 0); for (const s of [-1, 1]) g.at(s * 5, -9, 1, 0, 0, s * .53, () => g.box(0, 0, 0, .9, 21, .9)); });
      for (let i = 0; i < 16; i++) { const x = -14 + (i % 8) * 13, z = i < 8 ? -12 : 72; if (!free(x, z)) continue; for (let j = 0; j < 1 + S() * 3; j++) { g.set(C(['#d84a7a', '#4a8ae0', '#e8a03a', '#3aa88a'][S() * 4 | 0]), 6); g.box(x, 1.3 + j * 2.6, z, 6, 2.5, 2.5); } }
    } else {
      /* the citadel floats: rock underneath, shards all around */
      g.set(C('#4a4488'), 0); g.at(36, -1.3, 34, 0, 0, 0, () => g.lathe([[-46, .001], [-38, 4], [-24, 13], [-11, 27], [-3, 40], [0, 44], [.2, 43], [.2, .001]], 26, 1, (y, t) => 1 + .09 * Math.sin(t * 5) + .06 * Math.sin(t * 11 + y))); g.set(C('#5f58a8'), 2); g.at(36, -1.12, 34, 0, 0, 0, () => g.lathe([[0, 42.5], [.05, .001]], 26, 1, (y, t) => 1 + .09 * Math.sin(t * 5) + .06 * Math.sin(t * 11)));
      ring(44, 62, 190, (x, z, i) => { const s = 2 + S() * 8, y = -30 + S() * 75; g.at(x, y, z, S() * .4, S() * 3, S() * .4, () => { g.set(C(['#5a4f98', '#4a5a98', '#6a4a90'][i % 3]), 0); g.lathe([[-s * 1.8, .001], [-s * 1.1, s * .45], [-s * .3, s * .95], [0, s], [.1, s * .9], [.15, .001]], 9, .8, (Y, t) => 1 + .2 * Math.sin(t * 3 + i)); if (i % 2) { g.set(C('#7df0dc'), 8); for (let j = 0; j < 3; j++) g.spike([(S() - .5) * s, 0, (S() - .5) * s], [S() - .5, 1.4, S() - .5], [0, 0, 0], s * (.6 + S() * .8), s * .2, 1, 5); } }); });
      g.at(36, 26, -70, 0, 0, 0, () => { g.set(C('#4a3f8a'), 0); for (const [x, h, w] of [[0, 46, 9], [-13, 30, 7], [13, 33, 7], [-24, 18, 6], [24, 20, 6]]) { g.at(x, -26, 0, 0, .4, 0, () => { g.cyl(w, w * .7, h, 7); g.at(0, h, 0, 0, 0, 0, () => g.cyl(w * .95, 0, h * .55, 7)); }); g.set(C('#ff2f4a'), 12); for (let j = 1; j < 4; j++) g.at(x, -26 + h * j / 4, 0, 0, .4, 0, () => g.cyl(w * (1.02 - j * .075), w * (1.01 - j * .075), .5, 7)); g.set(C('#4a3f8a'), 0); } });
    }
  }
  /* moving and interactive pieces */
  draw(t) {
    const T = this.i, dc = [C('#a8583a'), C('#e8b03a'), C('#5a50b0'), C('#6a4a34')][Math.min(T, 3)];
    for (const d of this.doors) { if (d.opening) d.open = Math.min(1, d.open + G.dt * 1.6); if (d.open >= 1) continue; for (const [x, z] of d.cells) { const w = this.world(x, z); R.draw('doorP', X(IDENT, w[0], -d.open * 3.3, w[1], 0, d.ax ? PI / 2 : 0, 0), dc, -1); } if (!d.opening) { const y = 1.7 + Math.sin(t * 2) * .03; for (const s of [-1, 1]) for (const o of [-.35, .35]) R.draw('slip', X(IDENT, d.x + (d.ax ? s * .15 : o), y, d.z + (d.ax ? o : s * .15), 0, d.ax ? PI / 2 : 0, o * .5), T >= 3 ? C('#d8c088') : C('#fff2c0'), -1); } }
    const pc = [C('#d89a5a'), C('#8a86d8'), C('#8a7ae0'), C('#9a7a54')][Math.min(T, 3)];
    for (const w of this.wins) {
      if (w.rift) continue; w.shake = Math.max(0, w.shake - G.dt * 4); const yaw = w.dx ? PI / 2 : 0;
      for (let i = 0; i < w.seal; i++) { const y = [1, 1.45, 1.9, 1.22, 1.68][i], r = [.06, -.08, .05, .55, -.5][i], j = Math.sin(t * 70 + i) * .05 * w.shake; const o = i > 2 ? -.12 : -.02; R.draw('plank', X(IDENT, w.x + w.dx * (.8 + o) + j, y, w.z + w.dz * (.8 + o) + j, 0, yaw, r, i > 2 ? .82 : .95), pc, -1); }
      if (w.seal > 2) R.draw('slip', X(IDENT, w.x - w.dx * -.62, 1.55, w.z - w.dz * -.62, 0, yaw, .08), T >= 3 ? C('#c8a860') : C('#fff6d0'), T >= 3 ? 0 : 12, 0, 0);
    }
    for (const p of this.props) {
      const m = X(IDENT, p.x, 0, p.z, 0, p.yaw, 0), on = this.power;
      if (PERK[p.type]) { const c = PERK[p.type].c, lit = on || p.type === 'phoenix'; R.draw('cartA', m, [1, 1, 1], -1); R.draw('cartB', m, lit ? c : mixC(c, [.35, .33, .42], .6), 0, 0, 0); if (lit) for (let i = 0; i < 2; i++) { const a = (t * .5 + i * .5) % 1; R.P('soft', p.x - .3 * Math.cos(p.yaw), 1.5 + a * .7, p.z - .3 * Math.sin(p.yaw), .1 + a * .14, 0, i, 0, 3, [1, 1, 1], .8 * (1 - a) + .1); } }
      else if (p.type === 'gacha') { const j = p.spin ? Math.sin(t * 60) * .03 : 0, q = X(m, j, 0, 0); R.draw('gacha', q, [1, 1, 1], -1); R.draw('glass', q, [.8, .95, 1], 12); if (p.spin) { const u = 1 - p.spin / 2.6, y = 1.2 + ease(Math.min(1, u * 1.3)) * .75, [ax, az] = [Math.sin(p.yaw), -Math.cos(p.yaw)], ks = Object.keys(GUN); const s = u < .85 ? ks[(t * (18 - u * 12) | 0) % ks.length] : p.got; R.draw('g_' + s, X(IDENT, p.x + ax * .9, y, p.z + az * .9, 0, p.yaw + PI / 2 + Math.sin(t * 3) * .2, 0, 1.9), [1, 1, 1], -1); R.P('glow', p.x + ax * .9, y, p.z + az * .9, .9, t, 9, .9, 4, C('#ffe27a'), .25); } if (p.got && !p.spin) { const [ax, az] = [Math.sin(p.yaw), -Math.cos(p.yaw)]; R.draw('g_' + p.got, X(IDENT, p.x + ax * .9, 1.6 + Math.sin(t * 3) * .05, p.z + az * .9, 0, p.yaw + PI / 2 + t, 0, 1.9), [1, 1, 1], -1); } }
      else if (p.type === 'gen') { R.draw('gen', m, [1, 1, 1], -1); R.draw('lever', X(m, 0, .45, -.62, on ? .9 : -.7, 0, 0), [1, 1, 1], -1); if (on) for (const s of [-1, 1]) { const a = mpos(m, s * .42, 2.05, 0); R.P('glow', a[0], a[1], a[2], .2, 0, 0, 0, 0, C('#7dfff0')); if (Math.random() < .5) { const b = mpos(m, -s * .42, 2.05, 0); R.P('glow', a[0], a[1], a[2], .22, b[0], b[1], b[2], 8, C('#7dfff0')); } } }
      else if (p.type === 'bell' || p.type === 'signal') TOWN.machine(p, m, t); else if (p.type === 'forge' && T >= 3) { R.draw('anvil', m, [1, 1, 1], -1); const y = 1.62 + Math.sin(t * 2) * .05; R.draw('bellM', X(IDENT, p.x, y, p.z, 0, t * (on ? 1.2 : .15), 0, .5), on ? C('#ffc23a') : C('#6a6050'), on ? 12 : 15, 0, 0); if (on) R.P('glow', p.x, 1.2, p.z, .55, t, 0, 0, 0, C('#ff7a2a'), .35); } else if (p.type === 'forge') { R.draw('forge', m, [1, 1, 1], -1); const y = 1.75 + Math.sin(t * 2) * .08; R.draw('starM', X(IDENT, p.x, y, p.z, 0, t * (on ? 1.6 : .2), 0, 1.3), on ? C('#ffd22e') : C('#6a6480'), 8, 0, on ? .7 : 0); }
    }
    for (const u of this.guns) R.draw('g_' + u.w, X(IDENT, u.x + u.d[0] * .16, 1.52, u.z + u.d[1] * .16, 0, [PI / 2, PI, -PI / 2, 0][u.dir], 0, 1.75), [1, 1, 1], -1, 0, .12);
    for (const w of this.wins) if (w.rift) { w.open = damp(w.open, w.busy > 0 ? 1 : .35, 4, G.dt); w.busy = Math.max(0, (w.busy || 0) - G.dt); R.P('glow', w.x, .04, w.z, 1.5 * w.open, 0, .35, 0, 7, C('#ff4a9a')); R.P('soft', w.x, .03, w.z, 1.2 * w.open, 0, 1, 0, 7, C('#1a0a30')); }
  }
}
