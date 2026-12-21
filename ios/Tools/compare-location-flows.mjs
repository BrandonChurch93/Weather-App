#!/usr/bin/env node
/**
 * Offline comparison for Weather App's iOS and visitor clients. Run once per
 * client on a private QA machine with four independent, URL-only HAR exports:
 *
 * node ios/Tools/compare-location-flows.mjs native launch.har manual.har denied.har nearby.har
 * For the web client, replace native with the exact HTTPS origin being reviewed.
 *
 * Use clean app state for each capture and the same observation window. Record
 * launch without an action, a manual city selection, a denied location request,
 * then a permitted request at a simulated location. Use no personal places.
 * Export without content, cookies or credentials. Keep raw files out of the
 * project and public assets. The URL itself may contain private information.
 *
 * The only output is an aggregate comparison on stdout. Unknown destination
 * numbers identify distinct origins within this run, not across separate runs.
 * This is not a privacy certification or a measurement of device permissions.
 */
import { constants } from 'node:fs';
import { open } from 'node:fs/promises';

const flows = ['launch', 'manual', 'denied', 'nearby'];
const usage = 'Usage: node compare-location-flows.mjs native|HTTPS_ORIGIN launch.har manual.har denied.har nearby.har';
const maxBytes = 32 * 1024 * 1024;
const maxEntries = 25_000;
const maxURL = 16_384;
const columns = () => flows.map(() => 0);

function siteOrigin(client) {
  if (client === 'native') return null;
  const u = new URL(client);
  if (u.protocol !== 'https:' || u.username || u.password ||
      u.pathname !== '/' || u.search || u.hash) throw new Error();
  return u.origin;
}

async function entriesFrom(path, files) {
  const file = await open(path, constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK);
  try {
    const info = await file.stat();
    const id = info.dev + ':' + info.ino;
    if (!info.isFile() || !info.size || info.size > maxBytes || files.has(id)) throw new Error();
    files.add(id);
    const bytes = Buffer.alloc(info.size);
    let at = 0;
    while (at < bytes.length) {
      const { bytesRead } = await file.read(bytes, at, bytes.length - at, at);
      if (!bytesRead) throw new Error();
      at += bytesRead;
    }
    const after = await file.stat();
    if (after.size !== info.size || after.mtimeMs !== info.mtimeMs) throw new Error();
    const parsed = JSON.parse(new TextDecoder('utf-8', { fatal: true }).decode(bytes));
    const entries = parsed?.log?.entries;
    if (!Array.isArray(entries) || entries.length > maxEntries) throw new Error();
    return entries;
  } finally {
    await file.close();
  }
}

function destination(u, site, aliases) {
  if (u.origin === site) return 'app-site';
  if (u.origin === 'https://api.weather.gov') return 'weather-api';
  if (u.origin === 'https://forecast.weather.gov') return 'weather-forecast';
  if (u.origin === 'https://raw.githubusercontent.com' &&
      /^\/BrandonChurch93\/Weather-App-Data\//i.test(u.pathname)) return 'weather-app-data';
  // Never emit a captured hostname, path, hash of a place, or arbitrary key.
  if (!aliases.has(u.origin)) {
    if (aliases.size >= 256) throw new Error();
    const group = /(^|\.)noaa\.gov$/i.test(u.hostname) ? 'noaa' :
      /(^|\.)weather\.gov$/i.test(u.hostname) ? 'weather' : 'other';
    aliases.set(u.origin, group + '-' + (aliases.size + 1));
  }
  return aliases.get(u.origin);
}

function shape(u) {
  const flags = new Set();
  let hasLat = false, hasLon = false;
  const scalar = /^[+-]?\d{1,3}(?:\.\d+)?$/;
  const precision = s => {
    if (/\.\d{3}/.test(s)) flags.add('coordinateWith3PlusDecimals');
  };
  const pairs = (text, named) => {
    const pair = /(?:^|[^.\d+-])([+-]?\d{1,3}(?:\.\d+)?)\s*,\s*([+-]?\d{1,3}(?:\.\d+)?)(?![.\d])/g;
    for (const [, a, b] of text.matchAll(pair)) {
      // Two integer grid indices alone are not evidence of a geographic point.
      if (!named && !a.includes('.') && !b.includes('.')) continue;
      const x = Math.abs(Number(a)), y = Math.abs(Number(b));
      if (Math.min(x, y) > 90 || Math.max(x, y) > 180) continue;
      flags.add('coordinatePair');
      precision(a);
      precision(b);
    }
  };
  let path = u.pathname;
  try { path = decodeURIComponent(path); } catch { flags.add('uncertainEncoding'); }
  pairs(path, /\/points?\//i.test(path));
  // Fragments are deliberately excluded. Do not inspect headers, bodies,
  // cookies, response content, or saved app data.
  for (const [rawKey, rawValue] of u.searchParams) {
    const key = rawKey.toLowerCase().replace(/[-_.\s[\]]/g, '');
    const value = rawValue.trim();
    const lat = /^(?:lat|latitude)$/.test(key);
    const lon = /^(?:lon|lng|long|longitude)$/.test(key);
    const point = /^(?:point|center|location|latlng|latlon|coords?|coordinates?)$/.test(key);
    if (lat || lon || point) flags.add('locationParameter');
    if (/^(?:q|query|search|city|place|address|zip|zipcode|postalcode)$/.test(key)) {
      flags.add('searchOrPlaceParameter');
    }
    if ((lat || lon) && scalar.test(value) && Math.abs(Number(value)) <= (lat ? 90 : 180)) {
      hasLat ||= lat;
      hasLon ||= lon;
      precision(value);
    }
    if (rawKey.includes('\uFFFD') || rawValue.includes('\uFFFD')) flags.add('uncertainEncoding');
    pairs(value, point);
  }
  if (hasLat && hasLon) flags.add('coordinatePair');
  if (u.protocol === 'http:' || u.protocol === 'ws:') flags.add('unencryptedURL');
  return flags;
}

function observe(entries, index, site, aliases, rows, coverage) {
  coverage.entries[index] = entries.length;
  for (const entry of entries) {
    const raw = entry?.request?.url;
    if (typeof raw !== 'string' || !raw || raw.length > maxURL) {
      coverage.unclassified[index]++;
      continue;
    }
    let u;
    try { u = new URL(raw); } catch {
      coverage.unclassified[index]++;
      continue;
    }
    if ((u.protocol === 'weather-local:' && u.host === 'app') ||
        ['data:', 'blob:', 'file:', 'about:'].includes(u.protocol)) {
      coverage.localScheme[index]++;
      continue;
    }
    if (!['https:', 'http:', 'wss:', 'ws:'].includes(u.protocol)) {
      coverage.unclassified[index]++;
      continue;
    }
    coverage.networkScheme[index]++;
    const label = destination(u, site, aliases);
    if (!rows.has(label)) rows.set(label, {
      service: label, urls: columns(), coordinatePair: columns(),
      coordinateWith3PlusDecimals: columns(), locationParameter: columns(),
      searchOrPlaceParameter: columns(), unencryptedURL: columns(), uncertainEncoding: columns()
    });
    const row = rows.get(label);
    row.urls[index]++;
    for (const flag of shape(u)) row[flag][index]++;
  }
}

async function main([client, ...paths]) {
  if (paths.length !== flows.length || !client) throw new Error();
  const site = siteOrigin(client);
  const files = new Set(), aliases = new Map(), rows = new Map();
  const coverage = {
    entries: columns(), localScheme: columns(), networkScheme: columns(), unclassified: columns()
  };
  for (const [i, path] of paths.entries()) {
    try {
      observe(await entriesFrom(path, files), i, site, aliases, rows, coverage);
    } catch {
      // Parser and filesystem errors can quote a raw URL, file path or place.
      process.stderr.write('Cannot summarize ' + flows[i] + '. Use a distinct, complete local HAR (up to 32 MiB and 25,000 entries).\n');
      process.exitCode = 1;
      return;
    }
  }
  const services = [...rows.values()];
  process.stdout.write(JSON.stringify({
    format: 'weather-location-url-shapes-v1', client: site ? 'web' : 'native',
    columns: flows, coverage, services,
    noNetworkURLsRecorded: flows.filter((_, i) => !coverage.networkScheme[i]),
    onlySeenInNearby: services.filter(r => r.urls[3] && !r.urls.slice(0, 3).some(Boolean)).map(r => r.service),
    limitations: [
      'Counts are recorded URL shapes, not proof of transmission, permission, retention or location source.',
      'Manual forecasts can also use coordinates. Decimal places describe formatting, not GPS accuracy.',
      'Empty captures, unfamiliar encodings, unclassified entries and traffic outside the capture need separate review.',
      'Headers, cookies, bodies and response data are not analyzed. Zero matches do not establish privacy compliance.'
    ]
  }, null, 2) + '\n');
}

main(process.argv.slice(2)).catch(() => {
  process.stderr.write(usage + '\n');
  process.exitCode = 1;
});
