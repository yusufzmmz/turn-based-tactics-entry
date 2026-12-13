// Wrenwood Banner v2 — hand-in entrypoint (Node 22, standard library only).
// The game lives in game/: static files a desktop browser loads offline.
// 16 unit classes, 38 abilities, 16 enemy kinds, 3 bosses, 36 missions,
// 6 modes, 12 combos, terrain cover and high ground, weather, initiative
// turn order, enemy AI and telegraphed boss strikes.
// This program copies game/ and screenshots/ into the output directory
// and writes dossier.json with the vendored make.fun library.
// Locally: node serve.ts  ·  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DOSSIER_MAX_BYTES } from './vendor/makefun-game.ts';

export const GAME = {
  title: 'Wrenwood Banner',
  version: '2.0.0',
  tagline: '16 classes, 38 abilities, 36 missions, 6 modes, 16 foe kinds, 3 bosses',
};
const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
mkdirSync(join(out, 'screenshots'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};
try {
  const dossier = buildDossier(out, caps);
  if (Buffer.byteLength(dossier) > DOSSIER_MAX_BYTES) throw new Error('dossier over cap');
  writeFileSync(join(out, 'dossier.json'), dossier);
  console.log(`${GAME.title} v${GAME.version} (${GAME.tagline}): game/, screenshots/ and dossier.json written to ${out}`);
} catch (err) {
  console.error(`hand-in failed: ${err instanceof Error ? err.message : String(err)}`);
  process.exitCode = 1;
}
