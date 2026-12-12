// A place's name is the place's name. The gazetteer writes the kind of a place after its name ("Denver city"), and the
// bake takes the last word of the kind off. Where the kind is two or three words ("city and borough", "metro township")
// that left half a kind behind: SEEN in the list Dec 12, 2026, "Juneau city and" (Alaska's capital), "Sitka city and",
// "Wrangell city and" and five of Utah's "metro township". pipeline/places/bake.mjs now names them by hand (ALIASES);
// this file holds the baked list to it.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { placeId } from '../pipeline/places/bake.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const { columns } = JSON.parse(readFileSync(join(ROOT, 'data', 'places', 'places.json'), 'utf8'));
const has = (name, state) => columns.name.some((n, i) => n === name && columns.state[i] === state);

test('no name ends in a kind or half a kind: "and", "township", "government", or a kind word in lower case', () => {
  const left = columns.name.filter((n) => / (and|township|city|town|village|borough|municipality|CDP|government|corporation)$/.test(n));
  assert.deepEqual(left, []);
});

test('the thirteen named by hand stand under their own names, with the ids a visitor would guess', () => {
  for (const [name, state] of [['Juneau', 'AK'], ['Sitka', 'AK'], ['Wrangell', 'AK'], ['Kearns', 'UT'], ['Magna', 'UT'], ['White City', 'UT'], ['Emigration Canyon', 'UT'], ['Copperton', 'UT']]) {
    assert.ok(has(name, state), `${name}, ${state}`);
  }
  assert.equal(placeId('Juneau', 'AK'), 'juneau-ak');
  for (const [name, state] of [['Ranson', 'WV'], ['Echols County', 'GA'], ['Georgetown-Quitman County', 'GA'], ['Webster County', 'GA'], ['Greeley County', 'KS']]) assert.ok(has(name, state), `${name}, ${state}`);
  assert.ok(!columns.name.some((n) => n.startsWith('Juneau city')));
});

test('the list is as long as it was: a name changed, no place came or went', () => {
  assert.equal(columns.name.length, 32074);
});
