/* Time Forgot – core: maths, geometry builder and the WebGL2 cel-shading renderer.
   No libraries. Matrices are 3x4 affine, row-major, 12 floats, so they go straight into instance attributes. */
'use strict';

/* ---------- small maths ---------- */
const PI = Math.PI, TAU = PI * 2;
const clamp = (v, a, b) => v < a ? a : v > b ? b : v;
const lerp = (a, b, t) => a + (b - a) * t;
const damp = (a, b, k, dt) => lerp(a, b, 1 - Math.exp(-k * dt));
const rnd = (a = 1, b) => b === undefined ? Math.random() * a : a + Math.random() * (b - a);
const pick = a => a[Math.random() * a.length | 0];
const ease = t => t * t * (3 - 2 * t);
const angDiff = (a, b) => { let d = (b - a) % TAU; if (d > PI) d -= TAU; if (d < -PI) d += TAU; return d; };
const seeded = s => () => { s = (s + 0x6D2B79F5) | 0; let t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const C = h => { const n = parseInt(h.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
const mixC = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];

/* matrix pool: matrices live for one frame */
const MP = []; let mpi = 0;
const newM = () => MP[mpi++] || (MP[mpi - 1] = new Float32Array(12));
const mreset = () => { mpi = 0; };
const IDENT = new Float32Array([1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]);
function mulA(a, b) {
  const o = newM();
  for (let r = 0; r < 12; r += 4) {
    const x = a[r], y = a[r + 1], z = a[r + 2];
    o[r] = x * b[0] + y * b[4] + z * b[8];
    o[r + 1] = x * b[1] + y * b[5] + z * b[9];
    o[r + 2] = x * b[2] + y * b[6] + z * b[10];
    o[r + 3] = x * b[3] + y * b[7] + z * b[11] + a[r + 3];
  }
  return o;
}
/* m * translate * rotY * rotX * rotZ * scale. +ry turns right, +rx swings a hanging limb forward (-z). */
const _t = new Float32Array(12);
function X(m, x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
  const cx = Math.cos(rx), nx = Math.sin(rx), cy = Math.cos(ry), ny = Math.sin(ry), cz = Math.cos(rz), nz = Math.sin(rz);
  _t[0] = (cy * cz - ny * nx * nz) * sx; _t[1] = (-cy * nz - ny * nx * cz) * sy; _t[2] = -ny * cx * sz; _t[3] = x;
  _t[4] = cx * nz * sx; _t[5] = cx * cz * sy; _t[6] = -nx * sz; _t[7] = y;
  _t[8] = (ny * cz + cy * nx * nz) * sx; _t[9] = (-ny * nz + cy * nx * cz) * sy; _t[10] = cy * cx * sz; _t[11] = z;
  return mulA(m, _t);
}
const mpos = (m, x = 0, y = 0, z = 0) => [m[0] * x + m[1] * y + m[2] * z + m[3], m[4] * x + m[5] * y + m[6] * z + m[7], m[8] * x + m[9] * y + m[10] * z + m[11]];

/* ---------- geometry builder ---------- */
/* Materials: 0 paint, 1 planks, 2 paving, 3 roof tiles, 5 lit tower windows, 6 metal plates, 7 grass,
   8 crystal, 9 glowing glyph floor, 10 atlas decal, 11 skin and hair, 12 pure glow, 13 water, 14 wet road, 15 gun metal,
   16 leaves and grass (sway), 17 cloth, 18 polymer, 19 oiled wood,
   20 dead skin */
class Geo {
  constructor() { this.a = new Float32Array(4096); this.n = 0; this.c = [1, 1, 1]; this.mat = 0; this.m = IDENT; }
  set(c, mat) { this.c = c; if (mat !== undefined) this.mat = mat; return this; }
  get f() { return this.a.subarray(0, this.n); }
  v(x, y, z, nx, ny, nz, u = 0, w = 0) {
    const m = this.m; let i = this.n; if (i + 12 > this.a.length) { const q = new Float32Array(this.a.length * 2); q.set(this.a); this.a = q; } this.n = i + 12; const f = this.a;
    let a = m[0] * nx + m[1] * ny + m[2] * nz, b = m[4] * nx + m[5] * ny + m[6] * nz, c = m[8] * nx + m[9] * ny + m[10] * nz;
    const l = Math.hypot(a, b, c) || 1;
    f[i] = m[0] * x + m[1] * y + m[2] * z + m[3]; f[i + 1] = m[4] * x + m[5] * y + m[6] * z + m[7]; f[i + 2] = m[8] * x + m[9] * y + m[10] * z + m[11];
    f[i + 3] = a / l; f[i + 4] = b / l; f[i + 5] = c / l; f[i + 6] = this.c[0]; f[i + 7] = this.c[1]; f[i + 8] = this.c[2]; f[i + 9] = this.mat; f[i + 10] = u; f[i + 11] = w;
  }
  /* flat polygon, turned to face away from (cx,cy,cz) */
  /* flat polygon with a normal per corner, so bevels shade as rounded edges */
  polyN(p, n) { for (let i = 1; i < p.length - 1; i++) for (const k of [0, i, i + 1]) this.v(...p[k], ...n[k]); return this; }
  poly(p, cx = 0, cy = 0, cz = 0) {
    const [a, b, c] = p;
    let nx = (b[1] - a[1]) * (c[2] - a[2]) - (b[2] - a[2]) * (c[1] - a[1]), ny = (b[2] - a[2]) * (c[0] - a[0]) - (b[0] - a[0]) * (c[2] - a[2]), nz = (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]);
    const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    if (nx * (a[0] - cx) + ny * (a[1] - cy) + nz * (a[2] - cz) < 0) { nx = -nx; ny = -ny; nz = -nz; }
    for (let i = 1; i < p.length - 1; i++) for (const q of [p[0], p[i], p[i + 1]]) this.v(q[0], q[1], q[2], nx, ny, nz);
    return this;
  }
  /* centred box, optional chamfer b */
  box(x, y, z, w, h, d, b = 0) {
    w /= 2; h /= 2; d /= 2;
    if (!b) {
      for (const [ax, s] of [[0, 1], [0, -1], [1, 1], [1, -1], [2, 1], [2, -1]]) {
        const q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => ax === 0 ? [x + s * w, y + i * h, z + j * d] : ax === 1 ? [x + i * w, y + s * h, z + j * d] : [x + i * w, y + j * h, z + s * d]);
        this.poly(q, x, y, z);
      }
      return this;
    }
    const P = (sx, sy, sz, a) => [x + sx * (w - (a === 0 ? 0 : b)), y + sy * (h - (a === 1 ? 0 : b)), z + sz * (d - (a === 2 ? 0 : b))];
    const A = (s, a) => a === 0 ? [s, 0, 0] : a === 1 ? [0, s, 0] : [0, 0, s];
    for (const s of [1, -1]) {
      this.poly([P(s, -1, -1, 0), P(s, 1, -1, 0), P(s, 1, 1, 0), P(s, -1, 1, 0)], x, y, z);
      this.poly([P(-1, s, -1, 1), P(1, s, -1, 1), P(1, s, 1, 1), P(-1, s, 1, 1)], x, y, z);
      this.poly([P(-1, -1, s, 2), P(1, -1, s, 2), P(1, 1, s, 2), P(-1, 1, s, 2)], x, y, z);
      for (const t of [1, -1]) {
        this.polyN([P(s, t, -1, 0), P(s, t, 1, 0), P(s, t, 1, 1), P(s, t, -1, 1)], [A(s, 0), A(s, 0), A(t, 1), A(t, 1)]);
        this.polyN([P(s, -1, t, 0), P(s, 1, t, 0), P(s, 1, t, 2), P(s, -1, t, 2)], [A(s, 0), A(s, 0), A(t, 2), A(t, 2)]);
        this.polyN([P(-1, s, t, 1), P(1, s, t, 1), P(1, s, t, 2), P(-1, s, t, 2)], [A(s, 1), A(s, 1), A(t, 2), A(t, 2)]);
        for (const q of [1, -1]) this.polyN([P(s, t, q, 0), P(s, t, q, 1), P(s, t, q, 2)], [A(s, 0), A(t, 1), A(q, 2)]);
      }
    }
    return this;
  }
  b2(x0, y0, z0, x1, y1, z1, b = 0) { return this.box((x0 + x1) / 2, (y0 + y1) / 2, (z0 + z1) / 2, x1 - x0, y1 - y0, z1 - z0, b); }
  /* surface of revolution. prof = [[y, r], ...] */
  lathe(prof, seg = 12, sz = 1, fn, shade) {
    if (seg >= 10) seg = Math.round(seg * Geo.Q);
    const n = prof.length, P = [];
    for (let i = 0; i < n; i++) {
      const a = prof[Math.max(0, i - 1)], b = prof[Math.min(n - 1, i + 1)], dy = b[0] - a[0], dr = b[1] - a[1], l = Math.hypot(dy, dr) || 1, row = [];
      for (let j = 0; j <= seg; j++) {
        const t = j / seg * TAU, c = Math.cos(t), s = Math.sin(t), k = fn ? fn(prof[i][0], t) : 1;
        row.push([c * prof[i][1] * k, prof[i][0], s * prof[i][1] * k * sz, c * dy / l, -dr / l, s * dy / l / sz]); if (shade) row[j].sh = shade(prof[i][0], t);
      }
      P.push(row);
    }
    if (fn) for (let i = 0; i < n; i++) for (let j = 0; j <= seg; j++) { const a = P[Math.max(0, i - 1)][j], b = P[Math.min(n - 1, i + 1)][j], d = P[i][(j + 1) % seg || (j + 1 === seg ? seg : 0)], e = P[i][j === 0 ? seg - 1 : j - 1], u = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], w = [d[0] - e[0], d[1] - e[1], d[2] - e[2]]; let q = [u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]; const l = Math.hypot(...q); if (l < 1e-9) continue; q = q.map(v => v / l); const o = P[i][j]; if (q[0] * o[3] + q[1] * o[4] + q[2] * o[5] < 0) q = q.map(v => -v); o.nn = q; }
    if (fn) for (const row of P) for (const o of row) if (o.nn) { o[3] = o.nn[0]; o[4] = o.nn[1]; o[5] = o.nn[2]; }
    const C0 = this.c, V = p => { if (shade) this.c = C0.map(v => v * p.sh); this.v(p[0], p[1], p[2], p[3], p[4], p[5]); };
    for (let i = 0; i < n - 1; i++) for (let j = 0; j < seg; j++) { const a = P[i][j], b = P[i + 1][j], c = P[i + 1][j + 1], d = P[i][j + 1]; V(a); V(b); V(c); V(a); V(c); V(d); }
    this.c = C0; return this;
  }
  ball(x, y, z, r, seg = 12, sy = 1, sz = 1) {
    const p = [], k = Math.max(4, seg >> 1); for (let i = 0; i <= k; i++) { const a = -PI / 2 + PI * i / k; p.push([Math.sin(a) * r * sy, Math.max(.0001, Math.cos(a) * r)]); }
    return this.at(x, y, z, 0, 0, 0, () => this.lathe(p, seg, sz));
  }
  /* cylinder / cone between radius r0 (bottom) and r1 (top), capped */
  /* side profile [[z, y], ...] extruded across x with rounded edges: how real gun parts are cut */
  ext(pts, w, b = .003, x = 0) {
    let ar = 0; const n = pts.length; for (let i = 0; i < n; i++) { const a = pts[i], c = pts[(i + 1) % n]; ar += a[0] * c[1] - c[0] * a[1]; } const P = ar < 0 ? [...pts].reverse() : pts, N = P.map((p, i) => { const c = P[(i + 1) % n], l = Math.hypot(c[0] - p[0], c[1] - p[1]) || 1; return [(c[1] - p[1]) / l, -(c[0] - p[0]) / l]; });
    const M2 = P.map((p, i) => { const a = N[(i + n - 1) % n], c = N[i], k = Math.max(.35, 1 + a[0] * c[0] + a[1] * c[1]); return [(a[0] + c[0]) / k, (a[1] + c[1]) / k]; }), In = P.map((p, i) => [p[0] - M2[i][0] * b, p[1] - M2[i][1] * b]), h = w / 2;
    for (let i = 0; i < n; i++) { const j = (i + 1) % n, m = [0, N[i][1], N[i][0]]; this.polyN([[x - h + b, P[i][1], P[i][0]], [x + h - b, P[i][1], P[i][0]], [x + h - b, P[j][1], P[j][0]], [x - h + b, P[j][1], P[j][0]]], [m, m, m, m]); for (const q of [-1, 1]) { const f = [q, 0, 0]; this.polyN([[x + q * (h - b), P[i][1], P[i][0]], [x + q * h, In[i][1], In[i][0]], [x + q * h, In[j][1], In[j][0]], [x + q * (h - b), P[j][1], P[j][0]]], [m, f, f, m]); } }
    const id = In.map((_, i) => i), T = [], cr = (a, c, d) => (c[0] - a[0]) * (d[1] - a[1]) - (c[1] - a[1]) * (d[0] - a[0]); let g = 0; while (id.length > 2 && g++ < 200) { for (let k = 0; k < id.length; k++) { const A1 = id[(k + id.length - 1) % id.length], B1 = id[k], C1 = id[(k + 1) % id.length], a = In[A1], c = In[B1], d = In[C1]; if (id.length > 3 && (cr(a, c, d) <= 1e-9 || id.some(q => q !== A1 && q !== B1 && q !== C1 && cr(a, c, In[q]) > 0 && cr(c, d, In[q]) > 0 && cr(d, a, In[q]) > 0))) continue; T.push([a, c, d]); id.splice(k, 1); break; } }
    for (const t of T) for (const q of [-1, 1]) for (const v of t) this.v(x + q * h, v[1], v[0], q, 0, 0); return this;
  }
  /* round-ended tube between two points */
  tube(a, b, r0, r1 = r0, seg = 8) { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], l = Math.hypot(...d), rx = Math.acos(clamp(d[1] / l, -1, 1)), ry = Math.atan2(-d[0], d[2]); return this.at(a[0], a[1], a[2], rx, ry, 0, () => { const p = []; for (let i = 0; i <= 3; i++) { const q = -PI / 2 + i * PI / 6; p.push([Math.sin(q) * r0, Math.max(.0001, Math.cos(q) * r0)]); } for (let i = 0; i <= 3; i++) { const q = i * PI / 6; p.push([l + Math.sin(q) * r1, Math.max(.0001, Math.cos(q) * r1)]); } this.lathe(p, seg); }); }
  cyl(r0, r1, h, seg = 10, y = 0) {
    if (seg >= 10) seg = Math.round(seg * Geo.Q);
    for (let j = 0; j < seg; j++) {
      const a = j / seg * TAU, b = (j + 1) / seg * TAU, ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), k = (r0 - r1) / h;
      const q = [[ca * r0, y, sa * r0, ca, k, sa], [ca * r1, y + h, sa * r1, ca, k, sa], [cb * r1, y + h, sb * r1, cb, k, sb], [cb * r0, y, sb * r0, cb, k, sb]];
      for (const i of [0, 1, 2, 0, 2, 3]) this.v(...q[i]);
      if (r1 > .001) { this.v(0, y + h, 0, 0, 1, 0); this.v(ca * r1, y + h, sa * r1, 0, 1, 0); this.v(cb * r1, y + h, sb * r1, 0, 1, 0); }
      if (r0 > .001) { this.v(0, y, 0, 0, -1, 0); this.v(ca * r0, y, sa * r0, 0, -1, 0); this.v(cb * r0, y, sb * r0, 0, -1, 0); }
    }
    return this;
  }
  /* curved spike (hair, horns, claws) from p along d, bending towards e */
  spike(p, d, e, len, r, flat = 1, seg = 6) {
    const N = 5, rows = [], up = Math.abs(d[1]) > .9 ? [1, 0, 0] : [0, 1, 0];
    let sx = d[1] * up[2] - d[2] * up[1], sy = d[2] * up[0] - d[0] * up[2], sz = d[0] * up[1] - d[1] * up[0]; const sl = Math.hypot(sx, sy, sz); sx /= sl; sy /= sl; sz /= sl;
    const tx = sy * d[2] - sz * d[1], ty = sz * d[0] - sx * d[2], tz = sx * d[1] - sy * d[0];
    for (let i = 0; i <= N; i++) {
      const t = i / N, q = t * t, R = r * (1 - Math.pow(t, 1.35)) + .0005, x = p[0] + (d[0] * t + e[0] * q) * len, y = p[1] + (d[1] * t + e[1] * q) * len, z = p[2] + (d[2] * t + e[2] * q) * len, row = [];
      for (let j = 0; j <= seg; j++) { const a = j / seg * TAU, c = Math.cos(a), s = Math.sin(a) * flat, nx = sx * c + tx * s, ny = sy * c + ty * s, nz = sz * c + tz * s; row.push([x + nx * R, y + ny * R, z + nz * R, nx + d[0] * .25, ny + d[1] * .25, nz + d[2] * .25]); }
      rows.push(row);
    }
    for (let i = 0; i < N; i++) for (let j = 0; j < seg; j++) for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) this.v(...rows[i + a][j + b]);
    return this;
  }
  /* decal quad, uv from atlas cell */
  quad(x, y, z, w, h, ry, cell) {
    const c = Math.cos(ry), s = Math.sin(ry), U = (cell % 8) / 8, V = (cell >> 3) / 8, k = 1 / 8, e = .004, M = this.mat; this.mat = 10;
    const q = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([i, j]) => [x + c * i * w / 2, y + j * h / 2, z + s * i * w / 2, -s, 0, c, U + (i > 0 ? k - e : e), V + (j > 0 ? e : k - e)]);
    for (const i of [0, 1, 2, 0, 2, 3]) this.v(...q[i]); this.mat = M; return this;
  }
  at(x, y, z, rx, ry, rz, fn, s = 1) { const o = this.m; this.m = X(o, x, y, z, rx, ry, rz, s); fn(this); this.m = o; return this; }
  pack() {
    const n = this.f.length / 12, b = new ArrayBuffer(n * 36), F = new Float32Array(b), U = new Uint8Array(b), f = this.f;
    for (let i = 0; i < n; i++) {
      const s = i * 12, d = i * 9; for (let k = 0; k < 6; k++) F[d + k] = f[s + k];
      U[d * 4 + 24] = clamp(f[s + 6], 0, 1) * 255; U[d * 4 + 25] = clamp(f[s + 7], 0, 1) * 255; U[d * 4 + 26] = clamp(f[s + 8], 0, 1) * 255; U[d * 4 + 27] = f[s + 9];
      F[d + 7] = f[s + 10]; F[d + 8] = f[s + 11];
    }
    return { data: b, count: n };
  }
}

Geo.Q = 1; /* curve quality: raised while building characters and weapons */
/* extra rings through a profile, so silhouettes curve instead of kinking */
const curve = (p, k = 3) => { const o = []; for (let i = 0; i < p.length - 1; i++) { const a = p[Math.max(0, i - 1)], b = p[i], c = p[i + 1], d = p[Math.min(p.length - 1, i + 2)]; for (let j = 0; j < k; j++) { const t = j / k, f = n => .5 * (2 * b[n] + (c[n] - a[n]) * t + (2 * a[n] - 5 * b[n] + 4 * c[n] - d[n]) * t * t + (3 * b[n] - a[n] - 3 * c[n] + d[n]) * t * t * t); o.push([f(0), Math.max(.0001, f(1))]); } } o.push(p[p.length - 1]); return o; };

/* ---------- shaders ---------- */
const GLSL_NOISE = `
float h21(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+17.1;a*=.5;}return s;}`;

const VS_MAIN = `#version 300 es
precision highp float;
layout(location=0) in vec3 aPos;layout(location=1) in vec3 aNor;layout(location=2) in vec4 aCol;layout(location=3) in vec2 aUV;
layout(location=4) in vec4 i0;layout(location=5) in vec4 i1;layout(location=6) in vec4 i2;layout(location=7) in vec4 iCol;layout(location=8) in vec4 iPar;
uniform mat4 uVP;uniform mat4 uSh;uniform vec3 uCam;uniform vec3 uFwd;uniform float uMy,uTime;
out vec3 vW;out vec3 vN;out vec3 vC;out vec2 vUV;out vec4 vS;out float vD;flat out vec4 vP;flat out float vM;out vec3 vL;
void main(){vec4 p=vec4(aPos,1.);vec3 w=vec3(dot(i0,p),dot(i1,p),dot(i2,p));
 vec3 sq=vec3(i0.x*i0.x+i1.x*i1.x+i2.x*i2.x,i0.y*i0.y+i1.y*i1.y+i2.y*i2.y,i0.z*i0.z+i1.z*i1.z+i2.z*i2.z);
 vec3 n=aNor/max(sq,vec3(1e-6));vN=vec3(dot(i0.xyz,n),dot(i1.xyz,n),dot(i2.xyz,n));
 if(iCol.a<0.&&aCol.a*255.>15.5&&aCol.a*255.<16.5){float g=uTime*1.7+w.x*.35+w.z*.27;w.x+=(sin(g)+.5*sin(g*2.7+w.z))*.09*aUV.x;w.z+=cos(g*1.3)*.06*aUV.x;}
 vW=w;vC=aCol.rgb*iCol.rgb;vUV=aUV;vP=iPar;vM=iCol.a>=0.?iCol.a:floor(aCol.a*255.+.5);vL=aPos;
 if(iCol.a==10.)vUV=vec2(mod(iPar.y,8.),floor(iPar.y/8.))/8.+aUV/8.;
 vS=uSh*vec4(w+normalize(vN)*.09,1.);vD=dot(w-uCam,uFwd);gl_Position=uVP*vec4(w.x,w.y*uMy,w.z,1.);}`;

const FS_MAIN = `#version 300 es
precision highp float;precision highp sampler2DShadow;
in vec3 vW;in vec3 vN;in vec3 vC;in vec2 vUV;in vec4 vS;in float vD;flat in vec4 vP;flat in float vM;in vec3 vL;
uniform vec3 uCam,uSun,uSunC,uAmb,uFog,uRim,uTop,uHor,uFogP;uniform float uTime,uMy,uMirK,uLQ;uniform vec2 uRes;uniform sampler2DShadow uShT;uniform sampler2D uAtlas,uMirT;
uniform vec4 uPL[8];uniform vec3 uPC[8];uniform mat4 uV;
layout(location=0) out vec4 oC;layout(location=1) out vec4 oN;
${GLSL_NOISE}
float ln(float x,float w){float d=abs(fract(x-.5)-.5),a=fwidth(x)*1.2;return 1.-smoothstep(w,w+a,d);}
vec2 oct(vec3 n){n/=abs(n.x)+abs(n.y)+abs(n.z);vec2 e=n.z>=0.?n.xy:(1.-abs(n.yx))*vec2(n.x>=0.?1.:-1.,n.y>=0.?1.:-1.);return e*.5+.5;}
vec3 skyc(vec3 d){return mix(mix(uHor,uFog*.45,clamp(-d.y*2.5,0.,1.)),uTop,smoothstep(.02,.75,d.y));}
void main(){
 if(uMy<0.&&vW.y<.02)discard;
 int m=int(vM+.5);vec3 Ng=normalize(vN),V=normalize(uCam-vW);if(dot(Ng,V)<-.02)Ng=-Ng;vec3 N=Ng;
 vec3 b=vC;float glow=m==10?0.:vP.y,far=smoothstep(46.,12.,vD),ht=0.,rg=.8,sp=.25,wet=0.;
 vec3 an=abs(N);vec2 q=an.y>.6?vW.xz:an.x>an.z?vW.zy:vW.xy;
 if(vP.w>0.){float dn=vn(vL.xy*14.+vL.z*9.);if(dn<vP.w)discard;if(dn<vP.w+.12){b=vec3(1.6,.5,.35);glow=1.;}}
 bool gn=m==15||m==18||m==19;bool ch=m==11||m==17||m==20||gn;
 if(m==10){vec4 t=texture(uAtlas,vUV);if(t.a<.5)discard;b=t.rgb*vC;glow=vP.z*1.6*smoothstep(.42,.62,max(t.r,max(t.g,t.b))-min(t.r,min(t.g,t.b)));if(vP.z<0.)glow=.65;}
 else if(!ch&&m!=12){float w=vn(q*.55)+.5*vn(q*1.7+9.);b*=.84+.3*smoothstep(.4,1.05,w);
  if(an.y<.5&&vW.y<4.)b*=1.-.38*smoothstep(1.1,.0,vW.y+.5*vn(q*2.6))-.16*smoothstep(.62,.8,vn(vec2(q.x*5.,q.y*.45)));}
 if(m==0){ht=vn(q*7.)*.25+vn(q*23.)*.12;float ck=smoothstep(.035,.0,abs(vn(q*1.3+4.)-.5))*step(.55,vn(q*.6));b*=1.-.4*ck*far;ht-=ck*.6;}
 else if(m==1){float r=floor(q.y/.42);float gr=vn(vec2(q.x*2.5+r*7.,q.y*42.));float l=ln(q.y/.42,.035);float e=ln(q.x/2.6+h21(vec2(r,3.))*3.,.008);b*=.86+.2*h21(vec2(r,7.));b*=.86+.26*gr;b*=1.-.55*max(l,e)*far;ht=gr*.35-max(l,e)*1.1;rg=.58;sp=.4;}
 else if(m==2||m==22){vec2 g=m==22?q*vec2(1.25,2.5):q;float r=floor(g.y);g.x+=mod(r,2.)*.5;vec2 f=abs(fract(g)-.5);float ed=max(f.x,f.y);float l=smoothstep(.462,.485,ed);float id=h21(vec2(floor(g.x),r)+3.);float n=fbm(q*5.+id*9.);b*=.8+.34*id;b*=.82+.4*n;b*=1.-.5*l*far;ht=n*.7-smoothstep(.41,.49,ed)*1.4;rg=.62+.25*n;sp=.45;
  if(uMirK>0.&&an.y>.6&&vW.y<.12){float pd=smoothstep(.5,.6,vn(q*.31+2.)+.22*vn(q*1.3)-.1+.1*l);b*=1.-.62*pd;ht=mix(ht,vn(q*3.+uTime*.5)*.06,pd);rg=mix(rg,.04,pd);sp=mix(.7,1.2,pd);wet=mix(.1,.95,pd);}}
 else if(m==4){vec2 g=vec2(q.x/.24,q.y/.085);float r=floor(g.y);g.x+=mod(r,2.)*.5;vec2 f=abs(fract(g)-.5);float aw=max(fwidth(g.y),fwidth(g.x)),l=max(smoothstep(.40-aw*.5,.46,f.y),smoothstep(.45-aw*.5,.49,f.x))*smoothstep(1.1,.3,aw),id=h21(vec2(floor(g.x),r)+5.);b*=mix(1.,.72+.5*id,smoothstep(1.3,.4,aw));b=mix(b,vec3(.55,.5,.43),l*.6*far);ht=-l*.7*smoothstep(.8,.2,aw)+vn(q*30.)*.15;rg=.85;sp=.2;}
 else if(m==21){vec2 g=vec2(q.x/.42,q.y/.21);float r=floor(g.y);g.x+=mod(r,2.)*.5;vec2 f=abs(fract(g)-.5);float aw=max(fwidth(g.y),fwidth(g.x)),l=max(smoothstep(.38-aw*.5,.47,f.y),smoothstep(.43-aw*.5,.485,f.x))*smoothstep(1.2,.3,aw),id=h21(vec2(floor(g.x),r)+2.);b*=mix(1.,.76+.44*id,smoothstep(1.4,.4,aw));b*=.86+.3*vn(q*2.1);b*=1.-.55*l;ht=(vn(q*11.)*.3-l*1.3)*smoothstep(.9,.2,aw);rg=.55;sp=.6;wet=.12;
  if(uMirK>0.&&an.y>.6&&vW.y<.12){float pd=smoothstep(.5,.6,vn(q*.31+2.)+.22*vn(q*1.3)-.1+.12*l);b*=1.-.6*pd;ht=mix(ht,vn(q*3.+uTime*.5)*.06,pd);rg=mix(rg,.04,pd);sp=mix(.8,1.2,pd);wet=mix(.12,.95,pd);}}
 else if(m==3){float x=fract(q.x/.34)-.5;float l=ln(q.y/.42,.05);float rd=sqrt(max(0.,1.-x*x*3.6));b*=.55+.6*rd;b*=.88+.24*h21(floor(vec2(q.x/.34,q.y/.42)));b*=1.-.45*l*far;ht=rd*1.6-l*1.2;rg=.28;sp=.9;}
 else if(m==5){vec2 g=vec2(q.x/1.3,q.y/1.7);vec2 c=floor(g),f=fract(g);float on=step(.52,h21(c+floor(vW.xz/30.)));float box=step(.22,f.x)*step(f.x,.8)*step(.25,f.y)*step(f.y,.8);rg=.3;sp=.7;
  if(an.y<.5&&box>.5){vec3 lc=mix(vec3(1.,.72,.34),vec3(.35,.85,1.),step(.7,h21(c*1.7+3.)))*(.6+.8*h21(c+9.))*(.75+.5*f.y);b=mix(b*.4,lc,on);glow=on*.45;}}
 else if(m==6){vec2 g=q/1.4;float l=max(ln(g.x,.018),ln(g.y,.018));vec2 rv=abs(fract(g)-.5);float rr=step(length(rv-.4),.03);float ru=smoothstep(.55,.75,fbm(q*2.2+3.));b=mix(b,vec3(.34,.15,.08),ru*.45);b*=.9+.2*vn(vec2(q.x*60.,q.y*3.));b*=1.-.5*l*far;ht=-l*1.3+rr*1.2-ru*.5;rg=mix(.34,.8,ru);sp=1.;}
 else if(m==7){float w=vn(q*.8),t=vn(q*vec2(9.,5.)),d=fbm(q*7.);b*=.72+.4*w;b*=.78+.44*d;b*=1.-.2*step(.68,t)*far;ht=d*1.1;rg=.95;sp=.08;}
 else if(m==8){float fr=pow(1.-abs(dot(N,V)),2.);float st=fbm(vL.xy*6.+vL.z*5.);b=mix(b,b*1.8+.15,step(.35,fract(dot(vL,vec3(1.3,.9,1.1))*1.2+N.x)));b*=.8+.5*st;glow=max(glow,.26+.55*fr);sp=1.4;rg=.12;}
 else if(m==9){vec2 g=q/4.;vec2 f=abs(fract(g)-.5);float l=ln(g.x,.012)+ln(g.y,.012);float d=ln((f.x+f.y)*2.,.018);float pu=.55+.45*sin(uTime*1.6-length(vW.xz)*.22);float a=clamp(max(l*.6,d),0.,1.)*far;float n=fbm(q*3.);b*=.7+.3*h21(floor(g*2.))+.3*n;b=mix(b,vec3(.25,1.1,.9),a*pu*.85);glow=max(glow,a*pu*.6);ht=n*.35-l-d*.6;rg=.2+.3*n;sp=1.;wet=.5;}
 else if(m==13){float w=vn(q*.5+uTime*.3)+vn(q*1.3-uTime*.4);b=mix(b*.5,b*1.3+.1,smoothstep(1.1,1.2,w));ht=w*1.2;rg=.06;sp=1.5;wet=.6;}
 else if(m==14){float w=vn(q*.35)+.25*vn(q*1.1);float pd=smoothstep(.56,.68,w);float ag=vn(q*26.);float cr=smoothstep(.03,.0,abs(fbm(q*.8+7.)-.5))*(1.-pd);b*=.72+.4*ag*(1.-pd);b*=1.-.45*cr*far;b=mix(b,b*.42,pd);b*=1.-.3*ln(q.x/4.,.008)*far*(1.-pd);
  vec2 rp=q*1.7;vec2 ri=floor(rp);float rt=fract(uTime*.9+h21(ri)*5.);float rd=length(fract(rp)-.5-(vec2(h21(ri+3.),h21(ri+7.))-.5)*.5);float rn=smoothstep(.05,.0,abs(rd-rt*.45))*(1.-rt);
  ht=mix(ag*.5-cr,rn*1.6+vn(q*3.+uTime*.8)*.12,pd);rg=mix(.5,.05,pd);sp=1.2;wet=mix(.32,.95,pd);}
 else if(m==16){b*=.6+.75*vUV.y;rg=.8;}
 /* blotched, veined skin */
 if(m==20){vec3 p=vL*vec3(1.);float n=vn(p.xy*7.+p.z*5.),n2=vn(p.xy*19.+p.zx*11.);b*=.95+.3*n;b=mix(b,b*vec3(.74,.62,.8),smoothstep(.55,.85,n2)*.5);float ve=abs(vn(vec2(p.x*9.+p.z*8.,p.y*5.)+vn(p.xy*14.)*1.1)-.5);b=mix(b,vec3(.2,.05,.13),smoothstep(.035,.0,ve)*.4);sp=.5;}
 /* carve the surface pattern into the light */
 if(dot(N,N)<.5||N!=N){N=V;Ng=V;}
 if(uLQ<.5&&ht!=0.&&far>0.){vec3 dx=dFdx(vW),dy=dFdy(vW);float hx=dFdx(ht),hy=dFdy(ht);vec3 r1=cross(dy,N),r2=cross(N,dx);float dt=dot(dx,r1);vec3 g=sign(dt)*(hx*r1+hy*r2);vec3 n2=normalize(abs(dt)*N-.028*far*g);if(dot(n2,n2)>.5)N=n2;}
 /* weapons: grain, stippling, and bright metal where the corners have worn */
 if(gn){if(m==19){float gr=vn(vec2(vL.z*14.+vn(vL.zy*20.)*1.5,vL.y*150.+vL.x*90.));b*=.55+.75*gr;}else if(m==18)b*=.9+.2*vn(vL.zy*420.+vL.x*300.);
  if(vD<2.5){float cv=length(fwidth(Ng))/(length(fwidth(vW))+1e-5);float we=smoothstep(110.,300.,cv)*smoothstep(.3,.62,vn(vL.zy*55.+vL.x*31.));b=mix(b,m==15?vec3(.62,.6,.6):b*1.9+.04,we*(m==15?.75:.35));}}
 if((m==15||m==18)&&vP.z>.5){float lu=clamp(dot(b,vec3(.42)),0.,1.);vec3 p=vL*24.;float n=vn(p.xy+p.zz*.8),n2=vn(p.yz*1.5+p.xx+3.);int k=int(vP.z+.5);
  if(k==1)b=mix(vec3(.1,.015,.03),vec3(.72,.02,.08),smoothstep(.46,.52,n))*(.55+lu*.7);
  else if(k==2)b=mix(vec3(.82,.76,.66),vec3(.16,.11,.11),smoothstep(.07,.02,abs(n2-.5)))*(.5+lu*.65);
  else if(k==3){float v=smoothstep(.09,.05,abs(n2-.5));b=mix(vec3(.05,.07,.05)+lu*.12,vec3(.45,1.2,.12),v);glow=max(glow,v*.75);}
  else if(k==4){b=mix(vec3(.42,.2,.03),vec3(1.,.74,.2),smoothstep(.1,.7,lu+n*.3));sp=2.5;}
  else{float ne=smoothstep(.45,.7,vn(p.xy*.45+vec2(uTime*.35,p.z*.5)));vec2 q2=p.yz*2.2;float st=step(.9,h21(floor(q2)))*step(length(fract(q2)-.5),.22);b=vec3(.05,.02,.1)+lu*.06+vec3(.6,.08,1.)*ne+st;glow=max(glow,max(ne*.5,st));}}
 /* sun shadow, five soft taps */
 vec3 sc=vS.xyz/vS.w*.5+.5;float sh=1.;if(sc.x>0.&&sc.x<1.&&sc.y>0.&&sc.y<1.&&sc.z<1.){float z=sc.z-.0018,e=ch?.0005:.00085;sh=texture(uShT,vec3(sc.xy,z));if(uLQ<-.5){sh=0.;for(int i=0;i<12;i++){float k=sqrt((float(i)+.5)/12.),t=float(i)*2.39996;sh+=texture(uShT,vec3(sc.xy+vec2(cos(t),sin(t))*k*e*1.7,z));}sh/=12.;}else if(uLQ<.5)sh=sh*.28+.18*(texture(uShT,vec3(sc.xy+vec2(e,e*.4),z))+texture(uShT,vec3(sc.xy+vec2(-e*.4,e),z))+texture(uShT,vec3(sc.xy+vec2(-e,-e*.4),z))+texture(uShT,vec3(sc.xy+vec2(e*.4,-e),z)));}
 float NV=max(dot(N,V),0.),nl=dot(N,uSun);vec3 c,H=normalize(V+uSun),Rf=reflect(-V,N);
 if(ch){
  if(m==17){float fo=vn(vec2(vL.x*7.+vL.y*5.,vL.y*15.-vL.z*6.))-.5+.4*(vn(vL.xy*31.+vL.z*17.)-.5);nl+=fo*.42;}
  else if(m==11||m==20)nl+=(vn(vL.xy*6.+vL.z*4.)-.5)*.12;
  float lt=smoothstep(.0,.1,nl-.06)*sh,hi=smoothstep(.55,.75,nl)*sh,tm=smoothstep(-.12,.06,nl)*(1.-smoothstep(.06,.26,nl));
  vec3 amb=uAmb*1.36*(.72+.34*N.y);if(!gn)lt*=.52+.52*smoothstep(.02,.8,nl);amb*=gn?1.:.8+.3*dot(N,normalize(V+vec3(0.,.6,0.)));vec3 L=mix(amb,uSunC,lt*.9+.14*hi);c=b*L+b*vec3(.55,.08,.05)*tm*(gn?0.:.5)*uSunC;
  float w0=0.;for(int i=0;i<8;i++){if(uPL[i].w<=0.||uLQ>.5&&i>2)break;vec3 d=uPL[i].xyz-vW;float r=length(d),a=clamp(1.-r/uPL[i].w,0.,1.);d/=max(r,.01);a*=a;c+=b*uPC[i]*a*(.3+1.1*smoothstep(-.05,.35,dot(N,d)));w0+=a*pow(max(dot(N,normalize(d+V)),0.),30.);c+=uPC[i]*a*pow(max(dot(N,normalize(d+V)),0.),m==15?60.:24.)*(m==15?1.1:gn?.4:.22);}
  if(gn&&m!=15){float fr=.05+.6*pow(1.-NV,4.);c+=skyc(Rf)*fr*(m==19?.5:.32);c+=uSunC*pow(max(dot(N,H),0.),m==19?30.:14.)*sh*(m==19?.35:.14);}
  else if(m==15){float br=vn(vec2(vL.z*160.,vL.y*22.+vL.x*30.));float fr=.18+.82*pow(1.-NV,4.);c*=.93+.11*br;c+=skyc(Rf)*(b*.75+.12)*fr*(.55+.5*br)*(sp>2.?2.2:1.15);c+=uSunC*pow(max(dot(N,H),0.),70.)*sh*1.5;}
  else{float s=pow(max(dot(N,H),0.),m==17?9.:34.);c+=s*sh*(m==17?.05:.34)*uSunC;}
  float rim=pow(1.-NV,3.);c+=uRim*mix(b,vec3(1.),.35)*(1.-min(1.,vP.y*2.))*smoothstep(.22,.5,rim)*(.4+.75*step(0.,dot(N,uSun)+.4))*(gn?.22:.95);
 }else{
  float lt=mix(smoothstep(.0,.14,nl),clamp(nl*1.25,0.,1.),.62)*sh;
  if(m==16)lt=(.35+.65*smoothstep(-.3,.6,nl))*sh;
  vec3 amb=uAmb*mix(vec3(.62,.55,.58),vec3(1.12),N.y*.5+.5);
  if(m!=10&&m!=12&&m!=13&&m!=16&&far>0.){float hq=(q.x+q.y)*3.6;float hl=abs(fract(hq)-.5)*2.;float aa=fwidth(hq)*2.;amb*=1.-.13*(1.-lt)*far*smoothstep(.62-aa,.62+aa,hl)*step(aa,.9);}
  vec3 L=amb*(1.-.35*lt)+uSunC*lt*.92;vec3 S=vec3(0.);float ex=mix(140.,8.,rg);
  for(int i=0;i<8;i++){if(uPL[i].w<=0.||uLQ>.5&&i>2)break;vec3 d=uPL[i].xyz-vW;float r=length(d),a=clamp(1.-r/(uPL[i].w*1.25),0.,1.);d/=max(r,.01);a*=a;L+=uPC[i]*a*(.25+1.5*max(dot(N,d),0.));S+=uPC[i]*a*pow(max(dot(N,normalize(d+V)),0.),ex)*sp*1.6;}
  c=b*L;S+=uSunC*pow(max(dot(N,H),0.),ex)*sh*sp*(1.1-rg);float fr=pow(1.-NV,4.);S+=skyc(Rf)*(.05+.95*fr)*(1.-rg)*sp*.42;c+=S;
  /* real reflections in wet and polished floors */
  if(uMirK>0.&&wet>0.&&Ng.y>.7){vec2 u=gl_FragCoord.xy/uRes+(N.xz-Ng.xz)*.11;float k=wet*(.16+.84*pow(1.-NV,2.4))*uMirK;float bl=(1.-smoothstep(.05,.5,rg))*.0+rg*.05;vec3 rf=texture(uMirT,u).rgb*.4;rf+=texture(uMirT,u+vec2(.004,bl*.5)).rgb*.25;rf+=texture(uMirT,u-vec2(.004,bl*.35)).rgb*.2;rf+=texture(uMirT,u+vec2(-.003,bl)).rgb*.15;c=mix(c,rf*1.12,clamp(k,0.,.92));}
 }
 if(m==12)c=b*1.7;
 c=mix(c,b*(m==10?1.:1.25),clamp(glow,0.,1.)*(m==10?1.:.8));
 c=mix(c,vec3(1.4),vP.x);if(vP.x>.5)glow=max(glow,.4);if(m==12)glow=max(glow,.9);
 /* air: distance haze lit by the sun, plus mist lying on the ground */
 float ds=length(vW-uCam);vec3 vd=-V;float sc2=pow(max(dot(vd,uSun),0.),6.);vec3 fc=mix(uFog*.82,uFog*.55+uSunC*uHor*.5,sc2*.6);
 float fg=clamp((ds-uFogP.x)*uFogP.y,0.,uFogP.z);float mist=exp(-max(vW.y,0.)*1.5)*smoothstep(5.,34.,ds)*(.12+.5*vn(vW.xz*.16+uTime*.11));fg=max(fg,mist*.42);if(m==12)fg*=.4;
 c=mix(c,fc,fg);
 oC=vec4(c,clamp(glow,0.,1.)*(1.-fg*.6));float d=clamp(vD/250.,0.,.9999);float hi8=floor(d*255.);
 oN=vec4(oct(normalize(mat3(uV)*Ng)),hi8/255.,d*255.-hi8);}`;

const VS_SHADOW = `#version 300 es
precision highp float;layout(location=0) in vec3 aPos;layout(location=4) in vec4 i0;layout(location=5) in vec4 i1;layout(location=6) in vec4 i2;uniform mat4 uSh;
void main(){vec4 p=vec4(aPos,1.);gl_Position=uSh*vec4(dot(i0,p),dot(i1,p),dot(i2,p),1.);}`;
const FS_SHADOW = `#version 300 es
precision mediump float;void main(){}`;

const VS_QUAD = `#version 300 es
precision highp float;out vec2 u;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);u=p;gl_Position=vec4(p*2.-1.,.99999,1.);}`;

const FS_SKY = `#version 300 es
precision highp float;in vec2 u;uniform vec3 uR,uU,uF;uniform vec2 uT;uniform vec3 uTop,uMid,uHor,uCl,uCs,uSun,uSunC;uniform float uTime;uniform int uStyle;
layout(location=0) out vec4 oC;layout(location=1) out vec4 oN;${GLSL_NOISE}
void main(){vec2 p=u*2.-1.;vec3 d=normalize(uF+uR*p.x*uT.x+uU*p.y*uT.y);float y=d.y;
 vec3 c=mix(uHor,uMid,smoothstep(-.02,.24,y));c=mix(c,uTop,smoothstep(.2,.85,y));if(y<0.)c=mix(uHor,uMid*.7,clamp(-y*2.5,0.,1.));float g=0.;
 float sd=dot(d,uSun);
 if(uStyle==0){float s=smoothstep(.9815,.9822,sd);c=mix(c,vec3(1.,.36,.2),smoothstep(.9,1.,sd)*.5);c=mix(c,mix(vec3(1.,.16,.16),vec3(1.,.5,.28),smoothstep(-.02,.34,y)),s);g=s*.35;}
 if(uStyle==1){vec2 Q=d.xz/(abs(d.y)+.25)*60.,q=floor(Q);float st=step(.975,h21(q))*step(.12,y)*step(length(fract(Q)-.5),.1+.3*h21(q+7.));c+=st*(.5+.5*sin(uTime*2.+h21(q+3.)*40.));g=st*.5;
  float mn=smoothstep(.9900,.9907,sd);float cr=smoothstep(.012,.02,vn(d.xy*34.)*.03);c=mix(c,mix(vec3(1.,.95,.8),vec3(.9,.8,.86),cr),mn);c+=vec3(.5,.35,.6)*smoothstep(.93,1.,sd)*.5*(1.-mn);g=max(g,mn*.55);}
 if(uStyle==2){vec2 Q=d.xz/(abs(d.y)+.2)*60.,q=floor(Q);float st=step(.97,h21(q))*step(length(fract(Q)-.5),.1+.3*h21(q+7.));c+=st*.9;g=st*.5;
  float a=atan(d.x,-d.z);float sw=fbm(vec2(a*3.+sin(y*7.+uTime*.1),y*4.-uTime*.05));c=mix(c,vec3(.75,.25,.75),smoothstep(.52,.56,sw)*.35);c=mix(c,vec3(.98,.65,.6),smoothstep(.6,.63,sw)*.4);
}
 if(y>.0){vec2 q=d.xz/(y+.16);q*=uStyle==0?1.05:.8;q.x+=uTime*.012;float n=fbm(q)+.09*(vn(q*17.)-.5)+.05*(vn(q*36.)-.5),n2=fbm(q+uSun.xz*.16+vec2(.0,.05));float cv=uStyle==0?.5+.16*smoothstep(.965,.99,sd):uStyle==1?.56:.62;float k=smoothstep(cv,cv+.02,n)*smoothstep(.0,.07,y);float li=smoothstep(.0,.03,n-n2+.015);vec3 cc=mix(uCs,uCl,li*.75+.25*smoothstep(-.06,.12,n-n2));cc+=uSunC*uHor*smoothstep(cv+.07,cv,n)*(.18+1.1*pow(max(sd,0.),14.));cc=mix(cc,uHor,smoothstep(.25,.02,y)*.6);c=mix(c,cc,k*(uStyle==2?.55:.95));g*=1.-k;}
 if(uStyle==2){vec3 cd=normalize(vec3(.25,.42,-.87));vec3 tx=normalize(cross(cd,vec3(.35,1.,0.)));vec3 ty=cross(tx,cd);vec2 k=vec2(dot(d,tx),dot(d,ty));if(dot(d,cd)>0.){float r=length(k);float tl=smoothstep(.0,.9,k.y)*0.;float w=.07+.35*max(k.y,0.);float t=step(0.,k.y)*smoothstep(w,w*.6,abs(k.x+.03*sin(k.y*20.-uTime*3.)))*smoothstep(.95,.1,k.y);
   c=mix(c,vec3(.95,.1,.26),t*.7);c=mix(c,vec3(1.,.72,.62),smoothstep(.5,.0,abs(k.x)/w)*t*.6);float hd=smoothstep(.085,.08,r);c=mix(c,vec3(.06,.02,.12),hd);float rm=smoothstep(.1,.085,r)*(1.-hd);c=mix(c,vec3(1.,.35,.35),rm);g=max(g,max(t*.35,rm));}}
 /* tall anime cumulus on the horizon */
 if(uStyle!=2){float a=atan(d.x,-d.z);float h=.05+.17*fbm(vec2(a*2.2,1.))+.06*vn(vec2(a*9.,4.))+.018*vn(vec2(a*30.,y*30.));float k=smoothstep(h,h-.006,y)*step(-.05,y);float sh=smoothstep(.0,.02,vn(vec2(a*13.,y*24.))-.35-(y/h)*.35);vec3 cc=mix(uCl,uCs,sh);cc=mix(uHor,cc,smoothstep(-.02,.16,y)*.8+.1);c=mix(c,cc,k*.9);g*=1.-k;}
 oC=vec4(c,g);oN=vec4(.5,.5,1.,1.);}`;

const VS_FX = `#version 300 es
precision highp float;layout(location=0) in vec4 a;layout(location=1) in vec4 b;layout(location=2) in vec4 c;uniform mat4 uVP;uniform vec3 uR,uU,uCam;out vec2 q;out vec4 col;flat out int ty;flat out vec4 pb;out float ln;
void main(){vec2 k=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.;q=k;col=c;ty=int(b.w+.5);pb=b;vec3 p;ln=1.;
 if(ty==5||ty==8||ty==9||ty==15){vec3 d=b.xyz-a.xyz;float L=length(d);ln=L/max(a.w,.001);vec3 m=k.x<0.?a.xyz:b.xyz;vec3 s=normalize(cross(d,uCam-m)+vec3(1e-5));p=m+s*k.y*a.w;}
 else if(ty==12){vec3 n=b.xyz,t=normalize(abs(n.y)>.7?vec3(1.,0.,0.):cross(n,vec3(0.,1.,0.))),s=cross(n,t);p=a.xyz+n*.012+(t*k.x+s*k.y)*a.w;}
 else if(ty==13){vec3 n=b.xyz,t=normalize(abs(n.y)>.7?vec3(1.,0.,0.):cross(n,vec3(0.,1.,0.))),s=cross(n,t);float R0=fract(a.x*7.3+a.z*3.1)*6.28;vec2 K=vec2(k.x*cos(R0)-k.y*sin(R0),k.x*sin(R0)+k.y*cos(R0));p=a.xyz+n*.016+(t*K.x+s*K.y)*a.w;pb.x=fract(a.x*3.7)*9.;pb.y=fract(a.z*5.1)*9.;}
 else if(ty==7||ty==11)p=a.xyz+vec3(k.x,0.,k.y)*a.w;
 else{float C=cos(b.x),S=sin(b.x);vec2 r=vec2(k.x*C-k.y*S,k.x*S+k.y*C);if(ty==10)r=vec2(k.x*.55,k.y);p=a.xyz+(uR*r.x+uU*r.y)*a.w;}
 gl_Position=uVP*vec4(p,1.);if(ty==6)gl_Position.z=mix(gl_Position.z,-gl_Position.w,.3);}`;
const FS_FX = `#version 300 es
precision highp float;in vec2 q;in vec4 col;flat in int ty;flat in vec4 pb;in float ln;uniform float uTime;uniform sampler2D uAtlas;uniform float uGain;out vec4 o;${GLSL_NOISE}
void main(){float r=length(q),a=0.;vec3 c=col.rgb;float A=atan(q.y,q.x);
 if(ty==0){a=step(r,.96);c=mix(c,vec3(1.),step(r,.6));}
 else if(ty==1){float s=pow(abs(q.x),.5)+pow(abs(q.y),.5);a=step(s,.98);c=mix(c,vec3(1.),step(s,.72));}
 else if(ty==2){a=step(r,.98)*step(.98-pb.y,r);}
 else if(ty==3){float w=.72+.22*vn(vec2(A*1.6+pb.y*9.,pb.y*7.))+.06*sin(A*5.+pb.y*6.);a=step(r,w);float s=step(.18,dot(q,vec2(-.4,.65))+.4*vn(q*2.+pb.y*5.));c=mix(c*.74,c,s);if(col.a<1.)a*=step(1.-col.a,vn(q*3.+pb.y*13.)*.999);}
 else if(ty==4){float tr=abs(fract(A*floor(pb.y+.5)/6.28318+pb.z)-.5)*2.;float jg=.72+.28*h21(vec2(floor(A*floor(pb.y+.5)/6.28318+pb.z+.5),pb.y));float s=mix(.3,1.,pow(tr,2.2)*jg);a=step(r,s);c=mix(c,vec3(1.,1.,.92),step(r,s*.66));}
 else if(ty==5){float w=1.-pow(abs(q.x*.5+.5-.7)/.7,2.);a=step(abs(q.y),w);c=mix(c,vec3(1.),step(abs(q.y),w*.5));}
 else if(ty==6){vec2 cell=vec2(mod(pb.y,8.),floor(pb.y/8.));vec4 t=texture(uAtlas,(cell+vec2(q.x*.49+.5,.5-q.y*.49))/8.);a=t.a;c=t.rgb/max(t.a,.01)*mix(vec3(1.),col.rgb,step(.5,pb.z));}
 else if(ty==7){float w=.05*sin(A*14.+uTime*9.)*.6;a=step(r,.98+w-.05)*step(.98-pb.y,r+w);}
 else if(ty==8){float x=(q.x*.5+.5)*ln*.35;float j=(vn(vec2(x*1.4,floor(uTime*24.)+pb.x))-.5)*1.3+(vn(vec2(x*5.,floor(uTime*24.)))-.5)*.4;float e=abs(q.y-j*(1.-q.x*q.x));a=step(e,.2);c=mix(c,vec3(1.),step(e,.09));}
 else if(ty==9){float x=q.x*ln*.5-uTime*26.;float e=abs(q.y);float w=.78+.2*vn(vec2(x*.5,q.y>0.?1.:9.));a=step(e,w);c=mix(c,vec3(1.),step(e,w*.62));c=mix(c,col.rgb*.8,step(w*.62,e)*step(.55,vn(vec2(x*.7,q.y*4.))));}
 else if(ty==10){float n=vn(vec2(q.x*2.5+pb.y*7.,q.y*1.6-uTime*4.5));float w=(1.-(q.y*.5+.5))*.95;w*=smoothstep(-1.,-.75,q.y);float e=abs(q.x+(n-.5)*.7);a=step(e,w*(.55+.6*n));if(pb.z<.5)c=mix(c,vec3(1.),step(e,w*(.25+.3*n)));}
 else if(ty==11){float d=smoothstep(1.,.98,r);a=d*(step(.9,r)+.35*step(.5,fract((q.x+q.y)*6.+uTime*2.))*step(r,.9));}
 else if(ty==12){float n=vn(q*5.+pb.xy*9.);float e=r+.35*n;a=smoothstep(1.,.35,e)*.85;if(r<.16)c*=.2;}
 else if(ty==14){a=step(r,.92);c*=.75+.55*step(.25,dot(q,vec2(-.4,.7)));}
 else if(ty==15){float w=1.-pow(abs(q.x*.5+.5-.35)/.65,2.);a=step(abs(q.y+.25*(vn(vec2(q.x*6.,pb.x*3.))-.5)),w*.8);}
 else if(ty==16){a=smoothstep(1.,.2,r+.3*vn(q*2.+uTime));}
 else if(ty==13){float sp=vn(vec2(A*2.2+pb.x,pb.y))*.55+.28*vn(vec2(A*7.+pb.y*3.,pb.x));float core=step(r,.16+sp*.62);vec2 g=q*5.+pb.xy;vec2 gi=floor(g);float dr=step(length(fract(g)-.5-(vec2(h21(gi),h21(gi+5.))-.5)*.5),.28*h21(gi+2.)*(1.15-r))*step(r,.95);a=max(core,dr);c*=.7+.5*vn(q*6.+pb.xy);c+=.05*step(.75,vn(q*9.+pb.yx));}
 if(ty!=3)a*=col.a;if(a<.004)discard;o=vec4(c*a*uGain,a);}`;

const FS_DOWN = `#version 300 es
precision highp float;in vec2 u;uniform sampler2D t;uniform float uAll;out vec4 o;void main(){vec2 s=.5/vec2(textureSize(t,0));vec3 r=vec3(0.);for(int i=0;i<4;i++){vec4 a=texture(t,u+s*vec2(i%2==0?-1.5:1.5,i<2?-1.5:1.5));r+=uAll>.5?a.rgb:a.rgb*a.a+max(a.rgb-1.,0.)*.6;}o=vec4(min(r*.25,vec3(4.)),1.);}`;
const FS_BLUR = `#version 300 es
precision highp float;in vec2 u;uniform sampler2D t;uniform vec2 d;out vec4 o;void main(){vec3 c=texture(t,u).rgb*.227;c+=(texture(t,u+d*1.385).rgb+texture(t,u-d*1.385).rgb)*.316;c+=(texture(t,u+d*3.23).rgb+texture(t,u-d*3.23).rgb)*.0703;o=vec4(c,1.);}`;
/* contact shadows: how boxed-in is each point? */
const FS_AO = `#version 300 es
precision highp float;in vec2 u;uniform sampler2D t;uniform vec2 uT;out vec4 o;
float dd(vec4 a){return a.z*250.+a.w*250./255.;}vec3 dn(vec2 e){e=e*2.-1.;vec3 n=vec3(e,1.-abs(e.x)-abs(e.y));if(n.z<0.)n.xy=(1.-abs(n.yx))*vec2(n.x>=0.?1.:-1.,n.y>=0.?1.:-1.);return normalize(n);}
void main(){vec4 a=texture(t,u);float d=dd(a);if(d>70.){o=vec4(1.);return;}vec3 N=dn(a.xy);N.z=-N.z;vec3 P=vec3((u*2.-1.)*uT*d,d);float R=d<1.6?.07:.75,s=min(R/(d*2.*uT.y),.16);float an=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))))*6.283,oc=0.;
 for(int i=0;i<10;i++){float f=(float(i)+.6)/10.;an+=2.4;vec2 v=u+vec2(cos(an)*uT.y/uT.x,sin(an))*s*f;float q=dd(texture(t,v));vec3 w=vec3((v*2.-1.)*uT*q,q)-P;float l=dot(w,w);oc+=max(0.,dot(N,w)/sqrt(l+1e-4)-.12)*smoothstep(R*R*2.2,0.,l);}
 o=vec4(clamp(1.-oc*.2,0.,1.),0.,0.,1.);}`;
const FS_AOB = `#version 300 es
precision highp float;in vec2 u;uniform sampler2D t,n;uniform vec2 d;out vec4 o;float dd(vec4 a){return a.z*250.+a.w*250./255.;}
void main(){float c=dd(texture(n,u)),s=0.,w=0.;for(int i=-3;i<=3;i++){vec2 v=u+d*float(i);float k=exp(-float(i*i)*.16)*smoothstep(.06*c+.05,0.,abs(dd(texture(n,v))-c));s+=texture(t,v).r*k;w+=k;}o=vec4(s/max(w,.001),0.,0.,1.);}`;
/* light shafts: smear the bright sky away from the sun */
const FS_RAY = `#version 300 es
precision highp float;in vec2 u;uniform sampler2D t,n;uniform vec2 uS;uniform float uAsp;out vec4 o;float h(vec2 p){return fract(52.9829*fract(dot(p,vec2(.06711,.00584))));}
void main(){vec2 d=(uS-u)/26.;vec2 p=u+d*h(gl_FragCoord.xy);vec3 c=vec3(0.);float w=1.;for(int i=0;i<26;i++){vec2 r=(p-uS)*vec2(uAsp,1.);float k=step(.985,texture(n,p).z)*smoothstep(.62,.0,length(r));c+=min(texture(t,p).rgb,vec3(1.6))*k*w;w*=.955;p+=d;}o=vec4(c/15.,1.);}`;
/* light hanging in the air: march from the eye to each surface, asking the shadow map how much sun is there,
   and add the glow of lamps and gunfire in the mist */
const FS_VOL = `#version 300 es
precision highp float;precision highp sampler2DShadow;in vec2 u;uniform sampler2D t;uniform sampler2DShadow s;uniform vec3 uC,uF,uR,uU,uSun,uSunC;uniform vec2 uT;uniform float uTime,uK;uniform mat4 uSh;uniform vec4 uPL[8];uniform vec3 uPC[8];out vec4 o;${GLSL_NOISE}
void main(){vec4 a=texture(t,u);float D=min(a.z*250.+a.w*250./255.,38.);vec2 p=(u*2.-1.)*uT;vec3 d=uF+uR*p.x+uU*p.y;float len=length(d);vec3 v=d/len;D*=len;
 float j=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584)))),L=0.,st=D/16.;
 for(int i=0;i<16;i++){float k=(float(i)+j)*st;vec3 w=uC+v*k;vec4 q=uSh*vec4(w,1.);vec3 c=q.xyz*.5+.5;float l=c.x>0.&&c.x<1.&&c.y>0.&&c.y<1.&&c.z<1.?texture(s,vec3(c.xy,c.z-.001)):.6;L+=l*exp(-max(w.y,0.)*.16)*(.45+1.1*vn(w.xz*.33+vec2(uTime*.16,w.y*.5)));}
 float g=max(dot(v,uSun),0.);vec3 c=uSunC*L*st*(.0011+.013*pow(g,5.));
 for(int i=0;i<8;i++){if(uPL[i].w<=0.)break;vec3 q=uPL[i].xyz-uC;float b=dot(q,v),h=sqrt(max(dot(q,q)-b*b,.3));c+=uPC[i]*(atan((D-b)/h)+atan(b/h))/h*.0042*min(uPL[i].w,9.)*smoothstep(uPL[i].w,0.,h);}
 o=vec4(min(c*uK,vec3(2.5)),1.);}`;
const FS_VOLB = `#version 300 es
precision highp float;in vec2 u;uniform sampler2D t,n;uniform vec2 d;out vec4 o;float dd(vec4 a){return a.z*250.+a.w*250./255.;}
void main(){float c=dd(texture(n,u)),w=0.;vec3 s=vec3(0.);for(int i=-4;i<=4;i++){vec2 v=u+d*float(i);float k=exp(-float(i*i)*.1)*(.02+smoothstep(.12*c+.3,0.,abs(dd(texture(n,v))-c)));s+=texture(t,v).rgb*k;w+=k;}o=vec4(s/w,1.);}`;
const FS_POST = `#version 300 es
precision highp float;in vec2 u;uniform sampler2D tC,tN,tB,tB2,tA,tG,tS,tV;uniform vec2 uPx;uniform float uVol,uTime,uSpeed,uImpact,uHurt,uSlow,uFade,uAsp,uGrain,uAO,uRay,uDof,uFoc;uniform vec3 uTint,uInk,uLine;out vec4 o;${GLSL_NOISE}
vec3 dn(vec2 e){e=e*2.-1.;vec3 n=vec3(e,1.-abs(e.x)-abs(e.y));if(n.z<0.)n.xy=(1.-abs(n.yx))*vec2(n.x>=0.?1.:-1.,n.y>=0.?1.:-1.);return normalize(n);}
float dd(vec4 t){return t.z*250.+t.w*250./255.;}
void main(){vec4 n0=texture(tN,u);float d0=dd(n0);vec2 p=uPx;vec2 q=(u-.5)*vec2(uAsp,1.);float r=length(q);
 vec4 a=texture(tN,u+vec2(p.x,0)),b=texture(tN,u-vec2(p.x,0)),c=texture(tN,u+vec2(0,p.y)),d=texture(tN,u-vec2(0,p.y));
 float da=dd(a),db=dd(b),dc=dd(c),de=dd(d);float mn=min(d0,min(min(da,db),min(dc,de)));
 float lap=max(abs(da+db-2.*d0),abs(dc+de-2.*d0))/mn;float ed=smoothstep(.035,.1,lap);
 vec3 N=dn(n0.xy);float nn=min(min(dot(N,dn(a.xy)),dot(N,dn(b.xy))),min(dot(N,dn(c.xy)),dot(N,dn(d.xy))));float en=smoothstep(.66,.42,nn)*step(d0,240.);
 float fade=smoothstep(95.,10.,mn);float e=max(ed*mix(.25,1.,fade),en*.6*fade)*mix(.38,1.,smoothstep(.9,1.7,mn));
 vec4 cc=texture(tC,u);vec2 ca=q*r*.0018;vec3 col=vec3(texture(tC,u+ca).r,cc.g,texture(tC,u-ca).b);
 float df=0.;if(uDof>0.){df=smoothstep(uFoc*1.5,uFoc*3.6+2.,d0)*uDof;col=mix(col,texture(tS,u).rgb,df);}
 if(uAO>0.){float ao=mix(1.,texture(tA,u).r,uAO*smoothstep(70.,30.,d0));ao=mix(ao,1.,cc.a*.8);col*=mix(vec3(.2,.12,.24),vec3(1.),ao);}
 col=mix(col,uInk,e*(1.-cc.a*.75)*.9*(1.-df));
 if(uVol>0.){vec3 v=texture(tV,u).rgb*uVol;col=max(col-.012,0.)*(1.-.1*smoothstep(0.,.3,dot(v,vec3(.33))))+v*(1.-col*.35);}
 col+=texture(tB,u).rgb*.62+texture(tB2,u).rgb*.72;if(uRay>0.)col+=texture(tG,u).rgb*uRay;
 /* film shoulder, then the late-night grade */
 col=mix(col,.78+.32*(1.-exp(-(col-.78)/.32)),step(.78,col));col=clamp(col,0.,1.);
 col=mix(col,col*col*(3.-2.*col),.5);col=mix(vec3(dot(col,vec3(.3,.59,.11))),col,1.08);col=col*vec3(1.03,.99,.98)+vec3(.008,.002,.016);
 if(uHurt>.02){float g=dot(col,vec3(.34,.5,.16));float rd=smoothstep(.12,.4,col.r-max(col.g,col.b));vec3 mono=mix(vec3(g*g*(3.-2.*g))*vec3(1.05,.98,1.),vec3(1.1,.06,.13)*(.35+g*1.1),rd);col=mix(col,mono,clamp(uHurt*1.35,0.,1.)*.92);}
 if(uSpeed>0.){float A=atan(q.y,q.x)*38.;float t=floor(uTime*20.);float h=h21(vec2(floor(A),t));float w=abs(fract(A)-.5)*2.;float s=step(.42,h)*smoothstep(1.,.0,w+(.95-r)*1.1+.1);float m=smoothstep(.36+h*.25,.8,r)*s*uSpeed;col=mix(col,uLine,step(.18,m)*min(1.,uSpeed*1.1)*.85);}
 if(uSlow>0.){float g=dot(col,vec3(.3,.6,.1));col=mix(col,vec3(g)*vec3(.72,.95,1.3),uSlow*.6);}
 if(uHurt>0.){float A=atan(q.y,q.x);float z=.62-.2*uHurt+.05*vn(vec2(A*9.,floor(uTime*8.)));float m=smoothstep(z,z+.02,r*.82);col=mix(col,vec3(.9,.1,.24),m*uHurt*.32);}
 if(uImpact>0.){float g=dot(col,vec3(.35,.5,.15));g=step(.42,g+(h21(floor(u*vec2(uAsp,1.)*90.))-.5)*.12);col=mix(col,mix(uTint,vec3(.05,.02,.1),g),uImpact);}
 col*=1.-.36*smoothstep(.5,1.15,r);
 col+=(h21(u*vec2(913.,517.)+fract(uTime*7.))-.5)*uGrain;
 o=vec4(clamp(col*uFade,0.,1.),1.);}`;
/* edge smoothing (FXAA) as the last step */
const FS_AA = `#version 300 es
precision highp float;in vec2 u;uniform sampler2D t;out vec4 o;float L(vec3 c){return dot(c,vec3(.299,.587,.114));}
void main(){vec2 p=1./vec2(textureSize(t,0));vec3 m=texture(t,u).rgb;float M=L(m),a=L(texture(t,u+p*vec2(-1,-1)).rgb),b=L(texture(t,u+p*vec2(1,-1)).rgb),c=L(texture(t,u+p*vec2(-1,1)).rgb),d=L(texture(t,u+p*vec2(1,1)).rgb);
 float lo=min(M,min(min(a,b),min(c,d))),hi=max(M,max(max(a,b),max(c,d)));if(hi-lo<max(.04,hi*.1)){o=vec4(m,1.);return;}
 vec2 r=vec2(-((a+b)-(c+d)),(a+c)-(b+d));float k=max((a+b+c+d)*.03,.0078);float s=1./(min(abs(r.x),abs(r.y))+k);r=clamp(r*s,vec2(-8.),vec2(8.))*p;
 vec3 A=.5*(texture(t,u+r*(-1./6.)).rgb+texture(t,u+r*(1./6.)).rgb),B=A*.5+.25*(texture(t,u-r*.5).rgb+texture(t,u+r*.5).rgb);float lb=L(B);o=vec4(lb<lo||lb>hi?A:B,1.);}`;

/* ---------- renderer ---------- */
const R = {
  tier: 2, /* 3 Ultra: light in the air, wide soft shadows, puddles everywhere, 2 everything else, 1 no reflections, 0 basics */
  meshes: {}, lights: [], fx: { soft: [], glow: [] }, scale: 1,
  init(canvas) {
    this.cv = canvas;
    const gl = this.gl = canvas.getContext('webgl2', { antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance' });
    if (!gl) return false;
    const prog = (v, f) => {
      const p = gl.createProgram();
      for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS) && !gl.isContextLost()) throw Error('shader: ' + gl.getShaderInfoLog(h)); gl.attachShader(p, h); }
      gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw Error('link: ' + gl.getProgramInfoLog(p));
      const u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); for (let i = 0; i < n; i++) { const k = gl.getActiveUniform(p, i).name; u[k.replace('[0]', '')] = gl.getUniformLocation(p, k); }
      return { p, u };
    };
    this.pMain = prog(VS_MAIN, FS_MAIN); this.pShadow = prog(VS_SHADOW, FS_SHADOW); this.pSky = prog(VS_QUAD, FS_SKY); this.pFx = prog(VS_FX, FS_FX);
    this.pAO = prog(VS_QUAD, FS_AO); this.pAOB = prog(VS_QUAD, FS_AOB); this.pRay = prog(VS_QUAD, FS_RAY); this.pAA = prog(VS_QUAD, FS_AA);
    this.pDown = prog(VS_QUAD, FS_DOWN); this.pBlur = prog(VS_QUAD, FS_BLUR); this.pPost = prog(VS_QUAD, FS_POST); this.pVol = prog(VS_QUAD, FS_VOL); this.pVolB = prog(VS_QUAD, FS_VOLB);
    this.empty = gl.createVertexArray();
    /* 16-bit light where the phone supports it, so highlights can be brighter than white */
    this.hdr = gl.RGBA8; if (gl.getExtension('EXT_color_buffer_float') || gl.getExtension('EXT_color_buffer_half_float')) { const t = this.tex(8, 8, gl.LINEAR, gl.RGBA16F), f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE) this.hdr = gl.RGBA16F; gl.deleteFramebuffer(f); gl.deleteTexture(t); while (gl.getError()); }
    this.black = this.tex(1, 1, gl.LINEAR);
    /* shadow map */
    this.shadow(2048);
    /* fx buffers */
    this.fxV = gl.createVertexArray(); this.fxB = gl.createBuffer(); gl.bindVertexArray(this.fxV); gl.bindBuffer(gl.ARRAY_BUFFER, this.fxB);
    for (let i = 0; i < 3; i++) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 4, gl.FLOAT, false, 48, i * 16); gl.vertexAttribDivisor(i, 1); }
    gl.bindVertexArray(null);
    return true;
  },
  shadow(n) {
    if (this.SH === n) return; const gl = this.gl; if (this.shT) { gl.deleteTexture(this.shT); gl.deleteFramebuffer(this.shF); } this.SH = n;
    this.shT = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.shT); gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, this.SH, this.SH);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE);
    this.shF = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, this.shF); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, this.shT, 0); gl.drawBuffers([gl.NONE]);
  },
  tex(w, h, filter, fmt) { const gl = this.gl, t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, fmt || gl.RGBA8, w, h); for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, filter); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); return t; },
  resize(cw, ch, scale) {
    const gl = this.gl; cw = Math.max(16, cw | 0); ch = Math.max(16, ch | 0); if (this.cv.width !== cw || this.cv.height !== ch) { this.cv.width = cw; this.cv.height = ch; }
    const w = Math.max(16, cw * scale | 0), h = Math.max(16, ch * scale | 0); if (w === this.w && h === this.h && this.pp && this.pp.W === cw && this.pp.H === ch) return; this.w = w; this.h = h;
    if (this.fb) { gl.deleteFramebuffer(this.fb); gl.deleteFramebuffer(this.fbC); gl.deleteTexture(this.tC); gl.deleteTexture(this.tN); gl.deleteRenderbuffer(this.rb); for (const b of [...this.bl, ...this.ao, ...this.ry, ...this.df, ...this.vo, this.pp, this.mr]) { gl.deleteFramebuffer(b.f); gl.deleteTexture(b.t); if (b.rb) gl.deleteRenderbuffer(b.rb); } }
    this.tC = this.tex(w, h, gl.LINEAR, this.hdr); this.tN = this.tex(w, h, gl.NEAREST); this.rb = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, this.rb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h);
    this.fb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.tC, 0); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT1, gl.TEXTURE_2D, this.tN, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, this.rb);
    /* effects only touch colour: same picture and depth, without the normals that drive the ink lines */
    this.fbC = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbC); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, this.tC, 0); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, this.rb);
    const buf = (k, fmt, W = Math.max(4, w / k | 0), H = Math.max(4, h / k | 0)) => { const t = this.tex(W, H, gl.LINEAR, fmt), f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0); return { t, f, W, H }; };
    this.bl = [4, 4, 12, 12].map(k => buf(k, this.hdr)); this.ao = [2, 2].map(k => buf(k)); this.ry = [buf(4, this.hdr)]; this.df = [buf(3, this.hdr), buf(3, this.hdr)]; this.vo = [buf(4, this.hdr), buf(4, this.hdr)]; this.pp = buf(1, 0, cw, ch);
    this.mr = buf(2); this.mr.rb = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, this.mr.rb); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, this.mr.W, this.mr.H); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, this.mr.rb);
  },
  atlas(cv) { const gl = this.gl; this.at = this.at || gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, this.at); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, cv); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); },
  vao(vb) {
    const gl = this.gl, v = gl.createVertexArray(); gl.bindVertexArray(v); gl.bindBuffer(gl.ARRAY_BUFFER, vb);
    const A = (i, n, t, norm, o) => { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, n, t, norm, 36, o); };
    A(0, 3, gl.FLOAT, false, 0); A(1, 3, gl.FLOAT, false, 12); A(2, 4, gl.UNSIGNED_BYTE, true, 24); A(3, 2, gl.FLOAT, false, 28); return v;
  },
  mesh(name, geo) {
    const gl = this.gl, p = geo.pack(), vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, p.data, gl.STATIC_DRAW);
    const M = this.meshes[name] = { n: p.count, L: [] };
    for (let k = 0; k < 2; k++) { const v = this.vao(vb), ib = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, ib); for (let i = 0; i < 5; i++) { gl.enableVertexAttribArray(4 + i); gl.vertexAttribPointer(4 + i, 4, gl.FLOAT, false, 80, i * 16); gl.vertexAttribDivisor(4 + i, 1); } M.L.push({ v, ib, a: new Float32Array(20 * 8), c: 0 }); }
    gl.bindVertexArray(null);
  },
  /* The town is cut into 24 m squares. Each frame draws only the squares in view, nearest first, and leaves out
     anything smaller than half a metre once it is far away. */
  level(geo) {
    const gl = this.gl, p = geo.pack(), F = new Float32Array(p.data), src = new Uint32Array(p.data), nt = p.count / 3, T = 24, key = new Int32Array(nt), fine = new Uint8Array(nt), M = new Map(), out = new Uint32Array(src.length);
    for (let t = 0; t < nt; t++) {
      const o = t * 27, x0 = Math.min(F[o], F[o + 9], F[o + 18]), x1 = Math.max(F[o], F[o + 9], F[o + 18]), y0 = Math.min(F[o + 1], F[o + 10], F[o + 19]), y1 = Math.max(F[o + 1], F[o + 10], F[o + 19]), z0 = Math.min(F[o + 2], F[o + 11], F[o + 20]), z1 = Math.max(F[o + 2], F[o + 11], F[o + 20]), e = Math.max(x1 - x0, y1 - y0, z1 - z0);
      const k = e > 70 ? -1 : (Math.floor((x0 + x1) / 2 / T) + 64) * 256 + Math.floor((z0 + z1) / 2 / T) + 64; key[t] = k; fine[t] = e < .5 ? 1 : 0; let c = M.get(k); if (!c) M.set(k, c = { b: [1e9, 1e9, 1e9, -1e9, -1e9, -1e9], n: [0, 0], o: [0, 0], all: k < 0 }); c.n[fine[t]]++; const b = c.b; if (x0 < b[0]) b[0] = x0; if (y0 < b[1]) b[1] = y0; if (z0 < b[2]) b[2] = z0; if (x1 > b[3]) b[3] = x1; if (y1 > b[4]) b[4] = y1; if (z1 > b[5]) b[5] = z1;
    }
    let at = 0; for (const c of M.values()) { c.o[0] = at; at += c.n[0]; c.o[1] = at; at += c.n[1]; c.w = [c.o[0], c.o[1]]; }
    for (let t = 0; t < nt; t++) out.set(src.subarray(t * 27, t * 27 + 27), M.get(key[t]).w[fine[t]]++ * 27);
    if (this.lv) { gl.deleteBuffer(this.lv.vb); gl.deleteVertexArray(this.lv.v); } const vb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, out, gl.STATIC_DRAW); this.lv = { vb, v: this.vao(vb), n: p.count, ch: [...M.values()] }; gl.bindVertexArray(null);
  },
  /* squares of town inside a view; my = -1 for the mirror image */
  seen(m, my, cam, far) {
    const o = []; for (const c of this.lv.ch) {
      const b = c.b, dx = Math.max(b[0] - cam.x, 0, cam.x - b[3]), dz = Math.max(b[2] - cam.z, 0, cam.z - b[5]), d = Math.hypot(dx, dz); if (c.all) { o.push([1e6, c]); continue; } if (d > far) continue; let a0 = 0, a1 = 0, a2 = 0, a3 = 0, a4 = 0;
      for (let i = 0; i < 8; i++) { const x = b[i & 1 ? 3 : 0], y = b[i & 2 ? 4 : 1] * my, z = b[i & 4 ? 5 : 2], X1 = m[0] * x + m[4] * y + m[8] * z + m[12], Y1 = m[1] * x + m[5] * y + m[9] * z + m[13], W1 = m[3] * x + m[7] * y + m[11] * z + m[15]; if (X1 < -W1) a0++; if (X1 > W1) a1++; if (Y1 < -W1) a2++; if (Y1 > W1) a3++; if (W1 < .05) a4++; }
      if (a0 < 8 && a1 < 8 && a2 < 8 && a3 < 8 && a4 < 8) o.push([d, c]);
    } return o.sort((p, q) => p[0] - q[0]);
  },
  view: 0,
  /* queue one instance. mat -1 keeps the material baked into the mesh */
  draw(name, m, col, mat = 11, flash = 0, glow = 0, x = 0, dis = 0) {
    const M = this.meshes[name]; if (!M) throw Error('mesh ' + name); const L = M.L[this.view]; let i = L.c * 20;
    if (i + 20 > L.a.length) { const n = new Float32Array(L.a.length * 2); n.set(L.a); L.a = n; }
    const a = L.a; a.set(m, i); a[i + 12] = col[0]; a[i + 13] = col[1]; a[i + 14] = col[2]; a[i + 15] = mat; a[i + 16] = flash; a[i + 17] = glow; a[i + 18] = x; a[i + 19] = dis; L.c++;
  },
  P(kind, x, y, z, s, a, b, c, ty, col, al = 1) { this.fx[kind].push(x, y, z, s, a, b, c, ty, col[0], col[1], col[2], al); },
  light(x, y, z, r, c) { if (this.lights.length < 8) this.lights.push([x, y, z, r, c]); },
  persp(fov, asp, n, f, out) { const t = 1 / Math.tan(fov / 2); out.fill(0); out[0] = t / asp; out[5] = t; out[10] = (f + n) / (n - f); out[11] = -1; out[14] = 2 * f * n / (n - f); return out; },
  mul4(a, b, o) { for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; },
  _p: new Float32Array(16), _v: new Float32Array(16), _vp: new Float32Array(16), _vp2: new Float32Array(16), _s: new Float32Array(16),
  basis(cam) {
    const sy = Math.sin(cam.yaw), cy = Math.cos(cam.yaw), sp = Math.sin(cam.pitch), cp = Math.cos(cam.pitch), cr = Math.cos(cam.roll || 0), sr = Math.sin(cam.roll || 0);
    const f = [sy * cp, sp, -cy * cp], r0 = [cy, 0, sy], u0 = [-sy * sp, cp, cy * sp];
    const r = [0, 1, 2].map(i => r0[i] * cr + u0[i] * sr), u = [0, 1, 2].map(i => u0[i] * cr - r0[i] * sr); return { f, r, u };
  },
  render(cam, th, time, fx) {
    this.shadow(this.tier > 2 ? 3072 : 2048);
    const gl = this.gl, { f, r, u } = this.basis(cam), asp = this.w / this.h;
    const V = this._v; V.set([r[0], u[0], -f[0], 0, r[1], u[1], -f[1], 0, r[2], u[2], -f[2], 0, -(r[0] * cam.x + r[1] * cam.y + r[2] * cam.z), -(u[0] * cam.x + u[1] * cam.y + u[2] * cam.z), f[0] * cam.x + f[1] * cam.y + f[2] * cam.z, 1]);
    this.mul4(this.persp(cam.fov, asp, .1, 400, this._p), V, this._vp);
    /* upload instances */
    const live = [[], []];
    for (const k in this.meshes) { const M = this.meshes[k]; for (let q = 0; q < 2; q++) { const L = M.L[q]; if (!L.c) continue; gl.bindBuffer(gl.ARRAY_BUFFER, L.ib); gl.bufferData(gl.ARRAY_BUFFER, L.a.subarray(0, L.c * 20), gl.DYNAMIC_DRAW); live[q].push(M); } }
    const setId = () => { gl.vertexAttrib4f(4, 1, 0, 0, 0); gl.vertexAttrib4f(5, 0, 1, 0, 0); gl.vertexAttrib4f(6, 0, 0, 1, 0); gl.vertexAttrib4f(7, 1, 1, 1, -1); gl.vertexAttrib4f(8, 0, 0, 0, 0); };
    this.drawn = 0; const drawWorld = (vm, my, far, near) => { if (this.lv) { gl.bindVertexArray(this.lv.v); setId(); for (const [d, c] of this.seen(vm, my, cam, far)) { const n = c.n[0] + (d < near && c.n[1] ? c.n[1] : 0); if (!n) continue; gl.drawArrays(gl.TRIANGLES, c.o[0] * 3, n * 3); this.drawn += n; } } for (const M of live[0]) { gl.bindVertexArray(M.L[0].v); gl.drawArraysInstanced(gl.TRIANGLES, 0, M.n, M.L[0].c); } };
    /* shadow */
    const S = th.sun, ext = 30, tx = 2 * ext / this.SH;
    let zx = Math.abs(S[1]) > .95 ? [1, 0, 0] : [0, 1, 0]; let sr = [zx[1] * S[2] - zx[2] * S[1], zx[2] * S[0] - zx[0] * S[2], zx[0] * S[1] - zx[1] * S[0]]; const sl = Math.hypot(...sr); sr = sr.map(q => q / sl);
    const su = [S[1] * sr[2] - S[2] * sr[1], S[2] * sr[0] - S[0] * sr[2], S[0] * sr[1] - S[1] * sr[0]];
    const ctr = [cam.x + f[0] * 14, Math.max(0, cam.y - 2.2), cam.z + f[2] * 14]; let ox = sr[0] * ctr[0] + sr[1] * ctr[1] + sr[2] * ctr[2], oy = su[0] * ctr[0] + su[1] * ctr[1] + su[2] * ctr[2]; const oz = S[0] * ctr[0] + S[1] * ctr[1] + S[2] * ctr[2]; ox = Math.round(ox / tx) * tx; oy = Math.round(oy / tx) * tx;
    const e = 1 / ext, zr = 1 / 60; this._s.set([sr[0] * e, su[0] * e, -S[0] * zr, 0, sr[1] * e, su[1] * e, -S[1] * zr, 0, sr[2] * e, su[2] * e, -S[2] * zr, 0, -ox * e, -oy * e, oz * zr, 1]);
    gl.disable(gl.DITHER); gl.disable(gl.BLEND); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.depthMask(true);
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.shF); gl.viewport(0, 0, this.SH, this.SH); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(this.pShadow.p); gl.uniformMatrix4fv(this.pShadow.u.uSh, false, this._s); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 3); drawWorld(this._s, 1, 90, 12); gl.disable(gl.POLYGON_OFFSET_FILL);
    /* main shader set-up, shared by the mirror and the real view */
    const U = this.pMain.u, pl = new Float32Array(32), pc = new Float32Array(24); this.lights.forEach((l, i) => { pl.set([l[0], l[1], l[2], l[3]], i * 4); pc.set(l[4], i * 3); });
    const tanF = Math.tan(cam.fov / 2), mir = this.tier > 1 && th.mirror ? th.mirror : this.tier > 2 && th.puddle ? th.puddle : 0;
    const scene = my => {
      gl.useProgram(this.pMain.p); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, this.shT); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, this.at); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, my > 0 && mir ? this.mr.t : this.black); gl.uniform1i(U.uShT, 0); gl.uniform1i(U.uAtlas, 1); gl.uniform1i(U.uMirT, 2); gl.uniform1f(U.uMy, my); gl.uniform1f(U.uLQ, my < 0 || this.tier < 1 ? 1 : this.tier > 2 ? -1 : 0); gl.uniform1f(U.uMirK, my > 0 ? mir : 0); gl.uniform2f(U.uRes, this.w, this.h);
      gl.uniformMatrix4fv(U.uVP, false, this._vp); gl.uniformMatrix4fv(U.uSh, false, this._s); gl.uniformMatrix4fv(U.uV, false, V); gl.uniform3f(U.uCam, cam.x, cam.y * my, cam.z); gl.uniform3f(U.uFwd, f[0], f[1] * my, f[2]); for (const [k, v] of [['uSun', S], ['uSunC', th.sunC], ['uAmb', th.amb], ['uFog', th.fog], ['uFogP', th.fogP], ['uRim', th.rim], ['uTop', th.mid], ['uHor', th.hor]]) gl.uniform3fv(U[k], v); gl.uniform1f(U.uTime, time % 1000); gl.uniform4fv(U.uPL, pl); gl.uniform3fv(U.uPC, pc);
      drawWorld(this._vp, my, my < 0 ? 60 : 1e9, my < 0 ? 0 : this.tier > 2 ? 44 : 32);
      const K = this.pSky.u; gl.useProgram(this.pSky.p); gl.depthMask(false); gl.bindVertexArray(this.empty); gl.uniform3f(K.uR, r[0], r[1] * my, r[2]); gl.uniform3f(K.uU, u[0], u[1] * my, u[2]); gl.uniform3f(K.uF, f[0], f[1] * my, f[2]); gl.uniform2f(K.uT, tanF * asp, tanF); for (const [k, v] of [['uTop', th.top], ['uMid', th.mid], ['uHor', th.hor], ['uCl', th.cl], ['uCs', th.cs], ['uSun', th.skySun || S], ['uSunC', th.sunC]]) gl.uniform3fv(K[k], v); gl.uniform1f(K.uTime, time % 1000); gl.uniform1i(K.uStyle, th.style); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.depthMask(true);
    };
    if (mir) { gl.bindFramebuffer(gl.FRAMEBUFFER, this.mr.f); gl.drawBuffers([gl.COLOR_ATTACHMENT0]); gl.viewport(0, 0, this.mr.W, this.mr.H); gl.clear(gl.DEPTH_BUFFER_BIT | gl.COLOR_BUFFER_BIT); scene(-1); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb); gl.drawBuffers([gl.COLOR_ATTACHMENT0, gl.COLOR_ATTACHMENT1]); gl.viewport(0, 0, this.w, this.h); gl.clear(gl.DEPTH_BUFFER_BIT | gl.COLOR_BUFFER_BIT); scene(1); gl.depthMask(false);
    /* effects */
    gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbC); gl.useProgram(this.pFx.p); const Q = this.pFx.u; gl.uniformMatrix4fv(Q.uVP, false, this._vp); gl.uniform3fv(Q.uR, r); gl.uniform3fv(Q.uU, u); gl.uniform3f(Q.uCam, cam.x, cam.y, cam.z); gl.uniform1f(Q.uTime, time % 1000); gl.uniform1i(Q.uAtlas, 1); gl.enable(gl.BLEND);
    const fxDraw = (arr, glow) => { if (!arr.length) return; gl.bindVertexArray(this.fxV); gl.bindBuffer(gl.ARRAY_BUFFER, this.fxB); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(arr), gl.DYNAMIC_DRAW); gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, glow ? gl.ONE : gl.ZERO, glow ? gl.ONE_MINUS_SRC_ALPHA : gl.ONE_MINUS_SRC_ALPHA); gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, arr.length / 12); };
    gl.uniform1f(Q.uGain, 1); fxDraw(this.fx.soft, false); gl.uniform1f(Q.uGain, 1.45); fxDraw(this.fx.glow, true); gl.disable(gl.BLEND); gl.depthMask(true); gl.bindFramebuffer(gl.FRAMEBUFFER, this.fb);
    /* first-person weapon on top */
    if (live[1].length) { gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(this.pMain.p); this.mul4(this.persp(cam.vfov || 1, asp, .02, 20, this._p), V, this._vp2); gl.uniformMatrix4fv(U.uVP, false, this._vp2); gl.uniform1f(U.uMy, 1); gl.uniform1f(U.uMirK, 0); for (const M of live[1]) { gl.bindVertexArray(M.L[1].v); gl.drawArraysInstanced(gl.TRIANGLES, 0, M.n, M.L[1].c); } if (this.fx.view && this.fx.view.length) { gl.bindFramebuffer(gl.FRAMEBUFFER, this.fbC); gl.useProgram(this.pFx.p); gl.uniformMatrix4fv(Q.uVP, false, this._vp2); gl.enable(gl.BLEND); fxDraw(this.fx.view, true); gl.disable(gl.BLEND); } }
    /* full-screen passes */
    gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(this.empty);
    const pass = (pr, dst, tx, un) => { gl.bindFramebuffer(gl.FRAMEBUFFER, dst ? dst.f : null); gl.viewport(0, 0, dst ? dst.W : this.cv.width, dst ? dst.H : this.cv.height); gl.useProgram(pr.p); let i = 0; for (const k in tx) { gl.activeTexture(gl.TEXTURE0 + i); gl.bindTexture(gl.TEXTURE_2D, tx[k]); gl.uniform1i(pr.u[k], i++); } for (const k in un) { const v = un[k], l = pr.u[k]; if (l === undefined) continue; typeof v === 'number' ? gl.uniform1f(l, v) : v.length === 2 ? gl.uniform2f(l, v[0], v[1]) : v.length === 16 ? gl.uniformMatrix4fv(l, false, v) : v.length === 32 ? gl.uniform4fv(l, v) : gl.uniform3fv(l, v); } gl.drawArrays(gl.TRIANGLES, 0, 3); };
    const B = this.bl, D = this.pDown, L = this.pBlur; pass(D, B[0], { t: this.tC }, { uAll: 0 }); pass(L, B[1], { t: B[0].t }, { d: [1 / B[0].W, 0] }); pass(L, B[0], { t: B[1].t }, { d: [0, 1 / B[0].H] }); pass(L, B[2], { t: B[0].t }, { d: [1.5 / B[2].W, 0] }); pass(L, B[3], { t: B[2].t }, { d: [0, 1.5 / B[2].H] }); pass(L, B[2], { t: B[3].t }, { d: [1 / B[2].W, 0] });
    const ao = this.tier > 0; if (ao) { const A = this.ao, n = this.tN; pass(this.pAO, A[0], { t: n }, { uT: [tanF * asp, tanF] }); pass(this.pAOB, A[1], { t: A[0].t, n }, { d: [1 / A[0].W, 0] }); pass(this.pAOB, A[0], { t: A[1].t, n }, { d: [0, 1 / A[0].H] }); }
    const vol = this.tier > 2 ? th.air || 1 : 0; if (vol) { const W = this.vo, n = this.tN; pass(this.pVol, W[0], { t: n, s: this.shT }, { uC: [cam.x, cam.y, cam.z], uF: f, uR: r, uU: u, uT: [tanF * asp, tanF], uSun: S, uSunC: th.sunC, uTime: time % 1000, uK: 1, uSh: this._s, uPL: pl, uPC: pc }); pass(this.pVolB, W[1], { t: W[0].t, n }, { d: [1 / W[0].W, 0] }); pass(this.pVolB, W[0], { t: W[1].t, n }, { d: [0, 1 / W[0].H] }); }
    /* sun on screen? then shafts */
    const Y = th.skySun || S, sf = Y[0] * f[0] + Y[1] * f[1] + Y[2] * f[2]; let ray = 0; if (this.tier > 0 && sf > .1) { const sx = (Y[0] * r[0] + Y[1] * r[1] + Y[2] * r[2]) / sf / (tanF * asp) * .5 + .5, sy = (Y[0] * u[0] + Y[1] * u[1] + Y[2] * u[2]) / sf / tanF * .5 + .5; ray = clamp(1.5 - Math.hypot(sx - .5, sy - .5) * 1.25, 0, 1) * (th.ray || 0); if (ray > .01) pass(this.pRay, this.ry[0], { t: this.tC, n: this.tN }, { uS: [sx, sy], uAsp: asp }); }
    if (fx.dof) { const F = this.df; pass(D, F[0], { t: this.tC }, { uAll: 1 }); for (const k of [1, 2.2]) { pass(L, F[1], { t: F[0].t }, { d: [k / F[0].W, 0] }); pass(L, F[0], { t: F[1].t }, { d: [0, k / F[0].H] }); } }
    const px = Math.max(1, this.h / 620); pass(this.pPost, this.tier > 0 ? this.pp : null, { tC: this.tC, tN: this.tN, tB: B[0].t, tB2: B[2].t, tA: this.ao[0].t, tG: this.ry[0].t, tS: this.df[0].t, tV: this.vo[0].t }, { uVol: vol, uPx: [px / this.w, px / this.h], uTime: time % 100, uAsp: asp, uGrain: .026, uSpeed: fx.speed || 0, uImpact: fx.impact || 0, uHurt: fx.hurt || 0, uSlow: fx.slow || 0, uFade: fx.fade ?? 1, uAO: ao ? 1 : 0, uRay: ray, uDof: fx.dof ? 1 : 0, uFoc: fx.dof || 1, uTint: fx.tint || [1, .95, .8], uInk: th.ink, uLine: fx.line || [1, 1, 1] });
    if (this.tier > 0) pass(this.pAA, null, { t: this.pp.t }, {}); gl.activeTexture(gl.TEXTURE0); gl.enable(gl.DEPTH_TEST);
  },
  reset() { for (const k in this.meshes) { this.meshes[k].L[0].c = 0; this.meshes[k].L[1].c = 0; } this.lights.length = 0; this.fx.soft.length = 0; this.fx.glow.length = 0; (this.fx.view = this.fx.view || []).length = 0; this.view = 0; mreset(); }
};
