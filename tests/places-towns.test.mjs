// The county subdivisions of the place list (pipeline/places/bake.mjs, the file's block `subdivisions`): the towns and
// townships of twelve states that the place gazetteer does not hold under their name (Edison NJ, Natick MA, North
// Hempstead NY). This file holds the bake's own rules to the file it wrote, and each town's point to its state.
// The point is the gazetteer's internal point, to 4 decimals: none is written by hand. MEASURED Dec 19, 2026 against
// the states' outer lines (pipeline/showcase/states.json, 1 : 20,000,000): 6 of the 1,020 stand outside their state's
// line, all harbour towns, the farthest Harpswell, Maine at 1.3 km.
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { FIELDS, SOURCES, SUBDIVISION_FROM_PEOPLE, SUBDIVISION_PART_STATUS, SUBDIVISION_SOURCE, SUBDIVISION_STATES, SUBDIVISION_STATUS, placeId, subdivisionName } from '../pipeline/places/bake.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const body = JSON.parse(readFileSync(join(ROOT, 'data', 'places', 'places.json'), 'utf8'));
const { states } = JSON.parse(readFileSync(join(ROOT, 'pipeline', 'showcase', 'states.json'), 'utf8'));
const towns = body.subdivisions.columns;
const OUTSIDE_KM = 5; // as tests/places-points.test.mjs holds the places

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

test('a county subdivision\'s display name is its gazetteer name without its closing kind', () => {
  for (const [from, to] of [
    ['Edison township', 'Edison'], ['Natick town', 'Natick'], ['North Hempstead town', 'North Hempstead'], ['Canton charter township', 'Canton'],
    ['Parsippany-Troy Hills township', 'Parsippany-Troy Hills'], ['Manchester-by-the-Sea town', 'Manchester-by-the-Sea'], ['Upper Darby township', 'Upper Darby'],
    ['Township of Washington', 'Township of Washington'], ['Charter Oak', 'Charter Oak'], ['Queenstown', 'Queenstown'], ['Old Town', 'Old Town'], ['Matinicus Isle plantation', 'Matinicus Isle'],
  ]) assert.equal(subdivisionName(from), to, from);
});

test('the file\'s block is written by the bake\'s own rules: its source, its states, its statuses, its floor and its fields', () => {
  const block = body.subdivisions;
  assert.deepEqual(block.sources, [SUBDIVISION_SOURCE.address, SOURCES[1].address]);
  assert.deepEqual(block.states, SUBDIVISION_STATES);
  assert.deepEqual(block.status, SUBDIVISION_STATUS);
  assert.equal(SUBDIVISION_PART_STATUS, 'G');
  assert.equal(block.partStatus, SUBDIVISION_PART_STATUS);
  assert.equal(block.count.parts, 5);
  assert.equal(block.fromPeople, SUBDIVISION_FROM_PEOPLE);
  assert.deepEqual(block.fields, FIELDS);
  assert.deepEqual(Object.keys(block.columns), FIELDS);
  assert.equal(block.count.subdivisions, towns.name.length);
  assert.equal(block.count.fromPeople - block.count.placeStands - block.count.sameName + block.count.parts, block.count.subdivisions);
  assert.ok(towns.population.every((people) => people >= SUBDIVISION_FROM_PEOPLE));
  assert.ok(towns.state.every((state) => SUBDIVISION_STATES.includes(state)));
});

test('the block is the last thing in the file, after the places\' own lists', () => {
  assert.deepEqual(Object.keys(body).slice(-2), ['columns', 'subdivisions']);
  assert.deepEqual(body.fields, FIELDS);
});

test('no town has the name and state, or the id, of a place or of another town', () => {
  const names = new Set(body.columns.name.map((name, i) => `${name}|${body.columns.state[i]}`));
  const ids = new Set(body.columns.name.map((name, i) => placeId(name, body.columns.state[i])));
  const twice = [];
  for (let i = 0; i < towns.name.length; i += 1) {
    const key = `${towns.name[i]}|${towns.state[i]}`; const id = placeId(towns.name[i], towns.state[i]);
    if (names.has(key) || ids.has(id)) twice.push(key);
    names.add(key); ids.add(id);
  }
  assert.deepEqual(twice, []);
});

test(`no town stands more than ${OUTSIDE_KM} km outside its state's line, and the farthest is Harpswell, Maine`, () => {
  const out = [];
  for (let i = 0; i < towns.name.length; i += 1) {
    const rings = states[towns.state[i]];
    assert.ok(rings, `${towns.state[i]} has no line`);
    const [x, y] = [towns.longitude[i], towns.latitude[i]];
    if (rings.some((ring) => inside(ring, x, y))) continue;
    out.push([Math.min(...rings.map((ring) => kmTo(ring, x, y))), `${towns.name[i]}, ${towns.state[i]}`]);
  }
  out.sort((a, b) => b[0] - a[0]);
  assert.ok(out.every(([km]) => km <= OUTSIDE_KM), out.map(([km, name]) => `${name} ${km.toFixed(1)} km`).join('; '));
  assert.equal(out.length, 6);
  assert.equal(out[0][1], 'Harpswell, ME');
  assert.ok(out[0][0] < 2);
});
