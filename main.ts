/**
 * HIGHWATER POST
 *
 * Design notes
 * A flooded-city courier pilots the orange boat Minnow across six districts.
 * Five quests take the courier from the canals to rooftops on foot, with
 * lily crossings connecting stretches of the walking routes.
 *
 * Revision note
 * Check the city landmarks and all four screenshots before packaging the entry.
 */
import assert from 'node:assert/strict';
import { cpSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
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
const index = join(root, 'game', 'index.html');
assert(statSync(index, { throwIfNoEntry: false })?.isFile(), 'Missing game/index.html');
const html = readFileSync(index, 'utf8');
for (const marker of ['HIGHWATER POST', 'Cathedral Ward', 'Lantern Market', 'Lighthouse']) {
  assert(html.includes(marker), `game/index.html is missing "${marker}"`);
}

for (let i = 1; i <= caps.screenshots.max; i++) {
  const path = `screenshots/${i}-shot.jpg`;
  const shot = statSync(join(root, path), { throwIfNoEntry: false });
  assert(shot?.isFile(), `Missing ${path}`);
  assert(
    shot.size <= caps.screenshots.max_bytes,
    `${path} is ${shot.size} bytes, over the ${caps.screenshots.max_bytes}-byte limit`,
  );
}

mkdirSync(output, { recursive: true });
for (const dir of ['game', 'screenshots']) {
  cpSync(join(root, dir), join(output, dir), { recursive: true });
}

const dossier = buildDossier(output, caps);
const { text } = JSON.parse(new TextDecoder().decode(dossier));
writeFileSync(join(output, 'dossier.json'), dossier);
writeFileSync(join(output, 'entry.txt'), text);
process.stdout.write(text);
console.log('HIGHWATER POST ready. Minnow awaits on the cathedral canal.');
