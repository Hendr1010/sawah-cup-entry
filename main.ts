// Sawah Cup — entry program.
//
// Copies game/ and screenshots/ from this repository into the output
// directory and writes the dossier.json that vendor/makefun-game.ts builds
// from them, byte for byte. Outside the grader, MAKEFUN_OUTPUT_DIR stands
// in for /output.
import { cpSync, existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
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

function countFiles(dir: string): number {
  let n = 0;
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    n += entry.isDirectory() ? countFiles(join(dir, entry.name)) : 1;
  }
  return n;
}

function verifyOutputTree(): void {
  const outGame = join(OUTPUT_DIR, 'game');
  const outShots = join(OUTPUT_DIR, 'screenshots');
  if (!existsSync(join(outGame, 'index.html'))) throw new Error('output game/index.html missing');
  const srcGameCount = countFiles(join(REPO_ROOT, 'game'));
  const outGameCount = countFiles(outGame);
  if (outGameCount !== srcGameCount) {
    throw new Error(`game/ file count mismatch: copied ${outGameCount}, source has ${srcGameCount}`);
  }
  const shots = readdirSync(outShots).filter((f) => f.endsWith('.jpg')).sort();
  if (shots.length !== 4) throw new Error(`expected 4 screenshots, found ${shots.length}`);
  for (const shot of shots) {
    const buf = readFileSync(join(outShots, shot));
    if (buf.length < 3 || buf[0] !== 0xff || buf[1] !== 0xd8 || buf[2] !== 0xff) {
      throw new Error(`screenshot ${shot} is not a JPEG (bad magic bytes)`);
    }
    if (buf.length > 256 * 1024) throw new Error(`screenshot ${shot} too large: ${buf.length} bytes`);
  }
  console.log(`output verified: ${outGameCount} game files, ${shots.length} JPEG screenshots`);
}

function writeDossier(): void {
  const dossier = buildDossier(REPO_ROOT, { text_max_bytes: DOSSIER_TEXT_MAX_BYTES });
  let parsed: unknown;
  try {
    parsed = JSON.parse(new TextDecoder().decode(dossier));
  } catch {
    throw new Error('dossier.json is not valid JSON');
  }
  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    throw new Error('dossier.json is not a JSON object');
  }
  writeFileSync(join(OUTPUT_DIR, 'dossier.json'), dossier);
  const size = dossier.length;
  if (size > 1500000) throw new Error(`dossier.json too large: ${size} bytes (cap 1.5 MiB)`);
  console.log(`dossier.json written: ${size} bytes -> ${join(OUTPUT_DIR, 'dossier.json')}`);
}

copyEntryTree();
verifyOutputTree();
writeDossier();
console.log('Sawah Cup entry handed in: game/ + screenshots/ + dossier.json');
