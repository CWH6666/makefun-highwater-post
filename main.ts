/**
 * HIGHWATER POST
 * "The streets went under. The addresses didn't."
 *
 * Design notes
 * Pip delivers mail across a flooded city in Minnow, a little orange boat.
 * Six district stamps mark the places Pip has found. The chart looks
 * farther ahead at sea and zooms in on foot to show the lily crossing,
 * bridges and moored boat. Gold guides Pip to the next stop. Teal marks
 * detours, including Tavi's SOS beside the lost mailbag in the storm.
 * Rescuing Tavi leaves the mail route open. Five story deliveries lead
 * to the North Light, with daily parcels and free exploration afterward.
 *
 * Build
 * Check the city landmarks and all four numbered screenshots before copying
 * the game. Export the dossier text separately and keep the build log brief.
 */
import assert from 'node:assert/strict';
import { cpSync, lstatSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildDossier, type DossierCaps } from './vendor/makefun-game.ts';

const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
} satisfies DossierCaps;

const root = import.meta.dirname;
const output = process.env.MAKEFUN_OUTPUT_DIR || '/output';

function requireFile(relativePath: string) {
  const file = lstatSync(join(root, relativePath), { throwIfNoEntry: false });
  assert(file?.isFile(), `Missing required file: ${relativePath}`);
  return file;
}

const page = 'game/index.html';
requireFile(page);
const html = readFileSync(join(root, page), 'utf8');
for (const marker of [
  'HIGHWATER POST', 'Postal Quay', 'Lantern Market', 'Cathedral Ward',
  'Sunken Railway', 'Stormbreak Harbor', 'Lighthouse Island',
  'function drawDistrictStamps(', 'Rescue fisher', 'function drawStoryCargo(',
]) {
  assert(html.includes(marker), `${page} is missing "${marker}"`);
}

for (let i = 1; i <= caps.screenshots.max; i++) {
  const path = `screenshots/${i}-shot.jpg`;
  const { size } = requireFile(path);
  assert(size > 0, `${path} is empty`);
  assert(size <= caps.screenshots.max_bytes,
    `${path} is ${size} bytes, exceeding the ${caps.screenshots.max_bytes}-byte limit`);
}

mkdirSync(output, { recursive: true });
for (const directory of ['game', 'screenshots']) {
  cpSync(join(root, directory), join(output, directory), { recursive: true });
}

const dossier = buildDossier(output, caps);
const { text } = JSON.parse(new TextDecoder().decode(dossier));
writeFileSync(join(output, 'dossier.json'), dossier);
writeFileSync(join(output, 'entry.txt'), text);
console.log(`HIGHWATER POST ready for the North Light · dossier ${dossier.byteLength} bytes`);
