// A place's point is a point of the place. The gazetteer's point is the middle of a place's whole area, land and
// water, so a city whose area holds far islands has its point at sea: San Francisco's lay in the Pacific, 54 km west
// of the city, and the forecast asked for there was the Farallon Islands'. pipeline/places/bake.mjs now holds the few
// points written by hand (POINTS); this file holds the baked list to them and to the states' outer lines.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { ALIASES, POINTS, displayName, placeId } from '../pipeline/places/bake.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const { columns } = JSON.parse(readFileSync(join(ROOT, 'data', 'places', 'places.json'), 'utf8'));
const { states } = JSON.parse(readFileSync(join(ROOT, 'pipeline', 'showcase', 'states.json'), 'utf8'));
const FROM_PEOPLE = 5000;
const OUTSIDE_KM = 5; // the lines are 1 : 20,000,000: a harbour town may stand a few km outside them

const inside = (ring, x, y) => {
  let within = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i, i += 1) {
    const [xi, yi] = ring[i]; const [xj, yj] = ring[j];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) within = !within;
  }
  return within;
};
const kmTo = (ring, x, y) => {
  const k = Math.cos((y * Math.PI) / 180) * 111.32;
  let best = Infinity;
  for (let i = 0; i < ring.length; i += 1) {
    const a = ring[i]; const b = ring[(i + 1) % ring.length];
    const ax = (a[0] - x) * k; const ay = (a[1] - y) * 110.57; const dx = (b[0] - x) * k - ax; const dy = (b[1] - y) * 110.57 - ay;
    const length = dx * dx + dy * dy;
    const t = length === 0 ? 0 : Math.max(0, Math.min(1, -(ax * dx + ay * dy) / length));
    best = Math.min(best, Math.hypot(ax + t * dx, ay + t * dy));
  }
  return best;
};

test('each point written by hand is the list\'s point of that place', () => {
  const ids = columns.name.map((name, i) => placeId(name, columns.state[i]));
  for (const [key, [latitude, longitude]] of Object.entries(POINTS)) {
    const [state, name] = key.split('|');
    const i = ids.indexOf(placeId(ALIASES[key] ?? displayName(name), state)); // the list's name of a place is its alias where it has one
    assert.ok(i >= 0, `${key} is not in the list`);
    assert.deepEqual([columns.latitude[i], columns.longitude[i]], [latitude, longitude], key);
  }
});

test('San Francisco\'s point is in the city, not at the Farallon Islands', () => {
  const i = columns.name.findIndex((name, at) => name === 'San Francisco' && columns.state[at] === 'CA');
  assert.deepEqual([columns.latitude[i], columns.longitude[i]], [37.7749, -122.4194]);
});

// SEEN on Live, Dec 14, 2026, 2:20 PM MT: Anchorage's Humidity chart stepped from 86 at NOW to 67 at the next hour.
// The gazetteer's point of a city that is one with its county is the middle of the county: Anchorage's stood in the
// Chugach range, in a forecast cell at 3,350 ft, 17 miles from the middle of its people (lab/sources/point-height.md).
test('the three cities that are one with a mountain county stand where their people live', () => {
  const at = (name, state) => { const i = columns.name.findIndex((n, k) => n === name && columns.state[k] === state); return [columns.latitude[i], columns.longitude[i]]; };
  assert.deepEqual(at('Anchorage', 'AK'), [61.1915, -149.7923]);
  assert.deepEqual(at('Juneau', 'AK'), [58.3602, -134.533]);
  assert.deepEqual(at('Anaconda', 'MT'), [46.1359, -112.9556]);
  assert.notDeepEqual(at('Anchorage', 'AK'), [61.1743, -149.2843], 'the gazetteer\'s own point, in the mountains');
});

test(`no place of ${FROM_PEOPLE} people or more in the 48 states stands more than ${OUTSIDE_KM} km outside its state's line`, () => {
  const far = [];
  for (let i = 0; i < columns.name.length; i += 1) {
    const rings = states[columns.state[i]];
    if (!rings || columns.population[i] < FROM_PEOPLE) continue;
    const [x, y] = [columns.longitude[i], columns.latitude[i]];
    if (rings.some((ring) => inside(ring, x, y))) continue;
    const km = Math.min(...rings.map((ring) => kmTo(ring, x, y)));
    if (km > OUTSIDE_KM) far.push(`${columns.name[i]}, ${columns.state[i]} ${km.toFixed(1)} km`);
  }
  assert.deepEqual(far, []);
});

// THE RULE THAT CHOSE THE THREE (the lead's D1914): a place of 100 square miles or more with 5,000 people or more whose
// forecast cell stands 2,000 ft or more above its first station. tests/fixtures/point-height.json holds the 112 such
// places as the weather service gave them before any was moved. A place there that meets the rule and still stands on
// the point measured, or has no point written by hand, fails here.
test('every place measured with a forecast cell 2,000 ft or more above its first station has been moved to a point written by hand', () => {
  const { rows } = JSON.parse(readFileSync(join(ROOT, 'tests', 'fixtures', 'point-height.json'), 'utf8'));
  assert.equal(rows.length, 112);
  const high = rows.filter((row) => row.cellFt - row.stationFt >= 2000);
  assert.deepEqual(high.map((row) => `${row.name}, ${row.state}`), ['Anchorage, AK', 'Juneau, AK', 'Anaconda, MT']);
  const byHand = Object.values(POINTS).map(([latitude, longitude]) => `${latitude},${longitude}`);
  for (const row of high) {
    const i = columns.name.findIndex((name, k) => name === row.name && columns.state[k] === row.state);
    assert.ok(i >= 0, `${row.name} is in the list`);
    assert.notDeepEqual([columns.latitude[i], columns.longitude[i]], [row.lat, row.lon], `${row.name} still stands on the point measured`);
    assert.ok(byHand.includes(`${columns.latitude[i]},${columns.longitude[i]}`), `${row.name} has no point written by hand`);
  }
});
