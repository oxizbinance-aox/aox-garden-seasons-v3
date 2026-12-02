// Garden Seasons — the hand-in program (Node 22, standard library only).
// It copies this repository's game/ and screenshots/ beside this file into
// /output (or MAKEFUN_OUTPUT_DIR outside the grader) and writes
// /output/dossier.json with the kit's vendored library, the summary the
// judge reads. Run it twice: both runs must write the same bytes.
//
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The game's own files, exactly as they sit in this repository. Fail fast
// with a plain message when the entry is incomplete, before buildDossier.
if (!existsSync(join(here, 'game', 'index.html'))) {
  console.error('Garden Seasons: game/index.html is missing — nothing to hand in.');
  process.exitCode = 1;
} else {
  mkdirSync(out, { recursive: true });
  cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
}
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The sealed caps from the competition's gate: the dossier text is capped at
// 160 KiB, at most 4 screenshots of 256 KiB each, game/ at most 993 entries
// and 48 MiB in all. buildDossier refuses anything over them.
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  const dossier = buildDossier(out, caps);
  writeFileSync(join(out, 'dossier.json'), dossier);
  const shots = readdirSync(join(out, 'screenshots')).filter((n) => !n.startsWith('.'));
  const gameFiles = readdirSync(join(out, 'game', 'src')).length + 1;
  console.log(`Garden Seasons: dossier written (${dossier.length} bytes) — ${gameFiles} game files, ${shots.length} screenshots — to ${out}/dossier.json`);
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`Garden Seasons: dossier refused — ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
