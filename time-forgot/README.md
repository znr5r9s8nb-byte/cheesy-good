# Time Forgot: win back the hour

An arcade light-gun zombie shooter for iPhone, set in Sleaford and Loughborough. The town walks you through itself. You tap what you want to shoot and duck what you can't.

Play it at `/time-forgot/` on this site. In Safari, use Share, then Add to Home Screen, for full screen.

This is the Night Walk from the original open-town game, grown into a game of its own. The original is untouched in [`../aurabreak`](../aurabreak).

## The story

At midnight the Tollkeeper took the hour between midnight and one. The clocks stopped, and so did the rain, halfway down. Everyone the two towns ever forgot came out to see why. Start six clocks and you win back ten minutes at each.

| | Stage | Set piece | Boss |
|---|---|---|---|
| 12:00 | The Last Train, Sleaford | Station Road and Southgate | The Lamplighter: shoot the lantern when he lifts it |
| 12:10 | Money's Mill, Sleaford | Up the mill, down a wire, and a trolley chase facing backwards | The Black Bull: hit him hard enough and he misses |
| 12:20 | The Spire, Sleaford | Climb St Denys' and fight on the roof | The Plague Doctor: the real one has a light |
| 12:30 | The Rushes, Loughborough | The street lights go out | Black Annis: shoot her out of the air |
| 12:40 | The Foundry, Loughborough | The casting hall | General Ludd: duck the hammer, ring the bell |
| 12:50 | One O'Clock, Loughborough | Shoot the signal and the train comes through | The Tollkeeper: break the hourglasses |

## Controls

- **Tap** to shoot, **hold** to keep firing. Heads drop most of them. Two in the legs and they crawl.
- **Hold Duck** to reload and to dodge. You can only stay down for a couple of seconds.
- On a computer: mouse to shoot, Space to duck, Escape to pause.

Five hits in a row doubles your score, up to times five. Continue as often as you like, but your score goes back to nothing. Three brass clock parts are hidden on each stage, and finding them unlocks things for good.

## The files

Plain JavaScript and WebGL 2. No build step, no libraries, no accounts. Scores are kept on the phone.

| File | What it does |
|---|---|
| `js/stages.js` | The six stages: route, who comes, light and weather |
| `js/night.js` | The walk: camera, shooting, ducking, scoring, the clocks |
| `js/foes.js` | Crows, thrown things and the six bosses |
| `js/story.js` | The scenes and what people say on the way |
| `js/ui.js`, `js/main.js` | Screens, saving, touches and the frame loop |
| `js/base.js` | Stand-ins for the parts of the original game left out |
| everything else in `js/` | The shared engine, zombies and the two street maps, from the original game |

## True and not true

The streets are traced from OpenStreetMap (© OpenStreetMap contributors), with distances squeezed. Shop names are invented and nobody in the game is a real person. The street clock on Southgate, the clock on All Saints and the works clock in the foundry are made up. The Carillon in Loughborough is a war memorial, and no stage goes near it.
