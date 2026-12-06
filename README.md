# deep-drift-20261204

[![make.fun · best-space-exploration-game-20261204-1200](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/Arkaeppz/deep-drift-20261204/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)
[![reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/Arkaeppz/deep-drift-20261204/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200?utm_source=github&utm_medium=readme&utm_campaign=best-space-exploration-game-20261204-1200)

**DEEP DRIFT** — a sector voyage in vanilla JavaScript and canvas. Thirty named
bodies on one star map — banded and ringed gas giants, a comet on a 412-year
return, volcanic worlds, jungle worlds — joined by forty-six fuel-priced lanes
with their costs printed beside the lines, spread across four sectors: the
Emberward, the Pale Reach, the Gloam, and the Far Rim. The voyage is the Beacon
Chain quest: light the five relay beacons in order and the Rim Gate at the edge
of the Far Rim opens. Fly the surveyor KESTREL by hand or hand a lane to the
autopilot (it charges exactly the printed price), orbit and scan each world, put
the probe lander FIREFLY down on the landable ones, and write it all into the
captain's log and the codex — whose fourteen finds change the ship as they come
aboard: a fuel scoop in a gas giant's core, a solar keel grown by a desert, cryo
tanks from a moon's ice. The haulers MULE-9, MULE-4 and MULE-7 work the lanes
between them. The HUD and the objective strip under it carry the voyage's
progression on every screen — FUEL, CREDITS, SURVEY DATA, SECTOR SURVEY 68%,
FINDS 9/14 · BEACONS 3/5 · WORLDS 21/30, the current numbered OBJECTIVE, and the
DAY with SUPPLIES. Everything is seeded (mulberry32, seed 20261204), so the
sector is the same on every visit and every screenshot is reproducible.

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
- **Surface** — walk FIREFLY with **A / D**, survey sites with **E** (the title card
  tracks them: SITES n/3, with a progress segment per site).
- **C** opens the codex anywhere. Watch FUEL, CREDITS, DATA, SURVEY, SUPPLIES and
  the day count in the HUD, and the OBJECTIVE strip beneath it: run dry away from
  a dock and the voyage ends adrift.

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

## Build notes — v3 · The Beacon Chain

What v3 changed versus v2:

- **Content scale** — the sector grew from 16 to **30 named bodies**, the lane
  network from 19 to **46 fuel-priced lanes**, and the codex from 8 to **14
  finds**, each still changing how the KESTREL flies as it comes aboard.
- **Sectors** — the map is now organised into four named sectors (the Emberward,
  the Pale Reach, the Gloam, and the Far Rim), each with its own tint, label and
  character, from the safe inner systems to the gated rim.
- **The Beacon Chain quest** — five relay beacons (on TALO FIELDS, VESK PRIME,
  KHARIS, VESK HOLLOW and THRESHOLD) light in order along a highlighted route;
  lighting them is what opens the Rim Gate into the Far Rim. The cover map plots
  the active route — SORN → KHARIS → VESK PRIME → VESK HOLLOW, 3 legs, 74 fuel —
  and the beacon strip tracks the chain in every scene.
- **Progression everywhere** — every scene carries the same voyage figures in
  the HUD and objective strip: FINDS 9/14 · BEACONS 3/5 · WORLDS 21/30, SECTOR
  SURVEY 68%, DAY 27 with SUPPLIES 41, and the current numbered objective
  (OBJECTIVE 7 — Beacon 4 on VESK HOLLOW).

Verification: the game is seeded (mulberry32, seed 20261204) and deterministic —
the four screenshots (`screenshots/1-cover.jpg` through `4-codex.jpg`) reproduce
byte-for-byte from the same seed and fixed phase, and every file under
`game/src/` passes `node --check` clean.
