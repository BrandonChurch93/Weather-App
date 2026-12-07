// The Sun's and the Moon's library as the product ships it (tools/lib/lean.mjs, `leanAstroText`; the lead's ruling
// of Dec 6, 2026, 10:37 PM MT): the tables of seven planets and Pluto are emptied in the product's build. This
// file runs THAT STEP'S OWN OUTPUT beside the whole library and holds the ten functions the app calls equal number
// for number, with no tolerance, at 1,000 instants from 1950 to 2100, at the three showcase places and at one
// observer above 66 degrees north and one below 66 degrees south, where the Sun does not rise for weeks. It also
// holds the build's guard: what src/ may ask of the library.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, relative } from 'node:path';
import { pathToFileURL } from 'node:url';
import { ROOT } from '../tools/lib/facts.mjs';
import { sourceFiles } from '../tools/lib/strict.mjs';
import { ASTRO_BODIES, ASTRO_CALLED, ASTRO_EMPTIED, ASTRO_FILE, astroUse, leanAstroText } from '../tools/lib/lean.mjs';

const INSTANTS = 1000;
const FROM_MS = Date.UTC(1950, 0, 1);
const TO_MS = Date.UTC(2100, 0, 1);
const J2000_MS = Date.UTC(2000, 0, 1, 12);
const MS_PER_DAY = 86_400_000;
const SEARCH_DAYS = 3;
/** The three showcase places (data/showcase/day/manifest.json) and the two past the polar circles. */
const PLACES = [
  { name: 'Denver', lat: 39.7392, lon: -104.9903, height: 1609 },
  { name: 'Seattle', lat: 47.6062, lon: -122.3321, height: 53 },
  { name: 'Atlanta', lat: 33.749, lon: -84.388, height: 320 },
  { name: 'Longyearbyen, 78 north', lat: 78.2232, lon: 15.6267, height: 10 },
  { name: 'McMurdo, 78 south', lat: -77.8419, lon: 166.6863, height: 10 },
];

const text = readFileSync(join(ROOT, ASTRO_FILE), 'utf8');
const emptied = leanAstroText(text);
const folder = mkdtempSync(join(tmpdir(), 'astro-lean-'));
writeFileSync(join(folder, 'emptied.mjs'), emptied.code);
const lean = await import(pathToFileURL(join(folder, 'emptied.mjs')).href);
const whole = await import(pathToFileURL(join(ROOT, ASTRO_FILE)).href);
rmSync(folder, { recursive: true, force: true });

/** Every number an answer holds, in order; a `null` and a date are read too. */
function numbersOf(value, out = []) {
  if (value === null || value === undefined) out.push(null);
  else if (typeof value === 'number') out.push(value);
  else if (value instanceof Date) out.push(value.getTime());
  else if (Array.isArray(value)) for (const one of value) numbersOf(one, out);
  else if (typeof value === 'object') for (const key of Object.keys(value).sort()) numbersOf(value[key], out);
  else out.push(String(value));
  return out;
}

/** Every answer the app's ten functions give at one instant and one place, from one copy of the library. */
function answers(lib, ms, place, counts) {
  const out = [];
  const time = lib.MakeTime((ms - J2000_MS) / MS_PER_DAY);
  const observer = new lib.Observer(place.lat, place.lon, place.height);
  numbersOf(time, out);
  numbersOf(observer, out);
  out.push(lib.SiderealTime(time), lib.MoonPhase(time));
  for (const name of ASTRO_BODIES) {
    const body = lib.Body[name];
    const eq = lib.Equator(body, time, observer, true, true);
    numbersOf(eq, out);
    numbersOf(lib.Horizon(time, observer, eq.ra, eq.dec, 'normal'), out);
    numbersOf(lib.Horizon(time, observer, eq.ra, eq.dec), out);
    numbersOf(lib.Illumination(body, time), out);
    for (const direction of [1, -1]) for (const limit of [SEARCH_DAYS, -SEARCH_DAYS]) {
      const found = lib.SearchRiseSet(body, observer, direction, time, limit);
      if (found === null && name === 'Sun') counts.sunNever += 1;
      numbersOf(found, out);
    }
  }
  for (const direction of [1, -1]) for (const limit of [SEARCH_DAYS, -SEARCH_DAYS]) numbersOf(lib.SearchAltitude(lib.Body.Sun, observer, direction, time, limit, -6), out);
  numbersOf(lib.SearchMoonPhase(180, time, 40), out);
  numbersOf(lib.SearchMoonPhase(0, time, -40), out);
  return out;
}

test('astro lean: the step empties the eight tables and nothing else, and an emptied body throws instead of answering', () => {
  assert.deepEqual([...emptied.tables].sort(), [...ASTRO_EMPTIED, 'Pluto'].sort());
  assert.ok(emptied.saved > 30000, `${emptied.saved} characters`);
  // What is left, with each `null` put back as its table, is the library.
  assert.equal(emptied.code.length + emptied.saved, text.length);
  assert.ok(emptied.code.includes('\n    Earth: [\n') && emptied.code.includes('\n    Mars: null') && emptied.code.includes('\nconst PlutoStateTable = null;'));
  assert.throws(() => leanAstroText(text.replace('const PlutoStateTable = [', 'const PlutoStates = [')), /PlutoStateTable/);
  assert.throws(() => leanAstroText(text.replace('\n    Mars: [', '\n    Mars: [ f(),')), /not numbers alone/);
  for (const name of [...ASTRO_EMPTIED, 'Pluto']) {
    assert.throws(() => lean.HelioVector(lean.Body[name], lean.MakeTime(0)), TypeError, name);
    assert.ok(Number.isFinite(whole.HelioVector(whole.Body[name], whole.MakeTime(0)).x), name);
  }
});

test(`astro lean: the ten called functions answer number for number, ${INSTANTS} instants from 1950 to 2100 at five places`, () => {
  assert.equal(ASTRO_CALLED.length, 10);
  const manifest = readFileSync(join(ROOT, 'data/showcase/day/manifest.json'), 'utf8');
  for (const place of PLACES.slice(0, 3)) assert.ok(manifest.includes(`"name": "${place.name}"`) && manifest.includes(`"latitude": ${place.lat}`), place.name);
  assert.ok(PLACES[3].lat > 66 && PLACES[4].lat < -66);
  // Even steps over the span, each moved by a fixed share of a step so that no hour of the day is favoured.
  let seed = 20261206;
  const share = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
  const step = (TO_MS - FROM_MS) / INSTANTS;
  let compared = 0;
  const neverBy = new Map();
  for (let index = 0; index < INSTANTS; index += 1) {
    const ms = Math.round(FROM_MS + (index + share()) * step);
    for (const place of PLACES) {
      const counts = { sunNever: 0 };
      const a = answers(whole, ms, place, counts);
      const b = answers(lean, ms, place, { sunNever: 0 });
      assert.equal(b.length, a.length, `${place.name} at ${new Date(ms).toISOString()}`);
      for (let i = 0; i < a.length; i += 1) if (!Object.is(a[i], b[i])) assert.fail(`${place.name} at ${new Date(ms).toISOString()}: answer ${i} is ${b[i]} from the emptied text and ${a[i]} from the whole library`);
      compared += a.length;
      neverBy.set(place.name, (neverBy.get(place.name) ?? 0) + counts.sunNever);
    }
  }
  assert.ok(compared > 500000, `${compared} numbers compared`);
  // The searches where the Sun does not rise or set within the days searched are among them, at both polar places.
  assert.ok(neverBy.get(PLACES[3].name) > 50 && neverBy.get(PLACES[4].name) > 50, JSON.stringify([...neverBy]));
  for (const place of PLACES.slice(0, 3)) assert.equal(neverBy.get(place.name), 0, place.name);
});

test('astro lean: src/ asks the library for the ten functions, the Sun and the Moon alone; anything else is a fault of the build', () => {
  const files = sourceFiles().map((file) => ({ path: relative(ROOT, file).replace(/\\/g, '/'), source: readFileSync(file, 'utf8') }));
  const use = astroUse(files);
  assert.deepEqual(use.faults, []);
  assert.deepEqual(use.names, [...ASTRO_CALLED].sort());
  assert.deepEqual(use.files, ['src/data/astro/index.ts']);
  const faultsOf = (source) => astroUse([{ path: 'src/x.ts', source }]).faults;
  const good = "import { Body, Equator, type AstroTime } from 'astronomy-engine';\nfunction at(body: Body, time: AstroTime) { return Equator(body, time, o, true, true); }\nat(Body.Sun, t); at(Body.Moon, t);\n";
  assert.deepEqual(faultsOf(good), []);
  assert.match(faultsOf(good.replace('Body.Moon', 'Body.Mars'))[0], /Body\.Mars/);
  assert.match(faultsOf(good.replace('Body.Moon', 'Body[name]'))[0], /Body\[\.\.\.\]/);
  assert.match(faultsOf(good.replace('Body.Moon', "'Mars' as Body"))[0], /cast/);
  assert.match(faultsOf(good.replace('Equator, type', 'Equator, GeoVector, type'))[0], /GeoVector/);
  assert.match(faultsOf(good.replace('Equator, type', 'Equator as E, type'))[0], /renames/);
  assert.match(faultsOf("import * as Astro from 'astronomy-engine';\n")[0], /whole or by a default name/);
  assert.match(faultsOf(`${good}const more = await import('astronomy-engine');\n`)[0], /no other way/);
  assert.match(faultsOf(`${good}export { Body };\n`)[0], /export/);
  assert.match(faultsOf(`${good}export * from 'astronomy-engine';\n`)[0], /no other way/);
  assert.match(faultsOf(`${good}const all = Object.values(Body);\n`)[0], /neither/);
  // A test file and a file that never names the library are not read.
  assert.deepEqual(astroUse([{ path: 'src/x.test.ts', source: "import { GeoVector } from 'astronomy-engine';" }, { path: 'src/y.ts', source: 'const Body = 1; Body.Mars;' }]).faults, []);
});
