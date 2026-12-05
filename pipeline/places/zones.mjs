// The time zone of every place of the place list (DATA.md section 3: "PLACES carries a zone for every place").
//   node pipeline/places/zones.mjs      writes pipeline/places/zones.json, which bake.mjs reads
// Sources, both public and of the United States government:
//   1. The National Weather Service's table of counties and forecast zones, which gives a time zone letter a county.
//   2. The Census Bureau's county lines, to find the county a place's point lies in.
//   3. Where the table gives a county two zones, or cannot be trusted (see ASK), the Weather Service's own answer
//      for the place's point (POINT, `properties.timeZone`).
// A state whose every county has one letter needs no county at all: its places take the state's zone.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { bake } from './bake.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT = join(HERE, 'zones.json');
const CACHE = process.env.PLACES_CACHE ?? join(tmpdir(), 'places');
export const ZONE_SOURCES = [
  { key: 'table', file: 'bp16ap26.dbx', address: 'https://www.weather.gov/source/gis/Shapefiles/County/bp16ap26.dbx' },
  { key: 'counties', file: 'county.zip', inside: 'cb_2023_us_county_500k.kml', address: 'https://www2.census.gov/geo/tiger/GENZ2023/kml/cb_2023_us_county_500k.zip' },
  { key: 'point', address: 'https://api.weather.gov/points/{latitude},{longitude}' },
  { key: 'nations', file: 'aiannh.zip', inside: 'cb_2023_us_aiannh_500k.kml', address: 'https://www2.census.gov/geo/tiger/GENZ2023/kml/cb_2023_us_aiannh_500k.zip' },
];
// The table's letters. A capital keeps daylight time, a small letter does not.
export const LETTERS = { E: 'America/New_York', C: 'America/Chicago', M: 'America/Denver', P: 'America/Los_Angeles', A: 'America/Anchorage', H: 'Pacific/Honolulu', m: 'America/Phoenix', V: 'America/Puerto_Rico' };
// Three rules made by hand, because the table and POINT are both wrong there (found Dec 5, 2026):
// 1. Arizona. The table gives Maricopa, La Paz and Yuma the letter M and Pinal three letters, and POINT answers
//    America/Phoenix at Window Rock. So Arizona takes no letter: every place is America/Phoenix, except a place whose
//    point lies inside the Navajo Nation as the Census Bureau draws it (the Hopi land is a hole in that shape), which
//    keeps daylight time and is America/Denver.
// 2. The Aleutian Islands west of 169 degrees 30 minutes west (Atka, Adak) is on Hawaii-Aleutian time with daylight time: America/Adak.
//    POINT answers America/Anchorage there. STATED: the line is the one of 49 CFR 71.
// 3. West Wendover, Nevada is on Mountain time. STATED: moved by the Department of Transportation in 1999.
const ARIZONA = { state: 'AZ', zone: 'America/Phoenix', nation: 'Navajo Nation', nationZone: 'America/Denver' };
const ALEUTIAN = { state: 'AK', westOf: -169.5, southOf: 55, zone: 'America/Adak' }; // south of 55 north: the Pribilof Islands and St. Lawrence Island keep Alaska time
const BY_HAND = { 'NV|West Wendover': 'America/Denver' };
const ASK = new Set();

async function source(s) {
  mkdirSync(CACHE, { recursive: true });
  const path = join(CACHE, s.file);
  if (!existsSync(path)) {
    const reply = await fetch(s.address);
    if (!reply.ok) throw new Error(`${s.address} answered ${reply.status}`);
    writeFileSync(path, Buffer.from(await reply.arrayBuffer()));
  }
  return s.inside ? execFileSync('unzip', ['-p', path, s.inside], { maxBuffer: 256 * 1024 * 1024 }) : readFileSync(path);
}
const inside = (ring, x, y) => {
  let hit = false;
  for (let i = 0, j = ring.length - 2; i < ring.length; j = i, i += 2) {
    const xi = ring[i]; const yi = ring[i + 1]; const xj = ring[j]; const yj = ring[j + 1];
    if ((yi > y) !== (yj > y) && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) hit = !hit;
  }
  return hit;
};
async function ask(p) {
  for (let attempt = 0; attempt < 4; attempt += 1) {
    try {
      const r = await fetch(`https://api.weather.gov/points/${p.latitude},${p.longitude}`, { headers: { accept: 'application/geo+json', 'user-agent': 'weather-app place list' } });
      if (r.status === 200) { const z = (await r.json()).properties.timeZone; if (z) return z; }
    } catch { /* asked again */ }
    await new Promise((done) => setTimeout(done, 1500));
  }
  return null;
}

async function main() {
  const { places } = await bake();
  const tableText = (await source(ZONE_SOURCES[0])).toString('latin1');
  const byState = new Map(); const byCounty = new Map();
  for (const line of tableText.split(/\r?\n/)) {
    const c = line.split('|'); if (c.length < 8) continue;
    for (const [map, key] of [[byState, c[0]], [byCounty, c[6]]]) { if (!map.has(key)) map.set(key, new Set()); map.get(key).add(c[7]); }
  }
  const one = (set) => (set && set.size === 1 && LETTERS[[...set][0]] ? LETTERS[[...set][0]] : null);
  const zones = []; const index = (name) => { let i = zones.indexOf(name); if (i < 0) { zones.push(name); i = zones.length - 1; } return i; };
  for (const name of Object.values(LETTERS)) index(name);
  const states = {}; const byGeoid = {}; const asked = {}; const count = { byState: 0, byCounty: 0, byPoint: 0, noCounty: 0, nearestCounty: 0 };
  // The Navajo Nation's shapes, each an outer line and its holes.
  const nationKml = (await source(ZONE_SOURCES[3])).toString('utf8');
  const nation = [];
  for (const mark of nationKml.split('<Placemark').slice(1)) {
    if (/name="NAME">([^<]+)</.exec(mark)?.[1] !== ARIZONA.nation) continue;
    const line = (text) => { const out = []; for (const t of text.trim().split(/\s+/)) { const [x, y] = t.split(','); out.push(Number(x), Number(y)); } return out; };
    for (const poly of mark.split('<Polygon>').slice(1)) nation.push({ outer: line(/<outerBoundaryIs>[\s\S]*?<coordinates>([^<]+)</.exec(poly)[1]), holes: [...poly.matchAll(/<innerBoundaryIs>[\s\S]*?<coordinates>([^<]+)</g)].map((m) => line(m[1])) });
  }
  if (nation.length === 0) throw new Error('the Navajo Nation is not in the Census file');
  const inNation = (p) => nation.some((n) => inside(n.outer, p.longitude, p.latitude) && !n.holes.some((h) => inside(h, p.longitude, p.latitude)));
  count.byHand = 0; count.navajo = 0; count.nationShapes = nation.length;
  const byHand = (p) => {
    if (BY_HAND[`${p.state}|${p.name}`]) return BY_HAND[`${p.state}|${p.name}`];
    if (p.state === ALEUTIAN.state && p.longitude < ALEUTIAN.westOf && p.longitude > -180 && p.latitude < ALEUTIAN.southOf) return ALEUTIAN.zone;
    if (p.state === ARIZONA.state) { if (inNation(p)) { count.navajo += 1; return ARIZONA.nationZone; } return ARIZONA.zone; }
    return null;
  };
  const hard = places.filter((p) => { const h = byHand(p); if (h) { byGeoid[p.geoid] = index(h); count.byHand += 1; return false; } const z = one(byState.get(p.state)); if (z) { states[p.state] = index(z); count.byState += 1; return false; } return true; });
  const wanted = new Set(hard.map((p) => p.state));
  // The county lines of the states that need them.
  const kml = (await source(ZONE_SOURCES[1])).toString('utf8');
  const counties = [];
  for (const mark of kml.split('<Placemark').slice(1)) {
    const state = /name="STUSPS">([^<]+)</.exec(mark)?.[1]; if (!wanted.has(state)) continue;
    const fips = /name="GEOID">([^<]+)</.exec(mark)[1];
    const rings = [...mark.matchAll(/<outerBoundaryIs>[\s\S]*?<coordinates>([^<]+)</g)].map((m) => { const out = []; for (const t of m[1].trim().split(/\s+/)) { const [x, y] = t.split(','); out.push(Number(x), Number(y)); } return out; });
    for (const ring of rings) { let w = 999; let e = -999; let s = 999; let n = -999; for (let i = 0; i < ring.length; i += 2) { w = Math.min(w, ring[i]); e = Math.max(e, ring[i]); s = Math.min(s, ring[i + 1]); n = Math.max(n, ring[i + 1]); } counties.push({ fips, state, ring, w, e, s, n }); }
  }
  const toAsk = [];
  for (const p of hard) {
    let c = counties.find((k) => k.state === p.state && p.longitude >= k.w && p.longitude <= k.e && p.latitude >= k.s && p.latitude <= k.n && inside(k.ring, p.longitude, p.latitude));
    if (!c) { // a point just off the drawn shore: the county of the same state with the nearest corner
      count.noCounty += 1; let best = Infinity;
      for (const k of counties) { if (k.state !== p.state) continue; for (let i = 0; i < k.ring.length; i += 2) { const d = (k.ring[i] - p.longitude) ** 2 + (k.ring[i + 1] - p.latitude) ** 2; if (d < best) { best = d; c = k; } } }
      count.nearestCounty += 1;
    }
    const z = ASK.has(c.fips) ? null : one(byCounty.get(c.fips));
    if (z) { byGeoid[p.geoid] = index(z); count.byCounty += 1; } else toAsk.push({ p, fips: c.fips });
  }
  // Two at a time, as the other checks of POINT do.
  const queue = [...toAsk];
  await Promise.all(Array.from({ length: 2 }, async () => { while (queue.length > 0) { const { p, fips } = queue.shift(); const z = await ask(p); if (!z) throw new Error(`POINT gave no zone for ${p.geoid} ${p.name}, ${p.state}`); byGeoid[p.geoid] = index(z); asked[p.geoid] = { name: p.name, state: p.state, county: fips, table: [...(byCounty.get(fips) ?? [])].join(','), zone: z }; count.byPoint += 1; } }));
  const out = { made: 'node pipeline/places/zones.mjs', sources: ZONE_SOURCES.map((s) => s.address), letters: LETTERS, count, zones, states, places: byGeoid, asked };
  writeFileSync(OUT, `${JSON.stringify(out)}\n`);
  console.log(JSON.stringify({ ...count, zones, askedCounties: [...new Set(toAsk.map((a) => a.fips))].sort() }));
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) await main();
