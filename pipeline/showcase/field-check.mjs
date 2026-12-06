// The showcase day's fields against each saved place's own HOURLY (Q34).
// A Map chip reads the field at a place (DATA.md 7.2: the four cells around it, blended by
// distance) and that place's own screen reads its HOURLY, so the two must say one number.
//   node pipeline/showcase/field-check.mjs            prints the table of the day
//   import { fieldAgainstHourly, fieldHourlyFaults }  for a check or a test
import { createHash } from 'node:crypto';
import { inflateSync } from 'node:zlib';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SHOWCASE, readJson, entryAt } from './lib.mjs';
import { gridMetres } from './fields.mjs';

export const FIELD_HOURLY_STEPS = 25; // the Map's steps (DATA.md 7.3): 0 (NOW, the `now` family) to 24
export const FIELD_HOURLY_LIMIT_F = 1; // the field at a saved place lies within this of its HOURLY, in °F

/** A picture the pipeline wrote: 8 bits a channel, grey or RGB, one IDAT, every row unfiltered or filtered as PNG allows. */
export function readPng(path) {
  const b = readFileSync(path);
  const width = b.readUInt32BE(16);
  const height = b.readUInt32BE(20);
  const channels = b[25] === 0 ? 1 : 3;
  const parts = [];
  for (let at = 8; at < b.length;) { const n = b.readUInt32BE(at); if (b.toString('ascii', at + 4, at + 8) === 'IDAT') parts.push(b.subarray(at + 8, at + 8 + n)); at += n + 12; }
  const raw = inflateSync(Buffer.concat(parts));
  const wide = width * channels;
  const data = new Uint8Array(wide * height);
  for (let y = 0; y < height; y += 1) {
    const f = raw[y * (wide + 1)];
    for (let i = 0; i < wide; i += 1) {
      const x = raw[y * (wide + 1) + 1 + i];
      const a = i >= channels ? data[y * wide + i - channels] : 0;
      const up = y > 0 ? data[(y - 1) * wide + i] : 0;
      const c = y > 0 && i >= channels ? data[(y - 1) * wide + i - channels] : 0;
      let add = 0;
      if (f === 1) add = a; else if (f === 2) add = up; else if (f === 3) add = (a + up) >> 1;
      else if (f === 4) { const p = a + up - c; const pa = Math.abs(p - a); const pb = Math.abs(p - up); const pc = Math.abs(p - c); add = pa <= pb && pa <= pc ? a : pb <= pc ? up : c; }
      data[y * wide + i] = (x + add) & 255;
    }
  }
  return { width, height, channels, data };
}

/** DATA.md 7.2: a layer at a latitude and longitude, from the four cells around it, blended by distance. */
export function fieldAt(grid, layer, picture, latitude, longitude, part = 0) {
  const m = gridMetres(latitude, longitude);
  const c = (m.x / grid.cellMetres - layer.centreOfFirstCell) / layer.stride;
  const r = (m.y / grid.cellMetres - layer.centreOfFirstCell) / layer.stride;
  const c0 = Math.floor(c);
  const r0 = Math.floor(r);
  const ch = layer.channels[part];
  let sum = 0;
  let weight = 0;
  for (const [dc, dr] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
    const col = c0 + dc;
    const row = r0 + dr;
    const w = (dc === 0 ? 1 - (c - c0) : c - c0) * (dr === 0 ? 1 - (r - r0) : r - r0);
    if (col < 0 || row < 0 || col >= layer.columns || row >= layer.rows || w <= 0) continue;
    const byte = picture.data[((layer.rows - 1 - row) * picture.width + col) * picture.channels + part];
    if (byte === layer.noData) continue;
    sum += (ch.offset + ch.step * byte) * w;
    weight += w;
  }
  return weight > 0 ? sum / weight : null;
}

/**
 * For every saved place of a set and every step of the Map, what the field says and what the place's HOURLY says.
 * Step 0 is read from the `now` family, the later steps from the forecast family, as the app reads them.
 * `rain` is the field's rate in mm/h beside HOURLY's chance of rain: two different things, given for the eye only.
 */
export function fieldAgainstHourly(set = join(SHOWCASE, 'day')) {
  const manifest = readJson(join(set, 'manifest.json'));
  const index = readJson(join(set, 'fields', 'index.json'));
  const nowMeta = readJson(join(set, 'fields', index.families.now.meta));
  const meta = readJson(join(set, 'fields', index.families.forecast.meta));
  const steps = index.families.forecast.files;
  const instant = new Date(manifest.instant).getTime();
  const rows = [];
  // A set holds HOURLY for the places it shows (the day: its five saved places; a kind: its one place).
  for (const place of manifest.places.filter((p) => p.saved && existsSync(join(set, 'hourly', `${p.id}.json`)))) {
    const hourly = readJson(join(set, 'hourly', `${place.id}.json`)).properties.periods;
    const skyCover = existsSync(join(set, 'grid', `${place.id}.json`)) ? readJson(join(set, 'grid', `${place.id}.json`)).properties.skyCover ?? null : null;
    for (let step = 0; step < FIELD_HOURLY_STEPS; step += 1) {
      const valid = steps[step].valid;
      // Step 0 is NOW (DATA.md 7.3, 10.8): the place's own number now is its HOURLY hour in progress at the instant
      // (64 in Denver at 7:42 PM, where the 8 PM hour says 62). A later step is the HOURLY hour that starts at the step's time.
      const period = step === 0
        ? hourly.find((p) => new Date(p.startTime).getTime() <= instant && instant < new Date(p.endTime).getTime())
        : hourly.find((p) => new Date(p.startTime).getTime() === new Date(valid).getTime());
      const file = (layer) => (step === 0 ? index.families.now.files.find((f) => f.path.endsWith(`/${layer}.png`))?.path : steps[step].files.find((f) => f.includes(`/${layer}-`)));
      const read = (layer) => { const m = step === 0 && layer !== 'rain' ? nowMeta : meta; const f = layer === 'rain' ? steps[step].files.find((p) => p.includes('/rain-')) : file(layer); return fieldAt(m.grid, m.layers[layer], readPng(join(set, 'fields', f)), place.latitude, place.longitude); };
      rows.push({
        place: place.id, step, valid,
        temp: read('temp'), hourlyTemp: period ? period.temperature : null,
        cloud: read('cloud'),
        rain: read('rain'), hourlyRainChance: period?.probabilityOfPrecipitation?.value ?? null, hourlyShort: period?.shortForecast ?? null,
        gridSkyCover: skyCover ? entryAt(skyCover, step === 0 ? instant : new Date(valid).getTime())?.value ?? null : null,
      });
    }
  }
  return rows;
}

/** The check's lines: one for each saved place and step whose field temperature is not within the limit of HOURLY, or has no HOURLY hour. Empty when all is well. */
export function fieldHourlyFaults(set = join(SHOWCASE, 'day'), limit = FIELD_HOURLY_LIMIT_F) {
  return fieldAgainstHourly(set).flatMap((r) => {
    if (r.hourlyTemp === null || r.temp === null) return [`${r.place} step ${r.step} (${r.valid}): ${r.temp === null ? 'the field has no value' : 'HOURLY has no hour'}`];
    const d = r.temp - r.hourlyTemp;
    return Math.abs(d) <= limit ? [] : [`${r.place} step ${r.step} (${r.valid}): the field says ${r.temp.toFixed(2)}, HOURLY says ${r.hourlyTemp}, ${d.toFixed(2)} apart (limit ${limit})`];
  });
}

/**
 * The largest jump of temperature between a cell and the next one east or north, in °F, within `km` of each saved place,
 * at every step: a dent, a ring or an edge about a place would show here as a jump of more than one stored level (0.75 °F).
 */
export function largestJumpNearPlaces(set = join(SHOWCASE, 'day'), km = 150) {
  const manifest = readJson(join(set, 'manifest.json'));
  const index = readJson(join(set, 'fields', 'index.json'));
  const meta = readJson(join(set, 'fields', index.families.forecast.meta));
  const layer = meta.layers.temp;
  const ch = layer.channels[0];
  const reach = Math.ceil((km * 1000) / (meta.grid.cellMetres * layer.stride));
  let worst = { jump: 0 };
  for (let step = 0; step < FIELD_HOURLY_STEPS; step += 1) {
    const path = step === 0 ? index.families.now.files.find((f) => f.path.endsWith('/temp.png')).path : index.families.forecast.files[step].files.find((f) => f.includes('/temp-'));
    const picture = readPng(join(set, 'fields', path));
    for (const place of manifest.places.filter((p) => p.saved)) {
      const m = gridMetres(place.latitude, place.longitude);
      const pc = Math.round((m.x / meta.grid.cellMetres - layer.centreOfFirstCell) / layer.stride);
      const pr = Math.round((m.y / meta.grid.cellMetres - layer.centreOfFirstCell) / layer.stride);
      for (let r = Math.max(0, pr - reach); r < Math.min(layer.rows - 1, pr + reach); r += 1) {
        for (let c = Math.max(0, pc - reach); c < Math.min(layer.columns - 1, pc + reach); c += 1) {
          const at = (layer.rows - 1 - r) * picture.width + c;
          const jump = Math.max(Math.abs(picture.data[at] - picture.data[at + 1]), Math.abs(picture.data[at] - picture.data[at - picture.width])) * ch.step;
          if (jump > worst.jump) worst = { jump, place: place.id, step };
        }
      }
    }
  }
  return worst;
}

// ---- rain and cloud against each saved place's own words (the lead's ruling 5 on Q34) ----
// The Map's rain chip says the place's condition words and its cloud chip says the sky word of the cloud layer (DATA.md 3.8),
// so the rain and cloud layers at a saved place must be the weather its own HOURLY and GRID tell for the hour.
export const RAIN_LIGHT_MM_H = 0.5; // DATA.md 7: LIGHT at 0.02 inch per hour, the smallest step the layer holds
export const CLOUD_LIMIT = 5; // points of sky cover between the cloud layer and GRID `skyCover`
/** 10.8: "At step 2 (10 PM) and later the rain rate at Denver is 0", and the approved line "Rain ends in Denver by 10 PM": at step 1 (9 PM) the band still rains on Denver under HOURLY's "Partly Cloudy". */
export const BAND_STILL_RAINS = { place: 'denver-co', beforeStep: 2 };
const RAIN_WORDS = /shower|thunder|rain|drizzle|storm/i;
export const wordsNameRain = (short) => RAIN_WORDS.test(short ?? '');
/** The band of sky cover HOURLY's words name, by the bands of DATA.md 3.8; null where the words name no sky (rain, fog). */
export function skyBandOf(short) {
  const words = (short ?? '').trim().toLowerCase();
  if (/^(clear|sunny)$/.test(words)) return [0, 12];
  if (/^mostly (clear|sunny)$/.test(words)) return [13, 37];
  if (/^partly cloudy$/.test(words)) return [38, 62];
  if (/^mostly cloudy$/.test(words)) return [63, 87];
  if (/^(cloudy|overcast)$/.test(words)) return [88, 100];
  return null;
}
/**
 * The check's lines for rain and cloud: one for each saved place and step where
 *  - the cloud layer is more than CLOUD_LIMIT points from the place's GRID sky cover of the hour,
 *  - at a later step, the cloud layer is outside the band HOURLY's words name (step 0 is the table of 10.8),
 *  - HOURLY's words name rain and the rain layer holds less than LIGHT at the place,
 *  - HOURLY's words name no rain and the rain layer holds rain at the place (but Denver before step 2, see BAND_STILL_RAINS).
 */
export function fieldWordsFaults(set = join(SHOWCASE, 'day')) {
  return fieldAgainstHourly(set).flatMap((r) => {
    const at = `${r.place} step ${r.step} (${r.valid}), "${r.hourlyShort}"`;
    const out = [];
    if (r.cloud === null || r.rain === null || r.hourlyShort === null) return [`${at}: no value to compare`];
    if (r.gridSkyCover !== null && Math.abs(r.cloud - r.gridSkyCover) > CLOUD_LIMIT) out.push(`${at}: cloud ${r.cloud.toFixed(0)}, GRID sky cover ${r.gridSkyCover}`);
    const band = r.step > 0 ? skyBandOf(r.hourlyShort) : null;
    if (band && (Math.round(r.cloud) < band[0] || Math.round(r.cloud) > band[1])) out.push(`${at}: cloud ${r.cloud.toFixed(0)}, the words name ${band[0]} to ${band[1]}`);
    const rains = wordsNameRain(r.hourlyShort);
    if (rains && r.rain < RAIN_LIGHT_MM_H) out.push(`${at}: the rain layer holds ${r.rain.toFixed(2)} mm/h`);
    if (!rains && r.rain > 0 && !(r.place === BAND_STILL_RAINS.place && r.step < BAND_STILL_RAINS.beforeStep)) out.push(`${at}: the rain layer holds ${r.rain.toFixed(2)} mm/h`);
    return out;
  });
}
const rainPaths = (set) => readJson(join(set, 'fields', 'index.json')).families.forecast.files.map((s) => join(set, 'fields', s.files.find((f) => f.includes('/rain-'))));
/** The sha256 of each step's rain picture, step 0 first. */
export const rainStepHashes = (set = join(SHOWCASE, 'day')) => rainPaths(set).map((p) => createHash('sha256').update(readFileSync(p)).digest('hex'));

/** A step's temperature picture of a set, with its layer and grid: step 0 from the `now` family. */
function tempStep(set, step) {
  const index = readJson(join(set, 'fields', 'index.json'));
  const meta = readJson(join(set, 'fields', index.families.forecast.meta));
  const path = step === 0 ? index.families.now.files.find((f) => f.path.endsWith('/temp.png')).path : index.families.forecast.files[step].files.find((f) => f.includes('/temp-'));
  const layer = meta.layers.temp;
  return { picture: readPng(join(set, 'fields', path)), layer, cellKm: (meta.grid.cellMetres * layer.stride) / 1000, grid: meta.grid };
}
const cellOf = (t, latitude, longitude) => {
  const m = gridMetres(latitude, longitude);
  return { c: Math.round((m.x / t.grid.cellMetres - t.layer.centreOfFirstCell) / t.layer.stride), r: Math.round((m.y / t.grid.cellMetres - t.layer.centreOfFirstCell) / t.layer.stride) };
};

/**
 * Whether a point stands on a grade or alone inside a closed line. From the point's cell, how far (km) one can walk
 * over cells no more than `slack` stored levels warmer than it (`cool`), and over cells no more than `slack` levels
 * colder (`warm`), up to `most` km. A point in a ring of warmer ground has a short `cool` reach: every way out climbs.
 * A point on a grade reaches `most` both ways: down the grade on one side and up it on the other.
 */
export function gradeReach(set, latitude, longitude, step, most = 250, slack = 1) {
  const t = tempStep(set, step);
  const { c: pc, r: pr } = cellOf(t, latitude, longitude);
  const W = t.picture.width;
  const rows = t.layer.rows;
  const here = t.picture.data[(rows - 1 - pr) * W + pc];
  const walk = (ok) => {
    const seen = new Uint8Array(W * rows);
    const queue = [pr * W + pc];
    seen[pr * W + pc] = 1;
    let far = 0;
    while (queue.length > 0) {
      const at = queue.pop();
      const r = Math.floor(at / W);
      const c = at - r * W;
      const km = Math.hypot(c - pc, r - pr) * t.cellKm;
      if (km > far) far = km;
      if (far >= most) return most;
      for (const [dc, dr] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) {
        const nc = c + dc;
        const nr = r + dr;
        if (nc < 0 || nr < 0 || nc >= W || nr >= rows || seen[nr * W + nc]) continue;
        seen[nr * W + nc] = 1;
        if (ok(t.picture.data[(rows - 1 - nr) * W + nc])) queue.push(nr * W + nc);
      }
    }
    return far;
  };
  return { cool: walk((b) => b <= here + slack), warm: walk((b) => b >= here - slack), value: t.layer.channels[0].offset + t.layer.channels[0].step * here };
}

/** The spread of the temperature field (°F, highest less lowest) over the cells within `km` of a point at a step. */
export function spreadAbout(set, latitude, longitude, step, km) {
  const t = tempStep(set, step);
  const { c: pc, r: pr } = cellOf(t, latitude, longitude);
  const reach = Math.ceil(km / t.cellKm);
  let low = 255;
  let high = 0;
  for (let r = Math.max(0, pr - reach); r <= Math.min(t.layer.rows - 1, pr + reach); r += 1) {
    for (let c = Math.max(0, pc - reach); c <= Math.min(t.layer.columns - 1, pc + reach); c += 1) {
      if (Math.hypot(c - pc, r - pr) * t.cellKm > km) continue;
      const b = t.picture.data[(t.layer.rows - 1 - r) * t.picture.width + c];
      if (b < low) low = b;
      if (b > high) high = b;
    }
  }
  return (high - low) * t.layer.channels[0].step;
}

const cloudPaths = (set) => readJson(join(set, 'fields', 'index.json')).families.forecast.files.map((s) => join(set, 'fields', s.files.find((f) => f.includes('/cloud-'))));
/** The sha256 of each step's cloud picture, step 0 first. */
export const cloudStepHashes = (set = join(SHOWCASE, 'day')) => cloudPaths(set).map((p) => createHash('sha256').update(readFileSync(p)).digest('hex'));
/** For each step from 1: the share of cells whose cloud differs from the step before, and the largest difference in percent of sky. */
export function cloudStepChanges(set = join(SHOWCASE, 'day')) {
  const pictures = cloudPaths(set).map((p) => readPng(p).data);
  return pictures.slice(1).map((now, k) => {
    let cells = 0;
    let most = 0;
    for (let i = 0; i < now.length; i += 1) { const d = Math.abs(now[i] - pictures[k][i]); if (d > 0) cells += 1; if (d > most) most = d; }
    return { step: k + 1, share: cells / now.length, most };
  });
}

/** The worst step of each saved place: the field minus HOURLY, °F. */
export function worstByPlace(rows) {
  const out = {};
  for (const r of rows) { const d = r.temp - r.hourlyTemp; if (!out[r.place] || Math.abs(d) > Math.abs(out[r.place].difference)) out[r.place] = { step: r.step, field: r.temp, hourly: r.hourlyTemp, difference: d }; }
  return out;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const rows = fieldAgainstHourly();
  for (const [place, w] of Object.entries(worstByPlace(rows))) console.log(`${place.padEnd(12)} worst step ${String(w.step).padStart(2)}: field ${w.field.toFixed(2)}, HOURLY ${w.hourly}, field minus HOURLY ${w.difference.toFixed(2)}`);
  if (process.argv.includes('--all')) for (const r of rows) console.log([r.place, r.step, r.valid, r.temp?.toFixed(2), r.hourlyTemp, r.cloud?.toFixed(0), r.rain?.toFixed(1), r.hourlyRainChance, r.hourlyShort].join('\t'));
  const jump = largestJumpNearPlaces();
  console.log(`largest jump between neighbour cells within 150 km of a saved place: ${jump.jump} degrees (${jump.place}, step ${jump.step})`);
  const moved = cloudStepChanges();
  console.log(`cloud: ${new Set(cloudStepHashes()).size} different pictures of 25; cells that differ from the step before: least ${(Math.min(...moved.map((m) => m.share)) * 100).toFixed(1)} percent, most ${(Math.max(...moved.map((m) => m.share)) * 100).toFixed(1)} percent; largest change of a cell in one step ${Math.max(...moved.map((m) => m.most))} percent of sky`);
  const faults = fieldHourlyFaults();
  console.log(`${faults.length} of ${rows.length} place steps outside ${FIELD_HOURLY_LIMIT_F} degree`);
}
