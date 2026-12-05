// Records a day (DATA.md 10.12) with no browser: the replies of the live sources at one instant, byte for byte.
//   node pipeline/recorded/record.mjs                 writes data/recorded/<id>/
//   node pipeline/recorded/record.mjs --hours 6       how many forecast hours after the instant are kept (6 if not given)
//   node pipeline/recorded/record.mjs --out /tmp/x    writes the folder somewhere else, for a trial
// What it calls: the same NWS addresses, under the same paths, as the first recorded day (its manifest is the list),
// and the data repo's files for the instant: index.json and what it names for rain, storms, now, sky, and the
// forecast steps of the next hours. Those go under fields/ in the paths the data repo publishes them at.
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
const DAYS = join(ROOT, 'data', 'recorded');
const DATA_REPO = 'https://brandonchurch93.github.io/Weather-App-Data';
const arg = (name, otherwise) => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : otherwise; };
const HOURS = Number(arg('--hours', 6));
const first = readdirSync(DAYS).filter((n) => existsSync(join(DAYS, n, 'manifest.json'))).sort()[0];
const model = JSON.parse(readFileSync(join(DAYS, first, 'manifest.json'), 'utf8'));
const nws = model.files.filter((f) => f.address.startsWith('https://api.weather.gov/')).map((f) => ({ path: f.path, address: f.address }));

const files = []; const missing = [];
async function get(path, address, tries = 3) {
  for (let attempt = 1; attempt <= tries; attempt += 1) {
    try {
      const r = await fetch(address, { cache: 'no-store', headers: { accept: address.includes('api.weather.gov') ? 'application/geo+json' : '*/*', 'user-agent': 'weather-app recorded day' } });
      if (r.status === 200) {
        const body = Buffer.from(await r.arrayBuffer());
        const f = { path, address, date: r.headers.get('date'), bytes: body.length, sha256: createHash('sha256').update(body).digest('hex'), body };
        files.push(f); return f;
      }
      if (r.status < 500 || attempt === tries) { missing.push({ path, address, status: r.status }); return null; }
    } catch (e) { if (attempt === tries) { missing.push({ path, address, status: null, error: String(e) }); return null; } }
    await new Promise((done) => setTimeout(done, 1500));
  }
  return null;
}
const two = async (list) => { const queue = [...list]; await Promise.all(Array.from({ length: 2 }, async () => { while (queue.length > 0) { const x = queue.shift(); await get(x.path, x.address); } })); };

await two(nws);
// The data repo, as published at this instant.
const index = await get('fields/index.json', `${DATA_REPO}/index.json`);
let kept = { forecastSteps: 0, forecastStepsPublished: 0 };
if (index) {
  const fam = JSON.parse(index.body.toString('utf8')).families ?? {};
  const want = [];
  const add = (p) => { if (p) want.push({ path: `fields/${p}`, address: `${DATA_REPO}/${p}` }); };
  for (const name of ['rain', 'storms', 'now', 'sky']) { const f = fam[name]; if (!f) continue; add(f.meta); for (const x of f.files ?? []) { add(x.path); if (x.meta) add(x.meta); } }
  if (fam.forecast) {
    add(fam.forecast.meta);
    const from = Date.now() - 3600000; const to = Date.now() + HOURS * 3600000;
    kept.forecastStepsPublished = (fam.forecast.files ?? []).length;
    for (const step of fam.forecast.files ?? []) { const t = Date.parse(step.valid); if (t >= from && t <= to) { kept.forecastSteps += 1; for (const p of step.files) add(p); } }
  }
  await two(want);
  // A listed storm names its block files in storms/index.json.
  const storms = files.find((f) => f.path === 'fields/storms/index.json');
  if (storms) { const more = []; for (const s of JSON.parse(storms.body.toString('utf8')).storms ?? []) for (const key of ['levels', 'meta', 'block', 'path']) if (typeof s[key] === 'string') more.push({ path: `fields/${s[key]}`, address: `${DATA_REPO}/${s[key]}` }); await two(more); }
}
if (files.length === 0) { console.log('recorded day: no reply to keep; the Fallback of DATA.md 10.12 holds'); process.exit(1); }
const last = Math.max(...files.map((f) => Date.parse(f.date ?? '') || 0)) || Date.now();
const instant = new Date(Math.ceil(last / 60000) * 60000);
const id = `${instant.toISOString().replace(/[-:]/g, '').slice(0, 13)}Z`;
const dir = arg('--out', null) ?? join(DAYS, id);
for (const f of files) { const p = join(dir, f.path); mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, f.body); }
const fields = files.filter((f) => f.path.startsWith('fields/'));
const manifest = {
  recorded: true, id, instant: instant.toISOString().replace('.000Z', 'Z'),
  places: model.places, currentPlace: model.currentPlace,
  holds: index ? `The NWS API replies, and the data repo's files as published at the instant: index.json, rain, storms, now, sky, and ${kept.forecastSteps} of the ${kept.forecastStepsPublished} forecast steps (the hour before the instant to ${HOURS} hours after). index.json is kept as published and names forecast steps that are not kept.` : 'The NWS API replies only: the data repo did not answer, so this day cannot play the Map (DATA.md 10.12).',
  recordedBy: `Node ${process.version} fetch, no browser`,
  notAnswered: missing,
  files: files.map(({ body, ...f }) => f),
};
writeFileSync(join(dir, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`);
const rainAhead = files.filter((f) => f.path.startsWith('forecast/') || f.path.startsWith('hourly/')).some((f) => /"shortForecast":\s*"[^"]*(Rain|Showers|Drizzle|Thunderstorm)/i.test(f.body.toString('utf8')));
console.log(JSON.stringify({ id, dir, nwsReplies: files.length - fields.length, fieldFiles: fields.length, bytes: files.reduce((a, f) => a + f.bytes, 0), notAnswered: missing.length, ...kept, rainInTheForecast: rainAhead }));
