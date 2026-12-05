// DATA.md 13, row 18, second set: POINT for the 100 most populous places whose county touches the sea or the
// Great Lakes, at the place list's own points.
//   node lab/sources/point-coast-places.mjs [how many, 100 if not given]
// Which counties: NOAA's Office for Coastal Management, the table "Updated Shoreline Counties", field
// New_ShorelineCounty = 1 (counties next to the open ocean, the major estuaries and the Great Lakes).
// Which county a place is in: the Census Bureau's county lines. Both are fetched once into a folder outside the repo.
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { readPlaces } from '../../tools/places.mjs';

const MANY = Number(process.argv[2] ?? 100);
const CACHE = process.env.PLACES_CACHE ?? join(tmpdir(), 'places');
const SHORE = 'https://www.coast.noaa.gov/arcgis/rest/services/Landcover/Coastal_County_Update_Review/MapServer/8/query?where=1%3D1&outFields=*&returnGeometry=false&f=json';
const COUNTIES = 'https://www2.census.gov/geo/tiger/GENZ2023/kml/cb_2023_us_county_500k.zip';
async function cached(file, address) {
  mkdirSync(CACHE, { recursive: true });
  const path = join(CACHE, file);
  if (!existsSync(path)) { const r = await fetch(address); if (!r.ok) throw new Error(`${address} answered ${r.status}`); writeFileSync(path, Buffer.from(await r.arrayBuffer())); }
  return path;
}
const shore = new Set(JSON.parse(readFileSync(await cached('shore.json', SHORE), 'utf8')).features.map((f) => f.attributes).filter((a) => a.New_ShorelineCounty === 1).map((a) => String(a.FIPSSTCO).padStart(5, '0')));
const kml = execFileSync('unzip', ['-p', await cached('county.zip', COUNTIES), 'cb_2023_us_county_500k.kml'], { maxBuffer: 256 * 1024 * 1024 }).toString('utf8');
const rings = [];
for (const mark of kml.split('<Placemark').slice(1)) {
  const fips = /name="GEOID">([^<]+)</.exec(mark)[1]; if (!shore.has(fips)) continue;
  for (const m of mark.matchAll(/<outerBoundaryIs>[\s\S]*?<coordinates>([^<]+)</g)) {
    const ring = []; let w = 999; let e = -999; let s = 999; let n = -999;
    for (const t of m[1].trim().split(/\s+/)) { const [x, y] = t.split(',').map(Number); ring.push(x, y); w = Math.min(w, x); e = Math.max(e, x); s = Math.min(s, y); n = Math.max(n, y); }
    rings.push({ fips, ring, w, e, s, n });
  }
}
const inside = (ring, x, y) => { let hit = false; for (let i = 0, j = ring.length - 2; i < ring.length; j = i, i += 2) { if ((ring[i + 1] > y) !== (ring[j + 1] > y) && x < ((ring[j] - ring[i]) * (y - ring[i + 1])) / (ring[j + 1] - ring[i + 1]) + ring[i]) hit = !hit; } return hit; };
const countyOf = (p) => rings.find((k) => p.longitude >= k.w && p.longitude <= k.e && p.latitude >= k.s && p.latitude <= k.n && inside(k.ring, p.longitude, p.latitude))?.fips ?? null;
const { places } = readPlaces();
const top = [];
for (const p of [...places].sort((a, b) => b.population - a.population)) { const fips = countyOf(p); if (fips) top.push({ ...p, fips }); if (top.length === MANY) break; }
console.log(`${shore.size} shoreline counties in NOAA's table, ${new Set(rings.map((r) => r.fips)).size} of them in the Census lines; the ${top.length} most populous places in them run from ${top[0].id} (${top[0].population}) to ${top[top.length - 1].id} (${top[top.length - 1].population})`);
const rows = [];
async function one(p) {
  let row = { id: p.id };
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const r = await fetch(`https://api.weather.gov/points/${p.latitude},${p.longitude}`, { headers: { accept: 'application/geo+json', 'user-agent': 'weather-app source check' } });
      const q = r.status === 200 ? (await r.json()).properties : {};
      row = { ...row, status: r.status, type: q.type ?? null, office: q.gridId ?? null, ok: r.status === 200 && q.type === 'land' && Boolean(q.forecastHourly) };
      if (r.status < 500) break;
    } catch (e) { row = { ...row, status: 0, ok: false, error: String(e) }; }
  }
  rows.push(row);
  console.log(`${row.ok ? 'land, with forecast' : 'NOT'}  ${p.id} (${p.latitude}, ${p.longitude}), county ${p.fips}: ${row.status} ${row.type} ${row.office}`);
}
const queue = [...top];
await Promise.all(Array.from({ length: 2 }, async () => { while (queue.length > 0) await one(queue.shift()); }));
console.log(`${rows.filter((r) => r.ok).length} of ${rows.length} answer as land with a forecast address, at ${new Date().toISOString()}`);
