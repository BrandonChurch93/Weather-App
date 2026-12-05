// Writes the map fields of the showcase sets (DATA.md 10.8), in the file families the
// scheduled job publishes (lab/sources/RECORD.md, "File families, as published").
// So far: `index.json`, the `rain` family, and for the day the `now` family. Run after build.mjs:
//   node pipeline/showcase/fields.mjs
import { deflateSync } from 'node:zlib';
import { mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ROOT, SHOWCASE, readJson, zIso, MINUTE_MS, HOUR_MS, KMH_TO_MPH } from './lib.mjs';
import { writeStorms } from './storms.mjs';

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
const PNG_RGB = 2;
/** A picture of `channels` bytes a cell (1 grey, 3 RGB), rows north first. */
export function png(columns, rows, bytes, channels) {
  const head = Buffer.alloc(13);
  head.writeUInt32BE(columns, 0);
  head.writeUInt32BE(rows, 4);
  head[8] = 8;
  head[9] = channels === 1 ? PNG_GREY : PNG_RGB;
  const wide = columns * channels;
  const raw = Buffer.alloc((wide + 1) * rows);
  for (let y = 0; y < rows; y += 1) Buffer.from(bytes.buffer, y * wide, wide).copy(raw, y * (wide + 1) + 1);
  return Buffer.concat([Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]), chunk('IHDR', head), chunk('IDAT', deflateSync(raw, { level: 9 })), chunk('IEND', Buffer.alloc(0))]);
}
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

// ---- temperature, wind, cloud and pressure at step 0 (10.8, the fallback: smooth fields from the table) ----
export const NOW_META = readJson(join(SHOWCASE, 'shapes', 'fields-now-meta.json'));
// 10.8, the table: temperature °F, wind mph and the direction it comes from, gust, cloud percent.
// Directions the table does not give are authored on the compass points, so the parts are whole numbers.
// Omaha's temperature and cloud are free. Pressure is authored, Denver's as its OBS (1013.2 hPa).
export const CITIES = [
  { name: 'Denver', at: [39.7392, -104.9903], temp: 64, east: 9, north: 0, gust: 17, cloud: 70, hPa: 1013.2 },
  { name: 'Atlanta', at: [33.749, -84.388], temp: 79, east: 16, north: 9, gust: 70, cloud: 96, hPa: 1010.5 },
  { name: 'New York', at: [40.7128, -74.006], temp: 75, east: 0, north: 9, gust: 13, cloud: 30, hPa: 1015.9 },
  { name: 'Seattle', at: [47.6062, -122.3321], temp: 63, east: 0, north: 6, gust: 9, cloud: 100, hPa: 1016.9 },
  { name: 'Phoenix', at: [33.4484, -112.074], temp: 103, east: 7, north: 0, gust: 11, cloud: 0, hPa: 1007.5 },
  { name: 'Chicago', at: [41.8781, -87.6298], temp: 77, east: 0, north: 15, gust: 22, cloud: 100, hPa: 1012.0 },
  { name: 'Miami', at: [25.7617, -80.1918], temp: 83, east: -10, north: 0, gust: 15, cloud: 10, hPa: 1016.0 },
  { name: 'Dallas', at: [32.7767, -96.797], temp: 93, east: 0, north: 16, gust: 24, cloud: 10, hPa: 1011.8 },
  { name: 'Los Angeles', at: [34.0522, -118.2437], temp: 70, east: 8, north: 0, gust: 12, cloud: 5, hPa: 1013.9 },
  { name: 'San Francisco', at: [37.7749, -122.4194], temp: 59, east: 14, north: 0, gust: 21, cloud: 35, hPa: 1015.6 },
  { name: 'Minneapolis', at: [44.9778, -93.265], temp: 74, east: 0, north: 12, gust: 18, cloud: 40, hPa: 1010.0 },
  { name: 'Omaha', at: [41.2565, -95.9345], temp: 86, east: 0, north: 21, gust: 30, cloud: 20, hPa: 1009.0 },
  { name: 'Albuquerque', at: [35.0844, -106.6504], temp: 85, east: 12, north: 0, gust: 18, cloud: 10, hPa: 1010.2 },
  { name: 'El Paso', at: [31.7619, -106.485], temp: 96, east: 11, north: 0, gust: 16, cloud: 0, hPa: 1008.8 },
  { name: 'Boise', at: [43.615, -116.2023], temp: 82, east: 6, north: -6, gust: 12, cloud: 30, hPa: 1011.5 },
];
// 10.8: wind of 20 mph or more lies over western Kansas and Nebraska.
const PLAINS = [
  { name: 'western Kansas', at: [38.5, -100.6], temp: 88, east: 0, north: 22, gust: 31, cloud: 15, hPa: 1008.5 },
  { name: 'western Nebraska', at: [41.4, -101.2], temp: 84, east: 0, north: 22, gust: 31, cloud: 20, hPa: 1008.8 },
];
const FLAT_KM = 60; // about each city the field holds the city's own value this far out
const NOW_RUN_HOURS_BEFORE = 1; // the hourly run whose hour 01 is the step-0 field
const STORM_CENTRE = { east: 16, north: 9, gust: 70 }; // 10.7, the wind inside the warning's polygon

function nowLayers(set) {
  const anchors = [...CITIES, ...PLAINS].map((a) => ({ ...a, m: gridMetres(a.at[0], a.at[1]) }));
  const warning = readJson(join(set, 'alerts.json')).features[0];
  const ring = warning ? warning.geometry.coordinates[0].map(([lon, lat]) => gridMetres(lat, lon)) : null;
  const blend = (p, key) => {
    let sum = 0;
    let weight = 0;
    for (const a of anchors) {
      const d = Math.max(0, Math.hypot(p.x - a.m.x, p.y - a.m.y) / KM - FLAT_KM);
      if (d === 0) return a[key];
      sum += a[key] / (d * d);
      weight += 1 / (d * d);
    }
    return sum / weight;
  };
  const L = NOW_META.layers;
  const byteOf = (channel, value) => Math.max(0, Math.min(channel.highest, Math.round((value - channel.offset) / channel.step)));
  const out = { temp: new Uint8Array(L.temp.columns * L.temp.rows), cloud: new Uint8Array(L.cloud.columns * L.cloud.rows), wind: new Uint8Array(L.wind.columns * L.wind.rows * 3), pres: new Uint8Array(L.pres.columns * L.pres.rows * 3) };
  for (let r = 0; r < L.temp.rows; r += 1) {
    for (let c = 0; c < L.temp.columns; c += 1) {
      const p = cellCentre(c, r, L.temp);
      const i = (L.temp.rows - 1 - r) * L.temp.columns + c;
      out.temp[i] = byteOf(L.temp.channels[0], blend(p, 'temp'));
      out.cloud[i] = byteOf(L.cloud.channels[0], blend(p, 'cloud'));
      const storm = ring && insideRing(ring, p.x, p.y);
      out.wind[i * 3] = byteOf(L.wind.channels[0], storm ? STORM_CENTRE.east : blend(p, 'east'));
      out.wind[i * 3 + 1] = byteOf(L.wind.channels[1], storm ? STORM_CENTRE.north : blend(p, 'north'));
      out.wind[i * 3 + 2] = byteOf(L.wind.channels[2], storm ? STORM_CENTRE.gust : blend(p, 'gust'));
    }
  }
  for (let r = 0; r < L.pres.rows; r += 1) {
    for (let c = 0; c < L.pres.columns; c += 1) {
      const n = byteOf(L.pres.channels[0], blend(cellCentre(c, r, L.pres), 'hPa'));
      const i = ((L.pres.rows - 1 - r) * L.pres.columns + c) * 3;
      out.pres[i] = n >> 8;
      out.pres[i + 1] = n & 255;
    }
  }
  return out;
}

function nowFamily(set, instant, generated) {
  const L = NOW_META.layers;
  const valid = new Date(Math.ceil(instant.getTime() / HOUR_MS) * HOUR_MS);
  const run = new Date(valid.getTime() - NOW_RUN_HOURS_BEFORE * HOUR_MS);
  const hour = (d) => `${d.getUTCFullYear()}${two(d.getUTCMonth() + 1)}${two(d.getUTCDate())}${two(d.getUTCHours())}`;
  const fields = nowLayers(set);
  const files = ['temp', 'wind', 'cloud', 'pres'].map((layer) => {
    const data = png(L[layer].columns, L[layer].rows, fields[layer], L[layer].channels.length === 1 && !L[layer].channels[0].bytes ? 1 : 3);
    const path = `now/${hour(valid)}/${layer}.png`;
    put(join(set, 'fields'), path, data);
    return { path, valid: zIso(valid), bytes: data.length };
  });
  put(join(set, 'fields'), `now/${hour(valid)}/meta.json`, compact({ authored: true, ...NOW_META }));
  return { generated, run: hour(run), valid: zIso(valid), meta: `now/${hour(valid)}/meta.json`, files };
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

function writeFields(set, fieldOf, count, withNow = false) {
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
      storms: writeStorms(set, instant, generated, put, greyPng),
      ...(withNow ? { now: nowFamily(set, instant, generated) } : {}),
      sky: { generated, observation: aurora.observation, forecast: aurora.forecast, files: [{ path: 'sky/aurora.json', valid: aurora.forecast }] },
    },
    generated,
  }));
  manifest.files = walk(set).filter((f) => f !== 'manifest.json');
  writeFileSync(join(set, 'manifest.json'), `${JSON.stringify(manifest, null, 4)}\n`);
}

function main() {
  const day = join(SHOWCASE, 'day');
  writeFields(day, (minutesBefore) => dayRain(day, minutesBefore), RAIN_FILES, true);
  for (const [key, kind] of Object.entries(config.kinds)) {
    const set = join(SHOWCASE, 'kinds', key);
    const place = places.find((p) => p.id === readJson(join(set, 'manifest.json')).currentPlace);
    if (key === 'rainbow') writeFields(set, (minutesBefore) => dayRain(day, minutesBefore), RAIN_FILES);
    else writeFields(set, () => kindRain(place, kind.rateMmH), 1);
  }
  console.log('showcase rain fields written');
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main();
