// The source check (kit/spec/DATA.md, 2. Sources; 12.6 Outside the coverage; 13, rows 10 to 12).
// It runs in the page. It calls each source as the app will, with the browser's own headers and
// nothing made up, and records what the page was allowed to see.

const NWS = 'https://api.weather.gov';
const HRRR = 'https://noaa-hrrr-bdp-pds.s3.amazonaws.com';
const MRMS = 'https://noaa-mrms-pds.s3.amazonaws.com';
const DATA_REPO = 'https://brandonchurch93.github.io/Weather-App-Data';
const DATA_REPO_RAW = 'https://raw.githubusercontent.com/BrandonChurch93/Weather-App-Data/main';

// Denver and the four other saved places of the showcase day (DATA.md 10.3), in saved order.
export const PLACES = [
  { id: 'denver-co', name: 'Denver', state: 'CO', lat: 39.7392, lon: -104.9903 },
  { id: 'nampa-id', name: 'Nampa', state: 'ID', lat: 43.5407, lon: -116.5635 },
  { id: 'seattle-wa', name: 'Seattle', state: 'WA', lat: 47.6062, lon: -122.3321 },
  { id: 'atlanta-ga', name: 'Atlanta', state: 'GA', lat: 33.749, lon: -84.388 },
  { id: 'new-york-ny', name: 'New York', state: 'NY', lat: 40.7128, lon: -74.006 },
];

// The positions of DATA.md 12.6, with what that table found on Dec 4, 2026.
const OUTSIDE = [
  { name: 'Anchorage, Alaska', lat: 61.2181, lon: -149.9003, expect: 'covered' },
  { name: 'Honolulu, Hawaii', lat: 21.3069, lon: -157.8583, expect: 'covered' },
  { name: 'San Juan, Puerto Rico', lat: 18.4655, lon: -66.1057, expect: 'covered' },
  { name: 'Charlotte Amalie, U.S. Virgin Islands', lat: 18.3419, lon: -64.9307, expect: 'covered' },
  { name: 'Guam', lat: 13.4443, lon: 144.7937, expect: 'covered' },
  { name: 'Pago Pago, American Samoa', lat: -14.2756, lon: -170.702, expect: 'outside' },
  { name: 'At sea off Miami', lat: 25.5, lon: -79.9, expect: 'outside' },
  { name: 'On Lake Michigan', lat: 43.5, lon: -87, expect: 'outside' },
  { name: 'In the Gulf, far from the coast', lat: 27, lon: -90, expect: 'outside' },
  { name: 'Open ocean', lat: 30, lon: -50, expect: 'outside' },
  { name: 'London', lat: 51.5074, lon: -0.1278, expect: 'outside' },
  { name: 'Toronto', lat: 43.6532, lon: -79.3832, expect: 'outside' },
  { name: 'Tijuana', lat: 32.5149, lon: -117.0382, expect: 'outside' },
];

const records = [];
const outside = [];
const checks = {};
const seen = new Map();

const kb = (n) => (n == null ? '' : n < 1024 ? `${n} B` : n < 1048576 ? `${(n / 1024).toFixed(1)} KB` : `${(n / 1048576).toFixed(2)} MB`);

// One call. Records the address, the status, the time to the last byte and the size, and whether
// the page could read the reply. When the page is refused, it asks once more without reading
// (no-cors) to tell "answered but closed to the browser" from "did not answer".
async function call(source, name, address, opt = {}) {
  if (seen.has(address) && !opt.again) return seen.get(address);
  const rec = { source, name, role: opt.role || null, address, range: opt.range || null, sent: new Date().toISOString() };
  const out = { rec, json: null, text: null };
  seen.set(address, out);
  records.push(rec);
  const t0 = performance.now();
  try {
    const init = opt.range ? { headers: { Range: opt.range } } : undefined;
    const res = await fetch(address, init);
    rec.headersMs = Math.round(performance.now() - t0);
    rec.status = res.status;
    rec.finalAddress = res.url !== address ? res.url : null;
    rec.contentType = res.headers.get('content-type');
    rec.cacheControl = res.headers.get('cache-control');
    const buf = await res.arrayBuffer();
    rec.ms = Math.round(performance.now() - t0);
    rec.bytes = buf.byteLength;
    rec.readable = true;
    if (opt.json || opt.text) {
      const text = new TextDecoder().decode(buf);
      out.text = text;
      if (opt.json) { try { out.json = JSON.parse(text); } catch { rec.note = 'not JSON'; } }
    }
  } catch (err) {
    rec.ms = Math.round(performance.now() - t0);
    rec.readable = false;
    rec.error = String(err && err.message ? err.message : err);
    try {
      const stop = new AbortController();
      const t1 = performance.now();
      const res = await fetch(address, { mode: 'no-cors', signal: stop.signal });
      rec.answeredClosed = res.type === 'opaque';
      rec.closedMs = Math.round(performance.now() - t1);
      stop.abort();
    } catch { rec.answeredClosed = false; }
  }
  draw();
  return out;
}

async function pool(jobs, width) {
  const queue = jobs.slice();
  await Promise.all(Array.from({ length: Math.min(width, queue.length) }, async () => {
    while (queue.length) await queue.shift()();
  }));
}

const coord = (n) => String(+n.toFixed(4));

function iconNote(kind, json) {
  // DATA.md 13, row 12: is the `icon` field still sent.
  const c = (checks.icon ||= { OBS: { with: 0, without: 0 }, HOURLY: { with: 0, without: 0 }, FORECAST: { with: 0, without: 0 } });
  if (!json || !json.properties) return;
  if (kind === 'OBS') { json.properties.icon ? c.OBS.with++ : c.OBS.without++; return; }
  for (const p of json.properties.periods || []) (p.icon ? c[kind].with++ : c[kind].without++);
}

async function place(p) {
  const pt = await call('NWS API', 'POINT', `${NWS}/points/${coord(p.lat)},${coord(p.lon)}`, { role: `points/${p.id}.json`, json: true });
  const pr = pt.json && pt.json.properties;
  if (!pr || !pr.forecastHourly) { pt.rec.note = 'no forecast addresses in the reply'; return; }
  pt.rec.note = `${pr.gridId} ${pr.gridX},${pr.gridY}, ${pr.timeZone}`;
  const st = await call('NWS API', 'STATIONS', pr.observationStations, { role: `stations/${p.id}.json`, json: true });
  const ids = ((st.json && st.json.features) || []).slice(0, 4).map((f) => f.properties.stationIdentifier);
  st.rec.note = `${((st.json && st.json.features) || []).length} stations; first four ${ids.join(' ')}`;
  const jobs = [
    async () => { const r = await call('NWS API', 'HOURLY', pr.forecastHourly, { role: `hourly/${p.id}.json`, json: true }); iconNote('HOURLY', r.json); if (r.json && r.json.properties) r.rec.note = `${(r.json.properties.periods || []).length} periods`; },
    async () => { const r = await call('NWS API', 'FORECAST', pr.forecast, { role: `forecast/${p.id}.json`, json: true }); iconNote('FORECAST', r.json); if (r.json && r.json.properties) r.rec.note = `${(r.json.properties.periods || []).length} periods`; },
    async () => { await call('NWS API', 'GRID', pr.forecastGridData, { role: `grid/${p.id}.json` }); },
  ];
  for (const id of ids) {
    jobs.push(async () => { const r = await call('NWS API', 'OBS', `${NWS}/stations/${id}/observations/latest`, { role: `obs/${id}.json`, json: true }); iconNote('OBS', r.json); if (r.json && r.json.properties) r.rec.note = `record of ${r.json.properties.timestamp}`; });
    jobs.push(async () => { await call('NWS API', 'OBSLIST', `${NWS}/stations/${id}/observations?limit=12`, { role: `obslist/${id}.json` }); });
  }
  await pool(jobs, 4);
}

function alertFacts(json) {
  const f = (json && json.features) || [];
  const has = (k) => f.filter((x) => x.properties && x.properties.parameters && x.properties.parameters[k]).length;
  return {
    items: f.length,
    withPolygon: f.filter((x) => x.geometry).length,
    endsNull: f.filter((x) => x.properties && x.properties.ends == null).length,
    eventMotionDescription: has('eventMotionDescription'), maxWindGust: has('maxWindGust'), maxHailSize: has('maxHailSize'),
    VTEC: has('VTEC'), eventEndingTime: has('eventEndingTime'), tornadoDetection: has('tornadoDetection'),
    damageThreat: has('thunderstormDamageThreat') + has('tornadoDamageThreat'),
  };
}

async function nws() {
  // Five places at once, as DATA.md 13, row 10 asks.
  await Promise.all(PLACES.map(place));
  const a = await call('NWS API', 'ALERTS', `${NWS}/alerts/active?event=Severe%20Thunderstorm%20Warning,Tornado%20Warning`, { role: 'alerts.json', json: true });
  if (a.json) { checks.alertsActive = alertFacts(a.json); a.rec.note = `${checks.alertsActive.items} active warnings`; }
  // DATA.md 13, row 11: the fields of past warnings.
  const tor = await call('NWS API', 'ALERTS history, Tornado Warning', `${NWS}/alerts?event=Tornado%20Warning&limit=50`, { json: true });
  if (tor.json) { checks.tornadoWarnings = alertFacts(tor.json); tor.rec.note = `${checks.tornadoWarnings.items} items`; }
  const svr = await call('NWS API', 'ALERTS history, Severe Thunderstorm Warning', `${NWS}/alerts?event=Severe%20Thunderstorm%20Warning&limit=200`, { json: true });
  if (svr.json) { checks.severeThunderstormWarnings = alertFacts(svr.json); svr.rec.note = `${checks.severeThunderstormWarnings.items} items`; }
}

// The three signs of DATA.md 12.6 (D41).
function reads(status, json) {
  if (status === 404) return 'outside-us, sign 1 (POINT answers 404)';
  if (status !== 200) return 'source-down (not 200, not 404)';
  const pr = (json && json.properties) || {};
  if (pr.forecastHourly == null) return 'outside-us, sign 2 (no hourly forecast address)';
  if (pr.type === 'marine') return 'outside-us, sign 3 (type marine)';
  return 'covered';
}

async function outsideOne(o) {
  const address = `${NWS}/points/${coord(o.lat)},${coord(o.lon)}`;
  const r = await call('NWS API', `POINT, ${o.name}`, address, { json: true, again: true });
  const row = { name: o.name, lat: o.lat, lon: o.lon, expect: o.expect, address, status: r.rec.status ?? null, ms: r.rec.ms, readable: r.rec.readable };
  outside.push(row);
  const pr = (r.json && r.json.properties) || {};
  if (r.rec.readable) {
    row.reads = reads(r.rec.status, r.json);
    row.back = r.rec.status === 200
      ? `type ${JSON.stringify(pr.type ?? null)}, office ${JSON.stringify(pr.gridId ?? null)}, state ${JSON.stringify(pr.relativeLocation && pr.relativeLocation.properties ? pr.relativeLocation.properties.state : null)}, hourly address ${pr.forecastHourly ? 'given' : 'null'}`
      : `problem type ${JSON.stringify(r.json && r.json.type)}, title ${JSON.stringify(r.json && r.json.title)}`;
    if (r.rec.status === 200 && pr.forecastHourly) {
      const h = await call('NWS API', `HOURLY, ${o.name}`, pr.forecastHourly, { json: true });
      row.hourlyAddress = pr.forecastHourly;
      row.hourlyStatus = h.rec.status ?? null;
      row.hourlyReadable = h.rec.readable;
      row.hourly = h.rec.status === 200
        ? `${((h.json && h.json.properties && h.json.properties.periods) || []).length} hours`
        : `problem type ${JSON.stringify(h.json && h.json.type)}, ${JSON.stringify(h.json && h.json.detail)}`;
    }
  } else {
    row.reads = 'cannot tell: the page was refused the reply';
    row.back = r.rec.error || '';
  }
  row.asExpected = row.reads.startsWith(o.expect === 'covered' ? 'covered' : 'outside-us');
  draw();
}

const ymd = (d) => d.toISOString().slice(0, 10).replace(/-/g, '');

async function listNewest(source, name, prefix) {
  // The seconds in MRMS names vary, so the folder is listed first (DATA.md 2.2).
  const now = new Date();
  for (const day of [now, new Date(now.getTime() - 86400000)]) {
    const address = `${MRMS}/?list-type=2&prefix=${prefix}${ymd(day)}/`;
    const r = await call(source, `${name}, folder listing`, address, { text: true });
    if (!r.text) return null;
    const keys = [...r.text.matchAll(/<Key>([^<]+)<\/Key>/g)].map((m) => m[1]);
    const more = /<IsTruncated>true<\/IsTruncated>/.test(r.text);
    r.rec.note = `${keys.length} names${more ? ', list cut at 1000' : ''}`;
    if (keys.length) {
      if (!more) return keys[keys.length - 1];
      const r2 = await call(source, `${name}, folder listing, from the last name`, `${address}&start-after=${encodeURIComponent(keys[keys.length - 1])}`, { text: true });
      const k2 = r2.text ? [...r2.text.matchAll(/<Key>([^<]+)<\/Key>/g)].map((m) => m[1]) : [];
      r2.rec.note = `${k2.length} names`;
      return k2.length ? k2[k2.length - 1] : keys[keys.length - 1];
    }
  }
  return null;
}

async function others() {
  // HRRR: the list file of hour 01 of the run of two hours ago, then one field by byte range.
  const run = new Date(Date.now() - 2 * 3600000);
  const base = `${HRRR}/hrrr.${ymd(run)}/conus/hrrr.t${String(run.getUTCHours()).padStart(2, '0')}z.wrfsfcf01.grib2`;
  const idx = await call('HRRR', 'list file (.idx), hour 01', `${base}.idx`, { text: true });
  if (idx.text) {
    const lines = idx.text.trim().split('\n').map((l) => l.split(':'));
    idx.rec.note = `${lines.length} fields`;
    const i = lines.findIndex((l) => l[3] === 'TMP' && l[4] === '2 m above ground');
    if (i >= 0 && lines[i + 1]) {
      const range = `bytes=${lines[i][1]}-${Number(lines[i + 1][1]) - 1}`;
      const f = await call('HRRR', 'one field by byte range (TMP, 2 m)', base, { range });
      f.rec.note = `asked ${range}; a 206 with that many bytes means the range was kept`;
    }
  }
  const rain = await listNewest('MRMS', 'PrecipRate_00.00', 'CONUS/PrecipRate_00.00/');
  if (rain) await call('MRMS', 'newest PrecipRate_00.00 file', `${MRMS}/${rain}`);
  const ps2 = await listNewest('ProbSevere', 'ProbSevere', 'ProbSevere/');
  if (ps2) { const r = await call('ProbSevere', 'newest file', `${MRMS}/${ps2}`, { json: true }); if (r.json) r.rec.note = `${(r.json.features || []).length} storm outlines`; }
  const au = await call('SWPC aurora', 'ovation_aurora_latest.json', 'https://services.swpc.noaa.gov/json/ovation_aurora_latest.json', { json: true });
  if (au.json) au.rec.note = `${(au.json.coordinates || []).length} points; observation ${au.json['Observation Time']}; forecast ${au.json['Forecast Time']}`;
  await call('Census gazetteer', '2024 places', 'https://www2.census.gov/geo/docs/maps-data/data/gazetteer/2024_Gazetteer/2024_Gaz_place_national.zip');
  await call('Census population', 'sub-est2024.csv', 'https://www2.census.gov/programs-surveys/popest/datasets/2020-2024/cities/totals/sub-est2024.csv');
  await call('Census 2010 gazetteer', '2010 places', 'https://www2.census.gov/geo/docs/maps-data/data/gazetteer/Gaz_places_national.zip');
  await call('Terrain Tiles', 'tile 5/6/12', 'https://s3.amazonaws.com/elevation-tiles-prod/terrarium/5/6/12.png');
  const ne = 'https://raw.githubusercontent.com/nvkelso/natural-earth-vector/master/geojson';
  await call('Natural Earth', 'coastline', `${ne}/ne_50m_coastline.geojson`);
  await call('Natural Earth', 'state lines', `${ne}/ne_50m_admin_1_states_provinces_lines.geojson`);
  await call('Natural Earth', 'lakes', `${ne}/ne_50m_lakes.geojson`);
  const ix = await call('The data repo', 'index.json (Pages)', `${DATA_REPO}/index.json`, { json: true });
  if (ix.rec.status === 404) ix.rec.note = 'nothing is published there yet';
  await call('The data repo', 'fallback address (raw file of a branch)', `${DATA_REPO_RAW}/keepalive.txt`);
  records.push({ source: 'Astronomy Engine', name: 'library in the page', address: 'no address: not a network source', note: 'no call is made' });
}

function esc(s) { return String(s ?? '').replace(/[&<>]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c])); }

function draw() {
  const yn = (r) => (r.readable === true ? '<span class="yes">yes</span>' : r.readable === false ? `<span class="no">no${r.answeredClosed ? ' (it answered, closed to the page)' : r.answeredClosed === false ? ' (no answer)' : ''}</span>` : '');
  document.querySelector('#t-sources tbody').innerHTML = records.map((r) => `<tr><td>${esc(r.source)}</td><td>${esc(r.name)}</td><td class="addr">${esc(r.address)}</td><td>${esc(r.status)}</td><td>${r.ms != null ? `${r.ms} ms` : ''}</td><td>${kb(r.bytes)}</td><td>${yn(r)}</td><td>${esc(r.note || r.error || '')}</td></tr>`).join('');
  document.querySelector('#t-outside tbody').innerHTML = outside.map((o) => `<tr><td>${esc(o.name)} (${o.lat}, ${o.lon})</td><td class="addr">${esc(o.address)}</td><td>${esc(o.status)}${o.hourlyStatus != null ? `; hourly ${esc(o.hourlyStatus)}` : ''}</td><td>${o.ms} ms</td><td>${yn(o)}</td><td>${esc(o.back)}${o.hourly ? `; hourly: ${esc(o.hourly)}` : ''}</td><td>${esc(o.reads)}</td></tr>`).join('');
  document.querySelector('#checks').textContent = JSON.stringify(checks, null, 2);
}

async function run() {
  const state = document.querySelector('#state');
  const rounds = Math.max(1, Math.min(3, Number(new URLSearchParams(location.search).get('rounds')) || 1));
  const started = new Date();
  state.textContent = 'Running';
  checks.page = { origin: location.origin, userAgent: navigator.userAgent, started: started.toISOString(), rounds };
  await nws();
  // Rounds 2 and 3 of row 10: the same NWS addresses again, to see whether any is refused.
  for (let k = 2; k <= rounds; k++) {
    const again = records.filter((r) => r.source === 'NWS API' && r.role);
    const t0 = performance.now();
    let refused = 0;
    await pool(again.map((r) => async () => {
      try { const res = await fetch(r.address); await res.arrayBuffer(); if (res.status !== 200) refused++; } catch { refused++; }
    }), 5);
    (checks.rounds ||= []).push({ round: k, calls: again.length, refused, ms: Math.round(performance.now() - t0) });
  }
  for (const o of OUTSIDE) await outsideOne(o);
  await others();
  const nwsRecs = records.filter((r) => r.source === 'NWS API');
  checks.nws = { calls: nwsRecs.length, refused: nwsRecs.filter((r) => r.readable === false).length, not200: nwsRecs.filter((r) => r.readable && r.status !== 200 && !/^(POINT|HOURLY), /.test(r.name)).length };
  checks.page.ended = new Date().toISOString();
  draw();
  state.textContent = 'Done';
  window.__results = { page: checks.page, places: PLACES, records, outside, checks };
  window.__done = true;
}

document.querySelector('#go').addEventListener('click', run);
if (new URLSearchParams(location.search).get('run') === '1') run();
