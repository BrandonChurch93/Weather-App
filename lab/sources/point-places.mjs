// DATA.md 13, row 18, from the place list: POINT for the most populous places, at the list's own points.
//   node lab/sources/point-places.mjs [how many, 200 if not given]
// Not covered: the row's second set (the 100 most populous places whose county touches the sea or the Great Lakes),
// which needs a list of such counties that the three Census files do not hold.
import { readPlaces } from '../../tools/places.mjs';

const MANY = Number(process.argv[2] ?? 200);
const AT_ONCE = 2;
const { places } = readPlaces();
const top = [...places].sort((a, b) => b.population - a.population).slice(0, MANY);
const rows = [];
async function one(p) {
  let row = { id: p.id, lat: p.latitude, lon: p.longitude };
  for (let attempt = 0; attempt < 2; attempt += 1) {
    try {
      const r = await fetch(`https://api.weather.gov/points/${p.latitude},${p.longitude}`, { headers: { accept: 'application/geo+json', 'user-agent': 'weather-app source check' } });
      const q = r.status === 200 ? (await r.json()).properties : {};
      row = { ...row, status: r.status, type: q.type ?? null, office: q.gridId ?? null, ok: r.status === 200 && q.type === 'land' && Boolean(q.forecastHourly) };
      if (r.status < 500) break;
    } catch (e) { row = { ...row, status: 0, ok: false, error: String(e) }; }
  }
  rows.push(row);
  console.log(`${row.ok ? 'land, with forecast' : 'NOT'}  ${p.id} (${p.latitude}, ${p.longitude}): ${row.status} ${row.type} ${row.office}`);
}
const queue = [...top];
await Promise.all(Array.from({ length: AT_ONCE }, async () => { while (queue.length > 0) await one(queue.shift()); }));
console.log(`${rows.filter((r) => r.ok).length} of ${rows.length} answer as land with a forecast address, at ${new Date().toISOString()}`);
