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
// County subdivisions (DATA 9.1 names places alone; this is the part of the list that is not a place).
// In twelve states a town or township is a government of its own, and a visitor's home may be one that the place
// gazetteer does not hold under its name: Edison, New Jersey (110,002 people), Natick, Massachusetts, North Hempstead,
// New York (237,692). STATED by the Census Bureau's glossary: the minor civil divisions of these twelve states "also
// serve as general-purpose local governments that can perform the same governmental functions as incorporated places".
// Their rows come from the gazetteer of county subdivisions and the same estimates file, by the rules of 9.1, and go
// into the file's block `subdivisions`, which has the same fields. The places of 9.1 are not changed by a byte.
export const SUBDIVISION_SOURCE = { key: 'subdivisions', file: 'gaz2024cousubs.zip', inside: '2024_Gaz_cousubs_national.txt', address: 'https://www2.census.gov/geo/docs/maps-data/data/gazetteer/2024_Gazetteer/2024_Gaz_cousubs_national.zip' };
export const SUBDIVISION_STATES = ['CT', 'ME', 'MA', 'MI', 'MN', 'NH', 'NJ', 'NY', 'PA', 'RI', 'VT', 'WI'];
// A, B and C are the three statuses of an active government (the Census Bureau's functional status codes). F is a row
// made to fill the hierarchy (a city that stands in no town), N a legal entity that does nothing, S a statistical one.
export const SUBDIVISION_STATUS = ['A', 'B', 'C'];
// G is an active government that is subordinate to another (the same code list): a part of a city under its own name.
// MEASURED Dec 19, 2026 on the gazetteer: in the twelve states five rows have it, the boroughs of New York (Bronx,
// Brooklyn, Manhattan, Queens and Staten Island), and "brooklyn" found Brooklyn Park, Minnesota. STATED by the Census
// Bureau's guide to the geography of New York: the city has "one borough in each of the five counties" and "is
// coextensive with the five boroughs". The estimates file has no row of level 061 for them, so a borough's people are
// its county's: the row of level 050 whose state and county begin the borough's GEOID. The bake stops unless the part
// of the city in that county (level 157, the place of SUBDIVISION_PART_CITY) holds every one of them, which says from
// the file that the county is the borough. A place of the same name and state stops the bake too: there is none.
export const SUBDIVISION_PART_STATUS = 'G';
export const SUBDIVISION_PART_KIND = ' borough';
export const SUBDIVISION_PART_CITY = { NY: '51000' }; // New York city, the place code of the estimates file
const COUNTY = '050';
const PLACE_IN_COUNTY = '157';
// From this many people. 9.1 draws its own line here (a name of 5,000 people or more must be right), and the whole
// file stays under the 0.6 MB of 13 row 13 (MEASURED Dec 19, 2026: 588,116 bytes with gzip, 23,205 of them the towns and
// the five boroughs).
// RECKONED the same day: from 2,500 people (1,587 rows) the file would stand within 1,000 bytes of that limit.
export const SUBDIVISION_FROM_PEOPLE = 5000;
// The kinds these rows end in, the longer first. MEASURED Dec 19, 2026: the 1,599 rows of 5,000 people or more end in
// "town" (812) or "township" (787, of which 95 "charter township"); "plantation" is Maine's, all smaller.
const SUBDIVISION_TYPE_WORDS = ['charter township', 'township', 'town', 'plantation'];
// A place that has a town's name stands for the town where it lies within this many miles of the town's point: the
// village inside its town (Hempstead, New York), the city its township lies around. The app's own line: a storm's
// next town is one from 10 miles on (NEXT_TOWN_MILES, src/data/places.ts). Farther off it is another community, and
// the town is listed with its kind after its name: Clinton Township, Michigan (101,359 people; the village of Clinton
// is 65 miles away). MEASURED Dec 19, 2026: of the 620 such towns 536 lie within 10 miles of the place (521 within
// 5), 5 between 10 and 25, 79 farther than 25.
export const SUBDIVISION_PLACE_MILES = 10;
const COUNTY_SUBDIVISION = '061'; // the summary level of the estimates file's rows of this kind
// A town's zone is its state's, where the state has one (zones.json). Michigan has two. STATED by 49 CFR 71.5(a): the
// line between the eastern and the central zone runs along the lines of Gogebic, Iron, Dickinson and Menominee
// Counties, which are on Central time. A county subdivision's GEOID begins with its state and county.
const CENTRAL_COUNTIES = ['26043', '26053', '26071', '26109'];
const SUBDIVISION_ZONES = { MI: (geoid) => (CENTRAL_COUNTIES.includes(geoid.slice(0, 5)) ? 'America/Chicago' : 'America/New_York') };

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
/** The display name of a county subdivision: its gazetteer name without its closing kind ("Edison township" is Edison). */
export function subdivisionName(gazetteerName) {
  for (const word of SUBDIVISION_TYPE_WORDS) if (gazetteerName.endsWith(` ${word}`)) return gazetteerName.slice(0, -word.length - 1);
  return gazetteerName;
}
/** The kind a town carries after its name where a place elsewhere in its state has the name alone: "Township" (a charter township too) or "Town". */
export const subdivisionKind = (gazetteerName) => (gazetteerName.endsWith(' township') ? 'Township' : gazetteerName.endsWith(' town') ? 'Town' : '');
const EARTH_RADIUS_MILES = 3958.7613; // as src/data/places.ts
/** Miles between two points on the sphere. */
export function milesApart(lat1, lon1, lat2, lon2) {
  const rad = Math.PI / 180;
  const h = Math.sin(((lat2 - lat1) * rad) / 2) ** 2 + Math.cos(lat1 * rad) * Math.cos(lat2 * rad) * Math.sin(((lon2 - lon1) * rad) / 2) ** 2;
  return 2 * EARTH_RADIUS_MILES * Math.asin(Math.min(1, Math.sqrt(h)));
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

/**
 * The county subdivisions that the place list does not hold under their name, by the rules of 9.1.
 * A name that a place of the same state has is the place's. Where that place lies within SUBDIVISION_PLACE_MILES of
 * the town it stands for it, and the town is left out (`placeStands`); where it lies farther off the town is another
 * community and is listed with its kind after its name (`placeElsewhere`). Two towns of one name and one state: the
 * larger is kept, as 9.1 keeps the larger of two places (`sameName`).
 */
export async function bakeSubdivisions(places) {
  const [gaz, est] = await Promise.all([source(SUBDIVISION_SOURCE), source(SOURCES[1])]);
  const gazetteer = table(gaz.toString('utf8'), (l) => l.split('\t'));
  const estimated = table(est.toString('latin1'), csvLine);
  const estimates = new Map(estimated.filter((r) => r.SUMLEV === COUNTY_SUBDIVISION).map((r) => [r.STATE + r.COUNTY + r.COUSUB, Number(r.POPESTIMATE2024)]));
  const counties = new Map(estimated.filter((r) => r.SUMLEV === COUNTY).map((r) => [r.STATE + r.COUNTY, Number(r.POPESTIMATE2024)]));
  const cityInCounty = new Map(estimated.filter((r) => r.SUMLEV === PLACE_IN_COUNTY).map((r) => [r.STATE + r.COUNTY + r.PLACE, Number(r.POPESTIMATE2024)]));
  const count = { gazetteer: gazetteer.length, states: 0, governments: 0, noEstimate: 0, fromPeople: 0, placeStands: 0, placeElsewhere: 0, sameName: 0, parts: 0 };
  const placeOf = new Map(places.map((p) => [`${p.name}|${p.state}`, p]));
  const taken = new Set(places.map((p) => `${p.name}|${p.state}`));
  const ids = new Set(places.map((p) => placeId(p.name, p.state)));
  const rows = [];
  for (const r of gazetteer) {
    if (!SUBDIVISION_STATES.includes(r.USPS)) continue;
    count.states += 1;
    if (r.FUNCSTAT === SUBDIVISION_PART_STATUS) {
      const county = r.GEOID.slice(0, 5);
      const people = counties.get(county);
      if (!r.NAME.endsWith(SUBDIVISION_PART_KIND) || !(r.USPS in SUBDIVISION_PART_CITY)) throw new Error(`${r.USPS}|${r.NAME} is a part of a city of a kind this bake does not know`);
      if (!Number.isInteger(people) || cityInCounty.get(county + SUBDIVISION_PART_CITY[r.USPS]) !== people) throw new Error(`${r.USPS}|${r.NAME} is not the whole of its county ${county} in the estimates file`);
      const name = r.NAME.slice(0, -SUBDIVISION_PART_KIND.length);
      if (placeOf.has(`${name}|${r.USPS}`)) throw new Error(`${r.USPS}|${r.NAME} has the name of a place of its state`);
      count.parts += 1;
      rows.push({ geoid: r.GEOID, name, state: r.USPS, latitude: Number(Number(r.INTPTLAT).toFixed(4)), longitude: Number(Number(r.INTPTLONG).toFixed(4)), population: people, landSqMi: Number(r.ALAND_SQMI) });
      continue;
    }
    if (!SUBDIVISION_STATUS.includes(r.FUNCSTAT)) continue;
    count.governments += 1;
    if (!estimates.has(r.GEOID)) { count.noEstimate += 1; continue; }
    const population = estimates.get(r.GEOID);
    if (population < SUBDIVISION_FROM_PEOPLE) continue;
    count.fromPeople += 1;
    let name = subdivisionName(r.NAME);
    if (NEEDS_ALIAS.test(name) || /(^| )[a-z][^ ]*$/.test(name)) throw new Error(`${r.USPS}|${r.NAME} has ${population} people and needs a name (9.1)`);
    const latitude = Number(Number(r.INTPTLAT).toFixed(4));
    const longitude = Number(Number(r.INTPTLONG).toFixed(4));
    const place = placeOf.get(`${name}|${r.USPS}`);
    if (place) {
      const kind = subdivisionKind(r.NAME);
      if (kind === '' || milesApart(latitude, longitude, place.latitude, place.longitude) <= SUBDIVISION_PLACE_MILES || placeOf.has(`${name} ${kind}|${r.USPS}`)) { count.placeStands += 1; continue; }
      count.placeElsewhere += 1;
      name = `${name} ${kind}`;
    }
    rows.push({ geoid: r.GEOID, name, state: r.USPS, latitude, longitude, population, landSqMi: Number(r.ALAND_SQMI) });
  }
  rows.sort((a, b) => b.population - a.population || b.landSqMi - a.landSqMi || (a.name < b.name ? -1 : a.name > b.name ? 1 : 0) || (a.state < b.state ? -1 : 1));
  const kept = [];
  for (const r of rows) {
    const key = `${r.name}|${r.state}`;
    if (taken.has(key)) { count.sameName += 1; continue; }
    taken.add(key);
    r.id = placeId(r.name, r.state);
    if (ids.has(r.id)) throw new Error(`a county subdivision and another row share the id ${r.id}`);
    ids.add(r.id);
    kept.push(r);
  }
  kept.sort((a, b) => (a.geoid < b.geoid ? -1 : 1));
  return { count, subdivisions: kept };
}

async function main() {
  const { count, places } = await bake();
  const z = JSON.parse(readFileSync(ZONES, 'utf8'));
  for (const p of places) {
    p.zone = p.geoid in z.places ? z.places[p.geoid] : z.states[p.state];
    if (!Number.isInteger(p.zone) || !z.zones[p.zone]) throw new Error(`no zone for ${p.geoid} ${p.name}, ${p.state}: run node pipeline/places/zones.mjs`);
  }
  const head = { schema: 1, credit: 'U.S. Census Bureau', sources: SOURCES.map((x) => x.address), zoneCredit: 'National Weather Service; U.S. Census Bureau; U.S. Department of Transportation', zoneSources: z.sources, order: 'by GEOID', id: ID_RULE, count: { ...count, places: places.length }, zones: z.zones, fields: FIELDS };
  const columnsOf = (rows) => `"columns":{\n${FIELDS.map((f) => `${JSON.stringify(f)}:${JSON.stringify(rows.map((p) => p[f]))}`).join(',\n')}\n}`;
  const alone = `${JSON.stringify(head).slice(0, -1)},${columnsOf(places)}}\n`;
  const more = await bakeSubdivisions(places);
  for (const p of more.subdivisions) {
    const zone = p.state in z.states ? z.states[p.state] : z.zones.indexOf(SUBDIVISION_ZONES[p.state]?.(p.geoid));
    if (!Number.isInteger(zone) || !z.zones[zone]) throw new Error(`no zone for the county subdivision ${p.geoid} ${p.name}, ${p.state}`);
    p.zone = zone;
  }
  const block = { credit: 'U.S. Census Bureau', sources: [SUBDIVISION_SOURCE.address, SOURCES[1].address], states: SUBDIVISION_STATES, status: SUBDIVISION_STATUS, partStatus: SUBDIVISION_PART_STATUS, fromPeople: SUBDIVISION_FROM_PEOPLE, placeMiles: SUBDIVISION_PLACE_MILES, order: 'by GEOID', count: { ...more.count, subdivisions: more.subdivisions.length }, fields: FIELDS };
  const text = `${alone.slice(0, -2)},"subdivisions":${JSON.stringify(block).slice(0, -1)},${columnsOf(more.subdivisions)}}}\n`;
  mkdirSync(dirname(OUT), { recursive: true });
  writeFileSync(OUT, text);
  const gzip = (t) => gzipSync(t, { level: 9 }).length;
  console.log(JSON.stringify({ ...count, places: places.length, subdivisions: { ...more.count, subdivisions: more.subdivisions.length }, bytes: Buffer.byteLength(text), gzipBytes: gzip(text), placesAloneBytes: Buffer.byteLength(alone), placesAloneGzipBytes: gzip(alone) }));
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) await main();
