// npm run places: checks the baked place list (data/places/places.json) against DATA.md 9.1, 9.2 and 8.4.
// Prints one line per check and ends with the count; the exit code is the number that failed.
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';
import { FIELDS, ID_RULE, SOURCES, placeId } from '../pipeline/places/bake.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const FILE = join(ROOT, 'data', 'places', 'places.json');
const readJson = (path) => JSON.parse(readFileSync(path, 'utf8'));

// Every figure below is DATA.md's own (9.1, 9.2, 8.4, 13 row 13), MEASURED there Dec 4, 2026 with the real files.
const KIT = {
  gazetteer: 32333, inactive: 34, active: 32299, estimate2024: 19479, census2010: 9811, noPopulation: 3009, pairs: 213, dropped: 225,
  states: 52, // the 50 states, the District of Columbia and Puerto Rico (12.6)
  gzipBytesUnder: 600000, // 13 row 13: under 0.6 MB compressed
  aliases: [['Nashville', 'TN'], ['Louisville', 'KY'], ['Honolulu', 'HI'], ['Lexington', 'KY'], ['Augusta', 'GA'], ['Macon', 'GA'], ['Athens', 'GA'], ['Ventura', 'CA'], ['Paso Robles', 'CA'], ['Boise', 'ID'], ['Butte', 'MT']],
  odd: /government|County|\/|[()[\]]/, aliasFromPeople: 5000,
  typeWords: ['city', 'town', 'village', 'borough', 'CDP', 'municipality', 'comunidad', 'zona urbana'],
  shown: 6,
  sea: [['Seattle', 'WA', 780995], ['SeaTac', 'WA', 34024], ['Seaside', 'CA', 31524], ['Seal Beach', 'CA', 24421], ['Searcy', 'AR', 23997], ['Seagoville', 'TX', 20124]],
  firsts: [['Sea, OR', 'Seaside', 'OR'], ['Wash', 'Washington', 'DC'], ['Nash', 'Nashville', 'TN'], ['Baton', 'Baton Rouge', 'LA']],
  // Not the kit's: places whose zone is known beyond doubt, one for every rule of pipeline/places/zones.mjs.
  zones: [['denver-co', 'America/Denver'], ['nampa-id', 'America/Denver'], ['seattle-wa', 'America/Los_Angeles'], ['atlanta-ga', 'America/New_York'], ['chicago-il', 'America/Chicago'],
    ['phoenix-az', 'America/Phoenix'], ['yuma-az', 'America/Phoenix'], ['flagstaff-az', 'America/Phoenix'], ['window-rock-az', 'America/Denver'], ['kayenta-az', 'America/Denver'], ['kykotsmovi-village-az', 'America/Phoenix'],
    ['adak-ak', 'America/Adak'], ['atka-ak', 'America/Adak'], ['st-paul-ak', 'America/Anchorage'], ['anchorage-ak', 'America/Anchorage'], ['honolulu-hi', 'Pacific/Honolulu'], ['san-juan-pr', 'America/Puerto_Rico'],
    ['west-wendover-nv', 'America/Denver'], ['las-vegas-nv', 'America/Los_Angeles'], ['pensacola-fl', 'America/Chicago'], ['miami-fl', 'America/New_York'], ['coeur-d-alene-id', 'America/Los_Angeles'],
    ['el-paso-tx', 'America/Denver'], ['dallas-tx', 'America/Chicago'], ['gary-in', 'America/Chicago'], ['indianapolis-in', 'America/New_York'], ['louisville-ky', 'America/New_York'], ['nashville-tn', 'America/Chicago'],
    ['knoxville-tn', 'America/New_York'], ['rapid-city-sd', 'America/Denver'], ['scottsbluff-ne', 'America/Denver'], ['dickinson-nd', 'America/Denver'], ['detroit-mi', 'America/New_York'], ['iron-mountain-mi', 'America/Chicago']],
  twoZoneStates: ['AK', 'AZ', 'FL', 'ID', 'IN', 'KS', 'KY', 'MI', 'ND', 'NE', 'NV', 'OR', 'SD', 'TN', 'TX'],
  nextTown: { from: [33.77, -84.30], heading: 60, either: 25, miles: [10, 75], name: 'Athens', bearing: 77, away: 55, population: 128691 }, // 8.4
};
const RAD = Math.PI / 180;

let failed = 0;
let lines = 0;
function check(name, ok, detail = '') {
  lines += 1;
  if (!ok) failed += 1;
  console.log(`${ok ? 'ok  ' : 'FAIL'} places: ${name}${!ok && detail ? ` (${detail})` : ''}`);
}

/** The ranking of 9.2, written plainly here so the list can be checked without the app. */
const plain = (text) => text.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
export function rank(places, typed, shown = KIT.shown) {
  const [first, after] = typed.split(',').map((t) => plain(t.trim()));
  if (first.length < 2) return [];
  const group = (p) => { const n = plain(p.name); if (n.startsWith(first)) return 0; return n.split(/[\s-]+/).slice(1).some((w) => w.startsWith(first)) ? 1 : 2; };
  return places
    .filter((p) => (after === undefined || after === '' || plain(p.state) === after) && group(p) < 2)
    .sort((a, b) => group(a) - group(b) || (a.population === 0) - (b.population === 0) || b.population - a.population || (a.population === 0 ? b.landSqMi - a.landSqMi : 0) || (a.name < b.name ? -1 : a.name > b.name ? 1 : 0) || (a.state < b.state ? -1 : 1))
    .slice(0, shown);
}
const milesBetween = (a, b) => 2 * 3958.8 * Math.asin(Math.sqrt(Math.sin(((b[0] - a[0]) * RAD) / 2) ** 2 + Math.cos(a[0] * RAD) * Math.cos(b[0] * RAD) * Math.sin(((b[1] - a[1]) * RAD) / 2) ** 2));
const bearing = (a, b) => (Math.atan2(Math.sin((b[1] - a[1]) * RAD) * Math.cos(b[0] * RAD), Math.cos(a[0] * RAD) * Math.sin(b[0] * RAD) - Math.sin(a[0] * RAD) * Math.cos(b[0] * RAD) * Math.cos((b[1] - a[1]) * RAD)) / RAD + 360) % 360;
const insideRing = (ring, lon, lat) => { let hit = false; for (let i = 0, j = ring.length - 1; i < ring.length; j = i, i += 1) if (ring[i][1] > lat !== ring[j][1] > lat && lon < ((ring[j][0] - ring[i][0]) * (lat - ring[i][1])) / (ring[j][1] - ring[i][1]) + ring[i][0]) hit = !hit; return hit; };

export function readPlaces(file = FILE) {
  const body = readJson(file);
  const n = body.columns[body.fields[0]].length;
  return { body, places: Array.from({ length: n }, (_, i) => { const p = Object.fromEntries(body.fields.map((f) => [f, body.columns[f][i]])); p.id = placeId(p.name, p.state); return p; }) };
}

function main() {
  check('the file data/places/places.json is there', existsSync(FILE));
  if (!existsSync(FILE)) return;
  const text = readFileSync(FILE, 'utf8');
  const { body, places } = readPlaces();
  const c = body.count;
  check(`9.1: the fields are ${FIELDS.join(', ')}, one list a field, all of one length, and the id rule is written in the file`, JSON.stringify(body.fields) === JSON.stringify(FIELDS) && JSON.stringify(Object.keys(body.columns)) === JSON.stringify(FIELDS) && FIELDS.every((f) => body.columns[f].length === places.length) && body.id === ID_RULE && body.schema === 1);
  check('9.1: the three public files of section 2 are named, and the credit line is "U.S. Census Bureau"', JSON.stringify(body.sources) === JSON.stringify(SOURCES.map((s) => s.address)) && body.credit === 'U.S. Census Bureau');
  check(`9.1: ${KIT.gazetteer} gazetteer rows, ${KIT.inactive} inactive, ${KIT.active} kept`, c.gazetteer === KIT.gazetteer && c.inactive === KIT.inactive && c.active === KIT.active, JSON.stringify(c));
  check(`9.1: population from the 2024 estimate for ${KIT.estimate2024} rows, the 2010 count for ${KIT.census2010} more, 0 for ${KIT.noPopulation}`, c.estimate2024 === KIT.estimate2024 && c.census2010 === KIT.census2010 && c.noPopulation === KIT.noPopulation && c.estimate2024 + c.census2010 + c.noPopulation === c.active, JSON.stringify(c));
  check(`9.1: ${KIT.pairs} pairs of one name and one state, which drops ${KIT.dropped} rows, leaving ${KIT.active - KIT.dropped} places`, c.pairs === KIT.pairs && c.dropped === KIT.dropped && places.length === KIT.active - KIT.dropped && c.places === places.length, `${places.length} places`);
  const gz = gzipSync(text, { level: 9 }).length;
  check(`13 row 13: the list is under 0.6 MB compressed (${gz} bytes with gzip, ${Buffer.byteLength(text)} plain)`, gz < KIT.gzipBytesUnder, `${gz}`);
  const ids = new Set(places.map((p) => p.id));
  const keys = new Set(places.map((p) => `${p.name}|${p.state}`));
  check('9.1: no two places share a name and a state, or a place id, and the GEOIDs are 7 digits, each once, in order', ids.size === places.length && keys.size === places.length && places.every((p, i) => /^\d{7}$/.test(p.geoid) && (i === 0 || places[i - 1].geoid < p.geoid)));
  check('9.1: every id is lower case letters, digits and hyphens, ending in the state code', places.every((p) => /^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.id) && p.id.endsWith(`-${p.state.toLowerCase()}`)), places.filter((p) => !/^[a-z0-9]+(-[a-z0-9]+)*$/.test(p.id)).slice(0, 3).map((p) => p.id).join(', '));
  const decimals = (x) => (String(x).split('.')[1] ?? '').length;
  check('9.1: latitude and longitude to 4 decimals, inside the United States and Puerto Rico; population a whole number; land area not negative', places.every((p) => decimals(p.latitude) <= 4 && decimals(p.longitude) <= 4 && p.latitude > 17 && p.latitude < 72 && (p.longitude < -64 || p.longitude > 172) && Number.isInteger(p.population) && p.population >= 0 && p.landSqMi >= 0));
  const states = new Set(places.map((p) => p.state));
  check(`12.6: places of ${KIT.states} states and districts alone, DC and PR among them`, states.size === KIT.states && states.has('DC') && states.has('PR'), `${states.size}`);
  const closing = places.filter((p) => /\(balance\)$/.test(p.name) || KIT.typeWords.some((w) => p.name.endsWith(` ${w}`)));
  // A name may end in "City" or "Town" in capitals (Kansas City, Chincoteague Town is not one); the type word is the lower case one.
  check('9.1: no display name ends in "(balance)" or in a type word', closing.length === 0, closing.slice(0, 5).map((p) => `${p.name} ${p.state}`).join(', '));
  for (const [name, state] of KIT.aliases) check(`9.1: alias, ${name} ${state} is in the list under that name`, places.some((p) => p.name === name && p.state === state && p.population > 0));
  const odd = places.filter((p) => KIT.odd.test(p.name) && p.population >= KIT.aliasFromPeople);
  check(`9.1: no place of ${KIT.aliasFromPeople} people or more still holds "government", "County", a slash or a bracket in its name`, odd.length === 0, odd.map((p) => `${p.name} ${p.state}`).join(', '));
  const sea = rank(places, 'Sea');
  check(`9.2: "Sea" gives ${KIT.sea.map(([n, s, pop]) => `${n} ${s} (${pop})`).join(', ')}`, JSON.stringify(sea.map((p) => [p.name, p.state, p.population])) === JSON.stringify(KIT.sea), sea.map((p) => `${p.name} ${p.state} ${p.population}`).join(', '));
  for (const [typed, name, state] of KIT.firsts) { const got = rank(places, typed)[0]; check(`9.2: "${typed}" gives ${name} ${state} first`, Boolean(got) && got.name === name && got.state === state, got ? `${got.name} ${got.state}` : 'none'); }
  check('9.2: one typed letter gives nothing, and letter case and accents are ignored', rank(places, 'S').length === 0 && JSON.stringify(rank(places, 'sEa')) === JSON.stringify(sea) && rank(places, 'canovanas')[0]?.state === 'PR', rank(places, 'canovanas')[0]?.name);
  const empty = rank(places.filter((p) => p.population === 0 || p.name === 'Seattle'), 'Se');
  check('9.2: places with population 0 come after all others, larger land area first', empty[0].name === 'Seattle' && empty.slice(1).every((p, i) => p.population === 0 && (i === 0 || empty[i].landSqMi >= p.landSqMi)));
  // The showcase's own places are in the list under the same ids.
  const showcase = readJson(join(ROOT, 'pipeline', 'showcase', 'places.json'));
  const byId = new Map(places.map((p) => [p.id, p]));
  const far = showcase.filter((s) => !byId.has(s.id) || byId.get(s.id).name !== s.name || milesBetween([s.latitude, s.longitude], [byId.get(s.id).latitude, byId.get(s.id).longitude]) > 15);
  check(`10.3: the ${showcase.length} places of the showcase day are in the list under the same id and name, within 15 miles of the showcase's point`, far.length === 0, far.map((s) => s.id).join(', '));
  // 8.4 and 8.1 with the showcase day's warning.
  const t = KIT.nextTown;
  const ahead = places.map((p) => ({ p, miles: milesBetween(t.from, [p.latitude, p.longitude]), deg: bearing(t.from, [p.latitude, p.longitude]) })).filter((x) => x.miles >= t.miles[0] && x.miles <= t.miles[1] && Math.abs(((x.deg - t.heading + 540) % 360) - 180) <= t.either).sort((a, b) => b.p.population - a.p.population)[0];
  check(`8.4: from Decatur, Georgia, heading ${t.heading} degrees, the next town is ${t.name} (bearing ${t.bearing} degrees, ${t.away} miles, population ${t.population})`, Boolean(ahead) && ahead.p.name === t.name && Math.round(ahead.deg) === t.bearing && Math.round(ahead.miles) === t.away && ahead.p.population === t.population, ahead ? `${ahead.p.name}, ${ahead.deg.toFixed(1)} degrees, ${ahead.miles.toFixed(1)} miles, ${ahead.p.population}` : 'none');
  const warning = readJson(join(ROOT, 'data', 'showcase', 'day', 'alerts.json')).features.find((f) => f.geometry?.type === 'Polygon');
  const inPolygon = places.filter((p) => insideRing(warning.geometry.coordinates[0], p.longitude, p.latitude)).sort((a, b) => b.population - a.population)[0];
  check('8.1: the largest place whose point lies inside the showcase day\'s polygon is Atlanta, Georgia', Boolean(inPolygon) && inPolygon.id === 'atlanta-ga', inPolygon ? inPolygon.id : 'none');
  // The zone of a place (DATA section 3; D52): an index into the head's list of zone names.
  const zones = body.zones ?? [];
  const minutes = (zone, iso) => { const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' }).formatToParts(new Date(iso)).map((x) => [x.type, Number(x.value)])); return Math.round((Date.UTC(parts.year, parts.month - 1, parts.day, parts.hour, parts.minute, parts.second) - Date.parse(iso)) / 60000); };
  const known = zones.filter((z) => { try { minutes(z, '2026-06-19T02:00:00Z'); return true; } catch { return false; } });
  check(`zone: the head lists ${zones.length} zone names, each one this machine's clock rules know`, zones.length > 0 && known.length === zones.length && new Set(zones).size === zones.length, zones.filter((z) => !known.includes(z)).join(', '));
  const noZone = places.filter((p) => !Number.isInteger(p.zone) || p.zone < 0 || p.zone >= zones.length);
  check(`zone: every one of the ${places.length} places carries an index into that list`, noZone.length === 0, noZone.slice(0, 5).map((p) => p.id).join(', '));
  for (const [id, zone] of KIT.zones) { const p = byId.get(id); check(`zone: ${id} is ${zone}`, Boolean(p) && zones[p.zone] === zone, p ? zones[p.zone] : 'not in the list'); }
  const denver = byId.get('denver-co'); const phoenix = byId.get('phoenix-az');
  check('zone: Denver is 360 minutes behind UTC at the showcase instant (June 19, 2026, 01:42 UTC) and 420 behind on Dec 5, 2026; Phoenix is 420 behind at both',
    minutes(zones[denver.zone], '2026-06-19T01:42:00Z') === -360 && minutes(zones[denver.zone], '2026-12-05T12:00:00Z') === -420 && minutes(zones[phoenix.zone], '2026-06-19T01:42:00Z') === -420 && minutes(zones[phoenix.zone], '2026-12-05T12:00:00Z') === -420);
  const perState = new Map(); for (const p of places) { if (!perState.has(p.state)) perState.set(p.state, new Set()); perState.get(p.state).add(zones[p.zone]); }
  const twoZones = [...perState].filter(([, set]) => set.size > 1).map(([st]) => st).sort();
  check(`zone: the states with places in more than one zone are ${KIT.twoZoneStates.join(', ')}`, JSON.stringify(twoZones) === JSON.stringify(KIT.twoZoneStates), twoZones.join(', '));
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  main();
  console.log(`${lines} checks, ${failed} failed`);
  process.exit(failed);
}
