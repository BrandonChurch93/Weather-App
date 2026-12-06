// Q34: on the showcase day a Map chip reads the temperature field at a saved place and that place's own
// screen reads its HOURLY. The two say one number: the field lies within 1 degree of HOURLY at each of the
// 24 steps, and it gets there smoothly (no dent, ring or edge about a place).
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { test } from 'node:test';
import { SHOWCASE } from '../pipeline/showcase/lib.mjs';
import { FIELD_HOURLY_LIMIT_F, FIELD_HOURLY_STEPS, cloudStepChanges, cloudStepHashes, fieldAgainstHourly, fieldHourlyFaults, largestJumpNearPlaces } from '../pipeline/showcase/field-check.mjs';

const day = join(SHOWCASE, 'day');

test('the showcase day: the temperature field at each saved place is within 1 degree of its HOURLY at every step', () => {
  const rows = fieldAgainstHourly(day);
  assert.equal(rows.length, 5 * FIELD_HOURLY_STEPS);
  assert.equal(FIELD_HOURLY_STEPS, 25);
  assert.equal(FIELD_HOURLY_LIMIT_F, 1);
  assert.deepEqual(fieldHourlyFaults(day), []);
});

test('the showcase day: no edge, dent or ring in the temperature field near a saved place', () => {
  // Neighbour cells are 6 km apart and a stored level is 0.75 degrees. Before Q34 the largest jump within 150 km of a saved
  // place was two levels (1.5 degrees, east of Denver at step 0, where the plains' heat meets the rain-cooled city); an edge
  // or a ring drawn about a place would be a larger one.
  const worst = largestJumpNearPlaces(day, 150);
  assert.ok(worst.jump <= 1.5, `a jump of ${worst.jump} degrees between neighbour cells near ${worst.place} at step ${worst.step}`);
});

test('the kind rainbow is the showcase day: the same holds for Denver, the one place it holds', () => {
  const set = join(SHOWCASE, 'kinds', 'rainbow');
  const faults = fieldHourlyFaults(set);
  assert.deepEqual(faults, []);
});

test('the showcase day: the cloud of the 25 steps is 25 different pictures, and each differs from the one before in many cells', () => {
  const moved = cloudStepChanges(day);
  assert.equal(moved.length, 24);
  assert.equal(new Set(cloudStepHashes(day)).size, 25);
  for (const m of moved) assert.ok(m.share >= 0.02, `cloud step ${m.step} differs from step ${m.step - 1} in ${(m.share * 100).toFixed(2)} percent of the cells`);
});

test('the showcase day: the cloud at each saved place is what it was before the cloud moved (a city holds its own number)', () => {
  // Denver's cloud is its GRID sky cover at each later step; New York 30, Seattle 100 and Nampa (Boise's) 30 are the table's.
  const rows = fieldAgainstHourly(day);
  for (const r of rows.filter((x) => x.step > 0)) {
    if (r.place === 'new-york-ny' || r.place === 'nampa-id') assert.equal(Math.round(r.cloud), 30, `${r.place} step ${r.step}`);
    if (r.place === 'seattle-wa') assert.equal(Math.round(r.cloud), 100, `${r.place} step ${r.step}`);
  }
});
