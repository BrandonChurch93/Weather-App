// A station record's own report, read when the source left the record's values empty.
//
// SEEN Dec 12, 2026, 2:10 to 2:58 AM MT at api.weather.gov: every record of Honolulu (PHNL), San Juan (TJSJ), Saint
// Thomas (TIST) and Aguadilla (TJBQ) came with `temperature`, `dewpoint`, wind, pressure and humidity null (quality
// "Z") for ten hours and more, each beside a `rawMessage` that holds them: "PHNL 120853Z 09010KT 10SM FEW024 23/18
// A3008 RMK AO2 SLP184 T02280183". The records the mainland's stations send every five minutes hold their values and
// no message. So in Honolulu the readings were hidden or old, and in San Juan they came from Ponce, 45 miles off.
//
// The message is the same record of the same station at the same minute, not a second source: where a value of the
// record is null it is read here, in the source's own units, and the station ladder (kit/spec/DATA.md 3.2) goes on as
// it does. A value the record gives is never replaced. A message of another minute than the record's is not read.
import type { Quantity } from './units';

export interface MetarValues {
  temperature: Quantity | null;
  dewpoint: Quantity | null;
  windDirection: Quantity | null;
  windSpeed: Quantity | null;
  windGust: Quantity | null;
  barometricPressure: Quantity | null;
  seaLevelPressure: Quantity | null;
}

const KT_TO_KMH = 1.852;
const INHG_TO_PA = 3386.389;
const C = 'wmoUnit:degC';
const KMH = 'wmoUnit:km_h-1';
const PA = 'wmoUnit:Pa';
const ANGLE = 'wmoUnit:degree_(angle)';
const whole = (word: string): number => (word.startsWith('M') ? -Number(word.slice(1)) : Number(word));

/**
 * The values of a METAR or SPECI as text, or null when it is not one of the record's own minute.
 * `timeMs` is the record's time: the message's day, hour and minute group must be that minute's.
 */
export function readMetar(message: string, timeMs: number): MetarValues | null {
  const words = message.trim().split(/\s+/);
  const at = new Date(timeMs);
  const two = (n: number): string => String(100 + n).slice(1);
  const stamp = `${two(at.getUTCDate())}${two(at.getUTCHours())}${two(at.getUTCMinutes())}Z`;
  const start = words.indexOf(stamp);
  if (start < 0) return null;
  const out: MetarValues = { temperature: null, dewpoint: null, windDirection: null, windSpeed: null, windGust: null, barometricPressure: null, seaLevelPressure: null };
  let remarks = false;
  // One report only: some records hold the message twice over, the second begun by a second time group.
  for (const word of words.slice(start + 1)) {
    if (word === stamp) break;
    if (word === 'RMK') {
      remarks = true;
      continue;
    }
    if (!remarks) {
      const wind = /^(\d{3}|VRB)(\d{2,3})(?:G(\d{2,3}))?KT$/.exec(word);
      if (wind && out.windSpeed === null) {
        out.windSpeed = { value: Number(wind[2]) * KT_TO_KMH, unit: KMH };
        if (wind[1] !== 'VRB') out.windDirection = { value: Number(wind[1]), unit: ANGLE };
        if (wind[3] !== undefined) out.windGust = { value: Number(wind[3]) * KT_TO_KMH, unit: KMH };
        continue;
      }
      const air = /^(M?\d{2})\/(M?\d{2})?$/.exec(word);
      if (air && out.temperature === null) {
        out.temperature = { value: whole(air[1]!), unit: C };
        if (air[2] !== undefined) out.dewpoint = { value: whole(air[2]), unit: C };
        continue;
      }
      const inches = /^A(\d{4})$/.exec(word);
      if (inches && out.barometricPressure === null) out.barometricPressure = { value: (Number(inches[1]) / 100) * INHG_TO_PA, unit: PA };
      const hectos = /^Q(\d{4})$/.exec(word);
      if (hectos && out.barometricPressure === null) out.barometricPressure = { value: Number(hectos[1]) * 100, unit: PA };
      continue;
    }
    // Remarks: the pair to a tenth of a degree, and the pressure at sea level to a tenth of a hectopascal.
    const tenths = /^T([01])(\d{3})(?:([01])(\d{3}))?$/.exec(word);
    if (tenths) {
      out.temperature = { value: (tenths[1] === '1' ? -1 : 1) * (Number(tenths[2]) / 10), unit: C };
      if (tenths[4] !== undefined) out.dewpoint = { value: (tenths[3] === '1' ? -1 : 1) * (Number(tenths[4]) / 10), unit: C };
      continue;
    }
    const sea = /^SLP(\d{3})$/.exec(word);
    if (sea) {
      const n = Number(sea[1]) / 10;
      out.seaLevelPressure = { value: (n >= 50 ? 900 + n : 1000 + n) * 100, unit: PA };
    }
  }
  return out;
}

/** Humidity from the pair, by the source's own rule (the Magnus form; MEASURED on TJPS, 26 and -35 give its 0.93867769). */
export function humidityOf(temperature: Quantity | null, dewpoint: Quantity | null): Quantity | null {
  if (!temperature || !dewpoint || temperature.unit !== C || dewpoint.unit !== C) return null;
  const vapour = (c: number): number => Math.exp((17.625 * c) / (243.04 + c));
  const value = (100 * vapour(dewpoint.value)) / vapour(temperature.value);
  return Number.isFinite(value) ? { value: Math.min(100, value), unit: 'wmoUnit:percent' } : null;
}

// THE INDEXES OF A RECORD READ FROM ITS REPORT. A record whose values are null beside its report carries no wind
// chill and no heat index either, so "Feels like" fell to the forecast or was hidden (row 606) where the record's own
// temperature and wind say it plainly: SEEN from the sources, Dec 13, 2026, 12:08 PM MT, Denver read from Buckley's
// report, 31° in a wind of 12 mph, with no feels like, and Rafael Hernandez, Puerto Rico, 86° at 70% with none. The
// two below are the source's own rules, MEASURED on its decoded records that day (tests/fixtures/feels-report.json):
// wind chill on 3,591 records with a temperature and a wind, present exactly where the temperature is under 50 °F
// and the wind over 3 mph, 691 values equal to under 0.01 °F; heat index on 901 records, present exactly over 70 °F,
// equal to under 0.001 °F. They are worked for a record read from its report and for no other: a decoded record
// that carries no index has none.
const fahrenheitOf = (c: number): number => (c * 9) / 5 + 32;
const celsius = (f: number): Quantity | null => (Number.isFinite(f) ? { value: ((f - 32) * 5) / 9, unit: C } : null);
const KMH_A_MPH = 1.609344;
/** The source's wind chill: under 50 °F in a wind over 3 mph, else none. */
export function windChillOf(temperature: Quantity | null, windSpeed: Quantity | null): Quantity | null {
  if (!temperature || !windSpeed || temperature.unit !== C || windSpeed.unit !== KMH) return null;
  const t = fahrenheitOf(temperature.value);
  const mph = windSpeed.value / KMH_A_MPH;
  if (!(t < 50) || !(mph > 3)) return null;
  const power = mph ** 0.16;
  return celsius(35.74 + 0.6215 * t - 35.75 * power + 0.4275 * t * power);
}
/**
 * The source's heat index: over 70 °F, the short form; where the short form reaches 80 °F the long form, lowered in
 * very dry air (humidity under 13% from 80 to 112 °F). MEASURED: the source does not raise it in very damp air.
 */
export function heatIndexOf(temperature: Quantity | null, humidity: Quantity | null): Quantity | null {
  if (!temperature || !humidity || temperature.unit !== C) return null;
  const t = fahrenheitOf(temperature.value);
  const rh = humidity.value;
  if (!(t > 70) || !(rh >= 0 && rh <= 100)) return null;
  const short = 0.5 * (t + 61 + (t - 68) * 1.2 + rh * 0.094);
  if (short < 80) return celsius(short);
  const long =
    -42.379 + 2.04901523 * t + 10.14333127 * rh - 0.22475541 * t * rh - 0.00683783 * t * t - 0.05481717 * rh * rh +
    0.00122874 * t * t * rh + 0.00085282 * t * rh * rh - 0.00000199 * t * t * rh * rh;
  const dry = rh < 13 && t >= 80 && t <= 112 ? ((13 - rh) / 4) * Math.sqrt((17 - Math.abs(t - 95)) / 17) : 0;
  return celsius(long - dry);
}
