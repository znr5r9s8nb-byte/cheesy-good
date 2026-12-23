/* Time Forgot – what makes each town's games its own. Both towns have the same games: Explore (with the taxi), Night Walk,
   Story and Endless. Sleaford's places are set down in sleaford.js; Loughborough's are here, as points on the street
   trace in boro.js. Townsfolk are jobs, not people. The Carillon is a war memorial: nothing in the games is put there. */
'use strict';
const PLACE = {
  is4: () => G.lvi === 4,
  get t() { return this.is4() ? this.boro : this.sleaford; },
  sleaford: { name: 'Sleaford', key: '', night: 5, brook: 'the Slea', boss: 'brack', bossName: 'The Black Bull', down: 'The Bull is down', bellUp: 'Up on the church roof', rnd: 0, race: 0 },
  boro: { name: 'Loughborough', key: '4', night: 7, brook: 'Wood Brook', boss: 'ludd', bossName: 'General Ludd', down: 'General Ludd is down', bellUp: 'Up on the Town Hall roof', rnd: 100, race: 10 },

  /* ---- Loughborough: the eighteen roundels ---- */
  RND: [['The Market Place', 'The town had its market charter in 1221. Traders still set up here on Thursdays and Saturdays.', 735, 575], ['The Town Hall', 'Built in 1855 as a corn exchange and ballroom. It became the town hall in 1890.', 620, 735], ['The Sock Man', 'Shona Kinloch’s bronze, unveiled in 1998, is a nod to the town’s hosiery trade.', 700, 470], ['The Town Hall clock', 'It was not there at first. It was given to the town in 1879.', 750, 700], ['All Saints', 'The parish church. Much of what you see dates from the 1300s.', 1010, -160], ['The bell foundry', 'Taylor’s cast Great Paul, the great bell of St Paul’s Cathedral, here in 1881.', 1190, 440], ['Charnwood Museum', 'Now a museum. It began as the town’s swimming baths.', 110, 860], ['Queen’s Park', 'The Victorians’ park, with the museum in one corner.', 260, 1040], ['Great Central', 'The line opened in 1899. Steam trains still run from the town.', 1120, 990], ['The first railway', 'Trains reached Loughborough in 1840.', 1000, 910], ['The canal', 'Loughborough’s canal opened in 1778.', 330, 100], ['Framework knitters', 'From the late 1600s, people here knitted stockings on frames in their own homes.', 420, 525], ['The theatre', 'The town had a purpose-built theatre by 1771.', 560, 390], ['A borough', 'Loughborough became a borough in 1888.', 720, 250], ['The Luddites', 'In 1816 machine breakers wrecked Heathcoat’s lace mill here.', 200, -60], ['The November fair', 'Every November the fair fills the middle of town.', 660, 540], ['Ladybird books', 'The little hardbacks were made in Loughborough.', 870, 500], ['The fire', 'The Town Hall was badly damaged by fire in 1972.', 760, 780]],
  WHO: { post: ['The Postie', 'Sells ammo, and refills you every dawn', [300, 320], [740, 600]], baker: ['The Baker', 'You heal twice as fast in Wick’s light. Sells pies', [690, 130], [640, 600]], lolly: ['The Lollipop Lady', 'Holds up her sign at night. Zombies near Wick have to stop', [900, 930], [745, 660]], butcher: ['The Butcher', 'Throws cleavers at anything that gets near Wick', [260, 440], [640, 660]], smith: ['The Bell Founder', 'Opens the weapon forge', [1170, 520], [735, 540]], bell: ['The Bellringer', 'Rings All Saints’ once a night, when Wick is in trouble', [690, 735], [645, 545]], ticket: ['The Station Master', 'Fines the dead. Every kill pays 20% more', [1150, 1030], [720, 690]], brew: ['The Brewer', 'You hit a quarter harder in Wick’s light', [1000, 660], [660, 700]] },
  RACE: [['Round the market', [760, 600], [70, 50], [[760, 470], [720, 330], [620, 318], [480, 275], [420, 310], [560, 385], [720, 400], [735, 500], [690, 640]]], ['Down to the station', [640, 600], [105, 76], [[668, 700], [620, 800], [610, 920], [700, 1000], [900, 960], [1056, 730], [940, 590], [840, 450], [735, 430], [700, 560]]]],
  COAL: [[700, 620], [720, 450], [700, 550], [720, 400], [640, 390], [560, 385], [700, 325], [540, 295], [480, 275], [400, 190], [345, 120], [290, 30], [420, 310], [310, 325], [230, 330], [705, 230], [680, 120], [700, 20], [780, 170], [860, 105], [930, 40], [840, 430], [950, 350], [1060, 275], [1140, 222], [840, 450], [940, 590], [1000, 660], [590, 620], [520, 590], [380, 520], [290, 470], [180, 420], [625, 730], [630, 860], [575, 1010], [540, 1090], [960, 850], [860, 960], [770, 1080], [420, 815], [200, 765], [470, 916], [300, 1040]],
  CHEST: [[775, 360], [620, 660], [230, 330], [-10, 700], [1300, 590], [700, 1180], [90, 1055], [250, -40], [990, 0], [1300, 110], [900, 910], [420, 975], [1040, -70], [500, 640], [870, 650], [180, 140]],
  TAXI: [['the Market Place', 700, 560], ['the Town Hall', 640, 700], ['Queen’s Park', 320, 960], ['The Rushes', 345, 120], ['Derby Square', 310, 325], ['Biggin Street', 680, 120], ['All Saints', 1000, -100], ['Baxter Gate', 1060, 275], ['High Street', 940, 590], ['Market Street', 290, 470], ['Ashby Square', 420, 815], ['Woodgate', 960, 850], ['the station', 930, 960], ['the foundry', 1056, 730]],
  TROL: [[735, 600], [480, 275], [705, 230], [950, 350], [940, 590], [520, 590], [620, 800], [860, 960]],

  /* put Loughborough's people and things on reachable ground, once its map is built */
  lay(L, B) {
    const seen = B.seen, S = ([x, y]) => B.snap(L, ...B.F(x, y), seen), th = L.houses.find(h => h.kind === 'thall'), mk = B.c(...B.MARKET);
    const FOLK = OPEN.SL.FOLK.map(f => { const [n, d, at, st] = this.WHO[f.id]; return { ...f, n, d, at: S(at), st: S(st), up: 0, L: null, pz: {} }; }), bell = FOLK.find(f => f.id === 'bell'); bell.at = [(th.x0 + th.x1) / 4 | 0, (th.z0 + th.z1) / 4 | 0]; bell.up = 1;
    L.town = { FOLK, RND: this.RND.map(([n, t, x, y]) => [n, t, ...S([x, y]), 0]), RACE: this.RACE.map(([n, at, t, p]) => ({ n, at: S(at), t, p: p.map(S) })), COAL: this.COAL.map(S), CHEST: this.CHEST.map(S), TROL: this.TROL.map(S), TAXI: this.TAXI.map(([n, x, y]) => [n, ...S([x, y])]), W: { x: mk[0] * 2 + 1, z: mk[1] * 2 + 1 }, seen };
  },
  /* the Night Walk: down Woodgate and the High Street, a choice at the Market Place, round by Baxter Gate, and back */
  walk() {
    const C2 = (x, y) => BORO.snap(G.lv, ...BORO.F(x, y), OPEN.seen), S = (at, look, waves, o = {}) => ({ at: C2(...at), look: C2(...look), waves, ...o });
    return [
      { act: 'Woodgate' },
      S([1030, 760], [940, 590], [['husk', 'husk'], ['husk', 'husk', 'husk']]),
      S([940, 590], [840, 450], [['husk', 'runner', 'husk'], ['husk', 'husk', 'monk']], { folk: 0, crate: 'buzz' }),
      S([760, 430], [700, 380], [['husk', 'husk', 'ludd'], ['runner', 'husk', 'runner'], ['brute', 'husk', 'husk']], { folk: 1 }),
      { fork: [
        { n: 'The Rushes', d: 'Narrow and quick. Runners', steps: [S([700, 325], [540, 295], [['runner', 'runner'], ['husk', 'runner', 'runner', 'husk']], { folk: 2 }), S([480, 275], [345, 120], [['monk', 'husk', 'husk'], ['ludd', 'runner', 'runner']], { crate: 'drum' })] },
        { n: 'Church Gate', d: 'Towards All Saints. Things that throw', steps: [S([715, 300], [760, 190], [['husk', 'husk', 'husk'], ['hexer', 'husk', 'husk']], { folk: 3 }), S([780, 170], [930, 40], [['husk', 'husk', 'husk', 'husk'], ['ludd', 'hexer', 'husk']], { crate: 'drum' })] }] },
      { act: 'Baxter Gate' },
      S([735, 430], [950, 350], [['husk', 'runner', 'husk'], ['monk', 'monk', 'husk']]),
      S([950, 350], [1140, 222], [['ludd', 'husk', 'runner'], ['hexer', 'runner', 'runner'], ['brute', 'monk']], { folk: 4, crate: 'buzz' }),
      S([590, 620], [380, 520], [['runner', 'husk', 'runner'], ['ludd', 'husk', 'husk', 'monk']], { crate: 'buzz' }),
      S([625, 730], [620, 920], [['husk', 'hexer', 'husk'], ['ludd', 'runner', 'runner'], ['brute', 'husk']], { folk: 5 }),
      S([840, 450], [1000, 660], [['husk', 'husk', 'runner', 'runner'], ['ludd', 'ludd', 'monk']], { folk: 6, crate: 'heart' }),
      S([720, 440], [720, 330], [['runner', 'husk', 'husk', 'runner'], ['ludd', 'monk', 'hexer'], ['brute', 'husk', 'husk']], { folk: 7, crate: 'drum' }),
      { act: 'General Ludd' },
      S([720, 500], [690, 640], [], { boss: 1 })
    ];
  }
};
OPEN.SL = { RND: OPEN.RND, FOLK: OPEN.FOLK };
/* whichever town is standing, its own places are the ones in play */
OPEN.load = function (L) { const t = L.town; if (!t) return; const { TAXI: stops, ...o } = t; Object.assign(this, o); TAXI.STOPS = stops; };
