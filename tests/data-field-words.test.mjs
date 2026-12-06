// The lead's ruling 5 on Q34: on the showcase day the rain and cloud layers at each saved place are the weather the
// place's own HOURLY and GRID tell for the hour, at each of the 25 steps of the Map.
// DATA.md 3.8: "per city note | Rain layer: condition words of that place. ... Cloud layer: the sky word", and the sky
// word's bands (0 to 12 Clear; 13 to 37 Mostly clear; 38 to 62 Partly cloudy; 63 to 87 Mostly cloudy; 88 to 100 Overcast).
// DATA.md 7: "LIGHT at 0.02 inch per hour, the smallest step the layer holds". DATA.md 10.2: the four places' GRID holds `skyCover`.
import assert from 'node:assert/strict';
import { join } from 'node:path';
import { test } from 'node:test';
import { SHOWCASE } from '../pipeline/showcase/lib.mjs';
import { BAND_STILL_RAINS, CLOUD_LIMIT, FIELD_HOURLY_STEPS, RAIN_LIGHT_MM_H, fieldAgainstHourly, fieldWordsFaults, rainStepHashes, skyBandOf, wordsNameRain } from '../pipeline/showcase/field-check.mjs';

const day = join(SHOWCASE, 'day');
const rows = fieldAgainstHourly(day);
const of = (place) => rows.filter((r) => r.place === place);

test('the showcase day: rain and cloud at each saved place agree with its own HOURLY words and GRID sky cover at each of the 25 steps', () => {
  assert.equal(rows.length, 5 * FIELD_HOURLY_STEPS);
  assert.equal(RAIN_LIGHT_MM_H, 0.5);
  assert.equal(CLOUD_LIMIT, 5);
  assert.deepEqual(fieldWordsFaults(day), []);
});

test('the showcase day: Atlanta\'s showers and thunderstorms stand over Atlanta at every step, heavier where the chance is higher', () => {
  const atlanta = of('atlanta-ga');
  for (const r of atlanta) {
    assert.ok(wordsNameRain(r.hourlyShort), `step ${r.step}: "${r.hourlyShort}"`);
    assert.ok(r.rain >= RAIN_LIGHT_MM_H, `step ${r.step}: ${r.rain} mm/h`);
    if (r.step > 0) assert.ok(Math.abs(r.cloud - r.gridSkyCover) <= CLOUD_LIMIT, `step ${r.step}: cloud ${r.cloud}, GRID ${r.gridSkyCover}`);
  }
  // HOURLY's chance of rain falls 70, 50, 30 through the day: the lightest rain at Atlanta over the hours of each chance
  // (the shield between the cells) falls with it.
  const least = (chance) => Math.min(...atlanta.filter((r) => r.step > 0 && r.hourlyRainChance === chance).map((r) => r.rain));
  assert.ok(least(70) > least(50) && least(50) > least(30), `${least(70)}, ${least(50)}, ${least(30)}`);
});

test('the showcase day: a place whose words are dry has no rain on it and the sky its words name', () => {
  for (const place of ['nampa-id', 'new-york-ny', 'seattle-wa']) {
    for (const r of of(place)) {
      assert.equal(wordsNameRain(r.hourlyShort), false, `${place} step ${r.step}`);
      assert.equal(r.rain, 0, `${place} step ${r.step}`);
      const band = skyBandOf(r.hourlyShort);
      if (r.step > 0 && band) assert.ok(Math.round(r.cloud) >= band[0] && Math.round(r.cloud) <= band[1], `${place} step ${r.step}: "${r.hourlyShort}", cloud ${r.cloud}`);
    }
  }
  assert.deepEqual(skyBandOf('Clear'), [0, 12]);
  assert.deepEqual(skyBandOf('Partly Cloudy'), [38, 62]);
  assert.equal(skyBandOf('Areas Of Fog'), null);
});

test('the showcase day: Denver\'s rain is the band of 10.8, on it at 8 PM and 9 PM and gone from 10 PM on', () => {
  const denver = of('denver-co');
  assert.deepEqual(BAND_STILL_RAINS, { place: 'denver-co', beforeStep: 2 });
  assert.equal(denver[0].rain, 1.5);
  assert.ok(denver[1].rain > 0);
  for (const r of denver.slice(2)) assert.equal(r.rain, 0, `step ${r.step}`);
});

test('the showcase day: the 25 rain steps are 25 different pictures', () => {
  // Before, the band and the storm were gone by step 4 and steps 4 to 24 were 21 copies of one empty picture.
  assert.equal(new Set(rainStepHashes(day)).size, FIELD_HOURLY_STEPS);
});
