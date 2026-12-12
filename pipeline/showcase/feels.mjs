// What a station's report gives as "feels like" (kit/spec/DATA.md 163: the observation's heat index, else its wind
// chill): the weather service's two formulas, on the report's own temperature, wind and humidity. A kind's authored
// report had neither, so its page said the temperature again ("Feels like 15°" in a blizzard at 38 mph; TYPE's word
// of Dec 12, 2026, 12:47 AM MT). Every number here is the service's own, named.
import { cToF, kmhToMph, roundHalfUp, storedC } from './lib.mjs';

/** Wind chill (NWS, 2001): given at or under `maxF` with a wind over `overMph`. T and V in °F and mph. */
export const WIND_CHILL = { maxF: 50, overMph: 3, base: 35.74, temp: 0.6215, wind: 35.75, both: 0.4275, power: 0.16 };
/**
 * Heat index (NWS, Rothfusz 1990 with the service's two corrections): given at or over `minF`. The simple form first
 * (`simple`), averaged with the temperature; where that is `minF` or more, the full regression (`c`), less the dry
 * correction (humidity under `dry.rh` between `dry.f`) or plus the humid one (humidity over `humid.rh` between `humid.f`).
 */
export const HEAT_INDEX = {
  minF: 80,
  simple: { half: 0.5, add: 61, from: 68, slope: 1.2, rh: 0.094 },
  c: [-42.379, 2.04901523, 10.14333127, -0.22475541, -0.00683783, -0.05481717, 0.00122874, 0.00085282, -0.00000199],
  dry: { rh: 13, f: [80, 112], over: 4, span: 17, middle: 95 },
  humid: { rh: 85, f: [80, 87], over: 10, span: 5 },
};

/** Wind chill in whole °F, or null where the service gives none. */
export function windChillF(tempF, windMph) {
  const W = WIND_CHILL;
  if (tempF > W.maxF || windMph <= W.overMph) return null;
  const v = windMph ** W.power;
  return roundHalfUp(W.base + W.temp * tempF - W.wind * v + W.both * tempF * v);
}

/** Heat index in whole °F, or null where the service gives none. */
export function heatIndexF(tempF, humidity) {
  const H = HEAT_INDEX;
  if (tempF < H.minF) return null;
  const s = H.simple;
  const simple = (s.half * (tempF + s.add + (tempF - s.from) * s.slope + humidity * s.rh) + tempF) / 2;
  if (simple < H.minF) return roundHalfUp(simple);
  const [c1, c2, c3, c4, c5, c6, c7, c8, c9] = H.c;
  const T = tempF;
  const R = humidity;
  let hi = c1 + c2 * T + c3 * R + c4 * T * R + c5 * T * T + c6 * R * R + c7 * T * T * R + c8 * T * R * R + c9 * T * T * R * R;
  if (R < H.dry.rh && T >= H.dry.f[0] && T <= H.dry.f[1]) hi -= ((H.dry.rh - R) / H.dry.over) * Math.sqrt((H.dry.span - Math.abs(T - H.dry.middle)) / H.dry.span);
  else if (R > H.humid.rh && T >= H.humid.f[0] && T <= H.humid.f[1]) hi += ((R - H.humid.rh) / H.humid.over) * ((H.humid.f[1] - T) / H.humid.span);
  return roundHalfUp(hi);
}

/** The two fields of a report (stored °C at the middle of the shown degree), from its temperature (°C), wind (km/h) and humidity (%). */
export function feelsOf(tempC, windKmh, humidity) {
  const tempF = roundHalfUp(cToF(tempC));
  const chill = windChillF(tempF, kmhToMph(windKmh));
  const heat = heatIndexF(tempF, humidity);
  return { windChillC: chill === null ? null : storedC(chill), heatIndexC: heat === null ? null : storedC(heat) };
}
