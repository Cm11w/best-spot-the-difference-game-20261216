// Ten Minutes Later — The Impossible Dioramas (Node 22, standard library only).
// A spot-the-difference game that inverts the genre's core decision. In every other
// entry, every change is a target; here one change in three is innocent. Across the
// campaign 432 changes are on screen and only 288 of them may be marked: the other
// 144 are natural ten-minute decoys that punish a click and explain themselves, so
// the skill is not finding change, it is judging which change could not have
// happened. Every one of
// 24 living, fully illustrated dioramas is shown at its start minute and again ten
// minutes later. Six changes per diorama are natural — the sun or moon crosses the
// sky, shadows lengthen, the clock ticks, clouds and birds drift, water and weather
// shift, window light warms — and those 144 decoys punish a click with an explanation.
// Twelve changes per diorama are impossible, one from each of 12 taxonomy classes
// (VANISHED, APPEARED, REPAINTED, MOVED, RESIZED, MIRRORED, RELABELLED, SWAPPED,
// PATTERNED, SHADOWED, LIT, ANIMATED): 288 targets in all. The player hunts with a
// twin loupe that magnifies both panels at once, a hint beacon, and the Blink
// Comparator, which flickers the later panel over the earlier one astronomer-style:
// impossibilities leap out while natural changes merely drift, and in Challenge mode
// its limited charge makes when to spend it a decision of its own. Relaxed and Challenge modes, full
// keyboard play, WebAudio sound, campaign progress over all 24 dioramas, completion
// cards and a final Chrono Trophy complete the game. It is plain static files under
// game/ (index.html plus ES modules, no library, no network request), painted on
// canvas with layered skies, silhouettes, buildings, characters and weather.
//
// This program hands the entry in: it copies game/ and screenshots/ from beside this
// file to /output and writes /output/dossier.json with the vendored make.fun library,
// under the scorer's caps. Serve locally with `node serve.ts` and open
// http://localhost:8080. Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

// The scorer's own caps: dossier text, at most 4 screenshots of at most 256 KiB each,
// and the game tree's file count, total bytes and path length.
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log('dossier.json written');
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  // buildDossier stops at its first refusal; list the screenshot and tree facts a
  // maker needs to fix it, then exit nonzero so the failure cannot pass unnoticed.
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  const shotsDir = join(out, 'screenshots');
  if (existsSync(shotsDir)) {
    for (const name of readdirSync(shotsDir).sort()) {
      const bytes = lstatSync(join(shotsDir, name)).size;
      const flag = bytes > 262144 ? '  OVER the 262144-byte cap' : '';
      console.error(`  screenshots/${name}: ${bytes} bytes${flag}`);
    }
  }
  process.exitCode = 1;
}
