// SALT MIRROR — Submit ke-7 entry program for best-arcade-game-20261201-2000.
// My job here is the hand-in, nothing else: take the finished game in game/ and the four
// screenshots in screenshots/, copy both into the output folder the grader reads, and ask
// the kit's vendored library to summarise them into dossier.json for the judge. The game
// itself is plain static files; this program never touches gameplay. Locally I run it as
// `MAKEFUN_OUTPUT_DIR=out node main.ts` and compare two runs byte for byte.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const ENTRY = {
  title: 'SALT MIRROR',
  submitLabel: 'Submit ke-7',
  competition: 'best-arcade-game-20261201-2000',
  hook: 'parry-only arena — 120ms perfect window pays x2, chain to x8, 6 bolt kinds, boss every 5 waves',
};

const repoDir = fileURLToPath(new URL('.', import.meta.url));
const outputDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

console.log(`${ENTRY.title} · ${ENTRY.submitLabel} · ${ENTRY.competition}`);
console.log(`hook: ${ENTRY.hook}`);
console.log(`handing in game/ + screenshots/ -> ${outputDir}`);

mkdirSync(outputDir, { recursive: true });
cpSync(join(repoDir, 'game'), join(outputDir, 'game'), { recursive: true });
mkdirSync(join(outputDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoDir, 'screenshots'))) {
  cpSync(join(repoDir, 'screenshots'), join(outputDir, 'screenshots'), { recursive: true });
}

// The scorer's caps, mirrored so a local run refuses exactly what the grader would refuse.
const scorerCaps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossierBytes = buildDossier(outputDir, scorerCaps);
  writeFileSync(join(outputDir, 'dossier.json'), dossierBytes);
  console.log(`dossier.json written: ${Buffer.byteLength(dossierBytes)} bytes`);
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: dossier refused — ${err.message}`);
  console.error('fix the named cap locally, then run again; the grader keeps its own run hidden.');
  process.exitCode = 1;
}
