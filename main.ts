// EMBER SQUAD — hand-in program for the turn-based tactics bounty.
//
// The playable part is game/index.html: a self-contained tactics
// game (four classes, cover, high ground, enemy intent icons,
// three missions) that runs offline with zero libraries.
// This file only packages it: copy game/ and screenshots/ into
// the output folder, then ask the vendored make.fun library to
// build dossier.json under the scorer's caps, so anything the
// grader would refuse also fails right here first.
//
//   MAKEFUN_OUTPUT_DIR=/tmp/tactics-out node main.ts   (verify)
//   node serve.ts                                       (play)

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const root = fileURLToPath(new URL('.', import.meta.url));
const dest = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(dest, { recursive: true });
cpSync(join(root, 'game'), join(dest, 'game'), { recursive: true });
if (existsSync(join(root, 'screenshots'))) {
  cpSync(join(root, 'screenshots'), join(dest, 'screenshots'), { recursive: true });
}

try {
  const dossier = buildDossier(dest, {
    text_max_bytes: 163840,
    screenshots: { max: 4, max_bytes: 262144 },
    game_max_files: 993,
    game_max_bytes: 50331648,
    game_path_max_bytes: 1000,
  });
  writeFileSync(join(dest, 'dossier.json'), dossier);
  console.log('EMBER SQUAD packaged: dossier.json in ' + dest);
} catch (err) {
  if (err instanceof DossierError) {
    console.error('packaging refused: ' + err.message);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
