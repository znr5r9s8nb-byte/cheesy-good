/* Time Forgot – everything that makes a run worth more than the last one:
   the pick-one-of-three upgrade after each round, rank and unlocks, contracts, and the "next goal" finder.
   Nothing here expires, resets daily or costs money. */
'use strict';

/* ---------- round upgrades. r: 0 common, 1 rare, 2 epic ---------- */
const CARD = {
  dmg: { r: 0, n: 'Heavy Rounds', d: '+15% damage' }, rate: { r: 0, n: 'Hair Trigger', d: '+12% fire rate' }, mag: { r: 0, n: 'Deep Mags', d: '+25% magazine size' }, rel: { r: 0, n: 'Fast Hands', d: '+25% reload speed' },
  head: { r: 0, n: 'Skull Splitter', d: '+35% headshot damage' }, hp: { r: 0, n: 'Thick Skin', d: '+25 health' }, spd: { r: 0, n: 'Light Feet', d: '+8% movement speed' }, pts: { r: 0, n: 'Blood Money', d: '+15% points earned' },
  leech: { r: 1, n: 'Bloodthirst', d: 'Every kill heals you' }, boom: { r: 1, n: 'Volatile', d: 'Some kills explode' }, zap: { r: 1, n: 'Live Current', d: 'Headshots arc to nearby zombies' }, slow: { r: 1, n: 'Hamstring', d: 'Hits slow zombies down' }, ammo: { r: 1, n: 'Scavenger', d: 'Headshots put 2 bullets back' }, luck: { r: 1, n: 'Fortune', d: 'Power-ups drop more often' }, dodge: { r: 1, n: 'Shoulder Charge', d: 'Dodging knocks zombies flying' },
  slot: { r: 2, n: 'Third Holster', d: 'Carry a third weapon', once: 1 }, triple: { r: 2, n: 'Triple Tap', d: 'Every fifth shot hits triple' }, life: { r: 2, n: 'Not Yet', d: 'One extra life' }, long: { r: 2, n: 'Frenzy', d: 'Power-ups last twice as long', once: 1 }
};
const RAR = ['Common', 'Rare', 'Epic'];
const U = k => P.up && P.up[k] || 0;
function deal(n) {
  const out = [], luck = Math.min(.1, G.round * .008); while (out.length < n) { const x = Math.random(), r = x < .09 + luck ? 2 : x < .4 + luck * 2 ? 1 : 0, pool = Object.keys(CARD).filter(k => CARD[k].r === r && !out.includes(k) && !(CARD[k].once && U(k)) && !(k === 'life' && P.perks.phoenix)); if (pool.length) out.push(pick(pool)); }
  return out;
}
function takeCard(k) { P.up[k] = U(k) + 1; if (k === 'hp') { P.max += 25; P.hp = P.max; } if (k === 'slot') P.slots = 3; if (k === 'life') { P.perks.phoenix = 1; UI.perks(); } if (k === 'mag') for (const w of P.guns) w.mag = gstat(w).mag; }

/* ---------- rank ---------- */
const FINISH = ['Factory', 'Arterial', 'Bone', 'Toxic', 'Gold', 'Void'];
const RANKS = { 2: { f: 1 }, 3: { pts: 250, t: 'Start with 250 more points' }, 4: { g: 'buzz' }, 5: { f: 2 }, 6: { hp: 25, t: 'Start with 25 more health' }, 7: { g: 'drum' }, 8: { f: 3 }, 9: { pts: 500, t: 'Start with 500 more points' }, 10: { g: 'comet' }, 11: { f: 4 }, 12: { life: 1, t: 'Start with Second Life' }, 13: { card: 1, t: 'Choose from four upgrades, not three' }, 14: { g: 'long' }, 15: { f: 5 } };
const rankText = r => { const q = RANKS[r]; return !q ? 'Start with 50 more points' : q.f ? FINISH[q.f] + ' weapon finish' : q.g ? 'Start with the ' + GUN[q.g].n : q.t; };
const need = r => 400 + 200 * (r - 1);
function rankOf(xp) { let r = 1; while (xp >= need(r)) { xp -= need(r); r++; } return { r, at: xp, of: need(r) }; }
const myRank = () => rankOf(SAVE.d.xp).r;
const perk = k => { let n = 0; const r = myRank(); for (const q in RANKS) if (+q <= r && RANKS[q][k]) n += RANKS[q][k]; return n + (k === 'pts' ? Math.min(1000, Math.max(0, r - 15) * 50) : 0); };
const unlocked = (k, v) => !v || v === 'pop' || Object.keys(RANKS).some(q => +q <= myRank() && RANKS[q][k] === v);
function addXp(n) { const a = myRank(); SAVE.d.xp += n | 0; G.xp = (G.xp || 0) + (n | 0); const b = myRank(); if (b > a) { G.ups = (G.ups || []); for (let r = a + 1; r <= b; r++) G.ups.push(r); UI.reward('Rank ' + b, rankText(b)); A.play('prize'); } }

/* ---------- contracts: three at a time, each stays until it is done ---------- */
const CON = [['head', 25, 'Get 25 headshots', 300], ['head', 80, 'Get 80 headshots', 700], ['kill', 100, 'Put down 100 zombies', 350], ['kill', 300, 'Put down 300 zombies', 800], ['door', 6, 'Open 6 doors', 300], ['repair', 20, 'Repair 20 window boards', 250], ['box', 4, 'Spin the tombola 4 times', 350], ['perk', 3, 'Buy 3 perks', 400], ['boss', 1, 'Beat a boss', 600], ['drop', 6, 'Grab 6 power-ups', 300], ['round', 8, 'Reach round 8 in Endless', 600], ['round', 12, 'Reach round 12 in Endless', 1000], ['spend', 10000, 'Spend 10,000 points', 450], ['clean', 2, 'Clear 2 rounds without being hit', 500], ['drum', 30, 'Put down 30 zombies with the War Drum', 400], ['buzz', 60, 'Put down 60 zombies with the Hornet', 400], ['comet', 60, 'Put down 60 zombies with the Black Comet', 400], ['forge', 1, 'Forge a weapon', 500], ['streak', 3, 'Hit a streak of 7 kills, 3 times', 450], ['coal', 20, 'Find 20 sacks of coal', 300], ['folk', 3, 'Free 3 townsfolk', 500], ['chest', 6, 'Open 6 chests', 350], ['stomp', 10, 'Stomp on 10 zombies', 400], ['trolley', 8, 'Run down 8 zombies with a trolley', 400]];
function fillCon() { const c = SAVE.d.con; while (c.length < 3) { const i = Math.random() * CON.length | 0; if (c.some(q => CON[q.i][0] === CON[i][0]) || i === SAVE.d.lastCon) continue; c.push({ i, v: 0 }); } }
function tally(k, n = 1) { if (G.mode === 'title') return; for (const q of SAVE.d.con) { const c = CON[q.i]; if (c[0] !== k || q.v >= c[1]) continue; q.v = k === 'round' ? Math.max(q.v, n) : q.v + n; if (q.v >= c[1]) { UI.reward('Contract done', c[2] + '. +' + c[3] + ' XP'); A.play('prize'); addXp(c[3]); G.conDone = (G.conDone || []).concat(q.i); SAVE.d.lastCon = q.i; } } if (SAVE.d.con.some(q => q.v >= CON[q.i][1])) { SAVE.d.con = SAVE.d.con.filter(q => q.v < CON[q.i][1]); fillCon(); } }

/* ---------- what should I do next? One goal at a time, with a marker in the world ---------- */
function doorTo(tx, tz) { /* first closed door on the shortest route */
  const L = G.lv, W = L.W, from = new Int32Array(W * L.H).fill(-1), s = L.cell(P.x, P.z), q = [s]; from[s] = s; const near = i => { const x = (i % W - OFF + .5) * CS, z = ((i / W | 0) - OFF + .5) * CS; return Math.hypot(x - tx, z - tz) < 2.9; };
  for (let h = 0; h < q.length; h++) { const i = q[h]; if (near(i)) { let d = null, j = i; while (j !== s) { if (L.k[j] === K.DOOR && !L.doors[L.did[j]].opening) d = L.doors[L.did[j]]; j = from[j]; } return d; } for (const o of [1, -1, W, -W]) { const j = i + o; if (from[j] < 0 && (L.k[j] === K.FLOOR || L.k[j] === K.DOOR)) { from[j] = i; q.push(j); } } } return null;
}
function findGoal() {
  if (G.open) return OPEN.goal();
  const L = G.lv, prop = t => L.props.find(p => p.type === t), via = (o, t, cost, y = 1.9) => { const d = doorTo(o.x, o.z); return d ? { t: 'Open ' + (G.lv.def.real ? '' : 'the ') + d.name, cost: d.cost, x: d.x, z: d.z, y: 2.2 } : { t, cost, x: o.x, z: o.z, y }; };
  if (P.guns.every(w => w.id === 'pop')) { const g = L.guns.filter(q => !doorTo(q.x, q.z) && GUN[q.w].cost <= 1600).sort((a, b) => GUN[a.w].cost - GUN[b.w].cost)[0]; if (g) return { t: 'Buy the ' + GUN[g.w].n, cost: GUN[g.w].cost, x: g.x, z: g.z, y: 1.9 }; }
  if (!L.power) return via(prop('gen'), 'Turn on the power', 0, 2.4);
  if (!P.perks.oolong) return via(prop('oolong'), 'Get ' + PERK.oolong.n, PERK.oolong.cost, 2.4);
  if (!P.guns.some(w => w.up)) return via(prop('forge'), 'Forge your weapon', 4000, 2.6);
  for (const k of ['matcha', 'double', 'chai']) if (!P.perks[k]) return via(prop(k), 'Get ' + PERK[k].n, PERK[k].cost, 2.4);
  if (P.guns.some(w => !w.up)) return via(prop('forge'), 'Forge your other weapon', 4000, 2.6); return via(prop('gacha'), 'Try the tombola', 950, 2.6);
}
