// The shipped sets' towns, written from the place list and the shipped sets (src/data/shippedTowns.ts).
//
//   node scripts/values/shipped-towns.mjs           writes the file
//   node scripts/values/shipped-towns.mjs --check   writes nothing; exit 1 where the file is not what the rule gives
//
// WHY. A shipped set reads the place list for three things: the headline cities of the map's words (DATA 7.6), a
// storm's place (8.1) and next town (8.4), and the place names kept in a warning's words. The whole list is 32,074
// places; a shipped set's storms never move, so what they can ask of it is known when the app is built. This file is
// those places and no other, in the list's own order, so the page of a shipped set does not fetch the whole list. The
// whole list is still what Search reads, and what a recorded day and Live read.
//
// THE RULE (`townsOf`), by the readers' own numbers and never by a number typed here:
//   1. every place of 250,000 people or more (HEADLINE_POPULATION), every anchor city (ANCHOR_CITIES), and every place
//      whose id is a place of a shipped set (saved or not: a visit may save any of them);
//   2. for each warning of each shipped set: every place inside its polygons, and every place within 75 miles of the
//      storm's position (NAMES_WITHIN_MILES, the widest of the three reaches: the place's 30 miles, the next town's
//      10 to 75, the names' 75).
// tests/values-shipped-towns.test.ts holds the file equal to what this rule gives, the rule's reach no shorter than
// each reader's, and every shipped set's values with the towns equal to its values with the whole list.
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const TOWNS_FILE = 'src/data/shippedTowns.ts';
export const PLACES_FILE = 'data/places/places.json';
const SHOWCASE = 'data/showcase';

/** The folders of the shipped sets: the showcase day and each kind's set. */
export const setFolders = () => [`${SHOWCASE}/day`, ...readdirSync(join(ROOT, SHOWCASE, 'kinds')).sort().map((kind) => `${SHOWCASE}/kinds/${kind}`)];
/** A file of the repo as JSON by its path from the root; an absent file is null. */
export const fromRepo = async (address) => (existsSync(join(ROOT, address)) ? JSON.parse(readFileSync(join(ROOT, address), 'utf8')) : null);

/**
 * The places of the list a shipped set can ask for, by their index in the list, ascending.
 * `data` is the app's own modules (src/data: load, places, parse, storm, mapWords, values), so the rule is told in their words.
 */
export async function townsOf(data, places, folders = setFolders(), readJson = fromRepo) {
  const { load, list, parse, storm, words, values } = data;
  const kept = new Set();
  const ids = new Set();
  const storms = [];
  for (const folder of folders) {
    const set = await load.readSet(folder, readJson);
    for (const place of load.parseManifest(set.manifest, set.files).places) ids.add(place.id);
    const alerts = set.files[load.path.alerts];
    for (const warning of alerts ? parse.parseAlerts(alerts).warnings : []) storms.push({ warning, position: storm.stormPosition(warning) });
  }
  for (let i = 0; i < places.count; i += 1) {
    const [latitude, longitude] = [places.latitude[i], places.longitude[i]];
    const id = list.placeId(places.name[i], places.state[i]);
    if ((places.population[i] ?? 0) >= words.HEADLINE_POPULATION || words.ANCHOR_CITIES.includes(id) || ids.has(id)) kept.add(i);
    for (const { warning, position } of storms) {
      if (warning.polygons.some((polygon) => values.inPolygon(longitude, latitude, polygon))) kept.add(i);
      if (position !== null && list.milesBetween(position.latitude, position.longitude, latitude, longitude) <= list.NAMES_WITHIN_MILES) kept.add(i);
    }
  }
  return [...kept].sort((a, b) => a - b);
}

/** A value as the file writes it: a text in single quotes, as the app's own files write theirs. */
const written = (value) => (typeof value === 'string' ? `'${value.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}'` : JSON.stringify(value));
/** One column of the file: its values, twelve to a line. */
const column = (name, values) => {
  const lines = [];
  for (let at = 0; at < values.length; at += 12) lines.push(`    ${values.slice(at, at + 12).map(written).join(', ')},`);
  return [`  ${name}: [`, ...lines, '  ],'];
};

/** The text of the file for the places at these indices of the list. */
export function townsText(places, at) {
  const of = (values) => at.map((i) => values[i] ?? null);
  return [
    '// The shipped sets\' towns: the places of the baked place list (data/places/places.json) a shipped set can ask for, in',
    '// the list\'s own order: the headline cities (DATA 7.6) and, for each warning of the showcase day and of each kind\'s set,',
    '// the places inside it and within the reach of its place (8.1), its next town (8.4) and the names of its words. This',
    '// file is a piece of the site of its own, fetched the first time a shipped set asks for a place, and it is literals',
    '// alone, so the build counts it as data. The whole list is asked for by Search, by Places, by a recorded day and by Live.',
    '// WRITTEN by scripts/values/shipped-towns.mjs from the list and the folders; no line by hand (tests/values-shipped-towns.test.ts).',
    'import type { Places } from \'./places\';',
    '',
    'const TOWNS: Places = {',
    `  count: ${at.length},`,
    ...column('name', of(places.name)),
    ...column('state', of(places.state)),
    ...column('latitude', of(places.latitude)),
    ...column('longitude', of(places.longitude)),
    ...column('population', of(places.population)),
    '};',
    'export default TOWNS;',
    '',
  ].join('\n');
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const { createServer } = await import('vite');
  const server = await createServer({ root: ROOT, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, watch: null }, optimizeDeps: { noDiscovery: true } });
  let wrong = 0;
  try {
    const part = (name) => server.ssrLoadModule(join(ROOT, 'src', 'data', `${name}.ts`));
    const data = { load: await part('load'), list: await part('places'), parse: await part('parse'), storm: await part('storm'), words: await part('mapWords'), values: await part('values') };
    const places = data.list.parsePlaces(await fromRepo(PLACES_FILE));
    const at = await townsOf(data, places);
    const text = townsText(places, at);
    const file = join(ROOT, TOWNS_FILE);
    const stands = existsSync(file) ? readFileSync(file, 'utf8') : null;
    if (stands === text) console.log(`${TOWNS_FILE}: ${at.length} of ${places.count} places, as the rule gives it`);
    else if (process.argv.includes('--check')) { wrong = 1; console.log(`${TOWNS_FILE}: NOT what the rule gives (${at.length} of ${places.count} places there)`); }
    else { writeFileSync(file, text); console.log(`${TOWNS_FILE}: ${at.length} of ${places.count} places, written (${text.length} B)`); }
  } finally {
    await server.close();
  }
  process.exit(wrong);
}
