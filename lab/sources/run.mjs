#!/usr/bin/env node
// Runs the source check page in this machine's own Chromium (headless, through playwright-core)
// and writes what it found. No call to a source is made from this script: the page makes them.
//
//   node lab/sources/run.mjs                 serve lab/sources/ locally and run the page there
//   node lab/sources/run.mjs --url <address> run the page at a deployed address
//   --record                                  also write the recorded day (DATA.md 10.12)
//   --rounds 3                                the NWS addresses three times (DATA.md 13, row 10)
import { createServer } from 'node:http';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from 'playwright-core';

const HERE = dirname(fileURLToPath(import.meta.url));
const ROOT = join(HERE, '..', '..');
const arg = (name) => { const i = process.argv.indexOf(name); return i > 0 ? process.argv[i + 1] : null; };
const record = process.argv.includes('--record');
const rounds = arg('--rounds') || '1';

const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.json': 'application/json' };
let server = null;
let url = arg('--url');
if (!url) {
  server = createServer((req, res) => {
    const path = new URL(req.url, 'http://x').pathname;
    const file = join(HERE, path === '/' ? 'index.html' : path.replace(/\.\./g, ''));
    if (!existsSync(file)) { res.writeHead(404); res.end('not found'); return; }
    res.writeHead(200, { 'content-type': TYPES[extname(file)] || 'application/octet-stream' });
    res.end(readFileSync(file));
  });
  await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  url = `http://127.0.0.1:${server.address().port}/index.html`;
}
const pageUrl = `${url}${url.includes('?') ? '&' : '?'}run=1&rounds=${rounds}`;

const browser = await chromium.launch({ headless: true });
const context = await browser.newContext();
const page = await context.newPage();
const net = new Map(); // address -> what the browser's network layer saw
const waits = [];
page.on('response', (res) => {
  const address = res.url();
  if (address.startsWith(url.split('?')[0].replace(/index\.html$/, ''))) return;
  const h = res.headers();
  const entry = {
    status: res.status(), date: h['date'] || null, allowOrigin: h['access-control-allow-origin'] ?? null,
    cacheControl: h['cache-control'] || null, contentLength: h['content-length'] ? Number(h['content-length']) : null,
    contentEncoding: h['content-encoding'] || null, contentType: h['content-type'] || null, body: null,
  };
  if (!net.has(address)) net.set(address, entry);
  if (address.startsWith('https://api.weather.gov/') && res.status() < 400) {
    waits.push(res.body().then((b) => { if (!net.get(address).body) net.get(address).body = b; }).catch(() => {}));
  }
});
page.on('console', (m) => { if (m.type() === 'error') process.stderr.write(`page: ${m.text()}\n`); });

const started = new Date();
await page.goto(pageUrl);
await page.waitForFunction(() => window.__done === true, null, { timeout: 600000 });
const results = await page.evaluate(() => window.__results);
await Promise.all(waits);
const version = browser.version();
await browser.close();
if (server) server.close();

for (const r of results.records) {
  const n = net.get(r.address);
  if (!n) continue;
  r.network = { status: n.status, date: n.date, allowOrigin: n.allowOrigin, cacheControl: n.cacheControl, contentLength: n.contentLength, contentEncoding: n.contentEncoding };
  if (r.status == null) r.status = n.status;
  if (r.bytes == null && n.contentLength != null) r.bytesByHeader = n.contentLength;
}
results.engine = { name: 'Chromium', version, headless: true, through: 'playwright-core' };
results.pageUrl = pageUrl;

const mt = (d) => new Intl.DateTimeFormat('en-US', { timeZone: 'America/Denver', dateStyle: 'medium', timeStyle: 'short' }).format(d);
const stamp = started.toISOString().replace(/[-:]/g, '').slice(0, 13) + 'Z';
const where = server ? 'local' : new URL(url).host.replace(/[^a-z0-9.-]/gi, '_');
const outDir = join(HERE, 'results');
mkdirSync(outDir, { recursive: true });
const kb = (n) => (n == null ? '' : n < 1024 ? `${n} B` : n < 1048576 ? `${(n / 1024).toFixed(1)} KB` : `${(n / 1048576).toFixed(2)} MB`);
const cell = (s) => String(s ?? '').replace(/\|/g, '\\|').replace(/\n/g, ' ');
const may = (r) => (r.readable === true ? 'yes' : r.readable === false ? (r.answeredClosed ? 'no: it answered, closed to the page' : 'no: no answer') : 'not a call');
const md = [];
md.push(`# Source check, ${mt(started)} MT`);
md.push('');
md.push(`MEASURED ${mt(started)} MT (${started.toISOString()}), from the page \`${pageUrl}\` in ${results.engine.name} ${version}, headless, through playwright-core. User-Agent: \`${results.page.userAgent}\`. Every call was made by the page; none from a shell.`);
md.push('');
md.push('## Sources');
md.push('');
md.push('| Source | Call | Address called | Status | Time | Size | Browser may read it | access-control-allow-origin | cache-control | Note |');
md.push('|---|---|---|---|---|---|---|---|---|---|');
for (const r of results.records) {
  md.push(`| ${cell(r.source)} | ${cell(r.name)} | \`${cell(r.address)}\` | ${cell(r.status)} | ${r.ms != null ? `${r.ms} ms` : ''} | ${kb(r.bytes ?? r.bytesByHeader)}${r.bytes == null && r.bytesByHeader != null ? ' (by its header)' : ''} | ${may(r)} | ${cell(r.network ? (r.network.allowOrigin ?? 'none sent') : '')} | ${cell(r.network ? r.network.cacheControl : '')} | ${cell(r.note || r.error || '')} |`);
}
md.push('');
md.push('## Outside the coverage');
md.push('');
md.push('| Position | POINT status | Browser may read it | What came back | Hourly forecast | Reads as (DATA.md 12.6) | As the plan expects |');
md.push('|---|---|---|---|---|---|---|');
for (const o of results.outside) {
  md.push(`| ${cell(o.name)} (${o.lat}, ${o.lon}) | ${cell(o.status)} | ${o.readable ? 'yes' : 'no'} | ${cell(o.back)} | ${o.hourlyStatus != null ? `${o.hourlyStatus}${o.hourlyReadable ? '' : ' (not readable)'}: ${cell(o.hourly)}` : 'none to call'} | ${cell(o.reads)} | ${o.asExpected ? 'yes' : 'NO'} |`);
}
md.push('');
md.push('The other sources are not asked by point. HRRR and MRMS are whole grids that stop at their own edges (DATA.md 12.6); SWPC covers the globe; the baked sources are cut to the map box at build time.');
md.push('');
md.push('## Checks');
md.push('');
md.push('```json');
md.push(JSON.stringify(results.checks, null, 2));
md.push('```');
writeFileSync(join(outDir, `${stamp}-${where}.json`), JSON.stringify(results, null, 2) + '\n');
writeFileSync(join(outDir, `${stamp}-${where}.md`), md.join('\n') + '\n');
console.log(`wrote lab/sources/results/${stamp}-${where}.md and .json`);

if (record) {
  // The recorded day: each reply as the browser received it, byte for byte, and one list file.
  const files = [];
  let last = 0;
  const missing = [];
  for (const r of results.records) {
    if (!r.role) continue;
    const n = net.get(r.address);
    if (!n || !n.body || n.status !== 200) { missing.push({ path: r.role, address: r.address, status: n ? n.status : null }); continue; }
    files.push({ path: r.role, address: r.address, date: n.date, bytes: n.body.length, sha256: createHash('sha256').update(n.body).digest('hex'), body: n.body });
    if (n.date) last = Math.max(last, Date.parse(n.date));
  }
  if (!files.length) { console.log('recorded day: no reply to keep; the Fallback of DATA.md 10.12 holds'); process.exit(0); }
  // The instant: the minute after the last reply's own date, so no reply is later than it.
  const instant = new Date(Math.ceil((last || Date.now()) / 60000) * 60000);
  const id = instant.toISOString().replace(/[-:]/g, '').slice(0, 13) + 'Z';
  const dir = join(ROOT, 'data', 'recorded', id);
  for (const f of files) { const p = join(dir, f.path); mkdirSync(dirname(p), { recursive: true }); writeFileSync(p, f.body); }
  const manifest = {
    recorded: true,
    id,
    instant: instant.toISOString().replace('.000Z', 'Z'),
    places: results.places.map((p, i) => ({ id: p.id, name: p.name, state: p.state, latitude: p.lat, longitude: p.lon, order: i })),
    currentPlace: results.places[0].id,
    holds: 'The NWS API replies only. Made before the scheduled job published, so it cannot play the Map (DATA.md 10.12).',
    recordedBy: `${results.engine.name} ${version}, from ${server ? 'a local static server' : new URL(url).origin}`,
    notAnswered: missing,
    files: files.map(({ body, ...f }) => f),
  };
  writeFileSync(join(dir, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
  const total = files.reduce((a, f) => a + f.bytes, 0);
  console.log(`recorded day ${id}: ${files.length} replies, ${total} bytes, ${missing.length} not answered, in data/recorded/${id}/`);
}
