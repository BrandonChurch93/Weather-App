// Bakes the place list of DATA.md 9.1 (PLACES) from the three public Census files of section 2.
//   node pipeline/places/bake.mjs
// The files are fetched once into a folder outside the repo and read from there afterwards.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const OUT = join(ROOT, 'data', 'places', 'places.json');
const CACHE = process.env.PLACES_CACHE ?? join(tmpdir(), 'places');
export const SOURCES = [
  { key: 'gazetteer', file: 'gaz2024.zip', inside: '2024_Gaz_place_national.txt', address: 'https://www2.census.gov/geo/docs/maps-data/data/gazetteer/2024_Gazetteer/2024_Gaz_place_national.zip' },
  { key: 'estimates', file: 'sub-est2024.csv', inside: null, address: 'https://www2.census.gov/programs-surveys/popest/datasets/2020-2024/cities/totals/sub-est2024.csv' },
  { key: 'census2010', file: 'gaz2010.zip', inside: 'Gaz_places_national.txt', address: 'https://www2.census.gov/geo/docs/maps-data/data/gazetteer/Gaz_places_national.zip' },
];
// The file holds one list a field, all in the order of the GEOID: that form is the one that packs under the 0.6 MB of
// DATA 13 row 13 with every place kept. The place id is not stored: it is `placeId(name, state)`, and the bake stops if two places share one.
export const FIELDS = ['geoid', 'name', 'state', 'latitude', 'longitude', 'population', 'landSqMi', 'zone'];
// `zone` is a place's index into the head's list `zones` of IANA zone names (DATA section 3). It comes from zones.json,
// made by zones.mjs from the Weather Service's county table, the Census Bureau's county lines and three rules by hand.
const ZONES = join(dirname(fileURLToPath(import.meta.url)), 'zones.json');
export const ID_RULE = 'the display name and the state code in lower case, joined by hyphens: accents are taken off the letters, and each run of characters that are not a to z or 0 to 9 becomes one hyphen (denver-co, st-louis-mo)';
const INACTIVE = 'I';
const TYPE_WORDS = ['city', 'town', 'village', 'borough', 'CDP', 'municipality', 'comunidad', 'zona urbana']; // 9.1
const NEEDS_ALIAS = /government|County|\/|[()[\]]/; // 9.1: names that still hold one of these
const ALIAS_FROM_PEOPLE = 5000;
const INCORPORATED_PLACE = '162'; // the summary level of the estimates file's place rows
// 9.1: hand-made aliases, by state and gazetteer name. The first eleven are the kit's table.
const ALIASES = {
  'TN|Nashville-Davidson metropolitan government (balance)': 'Nashville',
  'KY|Louisville/Jefferson County metro government (balance)': 'Louisville',
  'HI|Urban Honolulu CDP': 'Honolulu',
  'KY|Lexington-Fayette urban county': 'Lexington',
  'GA|Augusta-Richmond County consolidated government (balance)': 'Augusta',
  'GA|Macon-Bibb County': 'Macon',
  'GA|Athens-Clarke County unified government (balance)': 'Athens',
  'CA|San Buenaventura (Ventura) city': 'Ventura',
  'CA|El Paso de Robles (Paso Robles) city': 'Paso Robles',
  'ID|Boise City city': 'Boise',
  'MT|Butte-Silver Bow (balance)': 'Butte',
  // The others of 5,000 people or more, written for this build.
  'AZ|Village of Oak Creek (Big Park) CDP': 'Village of Oak Creek',
  'GA|Cusseta-Chattahoochee County unified government': 'Cusseta',
  'MT|Anaconda-Deer Lodge County': 'Anaconda',
  'TN|Hartsville/Trousdale County': 'Hartsville',
  'TN|Lynchburg, Moore County metropolitan government': 'Lynchburg',
  // Names whose kind is two or three words, so that taking off the last one left half a kind behind. SEEN in the list
  // Dec 12, 2026: "Juneau city and", "Sitka city and", "Wrangell city and" (Alaska's capital among them) and five of
  // Utah's "metro township". A visitor's Search and Places showed those words as the place's name.
  'AK|Juneau city and borough': 'Juneau',
  'AK|Sitka city and borough': 'Sitka',
  'AK|Wrangell city and borough': 'Wrangell',
  'UT|Kearns metro township': 'Kearns',
  'UT|Magna metro township': 'Magna',
  'UT|White City metro township': 'White City',
  'UT|Emigration Canyon metro township': 'Emigration Canyon',
  'UT|Copperton metro township': 'Copperton',
  // The same in five more, all small: a kind the list of kinds does not hold. The four counties are one government with
  // their county, and are named as the county is (Georgia has another Georgetown, of 11,823 people).
  'WV|Ranson corporation': 'Ranson',
  'GA|Echols County consolidated government': 'Echols County',
  'GA|Georgetown-Quitman County unified government': 'Georgetown-Quitman County',
  'GA|Webster County unified government': 'Webster County',
  'KS|Greeley County unified government (balance)': 'Greeley County',
  // Thirteen cities of Massachusetts that the gazetteer writes "Weymouth Town city": cities by their form of government
  // that kept "Town of" in their legal name. Taking off "city" left "Weymouth Town", a name nobody says. MEASURED in
  // the list Dec 16, 2026: 426,356 people in the thirteen, and no other row of Massachusetts has their plain name. Old Town ME, New Town ND and Charles Town WV are named so and stay.
  'MA|Agawam Town city': 'Agawam',
  'MA|Amherst Town city': 'Amherst',
  'MA|Barnstable Town city': 'Barnstable',
  'MA|Braintree Town city': 'Braintree',
  'MA|Bridgewater Town city': 'Bridgewater',
  'MA|Franklin Town city': 'Franklin',
  'MA|North Attleborough Town city': 'North Attleborough',
  'MA|Palmer Town city': 'Palmer',
  'MA|Randolph Town city': 'Randolph',
  'MA|Southbridge Town city': 'Southbridge',
  'MA|West Springfield Town city': 'West Springfield',
  'MA|Weymouth Town city': 'Weymouth',
  'MA|Winthrop Town city': 'Winthrop',
};
// Names that hold "County" as a word of their own and are right as they stand.
const PLAIN = ['AL|County Line town', 'VA|County Center CDP'];
// 9.1: hand-made points, by state and gazetteer name, where the gazetteer's own point is no point of the city. The
// gazetteer's point is the middle of a place's whole area, land and water. San Francisco's area holds the Farallon
// Islands, so its point (37.7272, -123.0322) is in the Pacific, 54 km west of the city: a forecast asked for there is
// the islands' forecast, and the Map reads its fields there. MEASURED Dec 11, 2026 against the states' outer lines
// (pipeline/showcase/states.json): of the places of 5,000 people or more in the 48 states, San Francisco alone stands
// more than 5 km outside its state's line (29.7 km; the next is Hull, Massachusetts, 4.2 km).
export const POINTS = {
  'CA|San Francisco city': [37.7749, -122.4194],
};

async function source(s) {
  mkdirSync(CACHE, { recursive: true });
  const path = join(CACHE, s.file);
  if (!existsSync(path)) {
    const reply = await fetch(s.address);
    if (!reply.ok) throw new Error(`${s.address} answered ${reply.status}`);
    writeFileSync(path, Buffer.from(await reply.arrayBuffer()));
  }
  return s.inside ? execFileSync('unzip', ['-p', path, s.inside], { maxBuffer: 64 * 1024 * 1024 }) : readFileSync(path);
}
const table = (text, split) => {
  const lines = text.split(/\r?\n/).filter((l) => l.trim() !== '');
  const head = split(lines[0]).map((h) => h.trim());
  return lines.slice(1).map((l) => Object.fromEntries(split(l).map((v, i) => [head[i], v.trim()])));
};
// One line of the estimates file: commas, with quotes round a name that holds a comma.
const csvLine = (line) => { const out = []; let cell = ''; let quoted = false; for (const ch of line) { if (ch === '"') quoted = !quoted; else if (ch === ',' && !quoted) { out.push(cell); cell = ''; } else cell += ch; } out.push(cell); return out; };

/** The display name of 9.1, before any alias. */
export function displayName(gazetteerName) {
  let name = gazetteerName.replace(/\s*\(balance\)$/, '');
  for (const word of TYPE_WORDS) if (name.endsWith(` ${word}`)) { name = name.slice(0, -word.length - 1); break; }
  return name;
}
/** The place id of 9.1: the display name and the state code in lower case, joined by hyphens. */
export const placeId = (name, state) => `${name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')}-${state.toLowerCase()}`;

export async function bake() {
  const [gaz, est, old] = await Promise.all(SOURCES.map(source));
  const gazetteer = table(gaz.toString('utf8'), (l) => l.split('\t'));
  const estimates = new Map(table(est.toString('latin1'), csvLine).filter((r) => r.SUMLEV === INCORPORATED_PLACE).map((r) => [r.STATE + r.PLACE, Number(r.POPESTIMATE2024)]));
  const census = new Map(table(old.toString('latin1'), (l) => l.split('\t')).map((r) => [r.GEOID, Number(r.POP10)]));
  const count = { gazetteer: gazetteer.length, inactive: 0, active: 0, estimate2024: 0, census2010: 0, noPopulation: 0, aliases: 0, pairs: 0, dropped: 0 };
  const rows = [];
  for (const r of gazetteer) {
    if (r.FUNCSTAT === INACTIVE) { count.inactive += 1; continue; }
    count.active += 1;
    let population = 0;
    if (estimates.has(r.GEOID)) { population = estimates.get(r.GEOID); count.estimate2024 += 1; } else if (census.has(r.GEOID)) { population = census.get(r.GEOID); count.census2010 += 1; } else count.noPopulation += 1;
    const key = `${r.USPS}|${r.NAME}`;
    let name = displayName(r.NAME);
    if (ALIASES[key]) { name = ALIASES[key]; count.aliases += 1; } else if (NEEDS_ALIAS.test(name) && population >= ALIAS_FROM_PEOPLE && !PLAIN.includes(key)) throw new Error(`${key} has ${population} people and needs an alias (9.1)`);
    const [latitude, longitude] = POINTS[key] ?? [Number(Number(r.INTPTLAT).toFixed(4)), Number(Number(r.INTPTLONG).toFixed(4))];
    rows.push({ geoid: r.GEOID, name, state: r.USPS, latitude, longitude, population, landSqMi: Number(r.ALAND_SQMI) });
  }
  // 9.2 order: larger population first, then larger land area, then name, then state code.
  rows.sort((a, b) => b.population - a.population || b.landSqMi - a.landSqMi || (a.name < b.name ? -1 : a.name > b.name ? 1 : 0) || (a.state < b.state ? -1 : 1));
  // Two rows with one display name and one state: the first in that order is kept.
  const seen = new Map();
  const kept = [];
  for (const r of rows) {
    const key = `${r.name}|${r.state}`;
    if (seen.has(key)) { count.dropped += 1; if (seen.get(key) === 1) count.pairs += 1; seen.set(key, seen.get(key) + 1); continue; }
    seen.set(key, 1);
    kept.push(r);
  }
  // Two different names could give one id ("La Porte" and "LaPorte" in one state); none does, and the bake stops if one ever does.
  const ids = new Set();
  for (const r of kept) {
    r.id = placeId(r.name, r.state);
    if (ids.has(r.id)) throw new Error(`two places share the id ${r.id}`);
    ids.add(r.id);
  }
  kept.sort((a, b) => (a.geoid < b.geoid ? -1 : 1));
  return { count, places: kept };
}

async function main() {
  const { count, places } = await bake();
  const z = JSON.parse(readFileSync(ZONES, 'utf8'));
  for (const p of places) {
    p.zone = p.geoid in z.places ? z.places[p.geoid] : z.states[p.state];
    if (!Number.isInteger(p.zone) || !z.zones[p.zone]) throw new Error(`no zone for ${p.geoid} ${p.name}, ${p.state}: run node pipeline/places/zones.mjs`);
  }
  const head = { schema: 1, credit: 'U.S. Census Bureau', sources: SOURCES.map((x) => x.address), zoneCredit: 'National Weather Service; U.S. Census Bureau; U.S. Department of Transportation', zoneSources: z.sources, order: 'by GEOID', id: ID_RULE, count: { ...count, places: places.length }, zones: z.zones, fields: FIELDS };
  const text = `${JSON.stringify(head).slice(0, -1)},"columns":{\n${FIELDS.map((f) => `${JSON.stringify(f)}:${JSON.stringify(places.map((p) => p[f]))}`).join(',\n')}\n}}\n`;
  mkdirSync(dirname(OUT), { recursive: true });
  writeFileSync(OUT, text);
  console.log(JSON.stringify({ ...count, places: places.length, bytes: Buffer.byteLength(text), gzipBytes: gzipSync(text, { level: 9 }).length }));
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) await main();
