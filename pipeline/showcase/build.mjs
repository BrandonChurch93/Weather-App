// Writes the authored showcase sets (DATA.md section 10): the showcase day and the 25 kinds.
// Each file is the shape of a real reply: the templates are the real replies kept in
// data/showcase/shapes/, and POINT and STATIONS are real replies recorded once
// (record-points.mjs). Run: node pipeline/showcase/build.mjs
import { mkdirSync, writeFileSync, copyFileSync, rmSync, existsSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import {
  ROOT, SHOWCASE, readJson, storedC, storedKmh, storedMetres, fToC, cToF, round2, dewPointC, humidityOf,
  offsetMinutes, utcIso, zIso, localIso, HOUR_MS, MINUTE_MS, hourBefore, lengthOf, compass16, compass8, mphToKmh, roundHalfUp,
} from './lib.mjs';
import { DAY, KINDS } from './sets.mjs';
import { feelsOf } from './feels.mjs';

const CONFIG = readJson(join(ROOT, 'config', 'showcase.json'));
const PLACES = readJson(join(ROOT, 'pipeline', 'showcase', 'places.json'));
const CELLS = readJson(join(ROOT, 'pipeline', 'showcase', 'cells.json'));
const T = Object.fromEntries(['obs', 'obslist', 'hourly', 'forecast', 'grid', 'alerts', 'alerts-active', 'fields-sky-aurora'].map((n) => [n, readJson(join(SHOWCASE, 'shapes', `${n}.json`))]));
const clone = (o) => JSON.parse(JSON.stringify(o));
const placeOf = (id) => PLACES.find((p) => p.id === id);

const HOURS_SENT = 156; // HOURLY periods in a reply (10.3)
const HOURS_AUTHORED = 192; // hours the model and GRID run to, so that FORECAST has its 14 periods
const PERIODS_SENT = 14; // FORECAST periods in a reply (10.3)
const OBS_MINUTE = 53; // stations report at 53 minutes past the hour (10.3)
const OBS_AT_LEAST_BEFORE_MIN = 5; // an observation is 5 to 50 minutes before the instant (10.2)
const HIGH_HOUR = 15; // local hour of the day's high in the authored curve
const LOW_HOUR = 5; // local hour of the night's low (3.4 reads the low at 5 AM)
const DAY_STARTS = 6; // FORECAST periods turn at 6 AM and 6 PM local
const NIGHT_STARTS = 18;
const BLEND_HOURS = 5; // hours over which the first hour's pinned value joins the curve
const GUST_OVER_MPH = 5; // a forecast gust stands this far over the hour's wind
const CALM_GUST_CAP_MPH = 15; // and no higher than this in a light wind, so rule 5 of 4.5 never holds (10.5)
const BLEND_BACK_HOURS = 3; // and the hours before it over which GRID's past joins it
const WEEKDAYS = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];

// What each NWS code reads as in a reply's own words, and what the sky holds under it.
const CODE = {
  skc: { day: 'Sunny', night: 'Clear', obs: 'Clear', sky: 5 },
  few: { day: 'Mostly Sunny', night: 'Mostly Clear', obs: 'Mostly Clear', sky: 20 },
  sct: { day: 'Partly Sunny', night: 'Partly Cloudy', obs: 'Partly Cloudy', sky: 45 },
  bkn: { day: 'Mostly Cloudy', night: 'Mostly Cloudy', obs: 'Mostly Cloudy', sky: 75 },
  ovc: { day: 'Cloudy', night: 'Cloudy', obs: 'Cloudy', sky: 95 },
  wind_few: { day: 'Sunny and Windy', night: 'Clear and Windy', obs: 'A Few Clouds and Windy', sky: 20 },
  rain: { day: 'Rain', night: 'Rain', obs: 'Rain', sky: 90, wx: 'rain' },
  rain_showers: { day: 'Rain Showers', night: 'Rain Showers', obs: 'Rain Showers', sky: 85, wx: 'rain_showers' },
  rain_showers_hi: { day: 'Chance Rain Showers', night: 'Chance Rain Showers', obs: 'Light Rain', sky: 70, wx: 'rain_showers' },
  tsra: { day: 'Showers And Thunderstorms', night: 'Showers And Thunderstorms', obs: 'Thunderstorm', sky: 95, wx: 'thunderstorms' },
  snow: { day: 'Snow', night: 'Snow', obs: 'Snow', sky: 100, wx: 'snow' },
  blizzard: { day: 'Blizzard', night: 'Blizzard', obs: 'Blizzard', sky: 100, wx: 'snow' },
  fzra: { day: 'Freezing Rain', night: 'Freezing Rain', obs: 'Freezing Rain', sky: 100, wx: 'freezing_rain' },
  fog: { day: 'Areas Of Fog', night: 'Areas Of Fog', obs: 'Fog/Mist', sky: 100, wx: 'fog' },
  haze: { day: 'Haze', night: 'Haze', obs: 'Haze', sky: 30, wx: 'haze' },
  smoke: { day: 'Areas Of Smoke', night: 'Areas Of Smoke', obs: 'Smoke', sky: 40, wx: 'smoke' },
  dust: { day: 'Blowing Dust', night: 'Blowing Dust', obs: 'Blowing Dust', sky: 40, wx: 'blowing_dust' },
  hurricane: { day: 'Hurricane Conditions', night: 'Hurricane Conditions', obs: 'Hurricane Conditions', sky: 100, wx: 'rain' },
};

function write(dir, path, value) {
  const full = join(dir, path);
  mkdirSync(dirname(full), { recursive: true });
  writeFileSync(full, `${JSON.stringify(value, null, 4)}\n`);
  return path;
}
const authored = (reply) => ({ authored: true, ...reply });
const q = (unitCode, value, qualityControl = 'V') => ({ unitCode, value, qualityControl: value === null ? 'Z' : qualityControl });

// The newest station report at least five minutes before the instant.
function obsTime(instant) {
  const t = hourBefore(instant).getTime() + OBS_MINUTE * MINUTE_MS;
  return new Date(t <= instant.getTime() - OBS_AT_LEAST_BEFORE_MIN * MINUTE_MS ? t : t - HOUR_MS);
}

function stationOf(setDir, placeId) {
  const list = readJson(join(setDir, 'stations', `${placeId}.json`));
  const f = list.features[0];
  return { id: f.properties.stationIdentifier, name: f.properties.name, elevation: f.properties.elevation, geometry: f.geometry };
}

// One OBS record. `o` holds shown values (°F, mph, miles) or stored ones where 10.x gives them.
function obsRecord(station, time, o, isDay) {
  const tempC = o.tempC ?? storedC(o.tempF);
  // A dew point section 10 does not give is set at the middle of its step, never above the temperature.
  const dewC = o.dewC ?? Math.min(tempC, storedC(Math.floor(cToF(dewPointC(tempC, o.humidity)) + 0.5)));
  const humidity = o.humidity ?? Math.round(humidityOf(tempC, dewC));
  const windKmh = o.windKmh ?? storedKmh(o.windMph);
  const gustKmh = o.gustKmh ?? (o.gustMph == null ? null : storedKmh(o.gustMph));
  const visibility = o.visibilityM ?? storedMetres(o.visibilityMi ?? 10);
  const pressure = o.pressurePa ?? 101320;
  const words = o.words ?? CODE[o.code].obs;
  const id = `https://api.weather.gov/stations/${station.id}/observations/${utcIso(time)}`;
  const kt = Math.round(windKmh / 1.852);
  const sm = Math.max(0, Math.round(visibility / 1609.344));
  const signed = (c) => `${c < 0 ? 'M' : ''}${String(Math.abs(Math.round(c))).padStart(2, '0')}`;
  const raw = `${station.id} ${String(time.getUTCDate()).padStart(2, '0')}${String(time.getUTCHours()).padStart(2, '0')}${String(time.getUTCMinutes()).padStart(2, '0')}Z ${String(o.windDeg).padStart(3, '0')}${String(kt).padStart(2, '0')}${gustKmh == null ? '' : `G${Math.round(gustKmh / 1.852)}`}KT ${sm >= 1 ? `${sm}SM` : '1/4SM'} ${signed(tempC)}/${signed(dewC)} A${Math.round((pressure / 3386.389) * 100)} RMK AO2`;
  return {
    id,
    type: 'Feature',
    geometry: station.geometry,
    properties: {
      '@id': id,
      '@type': 'wx:ObservationStation',
      elevation: station.elevation,
      station: `https://api.weather.gov/stations/${station.id}`,
      stationId: station.id,
      stationName: station.name,
      timestamp: utcIso(time),
      rawMessage: raw,
      textDescription: words,
      icon: `https://api.weather.gov/icons/land/${isDay ? 'day' : 'night'}/${o.code}${o.codePercent == null ? '' : `,${o.codePercent}`}?size=medium`,
      presentWeather: [],
      temperature: q('wmoUnit:degC', tempC),
      dewpoint: q('wmoUnit:degC', dewC),
      windDirection: q('wmoUnit:degree_(angle)', o.windDeg),
      windSpeed: q('wmoUnit:km_h-1', windKmh),
      windGust: q('wmoUnit:km_h-1', gustKmh, 'S'),
      barometricPressure: q('wmoUnit:Pa', pressure),
      seaLevelPressure: q('wmoUnit:Pa', o.seaLevelPa === undefined ? pressure : o.seaLevelPa),
      visibility: q('wmoUnit:m', visibility, 'C'),
      maxTemperatureLast24Hours: { unitCode: 'wmoUnit:degC', value: null },
      minTemperatureLast24Hours: { unitCode: 'wmoUnit:degC', value: null },
      precipitationLastHour: q('wmoUnit:mm', o.rainLastHourMm ?? null, 'C'),
      precipitationLast3Hours: q('wmoUnit:mm', null),
      precipitationLast6Hours: q('wmoUnit:mm', null),
      relativeHumidity: q('wmoUnit:percent', humidity),
      windChill: q('wmoUnit:degC', o.windChillC ?? null),
      heatIndex: q('wmoUnit:degC', o.heatIndexC ?? null),
      cloudLayers: [],
    },
  };
}

// The hour model of one place in one set: every hour from the start of GRID to the last
// HOURLY period, from a plan of days (high, the low of the night that follows, codes).
function hours(spec, instant, offMin) {
  const h0 = hourBefore(instant);
  const local = (t) => new Date(t.getTime() + offMin * MINUTE_MS);
  const midnight0 = Date.UTC(local(instant).getUTCFullYear(), local(instant).getUTCMonth(), local(instant).getUTCDate()) - offMin * MINUTE_MS;
  const lh0 = local(h0).getUTCHours();
  // GRID starts at 7 AM of the local day, or at 7 PM of the evening before when it is morning,
  // so the entries that hold local noon and the coming 5 AM are both in the reply (3.4).
  const gridStart = new Date(midnight0 + (lh0 >= 12 ? 7 : -5) * HOUR_MS);
  const plan = (d) => spec.plan[Math.max(0, Math.min(spec.plan.length - 1, d))];
  const anchor = (i) => {
    // even i: the high of day i/2 at HIGH_HOUR; odd i: the low of the night after day (i-1)/2.
    const d = Math.floor(i / 2);
    if (i % 2 === 0) return { at: d * 24 + HIGH_HOUR, f: d < 0 ? plan(0).high : plan(d).high };
    return { at: (d + 1) * 24 + LOW_HOUR, f: d < 0 ? spec.lowBefore ?? plan(0).low : plan(d).low };
  };
  const curve = (x) => {
    let i = Math.floor((x - HIGH_HOUR) / 24) * 2;
    while (anchor(i + 1).at <= x) i += 1;
    const a = anchor(i);
    const b = anchor(i + 1);
    return a.f + ((b.f - a.f) * (1 - Math.cos((Math.PI * (x - a.at)) / (b.at - a.at)))) / 2;
  };
  const x0 = (h0.getTime() - midnight0) / HOUR_MS;
  const pinned = spec.table?.[0]?.tempF ?? spec.nowF;
  const delta0 = pinned - curve(x0);
  const out = [];
  const first = Math.round((gridStart.getTime() - h0.getTime()) / HOUR_MS);
  for (let k = first; k < HOURS_AUTHORED; k += 1) {
    const t = new Date(h0.getTime() + k * HOUR_MS);
    const x = x0 + k;
    const lh = ((Math.floor(x) % 24) + 24) % 24;
    const isDayPeriod = lh >= DAY_STARTS && lh < NIGHT_STARTS;
    const d = Math.floor(x / 24) - (lh < DAY_STARTS ? 1 : 0); // the day whose plan rules this hour
    const p = plan(d);
    const row = k >= 0 ? spec.table?.[k] : undefined;
    const lastRow = spec.table ? spec.table.length - 1 : 0;
    const tail = spec.table ? spec.table[lastRow].tempF - curve(x0 + lastRow) : delta0;
    const reach = k < 0 ? -k : k - lastRow;
    const blend = (k < 0 ? delta0 : tail) * Math.max(0, 1 - reach / (k < 0 ? BLEND_BACK_HOURS : BLEND_HOURS));
    let tempF = row?.tempF ?? Math.round(curve(x) + blend);
    if (!row) {
      const cap = d < 0 ? plan(0).high : p.high;
      const floor = d < 0 ? spec.lowBefore ?? plan(0).low : p.low;
      if (isDayPeriod) tempF = Math.min(tempF, cap);
      else tempF = Math.max(tempF, floor);
    }
    const inWindow = !p.window || (lh >= p.window[0] && lh < p.window[1]);
    const part = isDayPeriod ? { code: inWindow ? p.code : p.otherCode ?? 'sct', pop: inWindow ? p.pop ?? 0 : Math.min(p.pop ?? 0, 15) } : { code: p.nightCode ?? p.code, pop: p.nightPop ?? p.pop ?? 0 };
    const code = row?.code ?? (k < 0 ? spec.codeBefore ?? part.code : part.code);
    const pop = row?.pop ?? (k < 0 ? spec.popBefore ?? part.pop : part.pop);
    const dry = !CODE[code].wx || ['haze', 'smoke', 'blowing_dust'].includes(CODE[code].wx);
    const share = Math.max(0, Math.min(1, (tempF - p.low) / Math.max(1, p.high - p.low)));
    const [humid, arid] = spec.humidity ?? (dry ? [74, 24] : [94, 72]);
    const humidity = row?.humidity ?? Math.round(humid - (humid - arid) * share);
    const breeze = spec.windMph ?? 4 + Math.round(5 * Math.max(0, Math.sin((Math.PI * (lh - 8)) / 14)));
    const windMph = row?.windMph ?? breeze;
    const gustMph = row?.gustMph ?? spec.gustMph ?? (windMph <= CALM_GUST_CAP_MPH - GUST_OVER_MPH ? windMph + GUST_OVER_MPH : windMph <= CALM_GUST_CAP_MPH ? CALM_GUST_CAP_MPH : windMph + 2 * GUST_OVER_MPH);
    out.push({
      k, t, lh, isDayPeriod, d, tempF, code, pop, humidity, windMph, gustMph,
      windDeg: row?.windDeg ?? spec.windDeg ?? 270,
      sky: row?.sky ?? (k === 0 && spec.skyNow != null ? spec.skyNow : spec.sky ?? CODE[code].sky),
      feelsF: row?.feelsF ?? tempF,
      wx: row?.wx,
      intensity: row?.intensity ?? spec.intensity ?? (CODE[code].wx && !dry && CODE[code].wx !== 'fog' ? 'moderate' : null),
      coverage: row?.coverage ?? (pop >= 55 ? 'likely' : pop >= 25 ? 'chance' : 'slight_chance'),
    });
  }
  // THE JOIN AT NOW (the lead's D1742 of Dec 14, 2026). The charts' first column is the station's reading and the columns
  // after it are these hours, so a place whose hours start away from its reading draws a step no weather made (Seattle
  // read 96 percent in fog above hours that began at 80). Where a place names `humidityJoin`, the hours from now run
  // straight from the reading (`humidityNow`, never changed) to the day's own curve at that hour, and follow the curve after.
  if (spec.humidityJoin !== undefined && spec.humidityNow !== undefined) {
    const since = (instant.getTime() - h0.getTime()) / HOUR_MS;
    const meet = out.find((h) => h.k === spec.humidityJoin).humidity;
    for (const h of out) {
      if (h.k < 0 || h.k >= spec.humidityJoin) continue;
      h.humidity = Math.round(spec.humidityNow + ((meet - spec.humidityNow) * Math.max(0, h.k - since)) / (spec.humidityJoin - since));
    }
  }
  return { list: out, h0, gridStart, offMin };
}

function head(template, cell, kind) {
  const out = { '@context': template['@context'] };
  if (kind === 'grid') out.id = cell.address;
  out.type = 'Feature';
  out.geometry = cell.geometry;
  return out;
}

function hourlyFile(model, cell, instant) {
  const t = T.hourly;
  const periods = model.list.filter((h) => h.k >= 0 && h.k < HOURS_SENT).map((h, i) => ({
    number: i + 1,
    name: '',
    startTime: localIso(h.t, model.offMin),
    endTime: localIso(new Date(h.t.getTime() + HOUR_MS), model.offMin),
    isDaytime: h.isDayPeriod,
    temperature: h.tempF,
    temperatureUnit: 'F',
    temperatureTrend: null,
    probabilityOfPrecipitation: { unitCode: 'wmoUnit:percent', value: h.pop },
    dewpoint: { unitCode: 'wmoUnit:degC', value: round2(dewPointC(fToC(h.tempF), h.humidity)) },
    relativeHumidity: { unitCode: 'wmoUnit:percent', value: h.humidity },
    windSpeed: `${h.windMph} mph`,
    windDirection: compass16(h.windDeg),
    icon: `https://api.weather.gov/icons/land/${h.isDayPeriod ? 'day' : 'night'}/${h.code}${wet(h.code) && h.pop >= 20 ? `,${h.pop}` : ''}?size=small`,
    shortForecast: CODE[h.code][h.isDayPeriod ? 'day' : 'night'],
    detailedForecast: '',
  }));
  return authored({
    ...head(t, cell),
    properties: {
      units: 'us',
      forecastGenerator: 'HourlyForecastGenerator',
      generatedAt: utcIso(new Date(instant.getTime() - 2 * MINUTE_MS)),
      updateTime: utcIso(new Date(model.h0.getTime() - 25 * MINUTE_MS)),
      validTimes: `${utcIso(model.gridStart)}/${lengthOf(model.list.length)}`,
      elevation: cell.elevation,
      periods,
    },
  });
}
const wet = (code) => ['rain', 'rain_showers', 'rain_showers_hi', 'tsra', 'snow', 'blizzard', 'fzra', 'hurricane'].includes(code);

function forecastFile(model, cell, instant, spec) {
  const list = model.list.filter((h) => h.k >= 0);
  const periods = [];
  let i = 0;
  while (periods.length < PERIODS_SENT) {
    const firstHour = list[i];
    let j = i;
    while (j < list.length && list[j].isDayPeriod === firstHour.isDayPeriod && (j === i || (list[j].lh !== DAY_STARTS && list[j].lh !== NIGHT_STARTS))) j += 1;
    const part = list.slice(i, j);
    const start = firstHour.t;
    const end = new Date(part[part.length - 1].t.getTime() + HOUR_MS);
    const p = spec.plan[Math.max(0, Math.min(spec.plan.length - 1, firstHour.d))];
    const isDay = firstHour.isDayPeriod;
    const weekday = WEEKDAYS[new Date(start.getTime() + model.offMin * MINUTE_MS).getUTCDay()];
    let name;
    if (periods.length === 0) name = isDay ? (firstHour.lh < 12 ? 'Today' : 'This Afternoon') : firstHour.lh < DAY_STARTS ? 'Overnight' : 'Tonight';
    else if (periods.length === 1 && !isDay) name = 'Tonight';
    else name = isDay ? weekday : `${weekday} Night`;
    const code = isDay ? p.code : p.nightCode ?? p.code;
    const pop = isDay ? p.pop ?? 0 : p.nightPop ?? p.pop ?? 0;
    const temperature = isDay ? p.high : firstHour.d < 0 ? spec.lowBefore ?? p.low : p.low;
    const winds = part.map((h) => h.windMph);
    const lo = Math.min(...winds);
    const hi = Math.max(...winds);
    const words = CODE[code][isDay ? 'day' : 'night'];
    periods.push({
      number: periods.length + 1,
      name,
      startTime: localIso(start, model.offMin),
      endTime: localIso(end, model.offMin),
      isDaytime: isDay,
      temperature,
      temperatureUnit: 'F',
      temperatureTrend: null,
      probabilityOfPrecipitation: { unitCode: 'wmoUnit:percent', value: pop },
      windSpeed: lo === hi ? `${hi} mph` : `${lo} to ${hi} mph`,
      windDirection: compass8(part[0].windDeg),
      icon: `https://api.weather.gov/icons/land/${isDay ? 'day' : 'night'}/${code}${wet(code) && pop >= 20 ? `,${pop}` : ''}?size=medium`,
      shortForecast: words,
      detailedForecast: `${words}, with a ${isDay ? 'high near' : 'low around'} ${temperature}. ${compass8(part[0].windDeg) === 'W' ? 'West' : 'Light'} wind ${lo === hi ? `around ${hi}` : `${lo} to ${hi}`} mph.${wet(code) && pop >= 20 ? ` Chance of precipitation is ${pop}%.` : ''}`,
    });
    i = j;
  }
  return authored({
    ...head(T.forecast, cell),
    properties: {
      units: 'us',
      forecastGenerator: 'BaselineForecastGenerator',
      generatedAt: utcIso(new Date(instant.getTime() - 2 * MINUTE_MS)),
      updateTime: utcIso(new Date(model.h0.getTime() - 25 * MINUTE_MS)),
      validTimes: `${utcIso(model.gridStart)}/${lengthOf(model.list.length)}`,
      elevation: cell.elevation,
      periods,
    },
  });
}

function gridFile(model, cell, spec, point) {
  const t = T.grid.properties;
  const each = (uom, f) => {
    // Equal neighbours are sent as one entry with a longer span, as a real reply sends them.
    const values = [];
    let run = null;
    for (const h of model.list) {
      const value = f(h);
      if (run && run.value === value && typeof value !== 'object') run.hours += 1;
      else { run = { t: h.t, value, hours: 1 }; values.push(run); }
    }
    return { ...(uom ? { uom } : {}), values: values.map((r) => ({ validTime: `${utcIso(r.t)}/${lengthOf(r.hours)}`, value: r.value })) };
  };
  const whole = (uom, value) => ({ ...(uom ? { uom } : {}), values: [{ validTime: `${utcIso(model.gridStart)}/${lengthOf(model.list.length)}`, value }] });
  const noWeather = { coverage: null, weather: null, intensity: null, visibility: { unitCode: 'wmoUnit:km', value: null }, attributes: [] };
  // The spans of the days and nights, as GRID sends them: 7 AM for 13 hours, 7 PM for 14.
  const extremes = (isMax) => {
    const values = [];
    const startHour = isMax ? 7 : 19;
    const length = isMax ? 13 : 14;
    for (let d = -1; d < 8; d += 1) {
      const from = model.midnight0 + (d * 24 + startHour) * HOUR_MS;
      const to = from + length * HOUR_MS;
      const first = model.gridStart.getTime();
      const last = model.list[model.list.length - 1].t.getTime() + HOUR_MS;
      if (to <= first || from >= last) continue;
      const f = Math.max(from, first);
      const plan = spec.plan[Math.max(0, Math.min(spec.plan.length - 1, d))];
      const shown = isMax ? (d < 0 ? spec.plan[0].high : plan.high) : d < 0 ? spec.lowBefore ?? spec.plan[0].low : plan.low;
      const stored = isMax ? (d === 0 ? spec.highC : undefined) : (d < 0 && spec.lowBeforeC !== undefined ? spec.lowBeforeC : d === 0 ? spec.lowC : undefined);
      values.push({ validTime: `${utcIso(new Date(f))}/${lengthOf(Math.round((Math.min(to, last) - f) / HOUR_MS))}`, value: stored ?? storedC(shown) });
    }
    return { uom: 'wmoUnit:degC', values };
  };
  const props = {};
  for (const key of Object.keys(t)) props[key] = clone(t[key]);
  Object.assign(props, {
    '@id': cell.address,
    updateTime: utcIso(new Date(model.h0.getTime() - 25 * MINUTE_MS)),
    validTimes: `${utcIso(model.gridStart)}/${lengthOf(model.list.length)}`,
    elevation: cell.elevation,
    forecastOffice: `https://api.weather.gov/offices/${point.gridId}`,
    gridId: point.gridId,
    gridX: point.gridX,
    gridY: point.gridY,
    temperature: each('wmoUnit:degC', (h) => fToC(h.tempF)),
    dewpoint: each('wmoUnit:degC', (h) => Math.min(round2(dewPointC(fToC(h.tempF), h.humidity)), Math.floor(fToC(h.tempF) * 100) / 100)),
    maxTemperature: extremes(true),
    minTemperature: extremes(false),
    relativeHumidity: each('wmoUnit:percent', (h) => h.humidity),
    apparentTemperature: each('wmoUnit:degC', (h) => (h.k === 0 && spec.feelsNowC !== undefined ? spec.feelsNowC : h.feelsF === h.tempF ? fToC(h.tempF) : storedC(h.feelsF))),
    heatIndex: whole('wmoUnit:degC', null),
    windChill: each('wmoUnit:degC', (h) => (h.tempF <= 50 ? fToC(h.feelsF) : null)),
    skyCover: each('wmoUnit:percent', (h) => h.sky),
    windDirection: each('wmoUnit:degree_(angle)', (h) => h.windDeg),
    windSpeed: each('wmoUnit:km_h-1', (h) => (h.k === 0 && spec.windNowKmh !== undefined ? spec.windNowKmh : storedKmh(h.windMph))),
    windGust: each('wmoUnit:km_h-1', (h) => (h.k === 0 && spec.gustNowKmh !== undefined ? spec.gustNowKmh : storedKmh(h.gustMph))),
    weather: (() => {
      const values = [];
      let run = null;
      for (const h of model.list) {
        const hazy = ['fog', 'haze', 'smoke', 'blowing_dust'].includes(CODE[h.code].wx);
        const value = h.wx === null || !(hazy || (CODE[h.code].wx && h.pop >= 20)) ? noWeather : { coverage: hazy ? 'areas' : h.coverage, weather: h.wx ?? CODE[h.code].wx, intensity: h.intensity, visibility: { unitCode: 'wmoUnit:km', value: null }, attributes: [] };
        const text = JSON.stringify(value);
        if (run && run.text === text) run.hours += 1;
        else { run = { t: h.t, value, text, hours: 1 }; values.push(run); }
      }
      return { values: values.map((r) => ({ validTime: `${utcIso(r.t)}/${lengthOf(r.hours)}`, value: [r.value] })) };
    })(),
    hazards: whole(null, []),
    heatRisk: whole(null, 0),
    probabilityOfPrecipitation: each('wmoUnit:percent', (h) => h.pop),
    quantitativePrecipitation: each('wmoUnit:mm', (h) => (wet(h.code) && h.pop >= 20 ? round2((h.pop / 100) * (spec.rainMmPerHour ?? 1)) : 0)),
    iceAccumulation: each('wmoUnit:mm', (h) => (h.code === 'fzra' ? 0.5 : 0)),
    snowfallAmount: each('wmoUnit:mm', (h) => (h.code === 'snow' || h.code === 'blizzard' ? 12.7 : 0)),
    snowLevel: each('wmoUnit:m', (h) => (h.tempF < 40 ? 1200 : 4267.2)),
    transportWindSpeed: each('wmoUnit:km_h-1', (h) => round2(mphToKmh(h.windMph * 1.5))),
    transportWindDirection: each('wmoUnit:degree_(angle)', (h) => h.windDeg),
    mixingHeight: each('wmoUnit:m', (h) => Math.round(300 + 2200 * Math.max(0, Math.sin((Math.PI * (h.lh - 7)) / 13)))),
    probabilityOfThunder: each(null, (h) => (h.code === 'tsra' ? Math.max(h.pop, 30) : 0)),
  });
  return authored({ ...head(T.grid, cell, 'grid'), properties: props });
}

function alertFeature(a) {
  const f = clone(T.alerts.features.find((x) => x.properties.messageType === 'Alert' && x.properties.parameters.maxHailSize));
  const urn = `urn:oid:2.49.0.1.840.0.${createHash('sha1').update(a.vtec).digest('hex')}.001.1`;
  f.id = `https://api.weather.gov/alerts/${urn}`;
  f.geometry = { type: 'Polygon', coordinates: [a.ring] };
  const parameters = {
    AWIPSidentifier: [a.awips],
    WMOidentifier: [a.wmo],
    eventMotionDescription: [a.motion],
    ...a.parameters,
    BLOCKCHANNEL: ['EAS', 'NWEM', 'CMAS'],
    'EAS-ORG': ['WXR'],
    VTEC: [a.vtec],
    eventEndingTime: [a.ends],
  };
  Object.assign(f.properties, {
    '@id': f.id, id: urn, areaDesc: a.areaDesc,
    geocode: { SAME: a.same, UGC: a.ugc },
    affectedZones: a.ugc.map((u) => `https://api.weather.gov/zones/county/${u}`),
    references: [],
    sent: a.sent, effective: a.sent, onset: a.sent, expires: a.ends, ends: a.ends,
    status: 'Actual', messageType: 'Alert', category: 'Met', severity: a.severity, certainty: 'Observed', urgency: 'Immediate',
    event: a.event, senderName: a.senderName, headline: a.headline, description: a.description, instruction: a.instruction,
    response: 'Shelter', note: null, parameters,
    eventCode: { SAME: [a.eventSame], NationalWeatherService: [a.eventNws] },
  });
  return f;
}
function alertsFile(features, instant) {
  return authored({ ...clone(T['alerts-active']), features: features.map(alertFeature), updated: utcIso(new Date(instant.getTime() - 2 * MINUTE_MS)) });
}

function auroraFile(instant, valueAt) {
  const t = clone(T['fields-sky-aurora']);
  const observation = new Date(Math.floor((instant.getTime() - 5 * MINUTE_MS) / (10 * MINUTE_MS)) * 10 * MINUTE_MS);
  const values = [];
  for (let r = 0; r < t.rows; r += 1) for (let c = 0; c < t.columns; c += 1) values.push(valueAt(t.north - r, t.west + c));
  return authored({ ...t, observation: zIso(observation), forecast: zIso(new Date(observation.getTime() + 48 * MINUTE_MS)), values });
}

export function listFiles(dir) {
  return readdirSync(dir, { recursive: true, withFileTypes: true }).filter((e) => e.isFile()).map((e) => join(e.parentPath, e.name).slice(dir.length + 1).split('\\').join('/')).filter((p) => p !== 'manifest.json').sort();
}

function buildSet(dir, set) {
  const instant = new Date(set.instant);
  const files = [];
  const day = join(SHOWCASE, 'day');
  for (const entry of set.places) {
    const place = placeOf(entry.id);
    const offMin = offsetMinutes(place.zone, instant);
    // POINT and STATIONS: the real replies, copied byte for byte from where they were recorded.
    for (const family of ['points', 'stations']) {
      const from = join(place.kindOnly ? join(SHOWCASE, 'kinds', place.kindOnly) : day, family, `${place.id}.json`);
      const to = join(dir, family, `${place.id}.json`);
      if (from !== to) { mkdirSync(dirname(to), { recursive: true }); copyFileSync(from, to); }
      files.push(`${family}/${place.id}.json`);
    }
    const station = stationOf(dir, place.id);
    const point = readJson(join(dir, 'points', `${place.id}.json`)).properties;
    const when = obsTime(instant);
    let model = null;
    if (entry.forecast) {
      if (entry.forecast.humidityJoin !== undefined) entry.forecast.humidityNow = entry.obs.humidity;
      model = hours(entry.forecast, instant, offMin);
      const local = new Date(instant.getTime() + offMin * MINUTE_MS);
      model.midnight0 = Date.UTC(local.getUTCFullYear(), local.getUTCMonth(), local.getUTCDate()) - offMin * MINUTE_MS;
    }
    const obs = { ...entry.obs };
    if (entry.forecast && entry.forecast.windNowKmh === undefined) entry.forecast.windNowKmh = obs.windKmh ?? storedKmh(obs.windMph);
    if (obs.humidity === undefined && obs.dewC === undefined) obs.humidity = model.list.find((h) => h.k === 0).humidity;
    // A kind's report gives the feels like the service would (feels.mjs); the day's own report keeps what section 10 gives it.
    if (entry.feels) Object.assign(obs, feelsOf(obs.tempC ?? storedC(obs.tempF), obs.windKmh ?? storedKmh(obs.windMph), obs.humidity ?? humidityOf(obs.tempC ?? storedC(obs.tempF), obs.dewC)));
    files.push(write(dir, `obs/${station.id}.json`, authored({ '@context': T.obs['@context'], ...obsRecord(station, when, obs, entry.obsIsDay) })));
    if (entry.obslist) {
      const features = entry.obslist.map((o, i) => obsRecord(station, new Date(when.getTime() - i * HOUR_MS), { ...obs, ...o }, entry.obsIsDay));
      const last = utcIso(new Date(when.getTime() - (entry.obslist.length - 1) * HOUR_MS));
      files.push(write(dir, `obslist/${station.id}.json`, authored({ '@context': T.obslist['@context'], type: 'FeatureCollection', features, pagination: { next: `https://api.weather.gov/stations/${station.id}/observations?cursor=${Buffer.from(JSON.stringify({ s: last })).toString('base64').replace(/=+$/, '')}` } })));
    }
    if (model) {
      const cell = CELLS[place.id];
      files.push(write(dir, `hourly/${place.id}.json`, hourlyFile(model, cell, instant)));
      files.push(write(dir, `forecast/${place.id}.json`, forecastFile(model, cell, instant, entry.forecast)));
      files.push(write(dir, `grid/${place.id}.json`, gridFile(model, cell, entry.forecast, point)));
    }
  }
  files.push(write(dir, 'alerts.json', alertsFile(set.alerts ?? [], instant)));
  files.push(write(dir, 'fields/sky/aurora.json', auroraFile(instant, set.aurora ?? (() => 0))));
  // The height of the ground where the place's row gives one (kit/spec/DATA.md 5.2, D16: Denver's 1,609 m), so a new bake keeps it.
  const listed = (id) => { const p = placeOf(id); return { id: p.id, name: p.name, state: p.state, latitude: p.latitude, longitude: p.longitude, ...(typeof p.elevationM === 'number' ? { elevationM: p.elevationM } : {}) }; };
  write(dir, 'manifest.json', {
    authored: true,
    name: set.name,
    instant: zIso(instant),
    currentPlace: set.places[0].id,
    savedPlaces: set.places.filter((e) => e.forecast).map((e) => e.id),
    places: set.places.map((e, order) => ({ ...listed(e.id), order, saved: Boolean(e.forecast) })),
    says: 'Authored. Not real weather (DATA.md 10.1). POINT and STATIONS are real replies, kept unchanged; the sun and the moon are computed.',
    files: listFiles(dir),
  });
}

const only = process.argv[2];
if (!only || only === 'day') buildSet(join(SHOWCASE, 'day'), DAY(CONFIG));
for (const [key, set] of Object.entries(KINDS(CONFIG))) {
  if (only && only !== 'kinds' && only !== key) continue;
  const dir = join(SHOWCASE, 'kinds', key);
  for (const family of ['obs', 'obslist', 'hourly', 'forecast', 'grid']) if (existsSync(join(dir, family))) rmSync(join(dir, family), { recursive: true });
  buildSet(dir, set);
}
console.log('showcase sets written');
