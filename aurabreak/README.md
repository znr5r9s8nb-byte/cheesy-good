# Time Forgot

A first-person survival shooter drawn like a late-night 90s anime, set in two English market towns where the market never closed. Roam all of central Sleaford by day and keep the last lantern alight by night, or play the story and endless modes against the dead of every century. Hits leave wounds, spray and stains; **Settings > Blood** turns all of that off.

Built for iPhone 16 and later (iOS 18+, Safari). It also runs on desktop browsers with WebGL 2.

![Kai powering up](icon.png)

## Playing it on an iPhone

1. Open the game's page in Safari.
2. Tap Share, then **Add to Home Screen**. It then opens full screen, and works without a signal after the first visit.
3. Turn the phone sideways. If rotation lock is on, the game turns itself; just turn the phone.

| | Touch | Keyboard and mouse | Controller |
|---|---|---|---|
| Move | Left thumb | WASD | Left stick |
| Jump, double jump | Quick tap on the right | Space | A |
| Climb | Push into walls and yellow ladders | Same | Same |
| Aim | Right thumb, anywhere on the right | Mouse, right click to zoom | Right stick, LT |
| Fire | Automatic when you are on target | Left click | RT |
| Reload | Automatic, or tap the ammo card with one weapon | R | X |
| Swap weapon | Tap the ammo card | Q or wheel | Y |
| Dodge | Dodge button on the left | Shift | B |
| Change view | Eye button, top right | V | – |
| Buy, open | Yellow prompt | E | X |

There are no buttons under the right thumb. If you would rather pull the trigger yourself, **Settings > Firing > Fire button** adds one. Windows repair themselves while you stand next to them, and the blade swings by itself if a Husk reaches you while you reload.

## Running about

Auto jump (on by default, in Settings) leaps roof gaps and drops when there is somewhere to land. The camera swings with you when you run at an angle and your right thumb is still. The map shows Wick, your current job and what is close by.

## Menu

Two towns, Sleaford and Loughborough. Each has Explore, Night Walk, Story and Endless rounds; the trolley taxi is started from any trolley in the daytime.

## Trolley Taxi

Against the clock. Drive into a glowing ring to pick someone up, follow the arrow and the chevrons on the road, and every delivery buys more time. Ring colour shows how far they want to go. Left thumb steers (pull back to brake), Boost is on the right, tap to hop.

## Night Walk

A light-gun game, like the arcade ones. The town walks you through itself and you tap what you want to shoot.

- **Tap** a zombie to shoot it. Aim at the head, or shoot the legs to drop it to a knee. **Hold** to keep firing.
- **Duck** (hold) to reload and to dodge thrown things and blows. You can only stay down for a couple of seconds.
- Five hits in a row doubles your score, up to times five. Each street is graded, and the best runs go on the high score table.
- A closing ring means something is about to hit you. Shoot it first.
- **Townsfolk** run across your path with a green "Friend" tag. Don't shoot them.
- **Crates** hold better guns or extra lives. Shoot them open.
- The road forks once, and the Black Bull waits in the Market Place.

## Open Town

The main mode. One big map of central Sleaford, seen from behind or through your own eyes.

- **By day:** find glowing coal and carry it to Wick, the lantern in the Market Place. Free eight trapped townsfolk, open chests, ride shopping trolleys, race parcels over the rooftops, and look for eighteen bronze roundels, each with a true fact about that spot.
- **By night:** the dead come for Wick's light. If it goes out, the run ends. Freed townsfolk help: the Butcher throws cleavers, the Lollipop Lady stops traffic, the Bellringer buys you time.
- **Getting about:** jump, double jump, pull yourself up, climb yellow ladders, bounce on striped awnings, slide down the bunting, and stomp on heads. Every roof can be walked on. Zombies can climb too.
- If you go down, Wick pulls you back, at the cost of some of his light. Your run saves every dawn. Roundels and best times are kept for good, and roundels unlock outfits.

## Story and Endless

1. **Kill** Husks for points. Headshots pay the most.
2. **Spend** points on doors, wall weapons, perks, the tombola and the weapon forge. The goal under your health bar, and its marker, always show the best next buy.
3. **Choose** one upgrade from three after every round. They stack for the whole run.
4. **Rank up.** Every kill and round earns XP towards starting weapons, weapon finishes and bonuses. Three contracts run at a time and stay until you finish them.

Nothing expires, resets daily or costs money.

- **Story:** two chapters, Sleaford then Loughborough, each five rounds and a boss. Every scene can be skipped with one tap, or all of them turned off in Settings.
- **Endless:** the same two towns with no final round. A boss arrives every eighth round, and a different one at round 16.
- **Map:** the round radar turns with you and shows Husks, doors, power-ups and your next goal. It fades out whenever an enemy is behind it.
- **Graphics:** *Auto* starts with everything on (reflections, contact shadows, light shafts, soft shadows) and gives up detail only if the frame rate drops. *Max* and *Smooth* fix it either way. *Ultra* adds light in the air, softer shadows, rain puddles and native resolution, trading only sharpness to hold 60. After a round, Settings shows the detail level and frame rate you are getting.
- Progress and the current run save on the phone at the start of each round.

## Code

Plain JavaScript and WebGL 2. No libraries, no build step, no image or audio files apart from the icon: characters, levels, faces, sound and music are all generated in code.

| File | What it does |
|---|---|
| `js/core.js` | Maths, geometry builder, ink-line renderer with HDR light, reflections, ambient occlusion and light shafts |
| `js/actors.js` | Characters, weapons, props, poses, drawn textures |
| `js/levels.js` | Floor plans, scenery, path-finding, bullet tests |
| `js/audio.js` | Synthesised sound effects and music |
| `js/game.js` | Player, weapons, enemies, bosses, rounds. Balance numbers are at the top |
| `js/town.js` | Sleaford, its zombies, and the street-building tools both towns use |
| `js/lboro.js` | Loughborough's buildings, zombies, General Ludd and the train |
| `js/boro.js` | The Loughborough street map |
| `js/places.js` | Each town's names, townsfolk, pickups, taxi stops and Night Walk route |
| `js/tour.js` | Rounds that move around each town |
| `js/move.js` | Jumping, climbing, bouncing, zip lines and the view from behind |
| `js/rail.js` | The Night Walk: route, camera, tap-to-shoot and the finale |
| `js/taxi.js` | Trolley Taxi: fares, clock, steering and the route arrow |
| `js/open.js` | The Open Town: townsfolk, day and night, climbing zombies |
| `js/sleaford.js` | The central Sleaford map, traced from the real streets |
| `js/map.js` | The fading radar |
| `js/progress.js` | Round upgrades, rank, unlocks, contracts and the goal finder |
| `js/story.js` | Dialogue and camera shots |
| `js/ui.js`, `js/main.js` | Menus, saving, touch input, frame loop |

To run it locally, serve this folder with any web server, for example `python3 -m http.server`.

## The towns

Landmarks are modelled from public photographs and listed-building descriptions. Streets are shortened to play well and shop names are invented. No real people appear.

- **Open Town:** central Sleaford from the station to Northgate and from Westgate to Eastgate, about 350 m square. The street layout is traced from OpenStreetMap (© OpenStreetMap contributors) with distances roughly halved and roads widened. Building heights and materials follow North Kesteven District Council's conservation area appraisal. Shop fronts are invented. Roundel facts come from Wikipedia, Wikivoyage, the Lincolnshire Heritage Explorer and local history sites.
- **Sleaford:** the Market Place under St Denys' Church. Ring the church bell to stun every zombie that hears it.
- **Loughborough:** the town centre from The Rushes to Woodgate and from Queen's Park to Baxter Gate, traced from OpenStreetMap (© OpenStreetMap contributors), turned half round so the Town Hall faces you, squeezed to about two thirds and with wider roads. It has the Market Place, Town Hall, All Saints and Queen's Park. The bell foundry and the Great Central station are really further out and are brought in to the edge of the map. Pull the signal and a steam train clears the track. The Carillon is a war memorial, so it stands railed off, outside the fighting. Story and Endless rounds move from place to place.

To add a town, add an entry to `THEME`, `LEVELS` and `HUSK` in a new file shaped like `js/lboro.js`, then list its number in `TOWNS` in `js/game.js`. Three earlier arenas are still in `js/levels.js`, hidden by the same list.
