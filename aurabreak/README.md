# Aurabreak

A first-person survival shooter drawn like a 90s TV anime. Hold out against rounds of sleepwalking Husks, spend points on doors, weapons and tea, and beat three bosses. No gore: a Husk you defeat bursts into light and wakes up.

Built for iPhone 16 and later (iOS 18+, Safari). It also runs on desktop browsers with WebGL 2.

![Kai powering up](icon.png)

## Playing it on an iPhone

1. Open the game's page in Safari.
2. Tap Share, then **Add to Home Screen**. It then opens full screen, and works without a signal after the first visit.
3. Turn the phone sideways. If rotation lock is on, the game turns itself; just turn the phone.

| | Touch | Keyboard and mouse | Controller |
|---|---|---|---|
| Move | Left thumb | WASD | Left stick |
| Look | Right thumb | Mouse | Right stick |
| Fire | Orange button (drag it to aim) | Left click | RT |
| Aim | Crosshair button | Right click | LT |
| Dash | Arrow button | Space | A |
| Reload | Circular arrow | R | X |
| Swap weapon | Tap the ammo card | Q or wheel | Y |
| Buy, open, repair | Yellow prompt | E | X |
| Nova Beam | Flame button | F | RB |

## What's in it

- **Story:** three chapters, each five rounds and a boss. Every scene can be skipped with one tap, or all of them turned off in Settings.
- **Endless:** the same three arenas with no final round. A boss arrives every eighth round.
- **Focus:** hits build it, misses drain it. At five pips headshots hit harder.
- **Perfect dodge:** dash through an attack to slow time.
- Progress and the current run save on the phone at the start of each round.

## Code

Plain JavaScript and WebGL 2. No libraries, no build step, no image or audio files apart from the icon: characters, levels, faces, sound and music are all generated in code.

| File | What it does |
|---|---|
| `js/core.js` | Maths, geometry builder, cel-shading and ink-line renderer |
| `js/actors.js` | Characters, weapons, props, poses, drawn textures |
| `js/levels.js` | Floor plans, scenery, path-finding, bullet tests |
| `js/audio.js` | Synthesised sound effects and music |
| `js/game.js` | Player, weapons, enemies, bosses, rounds. Balance numbers are at the top |
| `js/story.js` | Dialogue and camera shots |
| `js/ui.js`, `js/main.js` | Menus, saving, touch input, frame loop |

To run it locally, serve this folder with any web server, for example `python3 -m http.server`.
