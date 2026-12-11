// Writes the storm block of a showcase set (DATA.md 8.5, 10.7), in the form the scheduled job
// publishes (lab/sources/RECORD.md, "The storm block" and "storms/index.json"). Called by fields.mjs.
import { join } from 'node:path';
import { readJson, zIso, MINUTE_MS } from './lib.mjs';

export const KM_PER_DEGREE = 111.195;
export const CELL_DEGREES = 0.01;
export const HEIGHTS = [500, 750, 1000, 1250, 1500, 1750, 2000, 2250, 2500, 2750, 3000, 3500, 4000, 4500, 5000, 5500, 6000, 6500, 7000, 7500, 8000, 8500, 9000, 10000, 11000, 12000, 13000, 14000, 15000, 16000, 17000, 18000, 19000];
export const SCALE = { offset: -10.0, step: 0.5, noEcho: 0, value: 'dBZ = offset + step x byte' };
export const KINDS = ['Tornado Warning', 'Severe Thunderstorm Warning', 'Hurricane Warning']; // the third from Dec 11, 2026: the hurricane kind's own warning
export const AREA_DBZ = 20; // the profile's area counts cells at 20 dBZ or more (8.5)
export const TOP_DBZ = 18; // the echo top is the highest 18 dBZ echo (8.5)
const RAD = Math.PI / 180;
const round = (x, places) => Math.round(x * 10 ** places) / 10 ** places;

// 10.7: echo top 15.24 km; widest between 6 and 10 km; strongest echo 62 dBZ between 4 and 7 km;
// an anvil spreading to the northeast above 11 km; no ProbSevere match.
export const AUTHORED = { echoTopKm: 15.24, strongestDbz: 62, strongestKm: [4, 7], widestKm: [6, 10], anvilAboveKm: 11, anvilTowardDeg: 60, scanMinutes: 2, scanAgeMinutes: 6 };
// The strongest echo of each level, dBZ, and the radius in km out to 20 dBZ, by height in km. Straight lines between.
const PEAK = [[0.5, 54], [3, 59], [4, 61], [4.5, 62], [6.5, 62], [7, 61], [10, 50], [12, 40], [14, 30], [15, 20.5], [16, 10.5], [17, 6], [18, -99]];
const REACH = [[0.5, 9], [5.5, 14], [6, 15], [7, 16], [9, 16], [10, 15], [11, 12], [12, 9], [13, 6], [14, 4], [15, 2], [16, 3], [17, 2]];
// The anvil: a thin sheet under 20 dBZ, so it adds no area to the profile, reaching northeast with height.
const SHEET = [[11, 16], [13, 16], [14, 14], [15, 12], [16, 8], [17, -99]];
const SHEET_KM = { along: 30, across: 16, driftPerKm: 6, coreDriftPerKm: 2 };
const EDGE_DBZ = 5; // the weakest echo drawn at the rim of a level
function line(table, x) {
  if (x <= table[0][0]) return table[0][1];
  for (let i = 1; i < table.length; i += 1) if (x <= table[i][0]) return table[i - 1][1] + ((table[i][1] - table[i - 1][1]) * (x - table[i - 1][0])) / (table[i][0] - table[i - 1][0]);
  return table[table.length - 1][1];
}

/** The box of 8.5 round a polygon of [lon, lat] pairs, as the job cuts it. */
export function boxFor(polygon) {
  const xs = polygon.map((p) => p[0]);
  const ys = polygon.map((p) => p[1]);
  const clon = (Math.min(...xs) + Math.max(...xs)) / 2;
  const clat = (Math.min(...ys) + Math.max(...ys)) / 2;
  const c = Math.cos(clat * RAD);
  const sideKm = Math.min(300, Math.max(120, Math.max((Math.max(...xs) - Math.min(...xs)) * KM_PER_DEGREE * c, (Math.max(...ys) - Math.min(...ys)) * KM_PER_DEGREE) + 60));
  const rows = Math.round(sideKm / (KM_PER_DEGREE * CELL_DEGREES));
  const columns = Math.round(sideKm / (KM_PER_DEGREE * CELL_DEGREES * c));
  const west = round(clon - columns * CELL_DEGREES / 2, 2);
  const south = round(clat - rows * CELL_DEGREES / 2, 2);
  return { west, south, east: round(west + columns * CELL_DEGREES, 2), north: round(south + rows * CELL_DEGREES, 2), columns, rows, sideKm };
}
export function insidePolygon(polygon, lon, lat) {
  let hit = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i, i += 1) {
    const [x1, y1] = polygon[i];
    const [x2, y2] = polygon[j];
    if (y1 > lat !== y2 > lat && lon < ((x2 - x1) * (lat - y1)) / (y2 - y1) + x1) hit = !hit;
  }
  return hit;
}
/** The centre of area of a polygon, by the area formula on its corners. */
export function centreOfArea(polygon) {
  let a = 0;
  let x = 0;
  let y = 0;
  for (let i = 0; i < polygon.length - 1; i += 1) {
    const [x1, y1] = polygon[i];
    const [x2, y2] = polygon[i + 1];
    const k = x1 * y2 - x2 * y1;
    a += k; x += (x1 + x2) * k; y += (y1 + y2) * k;
  }
  return [x / (3 * a), y / (3 * a)];
}
export const cellLon = (box, c) => box.west + (c + 0.5) * CELL_DEGREES;
export const cellLat = (box, row) => box.north - (row + 0.5) * CELL_DEGREES; // row 0 is the north row
export const toByte = (dbz) => (dbz > SCALE.offset + SCALE.step / 2 ? Math.min(255, Math.max(1, Math.round((dbz - SCALE.offset) / SCALE.step))) : 0);

/** The profile of 8.5, from the bytes: one row a level, cells inside the polygon alone. */
export function profileOf(bytes, box, polygon) {
  const wide = box.columns * HEIGHTS.length;
  return HEIGHTS.map((heightMetres, k) => {
    let max = 0;
    let area = 0;
    let lon = 0;
    let lat = 0;
    let n = 0;
    for (let row = 0; row < box.rows; row += 1) {
      const la = cellLat(box, row);
      for (let c = 0; c < box.columns; c += 1) {
        const b = bytes[row * wide + k * box.columns + c];
        if (!b || !insidePolygon(polygon, cellLon(box, c), la)) continue;
        if (b > max) max = b;
        if (b * SCALE.step + SCALE.offset >= AREA_DBZ) { area += (KM_PER_DEGREE * CELL_DEGREES) ** 2 * Math.cos(la * RAD); lon += cellLon(box, c); lat += la; n += 1; }
      }
    }
    return { heightMetres, maxDbz: max ? round(max * SCALE.step + SCALE.offset, 1) : null, areaKm2: round(area, 1), centre: n ? [round(lon / n, 3), round(lat / n, 3)] : null };
  });
}

/** The 33 slices side by side, one byte a cell, north row first. */
export function levelBytes(box, polygon) {
  const [lon0, lat0] = centreOfArea(polygon);
  const wide = box.columns * HEIGHTS.length;
  const bytes = new Uint8Array(wide * box.rows);
  const drift = { east: Math.sin(AUTHORED.anvilTowardDeg * RAD), north: Math.cos(AUTHORED.anvilTowardDeg * RAD) };
  HEIGHTS.forEach((metres, k) => {
    const h = metres / 1000;
    const peak = line(PEAK, h);
    const reach = line(REACH, h);
    const over = Math.max(0, h - AUTHORED.anvilAboveKm);
    const sheet = line(SHEET, h);
    for (let row = 0; row < box.rows; row += 1) {
      for (let c = 0; c < box.columns; c += 1) {
        const east = (cellLon(box, c) - lon0) * KM_PER_DEGREE * Math.cos(lat0 * RAD);
        const north = (cellLat(box, row) - lat0) * KM_PER_DEGREE;
        let dbz = -99;
        if (peak > EDGE_DBZ) {
          const r = Math.hypot(east - drift.east * over * SHEET_KM.coreDriftPerKm, north - drift.north * over * SHEET_KM.coreDriftPerKm);
          const floor = peak > AREA_DBZ ? AREA_DBZ : EDGE_DBZ; // the value at the reach
          const v = peak - (peak - floor) * (r / reach) ** 2;
          if (v >= EDGE_DBZ) dbz = v;
        }
        if (over > 0 && sheet > EDGE_DBZ) {
          const e = east - drift.east * over * SHEET_KM.driftPerKm;
          const n = north - drift.north * over * SHEET_KM.driftPerKm;
          const along = e * drift.east + n * drift.north;
          const across = -e * drift.north + n * drift.east;
          if ((along / SHEET_KM.along) ** 2 + (across / SHEET_KM.across) ** 2 < 1) dbz = Math.max(dbz, sheet);
        }
        bytes[row * wide + k * box.columns + c] = toByte(dbz);
      }
    }
  });
  return bytes;
}

const number = (text) => { const m = /(\d*\.?\d+)/.exec(String(text ?? '')); return m ? Number(m[1]) : null; };
const two = (n) => String(n).padStart(2, '0');

/** Writes `storms/` under a set's fields folder and returns the family for index.json. `put` and `greyPng` are fields.mjs's. */
export function writeStorms(set, instant, generated, put, greyPng) {
  const features = readJson(join(set, 'alerts.json')).features.filter((f) => KINDS.includes(f.properties.event) && f.geometry?.type === 'Polygon');
  // The radar scans come every 2 minutes; the block is the scan 6 to 8 minutes before the instant, which gives the 01:36 UTC of 10.7.
  const scan = AUTHORED.scanMinutes * MINUTE_MS;
  const time = new Date(Math.floor((instant.getTime() - AUTHORED.scanAgeMinutes * MINUTE_MS) / scan) * scan);
  const stamp = `${time.getUTCFullYear()}${two(time.getUTCMonth() + 1)}${two(time.getUTCDate())}T${two(time.getUTCHours())}${two(time.getUTCMinutes())}Z`;
  const compact = (value) => `${JSON.stringify(value)}\n`;
  const files = [{ path: 'storms/index.json', valid: generated }];
  const storms = features.map((f) => {
    const p = f.properties;
    const par = p.parameters ?? {};
    const vtec = par.VTEC[0];
    const parts = vtec.replace(/^\/|\/$/g, '').split('.');
    const id = [parts[2], parts[3], parts[5]].join('-').toLowerCase();
    const polygon = f.geometry.coordinates[0].map(([x, y]) => [x, y]);
    const box = boxFor(polygon);
    const bytes = levelBytes(box, polygon);
    const block = { levels: `storms/${id}/${stamp}-levels.png`, json: `storms/${id}/${stamp}.json` };
    put(join(set, 'fields'), block.levels, greyPng(box.columns * HEIGHTS.length, box.rows, bytes));
    put(join(set, 'fields'), block.json, compact({
      authored: true, schema: 1, id, time: zIso(time), source: 'authored',
      box: { west: box.west, south: box.south, east: box.east, north: box.north }, columns: box.columns, rows: box.rows, cellDegrees: CELL_DEGREES, sideKm: box.sideKm,
      heightsMetres: HEIGHTS, levelsPresent: HEIGHTS.length, scale: SCALE,
      layout: { slices: HEIGHTS.length, sliceColumns: box.columns, order: 'lowest level first, left to right', rowOrder: 'north to south' },
      echoTopKm: AUTHORED.echoTopKm, profile: profileOf(bytes, box, polygon), flashRate: null, motion: null,
    }));
    files.push({ path: block.levels, valid: zIso(time) }, { path: block.json, valid: zIso(time) });
    return {
      id, trackingCode: vtec, kind: p.event, sent: p.sent, ends: p.ends,
      damageThreat: (par.tornadoDamageThreat ?? par.thunderstormDamageThreat ?? [null])[0], maxWindGust: number((par.maxWindGust ?? [null])[0]), maxHailSize: number((par.maxHailSize ?? [null])[0]),
      polygon, block, blockTime: zIso(time), echoTopKm: AUTHORED.echoTopKm, probSevere: null,
    };
  });
  put(join(set, 'fields'), 'storms/index.json', compact({ authored: true, schema: 1, generated, activeWarnings: storms.length, blocksBuilt: true, storms }));
  return { generated, activeWarnings: storms.length, blocksBuilt: true, files };
}
