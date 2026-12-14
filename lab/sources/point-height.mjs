// The height of a place's forecast cell against the height of its first station (lab/sources/point-height.md).
//   node lab/sources/point-height.mjs data/places/places.json <least square miles> <least people> <out.json>
import { readFileSync, writeFileSync } from 'node:fs';
const [file, minA, minP, out] = process.argv.slice(2);
const d = JSON.parse(readFileSync(file, 'utf8')); const c = d.columns;
const H = { accept: 'application/geo+json', 'user-agent': 'weather-app-check' };
const idx = c.geoid.map((_, i) => i).filter((i) => (c.landSqMi[i] ?? 0) >= Number(minA) && (c.population[i] ?? 0) >= Number(minP)).sort((a, b) => c.population[b] - c.population[a]);
const get = async (u) => { for (let k = 0; k < 3; k += 1) { try { const r = await fetch(u, { headers: H }); if (r.status === 200) return await r.json(); if (r.status < 500) return null; } catch (e) { /* again */ } await new Promise((r) => setTimeout(r, 1500)); } return null; };
const rows = [];
async function one(i) {
  const row = { name: c.name[i], state: c.state[i], pop: c.population[i], sqmi: Math.round(c.landSqMi[i]), lat: c.latitude[i], lon: c.longitude[i] };
  const p = (await get(`https://api.weather.gov/points/${row.lat},${row.lon}`))?.properties;
  if (p?.forecastGridData) {
    row.cell = `${p.gridId} ${p.gridX},${p.gridY}`;
    const g = (await get(p.forecastGridData))?.properties; row.cellFt = g?.elevation?.value == null ? null : Math.round(g.elevation.value * 3.28084);
    const s = (await get(p.observationStations))?.features ?? [];
    row.stations = s.slice(0, 4).map((f) => ({ id: f.properties.stationIdentifier, ft: Math.round((f.properties.elevation?.value ?? NaN) * 3.28084) }));
    const h = (await get(p.forecastHourly))?.properties?.periods?.[0]; row.hourF = h?.temperature ?? null; row.hourRH = h?.relativeHumidity?.value ?? null;
    const o = row.stations[0] ? (await get(`https://api.weather.gov/stations/${row.stations[0].id}/observations/latest`))?.properties : null;
    row.obsF = o?.temperature?.value == null ? null : Math.round(o.temperature.value * 9 / 5 + 32); row.obsRH = o?.relativeHumidity?.value == null ? null : Math.round(o.relativeHumidity.value);
  }
  rows.push(row);
  console.log(`${row.name}, ${row.state} ${row.sqmi} sq mi: cell ${row.cell} ${row.cellFt} ft; station ${row.stations?.[0]?.id} ${row.stations?.[0]?.ft} ft; hour ${row.hourF} F ${row.hourRH}%; report ${row.obsF} F ${row.obsRH}%`);
}
const q = [...idx];
await Promise.all([0, 1].map(async () => { while (q.length) await one(q.shift()); }));
writeFileSync(out, JSON.stringify({ at: new Date().toISOString(), minA, minP, rows }, null, 1));
console.log(`DONE ${rows.length} at ${new Date().toISOString()}`);
