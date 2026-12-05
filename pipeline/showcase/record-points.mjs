// Records the POINT and STATIONS replies of the showcase places, once (DATA.md 10.2, 10.3).
// Courtesy (DATA.md 2.4): one request at a time, the job's User-Agent, no cache busting,
// one retry after 5 seconds. A reply already on disk is never fetched again.
import { mkdirSync, writeFileSync, existsSync, readFileSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const OUT = join(ROOT, 'data', 'showcase');
const USER_AGENT = 'Weather-App-Data (https://github.com/BrandonChurch93/Weather-App)';
const STATIONS_KEPT = 4;
export const PLACES = JSON.parse(readFileSync(join(ROOT, 'pipeline', 'showcase', 'places.json'), 'utf8'));

async function get(address) {
  for (let attempt = 0; attempt < 2; attempt += 1) {
    const reply = await fetch(address, { headers: { 'User-Agent': USER_AGENT, Accept: 'application/geo+json' } });
    if (reply.ok) return { text: await reply.text(), date: reply.headers.get('date') };
    if (attempt === 0) await new Promise((r) => setTimeout(r, 5000));
    else throw new Error(`${address} answered ${reply.status}`);
  }
}
const sha = (t) => createHash('sha256').update(t).digest('hex');
const log = [];
function keep(path, address, got, text) {
  mkdirSync(dirname(join(OUT, path)), { recursive: true });
  writeFileSync(join(OUT, path), text);
  log.push({ path, address, date: got.date, bytesAsReceived: Buffer.byteLength(got.text), sha256AsReceived: sha(got.text), bytes: Buffer.byteLength(text), sha256: sha(text) });
  console.log('kept', path);
}
const logPath = join(OUT, 'recorded-facts.json');
const before = existsSync(logPath) ? JSON.parse(readFileSync(logPath, 'utf8')).files : [];
for (const place of PLACES) {
  const set = place.kindOnly ? `kinds/${place.kindOnly}` : 'day';
  const pPath = `${set}/points/${place.id}.json`;
  const sPath = `${set}/stations/${place.id}.json`;
  if (existsSync(join(OUT, pPath)) && existsSync(join(OUT, sPath))) continue;
  const pAddr = `https://api.weather.gov/points/${place.latitude.toFixed(4)},${place.longitude.toFixed(4)}`;
  const p = await get(pAddr);
  keep(pPath, pAddr, p, p.text);
  const props = JSON.parse(p.text).properties;
  const sAddr = `https://api.weather.gov/gridpoints/${props.gridId}/${props.gridX},${props.gridY}/stations`;
  const s = await get(sAddr);
  const list = JSON.parse(s.text);
  list.features = list.features.slice(0, STATIONS_KEPT);
  list.observationStations = list.observationStations.slice(0, STATIONS_KEPT);
  keep(sPath, sAddr, s, JSON.stringify(list, null, 4) + '\n');
}
// Real replies kept as shapes to match (DATA.md 10.2): a list of warnings (the first recorded
// day's list was empty), and the data repo's own files as the scheduled job writes them (6.3).
const DATA_REPO = 'https://brandonchurch93.github.io/Weather-App-Data/';
async function shape(path, address) {
  if (existsSync(join(OUT, path))) return readFileSync(join(OUT, path), 'utf8');
  const got = await get(address);
  keep(path, address, got, got.text);
  return got.text;
}
await shape('shapes/alerts.json', 'https://api.weather.gov/alerts?event=Severe%20Thunderstorm%20Warning&limit=10');
const index = JSON.parse(await shape('shapes/fields-index.json', `${DATA_REPO}index.json`));
await shape('shapes/fields-rain-meta.json', DATA_REPO + index.families.rain.meta);
await shape('shapes/fields-now-meta.json', DATA_REPO + index.families.now.meta);
await shape('shapes/fields-forecast-meta.json', DATA_REPO + index.families.forecast.meta);
await shape('shapes/fields-storms-index.json', `${DATA_REPO}storms/index.json`);
await shape('shapes/fields-sky-aurora.json', `${DATA_REPO}sky/aurora.json`);
// The grid cell of a place that no recorded day holds (Miami, for the kind hurricane):
// the cell's outline and height are facts about the place; nothing else of the reply is kept.
const cellsPath = join(ROOT, 'pipeline', 'showcase', 'cells.json');
const cells = existsSync(cellsPath) ? JSON.parse(readFileSync(cellsPath, 'utf8')) : {};
for (const place of PLACES) {
  if (cells[place.id] || !place.kindOnly) continue;
  const props = JSON.parse(readFileSync(join(OUT, `kinds/${place.kindOnly}/points/${place.id}.json`), 'utf8')).properties;
  const address = `https://api.weather.gov/gridpoints/${props.gridId}/${props.gridX},${props.gridY}`;
  const got = await get(address);
  const grid = JSON.parse(got.text);
  cells[place.id] = { address, date: got.date, geometry: grid.geometry, elevation: grid.properties.elevation };
  writeFileSync(cellsPath, JSON.stringify(cells, null, 2) + '\n');
  console.log('kept cell', place.id);
}
writeFileSync(logPath, JSON.stringify({ note: 'POINT and STATIONS are real replies, recorded once and kept unchanged; STATIONS is cut to its first 4 stations (DATA.md 10.3).', userAgent: USER_AGENT, files: [...before, ...log] }, null, 2) + '\n');
