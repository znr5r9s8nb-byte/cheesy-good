/* Aurabreak – drawn textures (faces, manga lettering, signs), character meshes, weapons, props and posing. */
'use strict';

/* ---------- atlas: 8x8 cells of 256px, all drawn in code ---------- */
const CELL = {}; let cellN = 0;
const JP = "'Hiragino Sans','Hiragino Kaku Gothic ProN','Noto Sans CJK JP','Noto Sans JP',sans-serif";
function buildAtlas() {
  const cv = document.createElement('canvas'); cv.width = cv.height = 2048; const g = cv.getContext('2d');
  const cell = (name, fn) => { const i = cellN++; CELL[name] = i; g.save(); g.beginPath(); g.rect(i % 8 * 256, (i >> 3) * 256, 256, 256); g.clip(); g.translate(i % 8 * 256, (i >> 3) * 256); g.lineJoin = g.lineCap = 'round'; fn(); g.restore(); };
  const poly = (pts, fill, stroke, lw = 4) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.closePath(); if (fill) { g.fillStyle = fill; g.fill(); } if (stroke) { g.strokeStyle = stroke; g.lineWidth = lw; g.stroke(); } };
  const line = (pts, c, lw) => { g.beginPath(); pts.forEach((p, i) => i ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1])); g.strokeStyle = c; g.lineWidth = lw; g.stroke(); };
  const INK = '#1a0f26';
  /* sharp, heavy-lidded 90s eyes */
  const face = o => {
    const { iris = '#2a9d8f', white = '#fffaf0', brow = INK, sl = 8, open = 1, bw = 11, mouth = 'line', eyeY = 112, gap = 50, big = 1, lash = 9, glow } = o;
    for (const s of [-1, 1]) {
      const cx = 128 + s * gap, cy = eyeY, h = 15 * open * big, w = 25 * big;
      const P = [[cx - s * w, cy + sl * .7], [cx - s * 4, cy - h + 1], [cx + s * w, cy - h - sl * .35], [cx + s * (w - 6), cy + h * .75], [cx - s * (w - 9), cy + h * .95]];
      if (glow) { poly(P, glow, INK, 11); poly(P, glow); g.save(); g.globalAlpha = 1; poly(P.map(p => [lerp(p[0], cx, .45), lerp(p[1], cy, .4)]), '#fffef0'); g.restore(); }
      else {
        poly(P, white); g.save(); g.beginPath(); P.forEach((p, i) => i ? g.lineTo(...p) : g.moveTo(...p)); g.clip();
        g.fillStyle = INK; g.beginPath(); g.ellipse(cx - s * 2, cy, 11.5 * big, 17 * big, 0, 0, TAU); g.fill(); g.fillStyle = iris; g.beginPath(); g.ellipse(cx - s * 2, cy + 2, 8.5 * big, 14 * big, 0, 0, TAU); g.fill();
        g.fillStyle = INK; g.beginPath(); g.ellipse(cx - s * 2, cy + 1, 4 * big, 8 * big, 0, 0, TAU); g.fill(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(cx - 6, cy - 6 * big, 4.2 * big, 5 * big, 0, 0, TAU); g.fill(); g.restore();
        line([P[0], P[1], P[2], [P[2][0] + s * 6, P[2][1] + 3]], INK, lash); line([P[4], P[3]], INK, 3.5);
      }
      if (brow) { const by = cy - h - 15 - (o.browUp || 0); poly([[cx - s * (w + 2), by + sl * 1.5 + 4], [cx - s * (w - 2), by + sl * 1.5 - bw + 3], [cx + s * (w - 2), by - sl * .55 - bw * .7], [cx + s * (w + 9), by - sl * .1 + 1], [cx + s * (w - 2), by - sl * .3 + 2]], brow, brow, 3); }
    }
    if (o.nose !== 0) { line([[128, eyeY + 26], [133, eyeY + 50], [124, eyeY + 53]], o.line || '#7a3b2e', 4); }
    const my = o.my || 199, M = mouth;
    if (M === 'line') line([[108, my + 1], [128, my - 2], [149, my + 1]], INK, 5);
    if (M === 'smirk') line([[106, my + 3], [130, my + 3], [152, my - 7]], INK, 5);
    if (M === 'frown') line([[104, my + 6], [128, my - 3], [152, my + 6]], INK, 6);
    if (M === 'open') { poly([[108, my - 10], [150, my - 10], [144, my + 13], [128, my + 18], [114, my + 13]], '#6d1420', INK, 5); poly([[112, my - 9], [146, my - 9], [144, my - 2], [114, my - 2]], '#fff'); poly([[117, my + 11], [128, my + 5], [140, my + 11], [128, my + 16]], '#e2626b'); }
    if (M === 'shout') { poly([[98, my - 20], [158, my - 20], [150, my + 20], [128, my + 30], [106, my + 20]], '#6d1420', INK, 6); poly([[103, my - 18], [153, my - 18], [150, my - 8], [106, my - 8]], '#fff'); poly([[111, my + 17], [128, my + 6], [146, my + 17], [128, my + 27]], '#e2626b'); }
    if (M === 'teeth') { poly([[90, my - 12], [166, my - 12], [156, my + 14], [100, my + 14]], '#f4ecd8', INK, 6); line([[95, my + 1], [161, my + 1]], INK, 4); for (let i = 1; i < 6; i++) line([[90 + i * 12.6, my - 11], [92 + i * 12, my + 13]], INK, 3); }
    if (M === 'stitch') { line([[92, my], [164, my]], INK, 5); for (let i = 0; i < 6; i++) line([[98 + i * 12, my - 8], [98 + i * 12, my + 8]], INK, 4); }
    if (o.extra) o.extra();
  };
  const crack = (...L) => { for (const l of L) { line(l, '#1a0f26', 9); line(l, '#ff3a4a', 4.5); } };
  const grin = () => { const y = 196; poly([[62, y - 26], [92, y - 2], [128, y + 4], [164, y - 2], [194, y - 26], [168, y + 24], [128, y + 34], [88, y + 24]], '#14060e', INK, 6); for (let i = 0; i < 9; i++) { const x = 78 + i * 11.4, u = Math.abs(i - 4) / 4; poly([[x, y - 2 - u * 11], [x + 11, y - 2 - u * 11], [x + 5.5, y + 13 - u * 8]], '#efe6da'); poly([[x + 2, y + 27 - u * 10], [x + 12, y + 27 - u * 10], [x + 7, y + 13 - u * 6]], '#cfc3b8'); } };
  cell('husk1', () => face({ glow: '#ff2f3f', sl: 15, mouth: 'none', brow: '#120a1e', nose: 0, extra: () => { crack([[78, 132], [70, 158], [80, 176]], [[182, 128], [190, 150]], [[128, 34], [120, 58], [130, 78]]); grin(); } }));
  cell('husk2', () => face({ glow: '#ff2f3f', sl: 11, mouth: 'shout', brow: '#120a1e', nose: 0, extra: () => crack([[70, 134], [92, 156], [76, 182], [88, 204]], [[176, 130], [170, 160]], [[150, 30], [160, 62]]) }));
  cell('runner', () => face({ glow: '#ff5a1f', sl: 19, mouth: 'none', brow: '#120a1e', nose: 0, extra: () => { crack([[78, 130], [66, 152]], [[178, 130], [190, 152]]); grin(); } }));
  cell('brute', () => face({ glow: '#ff2f3f', sl: 20, bw: 20, mouth: 'none', brow: '#120a1e', nose: 0, gap: 46, extra: () => { crack([[60, 40], [84, 70], [72, 92]], [[190, 140], [176, 168]]); grin(); } }));
  cell('hexer', () => face({ glow: '#ff2f3f', sl: 4, brow: null, nose: 0, mouth: 'line', big: 1.25 }));
  const scar = () => { line([[164, 74], [178, 108], [174, 158]], '#a8323a', 8); line([[166, 116], [186, 108]], '#a8323a', 5); line([[164, 144], [184, 138]], '#a8323a', 5); };
  cell('kai', () => face({ iris: '#e8202f', sl: 14, open: .82, brow: '#0c1036', bw: 13, mouth: 'line', extra: scar }));
  cell('kaiT', () => face({ iris: '#e8202f', sl: 14, open: .86, brow: '#0c1036', bw: 13, mouth: 'open', extra: scar }));
  cell('kaiS', () => face({ iris: '#ff2f3f', sl: 20, brow: '#0c1036', bw: 14, mouth: 'shout', open: 1.05, extra: scar }));
  cell('ren', () => face({ iris: '#6aa8d8', sl: 5, open: .9, brow: '#8a8496', bw: 9, mouth: 'smirk' })); cell('renT', () => face({ iris: '#6aa8d8', sl: 5, open: .9, brow: '#8a8496', bw: 9, mouth: 'open' }));
  const specs = () => { g.lineWidth = 7; g.strokeStyle = '#1a0f26'; for (const s of [-1, 1]) { g.beginPath(); g.arc(128 + s * 50, 112, 37, 0, TAU); g.fillStyle = '#b81a2c'; g.fill(); g.stroke(); line([[128 + s * 50 - 17, 112 - s * -s * 4], [128 + s * 50 + 17, 112]], '#ffd0c8', 6); line([[128 + s * 50 + 10, 88], [128 + s * 50 + 22, 98]], '#fff', 6); } line([[113, 110], [143, 110]], '#1a0f26', 7); line([[68, 170], [84, 176]], '#b06a50', 4); line([[188, 170], [172, 176]], '#b06a50', 4); };
  cell('nana', () => { face({ sl: 8, brow: '#d8d0e4', bw: 13, browUp: 22, mouth: 'frown' }); specs(); });
  cell('nanaT', () => { face({ sl: 8, brow: '#d8d0e4', bw: 13, browUp: 22, mouth: 'open' }); specs(); });
  const tusk = () => { for (const s of [-1, 1]) poly([[128 + s * 40, 196], [128 + s * 26, 198], [128 + s * 37, 168]], '#fff6dc', INK, 4); };
  cell('brack', () => face({ iris: '#ffe14a', sl: 19, bw: 20, brow: '#2b0d12', mouth: 'frown', extra: tusk }));
  cell('brackT', () => face({ iris: '#ffe14a', sl: 19, bw: 20, brow: '#2b0d12', mouth: 'shout', extra: tusk }));
  const visor = m => { face({ sl: 6, brow: null, nose: 0, mouth: m, my: 200 }); poly([[24, 92], [232, 92], [222, 134], [140, 138], [128, 130], [116, 138], [34, 134]], '#ff3da5', INK, 7); line([[40, 104], [110, 104]], '#ffd0ec', 8); line([[150, 122], [208, 119]], '#ff9ad2', 5); };
  cell('static', () => visor('smirk')); cell('staticT', () => visor('open'));
  const mark = () => { poly([[128, 28], [142, 56], [128, 84], [114, 56]], '#ff2f5f', INK, 4); for (const s of [-1, 1]) poly([[128 + s * 44, 142], [128 + s * 58, 140], [128 + s * 50, 192]], '#ff2f5f'); };
  cell('nox', () => face({ iris: '#ff2f5f', sl: 15, brow: '#d9d4ec', bw: 9, mouth: 'line', extra: mark }));
  cell('noxT', () => face({ iris: '#ff2f5f', sl: 15, brow: '#d9d4ec', bw: 9, mouth: 'open', extra: mark }));
  cell('noxS', () => face({ glow: '#ff6a4a', sl: 20, brow: '#fff2c8', bw: 11, mouth: 'shout', extra: mark }));
  cell('pip', () => { g.fillStyle = '#0d1b2e'; g.beginPath(); g.ellipse(128, 128, 112, 88, 0, 0, TAU); g.fill(); g.strokeStyle = '#5ff5ff'; g.lineWidth = 16; for (const s of [-1, 1]) { g.beginPath(); g.arc(128 + s * 46, 132, 22, PI * 1.05, PI * 1.95); g.stroke(); } });
  cell('pipT', () => { g.fillStyle = '#0d1b2e'; g.beginPath(); g.ellipse(128, 128, 112, 88, 0, 0, TAU); g.fill(); g.fillStyle = '#5ff5ff'; for (const s of [-1, 1]) { g.beginPath(); g.ellipse(128 + s * 46, 112, 17, 24, 0, 0, TAU); g.fill(); } g.beginPath(); g.ellipse(128, 170, 24, 16, 0, 0, TAU); g.fill(); });
  /* manga lettering */
  const word = (n, t, a, b, sz = 96, rot = -.12) => cell(n, () => { g.translate(128, 128); g.rotate(rot); g.transform(1, 0, -.18, 1, 0, 0); g.font = `900 ${sz}px ${JP}`; g.textAlign = 'center'; g.textBaseline = 'middle'; const w = g.measureText(t).width, k = Math.min(1, 212 / w); g.scale(k, 1); g.strokeStyle = INK; g.lineWidth = 34; g.strokeText(t, 0, 4); g.strokeStyle = '#fff'; g.lineWidth = 16; g.strokeText(t, 0, 0); const q = g.createLinearGradient(0, -sz / 2, 0, sz / 2); q.addColorStop(.45, a); q.addColorStop(.55, b); g.fillStyle = q; g.fillText(t, 0, 0); });
  word('don', 'ドン!', '#ffe14a', '#ff7a1a', 104); word('baki', 'バキッ', '#fff27a', '#ff4a2a', 92); word('zudo', 'ズドォ', '#ff8a5a', '#d81e4a', 92); word('zap', 'ZAP', '#aef8ff', '#1fb4ff', 104); word('crit', 'CRIT!', '#fff27a', '#ff9a1a', 92); word('dodge', 'シュッ', '#d6fbff', '#38c8ff', 92);
  /* signs */
  const sign = (n, t, bg, fg, v) => cell(n, () => { g.fillStyle = bg; g.beginPath(); g.roundRect(v ? 62 : 8, v ? 4 : 62, v ? 132 : 240, v ? 248 : 132, 18); g.fill(); g.strokeStyle = fg; g.lineWidth = 7; g.stroke(); g.fillStyle = fg; g.textAlign = 'center'; g.textBaseline = 'middle'; if (v) { g.font = `900 ${Math.min(96, 220 / t.length)}px ${JP}`; const st = 232 / t.length;[...t].forEach((c, i) => g.fillText(c, 128, 12 + st * (i + .5))); } else { let z = 96; g.font = `900 ${z}px ${JP}`; const w = g.measureText(t).width; if (w > 210) g.font = `900 ${z * 210 / w}px ${JP}`; g.fillText(t, 128, 132); } });
  sign('sRamen', 'ラーメン', '#3a0a18', '#ff5a4a', 1); sign('sGame', 'ゲーム', '#0a1440', '#38e8ff', 1); sign('sKara', 'カラオケ', '#2a0a40', '#ff5ae0', 1); sign('sCafe', '喫茶店', '#102a18', '#9dff5a', 1); sign('sPort', 'NEON HARBOUR', '#0a1440', '#ffd23a', 0); sign('sOpen', '営業中', '#3a1000', '#ffb03a', 0); sign('sDojo', '雷峰道場', '#5a2a14', '#ffe2a0', 0);
  /* power-up badges */
  const badge = (n, bg, fn) => cell(n, () => { const P = []; for (let i = 0; i < 24; i++) { const a = i / 24 * TAU, r = i % 2 ? 120 : 98; P.push([128 + Math.cos(a) * r, 128 + Math.sin(a) * r]); } poly(P, '#fff', INK, 7); g.beginPath(); g.arc(128, 128, 84, 0, TAU); g.fillStyle = bg; g.fill(); g.strokeStyle = INK; g.lineWidth = 7; g.stroke(); fn(); });
  const T = (t, s) => { g.font = `900 ${s}px ${JP}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.strokeStyle = INK; g.lineWidth = 16; g.strokeText(t, 128, 132); g.fillStyle = '#fff'; g.fillText(t, 128, 132); };
  badge('pAmmo', '#2fbf71', () => { for (let i = -1; i < 2; i++) { g.beginPath(); g.roundRect(114 + i * 38, 84, 28, 88, [14, 14, 3, 3]); g.fillStyle = '#ffd23a'; g.fill(); g.strokeStyle = INK; g.lineWidth = 6; g.stroke(); } });
  badge('pX2', '#2f7bff', () => T('×2', 92)); badge('pStar', '#ff3d7f', () => T('必', 100)); badge('pBoom', '#ff8a1a', () => T('爆', 100)); badge('pFix', '#8a5aff', () => T('守', 100));
  return cv;
}

/* ---------- character meshes. Head space: radius 1, faces -z ---------- */
const headP = (a, e, k = 1) => { /* a: 0 = front, e: elevation */
  const y = Math.sin(e), c = Math.cos(e); let x = Math.sin(a) * c * .84, z = -Math.cos(a) * c * .96, Y = y * 1.12;
  if (y < 0) { const t = Math.pow(-y, 1.25); x *= 1 - .3 * t; if (z < 0) z = z * (1 - .02 * t) - .3 * t; else z *= 1 - .45 * t; }
  return [x * k, Y * k, z * k];
};
function headSurf(g, a0, a1, e0, e1, na, ne, k, uv, skip) {
  const P = [], N = (a, e) => { const p = headP(a, e), d = .02, q = headP(a + d, e), r = headP(a, e + d), u = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], v = [r[0] - p[0], r[1] - p[1], r[2] - p[2]]; let n = [u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]; const l = Math.hypot(...n); if (l < 1e-7) return [0, Math.sign(e), 0]; n = n.map(x => x / l); if (n[0] * p[0] + n[1] * p[1] + n[2] * p[2] < 0) n = n.map(x => -x); return n; };
  for (let i = 0; i <= ne; i++) { const row = []; for (let j = 0; j <= na; j++) { const a = lerp(a0, a1, j / na), e = lerp(e0, e1, i / ne), p = headP(a, e, k), n = N(a, e); row.push([...p, ...n, uv ? .5 - p[0] * .55 : 0, uv ? (.6 - p[1]) / 1.75 : 0, a, e]); } P.push(row); }
  for (let i = 0; i < ne; i++) for (let j = 0; j < na; j++) { if (skip && skip(P[i][j][8], P[i][j][9])) continue; for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) { const p = P[i + a][j + b]; g.v(p[0], p[1], p[2], p[3], p[4], p[5], p[6], p[7]); } }
}
const cap = (g, line = .42) => headSurf(g, -PI, PI, -.35, PI / 2, 24, 10, 1.09, 0, (a, e) => Math.abs(a) < 1.15 && e < line || Math.abs(a) < 1.75 && e < 0);
const lock = (g, a, e, da, de, len, r, bend = [0, .1, 0], flat = .6) => { const p = headP(a, e, .92), d = headP(a + da, e + de); const l = Math.hypot(...d); g.spike(p, d.map(x => x / l), bend, len, r, flat, 7); };

function buildMeshes() {
  const M = (n, fn) => { const g = new Geo(); fn(g); R.mesh(n, g); mreset(); };
  const S = seeded(7);
  M('box', g => g.box(0, 0, 0, 1, 1, 1)); M('rbox', g => g.box(0, 0, 0, 1, 1, 1, .12)); M('ball', g => g.ball(0, 0, 0, 1, 18)); M('cyl', g => g.cyl(1, 1, 1, 14)); M('cone', g => g.cyl(1, 0, 1, 12)); M('gem', g => { g.cyl(0, .55, .7, 6, -.7); g.cyl(.55, 0, .9, 6); });
  M('limb', g => g.lathe([[.06, .001], [.04, .5], [-.02, .82], [-.22, 1], [-.5, .9], [-.8, .68], [-.98, .62], [-1.03, .4], [-1.05, .001]], 12));
  M('fore', g => g.lathe([[.06, .001], [.03, .6], [-.1, .92], [-.3, 1], [-.65, .72], [-.95, .58], [-1, .001]], 12));
  M('torso', g => g.lathe([[-.02, .001], [0, .165], [.08, .168], [.2, .205], [.34, .262], [.45, .268], [.52, .2], [.56, .1], [.6, .07], [.6, .001]], 16, .66));
  M('chest', g => { for (const s of [-1, 1]) g.at(s * .085, .365, -.112, .12, 0, 0, () => g.ball(0, 0, 0, .1, 12, .72, .72)); g.at(0, .47, -.09, 0, 0, 0, () => g.ball(0, 0, 0, .085, 10, 1, .7)); });
  M('vee', g => { const Z = (x, y) => -Math.sqrt(Math.max(0, 1 - (x / .27) ** 2)) * (.178 - Math.max(0, y - .44) * .75) - .008; for (let i = 0; i < 6; i++) for (const s of [-1, 1]) { const y0 = .24 + i * .05, y1 = y0 + .05, a = s * i * .019, b = s * (i + 1) * .019; g.poly([[0, y0, Z(0, y0)], [a, y0, Z(a, y0)], [b, y1, Z(b, y1)], [0, y1, Z(0, y1)]], 0, .35, 0); } });
  M('pelvis', g => g.lathe([[-.14, .001], [-.12, .13], [0, .175], [.06, .165], [.07, .001]], 14, .72)); M('belt', g => { g.lathe([[-.035, .001], [-.03, .185], [.03, .185], [.035, .001]], 14, .74); g.at(.05, -.03, -.13, .1, 0, .15, () => g.b2(-.03, -.2, -.012, .03, 0, .012)); g.at(-.04, -.03, -.13, .1, 0, -.2, () => g.b2(-.03, -.16, -.012, .03, 0, .012)); });
  M('fist', g => { g.box(0, -.06, 0, .11, .12, .12, .03); g.box(-.0, -.06, -.06, .115, .07, .04, .015); }); M('claw', g => { g.box(0, -.05, 0, .1, .1, .11, .025); for (let i = 0; i < 4; i++) g.spike([-.045 + i * .03, -.09, -.045], [(i - 1.5) * .12, -.8, -.6], [0, -.1, .45], .17, .019, 1, 5); }); M('boot', g => { g.lathe([[.02, .001], [.02, .088], [.0, .092], [-.05, .085], [-.14, .07], [-.14, .001]], 10); g.box(0, -.11, -.06, .13, .1, .27, .035); });
  M('head', g => headSurf(g, -PI, PI, -PI / 2, PI / 2, 24, 18, 1)); M('face', g => headSurf(g, -1.2, 1.2, -1.45, .62, 16, 16, 1.012, 1));
  M('ear', g => { for (const s of [-1, 1]) g.at(s * .84, -.1, .08, 0, 0, s * -.25, () => g.ball(0, 0, 0, .19, 8, 1.4, .8)); });
  /* hair */
  M('hKai', g => { cap(g, .5); for (const [a, e, da, de, l, r] of [[-.75, .55, -.5, .5, 1.25, .36], [-.3, .62, -.3, .7, 1.5, .4], [.2, .62, .15, .75, 1.75, .42], [.7, .55, .45, .5, 1.3, .36], [-1.5, .4, -.5, .35, 1.35, .42], [1.5, .4, .5, .35, 1.4, .42], [-2.3, .5, 0, .2, 1.7, .5], [2.3, .5, 0, .2, 1.7, .5], [PI, .7, 0, -.1, 1.9, .55], [PI, .1, 0, -.3, 1.4, .5], [-2.4, -.05, 0, -.4, 1.1, .4], [2.4, -.05, 0, -.4, 1.1, .4], [0, 1.2, 0, .1, 1.5, .5], [-1.4, 1, 0, .2, 1.4, .45], [1.4, 1, 0, .2, 1.4, .45]]) lock(g, a, e, da, de, l, r, [0, .05, .55]); });
  M('hKaiF', g => { lock(g, -.18, .72, .25, -1.25, 1.0, .2, [-.35, -.1, 0], .4); lock(g, .28, .74, -.1, -1.15, .8, .2, [.3, -.1, 0], .4); });
  M('hHusk', g => { cap(g, .38); for (let i = 0; i < 22; i++) { const a = -PI + TAU * i / 22 + S() * .2, e = .15 + S() * 1.05; if (Math.abs(a) < .5 && e < .6) continue; lock(g, a, e, S() - .5, -.3 + S() * .8, .5 + S() * .6, .25, [S() - .5, -.35, 0]); } for (const a of [-.55, .1, .6]) lock(g, a, .62, 0, -1, .55, .2, [0, -.2, 0], .4); });
  M('hRun', g => { cap(g, .45); for (let i = 0; i < 7; i++) lock(g, PI * (i % 2 ? 1 : -1) * (.45 + .08 * i), .1 + i * .15, 0, .1, 1.3, .3, [0, .1, .5]); lock(g, 0, .8, 0, .8, 1.5, .42, [0, 0, .7]); });
  M('hBrute', g => { for (const s of [-1, 1]) { const p = headP(s * .75, .75, .95); g.spike(p, [s * .75, .6, -.1], [s * -.1, .7, -.25], 1.1, .27, 1, 8); } lock(g, PI, .9, 0, .3, .9, .4); });
  M('hBrack', g => { cap(g, .3); g.spike(headP(-.8, .7, .92), [-.7, .7, -.1], [-.1, .9, -.35], 1.7, .36, 1, 9); g.at(...headP(.8, .7, .95), 0, 0, -.6, () => g.cyl(.36, .27, .38, 8)); for (let i = 0; i < 9; i++) lock(g, 1.2 + i * .47, .35 + (i % 3) * .25, 0, .1, 1.2, .42, [0, -.1, .5]); for (const s of [-1, 1]) lock(g, s * 1.15, -.35, 0, -.7, .8, .3, [0, -.3, 0]); });
  M('hNana', g => { cap(g, .5); g.ball(0, 1.5, .35, .72, 14, .9); g.ball(0, .95, .3, .55, 10); g.at(0, 1.55, .35, .3, 0, .7, () => g.b2(-1.25, -.04, -.04, 1.25, .04, .04)); for (const s of [-1, 1]) lock(g, s * 1.2, .3, 0, -.9, .8, .2, [0, -.2, 0]); });
  M('hStatic', g => { cap(g, .55); for (const s of [-1, 1]) { const p = headP(s * 1.35, .6, .9); const z = [[0, 0], [.9, .5], [.55, .85], [1.6, 1.5], [1.25, 1.75], [2.5, 2.9]]; for (let i = 0; i < z.length - 1; i++) { const a = z[i], b = z[i + 1], l = Math.hypot(b[0] - a[0], b[1] - a[1]), an = Math.atan2(b[0] - a[0], b[1] - a[1]); g.at(p[0] + s * a[0] * .62, p[1] + a[1] * .62, p[2] + .1, 0, 0, -s * an, () => g.b2(-.26 + i * .035, -.05, -.17, .26 - i * .035, l * .62 + .06, .17)); } } lock(g, -.4, .7, -.4, -.9, .9, .28); lock(g, .3, .72, .3, -.9, .9, .28); });
  M('hNox', g => { cap(g, .62); for (let i = 0; i < 13; i++) { const a = PI * .55 + PI * .9 * i / 12; lock(g, a, .25 + (i % 2) * .3, 0, -.25, 3.2 + (i % 3) * .5, .5, [0, -.75, .25], .5); } for (const s of [-1, 1]) { lock(g, s * .5, .85, s * .2, -.9, 1.5, .22, [s * .3, -.5, 0], .4); lock(g, s * 1.2, .5, 0, -.8, 2.2, .3, [0, -.4, 0], .5); } });
  M('hNoxP', g => { cap(g, .62); for (let i = 0; i < 20; i++) { const a = -PI + TAU * i / 20, e = .35 + (i % 3) * .3; if (Math.abs(a) < .4 && e < .5) continue; lock(g, a, e, 0, .6, 2 + (i % 4) * .5, .46, [0, 1.1, .3], .55); } });
  M('crown', g => { for (let i = 0; i < 7; i++) { const a = i / 7 * TAU; g.at(Math.sin(a) * 1.35, 1.35 + (i ? 0 : .3), -Math.cos(a) * 1.35, 0, 0, 0, () => { g.cyl(0, .16, .3, 5, -.3); g.cyl(.16, 0, i ? .55 : .9, 5); }); } });
  M('hat', g => { g.lathe([[.55, 1.9], [.62, 1.95], [.8, 1.3], [1.35, .62], [2, .16], [2.05, .001]], 16); }); M('robe', g => g.lathe([[-.86, .42], [-.8, .4], [-.4, .27], [0, .19], [.1, .175]], 14, .85, (y, t) => 1 + .07 * Math.sin(t * 7) * clamp(-y, 0, 1)));
  M('pad', g => { g.lathe([[-.05, .19], [0, .2], [.08, .17], [.14, .1], [.16, .001]], 12); g.spike([0, .1, 0], [0, 1, 0], [0, 0, 0], .2, .06); }); M('padS', g => g.lathe([[-.05, .16], [0, .17], [.07, .14], [.12, .08], [.13, .001]], 12)); M('plate', g => g.box(0, .3, -.03, .5, .42, .4, .1));
  M('scarf', g => { g.lathe([[-.06, .1], [-.05, .15], [0, .165], [.05, .14], [.06, .09]], 12, .95); }); M('tail', g => { g.poly([[-.06, 0, 0], [.06, 0, 0], [.1, -.02, .5], [-.03, .02, .55]], 0, -9, 0); g.poly([[-.03, .02, .55], [.1, -.02, .5], [.13, .02, .95], [.02, .0, .85]], 0, -9, 0); });
  M('cape', g => { const N = 8, H = 8; for (let i = 0; i < N; i++) for (let j = 0; j < H; j++) { const f = (a, b) => { const u = a / N * 2 - 1, t = b / H, w = .3 + t * .4; return [u * w, .5 - t * 1.35, .16 + t * .28 + Math.cos(u * 9) * .045 * t + (1 - u * u) * .05]; }; const q = [f(i, j), f(i + 1, j), f(i + 1, j + 1), f(i, j + 1)]; g.poly(q, 0, -.2, -3); } });
  M('collar', g => { const N = 10; for (let i = 0; i < N; i++) { const f = (k, b) => { const a = PI * .32 + PI * 1.36 * k / N; return [Math.sin(a) * (b ? .24 : .14), b ? .8 : .5, -Math.cos(a) * (b ? .22 : .12)]; }; g.poly([f(i, 0), f(i + 1, 0), f(i + 1, 1), f(i, 1)], 0, .6, 0); } });
  M('fox', g => { g.at(0, 0, 0, PI / 2, 0, 0, () => g.lathe([[-.52, .001], [-.48, .12], [-.2, .15], [.15, .19], [.4, .17], [.5, .08], [.52, .001]], 12)); g.at(0, .16, -.5, 0, 0, 0, () => { g.ball(0, 0, 0, .17, 12, .92, 1); g.at(0, -.05, -.12, -PI / 2, 0, 0, () => g.cyl(.1, .03, .24, 8)); for (const s of [-1, 1]) g.spike([s * .09, .1, .02], [s * .3, .95, .1], [0, 0, 0], .3, .08, .6); }); g.spike([0, .06, .45], [0, .45, .85], [0, .6, 0], .85, .15); });
  M('foxeye', g => { for (const s of [-1, 1]) g.at(s * .075, .2, -.655, 0, 0, s * .5, () => g.box(0, 0, 0, .075, .032, .03)); });
  M('pip', g => { g.set([.2, .19, .26]); g.ball(0, 0, 0, .2, 18, .9); g.set([.83, .07, .18]); g.at(0, 0, 0, 0, 0, 0, () => g.lathe([[-.03, .19], [-.02, .215], [.02, .215], [.03, .19]], 18)); g.at(0, .17, 0, 0, 0, 0, () => g.cyl(.012, .012, .1, 6)); for (const s of [-1, 1]) g.at(s * .22, 0, 0, 0, 0, s * PI / 2 * -1, () => g.cyl(.07, .05, .06, 10)); g.set([1, .85, .2]); g.ball(0, .3, 0, .035, 8); });
  M('pipface', g => { const n = 10; for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) for (const [a, b] of [[0, 0], [1, 0], [1, 1], [0, 0], [1, 1], [0, 1]]) { const u = (i + a) / n, v = (j + b) / n, x = (u - .5) * .3, y = (.5 - v) * .24, z = -Math.sqrt(Math.max(0, .042 - x * x - y * y * 1.2)); g.v(x, y, z, x * 4, y * 4, -1, 1 - u, v); } });
  buildGuns(M); buildProps(M);
}

/* ---------- weapons: chunky toy-like shapes with baked colours; barrel -z, grip at the origin ---------- */
function buildGuns(M) {
  const W = '#aaa6b8', K = '#1a1622', D = '#4a4460';
  const cy = (g, x, y, z0, z1, r, r2 = r, s = 12) => g.at(x, y, z0, PI / 2 * -1, 0, 0, () => g.cyl(r, r2, z0 - z1, s));
  const c = (g, h) => g.set(C(h), 15);
  const grip = g => { c(g, K); g.at(0, -.055, .015, -.28, 0, 0, () => g.box(0, 0, 0, .04, .13, .055, .01)); g.at(0, -.025, -.045, 0, 0, 0, () => g.box(0, -.022, 0, .012, .008, .07)); };
  M('g_pop', g => { grip(g); c(g, '#8e1226'); g.box(0, .035, -.07, .055, .06, .23, .014); c(g, W); g.box(0, .07, -.07, .046, .03, .22, .01); c(g, '#3ad8e8'); cy(g, 0, .055, -.18, -.27, .027, .02); c(g, K); cy(g, 0, .055, -.262, -.274, .013); g.box(0, .09, .03, .03, .014, .014); g.box(0, .09, -.17, .008, .016, .012); });
  M('g_buzz', g => { grip(g); c(g, '#d89a10'); g.box(0, .04, -.1, .065, .085, .34, .018); c(g, K); for (let i = 0; i < 3; i++) g.box(0, .04, -.02 - i * .075, .069, .088, .022); cy(g, 0, .045, -.27, -.42, .02); c(g, '#c41c2e'); cy(g, 0, .045, -.36, -.4, .03); c(g, W); g.at(0, -.07, -.16, .1, 0, 0, () => g.box(0, 0, 0, .036, .17, .05, .008)); c(g, K); g.box(0, .095, -.08, .02, .03, .1, .005); g.box(0, .03, .12, .03, .04, .12, .008); });
  M('g_drum', g => { grip(g); c(g, '#4a0e16'); g.box(0, .035, -.04, .07, .09, .24, .02); c(g, W); cy(g, -.024, .06, -.14, -.52, .024); cy(g, .024, .06, -.14, -.52, .024); c(g, '#ffc23a'); cy(g, 0, .058, -.47, -.5, .058, .058, 14); cy(g, 0, .058, -.18, -.2, .058, .058, 14); c(g, '#7a3f22'); g.box(0, .01, -.3, .06, .05, .16, .016); g.at(0, -.0, .16, .2, 0, 0, () => g.box(0, 0, 0, .05, .085, .22, .016)); c(g, '#3ad8e8'); g.at(0, -.02, -.1, 0, 0, PI / 2, () => { g.at(0, -.045, 0, 0, 0, 0, () => g.cyl(.055, .055, .09, 14)); }); });
  M('g_comet', g => { grip(g); c(g, '#3a3846'); g.box(0, .045, -.13, .062, .085, .42, .02); c(g, '#c4102a'); g.box(0, .045, -.2, .068, .05, .2, .014); c(g, K); cy(g, 0, .055, -.34, -.52, .017); c(g, '#ff5a2a'); cy(g, 0, .055, -.45, -.53, .027, .022); c(g, '#d8d4e4'); g.box(0, -.0, -.5, .008, .034, .22, .003); g.box(0, .1, -.12, .024, .03, .2, .008); c(g, '#3af0c8'); g.at(0, -.06, -.14, .22, 0, 0, () => g.box(0, 0, 0, .04, .17, .065, .012)); c(g, '#3a3846'); g.box(0, .025, .16, .045, .08, .2, .016); c(g, K); g.box(0, .025, .265, .05, .095, .02, .005); });
  M('g_long', g => { grip(g); c(g, '#2c2440'); g.box(0, .04, -.1, .055, .075, .4, .018); c(g, W); g.box(-.03, .055, -.5, .014, .04, .5, .005); g.box(.03, .055, -.5, .014, .04, .5, .005); g.set(C('#ff2f45'), 12); for (let i = 0; i < 6; i++) g.box(0, .055, -.32 - i * .08, .045, .012, .012); c(g, K); cy(g, 0, .125, .04, -.2, .028); c(g, '#ff4a8a'); cy(g, 0, .125, .05, .03, .034); cy(g, 0, .125, -.19, -.22, .036); c(g, '#2c2440'); g.box(0, .02, .18, .042, .1, .2, .018); });
  M('g_star', g => { grip(g); c(g, '#4a5232'); cy(g, 0, .07, .16, -.4, .07, .07, 16); c(g, '#a8142a'); cy(g, 0, .07, -.37, -.46, .084, .092, 16); cy(g, 0, .07, .2, .14, .08, .08, 16); c(g, '#efe6da'); for (let i = 0; i < 9; i++) { const a = i / 9 * TAU; g.spike([Math.cos(a) * .084, .07 + Math.sin(a) * .084, -.45], [-Math.cos(a) * .25, -Math.sin(a) * .25, -1], [0, 0, 0], .09, .022, 1, 5); } c(g, K); cy(g, 0, .07, -.455, -.465, .066, .066, 16); g.box(-.085, .1, -.08, .04, .06, .1, .01); c(g, W); for (let i = 0; i < 5; i++) { const a = i / 5 * TAU; g.at(.072, .07 + Math.cos(a) * .035, -.12 + Math.sin(a) * .035, 0, 0, 0, () => g.box(0, 0, 0, .008, .024, .024)); } });
  M('g_coil', g => { grip(g); c(g, '#3a2a6a'); g.box(0, .04, -.05, .075, .09, .26, .022); c(g, '#ffc23a'); for (let i = 0; i < 4; i++) cy(g, 0, .05, -.2 - i * .065, -.225 - i * .065, .062 - i * .009, .062 - i * .009, 14); c(g, W); cy(g, 0, .05, -.18, -.46, .02); g.set(C('#7dfff0'), 12); g.ball(0, .05, -.48, .038, 12); g.box(0, .095, -.05, .03, .012, .16); });
  M('glove', g => { g.set(C('#241e30'), 11); g.box(0, 0, 0, .062, .085, .075, .018); g.box(-.006, .012, -.045, .07, .06, .04, .014); g.set(C('#ffcf9e'), 11); for (let i = 0; i < 4; i++) g.box(-.02, .032 - i * .02, -.062, .055, .018, .032, .007); g.set(C('#e4dace'), 11); g.at(0, -.0, .04, PI / 2, 0, 0, () => g.cyl(.042, .046, .05, 10)); });
  M('sleeve', g => { g.set(C('#2a2338'), 11); g.at(0, 0, 0, PI / 2, 0, 0, () => g.cyl(.045, .075, .42, 12)); g.set(C('#d3122e'), 11); g.at(0, 0, .015, PI / 2, 0, 0, () => g.cyl(.052, .054, .035, 12)); });
}

/* ---------- props ---------- */
function buildProps(M) {
  M('cartA', g => { g.set(C('#a8643a'), 1); g.box(0, .5, 0, 1.7, .9, .9, .05); g.set(C('#6a3a24'), 1); g.box(0, 1, 0, 1.9, .1, 1.1, .03); for (const s of [-1, 1]) { g.box(s * .8, 1.6, -.35, .09, 1.3, .09); g.box(s * .8, 1.6, .35, .09, 1.3, .09); } g.set(C('#3a2430'), 0); for (const s of [-1, 1]) g.at(s * .6, .28, -.5, PI / 2, 0, 0, () => g.cyl(.28, .28, .08, 12)); g.set(C('#e8e2d4'), 0); g.at(-.45, 1.05, 0, 0, 0, 0, () => g.lathe([[0, .001], [.0, .14], [.12, .2], [.25, .15], [.3, .05], [.36, .04], [.37, .001]], 12)); for (let i = 0; i < 3; i++) g.at(.1 + i * .24, 1.05, 0, 0, 0, 0, () => g.cyl(.06, .08, .11, 8)); });
  M('cartB', g => { g.set([1, 1, 1], 0); for (const s of [-1, 1]) g.poly([[-1.05, 2.55, 0], [1.05, 2.55, 0], [1.05, 2.15, s * .75], [-1.05, 2.15, s * .75]], 0, 0, 0); for (let i = 0; i < 5; i++) g.box(-.76 + i * .38, 1.98, -.72, .35, .36, .03); g.box(0, .52, -.46, 1.3, .5, .03); });
  M('gacha', g => { g.set(C('#e8324a'), 0); g.box(0, .55, 0, 1.2, 1.1, 1, .1); g.set(C('#ffd22e'), 0); g.box(0, 1.14, 0, 1.35, .12, 1.15, .04); g.box(0, .55, -.52, .5, .5, .06, .02); g.set(C('#3a2438'), 0); g.at(0, .62, -.56, PI / 2 * -1, 0, 0, () => g.cyl(.14, .14, .08, 10)); g.box(0, .22, -.53, .36, .2, .05); g.set(C('#e8324a'), 0); g.at(0, 2.35, 0, 0, 0, 0, () => g.cyl(.42, .2, .16, 14)); const S = seeded(3), cs = ['#3ad8e8', '#ffd22e', '#ff6a2a', '#8a5aff', '#2fbf71', '#ff5aa8']; for (let i = 0; i < 26; i++) { const a = S() * TAU, r = .12 + S() * .38, y = 1.38 + S() * .55; g.set(C(cs[i % 6]), 0); g.ball(Math.cos(a) * r, y, Math.sin(a) * r, .15, 8); } });
  M('glass', g => { for (let i = 0; i < 3; i++) g.at(0, 1.78, 0, 0, i * PI / 3, PI / 2, () => g.lathe([[-.015, .66], [0, .675], [.015, .66]], 24)); });
  M('gen', g => { g.set(C('#5a5f78'), 6); g.box(0, .35, 0, 1.5, .7, 1.1, .08); g.set(C('#ffc23a'), 0); g.box(0, .72, 0, 1.6, .1, 1.2, .03); g.set(C('#7a4a2a'), 0); for (const s of [-1, 1]) g.at(s * .42, .76, 0, 0, 0, 0, () => { g.cyl(.1, .1, 1.3, 8); for (let i = 0; i < 6; i++) g.at(0, .1 + i * .19, 0, 0, 0, 0, () => g.lathe([[-.05, .12], [-.03, .25], [.03, .25], [.05, .12]], 12)); }); g.set(C('#e8e2d4'), 0); g.box(0, .4, -.58, .5, .4, .06, .02); });
  M('lever', g => { g.set(C('#e8324a'), 0); g.b2(-.035, 0, -.035, .035, .4, .035); g.ball(0, .44, 0, .09, 10); });
  M('forge', g => { g.set(C('#3a3550'), 2); g.at(0, 0, 0, 0, 0, 0, () => g.cyl(1.05, .85, .5, 8)); g.at(0, .5, 0, 0, 0, 0, () => g.cyl(.5, .6, .5, 8)); g.set(C('#ffc23a'), 0); g.at(0, 1, 0, 0, 0, 0, () => g.cyl(.72, .72, .1, 8)); for (let i = 0; i < 4; i++) { const a = PI / 4 + i * PI / 2; g.spike([Math.cos(a) * .85, .4, Math.sin(a) * .85], [Math.cos(a) * .3, .95, Math.sin(a) * .3], [-Math.cos(a) * .35, .3, -Math.sin(a) * .35], 1.5, .16); } });
  M('starM', g => { const P = []; for (let i = 0; i < 10; i++) { const a = i / 10 * TAU, r = i % 2 ? .16 : .38; P.push([Math.sin(a) * r, Math.cos(a) * r]); } for (const s of [-1, 1]) for (let i = 0; i < 10; i++) { const a = P[i], b = P[(i + 1) % 10]; g.poly([[0, 0, s * .13], [a[0], a[1], 0], [b[0], b[1], 0]], 0, 0, 0); } });
  M('plank', g => { g.set([1, 1, 1], 1); g.box(0, 0, 0, 2.15, .24, .07, .015); }); M('slip', g => { g.set([1, 1, 1], 0); g.box(0, 0, 0, .2, .46, .012); });
  M('doorP', g => { g.set([1, 1, 1], 1); g.box(0, 1.55, 0, 2, 3.1, .22); g.set([.55, .5, .5], 0); g.box(0, .25, 0, 2.02, .16, .28); g.box(0, 2.8, 0, 2.02, .16, .28); g.box(0, 1.55, 0, 2.02, .16, .28); });
  M('capsule', g => { g.set([1, 1, 1], 0); g.ball(0, 0, 0, .3, 14); });
}

/* ---------- posing ---------- */
const pose = () => ({ y: 0, lean: 0, tw: 0, roll: 0, hd: [0, 0, 0], aL: [0, .12, .25], aR: [0, .12, .25], lL: [0, .05, .05], lR: [0, .05, .05] });
const POSE = {
  idle(t) { const p = pose(), s = Math.sin(t * 2.2); p.y = -.012 + s * .008; p.aL = [.05, .22 + s * .02, .35]; p.aR = [.05, .22 + s * .02, .35]; p.lL = [.1, .1, .12]; p.lR = [-.08, .1, .08]; p.hd = [s * .02, 0, 0]; return p; },
  talk(t) { const p = POSE.idle(t); p.aR = [.7 + Math.sin(t * 5) * .15, .25, 1.35 + Math.sin(t * 4) * .2]; p.hd = [Math.sin(t * 6) * .05, Math.sin(t * 2) * .08, 0]; return p; },
  point(t) { const p = POSE.idle(t); p.aR = [1.5, .05, .02]; p.tw = -.35; p.hd = [0, .3, 0]; p.lean = .12; p.lL = [.35, .1, .3]; p.lR = [-.3, .1, .1]; p.y = -.06; return p; },
  cross(t) { const p = POSE.idle(t); p.aL = [.75, -.25, 1.75]; p.aR = [.65, -.25, 1.75]; p.hd = [-.08, 0, 0]; return p; },
  power(t) { const p = pose(), j = Math.sin(t * 47) * .012; p.y = -.2 + j; p.lean = .1; p.aL = [.25 + j, .75, 1.5]; p.aR = [.25 - j, .75, 1.5]; p.lL = [.55, .42, .85]; p.lR = [.45, .42, .8]; p.hd = [.12 + j * 2, 0, 0]; return p; },
  fight(t) { const p = pose(), s = Math.sin(t * 3); p.y = -.13 + s * .012; p.lean = .16; p.tw = .5; p.hd = [.08, -.5, 0]; p.aL = [1.35, .1, .9 + s * .05]; p.aR = [.45, .3, 2.0]; p.lL = [.65, .2, .75]; p.lR = [-.35, .25, .45]; return p; },
  laugh(t) { const p = POSE.idle(t), s = Math.sin(t * 16); p.lean = -.18; p.hd = [.35 + s * .06, 0, 0]; p.aL = [.35, .75, 1.6]; p.aR = [.35, .75, 1.6]; p.y = s * .012; return p; },
  kneel(t) { const p = pose(); p.y = -.45; p.lean = .35; p.lL = [1.45, .1, 1.5]; p.lR = [-.1, .1, 1.5]; p.aL = [.9, .1, .7]; p.aR = [.2, .15, .4]; p.hd = [-.3 + Math.sin(t * 3) * .03, 0, 0]; return p; },
  float(t) { const p = pose(), s = Math.sin(t * 1.7); p.y = .5 + s * .07; p.aL = [.1, .5, .3]; p.aR = [.1, .5, .3]; p.lL = [.15, .05, .4]; p.lR = [-.1, .05, .5]; p.lean = .05; return p; },
  cheer(t) { const p = POSE.idle(t); const s = Math.abs(Math.sin(t * 7)); p.y = s * .1; p.aR = [2.9, .15, .1]; p.aL = [.4, .5, 1.6]; p.hd = [.2, 0, 0]; return p; },
  aim(t) { const p = pose(), s = Math.sin(t * 2); p.lean = .08; p.tw = .25; p.hd = [0, -.25, 0]; p.aR = [1.35 + s * .01, -.05, .25]; p.aL = [1.45 + s * .01, -.35, .3]; p.lL = [.35, .12, .35]; p.lR = [-.25, .12, .2]; p.y = -.05; return p; }
};
function walkPose(ph, mv, st) {
  const p = pose(), s = Math.sin(ph), c = Math.cos(ph), A = st === 'run' ? 1.05 : st === 'brute' ? .5 : .55;
  p.y = -.03 + Math.abs(c) * .05 * mv - (st === 'run' ? .06 : 0); p.lL = [s * A * mv, .07, (.15 + Math.max(0, c) * (st === 'run' ? 1.5 : .7)) * mv + .08]; p.lR = [-s * A * mv, .07, (.15 + Math.max(0, -c) * (st === 'run' ? 1.5 : .7)) * mv + .08];
  if (st === 'run') { p.lean = .55; p.hd = [-.0 + .45, 0, 0]; p.aL = [-1.15 + s * .08, .3, .1]; p.aR = [-1.15 - s * .08, .3, .1]; }
  else if (st === 'brute') { p.lean = .22; p.tw = s * .14 * mv; p.roll = s * .05 * mv; p.aL = [-s * .4 * mv + .15, .5, .75]; p.aR = [s * .4 * mv + .15, .5, .75]; p.hd = [.15, 0, 0]; }
  else { p.lean = .24; p.tw = s * .16 * mv; p.roll = Math.sin(ph * .5) * .09; p.hd = [.08, 0, Math.sin(ph * .5 + 1) * .22]; p.aL = [1.05 + s * .14, .1, .55]; p.aR = [.8 - s * .16, .16, .85]; }
  return p;
}
POSE.husk = t => walkPose(t * 3, .55, 'z');
const lerpPose = (a, b, t) => { const o = { y: lerp(a.y, b.y, t), lean: lerp(a.lean, b.lean, t), tw: lerp(a.tw, b.tw, t), roll: lerp(a.roll, b.roll, t) }; for (const k of ['hd', 'aL', 'aR', 'lL', 'lR']) o[k] = a[k].map((v, i) => lerp(v, b[k][i], t)); return o; };

/* o: x y z yaw s, look (palette + parts), face, flash, dis. Returns useful joints. */
function drawHuman(o, p, L) {
  const F = o.flash || 0, D = o.dis || 0, w = L.w || 1, dr = (n, m, c, mat = 11, gl = 0) => R.draw(n, m, c, mat, F, gl, 0, D);
  const root = X(IDENT, o.x, o.y, o.z, 0, o.yaw, 0, o.s), hip = X(root, 0, .92 + p.y, 0, 0, p.tw * .4, p.roll);
  dr('pelvis', X(hip, 0, 0, 0, 0, 0, 0, w, 1, w), L.pants); if (L.belt) dr('belt', X(hip, 0, .06, 0, 0, 0, 0, w, 1, w), L.belt);
  const tor = X(hip, 0, .06, 0, -p.lean, p.tw * .6, 0); dr('torso', X(tor, 0, 0, 0, 0, 0, 0, w, 1, w), L.top);
  if (L.chest) dr('chest', X(tor, 0, 0, 0, 0, 0, 0, w, 1, w), L.chest);
  if (L.vee) dr('vee', X(tor, 0, 0, 0, 0, 0, 0, w, 1, w), L.vee);
  if (L.plate) dr('plate', X(tor, 0, 0, 0, 0, 0, 0, w * .95, 1, w * .9), L.plate, 15);
  if (L.robe) dr('robe', X(hip, 0, .02, 0, p.lean * .2, 0, 0, w, 1, w), L.robe);
  if (L.cape) dr('cape', X(tor, 0, 0, .02, p.lean + Math.sin(G.time * 2.4 + o.x) * .06 - (o.mv || 0) * .35, 0, 0, w * 1.05, 1.05, 1), L.cape);
  if (L.collar) dr('collar', X(tor, 0, -.02, 0, 0, 0, 0, w, 1, w), L.collar);
  const hs = (L.head || 1) * .172, neck = X(tor, 0, .6, 0, 0, 0, 0), hd = X(neck, 0, .17 * (L.head || 1), -.015, p.lean + p.hd[0], p.hd[1] - p.tw * .6, p.hd[2], hs);
  dr('cyl', X(tor, 0, .5, 0, 0, 0, 0, .066 * w, .18, .066 * w), L.skin); dr('head', hd, L.skin); dr('ear', hd, L.skin);
  if (o.face != null) R.draw('face', hd, F > .5 ? [1, 1, 1] : [1, 1, 1], 10, F, CELL[o.face], L.eyeGlow ? .35 : 0, D);
  if (L.hair) dr(L.hair, hd, L.hairC, L.hairG ? 11 : 11, L.hairG || 0); if (L.fr) dr(L.fr, hd, L.frC); if (L.hat) dr('hat', hd, L.hat); if (L.crown) dr('crown', X(hd, 0, Math.sin(G.time * 2) * .08, 0, 0, G.time * .5, 0), L.crown, 8, .6);
  if (L.band) dr('cyl', X(hd, 0, .38, 0, .08, 0, 0, .93, .2, 1.06), L.band);
  if (L.scarf) { dr('scarf', X(tor, 0, .57, 0, 0, 0, 0, w * 1.02), L.scarf); const a = Math.sin(G.time * 5 + o.x * 3), v = o.mv || 0; dr('tail', X(tor, .05, .56, .13, .75 - v * .55 + a * .12, .15 + a * .1, 0, 1), L.scarf); dr('tail', X(tor, -.04, .55, .13, .95 - v * .6 - a * .14, -.2 + a * .08, 0, .85), L.scarf); }
  const J = { head: hd, root, tor };
  for (const s of [-1, 1]) {
    const A = s < 0 ? p.aL : p.aR, sh = X(tor, s * .275 * w, .465, 0, A[0] + p.lean, 0, s * A[1]), r = .082 * (L.arm || 1);
    dr('limb', X(sh, 0, 0, 0, 0, 0, 0, r, .3, r), L.sleeve || L.skin); const el = X(sh, 0, -.29, 0, A[2], 0, 0); dr('fore', X(el, 0, 0, 0, 0, 0, 0, r * .86, .27, r * .86), L.fore || L.skin);
    if (L.wrist) dr('cyl', X(el, 0, -.27, 0, 0, 0, 0, r * .8, .09, r * .8), L.wrist); const fi = X(el, 0, -.27, 0, 0, 0, 0, L.arm || 1); dr(L.claw ? 'claw' : 'fist', fi, L.glove || L.skin); J[s < 0 ? 'hL' : 'hR'] = fi;
    if (L.pad) dr(L.padS ? 'padS' : 'pad', X(sh, s * .02, .04, 0, 0, 0, s * .45, L.arm || 1), L.pad, 15);
    if (L.robe && !L.legs) continue;
    const G2 = s < 0 ? p.lL : p.lR, th = X(hip, s * .1 * w, -.04, 0, G2[0], 0, s * G2[1]), q = .108 * (L.leg || 1); dr('limb', X(th, 0, 0, 0, 0, 0, 0, q, .42, q), L.pants); const kn = X(th, 0, -.41, 0, -G2[2], 0, 0); dr('fore', X(kn, 0, 0, 0, 0, 0, 0, q * .82, .36, q * .82), L.shin || L.pants);
    dr('boot', X(kn, 0, -.33, 0, G2[2] * .6 - G2[0] * .5, 0, 0, L.leg || 1), L.boot);
  }
  return J;
}

/* ---------- the cast ---------- */
const LOOK = {
  kai: { skin: C('#ffcf9e'), top: C('#221c2e'), vee: C('#c8142a'), sleeve: C('#221c2e'), pants: C('#2e2a3c'), boot: C('#15111d'), belt: C('#b8b0c4'), glove: C('#1c1826'), wrist: C('#e4dace'), hair: 'hKai', hairC: C('#2440e0'), fr: 'hKaiF', frC: C('#f4fbff'), scarf: C('#d3122e'), cape: C('#1a1524') },
  ren: { skin: C('#f0c4a0'), top: C('#5a6274'), vee: C('#e4dace'), sleeve: C('#5a6274'), pants: C('#2e3040'), boot: C('#1a1a24'), belt: C('#22222e'), wrist: C('#e4dace'), hair: 'hKai', hairC: C('#c8ccd8'), fr: 'hKaiF', frC: C('#ffffff') },
  renH: { skin: C('#7c7aa4'), top: C('#5a6274'), vee: C('#7c7aa4'), sleeve: C('#5a6274'), pants: C('#2e3040'), boot: C('#1a1a24'), belt: C('#22222e'), claw: 1, glove: C('#2a2038'), eyeGlow: 1, hair: 'hKai', hairC: C('#c8ccd8'), fr: 'hKaiF', frC: C('#ffffff') },
  nana: { head: 1.28, w: .95, skin: C('#f0b98e'), top: C('#2a1e38'), sleeve: C('#2a1e38'), chest: null, pants: C('#1e1628'), boot: C('#2a1a1c'), robe: C('#6a1226'), hair: 'hNana', hairC: C('#d8d2ea'), scarf: C('#d3122e'), glove: C('#f0b98e'), legs: 1 },
  brack: { w: 1.42, arm: 1.5, leg: 1.25, head: 1.02, skin: C('#e8503a'), top: C('#e8503a'), chest: C('#f26a4c'), pants: C('#3a2438'), boot: C('#2a1a2c'), belt: C('#ffd22e'), wrist: C('#5a5468'), hair: 'hBrack', hairC: C('#f8ecd2'), pad: C('#5a5468') },
  static: { w: .92, skin: C('#8ad8f0'), top: C('#2a1450'), sleeve: C('#ffd22e'), fore: C('#ffd22e'), pants: C('#2a1450'), boot: C('#ff3da5'), belt: C('#ff3da5'), glove: C('#ff3da5'), hair: 'hStatic', hairC: C('#fff04a'), hairG: .25, pad: C('#ff3da5'), padS: 1, collar: C('#ff3da5') },
  nox: { w: 1.12, arm: 1.12, skin: C('#d8c8f0'), top: C('#241a3e'), plate: C('#3a2a62'), sleeve: C('#241a3e'), fore: C('#4a357c'), pants: C('#241a3e'), boot: C('#4a357c'), belt: C('#ff2f5f'), glove: C('#d8c8f0'), hair: 'hNox', hairC: C('#f6f2ff'), crown: C('#ff5a7a'), pad: C('#4a357c'), cape: C('#8a1238'), collar: C('#8a1238') },
  nox2: { w: 1.2, arm: 1.25, skin: C('#e4d4fa'), top: C('#e4d4fa'), chest: C('#e4d4fa'), sleeve: C('#e4d4fa'), fore: C('#4a357c'), pants: C('#241a3e'), boot: C('#4a357c'), belt: C('#ff2f5f'), hair: 'hNoxP', hairC: C('#ff7a4a'), hairG: .5, crown: C('#ffd23a') }
};
/* husks wear what their district wears */
const SK = [C('#7f7ba8'), C('#7088a8'), C('#8c7698')];
const HUSK = [
  { tops: ['#3c5a68', '#3a4668', '#8e8478'], pants: ['#34384e', '#262c44', '#5c5650'], boot: '#1c1626', belt: '#8a1424' },
  { tops: ['#8a9a2c', '#a8502a', '#2c7c98'], pants: ['#2a2c50', '#3a2050', '#1e4450'], boot: '#b8b2c4', belt: '#d8a81e' },
  { tops: ['#a8a090', '#a87a3a', '#9a3444'], pants: ['#4a1c2c', '#3a2654', '#5c2820'], boot: '#2a1a2a', belt: '#c8202e' }
];
function huskLook(type, lv) {
  const H = HUSK[lv], sk = pick(SK), top = C(pick(H.tops)), pn = C(pick(H.pants)), base = { skin: sk, pants: pn, boot: C(H.boot), belt: C(H.belt), eyeGlow: 1, wrist: C(H.belt), claw: 1, glove: C('#2a2038') };
  if (type === 'husk') return { ...base, top, vee: sk, sleeve: Math.random() < .5 ? top : sk, hair: 'hHusk', hairC: C(pick(['#15101f', '#2a1626', '#3a3646'])), arm: rnd(.95, 1.2) };
  if (type === 'runner') return { ...base, w: .88, arm: .85, leg: .9, top: C('#1c1828'), sleeve: C('#1c1828'), shin: C('#5a1420'), hair: 'hRun', hairC: C('#c41c2e'), scarf: C('#c41c2e'), band: C('#c41c2e') };
  if (type === 'brute') return { ...base, w: 1.55, arm: 1.65, leg: 1.3, head: .95, top: sk, chest: mixC(sk, [1, 1, 1], .15), hair: 'hBrute', hairC: C('#f8ecd2'), pad: C('#6a6480') };
  if (type === 'hexer') return { ...base, top: C('#3a2a6a'), sleeve: C('#3a2a6a'), robe: C('#2a1c44'), hat: C('#2a2030'), scarf: C('#c41c2e'), eyeGlow: 1 };
  return base;
}
const TALK = { kai: 'kai', nana: 'nana', brack: 'brack', static: 'static', nox: 'nox', nox2: 'noxS', pip: 'pip', ren: 'ren', renH: 'husk2' };
const SIZE = { kai: 1, ren: 1.05, renH: 1.05, nana: .66, brack: 1.75, static: 1.12, nox: 1.28, nox2: 1.5 };
function drawPip(x, y, z, yaw, talk, s = 1, tilt = 0) { const m = X(IDENT, x, y, z, tilt, yaw, Math.sin(G.time * 2) * .1, s); R.draw('pip', m, [1, 1, 1], 11); R.draw('pipface', X(m, 0, 0, -.012), [1, 1, 1], 10, 0, CELL[talk ? 'pipT' : 'pip'], .8); }
/* cutscene actor */
function drawActor(id, x, y, z, yaw, act, t, talking) {
  if (id === 'pip') return drawPip(x, y + 1.35 + Math.sin(t * 2.4) * .08, z, yaw, talking && Math.sin(t * 22) > 0);
  const L = LOOK[id], k = id === 'nox2' ? 'nox' : id; let f = TALK[id]; if (talking && Math.sin(t * 20) > -.1) f = id === 'nox2' ? 'noxS' : id === 'renH' ? 'husk2' : TALK[k] + 'T'; if (act === 'power' && id === 'kai') f = 'kaiS';
  return drawHuman({ x, y, z, yaw, s: SIZE[id], face: f }, (POSE[act] || POSE.idle)(t), L);
}
