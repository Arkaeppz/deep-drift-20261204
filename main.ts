// DEEP DRIFT — hand-in program (Node 22, standard library only).
//
// The game itself is the static site in game/ (open game/index.html in a browser and
// play; it loads nothing from the network). This program hands the entry in: it copies
// game/ and screenshots/ into the output directory and writes dossier.json there with
// the vendored make.fun library (vendor/makefun-game.ts — the kit's own file, kept
// unchanged, because the gate rebuilds the dossier with the same library and compares
// the bytes). Everything written is a pure function of this repository's files, so two
// runs produce identical bytes.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const repoRoot = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The gate's own budgets for this bounty: how much dossier text the judge view keeps,
// how many screenshots and of what size, and the game tree's file, byte and path caps.
const GATE_CAPS: DossierCaps = {
  text_max_bytes: 163_840,
  screenshots: { max: 4, max_bytes: 262_144 },
  game_max_files: 993,
  game_max_bytes: 50_331_648,
  game_path_max_bytes: 1_000,
};

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoRoot, 'game'), join(outputDir, 'game'), { recursive: true });
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoRoot, 'screenshots'))) {
  cpSync(join(repoRoot, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
}

try {
  const dossier = buildDossier(outputDir, GATE_CAPS);
  writeFileSync(join(outputDir, 'dossier.json'), dossier);
  console.log(`deep-drift: dossier.json written (${dossier.length} bytes)`);
} catch (err) {
  if (err instanceof DossierError) {
    // The library names the file and the cap it broke; print it and fail the run so a
    // local run shows the refusal before anything is submitted.
    console.error(`deep-drift: the dossier library refused this entry: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
