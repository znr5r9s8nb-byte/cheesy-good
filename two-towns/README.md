# Time Forgot: Two Towns

An open-world adventure for iPhone, set in Sleaford and Loughborough. Both towns stopped at eleven o'clock. Do jobs for the people who live there and the clocks move on, five minutes at a time, until it is finally noon.

Play it at `/two-towns/` on this site. In Safari, use Share, then Add to Home Screen, for full screen.

It has nothing to shoot. The zombie shooter is separate, in [`../time-forgot`](../time-forgot), and the first open-town game is untouched in [`../aurabreak`](../aurabreak).

## What there is to do

- **24 jobs**, twelve in each town: a milk round, hide and seek, a runaway dog, sheep in the castle, ducks to shoo, a tune to play back, balloons, boat hopping, trolley dashes and a flag for the top of the maltings. Each one wakes more people up and brings the colour back.
- **A train you drive.** Push up to go, pull back to brake, and stop level with the light. Tap to whistle sheep off the line. Or skip the ride.
- **Night.** The forgotten wander the streets. Face them with the lantern and they go home. It can be switched off.
- **Things to find.** Bronze roundels with a bit of real history, chests, and pennies on the streets and roofs. Wick, the lantern in each Market Place, swaps pennies for an umbrella to glide with, quicker shoes and more.
- **Buses.** Tap the round map to jump across town.

Progress is kept on the phone it was played on.

## Controls

Left thumb walks, right thumb looks, and a tap on the right side jumps (tap again in the air). You climb, vault and jump gaps by yourself. The gold button does whatever is in front of you. A keyboard or a game controller works too.

## What is real

The streets are traced from OpenStreetMap (© OpenStreetMap contributors) and squeezed to about half size. The landmarks are real places. The people are jobs, not real people, and the shop names are made up.

The railway is a shortcut. The real journey goes by way of Grantham and Nottingham and needs a change of train. The stations here are in the right order, but the distances are not real. The bell foundry, the Great Central station, Cogglesford Mill and the Bass Maltings are all closer in than they should be. Loughborough's Carillon is a war memorial, so nothing in the game happens there.

## How it is put together

Plain JavaScript and WebGL 2, with no libraries and no build step. The engine files (`core`, `actors`, `levels`, `game`, `move`, `town`, `lboro`, `open`) come from `../aurabreak`. This game's own files:

| File | What it holds |
|---|---|
| `sleaford.js`, `boro.js`, `places.js` | the two maps |
| `line.js` | the railway and the drive |
| `missions.js` | the jobs, the shop and what people say |
| `world.js` | people, day and night, jobs, travel, saving |
| `draw.js`, `ui.js` | the picture and the screens |
| `base.js` | new objects, sounds, tunes, and stand-ins for parts of the engine this game leaves out |
