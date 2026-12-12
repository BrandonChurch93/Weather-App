// The feels like a kind's authored report gives: the weather service's wind chill and heat index (pipeline/showcase/feels.mjs).
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';
import { HEAT_INDEX, WIND_CHILL, feelsOf, heatIndexF, windChillF } from '../pipeline/showcase/feels.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const shownF = (c) => (c === null ? null : Math.floor((c * 9) / 5 + 32 + 0.5));
const report = (kind) => {
  const dir = join(ROOT, 'data', 'showcase', 'kinds', kind, 'obs');
  return JSON.parse(readFileSync(join(dir, readdirSync(dir)[0]), 'utf8')).properties;
};

test('wind chill: the service\'s chart (0° at 15 mph is -19°, 30° at 10 mph is 21°), and none in warm or still air', () => {
  assert.equal(windChillF(0, 15), -19);
  assert.equal(windChillF(30, 10), 21);
  assert.equal(windChillF(WIND_CHILL.maxF + 1, 20), null);
  assert.equal(windChillF(20, WIND_CHILL.overMph), null);
});

test('heat index: the service\'s chart (90° at 50% is 95°, 96° at 50% is 108°), and none under 80°', () => {
  assert.equal(heatIndexF(90, 50), 95);
  assert.equal(heatIndexF(96, 50), 108);
  assert.equal(heatIndexF(HEAT_INDEX.minF - 1, 90), null);
});

test('a report holds one of the two or neither, stored so the shown degree is the formula\'s', () => {
  const cold = feelsOf(-9.44, 61.16, 89);
  assert.equal(shownF(cold.windChillC), -7);
  assert.equal(cold.heatIndexC, null);
  const mild = feelsOf(18, 10, 50);
  assert.deepEqual(mild, { windChillC: null, heatIndexC: null });
});

test('the kinds a visitor reads: Blizzard feels like -7°, Cold -1°, Hurricane 90°, and the showcase day keeps its 62° from the grid', () => {
  assert.equal(shownF(report('blizzard').windChill.value), -7);
  assert.equal(shownF(report('cold').windChill.value), -1);
  assert.equal(shownF(report('hurricane').heatIndex.value), 90);
  assert.equal(report('rainbow').windChill.value, null);
  assert.equal(report('rainbow').heatIndex.value, null);
});

test('every kind\'s report agrees with the formulas on its own temperature, wind and humidity', () => {
  for (const kind of readdirSync(join(ROOT, 'data', 'showcase', 'kinds'))) {
    if (kind === 'rainbow') continue;
    const o = report(kind);
    const want = feelsOf(o.temperature.value, o.windSpeed.value, o.relativeHumidity.value);
    assert.equal(shownF(o.windChill.value), shownF(want.windChillC), kind);
    assert.equal(shownF(o.heatIndex.value), shownF(want.heatIndexC), kind);
  }
});
