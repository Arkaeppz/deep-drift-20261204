# deep-drift-20261204

[![make.fun · best-space-exploration-game-20261204-1200](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/Arkaeppz/deep-drift-20261204/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/Arkaeppz/deep-drift-20261204/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)

**DEEP DRIFT** — a sector voyage through the Pale Reach, in vanilla JavaScript and
canvas. Ten named bodies on one star map, twelve lanes with their fuel costs printed
beside the lines, and a rim that stays locked until three artifacts are aboard.
Fly the surveyor KESTREL by hand or hand a lane to the autopilot (it charges exactly
the printed price), orbit and scan each world, put the probe lander FIREFLY down on
the landable ones, and write it all into the captain's log and the codex — whose
eight finds change the ship as they come aboard: a fuel scoop in a gas giant's core,
a solar keel grown by a desert, cryo tanks from a moon's ice. The hauler MULE-9
works the docks between them. Everything is seeded (mulberry32, seed 20261204), so
the sector is the same on every visit and every screenshot is reproducible.

## Play

Serve the game folder and open it in a desktop browser:

```
node serve.ts            # then http://localhost:8090
```

- **Star map** — click a body to lay a course; click it again (or press **F**) to
  fly the lane at its printed price, or burn by hand with **W A S D** and drift.
- **Orbit** — **E** runs the scan (once per body: composition, data, and whatever
  the place holds), **L** lands where landing is possible, **R** refuels and
  **T** sells data at a station.
- **Surface** — walk FIREFLY with **A / D**, survey sites with **E**.
- **C** opens the codex anywhere. Watch FUEL, CREDITS, DATA, SUPPLIES and the day
  count in the HUD: run dry away from a dock and the voyage ends adrift.

## Hand in

`main.ts` (Node 22, standard library only) copies `game/` and `screenshots/` to the
output directory and writes `dossier.json` there with the vendored make.fun library
(`vendor/makefun-game.ts`, the kit's own file, unchanged):

```
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

The game is laid out one job per file under `game/src/`: `rng.js` (the seeded
generator), `bodies.js` (the galaxy and its priced lanes), `codex.js` (the eight
finds and their effects), `craft.js` (the three craft), `render.js` (the canvas
kit and the body painters), `hud.js` (the console furniture), `flight.js` (the star
map and the flying), `scan.js` (the orbit scan), `landing.js` (the surface), and
`main.js` (the voyage itself).
