/* Time Forgot – the second hour. Once a year the clocks go back at two in the morning, so the hour from one to two happens
   twice. The first one is yours. The Tollkeeper has had the other put by. Six more stages, on streets the first hour left alone,
   with the crowds of both towns mixed together. Then the last stands, which only stop when you do. */
'use strict';
Object.assign(THEMES, {
  /* sodium orange and leaves */
  granby: TH({ style: 1, sun: nrm([.5, .55, .45]), skySun: nrm([-.5, .25, -.8]), sunC: [1.2, .88, .58], amb: [.42, .36, .42], rim: [1.2, .7, .35], top: '#0a0812', mid: '#38243a', hor: '#b8643a', cl: '#6a4448', cs: '#1c1220', fog: '#4a3238', fogP: [24, .010, .66], ink: '#0a0608', ray: .3, puddle: .7, air: 1 }),
  /* cold, clean and pink at the edge */
  baxter: TH({ style: 1, sun: nrm([-.55, .5, -.4]), skySun: nrm([.5, .25, -.8]), sunC: [1.0, .86, 1.1], amb: [.38, .36, .54], rim: [1.1, .6, 1.0], top: '#080618', mid: '#2c2452', hor: '#a05a8a', cl: '#604a78', cs: '#161030', fog: '#3a3058', fogP: [28, .009, .62], ink: '#080512', ray: .35, puddle: .85, air: 1 }),
  /* steam and signal green */
  sidings: TH({ style: 1, sun: nrm([.45, .6, .5]), skySun: nrm([-.3, .3, -.8]), sunC: [.8, 1.05, .98], amb: [.32, .42, .44], rim: [.6, 1.1, .9], top: '#03100f', mid: '#143a3a', hor: '#7aa088', cl: '#446a62', cs: '#0c2222', fog: '#2a4a48', fogP: [18, .013, .74], ink: '#040a0a', ray: .3, puddle: .8, air: 1.2 }),
  /* storm coming */
  westgate: TH({ style: 1, sun: nrm([-.4, .65, .5]), skySun: nrm([.4, .35, -.8]), sunC: [.95, 1.0, 1.2], amb: [.34, .38, .5], rim: [.8, .95, 1.3], top: '#060a14', mid: '#22304a', hor: '#8a94a0', cl: '#56627a', cs: '#101828', fog: '#34425a', fogP: [26, .009, .64], ink: '#05070c', ray: .3, puddle: .9, air: 1 }),
  /* deep blue off the water */
  navig: TH({ style: 1, sun: nrm([.5, .55, -.4]), skySun: nrm([-.4, .3, .8]), sunC: [.78, 1.0, 1.3], amb: [.3, .4, .6], rim: [.5, .95, 1.3], top: '#020814', mid: '#0c2a4e', hor: '#3a9ab0', cl: '#2c5c7c', cs: '#081a30', fog: '#143a52', fogP: [24, .010, .68], ink: '#03070d', ray: .35, puddle: .95, air: 1.1 }),
  /* the sky starting to think about morning */
  home: TH({ style: 0, sun: nrm([.6, .4, .45]), skySun: nrm([.6, .12, -.8]), sunC: [1.2, .9, .72], amb: [.44, .42, .54], rim: [1.3, .85, .6], top: '#141a3c', mid: '#5a5078', hor: '#ffb070', cl: '#c88a7a', cs: '#38304c', fog: '#7a6474', fogP: [30, .007, .58], ink: '#0c0a12', ray: .5, puddle: .7, air: .8 })
});
/* a clock on a post, turned to face where you will be standing */
const POST = (q, b) => ({ x: q[0], y: 4.6, z: q[1], r: .92, yaw: Math.atan2(-(b[0] - q[0]), b[1] - q[1]), post: 1, far: 9 });
/* the edge of a roof, and the street it looks down on */
const ROOF = (x, y, z) => ({ warp: [x, z, y - 1.62], path: [[x, z, y - 1.62]] });

STAGES.push(
  { /* ================= 7 ================= */
    name: 'Market Street', sub: 'Loughborough, 1:00', town: 4, look: 'granby', wx: 'leaf', air: .8, music: 'battle4', boss: 'The Gasman', down: 'The Gasman’s out', end: '1:10',
    v2: { s: 1.05, hp: 2, look: { top: C('#1e2a34'), sleeve: C('#1e2a34'), robe: C('#1a2630'), chest: C('#2f6a8a'), collar: C('#2f6a8a'), cape: C('#101a22') }, guard: ['ludd!', 'lamp!'] },
    at: () => LB(120, 735), clock: () => POST(LB(150, 402), LB(240, 445)),
    steps: () => [
      { at: LB(215, 768), look: LB(320, 792), waves: [['husk', 'lamp', 'husk'], ['ludd', 'runner', 'runner', 'husk']], say: [['nana', 'We’ve parked on Granby Street. It’s two hours free after one, apparently.'], ['pip', 'He’s got both towns’ worth out now. Watch the armour.']] },
      { at: LB(420, 815), look: LB(530, 836), waves: [['knight', 'husk', 'husk', 'lamp'], ['fox', 'fox', 'fox', 'ludd']], kegs: 1, crate: 'comet', jump: ['runner', 1] },
      { at: LB(600, 848), look: LB(625, 740), folk: 3, waves: [['warden', 'ludd', 'husk', 'husk'], ['knight!', 'husk', 'husk']], crows: 2 },
      { at: LB(676, 690), look: LB(702, 580), last: 26, cap: 5, pool: ['husk', 'ludd', 'husk', 'runner', 'fox', 'knight'], why: 'Nan’s feeding the meter', did: 'Paid and displayed', say: ['nana', 'It only takes the old pound coins. Give me a minute.'] },
      { at: LB(590, 620), look: LB(490, 576), waves: [['monk', 'ludd', 'ludd', 'husk'], ['annis', 'runner', 'annis']], kegs: 1, crate: 'drum' },
      { at: LB(440, 548), look: LB(340, 498), mins: 16, say: ['kai', 'He’s throwing the minutes away. Can he do that?'] },
      { at: LB(380, 520), look: LB(280, 465), waves: [['brute', 'husk', 'husk'], ['lamp', 'warden', 'lamp', 'knight', 'husk']], life: 1 },
      { at: LB(280, 465), look: LB(180, 420), boss: ['lampy'], tip: 'Shoot the lamp when he lifts it', say: ['ada', 'That’s the Gasman. He came to read the meter in 1911 and he’s never been let out.'] },
      { clock: 1 } ]
  },
  { /* ================= 8 ================= */
    name: 'Baxter Gate', sub: 'Loughborough, 1:10', town: 4, look: 'baxter', wx: 'rain', air: .6, music: 'night2', boss: 'Annis’s Mum', down: 'Mum’s gone home', end: '1:20',
    v2: { s: 1.18, hp: 2, look: { skin: C('#8a3a6a'), sleeve: C('#8a3a6a'), wrist: C('#8a3a6a'), hairC: C('#f0e8e0') }, guard: ['annis!', 'annis!'] },
    at: () => LB(235, 330), clock: () => POST(LB(1215, 168), LB(1140, 222)),
    steps: () => [
      { at: LB(315, 324), look: LB(420, 310), waves: [['runner', 'runner', 'husk'], ['annis', 'husk', 'warden', 'husk']], say: ['kai', 'Who was she waiting for, Annis?'] },
      { at: LB(490, 280), look: LB(600, 312), waves: [['fox', 'fox', 'runner', 'fox'], ['knight', 'monk', 'husk', 'ludd']], kegs: 1, crows: 3, crate: 'buzz' },
      { at: LB(690, 326), look: LB(728, 420), folk: 1, waves: [['ludd', 'husk', 'lamp', 'husk'], ['annis!', 'husk', 'husk']], jump: ['annis', -1] },
      { ...ROOF(133, 11.2, 194.6), look: LB(944, 356), scope: { who: 4, path: [LB(1030, 296), LB(856, 419)], sp: 1.6, list: ['husk', 'runner', 'husk', 'ludd', 'runner', 'husk', 'fox', 'fox', 'ludd', 'runner', 'husk', 'annis', 'runner', 'husk', 'fox', 'annis'] }, say: ['pip', 'Up here. Someone’s stuck at the far end of Baxter Gate.'] },
      { warp: LB(800, 430), at: LB(845, 424), look: LB(940, 358), waves: [['husk', 'ludd', 'husk', 'runner'], ['hexer', 'knight', 'husk']], crate: 'coil' },
      { at: LB(950, 350), look: LB(1055, 278), last: 24, cap: 5, pool: ['runner', 'husk', 'fox', 'runner', 'annis', 'knight'], why: 'Hold Baxter Gate', dim: .75, note: ['Lights out', 'Again'], snd: 'smash' },
      { at: LB(1060, 275), look: LB(1140, 222), waves: [['annis', 'annis'], ['brute', 'monk', 'runner', 'runner']], kegs: 1, life: 1, dim: .4 },
      { at: LB(1100, 248), look: LB(1190, 188), boss: ['hag'], tip: 'Shoot her in the air', say: ['ada', 'You remember Annis. Well, she rang her mother.'] },
      { clock: 1 } ]
  },
  { /* ================= 9 ================= */
    name: 'The Night Mail', sub: 'Loughborough, 1:20', town: 4, look: 'sidings', wx: 'rain', air: .7, music: 'battle5', boss: 'The Stationmaster', down: 'He’s been cancelled', end: '1:30',
    v2: { s: 1, hp: 1.5, look: { chest: C('#1c2a4a'), top: C('#1c2a4a'), sleeve: C('#1c2a4a'), scarf: C('#c8202e') }, guard: ['warden!', 'ludd!'] },
    at: () => SOc(60, 66), clock: () => POST(LB(735, 1130), LB(790, 1050)),
    steps() {
      const T = [54, 57, 60, 63, 66].map(z => up3(SOc(74 + rnd(-.7, .7), z), 0)), sig = { k: 'signal', x: SOc(70.6, 0)[0], y: 1.05, z: SOc(0, 54)[1], r: .75, yaw: PI / 2 };
      return [
        { at: SOc(60.5, 52.5), look: SOc(73, 61), spots: T, on: () => NIGHT.objs.push(sig), last: 30, cap: 6, pool: ['husk', 'husk', 'ludd', 'husk', 'runner', 'warden', 'brute'], why: 'The night mail’s due', did: 'Mail’s in', say: [['ada', 'The mail’s late. It’s been late since 1969, but they’re still turning up for it.'], ['pip', 'Same trick with the lever, if it gets busy.']] },
        { fn: () => { sig.gone = 1; }, at: SOc(53, 56) },
        { at: LB(990, 815), look: LB(1050, 738), waves: [['warden', 'husk', 'husk', 'husk'], ['knight', 'fox', 'fox', 'lamp']], kegs: 1, crate: 'star' },
        { ...ROOF(75.7, 11.2, 102), look: LB(900, 917), scope: { who: 0, path: [LB(832, 998), LB(968, 838)], sp: 1.6, list: ['husk', 'husk', 'runner', 'warden', 'runner', 'husk', 'fox', 'fox', 'fox', 'knight', 'runner', 'husk', 'husk', 'runner', 'fox', 'knight'] }, say: ['nana', 'There’s a postman out there who’s been on the same round since I was a girl. See him home.'] },
        { warp: LB(1010, 790), at: LB(960, 850), look: LB(870, 948), folk: 2, waves: [['runner', 'runner', 'runner'], ['warden!', 'husk', 'husk']], crows: 3 },
        { at: LB(880, 940), look: LB(800, 1040), waves: [['monk', 'knight', 'knight'], ['ludd', 'ludd', 'fox', 'fox', 'fox']], kegs: 1, life: 1, crate: 'drum' },
        { at: LB(835, 992), look: LB(765, 1085), boss: ['ludd'], tip: 'Duck the hammer', say: ['ada', 'He checks wheels with that hammer. You are not a wheel. Duck.'] },
        { clock: 1 } ];
    }
  },
  { /* ================= 10 ================= */
    name: 'Westgate', sub: 'Sleaford, 1:30', town: 5, look: 'westgate', wx: 'rain', air: 1, music: 'battle3', boss: 'The Red Lion', down: 'Last orders, Lion', end: '1:40',
    v2: { s: 1.05, hp: 1.9, look: { top: C('#8a1c1c'), sleeve: C('#8a1c1c'), chest: C('#c8902a'), skin: C('#a8502a'), pants: C('#5a1414') }, guard: ['knight!', 'brute!'] },
    at: () => SL(300, 377), clock: () => POST(SL(752, 608), SL(728, 566)),
    steps: () => [
      { at: SL(370, 371), look: SL(470, 356), waves: [['knight', 'husk', 'husk', 'ludd'], ['fox', 'fox', 'runner', 'husk']], say: [['nana', 'Back in Sleaford. I left the immersion on, so I’m not sorry.'], ['kai', 'Three to go.']] },
      { at: SL(480, 354), look: SL(585, 338), folk: 4, waves: [['ludd', 'lamp', 'ludd', 'husk'], ['monk', 'knight', 'runner', 'runner']], crate: 'comet', kegs: 1 },
      { ...ROOF(74.6, 11.2, 121), look: SL(555, 341), scope: { who: 'nana', cart: 1, path: [SL(490, 353), SL(620, 336)], sp: 1.5, list: ['husk', 'husk', 'fox', 'runner', 'ludd', 'runner', 'fox', 'fox', 'knight', 'husk', 'runner', 'runner', 'ludd', 'fox', 'knight', 'annis', 'fox'] }, say: ['nana', 'I’m only nipping back for the trolley. You keep an eye out.'] },
      { warp: SL(560, 341), at: SL(600, 337), look: SL(662, 336), waves: [['annis', 'warden', 'husk', 'husk'], ['brute!', 'fox', 'fox']], jump: ['ludd', 1] },
      { fork: [
        { n: 'Watergate', d: 'Narrow. Crows and captains', steps: [{ at: SL(640, 386), look: SL(545, 398), waves: [['knight!', 'husk'], ['ludd', 'lamp', 'husk', 'husk']], crows: 4, crate: 'star' }] },
        { n: 'Southgate', d: 'Wide open. Hold your ground', steps: [{ at: SL(662, 392), look: SL(680, 468), last: 22, cap: 6, pool: ['runner', 'fox', 'husk', 'runner', 'ludd', 'knight'], why: 'Hold Southgate', crate: 'coil' }] }] },
      { at: SL(664, 400), look: SL(674, 455), mins: 16, life: 1 },
      { at: SL(690, 490), look: SL(735, 580), boss: ['bull'], tip: 'Hit him hard enough and he misses', say: ['nana', 'That’s him off the other pub sign. They never got on.'] },
      { clock: 1 } ]
  },
  { /* ================= 11 ================= */
    name: 'The Navigation', sub: 'Sleaford, 1:40', town: 5, look: 'navig', wx: 'rain', air: .8, music: 'night1', boss: 'The Second Opinion', down: 'Seek a third', end: '1:50',
    v2: { s: 1.05, hp: 1.5, look: { top: C('#d8d4c8'), sleeve: C('#d8d4c8'), robe: C('#c8c4b8'), cape: C('#a8a498'), scarf: C('#7a2020') }, guard: ['hexer!', 'monk!'] },
    at: () => SL(1008, 372), clock: () => POST(SL(950, 392), SL(890, 372)),
    steps() {
      const L = G.lv, B = [[880, 415], [915, 392], [935, 372], [955, 355], [930, 405]].map(q => { const w = SL(...q); return [w[0], Math.max(0, L.ground(w[0], w[1], 1, 3)) + .2, w[1]]; });
      return [
        { at: SL(995, 330), look: SL(970, 268), waves: [['fox', 'fox', 'husk', 'husk'], ['ludd', 'ludd', 'warden', 'husk']], say: ['pip', 'That’s the river. It’s stopped as well. Don’t walk on it.'] },
        { at: SL(960, 264), look: SL(865, 301), folk: 5, waves: [['annis', 'runner', 'annis'], ['knight', 'hexer', 'husk', 'husk']], crate: 'drum', kegs: 1 },
        { path: route(SL(960, 264), [SL(860, 302), SL(770, 336), SL(700, 346), SL(664, 384), SL(668, 432), SL(690, 490), SL(714, 537), SL(740, 588), SL(775, 655), SL(820, 640), SL(870, 610), SL(912, 580), SL(890, 532), SL(860, 500), SL(832, 450)]), sp: 10.4, seat: -.35, cart: 1, back: 1, chase: ['runner', 'fox', 'fox', 'annis', 'runner', 'runner', 'fox', 'fox', 'fox', 'husk', 'runner', 'fox', 'annis', 'runner', 'fox', 'fox', 'runner', 'runner', 'fox', 'fox', 'annis', 'fox', 'runner', 'fox', 'fox', 'runner'], note: ['Trolley!', 'The long way round'], say: [['nana', 'I’ve put new wheels on it. Hold tight!'], ['kai', 'Are they better?'], ['nana', 'They’re faster!']], music: 'night2' },
        { ...ROOF(180.7, 11.2, 206), look: SL(676, 445), scope: { who: 2, path: [SL(664, 392), SL(690, 488)], sp: 1.4, list: ['husk', 'fox', 'fox', 'runner', 'husk', 'husk', 'knight', 'runner', 'fox', 'annis', 'runner', 'husk', 'knight', 'fox', 'fox', 'runner', 'annis', 'husk'] }, music: 'night1', say: ['pip', 'One more for the roof. She’s on Southgate, on her own.'] },
        { warp: SL(822, 418), at: SL(848, 398), look: SL(905, 362), last: 26, cap: 6, pool: ['husk', 'ludd', 'runner', 'fox', 'warden', 'knight', 'monk'], why: 'Nan’s picking the lock', did: 'We’re in', crate: 'ammo', say: ['nana', 'It’s a padlock. I had one like it on my shed.'] },
        { at: SL(866, 388), look: SL(915, 355), waves: [['hexer', 'husk', 'husk', 'lamp'], ['knight!', 'ludd!']], life: 2, crate: 'star' },
        { at: SL(862, 390), look: SL(930, 385), perch: B, spots: B, boss: ['doc', B[4][0], B[4][2], B[4][1]], tip: 'The real one has a light', say: ['pip', 'Another doctor. I think we’re about to get a second opinion.'] },
        { clock: 1 } ];
    }
  },
  { /* ================= 12 ================= */
    name: 'Home', sub: 'Sleaford, 1:50', town: 5, look: 'home', wx: 'leaf', air: .5, music: 'battle5', boss: 'The Tollkeeper', down: 'Paid in full', end: '2:00',
    v2: { s: 1.1, hp: 1.9, look: {}, guard: ['knight!', 'annis!', 'brute!'] },
    at: () => SL(605, 621), clock: () => STAGES[1].clock(),
    steps: () => [
      { at: SL(650, 590), look: SL(705, 545), waves: [['ludd', 'knight', 'lamp', 'monk'], ['runner', 'runner', 'fox', 'fox', 'fox']], say: [['nana', 'Mine’s off Northgate, you know the way. You used to.'], ['kai', 'I know the way, Nan.']] },
      { at: SL(708, 530), look: SL(685, 470), folk: 6, waves: [['annis', 'hexer', 'husk', 'husk'], ['brute!', 'runner', 'runner']], kegs: 2, crate: 'comet' },
      { at: SL(668, 436), look: SL(662, 372), mins: 20, say: ['pip', 'He’s emptying his pockets. Every one of those is somebody’s.'] },
      { at: SL(661, 352), look: SL(660, 280), waves: [['knight', 'knight', 'warden', 'husk', 'husk'], ['annis!', 'ludd!']], crows: 3, crate: 'star', life: 1 },
      { ...ROOF(170.9, 11.2, 21), look: SL(662, 210), scope: { who: 'nana', path: [SL(659, 280), SL(661, 165)], sp: 1.25, list: ['husk', 'runner', 'fox', 'fox', 'knight', 'husk', 'runner', 'annis', 'fox', 'fox', 'ludd', 'runner', 'knight', 'annis', 'runner', 'fox', 'fox', 'husk', 'annis', 'runner', 'fox', 'knight'] }, say: ['nana', 'I can see my front gate. Watch me to the door, would you?'] },
      { warp: SL(660, 128), at: SL(661, 150), look: SL(662, 232), last: 34, cap: 6, pool: ['husk', 'runner', 'ludd', 'fox', 'knight', 'annis', 'warden', 'brute'], why: 'Nan’s finding her keys', did: 'She’s in', crate: 'ammo', say: [['nana', 'They’re in here somewhere. Hold my mints.'], ['kai', 'NAN.']] },
      { at: SL(660, 240), look: SL(664, 325), waves: [['ludd', 'warden', 'lamp', 'knight', 'husk'], ['fox', 'fox', 'fox', 'annis', 'runner', 'runner'], ['brute!', 'monk', 'knight']], kegs: 2, crate: 'coil', life: 2 },
      { at: SL(712, 336), look: SL(716, 282), boss: ['toll', SL(716, 290)[0], SL(716, 290)[1], 0], tip: 'Break the hourglasses', music: 'boss', say: [['toll', 'You have had your hour. This one was mine. I had plans for it.'], ['kai', 'Like what?'], ['toll', '…I was going to have a sit down.']] },
      { clock: 1 } ]
  }
);
/* last stands: numbered from 12 */
const STAND = [
  { stand: 1, name: 'Market Place', sub: 'Sleaford. How long can you last?', town: 5, look: 'mill', wx: 'rain', air: .7, music: 'battle3', boss: '', at: () => SL(735, 328), steps: () => [{ at: SL(712, 336), look: SL(716, 282), endless: 1 }] },
  { stand: 1, name: 'Town Hall', sub: 'Loughborough. How long can you last?', town: 4, look: 'one', wx: 'snow', air: .8, music: 'battle4', boss: '', at: () => LB(712, 560), steps: () => [{ at: LB(704, 588), look: LR(690, 690), endless: 1 }] }
];
/* and what the first hour gained */
const more = (i, fn) => { const S = STAGES[i], f = S.steps; S.steps = function () { return fn(f.call(this)); }; };
const after = (o, test, ...add) => { const k = o.findIndex(test); o.splice(k + 1, 0, ...add); return o; }, before = (o, test, ...add) => { const k = o.findIndex(test); o.splice(k, 0, ...add); return o; };
more(0, o => { o[2].crate = 'buzz'; o[4].waves[2] = ['lamp!', 'runner', 'runner']; after(o, s => s === o[2], { at: SL(812, 772), look: SL(799, 712), last: 20, cap: 3, pool: ['husk', 'husk', 'husk', 'lamp', 'runner'], why: 'Hold the crossing', did: 'Held them!', say: ['pip', 'They’ve got you boxed in. Hold here till they run out.'] }); return before(o, s => s.boss, { at: SL(794, 712), look: SL(772, 655), mins: 12, say: ['pip', 'Look up! Those are the minutes he took. Shoot them and they’re yours again.'] }); });
more(1, o => {
  const chase = o.findIndex(s => s.cart); o.splice(chase, 0, { ...ROOF(201, 11.2, 127.4), look: SL(835, 312), scope: { who: 'nana', cart: 1, gift: 'long', path: [SL(890, 291), SL(785, 332)], sp: 1.3, list: ['husk', 'husk', 'husk', 'runner', 'husk', 'husk', 'runner', 'fox', 'husk', 'runner', 'husk', 'fox', 'husk', 'runner'] }, music: 'night1', say: [['nana', 'I’m on Eastgate with the trolley. There’s one or two about.'], ['pip', 'There’s a rifle up here. Hold, aim, let go. Don’t let them reach her.']] });
  o[chase + 1].warp = o[chase - 1].path[0].slice(0, 2); before(o, s => s.crate === 'comet', { at: SL(712, 336), look: SL(716, 282), waves: [['knight!', 'husk', 'husk'], ['runner', 'fox', 'husk']], kegs: 1 }); return after(o, s => s === o[0], { at: SL(908, 560), look: SL(882, 515), last: 20, cap: 4, pool: ['husk', 'husk', 'runner', 'fox', 'husk'], why: 'Hold Carre Street' });
});
more(2, o => { o.unshift({ ...ROOF(171.3, 11.2, 21), look: SL(662, 205), scope: { who: 0, path: [SL(660, 270), SL(661, 160)], sp: 1.5, list: ['husk', 'runner', 'husk', 'husk', 'runner', 'knight', 'husk', 'runner', 'husk', 'fox', 'knight', 'runner', 'husk'] }, say: ['pip', 'There’s a postman on Northgate. He’s carrying the church keys. Get him here in one piece.'] }); o[1].warp = SL(660, 110); after(o, s => s.crate === 'heart', { at: SL(786, 336), look: SL(735, 330), waves: [['knight!', 'husk', 'runner']], crate: 'long' }); return before(o, s => s.boss, { ...((q) => ({ path: q.path, look: q.look }))(o.find(s => s.boss)), mins: 14 }); });
more(3, o => { after(o, s => s.dim === .86, { at: LB(560, 297), look: LB(655, 324), dim: .86, last: 22, cap: 4, pool: ['husk', 'fox', 'husk', 'runner', 'ludd'], why: 'Wait for the lights', did: 'Someone’s found a fuse' }); return before(o, s => s.boss, { at: LB(985, 5), look: LB(1035, -65), dim: .5, waves: [['annis!', 'husk', 'husk'], ['ludd', 'runner', 'runner']], crate: 'ammo', kegs: 1 }); });
more(4, o => { o[2].waves.push(['ludd!', 'husk', 'husk']); return after(o, s => s.life === 1, { at: HOc(53, 25), look: HOc(66, 24.5), bells: [[61.5, 2.9, 20.4], [62.5, 2.6, 23.3], [62.5, 2.6, 26.2], [61.5, 2.9, 29]].map(q => { const w = HOc(q[0], q[2]); return [w[0], q[1], w[1]]; }), say: [['ada', 'Those four are mine. Play back what they play and the furnace door opens.'], ['ada', 'Get it wrong and everybody hears.']] }); });
more(5, o => { before(o, s => s.boss, { ...ROOF(166, 12.8, 129.4), look: LB(704, 545), scope: { who: 'nana', path: [LB(719, 440), LB(690, 600)], sp: 1.3, list: ['husk', 'ludd', 'runner', 'husk', 'fox', 'fox', 'knight', 'runner', 'annis', 'husk', 'ludd', 'runner', 'fox', 'fox', 'annis', 'husk', 'runner', 'knight'] }, say: [['nana', 'I’m coming to stand with you and I’m not discussing it.'], ['kai', 'Straight across the Market Place. I’ve got you.']] }); o.find(s => s.boss).warp = LB(706, 570); o[2].waves.push(['knight!', 'husk', 'fox', 'fox']); return o; });
