// npm run showcase: checks every set in data/showcase/ against DATA.md section 10.
// One line per check; ends non-zero if any check fails. The figures typed here are
// the ones section 10 gives, so the check does not lean on the scripts that wrote the sets.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { inflateSync } from 'node:zlib';
import { join } from 'node:path';
import {
  ROOT, SHOWCASE, readJson, cToF, kmhToMph, paToInHg, metresToMiles, roundHalfUp, MID_STEP_REACH, offMiddle,
  humidityOf, span, entryAt, iconCode, inside, HOUR_MS, MINUTE_MS, hourBefore, KNOTS_TO_MPH, compass8,
  KMH_TO_MPH, MM_PER_INCH, METRES_PER_MILE,
} from '../pipeline/showcase/lib.mjs';
import { gridMetres, halfCell, cellCentre, latLonOf, RAIN_META, NOW_META, FORECAST, FORECAST_META, DENVER_HPA_CHANGE } from '../pipeline/showcase/fields.mjs';
import { REGIONS, stateAt, regionAt } from '../pipeline/showcase/regions.mjs';
import { fieldHourlyFaults, cloudStepHashes } from '../pipeline/showcase/field-check.mjs';
import { AUTHORED as STORM_AUTHORED, HEIGHTS, KINDS as STORM_KINDS, SCALE as STORM_SCALE, TOP_DBZ, boxFor, profileOf, insidePolygon, cellLon, cellLat } from '../pipeline/showcase/storms.mjs';

const config = readJson(join(ROOT, 'config', 'showcase.json'));
const RECORDED = join(ROOT, 'data', 'recorded', '20261205T0639Z');
const SHAPES = join(SHOWCASE, 'shapes');

// 10.2: an observation is 5 to 50 minutes before the instant.
const OBS_AGE_MINUTES = [5, 50];
const HOURS_SENT = 156;
const PERIODS_SENT = 14;
const HUMIDITY_SLACK = 3; // percent between the stated humidity and the one the dew point gives
// Stored values section 10 gives that are not at the middle of a step; kept as given (10.10).
const GIVEN_OFF_MIDDLE = { day: ['dew point'], rainbow: ['dew point'], windy: ['gust'], hurricane: ['wind'] };

// ---- the figures of section 10 ----
const DAY_PLACES = ['denver-co', 'nampa-id', 'seattle-wa', 'atlanta-ga', 'new-york-ny'];
const SEARCH_PLACES = ['seatac-wa', 'seaside-ca', 'seal-beach-ca', 'searcy-ar', 'seagoville-tx'];
// 10.4
const DENVER_OBS = { temperature: 17.78, dewpoint: 12.44, relativeHumidity: 71, windSpeed: 14.48, windDirection: 270, windGust: 27.36, visibility: 14484, barometricPressure: 101320 };
const DENVER_SHOWN = { temp: 64, wind: 9, gust: 17, miles: 9, inches: '29.92', feels: 62, high: 84, low: 57, sky: 70 };
const DENVER_PRESSURES = [101320, 101310, 101295, 101283];
const DENVER_PRESSURE_CHANGE = '0.01';
// 10.5: temperature, chance, wind, humidity, code, hour by hour from 7 PM; then the sky cover of GRID.
const DENVER_HOURS = [
  [64, 40, 9, 71, 'rain_showers_hi'], [62, 40, 9, 71, 'rain'], [61, 15, 8, 70, 'sct'], [60, 5, 7, 66, 'skc'], [59, 0, 6, 64, 'skc'], [59, 0, 5, 65, 'skc'],
  [58, 0, 5, 67, 'skc'], [58, 0, 4, 69, 'skc'], [57, 0, 4, 71, 'skc'], [57, 0, 4, 73, 'skc'], [57, 0, 4, 74, 'skc'], [58, 0, 4, 72, 'skc'],
  [61, 0, 5, 66, 'skc'], [64, 0, 6, 58, 'skc'], [68, 0, 6, 50, 'skc'], [71, 0, 6, 44, 'skc'], [74, 0, 6, 38, 'skc'],
];
const DENVER_SKY = [70, 60, 45, 10, 5];
const DENVER_GRID_WIND = { fromLocalHour: 21, kmh: [12.87, 11.27, 9.66, 8.05, 8.05, 6.44, 6.44], gustCeilingKmh: 24.14 };
// 10.5, the week: [name, temperature, chance, code].
const DENVER_WEEK = [
  ['Tonight', 57, 40, 'rain'], ['Friday', 86, 5, 'skc'], ['Friday Night', 58, null, null], ['Saturday', 88, 10, 'sct'], ['Saturday Night', 60, null, null],
  ['Sunday', 91, 5, 'skc'], ['Sunday Night', 62, null, null], ['Monday', 85, 60, 'tsra'], ['Monday Night', 59, null, null], ['Tuesday', 74, 40, 'rain'],
  ['Tuesday Night', 54, null, null], ['Wednesday', 79, 10, 'sct'], ['Wednesday Night', 55, null, null], ['Thursday', 83, 5, 'skc'],
];
// 10.6: OBS temperature, code, words, shown; GRID high and low, shown.
const OTHER_PLACES = {
  'nampa-id': { c: 28.33, code: 'skc', words: 'Clear', shown: 83, highC: 32.78, lowC: 15.56, high: 91, low: 60 },
  'seattle-wa': { c: 17.22, code: 'fog', words: 'Fog/Mist', shown: 63, highC: 20.0, lowC: 12.22, high: 68, low: 54 },
  'atlanta-ga': { c: 26.11, code: 'tsra', words: 'Thunderstorm', shown: 79, highC: 31.11, lowC: 21.67, high: 88, low: 71, windKmh: 28.97, windDeg: 240, windShown: 18 },
  'new-york-ny': { c: 23.89, code: 'skc', words: 'Clear', shown: 75, highC: 27.78, lowC: 19.44, high: 82, low: 67, windKmh: 14.48 },
  'seatac-wa': { c: 16.67, code: 'fog', shown: 62 },
  'seaside-ca': { c: 15.0, code: 'fog', shown: 59 },
  'seal-beach-ca': { c: 21.11, code: 'skc', shown: 70 },
  'searcy-ar': { c: 26.11, code: 'skc', shown: 79 },
  'seagoville-tx': { c: 32.78, code: 'skc', shown: 91 },
};
// 10.7
const ATLANTA = { lat: 33.749, lon: -84.388 };
const WARNING = {
  ring: [[-84.5, 33.66], [-84.44, 33.9], [-83.92, 34.06], [-83.86, 33.84], [-84.5, 33.66]],
  properties: { event: 'Severe Thunderstorm Warning', messageType: 'Alert', severity: 'Severe', certainty: 'Observed', urgency: 'Immediate', sent: '2026-06-18T21:38:00-04:00', effective: '2026-06-18T21:38:00-04:00', onset: '2026-06-18T21:38:00-04:00', ends: '2026-06-18T23:00:00-04:00', expires: '2026-06-18T23:00:00-04:00', senderName: 'NWS Peachtree City GA', areaDesc: 'DeKalb, GA; Fulton, GA; Gwinnett, GA' },
  parameters: { VTEC: '/O.NEW.KFFC.SV.W.0142.260619T0138Z-260619T0300Z/', eventMotionDescription: '2026-06-19T01:38:00-00:00...storm...240DEG...22KT...33.77,-84.30', maxWindGust: '70 MPH', maxHailSize: '1.00', windThreat: 'RADAR INDICATED', hailThreat: 'RADAR INDICATED', thunderstormDamageThreat: 'CONSIDERABLE' },
  holds: ['At 9:38 PM EDT, a severe thunderstorm was located over Decatur, moving northeast at 25 mph.', '70 mph wind gusts and quarter size hail.', 'Radar indicated.', 'Hail damage to vehicles is expected. Expect considerable tree damage. Wind damage is also likely to mobile homes, roofs and outbuildings.', 'Locations impacted include Decatur, Tucker, Stone Mountain, Lilburn, Snellville and Lawrenceville.'],
  instruction: 'For your protection move to an interior room on the lowest floor of a building.',
  moving: 'NE 25',
};
// 10.10, "What the set carries": OBS code, words, temperature, visibility in metres, wind and gust in km/h, GRID sky cover.
const CARRIES = {
  sunny: { code: 'skc', c: 27.78, shown: 82 }, partly_cloudy: { code: 'sct', c: 26.67 }, cloudy: { code: 'ovc', c: 20.0 },
  rain: { code: 'rain', words: 'Rain', c: 16.11, sky: 95 }, heavy_rain: { code: 'rain', words: 'Heavy Rain', c: 14.44 },
  showers: { code: 'rain_showers', words: 'Rain Showers', c: 18.33 }, thunderstorm: { code: 'tsra', words: 'Thunderstorm', c: 22.22, shown: 72, alerts: 0 },
  rainbow: { day: true }, fog: { code: 'fog', visibilityM: 400 }, haze: { code: 'haze', visibilityM: 6000 }, smoke: { code: 'smoke', visibilityM: 3000 },
  dust: { code: 'dust', windKmh: 48.28 }, windy: { code: 'wind_few', windKmh: 45.06, gustKmh: 66.0, windShown: 28, gustShown: 41 },
  hot: { code: 'skc', c: 38.33, shown: 101 }, cold: { code: 'skc', c: -13.33, shown: 8 }, snow: { code: 'snow', words: 'Snow', c: -2.78, sky: 100, shown: 27 },
  blizzard: { code: 'blizzard', c: -9.44, windKmh: 61.16 }, ice: { code: 'fzra', words: 'Freezing Rain', c: -1.11, sky: 100, shown: 30 },
  tornado: { code: 'tsra', tornado: true }, hurricane: { code: 'hurricane', windKmh: 130, place: 'miami-fl' },
  clear_night: { code: 'skc' }, partly_cloudy_night: { code: 'sct' }, stars: { code: 'skc' }, full_moon: { code: 'skc' }, northern_lights: { code: 'skc', aurora: true },
};
const DENVER = { lat: 39.7392, lon: -104.9903 };
const MIAMI = { lat: 25.7617, lon: -80.1918 };
const AURORA = { value: 60, south: 41, north: 44 };

// 10.8, the rain: the radar files, Denver's byte, the band, the storm, and the cities that stay dry.
const RAIN = { files: 12, first: '2026-06-19T00:45:00Z', newest: '2026-06-19T01:40:00Z', denverByte: 3, bandInches: [0.03, 0.15], stormInches: [1, 2], dryMiles: 100, eastMph: 18, frontRangeMiles: 150 };
const DRY_CITIES = { 'New York': [40.7128, -74.006], Seattle: [47.6062, -122.3321], Phoenix: [33.4484, -112.074], Chicago: [41.8781, -87.6298], Miami: [25.7617, -80.1918], Dallas: [32.7767, -96.797], 'Los Angeles': [34.0522, -118.2437], 'San Francisco': [37.7749, -122.4194], Minneapolis: [44.9778, -93.265], Omaha: [41.2565, -95.9345], Albuquerque: [35.0844, -106.6504], 'El Paso': [31.7619, -106.485], Boise: [43.615, -116.2023] };
const PLACE_OF = Object.fromEntries(readJson(join(ROOT, 'pipeline', 'showcase', 'places.json')).map((p) => [p.id, p]));

// 10.8, the table of step 0: temperature °F, wind mph, cloud percent; null where the table says free.
const FIELD_CITIES = [
  ['Denver', 39.7392, -104.9903, 64, 9, 70], ['Atlanta', 33.749, -84.388, 79, 18, 96], ['New York', 40.7128, -74.006, 75, 9, 30], ['Seattle', 47.6062, -122.3321, 63, 6, 100],
  ['Phoenix', 33.4484, -112.074, 103, 7, 0], ['Chicago', 41.8781, -87.6298, 77, 15, 100], ['Miami', 25.7617, -80.1918, 83, 10, 10], ['Dallas', 32.7767, -96.797, 93, 16, 10],
  ['Los Angeles', 34.0522, -118.2437, 70, 8, 5], ['San Francisco', 37.7749, -122.4194, 59, 14, 35], ['Minneapolis', 44.9778, -93.265, 74, 12, 40], ['Omaha', 41.2565, -95.9345, null, 21, null],
  ['Albuquerque', 35.0844, -106.6504, 85, 12, 10], ['El Paso', 31.7619, -106.485, 96, 11, 0], ['Boise', 43.615, -116.2023, 82, 8, 30],
];
const STORM_WIND = { lat: 33.862, lon: -84.177, east: 16, north: 9, gust: 70, mph: 18, fromDeg: 241 }; // 10.7
const PLAINS_WIND = { mph: 20, points: [['western Kansas', 38.5, -100.6], ['western Nebraska', 41.4, -101.2]] }; // 10.8
const DENVER_GUST = 17;

// Reads a PNG as the data repo writes it: IHDR, one IDAT, IEND, 8 bits, rows unfiltered.
function readPng(path) {
  const b = readFileSync(path);
  const chunks = [];
  for (let at = 8; at < b.length;) { const n = b.readUInt32BE(at); chunks.push({ type: b.toString('ascii', at + 4, at + 8), data: b.subarray(at + 8, at + 8 + n) }); at += n + 12; }
  const head = chunks[0].data;
  const columns = head.readUInt32BE(0);
  const rows = head.readUInt32BE(4);
  const channels = head[9] === 0 ? 1 : 3;
  const raw = inflateSync(chunks[1].data);
  const plain = raw.length === (columns * channels + 1) * rows && Array.from({ length: rows }, (_, y) => raw[y * (columns * channels + 1)]).every((f) => f === 0);
  return { columns, rows, depth: head[8], colour: head[9], interlace: head[12], order: chunks.map((c) => c.type).join(' '), plain, at: (c, row, ch = 0) => raw[row * (columns * channels + 1) + 1 + c * channels + ch] };
}

// ---- the checks ----
let failed = 0;
let lines = 0;
function check(set, name, ok, detail = '') {
  lines += 1;
  if (!ok) failed += 1;
  console.log(`${ok ? 'ok  ' : 'FAIL'} ${set}: ${name}${!ok && detail ? ` (${detail})` : ''}`);
}
const note = (set, text) => console.log(`left ${set}: ${text}`);

function walk(dir, base = dir) {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? walk(full, base) : [full.slice(base.length + 1).split('\\').join('/')];
  }).sort();
}

// Shape, key for key. Null stands for any value, as real replies carry nulls where a station
// reports nothing; an empty list in the recorded reply says nothing about its members.
const OPEN_MAPS = /\.(parameters|@context)$/;
function shapeDiff(ref, got, path, out) {
  if (out.length > 5 || ref === null || got === null || ref === undefined) return;
  const kind = (v) => (Array.isArray(v) ? 'list' : typeof v);
  if (kind(ref) !== kind(got)) { out.push(`${path}: ${kind(got)} where the reply has ${kind(ref)}`); return; }
  if (OPEN_MAPS.test(path)) return;
  if (Array.isArray(ref)) {
    if (ref.length > 0) got.forEach((item, i) => shapeDiff(ref[0], item, `${path}[${i}]`, out));
    return;
  }
  if (typeof ref !== 'object') return;
  const a = Object.keys(ref);
  const b = Object.keys(got).filter((k) => !(path === '' && k === 'authored'));
  for (const k of a) if (!b.includes(k)) out.push(`${path}.${k} missing`);
  for (const k of b) if (!a.includes(k)) out.push(`${path}.${k} is not in the reply`);
  for (const k of a) if (b.includes(k)) shapeDiff(ref[k], got[k], `${path}.${k}`, out);
}
const reference = (family) => {
  const recorded = { obs: 'obs/KBJC.json', obslist: 'obslist/KBJC.json', hourly: 'hourly/denver-co.json', forecast: 'forecast/denver-co.json', grid: 'grid/denver-co.json', points: 'points/denver-co.json', stations: 'stations/denver-co.json', alerts: 'alerts.json' }[family];
  const kept = { obs: 'obs.json', obslist: 'obslist.json', hourly: 'hourly.json', forecast: 'forecast.json', grid: 'grid.json', points: 'point.json', stations: 'stations.json', alerts: 'alerts-active.json', aurora: 'fields-sky-aurora.json' }[family];
  return recorded && existsSync(join(RECORDED, recorded)) ? readJson(join(RECORDED, recorded)) : readJson(join(SHAPES, kept));
};
const REF = Object.fromEntries(['obs', 'obslist', 'hourly', 'forecast', 'grid', 'points', 'stations', 'alerts', 'aurora'].map((f) => [f, reference(f)]));
// The recorded day had no alert in force, so a feature's shape comes from a recorded list of real warnings.
const alertFeatures = readJson(join(SHAPES, 'alerts.json')).features;
const REF_FEATURE = alertFeatures.find((f) => f.properties.messageType === 'Alert' && f.properties.parameters.maxHailSize) ?? alertFeatures[0];

const ms = (text) => new Date(text).getTime();
const shownF = (c) => roundHalfUp(cToF(c));
const shownMph = (kmh) => roundHalfUp(kmhToMph(kmh));
const near = (a, b, slack = 0.005) => typeof a === 'number' && Math.abs(a - b) <= slack;
const codeOf = (address, forNow = true) => iconCode(address, forNow)?.code ?? null;

function checkSet(set, dir, expect) {
  const read = (file) => readJson(join(dir, file));
  const has = (file) => existsSync(join(dir, file));

  // The manifest (10.2).
  if (!has('manifest.json')) { check(set, 'manifest.json is there', false); return; }
  const manifest = read('manifest.json');
  const instant = ms(manifest.instant);
  check(set, 'manifest: "authored": true and the name', manifest.authored === true && manifest.name === set.split('/').pop(), `name ${manifest.name}`);
  check(set, `manifest: the instant is ${expect.instant}`, instant === ms(expect.instant) && /Z$/.test(String(manifest.instant)), String(manifest.instant));
  check(set, 'manifest: the current place and the saved places in order', manifest.currentPlace === expect.saved[0] && JSON.stringify(manifest.savedPlaces) === JSON.stringify(expect.saved), JSON.stringify(manifest.savedPlaces));
  const onDisk = walk(dir).filter((f) => f !== 'manifest.json');
  const listed = (manifest.files ?? []).map((f) => (typeof f === 'string' ? f : f.path));
  check(set, 'manifest: lists the files on disk, no more and no fewer', JSON.stringify([...listed].sort()) === JSON.stringify(onDisk), `${listed.length} listed, ${onDisk.length} on disk`);

  // The files of 10.3.
  const places = [...expect.saved, ...(expect.search ?? [])];
  const stationOf = {};
  const wanted = ['alerts.json', 'fields/sky/aurora.json'];
  for (const id of places) {
    wanted.push(`points/${id}.json`, `stations/${id}.json`);
    if (has(`stations/${id}.json`)) {
      stationOf[id] = read(`stations/${id}.json`).features[0].properties.stationIdentifier;
      wanted.push(`obs/${stationOf[id]}.json`);
    }
  }
  for (const id of expect.saved) wanted.push(`hourly/${id}.json`, `forecast/${id}.json`, `grid/${id}.json`);
  if (stationOf[expect.saved[0]]) wanted.push(`obslist/${stationOf[expect.saved[0]]}.json`);
  const missing = wanted.filter((f) => !has(f));
  check(set, `files: the ${wanted.length} files of 10.3 short of the map fields`, missing.length === 0, `missing ${missing.join(', ')}`);
  if (missing.length > 0) return;
  if (!has('fields/index.json')) note(set, 'the map fields and the storm block (10.7, 10.8) are not written yet');
  else if (set === 'day') note(set, 'the lines of 10.8 that name the iPhone opening view are judged on the western regions and on the chip cities of the Mountain West view, not on the view itself, which SCREENS.md fixes in the app');
  else if (!set.endsWith('rainbow')) note(set, 'this kind carries the rain family, the storm list and the aurora file; it has no temp, wind, cloud or pres field, as DATA gives the kinds no values away from their own place');

  // "authored": true on every authored file; POINT and STATIONS are real and carry no flag.
  const flagged = onDisk.filter((f) => f.endsWith('.json') && !/^(points|stations)\//.test(f));
  const unflagged = flagged.filter((f) => read(f).authored !== true);
  check(set, `authored: "authored": true on each of ${flagged.length} authored files`, unflagged.length === 0, unflagged.join(', '));
  const real = onDisk.filter((f) => /^(points|stations)\//.test(f));
  check(set, `authored: the ${real.length} POINT and STATIONS files are real replies, with no flag`, real.every((f) => read(f).authored === undefined && String(read(f).id ?? read(f).features?.[0]?.id ?? '').startsWith('https://api.weather.gov/')));

  // Shape, key for key (10.2).
  for (const f of onDisk.filter((x) => x.endsWith('.json') && !x.startsWith('fields/'))) {
    const family = f === 'alerts.json' ? 'alerts' : f.split('/')[0];
    const out = [];
    shapeDiff(REF[family], read(f), '', out);
    if (family === 'alerts') read(f).features.forEach((feature, i) => shapeDiff(REF_FEATURE, feature, `.features[${i}]`, out));
    check(set, `shape: ${f} is the recorded reply's, key for key`, out.length === 0, out.slice(0, 4).join('; '));
  }
  {
    const out = [];
    shapeDiff(REF.aurora, read('fields/sky/aurora.json'), '', out);
    const a = read('fields/sky/aurora.json');
    check(set, 'shape: fields/sky/aurora.json is the data repo file\'s, key for key', out.length === 0 && a.values.length === a.rows * a.columns, out.join('; '));
  }

  const alerts = read('alerts.json').features;
  for (const id of places) {
    const station = stationOf[id];
    const obs = read(`obs/${station}.json`).properties;
    const tag = `${id} OBS ${station}`;
    const age = (instant - ms(obs.timestamp)) / MINUTE_MS;
    check(set, `times: ${tag} is ${OBS_AGE_MINUTES[0]} to ${OBS_AGE_MINUTES[1]} minutes before the instant`, age >= OBS_AGE_MINUTES[0] && age <= OBS_AGE_MINUTES[1], `${age} minutes`);
    // Mid-step (10.2).
    const exempt = GIVEN_OFF_MIDDLE[set.split('/').pop()] ?? [];
    const off = [];
    const mid = (label, shown, step = 1) => { if (shown !== null && !exempt.includes(label) && offMiddle(shown, step) > MID_STEP_REACH) off.push(`${label} ${shown.toFixed(3)}`); };
    mid('temperature', cToF(obs.temperature.value));
    mid('dew point', cToF(obs.dewpoint.value));
    mid('wind', kmhToMph(obs.windSpeed.value));
    mid('gust', obs.windGust.value === null ? null : kmhToMph(obs.windGust.value));
    mid('pressure', paToInHg(obs.barometricPressure.value), 0.01);
    const miles = metresToMiles(obs.visibility.value);
    if (miles >= 1 && miles < 10) mid('visibility', miles);
    check(set, `mid-step: ${tag} temperature, dew point, wind, gust, pressure, visibility${exempt.length ? ` (${exempt.join(', ')} kept as section 10 gives it)` : ''}`, off.length === 0, off.join(', '));
    // Agreements (10.2).
    const humidity = humidityOf(obs.temperature.value, obs.dewpoint.value);
    check(set, `agree: ${tag} dew point not above the temperature, and the humidity is the one they give`, obs.dewpoint.value <= obs.temperature.value && Math.abs(humidity - obs.relativeHumidity.value) <= HUMIDITY_SLACK, `dew ${obs.dewpoint.value}, temp ${obs.temperature.value}, humidity ${obs.relativeHumidity.value} against ${humidity.toFixed(1)}`);
  }

  for (const id of expect.saved) {
    const obs = read(`obs/${stationOf[id]}.json`).properties;
    const hourly = read(`hourly/${id}.json`).properties;
    const forecast = read(`forecast/${id}.json`).properties;
    const grid = read(`grid/${id}.json`).properties;
    const H = hourly.periods;
    const F = forecast.periods;
    // Times.
    const stepOk = H.every((p, i) => ms(p.endTime) - ms(p.startTime) === HOUR_MS && (i === 0 || ms(p.startTime) === ms(H[i - 1].endTime)));
    check(set, `times: ${id} HOURLY has ${HOURS_SENT} periods an hour long, from the whole hour before the instant`, H.length === HOURS_SENT && stepOk && ms(H[0].startTime) === hourBefore(new Date(instant)).getTime(), `${H.length} periods from ${H[0]?.startTime}`);
    const runOk = F.every((p, i) => i === 0 || ms(p.startTime) === ms(F[i - 1].endTime));
    check(set, `times: ${id} FORECAST has ${PERIODS_SENT} periods end to end, the first holding the instant`, F.length === PERIODS_SENT && runOk && ms(F[0].startTime) <= instant && instant < ms(F[0].endTime), `${F.length} periods from ${F[0]?.startTime}`);
    const made = [hourly.generatedAt, hourly.updateTime, forecast.generatedAt, forecast.updateTime, grid.updateTime].map(ms);
    check(set, `times: ${id} HOURLY, FORECAST and GRID were made before the instant, and GRID covers it`, made.every((t) => t <= instant) && span(grid.validTimes).from <= instant && Boolean(entryAt(grid.temperature, instant)));
    // Mid-step for the GRID values a screen shows.
    const off = [];
    const mid = (label, shown) => { if (offMiddle(shown) > MID_STEP_REACH) off.push(`${label} ${shown.toFixed(3)}`); };
    for (const layer of ['temperature', 'apparentTemperature']) mid(layer, cToF(entryAt(grid[layer], instant).value));
    for (const layer of ['maxTemperature', 'minTemperature']) for (const v of grid[layer].values) mid(layer, cToF(v.value));
    const exempt = GIVEN_OFF_MIDDLE[set.split('/').pop()] ?? [];
    if (!exempt.includes('wind')) mid('windSpeed', kmhToMph(entryAt(grid.windSpeed, instant).value));
    if (!exempt.includes('gust')) mid('windGust', kmhToMph(entryAt(grid.windGust, instant).value));
    check(set, `mid-step: ${id} GRID temperature, feels like, wind and gust at the instant, every high and low`, off.length === 0, off.slice(0, 5).join(', '));
    // Agreements.
    const dewAbove = H.filter((p) => cToF(p.dewpoint.value) > p.temperature + 0.5).length;
    const gridDewAbove = grid.temperature.values.filter((v) => (entryAt(grid.dewpoint, span(v.validTime).from)?.value ?? -Infinity) > v.value).length;
    check(set, `agree: ${id} no hour's dew point above its temperature, in HOURLY and in GRID`, dewAbove === 0 && gridDewAbove === 0, `${dewAbove} hours of HOURLY, ${gridDewAbove} of GRID`);
    const lowAbove = F.filter((p, i) => !p.isDaytime && ((F[i + 1] && p.temperature > F[i + 1].temperature) || (F[i - 1] && p.temperature > F[i - 1].temperature))).map((p) => p.name);
    check(set, `agree: ${id} no night low above the high of the day before or after`, lowAbove.length === 0, lowAbove.join(', '));
    const outside = F.filter((p) => {
      const temps = H.filter((h) => ms(h.startTime) >= ms(p.startTime) && ms(h.startTime) < ms(p.endTime)).map((h) => h.temperature);
      return temps.length > 0 && (p.isDaytime ? Math.max(...temps) > p.temperature : Math.min(...temps) < p.temperature);
    }).map((p) => p.name);
    check(set, `agree: ${id} no hour of HOURLY above its day's high or under its night's low in FORECAST`, outside.length === 0, outside.join(', '));
    const gridOff = F.filter((p) => {
      const entry = entryAt(p.isDaytime ? grid.maxTemperature : grid.minTemperature, (ms(p.startTime) + ms(p.endTime)) / 2);
      return entry && shownF(entry.value) !== p.temperature;
    }).map((p) => p.name);
    check(set, `agree: ${id} GRID's highs and lows are FORECAST's`, gridOff.length === 0, gridOff.join(', '));
    check(set, `agree: ${id} the first hour of HOURLY shows the OBS temperature, and GRID the same`, H[0].temperature === shownF(obs.temperature.value) && shownF(entryAt(grid.temperature, instant).value) === H[0].temperature, `HOURLY ${H[0].temperature}, OBS ${shownF(obs.temperature.value)}, GRID ${shownF(entryAt(grid.temperature, instant).value)}`);
    check(set, `agree: ${id} the first hour of HOURLY carries the OBS code and the OBS wind direction`, codeOf(H[0].icon, false) === codeOf(obs.icon) && shownMph(entryAt(grid.windSpeed, instant).value) === shownMph(obs.windSpeed.value), `HOURLY ${codeOf(H[0].icon, false)}, OBS ${codeOf(obs.icon)}; GRID wind ${shownMph(entryAt(grid.windSpeed, instant).value)}, OBS ${shownMph(obs.windSpeed.value)}`);
    const wrongWord = H.filter((p) => !p.icon.includes(p.isDaytime ? '/day/' : '/night/')).length;
    check(set, `agree: ${id} each hour's icon address says day or night as the period does`, wrongWord === 0, `${wrongWord} hours`);
  }

  // The first place's record of past observations.
  {
    const station = stationOf[expect.saved[0]];
    const list = read(`obslist/${station}.json`).features.map((f) => f.properties);
    const obs = read(`obs/${station}.json`).properties;
    check(set, `times: OBSLIST ${station} holds 4 records an hour apart, newest first, the newest the OBS record`, list.length === 4 && list[0].timestamp === obs.timestamp && list.every((r, i) => i === 0 || ms(list[i - 1].timestamp) - ms(r.timestamp) === HOUR_MS));
  }
  const live = alerts.filter((f) => ms(f.properties.sent) <= instant && instant < ms(f.properties.ends) && ms(f.properties.effective) <= instant && instant < ms(f.properties.expires));
  check(set, `times: ALERTS, each of ${alerts.length} sent before the instant and ending after it`, live.length === alerts.length);
  check(set, 'times: sky/aurora.json was observed before the instant', ms(read('fields/sky/aurora.json').observation) <= instant);
  if (has('fields/index.json')) rainFields(set, dir, read, instant, expect, alerts);
  return { read, stationOf, instant, alerts };
}

function nowFields(set, dir, read, family) {
  const L = NOW_META.layers;
  const names = ['temp', 'wind', 'cloud', 'pres'];
  const there = family.files.length === 4 && family.files.every((f, i) => f.path === `now/${family.valid.replace(/[-T]/g, '').slice(0, 10)}/${names[i]}.png` && existsSync(join(dir, 'fields', f.path)) && statSync(join(dir, 'fields', f.path)).size === f.bytes);
  check(set, 'fields: now, the four layers temp, wind, cloud, pres are there under the valid hour, with their sizes in index.json', there && existsSync(join(dir, 'fields', family.meta)));
  if (!there) return;
  const out = [];
  shapeDiff(readJson(join(SHAPES, 'fields-now-meta.json')), read(`fields/${family.meta}`), '', out);
  check(set, 'shape: the now meta.json is the data repo file\'s, key for key', out.length === 0, out.join('; '));
  const P = Object.fromEntries(names.map((n, i) => [n, readPng(join(dir, 'fields', family.files[i].path))]));
  const form = (p, layer, colour) => p.columns === layer.columns && p.rows === layer.rows && p.depth === 8 && p.colour === colour && p.interlace === 0 && p.order === 'IHDR IDAT IEND' && p.plain;
  check(set, 'fields: now PNGs: temp and cloud grey 900 by 530, wind RGB 900 by 530, pres RGB 450 by 265, IHDR IDAT IEND alone', form(P.temp, L.temp, 0) && form(P.cloud, L.cloud, 0) && form(P.wind, L.wind, 2) && form(P.pres, L.pres, 2));
  const value = (layer, ch, byte) => L[layer].channels[ch].offset + L[layer].channels[ch].step * byte;
  const at = (lat, lon) => {
    const c = halfCell(lat, lon, L.temp);
    const east = value('wind', 0, P.wind.at(c.c, c.row, 0));
    const north = value('wind', 1, P.wind.at(c.c, c.row, 1));
    const q = halfCell(lat, lon, L.pres);
    return { temp: roundHalfUp(value('temp', 0, P.temp.at(c.c, c.row))), east, north, mph: roundHalfUp(Math.hypot(east, north)), fromDeg: (Math.round((Math.atan2(-east, -north) * 180) / Math.PI) + 360) % 360, gust: value('wind', 2, P.wind.at(c.c, c.row, 2)), cloud: value('cloud', 0, P.cloud.at(c.c, c.row)), hPa: L.pres.channels[0].offset + L.pres.channels[0].step * (P.pres.at(q.c, q.row, 0) * 256 + P.pres.at(q.c, q.row, 1)), blue: P.pres.at(q.c, q.row, 2) };
  };
  const got = {};
  for (const [name, lat, lon, temp, wind, cloud] of FIELD_CITIES) {
    const v = at(lat, lon);
    got[name] = v;
    check(set, `10.8: the fields at ${name} give ${temp === null ? 'a free temperature' : `${temp}°`}, wind ${wind} mph, ${cloud === null ? 'free cloud' : `cloud ${cloud}`}`, (temp === null || v.temp === temp) && v.mph === wind && (cloud === null || v.cloud === cloud), `${v.temp}°, ${v.mph} mph, cloud ${v.cloud}`);
  }
  check(set, '10.8: Denver\'s wind is from the west with gust 17; Omaha\'s is from the south', got.Denver.fromDeg === 270 && got.Denver.gust === DENVER_GUST && got.Omaha.fromDeg === 180, `Denver from ${got.Denver.fromDeg} gust ${got.Denver.gust}, Omaha from ${got.Omaha.fromDeg}`);
  const warmest = Object.entries(got).sort((a, b) => b[1].temp - a[1].temp)[0][0];
  const windiest = Object.entries(got).filter(([name]) => name !== 'Atlanta').sort((a, b) => b[1].mph - a[1].mph)[0][0];
  check(set, '10.8: of the listed cities Phoenix is the warmest and Omaha the windiest', warmest === 'Phoenix' && windiest === 'Omaha' && got.Omaha.mph > got.Atlanta.mph, `${warmest}, ${windiest}`);
  const storm = at(STORM_WIND.lat, STORM_WIND.lon);
  check(set, '10.7: at the storm\'s place (33.862 N, 84.177 W) the wind field holds east +16, north +9, gust 70: 18 mph from 241 degrees', storm.east === STORM_WIND.east && storm.north === STORM_WIND.north && storm.gust === STORM_WIND.gust && storm.mph === STORM_WIND.mph && storm.fromDeg === STORM_WIND.fromDeg, JSON.stringify(storm));
  const plains = PLAINS_WIND.points.map(([name, lat, lon]) => [name, Math.hypot(at(lat, lon).east, at(lat, lon).north)]);
  check(set, '10.8: wind of 20 mph or more at a point of western Kansas and a point of western Nebraska', plains.every(([, mph]) => mph >= PLAINS_WIND.mph), plains.map(([n, v]) => `${n} ${v}`).join(', '));
  const obsPa = read(`obs/${read('stations/denver-co.json').features[0].properties.stationIdentifier}.json`).properties.seaLevelPressure.value;
  check(set, 'agree: the pres field at Denver is the sea level pressure of Denver\'s OBS, and blue is 0', near(got.Denver.hPa, obsPa / 100) && got.Denver.blue === 0, `${got.Denver.hPa} hPa against ${obsPa} Pa`);
}

// The region lines of 10.8, judged on the regions of 7.5 (lists of states) with the Census Bureau's state lines.
const OVERCAST = 88; // 3.11: cells at 88 percent or more
const WINDY = 20; // 3.11: cells at 20 mph or more
const CLEAR = 10; // 10.8: cover is 10 percent or less south of Albuquerque
const REGION_TEST = [['Phoenix', 'Southwest'], ['El Paso', 'Southwest'], ['Omaha', 'Plains'], ['Chicago', 'Great Lakes'], ['Seattle', 'Northwest'], ['Boise', 'Northwest']]; // 7.5, the test
const FRONT_RANGE = { south: 38.5, north: 41.0, west: -105.6, east: -104.4 }; // 7.5
const MOUNTAIN_WEST_CHIPS = ['Denver', 'Albuquerque', 'El Paso', 'Boise']; // SCREENS.md, screen 9: the chips of the Mountain West view
const CALM_CITY = 12; // 10.8: no headline city in that view is above 12 mph
const WEST = ['Northwest', 'California', 'Southwest', 'Rockies', 'Plains']; // the regions the Mountain West view can hold
function regionLines(set, dir, index) {
  const L = NOW_META.layers;
  const city = Object.fromEntries(FIELD_CITIES.map(([name, lat, lon]) => [name, { lat, lon }]));
  const wrong = REGION_TEST.filter(([name, region]) => regionAt(city[name].lon, city[name].lat) !== region);
  const d = city.Denver;
  check(set, '7.5: Phoenix and El Paso fall in Southwest, Omaha in Plains, Chicago in Great Lakes, Seattle and Boise in Northwest, Denver in Front Range inside Rockies', wrong.length === 0 && regionAt(d.lon, d.lat) === 'Rockies' && d.lat > FRONT_RANGE.south && d.lat < FRONT_RANGE.north && d.lon > FRONT_RANGE.west && d.lon < FRONT_RANGE.east, wrong.map(([name]) => name).join(', '));
  const P = Object.fromEntries(['temp', 'wind', 'cloud'].map((n) => [n, readPng(join(dir, 'fields', index.families.now.files.find((f) => f.path.endsWith(`${n}.png`)).path))]));
  const cells = [];
  const none = [];
  for (let r = 0; r < L.cloud.rows; r += 1) {
    for (let c = 0; c < L.cloud.columns; c += 1) {
      const m = cellCentre(c, r, L.cloud);
      const at = latLonOf(m.x, m.y);
      const state = stateAt(at.longitude, at.latitude);
      if (!state) continue;
      const region = state === 'TX' ? regionAt(at.longitude, at.latitude) : Object.keys(REGIONS).find((name) => REGIONS[name].includes(state));
      if (!region) { none.push(state); continue; }
      const row = L.cloud.rows - 1 - r;
      cells.push({ state, region, lat: at.latitude, lon: at.longitude, cloud: P.cloud.at(c, row), mph: Math.hypot(P.wind.at(c, row, 0) + L.wind.channels[0].offset, P.wind.at(c, row, 1) + L.wind.channels[1].offset) });
    }
  }
  check(set, `7.5: every cell over the 48 states and the District falls in exactly one region (${cells.length} cells)`, none.length === 0 && cells.length > 200000, [...new Set(none)].join(', '));
  const count = (list) => { const n = {}; for (const cell of list) n[cell.region] = (n[cell.region] ?? 0) + 1; return n; };
  const over = count(cells.filter((cell) => cell.cloud >= OVERCAST));
  const order = Object.entries(over).sort((a, b) => b[1] - a[1]);
  const said = order.map(([name, n]) => `${name} ${n}`).join(', ');
  check(set, `10.8: cloud, the Great Lakes region holds more cells at ${OVERCAST} percent or more than any other region (${said})`, order[0][0] === 'Great Lakes' && order[0][1] > (order[1]?.[1] ?? 0), said);
  const west = order.filter(([name]) => WEST.includes(name));
  const northwest = cells.filter((cell) => cell.region === 'Northwest' && cell.cloud >= OVERCAST);
  check(set, `10.8: cloud, of the western regions the Northwest holds the most such cells (${northwest.length}), all north of Boise`, west.length > 0 && west[0][0] === 'Northwest' && northwest.length >= 200 && northwest.every((cell) => cell.lat > city.Boise.lat), `${west.map(([name, n]) => `${name} ${n}`).join(', ')}; southmost ${Math.min(...northwest.map((cell) => cell.lat)).toFixed(2)}`);
  const high = cells.filter((cell) => (cell.state === 'MT' || cell.state === 'WY') && cell.cloud >= OVERCAST);
  const highest = Math.max(...cells.filter((cell) => cell.state === 'MT' || cell.state === 'WY').map((cell) => cell.cloud));
  check(set, `10.8: cloud, Montana and Wyoming stay under ${OVERCAST} percent (highest ${highest})`, high.length === 0, `${high.length} cells`);
  const south = cells.filter((cell) => cell.region === 'Southwest' && cell.lat < city.Albuquerque.lat);
  const most = Math.max(...south.map((cell) => cell.cloud));
  check(set, `10.8: cloud, cover is ${CLEAR} percent or less in the Southwest south of Albuquerque (${south.length} cells, the highest ${most})`, most <= CLEAR, `${south.filter((cell) => cell.cloud > CLEAR).length} cells above`);
  const value = (layer, ch, byte) => L[layer].channels[ch].offset + L[layer].channels[ch].step * byte;
  const got = Object.fromEntries(FIELD_CITIES.map(([name, lat, lon]) => { const q = halfCell(lat, lon, L.temp); return [name, { temp: value('temp', 0, P.temp.at(q.c, q.row)), cloud: P.cloud.at(q.c, q.row), mph: roundHalfUp(Math.hypot(value('wind', 0, P.wind.at(q.c, q.row, 0)), value('wind', 1, P.wind.at(q.c, q.row, 1)))) }]; }));
  const covered = Object.entries(got).filter(([name]) => name !== 'Atlanta').sort((a, b) => b[1].cloud - a[1].cloud);
  check(set, '10.8: cloud, Chicago and Seattle are the two most covered listed cities outside the warning, both at 88 percent or more, and no third city is', ['Chicago', 'Seattle'].every((name) => covered.slice(0, 2).some(([n]) => n === name)) && covered[1][1].cloud >= OVERCAST && covered[2][1].cloud < OVERCAST, covered.slice(0, 3).map(([n, v]) => `${n} ${v.cloud}`).join(', '));
  const chips = MOUNTAIN_WEST_CHIPS.map((name) => [name, got[name]]);
  const warmest = [...chips].sort((a, b) => b[1].temp - a[1].temp)[0][0];
  check(set, `10.8: of the Mountain West view's chip cities (${MOUNTAIN_WEST_CHIPS.join(', ')}) El Paso is the warmest and none is above ${CALM_CITY} mph`, warmest === 'El Paso' && chips.every(([, v]) => v.mph <= CALM_CITY), chips.map(([n, v]) => `${n} ${v.temp}° ${v.mph} mph`).join(', '));
  const windy = count(cells.filter((cell) => cell.mph >= WINDY && !(cell.state === 'GA')));
  const windOrder = Object.entries(windy).sort((a, b) => b[1] - a[1]);
  const strongest = cells.filter((cell) => WEST.includes(cell.region)).sort((a, b) => b.mph - a.mph)[0];
  const ks = cells.filter((cell) => cell.mph >= WINDY && cell.state === 'KS' && cell.lon < -99).length;
  const ne = cells.filter((cell) => cell.mph >= WINDY && cell.state === 'NE' && cell.lon < -99).length;
  check(set, `10.8: wind of ${WINDY} mph or more lies over western Kansas (${ks} cells west of 99 west) and western Nebraska (${ne}); outside the warning the Plains holds the most such cells, and the strongest wind of the western regions lies east of Denver`, ks >= 200 && ne >= 200 && windOrder[0][0] === 'Plains' && strongest.lon > city.Denver.lon, `${windOrder.map(([name, n]) => `${name} ${n}`).join(', ')}; strongest at ${strongest.lon.toFixed(1)}`);
}

// The forecast steps of the day (10.8): 25 hours of five layers, in the form the scheduled job publishes.
const FORECAST_FIRST = '2026-06-19T02:00:00Z'; // hour 08 of the run of 18 UTC June 18, 2026 (D34)
const DENVER_HPA_STEPS = [0.00, 0.34, 0.68, 1.02, 1.35, 1.69, 2.03]; // 10.5, steps 1 to 7
const DENVER_INHG_SHOWN = ['29.92', '29.92', '29.93', '29.94', '29.95', '29.96', '29.97', '29.98']; // 10.5, NOW and steps 1 to 7
const DENVER_SIX_HOURS = '+0.05'; // 10.5: next 6 hours
const DENVER_HIGH = 86; // 10.5
const RING_HOURS = 11; // 10.5: GRID carries sky cover and gust for the twelve ring hours, 8 PM to 7 AM; step 0 is the first
const RAIN_ENDS_STEP = 2; // 10.8: at step 2 (10 PM) and later the rain rate at Denver is 0
const DENVER_RAIN_MMH = 1.5; // 10.5: at 8 PM the rain rate comes from step 0 of the rain layer at Denver
function forecastFields(set, dir, read, index) {
  const family = index.families.forecast;
  const L = FORECAST_META.layers;
  const names = FORECAST.layers;
  const hour = (n) => String(FORECAST.firstHour + n).padStart(2, '0');
  const listed = family.files.every((f, n) => ms(f.valid) === ms(FORECAST_FIRST) + n * 3600000 && JSON.stringify(f.files) === JSON.stringify(names.map((layer) => `forecast/${family.run}/${layer}-f${hour(n)}.png`)) && f.files.every((path) => existsSync(join(dir, 'fields', path))));
  check(set, `fields: forecast, run ${FORECAST.run}, ${FORECAST.steps} steps an hour apart from 02 UTC June 19, each with rain, temp, wind, cloud, pres named by the hour of the run (f08 to f32), all there`, family.run === FORECAST.run && family.files.length === FORECAST.steps && listed && family.meta === `forecast/${family.run}/meta.json`);
  if (!listed) return;
  const meta = read(`fields/${family.meta}`);
  const out = [];
  shapeDiff(readJson(join(SHAPES, 'fields-forecast-meta.json')), meta, '', out);
  check(set, 'shape: the forecast meta.json is the data repo file\'s, key for key, with the same grid and layers, its own run, and source authored', out.length === 0 && meta.authored === true && meta.run === family.run && meta.source === 'authored' && JSON.stringify(meta.grid) === JSON.stringify(FORECAST_META.grid) && JSON.stringify(meta.layers) === JSON.stringify(L), out.join('; '));
  const now = read(`fields/${index.families.now.meta}`);
  check(set, 'fields: the now meta.json carries its own run and valid hour, and source authored', now.run === index.families.now.run && now.valid === index.families.now.valid && now.source === 'authored', `${now.run}, ${now.valid}, ${now.source}`);
  const form = (p, layer, colour) => p.columns === layer.columns && p.rows === layer.rows && p.depth === 8 && p.colour === colour && p.interlace === 0 && p.order === 'IHDR IDAT IEND' && p.plain;
  const value = (layer, ch, byte) => L[layer].channels[ch].offset + L[layer].channels[ch].step * byte;
  const denver = PLACE_OF['denver-co'];
  const hourly = read('hourly/denver-co.json').properties.periods;
  const grid = read('grid/denver-co.json').properties;
  const c = halfCell(denver.latitude, denver.longitude, L.temp);
  const q = halfCell(denver.latitude, denver.longitude, L.pres);
  const steps = family.files.map((f, n) => {
    const P = Object.fromEntries(names.map((layer, i) => [layer, readPng(join(dir, 'fields', f.files[i]))]));
    const ok = form(P.rain, L.rain, 0) && form(P.temp, L.temp, 0) && form(P.cloud, L.cloud, 0) && form(P.wind, L.wind, 2) && form(P.pres, L.pres, 2);
    check(set, `fields: forecast step ${n} (f${hour(n)}): rain, temp and cloud grey 900 by 530, wind RGB 900 by 530, pres RGB 450 by 265, IHDR IDAT IEND alone`, ok);
    const east = value('wind', 0, P.wind.at(c.c, c.row, 0));
    const north = value('wind', 1, P.wind.at(c.c, c.row, 1));
    return { P, valid: ms(f.valid), rain: value('rain', 0, P.rain.at(c.c, c.row)), temp: value('temp', 0, P.temp.at(c.c, c.row)), east, north, gust: value('wind', 2, P.wind.at(c.c, c.row, 2)), cloud: value('cloud', 0, P.cloud.at(c.c, c.row)), hPa: L.pres.channels[0].offset + L.pres.channels[0].step * (P.pres.at(q.c, q.row, 0) * 256 + P.pres.at(q.c, q.row, 1)), blue: P.pres.at(q.c, q.row, 2) };
  });
  // Step 0 is valid at the hour of the `now` family, and holds the same values: the table of 10.8.
  const nowP = Object.fromEntries(['temp', 'wind', 'cloud', 'pres'].map((n, i) => [n, readPng(join(dir, 'fields', index.families.now.files[i].path))]));
  const same = [];
  for (const [name, lat, lon] of FIELD_CITIES) {
    const a = halfCell(lat, lon, L.temp);
    const b = halfCell(lat, lon, L.pres);
    const eq = steps[0].P.temp.at(a.c, a.row) === nowP.temp.at(a.c, a.row) && steps[0].P.cloud.at(a.c, a.row) === nowP.cloud.at(a.c, a.row) && [0, 1, 2].every((ch) => steps[0].P.wind.at(a.c, a.row, ch) === nowP.wind.at(a.c, a.row, ch)) && [0, 1, 2].every((ch) => steps[0].P.pres.at(b.c, b.row, ch) === nowP.pres.at(b.c, b.row, ch));
    if (!eq) same.push(name);
  }
  check(set, `10.8: forecast step 0 is valid at the hour of the now fields (${index.families.now.valid}) and holds the table's values at each of the ${FIELD_CITIES.length} listed cities`, steps[0].valid === ms(index.families.now.valid) && same.length === 0, same.join(', '));
  check(set, `10.5: forecast step 0, the rain layer at Denver reads ${DENVER_RAIN_MMH} mm per hour`, steps[0].rain === DENVER_RAIN_MMH, `${steps[0].rain}`);
  const wet = steps.map((v, n) => [n, v.rain]).filter(([n, rain]) => n >= RAIN_ENDS_STEP && rain !== 0);
  check(set, `10.8: at step ${RAIN_ENDS_STEP} (10 PM) and each of the ${FORECAST.steps - RAIN_ENDS_STEP - 1} later steps the rain rate at Denver is 0`, wet.length === 0, wet.map(([n, rain]) => `step ${n} ${rain}`).join(', '));
  steps.forEach((v, n) => {
    if (n === 0) return;
    const period = hourly.find((p) => ms(p.startTime) === v.valid);
    const mph = Number(/\d+/.exec(period.windSpeed)[0]);
    check(set, `10.8: forecast step ${n}, the temp field at Denver is within 1 degree of HOURLY's ${period.temperature}°, and the wind is HOURLY's ${period.windSpeed} from the west`, Math.abs(v.temp - period.temperature) <= 1 && roundHalfUp(Math.hypot(v.east, v.north)) === mph && v.north === 0 && v.east > 0 && v.gust >= mph, `${v.temp}°, east ${v.east}, north ${v.north}, gust ${v.gust}`);
  });
  const ring = steps.slice(1, RING_HOURS + 1);
  const cover = ring.map((v) => [v.cloud, entryAt(grid.skyCover, v.valid).value, v.gust, roundHalfUp(kmhToMph(entryAt(grid.windGust, v.valid).value))]);
  check(set, `10.5: at the ${ring.length} hours after step 0 the cloud field at Denver is GRID's sky cover and the gust GRID's, no higher than 15 mph`, cover.every(([cloud, sky, gust, gridGust]) => cloud === sky && gust === gridGust && gust <= 15), JSON.stringify(cover));
  const high = Math.max(...steps.map((v) => roundHalfUp(v.temp)));
  check(set, `10.5: the warmest forecast step at Denver shows ${DENVER_HIGH}°, the day's high`, high === DENVER_HIGH, `${high}`);
  const change = DENVER_HPA_STEPS.map((_, i) => Math.round((steps[i + 1].hPa - steps[0].hPa) * 100) / 100);
  check(set, `10.5: the pres field at Denver changes from step 0 by ${DENVER_HPA_STEPS.map((x) => x.toFixed(2)).join(', ')} hPa at steps 1 to 7, and blue is 0`, JSON.stringify(change) === JSON.stringify(DENVER_HPA_STEPS) && steps.every((v) => v.blue === 0) && DENVER_HPA_STEPS.every((x, i) => DENVER_HPA_CHANGE[i + 1] === x), change.join(', '));
  const shown = steps.slice(0, DENVER_INHG_SHOWN.length).map((v) => paToInHg(v.hPa * 100).toFixed(2));
  const six = paToInHg((steps[6].hPa - steps[0].hPa) * 100);
  check(set, `10.5: the pressure columns show ${DENVER_INHG_SHOWN.join(', ')}, and the next 6 hours ${DENVER_SIX_HOURS} in`, JSON.stringify(shown) === JSON.stringify(DENVER_INHG_SHOWN) && `+${six.toFixed(2)}` === DENVER_SIX_HOURS, `${shown.join(', ')}; ${six.toFixed(3)}`);
  // No step may put a headline city off the scale of its layer, or leave a cell without a value.
  const offScale = [];
  steps.forEach((v, n) => { for (const [name, lat, lon] of FIELD_CITIES) { const a = halfCell(lat, lon, L.temp); if (v.P.temp.at(a.c, a.row) === L.temp.noData || v.P.cloud.at(a.c, a.row) > L.cloud.channels[0].highest || v.P.rain.at(a.c, a.row) === L.rain.noData) offScale.push(`${name} step ${n}`); } });
  check(set, 'fields: forecast, every step holds a value on the scale at each listed city', offScale.length === 0, offScale.join(', '));
}

// The storm blocks (8.5, 10.7), in the forms of lab/sources/RECORD.md: the list, and for each warning one PNG and one JSON.
// Recorded shapes: a list and a block the job built on the runner from its test feed (ids `ktst-...`), Dec 5, 2026.
const DAY_STORM = { id: 'kffc-sv-0142', time: '2026-06-19T01:36:00Z', stamp: '20260619T0136Z', box: { west: -84.83, south: 33.32, east: -83.53, north: 34.4 }, columns: 130, rows: 108, gust: 70, hail: 1, threat: 'CONSIDERABLE' }; // 10.3, 10.7, and the worked box of RECORD.md
const BLOCK_AGE_MINUTES = [4, 20]; // 8.5: a block is seen some minutes old; past 20 its time is shown (6.5)
function stormFields(set, dir, read, index, instant, isDayStorm) {
  const family = index.families.storms;
  check(set, 'fields: storms, index.json lists the family and storms/index.json is there', Boolean(family) && existsSync(join(dir, 'fields', 'storms', 'index.json')));
  if (!family) return;
  const list = read('fields/storms/index.json');
  const warnings = read('alerts.json').features.filter((f) => STORM_KINDS.includes(f.properties.event));
  const out = [];
  shapeDiff(readJson(join(SHAPES, 'fields-storms-index-listed.json')), list, '', out);
  check(set, 'shape: fields/storms/index.json is the data repo file\'s, key for key', out.length === 0 && list.authored === true && list.schema === 1 && list.blocksBuilt === true && family.blocksBuilt === true, out.join('; '));
  check(set, `fields: storms, one storm for each of the ${warnings.length} warnings of ALERTS, and the count says so`, list.storms.length === warnings.length && list.activeWarnings === warnings.length && family.activeWarnings === warnings.length, `${list.storms.length} storms`);
  const named = [{ path: 'storms/index.json' }, ...list.storms.flatMap((s) => [{ path: s.block.levels }, { path: s.block.json }])];
  check(set, 'fields: storms, the family in index.json names the list and each block\'s two files, and no more', JSON.stringify(family.files.map((f) => f.path)) === JSON.stringify(named.map((f) => f.path)) && family.files.every((f) => existsSync(join(dir, 'fields', f.path))));
  list.storms.forEach((s, n) => {
    const p = warnings[n].properties;
    const par = p.parameters;
    const parts = par.VTEC[0].replace(/^\/|\/$/g, '').split('.');
    const id = [parts[2], parts[3], parts[5]].join('-').toLowerCase();
    const ring = warnings[n].geometry.coordinates[0];
    const numberOf = (list0) => (list0 ? Number(/(\d*\.?\d+)/.exec(list0[0])?.[1]) : null);
    check(set, `8.1: storm ${s.id} carries the warning's tracking code, kind, sent, ends, threat, gust, hail and polygon`, s.id === id && s.trackingCode === par.VTEC[0] && s.kind === p.event && s.sent === p.sent && s.ends === p.ends
      && s.damageThreat === ((par.tornadoDamageThreat ?? par.thunderstormDamageThreat ?? [null])[0]) && s.maxWindGust === numberOf(par.maxWindGust) && s.maxHailSize === numberOf(par.maxHailSize) && JSON.stringify(s.polygon) === JSON.stringify(ring.map(([x, y]) => [x, y])), JSON.stringify({ ...s, polygon: undefined }));
    const block = read(`fields/${s.block.json}`);
    const shape = [];
    shapeDiff(readJson(join(SHAPES, 'fields-storm-block.json')), block, '', shape);
    check(set, `shape: ${s.block.json} is the data repo file's, key for key`, shape.length === 0 && block.authored === true && block.profile.length === HEIGHTS.length, shape.join('; '));
    const stamp = block.time.replace(/[-:]/g, '').slice(0, 13);
    const age = (instant - ms(block.time)) / 60000;
    check(set, `fields: storm ${s.id}, the two files are named by the storm id and the block time, cut to the minute, and the list says the same time`, s.block.levels === `storms/${id}/${stamp}Z-levels.png` && s.block.json === `storms/${id}/${stamp}Z.json` && s.blockTime === block.time && block.id === id, `${s.block.levels}, ${block.time}`);
    check(set, `times: storm ${s.id}, the block is ${BLOCK_AGE_MINUTES[0]} to ${BLOCK_AGE_MINUTES[1]} minutes older than the instant, and not older than the warning by more than a scan`, age >= BLOCK_AGE_MINUTES[0] && age <= BLOCK_AGE_MINUTES[1] && ms(block.time) >= ms(p.sent) - STORM_AUTHORED.scanMinutes * 60000, `${age} minutes`);
    const box = boxFor(ring);
    check(set, `8.5: storm ${s.id}, the box is the polygon's, grown 30 km a side and made square: ${box.columns} by ${box.rows} cells of 0.01 degree`, JSON.stringify(block.box) === JSON.stringify({ west: box.west, south: box.south, east: box.east, north: box.north }) && block.columns === box.columns && block.rows === box.rows && block.cellDegrees === 0.01 && block.sideKm === box.sideKm && box.sideKm >= 120 && box.sideKm <= 300, JSON.stringify(block.box));
    check(set, `8.5: storm ${s.id}, the 33 heights, the scale and the layout are the job's`, JSON.stringify(block.heightsMetres) === JSON.stringify(HEIGHTS) && block.levelsPresent === 33 && JSON.stringify(block.scale) === JSON.stringify(STORM_SCALE) && block.layout.slices === 33 && block.layout.sliceColumns === box.columns && block.layout.order === 'lowest level first, left to right' && block.layout.rowOrder === 'north to south');
    const png = readPng(join(dir, 'fields', s.block.levels));
    const form = png.columns === 33 * box.columns && png.rows === box.rows && png.depth === 8 && png.colour === 0 && png.interlace === 0 && png.order === 'IHDR IDAT IEND' && png.plain;
    check(set, `fields: storm ${s.id}, the levels PNG is ${33 * box.columns} by ${box.rows}, grey, 8 bits, not interlaced, IHDR IDAT IEND alone`, form, `${png.columns} by ${png.rows}`);
    if (!form) return;
    const bytes = new Uint8Array(png.columns * png.rows);
    for (let row = 0; row < png.rows; row += 1) for (let c = 0; c < png.columns; c += 1) bytes[row * png.columns + c] = png.at(c, row);
    const prof = profileOf(bytes, { ...box }, ring);
    check(set, `8.5: storm ${s.id}, the profile in the JSON is the one the PNG gives: strongest echo, area at 20 dBZ or more and its centre, for each of 33 levels`, JSON.stringify(prof) === JSON.stringify(block.profile));
    const km = (r) => r.heightMetres / 1000;
    const strongest = Math.max(...prof.map((r) => r.maxDbz ?? -99));
    const atStrongest = prof.filter((r) => r.maxDbz === strongest).map(km);
    check(set, `10.7: storm ${s.id}, the strongest echo is ${STORM_AUTHORED.strongestDbz} dBZ and lies between ${STORM_AUTHORED.strongestKm[0]} and ${STORM_AUTHORED.strongestKm[1]} km`, strongest === STORM_AUTHORED.strongestDbz && atStrongest.every((h) => h >= STORM_AUTHORED.strongestKm[0] && h <= STORM_AUTHORED.strongestKm[1]), `${strongest} dBZ at ${atStrongest.join(', ')} km`);
    const widest = Math.max(...prof.map((r) => r.areaKm2));
    const atWidest = prof.filter((r) => r.areaKm2 === widest).map(km);
    check(set, `10.7: storm ${s.id}, the profile is widest between ${STORM_AUTHORED.widestKm[0]} and ${STORM_AUTHORED.widestKm[1]} km`, atWidest.every((h) => h >= STORM_AUTHORED.widestKm[0] && h <= STORM_AUTHORED.widestKm[1]) && prof.filter((r) => km(r) < STORM_AUTHORED.widestKm[0] || km(r) > STORM_AUTHORED.widestKm[1]).every((r) => r.areaKm2 < widest), `${widest} square km at ${atWidest.join(', ')} km`);
    const above = prof.filter((r) => km(r) >= STORM_AUTHORED.anvilAboveKm && r.centre);
    const northeast = above.every((r, i) => i === 0 || (r.centre[0] > above[i - 1].centre[0] && r.centre[1] > above[i - 1].centre[1]));
    // The anvil's own cells: echo outside the polygon's rim, on the level at 13 km, counted on each side of the storm's centre.
    const k13 = HEIGHTS.indexOf(13000);
    const mid = prof[0].centre;
    let ne = 0;
    let sw = 0;
    for (let row = 0; row < box.rows; row += 1) for (let c = 0; c < box.columns; c += 1) if (bytes[row * png.columns + k13 * box.columns + c]) { if (cellLon(box, c) > mid[0] && cellLat(box, row) > mid[1]) ne += 1; if (cellLon(box, c) < mid[0] && cellLat(box, row) < mid[1]) sw += 1; }
    check(set, `10.7: storm ${s.id}, above ${STORM_AUTHORED.anvilAboveKm} km the echo spreads to the northeast: each level's centre lies north and east of the one under it, and at 13 km more echo lies northeast than southwest`, above.length >= 3 && northeast && ne > 2 * sw, `${above.length} levels, ${ne} cells northeast, ${sw} southwest`);
    const tops = prof.filter((r) => r.maxDbz !== null && r.maxDbz >= TOP_DBZ).map(km);
    const top = Math.max(...tops);
    const next = HEIGHTS.map((h) => h / 1000).find((h) => h > top);
    check(set, `10.7: storm ${s.id}, echoTopKm is ${STORM_AUTHORED.echoTopKm} in the block and in the list, and the levels agree: 18 dBZ at ${top} km, none at ${next} km`, block.echoTopKm === STORM_AUTHORED.echoTopKm && s.echoTopKm === STORM_AUTHORED.echoTopKm && top <= block.echoTopKm && block.echoTopKm < next, `top level ${top}`);
    check(set, `10.7: storm ${s.id}, no ProbSevere match: no flash rate, no motion`, block.flashRate === null && block.motion === null && s.probSevere === null);
    let outside = 0;
    for (let row = 0; row < box.rows; row += 1) for (let c = 0; c < box.columns; c += 1) if (bytes[row * png.columns + c] && !insidePolygon(ring, cellLon(box, c), cellLat(box, row))) outside += 1;
    check(set, `agree: storm ${s.id}, the lowest level's echo lies inside the warning's polygon, where the rain field has the storm's rain`, outside === 0 && prof[0].maxDbz >= 50, `${outside} cells outside, ${prof[0].maxDbz} dBZ`);
    if (isDayStorm) check(set, '10.3, 10.7: the storm of the day is kffc-sv-0142, block time 2026-06-19T01:36:00Z, box 130 by 108 from -84.83, 33.32 to -83.53, 34.40, gust 70, hail 1.00, threat CONSIDERABLE', s.id === DAY_STORM.id && block.time === DAY_STORM.time && s.block.levels === `storms/${DAY_STORM.id}/${DAY_STORM.stamp}-levels.png` && JSON.stringify(block.box) === JSON.stringify(DAY_STORM.box) && block.columns === DAY_STORM.columns && block.rows === DAY_STORM.rows && s.maxWindGust === DAY_STORM.gust && s.maxHailSize === DAY_STORM.hail && s.damageThreat === DAY_STORM.threat);
  });
}

function rainFields(set, dir, read, instant, expect, alerts) {
  const index = read('fields/index.json');
  const layer = RAIN_META.layers.rain;
  const key = set.split('/').pop();
  const isDay = key === 'day' || key === 'rainbow';
  const files = index.families?.rain?.files ?? [];
  const lost = [...files.map((f) => f.path), index.families?.rain?.meta, ...(index.families?.sky?.files ?? []).map((f) => f.path)].filter((f) => !f || !existsSync(join(dir, 'fields', f)));
  check(set, 'fields: index.json is labelled authored, schema 1, and every file it lists is there', index.authored === true && index.schema === 1 && lost.length === 0 && ms(index.generated) <= instant, lost.join(', '));
  const inOrder = files.every((f, i) => ms(f.valid) <= instant && (i === 0 || ms(f.valid) > ms(files[i - 1].valid)) && f.path === `rain/${f.valid.replace(/[-:]/g, '').replace('T', '-').replace('Z', '')}.png`);
  check(set, `fields: rain, ${files.length} radar files, oldest first, named by their time, none after the instant`, files.length >= 1 && files.length <= RAIN.files && inOrder);
  const meta = read('fields/rain/meta.json');
  const out = [];
  shapeDiff(readJson(join(SHAPES, 'fields-rain-meta.json')), meta, '', out);
  check(set, 'shape: fields/rain/meta.json is the data repo file\'s, key for key, with the same grid', out.length === 0 && JSON.stringify(meta.grid) === JSON.stringify(RAIN_META.grid), out.join('; '));
  const pngs = files.map((f) => readPng(join(dir, 'fields', f.path)));
  check(set, `fields: each rain PNG is ${layer.columns} by ${layer.rows}, grey, 8 bits, not interlaced, IHDR IDAT IEND alone`, pngs.every((p) => p.columns === layer.columns && p.rows === layer.rows && p.depth === 8 && p.colour === 0 && p.interlace === 0 && p.order === 'IHDR IDAT IEND' && p.plain));
  if (index.families.now) nowFields(set, dir, read, index.families.now);
  stormFields(set, dir, read, index, instant, set === 'day' || set.endsWith('rainbow'));
  if (index.families.forecast) forecastFields(set, dir, read, index);
  if (set === 'day') regionLines(set, dir, index);
  else if (set === 'day') check(set, 'fields: forecast, the family is listed in index.json', false);
  const newest = pngs[pngs.length - 1];
  const place = PLACE_OF[expect.saved[0]];
  const cell = halfCell(place.latitude, place.longitude);
  const byte = newest.at(cell.c, cell.row);
  const step = layer.channels[0].step;
  if (!isDay) {
    const rate = config.kinds[key].rateMmH;
    check(set, `10.10: the rain layer at the place holds ${rate ? `${rate} mm per hour, byte ${rate / step}` : 'no rain, byte 0'} (config kinds.${key}.rateMmH)`, byte === (rate ? rate / step : 0), `byte ${byte}`);
    return;
  }
  const wet = (png) => { const cells = []; for (let row = 0; row < png.rows; row += 1) for (let c = 0; c < png.columns; c += 1) { const v = png.at(c, row); if (v > 0) cells.push({ ...cellCentre(c, png.rows - 1 - row), v }); } return cells; };
  const inches = (v) => (v * step) / MM_PER_INCH;
  const denver = gridMetres(place.latitude, place.longitude);
  const miles = (a, b) => Math.hypot(a.x - b.x, a.y - b.y) / METRES_PER_MILE;
  check(set, '10.8: rain, the 12 radar files run from 00:45 to 01:40 UTC', files.length === RAIN.files && files[0].valid === RAIN.first && files[files.length - 1].valid === RAIN.newest, `${files[0]?.valid} to ${files[files.length - 1]?.valid}`);
  check(set, '10.8: rain at Denver\'s own point in the newest file is byte 3 (1.5 mm per hour, 0.06 inches per hour)', byte === RAIN.denverByte && inches(byte).toFixed(2) === '0.06', `byte ${byte}`);
  const cells = wet(newest);
  const band = cells.filter((c) => miles(c, denver) < RAIN.frontRangeMiles);
  const bandRange = [Math.min(...band.map((c) => inches(c.v))), Math.max(...band.map((c) => inches(c.v)))];
  check(set, `10.8: rain over the Front Range is 0.03 to 0.15 inches per hour (${band.length} cells)`, band.length > 0 && bandRange[0] >= RAIN.bandInches[0] && bandRange[1] <= RAIN.bandInches[1], bandRange.map((v) => v.toFixed(3)).join(' to '));
  if (alerts.length === 1) {
    const ring = alerts[0].geometry.coordinates[0].map(([lon, lat]) => { const m = gridMetres(lat, lon); return [m.x, m.y]; });
    let inPolygon = 0; let wrong = 0;
    for (let row = 0; row < newest.rows; row += 1) for (let c = 0; c < newest.columns; c += 1) { const p = cellCentre(c, newest.rows - 1 - row); if (inside(ring, p.x, p.y)) { inPolygon += 1; const v = inches(newest.at(c, row)); if (v < RAIN.stormInches[0] || v > RAIN.stormInches[1]) wrong += 1; } }
    check(set, `10.8: rain inside the Atlanta polygon is 1 to 2 inches per hour (${inPolygon} cells)`, inPolygon > 0 && wrong === 0, `${wrong} cells outside the range`);
    const stray = cells.filter((c) => miles(c, denver) >= RAIN.frontRangeMiles && !inside(ring, c.x, c.y)).length;
    check(set, '10.8: no rain anywhere but the Front Range band and the Atlanta polygon', stray === 0, `${stray} cells`);
  }
  const close = Object.entries(DRY_CITIES).filter(([, [lat, lon]]) => { const m = gridMetres(lat, lon); return cells.some((c) => miles(c, m) < RAIN.dryMiles); }).map(([name]) => name);
  check(set, `10.8: no rain within ${RAIN.dryMiles} miles of the ${Object.keys(DRY_CITIES).length} other listed cities`, close.length === 0, close.join(', '));
  const centre = (png) => { const b = wet(png).filter((c) => miles(c, denver) < 2 * RAIN.frontRangeMiles); return { x: b.reduce((s, c) => s + c.x, 0) / b.length, y: b.reduce((s, c) => s + c.y, 0) / b.length }; };
  const from = centre(pngs[0]);
  const to = centre(newest);
  const hours = (ms(files[files.length - 1].valid) - ms(files[0].valid)) / HOUR_MS;
  const east = ((to.x - from.x) * Math.cos(denver.theta) + (to.y - from.y) * Math.sin(denver.theta)) / METRES_PER_MILE / hours;
  const northward = (-(to.x - from.x) * Math.sin(denver.theta) + (to.y - from.y) * Math.cos(denver.theta)) / METRES_PER_MILE / hours;
  check(set, '10.8: across the 12 files the Front Range band moves east at 18 mph', Math.round(east) === RAIN.eastMph && Math.abs(northward) < 1, `${east.toFixed(1)} mph east, ${northward.toFixed(1)} north`);
}

function dayFigures(set, s, { warning }) {
  const { read, stationOf, instant } = s;
  const obs = read(`obs/${stationOf['denver-co']}.json`).properties;
  const wrong = Object.entries(DENVER_OBS).filter(([k, v]) => obs[k].value !== v).map(([k]) => k);
  check(set, '10.4: Denver OBS holds 17.78, 12.44, 71, 14.48 from 270, gust 27.36, 14484 m, 101320 Pa', wrong.length === 0, wrong.join(', '));
  check(set, '10.4: Denver OBS code rain_showers_hi with 40, words "Light Rain"', codeOf(obs.icon) === 'rain_showers_hi' && iconCode(obs.icon).percent === 40 && obs.textDescription === 'Light Rain', `${obs.icon} ${obs.textDescription}`);
  const shown = { temp: shownF(obs.temperature.value), wind: shownMph(obs.windSpeed.value), gust: shownMph(obs.windGust.value), miles: roundHalfUp(metresToMiles(obs.visibility.value)), inches: paToInHg(obs.barometricPressure.value).toFixed(2) };
  check(set, '10.4: by 11.1 that shows 64°, 9 mph, gusts 17, 9 mi, 29.92 in', Object.keys(shown).every((k) => shown[k] === DENVER_SHOWN[k]), JSON.stringify(shown));
  const list = read(`obslist/${stationOf['denver-co']}.json`).features.map((f) => f.properties.barometricPressure.value);
  const change = paToInHg(list[0] - list[3]).toFixed(2);
  check(set, '10.3: Denver OBSLIST pressures 101320, 101310, 101295, 101283, a rise of 0.01 in over three hours', JSON.stringify(list) === JSON.stringify(DENVER_PRESSURES) && change === DENVER_PRESSURE_CHANGE, `${list.join(', ')}; ${change}`);
  const grid = read('grid/denver-co.json').properties;
  const at = (layer, t = instant) => entryAt(grid[layer], t)?.value;
  const night = entryAt(grid.minTemperature, instant + 6 * HOUR_MS)?.value;
  const g = { feels: shownF(at('apparentTemperature')), high: shownF(at('maxTemperature')), low: shownF(night), sky: at('skyCover') };
  check(set, '10.4: Denver GRID gives feels like 62°, high 84°, low 57°, sky cover 70', g.feels === DENVER_SHOWN.feels && g.high === DENVER_SHOWN.high && g.low === DENVER_SHOWN.low && g.sky === DENVER_SHOWN.sky, JSON.stringify(g));
  const H = read('hourly/denver-co.json').properties.periods;
  const hoursOff = DENVER_HOURS.map(([temp, pop, wind, humidity, code], i) => {
    const p = H[i];
    const ok = p.temperature === temp && p.probabilityOfPrecipitation.value === pop && p.windSpeed === `${wind} mph` && p.relativeHumidity.value === humidity && codeOf(p.icon, false) === code;
    return ok ? null : `hour ${i + 1}: ${p.temperature} ${p.probabilityOfPrecipitation.value} ${p.windSpeed} ${p.relativeHumidity.value} ${codeOf(p.icon, false)}`;
  }).filter(Boolean);
  check(set, `10.5: Denver's ${DENVER_HOURS.length} hours from 7 PM: temperature, chance, wind, humidity, code`, hoursOff.length === 0, hoursOff.slice(0, 3).join('; '));
  const start = hourBefore(new Date(instant)).getTime();
  const sky = DENVER_SKY.map((_, i) => at('skyCover', start + i * HOUR_MS));
  check(set, '10.5: Denver GRID sky cover 70, 60, 45, 10, 5 from 7 PM', JSON.stringify(sky) === JSON.stringify(DENVER_SKY), sky.join(', '));
  const from = H.find((p) => Number(p.startTime.slice(11, 13)) === DENVER_GRID_WIND.fromLocalHour);
  const winds = DENVER_GRID_WIND.kmh.map((_, i) => at('windSpeed', ms(from.startTime) + i * HOUR_MS));
  const gusts = DENVER_GRID_WIND.kmh.map((_, i) => at('windGust', ms(from.startTime) + i * HOUR_MS));
  check(set, '10.5: Denver GRID wind 12.87, 11.27, 9.66, 8.05, 8.05, 6.44, 6.44 km/h from 9 PM, no gust over 24.14', JSON.stringify(winds) === JSON.stringify(DENVER_GRID_WIND.kmh) && gusts.every((v) => v <= DENVER_GRID_WIND.gustCeilingKmh), `${winds.join(', ')}; gusts ${gusts.join(', ')}`);
  const F = read('forecast/denver-co.json').properties.periods;
  const weekOff = DENVER_WEEK.map(([name, temp, pop, code], i) => {
    const p = F[i];
    const ok = p.name === name && p.temperature === temp && (pop === null || (p.probabilityOfPrecipitation.value ?? 0) === pop) && (code === null || codeOf(p.icon) === code);
    return ok ? null : `${p.name} ${p.temperature} ${p.probabilityOfPrecipitation.value} ${codeOf(p.icon)}`;
  }).filter(Boolean);
  check(set, '10.5: Denver\'s week: Tonight 57, then 86/58, 88/60, 91/62, 85/59, 74/54, 79/55, 83 with their chances and codes', weekOff.length === 0, weekOff.join('; '));
  if (!warning) return;

  for (const [id, want] of Object.entries(OTHER_PLACES)) {
    const o = read(`obs/${stationOf[id]}.json`).properties;
    let ok = o.temperature.value === want.c && codeOf(o.icon) === want.code && shownF(o.temperature.value) === want.shown && (!want.words || o.textDescription === want.words);
    let got = `${o.temperature.value} ${codeOf(o.icon)} "${o.textDescription}"`;
    if (want.windKmh) { ok = ok && o.windSpeed.value === want.windKmh && (!want.windDeg || o.windDirection.value === want.windDeg) && (!want.windShown || shownMph(o.windSpeed.value) === want.windShown); got += ` wind ${o.windSpeed.value} from ${o.windDirection.value}`; }
    if (want.highC !== undefined) {
      const gr = read(`grid/${id}.json`).properties;
      const high = gr.maxTemperature.values.filter((v) => span(v.validTime).from <= instant).pop()?.value;
      const low = entryAt(gr.minTemperature, instant + 6 * HOUR_MS)?.value;
      ok = ok && high === want.highC && low === want.lowC && shownF(high) === want.high && shownF(low) === want.low;
      got += `; GRID ${high}, ${low}`;
    }
    check(set, `10.6: ${id} OBS ${want.c} ${want.code}, shown ${want.shown}°${want.highC !== undefined ? `; GRID ${want.highC}, ${want.lowC}, shown H ${want.high}° L ${want.low}°` : ''}`, ok, got);
  }

  const feature = s.alerts[0];
  const p = feature?.properties ?? {};
  check(set, '10.7: ALERTS holds one feature, a polygon of the four corners given', s.alerts.length === 1 && feature.geometry?.type === 'Polygon' && JSON.stringify(feature.geometry.coordinates[0]) === JSON.stringify(WARNING.ring));
  check(set, '10.7: the polygon holds Atlanta (33.749, -84.388)', Boolean(feature) && inside(feature.geometry.coordinates[0], ATLANTA.lon, ATLANTA.lat));
  const fieldsOff = Object.entries(WARNING.properties).filter(([k, v]) => p[k] !== v).map(([k]) => k);
  check(set, '10.7: event, messageType, severity, certainty, urgency, the five times, senderName, areaDesc', fieldsOff.length === 0, fieldsOff.join(', '));
  const paramsOff = Object.entries(WARNING.parameters).filter(([k, v]) => p.parameters?.[k]?.[0] !== v).map(([k]) => k);
  check(set, '10.7: parameters VTEC, eventMotionDescription, maxWindGust, maxHailSize, windThreat, hailThreat, thunderstormDamageThreat', paramsOff.length === 0, paramsOff.join(', '));
  const flat = String(p.description ?? '').replace(/\s+/g, ' ');
  const lacks = WARNING.holds.filter((sentence) => !flat.includes(sentence.toUpperCase()));
  check(set, '10.7: description in capitals with line breaks, holding the five passages', lacks.length === 0 && p.description === p.description?.toUpperCase() && p.description.includes('\n'), lacks.join(' | '));
  check(set, '10.7: instruction', String(p.instruction ?? '').replace(/\s+/g, ' ') === WARNING.instruction, p.instruction);
  const motion = /\.\.\.(\d+)DEG\.\.\.(\d+)KT\.\.\./.exec(p.parameters?.eventMotionDescription?.[0] ?? '');
  const moving = motion ? `${compass8(Number(motion[1]) + 180)} ${Math.round((Number(motion[2]) * KNOTS_TO_MPH) / 5) * 5}` : '';
  check(set, '10.7: by 11.1 the motion 240DEG 22KT reads MOVING NE 25 mph', moving === WARNING.moving, moving);
  const aurora = read('fields/sky/aurora.json');
  check(set, '10.3: sky/aurora.json holds no aurora anywhere', aurora.values.every((v) => v === 0));
}

function kindFigures(set, key, s) {
  const want = CARRIES[key];
  const c = config.kinds[key];
  const { read, stationOf, instant } = s;
  const place = want.place ?? 'denver-co';
  const obs = read(`obs/${stationOf[place]}.json`).properties;
  const got = `${obs.temperature.value} ${codeOf(obs.icon)} "${obs.textDescription}" wind ${obs.windSpeed.value} gust ${obs.windGust.value} visibility ${obs.visibility.value}`;
  let ok = codeOf(obs.icon) === want.code && (!want.words || obs.textDescription === want.words) && (want.c === undefined || obs.temperature.value === want.c) && (want.visibilityM === undefined || obs.visibility.value === want.visibilityM) && (want.windKmh === undefined || obs.windSpeed.value === want.windKmh) && (want.gustKmh === undefined || obs.windGust.value === want.gustKmh);
  check(set, `10.10: OBS ${want.code}${want.words ? ` "${want.words}"` : ''}${want.c !== undefined ? ` ${want.c}` : ''}${want.visibilityM ? ` visibility ${want.visibilityM} m` : ''}${want.windKmh ? ` wind ${want.windKmh} km/h` : ''}${want.gustKmh ? ` gust ${want.gustKmh} km/h` : ''}`, ok, got);
  ok = obs.windDirection.value === c.windFromDeg && shownMph(obs.windSpeed.value) === c.windMph && (c.gustMph === null ? obs.windGust.value === null : shownMph(obs.windGust.value) === c.gustMph);
  check(set, `10.10: wind from ${c.windFromDeg}, ${c.windMph} mph, ${c.gustMph === null ? 'no gust' : `gust ${c.gustMph}`} (config kinds.${key})`, ok, `from ${obs.windDirection.value}, ${shownMph(obs.windSpeed.value)} mph, gust ${obs.windGust.value}`);
  if (want.shown !== undefined) check(set, `10.10: by 11.1 the temperature shows ${want.shown}°`, shownF(obs.temperature.value) === want.shown, String(shownF(obs.temperature.value)));
  if (want.windShown !== undefined) check(set, `10.10: by 11.1 the wind shows ${want.windShown} mph, gusts ${want.gustShown}`, shownMph(obs.windSpeed.value) === want.windShown && shownMph(obs.windGust.value) === want.gustShown);
  if (want.sky !== undefined) check(set, `10.10: GRID sky cover ${want.sky}`, entryAt(read(`grid/${place}.json`).properties.skyCover, instant)?.value === want.sky);
  if (want.visibilityM !== undefined && metresToMiles(want.visibilityM) < 1) check(set, '10.10: the visibility is under 1 mile before rounding ("Under 1 mi")', metresToMiles(obs.visibility.value) < 1);
  if (want.tornado) {
    const f = s.alerts[0];
    check(set, '10.10: ALERTS holds one Tornado Warning whose polygon holds Denver, tornadoDetection "RADAR INDICATED"', s.alerts.length === 1 && f.properties.event === 'Tornado Warning' && inside(f.geometry.coordinates[0], DENVER.lon, DENVER.lat) && f.properties.parameters.tornadoDetection?.[0] === 'RADAR INDICATED' && f.properties.parameters.maxWindGust === undefined);
  } else if (key === 'hurricane') {
    // "no warning in ALERTS" until Dec 11, 2026: the kind now tells its own storm with its place (order 278). Not in DATA 10.10.
    const f = s.alerts[0];
    check(set, 'beyond 10.10: ALERTS holds one Hurricane Warning whose polygon holds Miami', s.alerts.length === 1 && f.properties.event === 'Hurricane Warning' && inside(f.geometry.coordinates[0], MIAMI.lon, MIAMI.lat), `${s.alerts.length} features`);
  } else check(set, '10.10: no warning in ALERTS', s.alerts.length === 0, `${s.alerts.length} features`);
  const a = read('fields/sky/aurora.json');
  const rowOf = (lat) => Math.round(((a.north - lat) / (a.north - a.south)) * (a.rows - 1));
  const band = [];
  for (let lat = AURORA.south; lat <= AURORA.north; lat += 1) band.push(...a.values.slice(rowOf(lat) * a.columns, (rowOf(lat) + 1) * a.columns));
  if (want.aurora) check(set, '10.10: sky/aurora.json holds 60 at latitude 41 to 44 north', band.every((v) => v === AURORA.value), `${Math.min(...band)} to ${Math.max(...band)}`);
  else check(set, '10.10: sky/aurora.json holds no aurora', a.values.every((v) => v === 0));
}

if (!existsSync(SHOWCASE)) {
  console.log('FAIL data/showcase/ is not there');
  process.exit(1);
}
// Q34, the data keeper's two rows for a set that is the showcase day: a Map chip reads the field at a saved place and the
// place's own screen reads its HOURLY, so the two say one number; and the cloud moves through the steps.
function fieldsAndPlaces(set, dir) {
  const faults = fieldHourlyFaults(dir);
  check(set, 'Q34: the temperature field at each saved place is within 1 degree of its HOURLY at each of the 25 steps', faults.length === 0, faults.slice(0, 4).join('; '));
  const pictures = new Set(cloudStepHashes(dir)).size;
  check(set, 'Q34: the 25 cloud steps are 25 different pictures', pictures === 25, `${pictures} different`);
}
// A file too broken to read through fails its set by name and the other sets are still checked.
function guarded(set, work) {
  try { return work(); } catch (error) { check(set, 'the set can be read through', false, error.message); return undefined; }
}
guarded('day', () => {
  const day = checkSet('day', join(SHOWCASE, 'day'), { instant: config.showcase.moment, saved: DAY_PLACES, search: SEARCH_PLACES });
  if (day) dayFigures('day', day, { warning: true });
  fieldsAndPlaces('day', join(SHOWCASE, 'day'));
});
for (const key of Object.keys(config.kinds)) {
  const dir = join(SHOWCASE, 'kinds', key);
  const set = `kinds/${key}`;
  if (!existsSync(dir)) { check(set, 'the set is there', false); continue; }
  guarded(set, () => {
    const s = checkSet(set, dir, { instant: config.kinds[key].testTime, saved: [CARRIES[key].place ?? 'denver-co'] });
    if (!s) return;
    if (CARRIES[key].day) { dayFigures(set, s, { warning: false }); fieldsAndPlaces(set, dir); }
    else kindFigures(set, key, s);
  });
}
const extra = existsSync(join(SHOWCASE, 'kinds')) ? readdirSync(join(SHOWCASE, 'kinds')).filter((k) => !(k in config.kinds)) : [];
check('kinds', 'no set under kinds/ that config/showcase.json does not name', extra.length === 0, extra.join(', '));
console.log(`${lines} checks, ${failed} failed`);
process.exit(failed === 0 ? 0 : 1);
