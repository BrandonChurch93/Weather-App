// Restamps the sha256 of rows of parts/PARTS.json that are no longer stand-ins, after their file was edited.
// Use: node parts/restamp.mjs <part name> [<part name> ...]   or   node parts/restamp.mjs --all
// It never changes a state and never touches a stand-in row: ending a stand-in is done by hand, with its words.
// A row in the state not-made holds no file and no sha256 (it names the approved picture that shows the thing): it is skipped too.
import { createHash } from 'node:crypto';
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const PATH = join(ROOT, 'parts/PARTS.json');
const names = process.argv.slice(2);
if (names.length === 0) { console.error('restamp: name the parts, or --all'); process.exit(2); }
const all = names.includes('--all');
const register = JSON.parse(readFileSync(PATH, 'utf8'));
const known = new Set(register.parts.map((part) => part.name));
for (const name of names) if (name !== '--all' && !known.has(name)) { console.error(`restamp: no part named ${name}`); process.exit(2); }
let changed = 0;
for (const part of register.parts) {
  if (!all && !names.includes(part.name)) continue;
  if (part.state === 'stand-in') { if (!all) { console.error(`restamp: ${part.name} is a stand-in; its row is not restamped`); process.exit(2); } continue; }
  if (part.state === 'not-made') { if (!all) { console.error(`restamp: ${part.name} is not made; its row holds no file to stamp`); process.exit(2); } continue; }
  const now = createHash('sha256').update(readFileSync(join(ROOT, part.file))).digest('hex');
  if (now !== part.sha256) { console.log(`restamp: ${part.name} ${part.sha256.slice(0, 8)} to ${now.slice(0, 8)} (${part.file})`); part.sha256 = now; changed += 1; }
}
if (changed > 0) writeFileSync(PATH, `${JSON.stringify(register, null, 2)}\n`);
console.log(`restamp: ${changed} row${changed === 1 ? '' : 's'} changed`);
