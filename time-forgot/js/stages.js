/* Time Forgot – the six stages. Points are on each town's street trace (Sleaford: x east, y south; Loughborough: the same,
   turned by BORO.F), snapped to ground you can stand on. The foundry and the station are set out in their own metres.
   waves: who comes, in what order. folk: which of the townsfolk is cornered there. crows: how many. kegs: barrels to shoot.
   The Carillon in Loughborough is a war memorial. Nothing here goes near it. */
'use strict';
const SL = (x, y) => G.lv.world(...SLEAFORD.snap(G.lv, x, y, OPEN.seen)), SR0 = (x, y) => [(x - SLEAFORD.X0) / SLEAFORD.S * 2, (y - SLEAFORD.Y0) / SLEAFORD.S * 2];
const LB = (x, y) => G.lv.world(...BORO.snap(G.lv, ...BORO.F(x, y), OPEN.seen)), LR = (x, y) => { const [a, b] = BORO.F(x, y); return [a / BORO.S * 2, b / BORO.S * 2]; };
const HOc = (x, z, y) => [x + BORO.HO.x, z + BORO.HO.z, ...(y === undefined ? [] : [y])], SOc = (x, z, y) => [x + BORO.SO.x, z + BORO.SO.z, ...(y === undefined ? [] : [y])], up3 = (q, y) => [q[0], y, q[1]];
/* one long path through a list of points */
const route = (from, pts) => { const out = []; let a = from; for (const p of pts) { out.push(...NIGHT.find(a, p)); a = p; } return out; };
/* the church, in its own metres */
const CH = (x, z, y) => [x + SLEAFORD.ch0.dx, z + SLEAFORD.ch0.dz, ...(y === undefined ? [] : [y])], CHs = (x, y, z) => [x + SLEAFORD.ch0.dx, y, z + SLEAFORD.ch0.dz];
const house = k => G.lv.houses.find(h => h.kind === k);

const TH = o => { const t = {}; for (const k in o) t[k] = typeof o[k] === 'string' ? C(o[k]) : o[k]; return t; };
const THEMES = {
  /* teal fog and sodium lamps */
  train: TH({ style: 1, sun: nrm([-.5, .58, .42]), skySun: nrm([.5, .3, -.8]), sunC: [.86, .92, .98], amb: [.36, .44, .56], rim: [.45, .9, .95], top: '#040b16', mid: '#12323f', hor: '#3f7f86', cl: '#35586a', cs: '#0e1d29', fog: '#24454e', fogP: [16, .015, .82], ink: '#050a0d', ray: .3, puddle: .85, air: 1.2 }),
  /* violet, with the last of a furnace-coloured sky */
  mill: TH({ style: 1, sun: nrm([.55, .5, .35]), skySun: nrm([-.6, .2, -.6]), sunC: [1.12, .84, .82], amb: [.42, .36, .6], rim: [1, .5, .75], top: '#0c0820', mid: '#3a1f55', hor: '#e0684a', cl: '#8a4a72', cs: '#241238', fog: '#4a2e58', fogP: [30, .008, .6], ink: '#0a0612', ray: .35, puddle: .7, air: 1 }),
  /* hard blue moonlight */
  spire: TH({ style: 1, sun: nrm([-.35, .72, .5]), skySun: nrm([-.3, .4, -.8]), sunC: [.92, 1.08, 1.4], amb: [.3, .38, .62], rim: [.6, .85, 1.3], top: '#03060f', mid: '#10214a', hor: '#5a7ab8', cl: '#4a6494', cs: '#0c1630', fog: '#1e3258', fogP: [34, .007, .62], ink: '#04060e', ray: .4, puddle: .8, air: 1 }),
  /* green and black */
  rushes: TH({ style: 1, sun: nrm([.4, .6, .5]), skySun: nrm([.3, .3, -.8]), sunC: [.72, .95, .74], amb: [.3, .42, .38], rim: [.5, 1.1, .6], top: '#020806', mid: '#0f2c22', hor: '#6a8a3e', cl: '#3a5a42', cs: '#0a1c14', fog: '#1a3a2c', fogP: [18, .013, .78], ink: '#040a07', ray: .25, puddle: .8, air: 1.2 }),
  /* the whole sky the colour of poured metal */
  foundry: TH({ style: 0, sun: nrm([-.52, .5, .5]), skySun: nrm([-.3, .17, -.94]), sunC: [1.3, .72, .44], amb: [.46, .32, .38], rim: [1.3, .5, .2], top: '#1c0a14', mid: '#6a2220', hor: '#ff8a3a', cl: '#c8502a', cs: '#3a1418', fog: '#6a3024', fogP: [24, .009, .62], ink: '#0e0606', ray: .5, puddle: .5, air: 1 }),
  /* snow light, and something pink a long way off */
  one: TH({ style: 0, sun: nrm([-.45, .55, .55]), skySun: nrm([-.4, .1, -.9]), sunC: [.72, .7, .86], amb: [.38, .4, .54], rim: [.9, .8, 1.2], top: '#141c3c', mid: '#4a5486', hor: '#f0a8a0', cl: '#a8a4c8', cs: '#343c64', fog: '#7c84a8', fogP: [22, .010, .66], ink: '#0a0c16', ray: .4, puddle: .7, air: .8 })
};

const STAGES = [
  { /* ================= 1 ================= */
    name: 'The Last Train', sub: 'Sleaford, 12:00', town: 5, look: 'train', wx: 'rain', music: 'night1', boss: 'The Lamplighter', down: 'Lights out, Lamplighter', end: '12:10',
    at: () => SL(655, 812), clock: () => { const q = SL(768, 664), b = SL(790, 700); return { x: q[0], y: 4.6, z: q[1], r: .92, yaw: Math.atan2(-(b[0] - q[0]), b[1] - q[1]), post: 1, far: 9 }; },
    cogs: () => [up3(SR0(745, 838), 5.6), [243.2, 3.5, 325], up3(SR0(788, 668), 6.2)],
    steps: () => [
      { at: SL(700, 820), look: SL(790, 832), waves: [['husk', 'husk'], ['husk', 'husk', 'husk']], say: ['pip', 'Tap one to shoot it. The head, for preference.'] },
      { at: SL(772, 830), look: SL(826, 812), waves: [['husk', 'husk', 'lamp'], ['runner', 'husk', 'husk']], kegs: 1, say: ['pip', 'If they throw something, duck. It’s also how you reload.'] },
      { at: SL(820, 800), look: SL(800, 715), folk: 6, waves: [['husk', 'husk'], ['husk', 'lamp', 'runner']], crate: 'buzz', jump: ['husk', 1], say: ['kai', 'Every one of these is from a different century.'] },
      { at: SL(806, 748), look: SL(792, 690), waves: [['husk', 'lamp', 'lamp'], ['runner', 'runner', 'husk'], ['warden', 'husk', 'husk', 'husk']], kegs: 1, crows: 2, say: [['pip', 'Southgate. The rain’s still up there, look. It hasn’t decided.'], ['pip', 'That one with the whistle winds the others up. Get him first.']] },
      { at: SL(796, 716), look: SL(850, 692), folk: 2, waves: [['husk', 'husk', 'husk'], ['lamp', 'warden', 'lamp', 'husk'], ['brute', 'runner', 'runner']], crate: 'heart', kegs: 1, jump: ['lamp', -1] },
      { at: SL(792, 706), look: SL(770, 652), boss: ['lampy'], tip: 'Shoot the lantern when he lifts it', say: ['pip', 'He lit every lamp in this town. Then they changed to electric and nobody told him.'] },
      { clock: 1 } ]
  },
  { /* ================= 2 ================= */
    name: 'Money’s Mill', sub: 'Sleaford, 12:10', town: 5, look: 'mill', wx: 'rain', air: .7, music: 'battle3', boss: 'The Black Bull', down: 'The Bull is down', end: '12:20',
    at: () => SL(938, 655), clock: () => { const h = house('sess'); return { x: h.x1 + .28, y: 9.55, z: (h.z0 + h.z1) / 2 + 3.33, r: .98, yaw: -PI / 2, far: 10, low: 2.6 }; },
    cogs: () => { return [up3(SR0(905, 590), 4.4), [254.5, 3.2, 145.2], up3(SR0(560, 352), 4.6)]; },
    steps() {
      const [mx, mz] = SLEAFORD.mill, step = i => { const a = 2.4 + i * .47; return [mx + Math.cos(a) * 6.6, mz + Math.sin(a) * 6.6, 1.52 + i * 1.52]; }, foot = SL(...[(mx + Math.cos(2.1) * 9) / 2 * 4.5 + 290, (mz + Math.sin(2.1) * 9) / 2 * 4.5 + 70]), top = [mx + .2, mz - 4.5, 21.5], ring = a => [mx + Math.cos(a) * 4.7, 21.5, mz + Math.sin(a) * 4.7];
      const z1 = SLEAFORD.c(800, 420), a = [mx, 24.6, mz - 4.5], b = [z1[0] * 2 + 1, 6, z1[1] * 2 + 1], line = Array.from({ length: 15 }, (_, i) => { const u = (i + 1) / 15; return [lerp(a[0], b[0], u), lerp(a[2], b[2], u), lerp(a[1], b[1], u) - Math.sin(u * PI) * 1.4 - 2.25]; }), land = SL(808, 402), mk = SL(712, 336);
      return [
        { at: SL(918, 580), look: SL(885, 520), waves: [['husk', 'husk', 'husk'], ['fox', 'fox']], say: [['nana', 'Can you hear me, love? I’m on the walkie-talkie. Sessions House clock next.'], ['pip', 'The road’s full of them. We’ll go over the top.']] },
        { at: SL(898, 545), look: SL(868, 490), folk: 3, waves: [['husk', 'runner', 'husk'], ['brute', 'husk', 'husk']], kegs: 1, crate: 'drum' },
        { at: foot, path: null, waves: [['husk', 'fox', 'fox']], look: [mx, mz] },
        { path: [[...step(0).slice(0, 2), 0], ...Array.from({ length: 14 }, (_, i) => step(i)), [mx + Math.cos(-1.35) * 5, mz + Math.sin(-1.35) * 5, 21.5], top], lad: 1, sp: 5.4, crows: 3, say: ['kai', 'Who builds stairs on the outside?'] },
        { path: [top], hold: 1, look: SR0(800, 420), waves: [['crow', 'crow', 'crow'], ['husk', 'crow', 'husk', 'crow']], spots: [ring(-2.55), ring(-.6), ring(-2.9), ring(-.25)], up: .04, say: ['pip', 'Seventy foot up. Don’t think about it. I have.'] },
        { path: line, sp: 12, crows: 4, say: ['kai', 'This is washing line!'], snd: 'whistle' },
        { path: [[...land, 0]], sp: 7, look: SL(790, 352), waves: [['husk', 'husk']], hold: 0 },
        { path: route(land, [SL(782, 345), SL(720, 346), SL(664, 342), SL(600, 337), SL(500, 350), SL(500, 402), SL(570, 394), SL(662, 384), SL(664, 346), mk]), sp: 9.8, seat: -.35, cart: 1, back: 1, chase: ['runner', 'fox', 'fox', 'runner', 'husk', 'fox', 'runner', 'fox', 'fox', 'runner', 'runner', 'fox', 'fox', 'runner', 'fox', 'runner', 'fox', 'fox'], note: ['Trolley!', 'They’re behind you'], say: [['nana', 'Get in the trolley, I’ve got the front end! You watch the back!'], ['kai', 'Nan, how fast does this go?'], ['nana', 'We’re about to find out!']], music: 'night2' },
        { at: mk, look: SL(716, 282), waves: [['husk', 'knight', 'husk']], crate: 'comet', life: 2, music: 'battle3' },
        { at: mk, look: SL(716, 282), boss: ['bull'], tip: 'Hit him hard enough and he misses', say: ['nana', 'That’s him off the pub sign. Don’t let him get a run at you.'] },
        { clock: 1 } ];
    }
  },
  { /* ================= 3 ================= */
    name: 'The Spire', sub: 'Sleaford, 12:20', town: 5, look: 'spire', wx: 'rain', echo: 'tRoof', air: 1, music: 'battle3', boss: 'The Plague Doctor', down: 'He’s no doctor now', end: '12:30',
    at: () => SL(660, 100), clock: () => ({ x: SLEAFORD.ch0.dx + 36, y: 13.1, z: SLEAFORD.ch0.dz + 24.36, r: 1.5, yaw: 0, far: 13, low: 2.4 }),
    cogs: () => [up3(SR0(672, 236), 5.4), [225.2, 22.7, 94.7], CHs(G.lv.lads.some(q => Math.abs(q.x - SLEAFORD.ch0.x1) < 2.5 && Math.abs(q.nx) && q.z > SLEAFORD.ch0.z0 && q.z < SLEAFORD.ch0.z1 && !(q.y0 > 1)) ? 48.4 : 23.6, 11.6, -5)],
    steps() {
      const L = G.lv, lad = L.lads.find(q => q.x > SLEAFORD.ch0.x0 - 3 && q.x < SLEAFORD.ch0.x1 + 3 && q.z > SLEAFORD.ch0.z0 && q.z < SLEAFORD.ch0.z1 && Math.abs(q.nx) && !(q.y0 > 1)), east = lad.nx > 0, sx = u => east ? 41 + u : 31 - u, st = CH(sx(4.6), 21, 9.65), R1 = (u, z, y = 9.65) => CHs(sx(u), y, z);
      const foot = [lad.x + lad.nx * 1.1, lad.z], wall = [lad.x + lad.nx * .75, lad.z], roof = [R1(3.5, 6), R1(7.4, 3), R1(3.2, 0), R1(7.6, -2), R1(5.4, -4), R1(8, 8)];
      return [
        { at: SL(661, 165), look: SL(664, 250), waves: [['runner', 'runner', 'husk'], ['knight', 'husk', 'husk']], crows: 2, say: [['nana', 'St Denys’ next, love. Lightning had that spire in 1884. They just put it back up.'], ['pip', 'Armour. Take the helmet off him first.']] },
        { at: SL(660, 235), look: SL(690, 300), folk: 5, waves: [['knight', 'husk', 'lamp'], ['runner', 'husk', 'runner']], kegs: 1, jump: ['runner', -1] },
        { fork: [
          { n: 'Church side', d: 'Straight there. Knights', steps: [{ at: SL(745, 232), look: SL(760, 200), waves: [['knight', 'knight'], ['husk', 'knight', 'husk', 'warden']], crate: 'comet' }] },
          { n: 'Market Place', d: 'Longer. Dogs, and a better crate', steps: [{ at: SL(700, 300), look: SL(745, 335), waves: [['fox', 'fox', 'fox'], ['husk', 'fox', 'fox', 'runner']], crate: 'star' }] }] },
        { at: SL(790, 338), look: CH(36, 24), up: .2, waves: [['husk', 'husk', 'husk', 'husk'], ['hexer', 'knight', 'husk']], crows: 3, folk: 4, crate: 'heart', say: ['kai', 'It’s a lot taller when you have to climb it.'] },
        { at: foot },
        { path: [[...wall, 0], [...wall, lad.y1 + .3], [lad.x - lad.nx * 1.4, lad.z, 9.65], st], lad: 1, sp: 4.2, face: CH(36, 19, 24), say: ['pip', 'Don’t look down. Or up. They’re both bad.'], crows: 2 },
        { path: [st], look: [st[0] + (east ? .6 : -.6), st[1] - 20], spots: roof, waves: [['husk', 'husk', 'crow'], ['husk', 'crow', 'crow', 'husk'], ['knight', 'husk', 'husk']], up: .03 },
        { path: [st], look: [st[0] + (east ? .6 : -.6), st[1] - 20], perch: [R1(4, 2), R1(8, 6), R1(7, -3), CHs(east ? 39.5 : 32.5, 14, 6), R1(12.5, 0, 9)], spots: roof, boss: ['doc', st[0], st[1] - 13, 9.65], tip: 'The real one has a light', music: 'boss', say: ['pip', 'He used to come round with a bell and a cart. He was not popular.'] },
        { clock: 1 } ];
    }
  },
  { /* ================= 4 ================= */
    name: 'The Rushes', sub: 'Loughborough, 12:30', town: 4, look: 'rushes', wx: 'rain', music: 'night1', boss: 'Black Annis', down: 'Back to your cave, Annis', end: '12:40',
    at: () => LB(235, -55), clock: () => { const h = house('allsaints'), q = Math.min(h.z1 - h.z0, 11) / 2; return { x: h.x1 - 5.5 + q + .3, y: 14.2, z: (h.z0 + h.z1) / 2, r: 1.6, yaw: -PI / 2, far: 13, low: 2.6, sway: -.5 }; },
    cogs: () => [up3(LR(375, 160), 5.2), up3(LR(620, 318), 6), up3(LR(1040, -110), 4.4)],
    steps: () => [
      { at: LB(292, 34), look: LB(345, 118), waves: [['husk', 'husk', 'runner'], ['ludd', 'husk', 'husk']], say: [['nana', 'That’s us parked. Loughborough. They make bells here, so it had better have a clock.'], ['pip', 'Those are Luddites. They break things. Mostly you.']] },
      { at: LB(372, 150), look: LB(440, 235), folk: 2, waves: [['runner', 'runner', 'runner'], ['ludd', 'runner', 'husk', 'husk']], kegs: 1, crate: 'buzz', jump: ['ludd', 1] },
      { at: LB(480, 272), look: LB(600, 312), dim: .86, snd: 'smash', note: ['Lights out', ''], waves: [['husk', 'husk'], ['fox', 'fox', 'runner'], ['monk', 'ludd', 'husk']], say: [['pip', 'That’s every light in the street. Stay near me. I mean that literally.'], ['pip', 'The one who’s chanting is shielding the others. Him first.']] },
      { at: LB(640, 322), look: LB(705, 326), waves: [['husk', 'fox', 'fox'], ['annis']], kegs: 1, crows: 2 },
      { fork: [
        { n: 'Biggin Street', d: 'Wide and quick. Runners', steps: [{ at: LB(695, 190), look: LB(682, 110), waves: [['runner', 'runner', 'runner'], ['runner', 'ludd', 'ludd', 'runner']], crate: 'coil', dim: .55 }, { at: LB(700, 30), look: LB(780, -40), waves: [['monk', 'ludd', 'husk', 'husk']], folk: 1 }, { at: LB(865, -92), look: LB(930, -120), waves: [['husk', 'annis', 'husk']], life: 1 }] },
        { n: 'Church Gate', d: 'Narrow. Something’s on the roofs', steps: [{ at: LB(745, 205), look: LB(790, 160), waves: [['annis'], ['husk', 'annis', 'husk']], crate: 'star', dim: .7 }, { at: LB(860, 105), look: LB(930, 42), waves: [['ludd', 'husk', 'monk'], ['fox', 'fox', 'fox']], folk: 1 }, { at: LB(985, 5), look: LB(1035, -65), waves: [['ludd', 'annis', 'husk']], life: 1 }] }] },
      { at: LB(1030, -165), look: LR(1100, -235), dim: .8, boss: ['hag'], tip: 'Watch for the eyes. Shoot her in the air', say: ['ada', 'Hello? You with the lantern. That’s Annis. She used to live in a cave and eat children. She’s expanded.'] },
      { clock: 1 } ]
  },
  { /* ================= 5 ================= */
    name: 'The Foundry', sub: 'Loughborough, 12:40', town: 4, look: 'foundry', wx: 'ash', echo: 'tHall', air: .15, music: 'battle4', boss: 'General Ludd', down: 'General Ludd is down', end: '12:50',
    at: () => LB(1030, 30), clock: () => ({ x: 68 + BORO.HO.x, y: 4.9, z: 16.3 + BORO.HO.z, r: 1.4, yaw: 0, far: 12, low: 2.2, sway: .35 }),
    cogs: () => [[41.9, 5.4, 257.4], [29.6, 3.8, 221], up3(HOc(76, 18.6), 5.4)],
    steps: () => [
      { at: LB(1085, 62), look: LB(1150, 160), waves: [['ludd', 'husk', 'husk'], ['runner', 'ludd', 'runner']], kegs: 1, say: [['ada', 'I’m Ada. I cast bells. I’m also dead, but I’m told that’s going round.'], ['ada', 'There’s one clock left in the works and Ned Ludd is stood in front of it.']] },
      { at: LB(1165, 190), look: LB(1205, 260), folk: 4, waves: [['brute', 'husk', 'husk'], ['monk', 'ludd', 'ludd', 'husk']], crate: 'drum', crows: 2 },
      { at: LB(1215, 285), look: LB(1262, 360), waves: [['fox', 'fox', 'fox'], ['hexer', 'ludd', 'runner'], ['brute', 'monk', 'husk']], kegs: 1, jump: ['annis', -1], say: ['kai', 'It’s getting warmer.'] },
      { at: HOc(53, 25), look: HOc(66, 24), waves: [['ludd', 'husk'], ['ludd', 'ludd', 'husk']], life: 1, crate: 'comet' },
      { at: HOc(60.5, 24.5), look: HOc(74, 24), waves: [['brute', 'husk', 'husk'], ['ludd', 'monk', 'ludd'], ['brute', 'ludd', 'husk', 'husk']], folk: 7, say: ['ada', 'Mind the pit. That’s bell metal, and it’s eleven hundred degrees.'] },
      { path: [HOc(63, 25), HOc(63, 37.5)].map(q => [...q, 0]), look: HOc(63, 18), boss: ['ludd', 63 + 0, 0, 0], tip: 'Duck the hammer', say: ['ada', 'See that bell on the hook? Ring it. He can’t stand it.'] },
      { clock: 1 } ]
  },
  { /* ================= 6 ================= */
    name: 'One O’Clock', sub: 'Loughborough, 12:50', town: 4, look: 'one', wx: 'snow', air: .8, music: 'night2', boss: 'The Tollkeeper', down: 'Time’s up', end: '1:00',
    at: () => SOc(60, 66), clock: () => { const h = house('thall'); return { x: h.x0 + 12, y: 12.9, z: h.z0 + 14.5, r: 1.3, yaw: 0, far: 14, low: 2.8 }; },
    cogs: () => [[22.5, 4, 69.8], up3(LR(955, 640), 5.2), [125.2, 3.4, 205.3]],
    steps() {
      const tr = z => up3(SOc(74 + rnd(-.7, .7), z), 0), T = [54, 57, 60, 63, 66].map(tr), sig = { k: 'signal', x: SOc(70.6, 0)[0], y: 1.05, z: SOc(0, 54)[1], r: .75, yaw: PI / 2 };
      return [
        { at: SOc(60.5, 52.5), look: SOc(73, 61), spots: T, on: () => NIGHT.objs.push(sig), waves: [['husk', 'husk', 'ludd'], ['husk', 'husk', 'ludd', 'husk', 'husk'], ['brute', 'ludd', 'monk', 'husk', 'husk']], say: [['pip', 'They’re coming up off the track. All of them.'], ['kai', 'Is that a signal lever? Could I just…'], ['ada', 'Shoot it, duck! The 12:51’s been waiting outside since 1969!']] },
        { fn: () => { sig.gone = 1; }, at: SOc(53, 56) },
        { at: LB(960, 850), look: LB(1015, 780), folk: 0, waves: [['knight', 'ludd', 'lamp', 'monk'], ['fox', 'fox', 'runner', 'runner']], kegs: 2, crate: 'coil', say: [['toll', 'You haven’t asked yourself, have you? Why you can move.'], ['toll', 'Everyone walking tonight is somebody this place forgot. Everyone, boy.']] },
        { at: LB(1040, 715), look: LB(985, 640), waves: [['annis', 'husk', 'husk'], ['hexer', 'knight', 'brute']], crows: 3, jump: ['runner', 1], say: ['kai', 'That’s not… Nan?'] },
        { at: LB(925, 565), look: LB(860, 475), folk: 6, waves: [['ludd', 'warden', 'knight', 'ludd'], ['runner', 'fox', 'fox', 'runner', 'runner'], ['brute', 'monk', 'brute']], kegs: 2, crate: 'star', life: 1, say: [['nana', 'Don’t you listen to him. You moved away and you’re useless with a phone. That’s not forgotten.'], ['nana', 'I put your tea out every night. It’s in the oven now.']] },
        { at: LB(760, 425), look: LB(715, 500), waves: [['ludd', 'husk', 'annis', 'husk'], ['knight', 'hexer', 'lamp', 'runner']], crate: 'comet', life: 2 },
        { at: LB(704, 588), look: LR(690, 690), boss: ['toll', LR(690, 640)[0], LR(690, 640)[1], 0], tip: 'Break the hourglasses', say: [['toll', 'One hour, that nobody was using. You’d think I’d stolen something.'], ['kai', 'I was using it.']] },
        { clock: 1 } ];
    }
  }
];
{ const s = STAGES[4], f = s.steps; s.steps = () => { const o = f(), b = o.find(q => q.boss), h = HOc(63, 21); b.boss = ['ludd', h[0], h[1], 0]; b.on = () => { const q = HOc(63, 31.5); NIGHT.objs.push({ k: 'bell', x: q[0], y: 4.1, z: q[1], r: .95 }); }; b.spots = [[60.5, 20], [66, 22], [72, 21], [74, 33], [60.5, 26]].map(q => { const w = HOc(...q); return [w[0], 0, w[1]]; }); return o; }; }
