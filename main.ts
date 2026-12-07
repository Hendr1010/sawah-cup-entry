// Sawah Cup — entry program.
//
// Copies game/ and screenshots/ from this repository into the output
// directory and writes the dossier.json that vendor/makefun-game.ts builds
// from them, byte for byte. Outside the grader, MAKEFUN_OUTPUT_DIR stands
// in for /output.
import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const REPO_ROOT = dirname(fileURLToPath(import.meta.url));
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR || '/output';
const DOSSIER_TEXT_MAX_BYTES = 163840;

function copyEntryTree(): void {
  mkdirSync(OUTPUT_DIR, { recursive: true });
  const gameDir = join(REPO_ROOT, 'game');
  const shotsDir = join(REPO_ROOT, 'screenshots');
  if (!existsSync(gameDir)) throw new Error('game/ is missing from the repository');
  if (!existsSync(shotsDir)) throw new Error('screenshots/ is missing from the repository');
  cpSync(gameDir, join(OUTPUT_DIR, 'game'), { recursive: true });
  cpSync(shotsDir, join(OUTPUT_DIR, 'screenshots'), { recursive: true });
}

function writeDossier(): void {
  const dossier = buildDossier(REPO_ROOT, { text_max_bytes: DOSSIER_TEXT_MAX_BYTES });
  writeFileSync(join(OUTPUT_DIR, 'dossier.json'), dossier);
  const size = dossier.length;
  if (size > 1500000) throw new Error(`dossier.json too large: ${size} bytes (cap 1.5 MiB)`);
  console.log(`dossier.json written: ${size} bytes -> ${join(OUTPUT_DIR, 'dossier.json')}`);
}

copyEntryTree();
writeDossier();
console.log('Sawah Cup entry handed in: game/ + screenshots/ + dossier.json');
