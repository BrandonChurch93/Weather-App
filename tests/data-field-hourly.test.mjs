// Q34: on the showcase day a Map chip reads the temperature field at a saved place and that place's own
// screen reads its HOURLY. The two say one number: the field lies within 1 degree of HOURLY at each of the
// 24 steps, and it gets there smoothly (no dent, ring or edge about a place).
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { test } from 'node:test';
import { SHOWCASE } from '../pipeline/showcase/lib.mjs';
import { FIELD_HOURLY_LIMIT_F, FIELD_HOURLY_STEPS, cloudStepChanges, cloudStepHashes, fieldAgainstHourly, fieldHourlyFaults, gradeReach, largestJumpNearPlaces, spreadAbout } from '../pipeline/showcase/field-check.mjs';
import { CITIES } from '../pipeline/showcase/fields.mjs';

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

test('the showcase day: the cloud at each saved place begins at the table\'s number and moves from it slowly (a city\'s chip moves through the hours)', () => {
  // RESTATED Dec 12, 2026. OLD: at every later step New York and Nampa (Boise's) read 30 and Seattle 100, the table's
  // numbers of DATA 10.8 (a city held one number all day). The lead's D583, item 5 (Dec 11, 2026) moved the cities' cloud
  // through the hours (pipeline/showcase/fields.mjs, CITY_CLOUD), and this line stayed red on main from then.
  // NEW: step 0 is the table's number; at a later step a saved place is 4 points at the most from the hour before, 26
  // points (the whole swing of CITY_CLOUD) at the most from the table's number, and a percent.
  const table = { 'new-york-ny': 30, 'nampa-id': 30, 'seattle-wa': 100 };
  const rows = fieldAgainstHourly(day);
  for (const [place, first] of Object.entries(table)) {
    const said = rows.filter((x) => x.place === place).sort((a, b) => a.step - b.step).map((x) => Math.round(x.cloud));
    assert.equal(said.length, FIELD_HOURLY_STEPS, place);
    assert.equal(said[0], first, `${place} step 0`);
    for (let step = 1; step < said.length; step += 1) {
      assert.ok(Math.abs(said[step] - said[step - 1]) <= 4, `${place} step ${step}: ${said[step - 1]} to ${said[step]}`);
      assert.ok(Math.abs(said[step] - first) <= 26, `${place} step ${step}: ${said[step]}, the table's ${first}`);
      assert.ok(said[step] >= 0 && said[step] <= 100, `${place} step ${step}: ${said[step]}`);
    }
  }
});

test('the showcase day: Denver stands on a grade, colder high ground west and warmer plains east, and in no closed line of its own', () => {
  // From Denver one can walk 250 km over ground no warmer than Denver (the high ground to its west) and 250 km over
  // ground no colder (the plains to its east), at every step. In a ring of warmer ground the first walk ends at the ring:
  // before the high ground was given its points it ended 102 to 162 km out.
  const denver = CITIES.find((a) => a.name === 'Denver').at;
  for (let step = 0; step < FIELD_HOURLY_STEPS; step += 1) {
    const reach = gradeReach(day, denver[0], denver[1], step, 250);
    assert.equal(reach.cool, 250, `step ${step}: the ground no warmer than Denver ends ${reach.cool.toFixed(0)} km out`);
    assert.equal(reach.warm, 250, `step ${step}: the ground no colder than Denver ends ${reach.warm.toFixed(0)} km out`);
  }
});

test('the showcase day: no line is bent about Nampa, Boise\'s circle is one value at the later steps', () => {
  // Nampa lies 30 km from Boise inside Boise's circle of the field. At the later steps the circle holds Nampa's HOURLY and
  // nothing else; at step 0 the table of 10.8 holds Boise at 82 and Nampa's hour in progress says 83, one round rise of a
  // degree that ends before Boise and before the circle's edge.
  const boise = CITIES.find((a) => a.name === 'Boise').at;
  for (let step = 1; step < FIELD_HOURLY_STEPS; step += 1) assert.equal(spreadAbout(day, boise[0], boise[1], step, 55), 0, `step ${step}`);
  assert.ok(spreadAbout(day, boise[0], boise[1], 0, 55) <= 1.5);
});
