// The land's bake, step 1 of 3: fetch (kit/spec/DATA.md 7.4; kit/03-METHOD.md part 13).
//
// What it fetches, into a folder outside the repo (default /tmp/land-src):
// - Natural Earth, 1 to 50 million: the coastline, the state lines, the lakes, and the states as shapes (the shapes
//   say which land is one of the lower 48; the three line files do not).
// - Terrain Tiles, terrarium format, zoom 7, for latitude 20 to 55 north and longitude 130 to 60 west: 26 columns by
//   17 rows, 442 tiles of 256 px.
//
// Every call goes through one counted fetch that throws at CALLS_MOST calls a run. A run fetches only what the folder
// does not hold yet and stops by itself under the cap, so the whole set comes in several runs:
//   node scripts/land/fetch.mjs [folder]     (again until it prints "left 0")
import { existsSync, mkdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

/** The most calls one run may make to a real host (the lead's ruling D55). */
export const CALLS_MOST = 60;
/** A run stops asking here, under the cap, and says what is left. */
const CALLS_A_RUN = 58;
const AT_ONCE = 8;

export const BOX = { south: 20, north: 55, west: -130, east: -60 };
export const ZOOM = 7;
const NATURAL_EARTH = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson/';
const TILES = 'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/';
export const SHAPES = ['ne_50m_coastline', 'ne_50m_admin_1_states_provinces_lines', 'ne_50m_lakes', 'ne_50m_admin_1_states_provinces'];

/** The tile column of a longitude and the tile row of a latitude at a zoom (Web Mercator). */
export function tileOf(latitude, longitude, zoom) {
  const n = 2 ** zoom;
  const lat = (latitude * Math.PI) / 180;
  return { x: Math.floor(((longitude + 180) / 360) * n), y: Math.floor(((1 - Math.asinh(Math.tan(lat)) / Math.PI) / 2) * n) };
}

/** The tiles of the box at the zoom: first and last column, first (north) and last (south) row. */
export function tileRange(box = BOX, zoom = ZOOM) {
  const nw = tileOf(box.north, box.west, zoom), se = tileOf(box.south, box.east, zoom);
  return { x0: nw.x, x1: se.x, y0: nw.y, y1: se.y };
}

export function wanted() {
  const list = SHAPES.map((name) => ({ file: `${name}.geojson`, address: `${NATURAL_EARTH}${name}.geojson` }));
  const { x0, x1, y0, y1 } = tileRange();
  for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) list.push({ file: `z${ZOOM}-${x}-${y}.png`, address: `${TILES}${ZOOM}/${x}/${y}.png` });
  return list;
}

let calls = 0;
async function countedFetch(address) {
  if (calls >= CALLS_MOST) throw new Error(`counted fetch: ${CALLS_MOST} calls made in this run, no more`);
  calls += 1;
  return fetch(address);
}

async function main() {
  const folder = process.argv[2] ?? '/tmp/land-src';
  mkdirSync(folder, { recursive: true });
  const all = wanted();
  const missing = all.filter((item) => !existsSync(join(folder, item.file)) || statSync(join(folder, item.file)).size === 0);
  const now = missing.slice(0, CALLS_A_RUN);
  let bytes = 0, failed = 0;
  for (let at = 0; at < now.length; at += AT_ONCE) {
    await Promise.all(now.slice(at, at + AT_ONCE).map(async (item) => {
      const reply = await countedFetch(item.address);
      if (!reply.ok) { failed += 1; console.log(`  ${reply.status} ${item.address}`); return; }
      const body = Buffer.from(await reply.arrayBuffer());
      writeFileSync(join(folder, item.file), body);
      bytes += body.length;
    }));
  }
  console.log(`land fetch: wanted ${all.length}, held before ${all.length - missing.length}, calls ${calls} of ${CALLS_MOST} at most, fetched ${now.length - failed} (${bytes} bytes), failed ${failed}, left ${missing.length - now.length + failed}`);
}

if (import.meta.url === `file://${process.argv[1]}`) await main();
