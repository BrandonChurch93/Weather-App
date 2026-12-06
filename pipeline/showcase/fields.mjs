// Writes the map fields of the showcase sets (DATA.md 10.8), in the file families the
// scheduled job publishes (lab/sources/RECORD.md, "File families, as published").
// `index.json`, the `rain` family and the storm blocks for every set, and for the day the `now` and `forecast` families. Run after build.mjs:
//   node pipeline/showcase/fields.mjs
import { deflateSync } from 'node:zlib';
import { existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { ROOT, SHOWCASE, readJson, zIso, MINUTE_MS, HOUR_MS, KMH_TO_MPH, entryAt, roundHalfUp } from './lib.mjs';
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
/** The latitude and longitude of a point given in grid metres from the first point. */
export function latLonOf(x, y) {
  const dx = x + FIRST.x;
  const dy = RHO0 - (y + FIRST.y);
  const scale = (G.earthRadiusMetres * Math.cos(G.standardParallel * RAD) * Math.tan(Math.PI / 4 + (G.standardParallel * RAD) / 2) ** N) / N;
  return { latitude: (2 * Math.atan((scale / Math.hypot(dx, dy)) ** (1 / N)) - Math.PI / 2) / RAD, longitude: G.centralLongitude + Math.atan2(dx, dy) / N / RAD };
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
// The showers of a saved place at the later steps. Where a place's HOURLY names rain at a step (Atlanta: "Showers And
// Thunderstorms" at all 25) the rain layer holds rain over the place, since the Map's rain chip says those words (3.8).
// A soft shield of light rain about the place with cells of heavier rain that cross it the way the storm travelled
// (10.7: from 240 degrees at 25 mph), all of it scaled by HOURLY's chance of rain for the hour. Step 0 is not touched: it
// is the radar's picture, where 10.8 has rain within 100 miles of no listed city but Denver and Atlanta.
const RAIN_WORDS = /shower|thunder|rain|drizzle|storm/i;
const SHOWERS = {
  // The light rain between the cells: one long soft body laid along the track, a little off the place, so the rain has no
  // round edge about the place. At the place itself it is 2.9 mm/h at a chance of 100 percent: 2.0 at 70, 1.4 at 50, 0.9 at
  // 30, never under LIGHT (0.5). Each cell also carries a wide light skirt, so the outline changes as the cells cross.
  body: { alongKm: 20, acrossKm: -10, longKm: 130, wideKm: 70, mmH: 3.0 },
  skirt: { reach: 3, share: 0.2 }, // a cell's skirt: this many times its reach, this share of its rate
  farKm: 320, // nothing of the showers lies farther from the place than this
  windowKm: 200, // a cell is seen from this far up the track to this far down it, strongest as it passes the place
  trackKm: 1000, // the cells' places come round after this length of track: 24.9 steps at 25 mph, so no step of the day repeats another
  // Each cell: where it stands along the track at step 0 (km), how far off the track (km), its reach (km), its rate at 100 percent (mm/h).
  cells: [
    { along: -480, across: 20, reachKm: 18, mmH: 16 }, { along: -410, across: -52, reachKm: 14, mmH: 11 }, { along: -335, across: 60, reachKm: 16, mmH: 13 },
    { along: -270, across: -12, reachKm: 20, mmH: 18 }, { along: -190, across: -75, reachKm: 13, mmH: 10 }, { along: -125, across: 38, reachKm: 17, mmH: 14 },
    { along: -60, across: -34, reachKm: 15, mmH: 12 }, { along: 10, across: 82, reachKm: 12, mmH: 9 }, { along: 75, across: 6, reachKm: 19, mmH: 17 },
    { along: 150, across: -60, reachKm: 14, mmH: 11 }, { along: 215, across: 48, reachKm: 16, mmH: 13 }, { along: 290, across: -22, reachKm: 18, mmH: 15 },
    { along: 360, across: 70, reachKm: 13, mmH: 10 }, { along: 430, across: -44, reachKm: 15, mmH: 12 },
  ],
};
/** Adds the showers of each saved place whose HOURLY names rain at `validMs` to a rain picture of a later step. Denver's rain is the band's (10.8). */
function showersInto(bytes, set, step, validMs, layer) {
  const mmStep = layer.channels[0].step;
  const kmAStep = (STORM.mph / KMH_TO_MPH);
  for (const id of [...Object.values(OWN_HOURLY), RIDER.place]) {
    const hour = hourlyOf(set, id).find((p) => new Date(p.startTime).getTime() === validMs);
    if (!hour || !RAIN_WORDS.test(hour.shortForecast)) continue;
    const chance = (hour.probabilityOfPrecipitation?.value ?? 0) / 100;
    const place = places.find((p) => p.id === id);
    const at = gridMetres(place.latitude, place.longitude);
    const toward = (STORM.fromDeg + 180) * RAD;
    // The unit way the cells travel and the way across it, in the grid's own x and y.
    const way = { x: Math.sin(toward) * Math.cos(at.theta) - Math.cos(toward) * Math.sin(at.theta), y: Math.sin(toward) * Math.sin(at.theta) + Math.cos(toward) * Math.cos(at.theta) };
    const side = { x: way.y, y: -way.x };
    const span = SHOWERS.trackKm;
    const cells = SHOWERS.cells.map((cell) => {
      const along = ((((cell.along + kmAStep * step + span / 2) % span) + span) % span) - span / 2;
      const near = Math.abs(along) / SHOWERS.windowKm;
      return { ...cell, along, share: near >= 1 ? 0 : (1 - near * near) ** 2 }; // a cell grows as it comes in and fades as it leaves
    }).filter((cell) => cell.share > 0);
    for (let r = 0; r < layer.rows; r += 1) {
      for (let c = 0; c < layer.columns; c += 1) {
        const p = cellCentre(c, r, layer);
        const dx = (p.x - at.x) / KM;
        const dy = (p.y - at.y) / KM;
        if (Math.hypot(dx, dy) >= SHOWERS.farKm) continue;
        const u = dx * way.x + dy * way.y;
        const v = dx * side.x + dy * side.y;
        let rate = SHOWERS.body.mmH * Math.exp(-(((u - SHOWERS.body.alongKm) / SHOWERS.body.longKm) ** 2) - ((v - SHOWERS.body.acrossKm) / SHOWERS.body.wideKm) ** 2);
        for (const cell of cells) {
          const d2 = ((u - cell.along) ** 2 + (v - cell.across) ** 2) / cell.reachKm ** 2;
          rate += cell.share * cell.mmH * (Math.exp(-d2) + SHOWERS.skirt.share * Math.exp(-d2 / SHOWERS.skirt.reach ** 2));
        }
        const i = (layer.rows - 1 - r) * layer.columns + c;
        bytes[i] = Math.max(bytes[i], Math.min(layer.channels[0].highest, Math.round((chance * rate) / mmStep)));
      }
    }
  }
  return bytes;
}

function insideRing(ring, x, y) {
  let hit = false;
  for (let i = 0, j = ring.length - 1; i < ring.length; j = i, i += 1) {
    if (ring[i].y > y !== ring[j].y > y && x < ((ring[j].x - ring[i].x) * (y - ring[i].y)) / (ring[j].y - ring[i].y) + ring[i].x) hit = !hit;
  }
  return hit;
}

function dayRain(set, minutesBefore, fade = { band: 1, storm: 1 }, layer = RAIN_META.layers.rain) {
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
      if ((u / BAND.halfWideKm) ** 2 + (v / BAND.halfLongKm) ** 2 < 1) rate = fade.band * (BAND.baseMmH + BAND.coreMmH * Math.exp(-(((v - BAND.coreNorthKm) / BAND.coreReachKm) ** 2)));
      // The storm, where it stood that many minutes before.
      const q = { x: p.x + shift.x, y: p.y + shift.y };
      if (fade.storm > 0 && insideRing(ring, q.x, q.y)) rate = fade.storm * (STORM.edgeMmH + STORM.coreMmH * Math.exp(-((Math.hypot(q.x - a.x, q.y - a.y) / KM / STORM.coreReachKm) ** 2)));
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
// 10.8, the cloud lines: places that hold cloud alone, authored so the regions of 7.5 come out as the headlines need.
// Overcast over the Great Lakes and the inland Northwest; broken cloud over Montana and Wyoming; clear south of Albuquerque.
export const CLOUD_ONLY = [
  { name: 'Milwaukee', at: [43.04, -87.91], cloud: 100 }, { name: 'Green Bay', at: [44.51, -88.01], cloud: 100 }, { name: 'Marquette', at: [46.54, -87.4], cloud: 100 },
  { name: 'Detroit', at: [42.33, -83.05], cloud: 100 }, { name: 'Traverse City', at: [44.76, -85.62], cloud: 100 }, { name: 'Indianapolis', at: [39.77, -86.16], cloud: 96 },
  { name: 'Columbus', at: [39.96, -83.0], cloud: 94 }, { name: 'Springfield', at: [39.8, -89.65], cloud: 94 },
  { name: 'Spokane', at: [47.66, -117.43], cloud: 92 }, { name: 'Portland', at: [45.52, -122.68], cloud: 96 },
  { name: 'Kalispell', at: [48.2, -114.31], cloud: 45 }, { name: 'Missoula', at: [46.87, -113.99], cloud: 45 }, { name: 'Billings', at: [45.78, -108.5], cloud: 35 }, { name: 'Casper', at: [42.85, -106.31], cloud: 30 },
  { name: 'Tucson', at: [32.22, -110.97], cloud: 0 }, { name: 'Roswell', at: [33.39, -104.52], cloud: 5 }, { name: 'Lubbock', at: [33.58, -101.85], cloud: 5 },
  { name: 'Lake Havasu City', at: [34.48, -114.32], cloud: 0 }, { name: 'Needles', at: [34.85, -114.61], cloud: 0 }, { name: 'Holbrook', at: [34.9, -110.16], cloud: 3 }, { name: 'Show Low', at: [34.25, -110.03], cloud: 0 }, { name: 'Zuni', at: [35.07, -108.85], cloud: 3 },
  { name: 'Socorro', at: [34.06, -106.89], cloud: 3 }, { name: 'Santa Rosa', at: [34.94, -104.68], cloud: 3 }, { name: 'Clovis', at: [34.4, -103.21], cloud: 3 }, { name: 'Pecos', at: [31.42, -103.49], cloud: 3 }, { name: 'Yuma', at: [32.69, -114.63], cloud: 0 },
];
// Q34, the high ground west of Denver. Denver's own HOURLY is 5 to 10 degrees under the plains east of it at every hour, and
// with no point to its west the blend drew that as a closed line about Denver alone. The land has it as a grade: colder
// high ground to the west, warmer plains to the east. Three towns of the high ground hold temperature alone, each Denver's
// own number at the step less the standard lapse (6.5 °C a km, 11.7 °F) for its height above Denver (1,609 m). Heights are
// the USGS elevation point query's (epqs.nationalmap.gov, read Dec 5, 2026). Each is 175 km or more from Denver, so the
// grade between Denver's circle and the town's is 55 km or more wide, and each is 139 km or more from the next, so no two
// circles meet. Two more were tried and left out: a town between Steamboat Springs and Gunnison (its circle touched
// Gunnison's and made a 3.75 °F edge) and Alamosa (so near Albuquerque that the grade between them was 2.25 °F a cell at steps 0 to 3).
const LAPSE_F_A_KM = 11.7;
// A town of the high ground speaks for the land near it only. Its share of a cell falls smoothly to nothing 300 km past its
// circle, so the field far off is what it was without it: with no such reach the three cold towns took 3 °F off San Antonio
// and Oklahoma City at step 0, 1,000 km away (tests/values-map-chips.test.ts holds them at 89 and 88).
const HIGH_GROUND_REACH_KM = 300;
/** How much of its plain share an anchor with a reach keeps at `d` km past its circle: 1 at the circle, 0 at the reach. */
const kept = (d, reach) => { if (reach === undefined) return 1; const t = d / reach; return t >= 1 ? 0 : (1 - t * t) ** 2; };
const DENVER_M = 1609;
export const HIGH_GROUND = [
  { name: 'Steamboat Springs', at: [40.485, -106.8317], metres: 2052 },
  { name: 'Laramie', at: [41.3114, -105.5911], metres: 2184 },
  { name: 'Gunnison', at: [38.5458, -106.9253], metres: 2348 },
].map((a) => ({ ...a, under: (LAPSE_F_A_KM * (a.metres - DENVER_M)) / 1000, reach: HIGH_GROUND_REACH_KM }));
const FLAT_KM = 60; // about each city the field holds the city's own value this far out
// Q34: a saved place's field holds that place's own numbers, so a Map chip and the place's own screen say one number for one hour.
// At step 0 the table of 10.8 stands (it is each place's temperature now, the HOURLY hour in progress); at a later step the
// field takes the place's HOURLY hour, as Denver's always did. Nampa is no city of the table: it rides Boise's part of the
// field, which grades from Boise's value to Nampa's along the line between the two, so no edge and no ring is drawn about either.
const OWN_HOURLY = { Atlanta: 'atlanta-ga', 'New York': 'new-york-ny', Seattle: 'seattle-wa' };
const RIDER = { on: 'Boise', place: 'nampa-id' };
// A set that is the showcase day itself with one place's files (the kind `rainbow`) takes the other places' hours from the day.
const hourlyOf = (set, id) => readJson(join(existsSync(join(set, 'hourly', `${id}.json`)) ? set : join(SHOWCASE, 'day'), 'hourly', `${id}.json`)).properties.periods;
function hourTemp(periods, ms, inProgress = false) {
  const hit = periods.find((p) => (inProgress ? new Date(p.startTime).getTime() <= ms && ms < new Date(p.endTime).getTime() : new Date(p.startTime).getTime() === ms));
  if (!hit) throw new Error(`no HOURLY hour at ${new Date(ms).toISOString()}`);
  return hit.temperature;
}
/**
 * The rider at step 0, where the table of 10.8 holds its city (Boise 82) and the place's hour in progress is another number
 * (Nampa 83): how much warmer the place is, and its share at a point, 1 at the place falling to 0 at the reach, a round
 * rise that lies whole inside the city's own circle and ends before the city. At the later steps there is no rise: the
 * city's part of the field is the place's own HOURLY.
 */
function riderOf(set) {
  const place = places.find((p) => p.id === RIDER.place);
  const city = CITIES.find((a) => a.name === RIDER.on);
  const from = gridMetres(city.at[0], city.at[1]);
  const to = gridMetres(place.latitude, place.longitude);
  const reach = FLAT_KM - Math.hypot(to.x - from.x, to.y - from.y) / KM;
  const more = hourTemp(hourlyOf(set, RIDER.place), new Date(readJson(join(set, 'manifest.json')).instant).getTime(), true) - city.temp;
  return { more, share: (p) => { const r = Math.hypot(p.x - to.x, p.y - to.y) / KM / reach; return r >= 1 ? 0 : (1 - r * r) ** 2; } };
}
const NOW_RUN_HOURS_BEFORE = 1; // the hourly run whose hour 01 is the step-0 field
const STORM_CENTRE = { east: 16, north: 9, gust: 70 }; // 10.7, the wind inside the warning's polygon

function nowLayers(set) {
  const denverNow = CITIES.find((a) => a.name === 'Denver').temp;
  const anchors = [...CITIES, ...PLAINS, ...CLOUD_ONLY, ...HIGH_GROUND.map((a) => ({ name: a.name, at: a.at, temp: denverNow - a.under, reach: a.reach }))].map((a) => ({ ...a, m: gridMetres(a.at[0], a.at[1]) }));
  const warning = readJson(join(set, 'alerts.json')).features[0];
  const ring = warning ? warning.geometry.coordinates[0].map(([lon, lat]) => gridMetres(lat, lon)) : null;
  const rider = riderOf(set);
  const held = (a, key, p) => (key === 'temp' && a.name === RIDER.on ? a.temp + rider.more * rider.share(p) : a[key]);
  const blend = (p, key) => {
    let sum = 0;
    let weight = 0;
    for (const a of anchors) {
      if (a[key] === undefined) continue;
      const d = Math.max(0, Math.hypot(p.x - a.m.x, p.y - a.m.y) / KM - FLAT_KM);
      if (d === 0) return held(a, key, p);
      const w = kept(d, a.reach) / (d * d);
      sum += held(a, key, p) * w;
      weight += w;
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
  put(join(set, 'fields'), `now/${hour(valid)}/meta.json`, compact({ authored: true, ...NOW_META, run: hour(run), valid: zIso(valid), source: 'authored' }));
  return { generated, run: hour(run), valid: zIso(valid), meta: `now/${hour(valid)}/meta.json`, files };
}

// ---- the forecast steps (10.8, the fallback: smooth fields from the table, carried through the hours) ----
// D34: the run of 18 UTC June 18, 2026, hours 08 to 32. Step 0 is hour 08, valid 02 UTC June 19 (8 PM in Denver).
export const FORECAST = { run: '2026061818', firstHour: 8, steps: 25, layers: ['rain', 'temp', 'wind', 'cloud', 'pres'] };
export const FORECAST_META = readJson(join(SHOWCASE, 'shapes', 'fields-forecast-meta.json'));
// 10.5: the change of the `pres` field at Denver from step 0, in hPa, at steps 1 to 7. Steps 8 to 24 are authored.
export const DENVER_HPA_CHANGE = [0, 0.00, 0.34, 0.68, 1.02, 1.35, 1.69, 2.03, 2.3, 2.5, 2.6, 2.6, 2.5, 2.3, 2.0, 1.7, 1.3, 0.9, 0.5, 0.2, 0.0, -0.1, 0.0, 0.2, 0.5];
const ELSEWHERE_HPA_SHARE = 0.5; // the other places take half of Denver's change
// The day's swing of temperature at each place but Denver, °F, authored; Denver's hours are read from its HOURLY.
const DAY_SWING = { Atlanta: 16, 'New York': 14, Seattle: 14, Phoenix: 26, Chicago: 14, Miami: 9, Dallas: 20, 'Los Angeles': 12, 'San Francisco': 8, Minneapolis: 18, Omaha: 20, Albuquerque: 26, 'El Paso': 26, Boise: 26, 'western Kansas': 24, 'western Nebraska': 24 };
const COLDEST_HOUR = 5.5; // by the sun's own time at the place
const WARMING_HOURS = 10; // coldest to warmest
const CALM_SHARE = 0.6; // the wind at the coldest hour, as a share of the warmest hour's
// The cloud of a saved place at a later step is that place's own GRID sky cover of the hour (10.2: the four places' GRID
// holds `skyCover`), as Denver's has been: Atlanta 95 under its showers, New York 10 and Nampa 10 under "Clear" and "Sunny",
// Seattle 100 and then 95. Before, Atlanta thinned to 40 under "Showers And Thunderstorms" and New York and Nampa kept the
// 30 of step 0 through a clear day. Step 0 is the table of 10.8, which is each place's GRID entry of that hour.
const gridOf = (set, id) => readJson(join(existsSync(join(set, 'grid', `${id}.json`)) ? set : join(SHOWCASE, 'day'), 'grid', `${id}.json`)).properties;
function skyCoverAt(set, id, ms) {
  const entry = entryAt(gridOf(set, id).skyCover, ms);
  if (!entry) throw new Error(`no GRID sky cover for ${id} at ${new Date(ms).toISOString()}`);
  return entry.value;
}
// The cloud through the hours. The cities and the cloud lines of 10.8 hold their own numbers at every step, and before this
// only Atlanta's and Denver's changed, so the steps from the sixth on were one picture. Broken cloud between the cities now
// thickens and thins as a slow pattern travels east: nothing is added inside a city's or a cloud line's own circle, nothing
// where the sky is clear or overcast (the most at half cover), and nothing at step 0, which is the `now` family's picture.
const CLOUD_DRIFT = { mph: 22, most: 14 };
// Three long waves of unlike length and heading: together they are soft patches and not bands, and they do not come round in a day.
const CLOUD_WAVES = [
  { eastKm: 1500, northKm: 0, bend: 1.0, bendKm: 2100, weight: 1 },
  { eastKm: 2400, northKm: 1500, bend: 0, bendKm: 1, weight: 0.8 },
  { eastKm: 1900, northKm: -2600, bend: 0.7, bendKm: 1700, weight: 0.7 },
];
const cloudPattern = (x, y) => {
  let sum = 0;
  let weight = 0;
  for (const w of CLOUD_WAVES) {
    sum += w.weight * Math.sin(2 * Math.PI * (x / (w.eastKm * KM) + (w.northKm ? y / (w.northKm * KM) : 0)) + w.bend * Math.sin((2 * Math.PI * y) / (w.bendKm * KM)));
    weight += w.weight;
  }
  return sum / weight;
};
const BAND_FADE = [1, 0.5, 0.3, 0.15]; // the Front Range band, by step; none after
const STORM_FADE = [1, 0.6, 0.25]; // the Atlanta storm, by step; none after
const dayShape = (h) => { const x = (((h - COLDEST_HOUR) % 24) + 24) % 24; return x <= WARMING_HOURS ? 0.5 - 0.5 * Math.cos((Math.PI * x) / WARMING_HOURS) : 0.5 + 0.5 * Math.cos((Math.PI * (x - WARMING_HOURS)) / (24 - WARMING_HOURS)); };
const sunHour = (date, lon) => date.getUTCHours() + date.getUTCMinutes() / 60 + lon / 15;

// For each cell of a layer, the share each anchor has in it: its own value within FLAT_KM, by inverse distance squared beyond.
function shares(layer, anchors) {
  const out = new Float32Array(layer.columns * layer.rows * anchors.length);
  for (let r = 0; r < layer.rows; r += 1) {
    for (let c = 0; c < layer.columns; c += 1) {
      const p = cellCentre(c, r, layer);
      const at = ((layer.rows - 1 - r) * layer.columns + c) * anchors.length;
      let total = 0;
      let own = -1;
      for (let a = 0; a < anchors.length; a += 1) {
        const d = Math.max(0, Math.hypot(p.x - anchors[a].m.x, p.y - anchors[a].m.y) / KM - FLAT_KM);
        if (d === 0) { own = a; break; }
        out[at + a] = kept(d, anchors[a].reach) / (d * d);
        total += out[at + a];
      }
      for (let a = 0; a < anchors.length; a += 1) out[at + a] = own >= 0 ? (a === own ? 1 : 0) : out[at + a] / total;
    }
  }
  return out;
}

/** What each anchor holds at a step: the table of 10.8 at step 0, carried through the day; Denver from its own files. */
// Q34, the day's curve of the other cities. They kept one cosine curve, which cools slowly through the evening and is
// warmest at half past three; the saved places' HOURLY cools and warms faster, so a place that took its own hours stood
// in a ring among neighbours on the old curve. Each city now takes the shape of the saved places' own hours at the same
// hour by the sun, the nearer place counting more, scaled to the city's own swing. Denver gives no shape: its evening is
// cooled by the rain.
const SHAPE_FROM = ['nampa-id', 'seattle-wa', 'atlanta-ga', 'new-york-ny'];
const SHAPE_SOFT_KM = 300;
const DAY_MS = 24 * HOUR_MS;
function dayCurves(set, instantMs, firstMs) {
  const curves = SHAPE_FROM.map((id) => {
    const place = places.find((p) => p.id === id);
    const periods = hourlyOf(set, id);
    const times = [instantMs];
    const temps = [hourTemp(periods, instantMs, true)];
    for (let k = 0; k < FORECAST.steps; k += 1) { times.push(firstMs + k * HOUR_MS); temps.push(hourTemp(periods, firstMs + k * HOUR_MS)); }
    const swing = Math.max(...temps) - Math.min(...temps);
    return { m: gridMetres(place.latitude, place.longitude), lon: place.longitude, times, share: temps.map((t) => t / swing) };
  });
  const at = (curve, ms) => { // a time off the curve's ends is read a day later or earlier
    let t = ms;
    while (t < curve.times[0]) t += DAY_MS;
    while (t > curve.times[curve.times.length - 1]) t -= DAY_MS;
    let i = 1;
    while (curve.times[i] < t) i += 1;
    return curve.share[i - 1] + ((t - curve.times[i - 1]) / (curve.times[i] - curve.times[i - 1])) * (curve.share[i] - curve.share[i - 1]);
  };
  /** A city's change of temperature from now to a time, as a share of its day's swing. */
  return (a, ms) => {
    const m = gridMetres(a.at[0], a.at[1]);
    let sum = 0;
    let weight = 0;
    for (const c of curves) {
      const w = 1 / (Math.hypot(m.x - c.m.x, m.y - c.m.y) / KM + SHAPE_SOFT_KM) ** 2;
      const sun = ((a.at[1] - c.lon) / 15) * HOUR_MS; // the same hour by the sun
      sum += w * (at(c, ms + sun) - at(c, instantMs + sun));
      weight += w;
    }
    return sum / weight;
  };
}

function anchorsAt(set, step, valid, first, change) {
  const denver = places.find((p) => p.id === 'denver-co');
  const hourly = readJson(join(set, 'hourly', `${denver.id}.json`)).properties.periods.find((p) => new Date(p.startTime).getTime() === valid.getTime());
  const grid = readJson(join(set, 'grid', `${denver.id}.json`)).properties;
  return [...CITIES, ...PLAINS].map((a) => {
    if (a.name === 'Denver') {
      if (hourly.windDirection !== 'W') throw new Error(`Denver's HOURLY wind is from ${hourly.windDirection} at ${hourly.startTime}; the field is written for W`);
      const mph = Number(/\d+/.exec(hourly.windSpeed)[0]);
      const gust = entryAt(grid.windGust, valid.getTime());
      return { ...a, temp: hourly.temperature, east: mph, north: 0, gust: Math.max(mph, gust ? roundHalfUp(gust.value * KMH_TO_MPH) : mph), cloud: entryAt(grid.skyCover, valid.getTime()).value, hPa: a.hPa + DENVER_HPA_CHANGE[step] };
    }
    const lon = a.at[1];
    const wind = (CALM_SHARE + (1 - CALM_SHARE) * dayShape(sunHour(valid, lon))) / (CALM_SHARE + (1 - CALM_SHARE) * dayShape(sunHour(first, lon)));
    // Q34: a saved place's own HOURLY hour; Boise's part of the field is Nampa's, which rides it.
    const temp = OWN_HOURLY[a.name] ? hourTemp(hourlyOf(set, OWN_HOURLY[a.name]), valid.getTime())
      : a.name === RIDER.on ? hourTemp(hourlyOf(set, RIDER.place), valid.getTime())
        : a.temp + DAY_SWING[a.name] * change(a, valid.getTime());
    return { ...a, temp, east: a.east * wind, north: a.north * wind, gust: a.gust * wind, cloud: OWN_HOURLY[a.name] ? skyCoverAt(set, OWN_HOURLY[a.name], valid.getTime()) : a.name === RIDER.on ? skyCoverAt(set, RIDER.place, valid.getTime()) : a.cloud, hPa: a.hPa + ELSEWHERE_HPA_SHARE * DENVER_HPA_CHANGE[step] };
  });
}

function forecastFamily(set, instant, generated) {
  const L = FORECAST_META.layers;
  const first = new Date(Math.ceil(instant.getTime() / HOUR_MS) * HOUR_MS);
  const anchors = [...CITIES, ...PLAINS].map((a) => ({ m: gridMetres(a.at[0], a.at[1]) }));
  const A = anchors.length;
  const wide = shares(L.temp, anchors);
  const tempAnchors = [...anchors, ...HIGH_GROUND.map((a) => ({ m: gridMetres(a.at[0], a.at[1]), reach: a.reach }))]; // temperature alone has the high ground
  const T = tempAnchors.length;
  const warm = shares(L.temp, tempAnchors);
  const denverAnchor = [...CITIES, ...PLAINS].findIndex((a) => a.name === 'Denver');
  const cloudAnchors = [...anchors, ...CLOUD_ONLY.map((a) => ({ m: gridMetres(a.at[0], a.at[1]) }))];
  const C = cloudAnchors.length;
  const cloudy = shares(L.cloud, cloudAnchors);
  // For each cloud cell: how far it is from being one anchor's own (0 inside an anchor's circle), and the pattern at step 0.
  const cloudCells = L.cloud.columns * L.cloud.rows;
  const loose = new Float32Array(cloudCells);
  const patternAtZero = new Float32Array(cloudCells);
  const cloudAt = new Float32Array(cloudCells * 2);
  for (let r = 0; r < L.cloud.rows; r += 1) {
    for (let c = 0; c < L.cloud.columns; c += 1) {
      const i = (L.cloud.rows - 1 - r) * L.cloud.columns + c;
      const p = cellCentre(c, r, L.cloud);
      let most = 0;
      for (let a = 0; a < C; a += 1) most = Math.max(most, cloudy[i * C + a]);
      loose[i] = 1 - most;
      patternAtZero[i] = cloudPattern(p.x, p.y);
      cloudAt[i * 2] = p.x;
      cloudAt[i * 2 + 1] = p.y;
    }
  }
  const driftMetresAStep = mphToMetresPerMinute(CLOUD_DRIFT.mph) * 60;
  const coarse = shares(L.pres, anchors);
  const byteOf = (channel, value) => Math.max(0, Math.min(channel.highest, Math.round((value - channel.offset) / channel.step)));
  const change = dayCurves(set, instant.getTime(), first.getTime());
  const stepZero = nowLayers(set); // step 0 holds the same fields as the `now` family, which is valid at the same hour
  const dir = `forecast/${FORECAST.run}`;
  const files = [];
  for (let step = 0; step < FORECAST.steps; step += 1) {
    const valid = new Date(first.getTime() + step * HOUR_MS);
    const minutesOn = (valid.getTime() - instant.getTime()) / MINUTE_MS + NEWEST_BEFORE_MINUTES; // since the newest radar file
    const rain = step < BAND_FADE.length ? dayRain(set, -minutesOn, { band: BAND_FADE[step], storm: STORM_FADE[step] ?? 0 }, L.rain) : new Uint8Array(L.rain.columns * L.rain.rows);
    if (step > 0) showersInto(rain, set, step, valid.getTime(), L.rain); // step 0 is the radar's picture, the warning's storm (10.8)
    let out = stepZero;
    if (step > 0) {
      const v = anchorsAt(set, step, valid, first, change);
      const cells = L.temp.columns * L.temp.rows;
      out = { temp: new Uint8Array(cells), cloud: new Uint8Array(cells), wind: new Uint8Array(cells * 3), pres: new Uint8Array(L.pres.columns * L.pres.rows * 3) };
      for (let i = 0; i < cells; i += 1) {
        let temp = 0; let cloud = 0; let east = 0; let north = 0; let gust = 0;
        for (let a = 0; a < A; a += 1) { const w = wide[i * A + a]; if (w === 0) continue; east += w * v[a].east; north += w * v[a].north; gust += w * v[a].gust; }
        for (let a = 0; a < T; a += 1) { const w = warm[i * T + a]; if (w !== 0) temp += w * (a < A ? v[a].temp : v[denverAnchor].temp - HIGH_GROUND[a - A].under); }
        for (let a = 0; a < C; a += 1) { const w = cloudy[i * C + a]; if (w !== 0) cloud += w * (a < A ? v[a].cloud : CLOUD_ONLY[a - A].cloud); }
        out.temp[i] = byteOf(L.temp.channels[0], temp);
        if (loose[i] > 0) cloud += CLOUD_DRIFT.most * ((4 * cloud * (100 - cloud)) / 10000) * loose[i] * (cloudPattern(cloudAt[i * 2] - driftMetresAStep * step, cloudAt[i * 2 + 1]) - patternAtZero[i]);
        out.cloud[i] = byteOf(L.cloud.channels[0], cloud);
        out.wind[i * 3] = byteOf(L.wind.channels[0], east);
        out.wind[i * 3 + 1] = byteOf(L.wind.channels[1], north);
        out.wind[i * 3 + 2] = byteOf(L.wind.channels[2], gust);
      }
      for (let i = 0; i < L.pres.columns * L.pres.rows; i += 1) {
        let hPa = 0;
        for (let a = 0; a < A; a += 1) hPa += coarse[i * A + a] * v[a].hPa;
        const n = byteOf(L.pres.channels[0], hPa);
        out.pres[i * 3] = n >> 8;
        out.pres[i * 3 + 1] = n & 255;
      }
    }
    const name = (layer) => `${dir}/${layer}-f${two(FORECAST.firstHour + step)}.png`;
    put(join(set, 'fields'), name('rain'), greyPng(L.rain.columns, L.rain.rows, rain));
    put(join(set, 'fields'), name('temp'), png(L.temp.columns, L.temp.rows, out.temp, 1));
    put(join(set, 'fields'), name('wind'), png(L.wind.columns, L.wind.rows, out.wind, 3));
    put(join(set, 'fields'), name('cloud'), png(L.cloud.columns, L.cloud.rows, out.cloud, 1));
    put(join(set, 'fields'), name('pres'), png(L.pres.columns, L.pres.rows, out.pres, 3));
    files.push({ valid: zIso(valid), files: FORECAST.layers.map(name) });
  }
  put(join(set, 'fields'), `${dir}/meta.json`, compact({ authored: true, ...FORECAST_META, run: FORECAST.run, source: 'authored' }));
  return { generated, run: FORECAST.run, meta: `${dir}/meta.json`, files };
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
      ...(withNow ? { forecast: forecastFamily(set, instant, generated) } : {}),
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
    if (key === 'rainbow') writeFields(set, (minutesBefore) => dayRain(day, minutesBefore), RAIN_FILES, true); // the showcase day itself (10.10): every family the day has
    else writeFields(set, () => kindRain(place, kind.rateMmH), 1);
  }
  console.log('showcase rain fields written');
}
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) main();
