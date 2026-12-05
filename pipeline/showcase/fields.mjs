// Writes the map fields of the showcase sets (DATA.md 10.8), in the file families the
// scheduled job publishes (lab/sources/RECORD.md, "File families, as published").
// So far: the `rain` family and `index.json`. Run after build.mjs:
//   node pipeline/showcase/fields.mjs
import { deflateSync } from 'node:zlib';
import { mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ROOT, SHOWCASE, readJson, zIso, MINUTE_MS, KMH_TO_MPH } from './lib.mjs';

const config = readJson(join(ROOT, 'config', 'showcase.json'));
const places = readJson(join(ROOT, 'pipeline', 'showcase', 'places.json'));
export const RAIN_META = readJson(join(SHOWCASE, 'shapes', 'fields-rain-meta.json'));

// The grid of the map layers, read from the recorded meta.json of the job.
const G = RAIN_META.grid;
const RAD = Math.PI / 180;
const N = Math.sin(G.standardParallel * RAD);
const cone = (lat) => (G.earthRadiusMetres * Math.cos(G.standardParallel * RAD) * Math.tan(Math.PI / 4 + (G.standardParallel * RAD) / 2) ** N) / N / Math.tan(Math.PI / 4 + (lat * RAD) / 2) ** N;
const RHO0 = cone(G.referenceLatitude);
function metres(lat, lon) {
  const theta = N * (lon - G.centralLongitude) * RAD;
  const rho = cone(lat);
  return { x: rho * Math.sin(theta), y: RHO0 - rho * Math.cos(theta), theta };
}
const FIRST = metres(G.firstPoint.latitude, G.firstPoint.longitude);
/** Where a place lies on the grid, in metres east and north of the first point; `theta` turns true east to the grid's. */
export function gridMetres(lat, lon) {
  const m = metres(lat, lon);
  return { x: m.x - FIRST.x, y: m.y - FIRST.y, theta: m.theta };
}
/** The half-size cell that holds a place, and its picture row (north row first). */
export function halfCell(lat, lon, layer = RAIN_META.layers.rain) {
  const m = gridMetres(lat, lon);
  const c = Math.floor((m.x / G.cellMetres + 0.5) / layer.stride);
  const r = Math.floor((m.y / G.cellMetres + 0.5) / layer.stride);
  return { c, r, row: layer.rows - 1 - r };
}
/** The centre of a half-size cell, in grid metres. */
export const cellCentre = (c, r, layer = RAIN_META.layers.rain) => ({ x: (layer.centreOfFirstCell + layer.stride * c) * G.cellMetres, y: (layer.centreOfFirstCell + layer.stride * r) * G.cellMetres });

// PNG: 8 bits a channel, no alpha, not interlaced; IHDR, one IDAT, IEND and nothing else.
const CRC = Array.from({ length: 256 }, (_, n) => { let c = n; for (let k = 0; k < 8; k += 1) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; return c >>> 0; });
const crc = (buf) => { let c = 0xffffffff; for (const b of buf) c = CRC[(c ^ b) & 0xff] ^ (c >>> 8); return (c ^ 0xffffffff) >>> 0; };
function chunk(type, data) {
  const body = Buffer.concat([Buffer.from(type, 'ascii'), data]);
  const out = Buffer.alloc(body.length + 8);
  out.writeUInt32BE(data.length, 0);
  body.copy(out, 4);
  out.writeUInt32BE(crc(body), body.length + 4);
  return out;
}
const PNG_GREY = 0;
export function greyPng(columns, rows, bytes) {
  const head = Buffer.alloc(13);
  head.writeUInt32BE(columns, 0);
  head.writeUInt32BE(rows, 4);
  head[8] = 8;
  head[9] = PNG_GREY;
  const raw = Buffer.alloc((columns + 1) * rows);
  for (let y = 0; y < rows; y += 1) Buffer.from(bytes.buffer, y * columns, columns).copy(raw, y * (columns + 1) + 1);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}

// ---- the rain of the showcase day (10.8) ----
const KM = 1000;
const RAIN_FILES = 12; // the radar files kept, five minutes apart, the newest at 01:40 UTC
const RAIN_EVERY_MINUTES = 5;
const NEWEST_BEFORE_MINUTES = 2; // the newest radar file is two minutes older than the instant
// The Front Range band: an ellipse that holds Denver in the newest file and moves east.
const BAND = { halfWideKm: 45, halfLongKm: 170, baseMmH: 1.0, coreMmH: 2.5, coreNorthKm: 60, coreReachKm: 47.3, eastMph: 18 };
// The storm over Atlanta: 1 to 2 inches per hour inside the polygon, moving as the warning says.
const STORM = { edgeMmH: 30, coreMmH: 10, coreReachKm: 30, fromDeg: 240, mph: 25 };
const mphToMetresPerMinute = (mph) => (mph / KMH_TO_MPH) * KM / 60;

function insideRing(ring, x, y) {
  let hit = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i, i += 1) {
    if (ring[i].y > y !== ring[j].y > y && x < ((ring[j].x - ring[i].x) * (y - ring[i].y)) / (ring[j].y - ring[i].y) + ring[i].x) hit = !hit;
  }
  return hit;
}

function dayRain(set, minutesBefore) {
  const layer = RAIN_META.layers.rain;
  const step = layer.channels[0].step;
  const bytes = new Uint8Array(layer.columns * layer.rows);
  const denver = places.find((p) => p.id === 'denver-co');
  const d = gridMetres(denver.latitude, denver.longitude);
  const east = { x: Math.cos(d.theta), y: Math.sin(d.theta) };
  const north = { x: -Math.sin(d.theta), y: Math.cos(d.theta) };
  const back = mphToMetresPerMinute(BAND.eastMph) * minutesBefore;
  const centre = { x: d.x - east.x * back, y: d.y - east.y * back };
  const warning = readJson(join(set, 'alerts.json')).features[0];
  const ring = warning.geometry.coordinates[0].map(([lon, lat]) => gridMetres(lat, lon));
  const a = gridMetres(33.86, -84.18);
  const toward = (STORM.fromDeg + 180) * RAD;
  const stormBack = mphToMetresPerMinute(STORM.mph) * minutesBefore;
  const shift = { x: (Math.sin(toward) * Math.cos(a.theta) - Math.cos(toward) * Math.sin(a.theta)) * stormBack, y: (Math.sin(toward) * Math.sin(a.theta) + Math.cos(toward) * Math.cos(a.theta)) * stormBack };
  for (let r = 0; r < layer.rows; r += 1) {
    for (let c = 0; c < layer.columns; c += 1) {
      const p = cellCentre(c, r, layer);
      let rate = 0;
      const u = ((p.x - centre.x) * east.x + (p.y - centre.y) * east.y) / KM;
      const v = ((p.x - centre.x) * north.x + (p.y - centre.y) * north.y) / KM;
      if ((u / BAND.halfWideKm) ** 2 + (v / BAND.halfLongKm) ** 2 < 1) rate = BAND.baseMmH + BAND.coreMmH * Math.exp(-(((v - BAND.coreNorthKm) / BAND.coreReachKm) ** 2));
      // The storm, where it stood that many minutes before.
      const q = { x: p.x + shift.x, y: p.y + shift.y };
      if (insideRing(ring, q.x, q.y)) rate = STORM.edgeMmH + STORM.coreMmH * Math.exp(-((Math.hypot(q.x - a.x, q.y - a.y) / KM / STORM.coreReachKm) ** 2));
      bytes[(layer.rows - 1 - r) * layer.columns + c] = Math.min(layer.channels[0].highest, Math.round(rate / step));
    }
  }
  return bytes;
}

// A kind's rain (10.10): the rate MOTION.md shows the kind at, pinned at the place and for 150 km about it.
const KIND_RAIN_REACH_KM = 150;
function kindRain(place, rateMmH) {
  const layer = RAIN_META.layers.rain;
  const bytes = new Uint8Array(layer.columns * layer.rows);
  if (!rateMmH) return bytes;
  const at = gridMetres(place.latitude, place.longitude);
  for (let r = 0; r < layer.rows; r += 1) {
    for (let c = 0; c < layer.columns; c += 1) {
      const p = cellCentre(c, r, layer);
      if (Math.hypot(p.x - at.x, p.y - at.y) < KIND_RAIN_REACH_KM * KM) bytes[(layer.rows - 1 - r) * layer.columns + c] = Math.round(rateMmH / layer.channels[0].step);
    }
  }
  return bytes;
}

const two = (n) => String(n).padStart(2, '0');
const stamp = (d) => `${d.getUTCFullYear()}${two(d.getUTCMonth() + 1)}${two(d.getUTCDate())}-${two(d.getUTCHours())}${two(d.getUTCMinutes())}00`;
const compact = (value) => `${JSON.stringify(value)}\n`;
function put(dir, path, data) {
  mkdirSync(dirname(join(dir, path)), { recursive: true });
  writeFileSync(join(dir, path), data);
}
function walk(dir, base = dir) {
  return readdirSync(dir).flatMap((name) => (statSync(join(dir, name)).isDirectory() ? walk(join(dir, name), base) : [join(dir, name).slice(base.length + 1)])).sort();
}

function writeFields(set, fieldOf, count) {
  const manifest = readJson(join(set, 'manifest.json'));
  const instant = new Date(manifest.instant);
  const layer = RAIN_META.layers.rain;
  const newest = new Date(Math.floor((instant.getTime() - NEWEST_BEFORE_MINUTES * MINUTE_MS) / (RAIN_EVERY_MINUTES * MINUTE_MS)) * RAIN_EVERY_MINUTES * MINUTE_MS);
  const generated = zIso(new Date(instant.getTime() - MINUTE_MS));
  const files = [];
  for (let i = count - 1; i >= 0; i -= 1) {
    const valid = new Date(newest.getTime() - i * RAIN_EVERY_MINUTES * MINUTE_MS);
    const path = `rain/${stamp(valid)}.png`;
    put(join(set, 'fields'), path, greyPng(layer.columns, layer.rows, fieldOf(i * RAIN_EVERY_MINUTES)));
    files.push({ path, valid: zIso(valid), source: 'authored' });
  }
  put(join(set, 'fields'), 'rain/meta.json', compact({ authored: true, ...RAIN_META, source: 'authored' }));
  const aurora = readJson(join(set, 'fields', 'sky', 'aurora.json'));
  put(join(set, 'fields'), 'index.json', compact({
    authored: true,
    schema: 1,
    families: {
      rain: { generated, meta: 'rain/meta.json', files },
      sky: { generated, observation: aurora.observation, forecast: aurora.forecast, files: [{ path: 'sky/aurora.json', valid: aurora.forecast }] },
    },
    generated,
  }));
  manifest.files = walk(set).filter((f) => f !== 'manifest.json');
  writeFileSync(join(set, 'manifest.json'), `${JSON.stringify(manifest, null, 4)}\n`);
}

function main() {
  const day = join(SHOWCASE, 'day');
  writeFields(day, (minutesBefore) => dayRain(day, minutesBefore), RAIN_FILES);
  for (const [key, kind] of Object.entries(config.kinds)) {
    const set = join(SHOWCASE, 'kinds', key);
    const place = places.find((p) => p.id === readJson(join(set, 'manifest.json')).currentPlace);
    if (key === 'rainbow') writeFields(set, (minutesBefore) => dayRain(day, minutesBefore), RAIN_FILES);
    else writeFields(set, () => kindRain(place, kind.rateMmH), 1);
  }
  console.log('showcase rain fields written');
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main();
