// The land's bake, the towns (kit/spec/MOTION.md 8.2, the edge of night: "dark with city lights beyond"): the towns of the
// lower 48 whose lights the Map's night side shows, written into public/land/land.json as `towns`.
//
// Source: Natural Earth, 1 to 10 million, populated places (public domain; the terms the land's other shapes came under).
// Kept: the places of the United States outside Alaska and Hawaii, with their latitude and longitude to a hundredth of a
// degree and the people of the place in thousands, the largest first. Which of them stand on the slab is the drawer's to
// say (src/world/land/towns.ts): the bake knows no outline.
//
// Run after bake.py, read.mjs and first.mjs (bake.py writes the sheet whole):
//   node scripts/land/towns.mjs [folder]     fetches the one file into the folder if it is not there (default /tmp/land-src)
//   node scripts/land/towns.mjs --check      says whether the sheet's towns are what the folder's file gives
// Every call to a real host goes through one counted fetch that throws at CALLS_MOST calls a run (the lead's ruling D55).
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const SHEET = join(ROOT, 'public', 'land', 'land.json');
const CALLS_MOST = 60;
const FILE = 'ne_10m_populated_places_simple.geojson';
const ADDRESS = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/' + FILE;
const NOT_THE_48 = new Set(['Alaska', 'Hawaii']);

let calls = 0;
async function countedFetch(address) {
  if (calls >= CALLS_MOST) throw new Error(`counted fetch: ${CALLS_MOST} calls made in this run, no more`);
  calls += 1;
  return fetch(address);
}

/** The towns of a populated-places file: latitude and longitude in hundredths of a degree, people in thousands, the largest first. */
export function townsOf(places) {
  const kept = [];
  for (const one of places.features) {
    const p = one.properties;
    if (p.adm0_a3 !== 'USA' || NOT_THE_48.has(p.adm1name)) continue;
    const [longitude, latitude] = one.geometry.coordinates;
    const thousands = Math.round(Number(p.pop_max) / 1000);
    if (!(thousands >= 1) || !Number.isFinite(latitude) || !Number.isFinite(longitude)) continue;
    kept.push([Math.round(latitude * 100), Math.round(longitude * 100), thousands, String(p.name)]);
  }
  kept.sort((a, b) => b[2] - a[2] || a[0] - b[0] || a[1] - b[1] || (a[3] < b[3] ? -1 : 1));
  return kept.map(([latitude, longitude, thousands]) => [latitude, longitude, thousands]);
}

async function main() {
  const check = process.argv.includes('--check');
  const folder = process.argv.slice(2).find((one) => !one.startsWith('--')) ?? '/tmp/land-src';
  const held = join(folder, FILE);
  if (!existsSync(held) || statSync(held).size === 0) {
    if (check) throw new Error(`towns: ${held} is not there; run without --check to fetch it`);
    mkdirSync(folder, { recursive: true });
    const reply = await countedFetch(ADDRESS);
    if (!reply.ok) throw new Error(`towns: ${reply.status} ${ADDRESS}`);
    writeFileSync(held, Buffer.from(await reply.arrayBuffer()));
  }
  console.log(`towns: calls ${calls} of ${CALLS_MOST} at most`);
  const towns = townsOf(JSON.parse(readFileSync(held, 'utf8')));
  const sheet = JSON.parse(readFileSync(SHEET, 'utf8'));
  const made = {
    note: 'the towns whose lights the night side shows: latitude and longitude in hundredths of a degree and the people of the place in thousands, three numbers a town, the largest first',
    from: 'Natural Earth, 1 to 10 million, populated places', address: ADDRESS, terms: 'https://www.naturalearthdata.com/about/terms-of-use/',
    count: towns.length, places: towns.flat(),
  };
  if (check) {
    if (JSON.stringify(sheet.towns) !== JSON.stringify(made)) throw new Error('towns: the sheet\'s towns are not what the file gives now');
    console.log(`towns: the sheet's ${towns.length} towns are what the file gives now`);
    return;
  }
  sheet.towns = made;
  // The sheet as the bake writes it (one space a level), the towns' numbers on one line.
  const text = JSON.stringify(sheet, (key, value) => (key === 'places' && Array.isArray(value) ? `@@${JSON.stringify(value)}@@` : value), 1).replace(/"@@(\[.*?\])@@"/g, '$1');
  writeFileSync(SHEET, text + '\n');
  console.log(`towns: ${towns.length} towns written into public/land/land.json; the largest ${towns.slice(0, 3).map((one) => one.join(' ')).join('; ')}; the smallest ${towns[towns.length - 1].join(' ')}`);
}

if (import.meta.url === `file://${process.argv[1]}`) await main();
