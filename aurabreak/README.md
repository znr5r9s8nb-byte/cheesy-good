# Aurabreak

A first-person survival shooter drawn like a late-night 90s anime, set in two English market towns where the market never closed. Hold out against rounds of the dead from every century, spend points on doors, weapons and tea, and beat the boss of each town. Hits leave wounds, spray and stains; **Settings > Blood** turns all of that off.

Built for iPhone 16 and later (iOS 18+, Safari). It also runs on desktop browsers with WebGL 2.

![Kai powering up](icon.png)

## Playing it on an iPhone

1. Open the game's page in Safari.
2. Tap Share, then **Add to Home Screen**. It then opens full screen, and works without a signal after the first visit.
3. Turn the phone sideways. If rotation lock is on, the game turns itself; just turn the phone.

| | Touch | Keyboard and mouse | Controller |
|---|---|---|---|
| Move | Left thumb | WASD | Left stick |
| Aim | Right thumb, anywhere on the right | Mouse, right click to zoom | Right stick, LT |
| Fire | Automatic when you are on target | Left click | RT |
| Reload | Automatic, or tap the ammo card with one weapon | R | X |
| Swap weapon | Tap the ammo card | Q or wheel | Y |
| Dodge | Dodge button on the left | Space | A |
| Buy, open | Yellow prompt | E | X |

There are no buttons under the right thumb. If you would rather pull the trigger yourself, **Settings > Firing > Fire button** adds one. Windows repair themselves while you stand next to them, and the blade swings by itself if a Husk reaches you while you reload.

## The loop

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
| `js/lboro.js` | Loughborough, its zombies, General Ludd and the train |
| `js/map.js` | The fading radar |
| `js/progress.js` | Round upgrades, rank, unlocks, contracts and the goal finder |
| `js/story.js` | Dialogue and camera shots |
| `js/ui.js`, `js/main.js` | Menus, saving, touch input, frame loop |

To run it locally, serve this folder with any web server, for example `python3 -m http.server`.

## The towns

Landmarks are modelled from public photographs and listed-building descriptions. Streets are shortened to play well and shop names are invented. No real people appear.

- **Sleaford:** the Market Place under St Denys' Church. Ring the church bell to stun every zombie that hears it.
- **Loughborough:** the Market Place and Town Hall, Queen's Park, the bell foundry, The Rushes and the Great Central station. Pull the signal and a steam train clears the track. The Carillon is a war memorial, so it stands outside the fighting and cannot be damaged.

To add a town, add an entry to `THEME`, `LEVELS` and `HUSK` in a new file shaped like `js/lboro.js`, then list its number in `TOWNS` in `js/game.js`. Three earlier arenas are still in `js/levels.js`, hidden by the same list.
