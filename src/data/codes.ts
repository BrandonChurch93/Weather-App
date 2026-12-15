// From forecast codes to icons, kinds and words (kit/spec/DATA.md section 4).
// The code is read out of the icon address; the picture is never loaded.
// The condition words are the closed list of the copy table (row 60).
import { copy } from '../ui/copy';

const word = copy.conditionWord;

export type Intensity = 'light' | 'moderate' | 'heavy';
export type Kind =
  | 'sunny' | 'partly_cloudy' | 'cloudy' | 'rain' | 'showers' | 'rainbow' | 'heavy_rain' | 'thunderstorm' | 'snow' | 'blizzard' | 'ice' | 'fog' | 'haze' | 'smoke' | 'dust' | 'windy' | 'hot' | 'cold' | 'tornado' | 'hurricane'
  | 'clear_night' | 'stars' | 'full_moon' | 'northern_lights' | 'partly_cloudy_night';

export interface CodePart {
  code: string;
  percent: number | null;
}
export interface IconAddress {
  /** The word "day" or "night" in the address. Not used to decide day or night (4.2); kept as the stand-in when no sun is to hand. */
  word: 'day' | 'night' | null;
  parts: CodePart[];
}
/** `https://api.weather.gov/icons/land/night/sct/snow,20?size=medium` gives night, [sct, snow 20]. */
export function parseIconAddress(address: string | null | undefined): IconAddress | null {
  if (!address) return null;
  const found = address.match(/\/icons\/[a-z]+\/(day|night)\/([^?]+)/);
  if (!found) return null;
  const parts: CodePart[] = [];
  for (const piece of found[2].split('/')) {
    const [code, percent] = piece.split(',');
    if (code) parts.push({ code, percent: percent !== undefined && percent !== '' && !Number.isNaN(Number(percent)) ? Number(percent) : null });
  }
  return parts.length > 0 ? { word: found[1] as 'day' | 'night', parts } : null;
}
/**
 * The part that speaks (4.1): the higher percent wins; on a tie, or when
 * neither has a percent, the second for an hour or a day and the first for now.
 */
export function chosenPart(icon: IconAddress, use: 'now' | 'hour'): CodePart {
  const [first, second] = icon.parts;
  if (!second) return first;
  const a = first.percent ?? 0;
  const b = second.percent ?? 0;
  if (a !== b) return a > b ? first : second;
  return use === 'now' ? first : second;
}

export interface Look {
  icon: string;
  kind: Kind;
  words: string;
  /** The short form of row 25 of the copy table, where there is one. */
  short: string;
}
/** What the moon rule needs at the instant (4.7). */
export interface MoonInput {
  altitudeDeg: number;
  litPercent: number;
}
export const MOON_DARK_UNDER = 2;
export const MOON_HALF_FROM = 35;
export const MOON_GIBBOUS_FROM = 65;
export const MOON_FULL_FROM = 97;
/** The moon rule (4.7, D14): at night with code `skc`. With no moon to hand the look is the plain clear night. */
export function moonRule(moon: MoonInput | null): { icon: string; kind: Kind } {
  if (!moon) return { icon: 'I06', kind: 'clear_night' };
  if (moon.altitudeDeg <= 0 || moon.litPercent < MOON_DARK_UNDER) return { icon: 'I07', kind: 'stars' };
  if (moon.litPercent < MOON_HALF_FROM) return { icon: 'I06', kind: 'clear_night' };
  if (moon.litPercent < MOON_GIBBOUS_FROM) return { icon: 'I37', kind: 'clear_night' };
  if (moon.litPercent < MOON_FULL_FROM) return { icon: 'I38', kind: 'clear_night' };
  return { icon: 'I39', kind: 'full_moon' };
}

const STORMS: string = copy.thunderstorms.short;
const look = (icon: string, kind: Kind, words: string, short: string = words): Look => ({ icon, kind, words, short });
export const SKY_CODES = ['skc', 'few', 'sct', 'bkn', 'ovc'];
/** The 34 codes of 4.3. An unknown code gives null: no icon and no words. */
export function lookOf(code: string, day: boolean, intensity: Intensity, moon: MoonInput | null): Look | null {
  switch (code) {
    case 'skc': {
      if (day) return look('I01', 'sunny', word.sunny);
      const m = moonRule(moon);
      return look(m.icon, m.kind, word.clear);
    }
    case 'few':
      return day ? look('I02', 'sunny', word.mostlySunny) : look('I08', 'clear_night', word.mostlyClear);
    case 'sct':
      return day ? look('I03', 'partly_cloudy', word.partlyCloudy) : look('I09', 'partly_cloudy_night', word.partlyCloudy);
    case 'bkn':
      return day ? look('I04', 'partly_cloudy', word.mostlyCloudy) : look('I10', 'partly_cloudy_night', word.mostlyCloudy);
    case 'ovc':
      return look('I05', 'cloudy', word.cloudy);
    case 'wind_skc':
    case 'wind_few':
      return look('I25', 'windy', word.windy);
    case 'wind_sct':
    case 'wind_bkn':
    case 'wind_ovc':
      return look('I26', 'windy', word.windy);
    case 'rain':
      if (intensity === 'heavy') return look('I13', 'heavy_rain', word.heavyRain);
      return intensity === 'light' ? look('I11', 'rain', word.lightRain) : look('I12', 'rain', word.rain);
    case 'rain_showers':
      if (intensity === 'heavy') return look('I13', 'heavy_rain', word.heavyRain);
      return look(day ? 'I14' : 'I15', 'showers', word.showers);
    case 'rain_showers_hi':
      return look(day ? 'I14' : 'I15', 'showers', intensity === 'light' ? word.lightRain : word.showers);
    case 'tsra':
      return look('I17', 'thunderstorm', word.thunderstorms, STORMS);
    case 'tsra_sct':
    case 'tsra_hi':
      return look(day ? 'I18' : 'I19', 'thunderstorm', word.thunderstorms, STORMS);
    case 'snow':
      return look('I20', 'snow', intensity === 'light' ? word.lightSnow : intensity === 'heavy' ? word.heavySnow : word.snow);
    case 'blizzard':
      return look('I21', 'blizzard', word.blizzard);
    case 'rain_snow':
      return look('I22', 'ice', word.rainAndSnow);
    case 'sleet':
    case 'rain_sleet':
    case 'snow_sleet':
      return look('I23', 'ice', word.sleet);
    case 'fzra':
    case 'rain_fzra':
    case 'snow_fzra':
      return look('I24', 'ice', word.freezingRain);
    case 'fog':
      return look('I27', 'fog', word.fog);
    case 'haze':
      return look('I28', 'haze', word.haze);
    case 'smoke':
      return look('I29', 'smoke', word.smoke);
    case 'dust':
      return look('I30', 'dust', word.dust);
    case 'hot': {
      if (day) return look('I31', 'hot', word.hot);
      const m = moonRule(moon);
      return look(m.icon, m.kind, word.hot);
    }
    case 'cold':
      return look('I32', 'cold', word.cold);
    case 'tornado':
      return look('I33', 'tornado', word.tornado);
    case 'hurricane':
      return look('I34', 'hurricane', word.hurricane);
    case 'tropical_storm':
      return look('I35', 'hurricane', word.tropicalStorm);
    default:
      return null;
  }
}
/**
 * A code this app can draw. A station's sky in a code it cannot (SEEN from KMWN, Dec 11, 2026: `wind_`, said "Breezy")
 * is a sky not said: the ladder goes on to the next station, then to the hour's own (values.ts, `iconRecord`).
 */
export const knowsCode = (code: string): boolean => lookOf(code, true, 'moderate', null) !== null;
export const ALL_CODES = ['skc', 'few', 'sct', 'bkn', 'ovc', 'wind_skc', 'wind_few', 'wind_sct', 'wind_bkn', 'wind_ovc', 'rain', 'rain_showers', 'rain_showers_hi', 'tsra', 'tsra_sct', 'tsra_hi', 'snow', 'blizzard', 'rain_snow', 'sleet', 'rain_sleet', 'snow_sleet', 'fzra', 'rain_fzra', 'snow_fzra', 'fog', 'haze', 'smoke', 'dust', 'hot', 'cold', 'tornado', 'hurricane', 'tropical_storm'];

const RAIN_ICONS = ['I11', 'I12', 'I13', 'I14', 'I15'];
const WET_ICONS = [...RAIN_ICONS, 'I17', 'I18', 'I19', 'I20', 'I21', 'I22', 'I23', 'I24'];
/** A rain icon, for the sentence rules of 3.11. */
export const isRainIcon = (icon: string | null | undefined): boolean => !!icon && RAIN_ICONS.includes(icon);
/** An icon with rain, snow or thunder in it: only beside these is a chance of rain shown (11.3, trap 14). */
export const isWetIcon = (icon: string | null | undefined): boolean => !!icon && WET_ICONS.includes(icon);
const RAIN_KINDS: Kind[] = ['rain', 'showers', 'rainbow', 'heavy_rain'];
const LOUD_KINDS: Kind[] = [...RAIN_KINDS, 'thunderstorm', 'snow', 'blizzard', 'ice', 'windy', 'tornado', 'hurricane'];
export const isRainKind = (kind: Kind | null | undefined): boolean => !!kind && RAIN_KINDS.includes(kind);
/**
 * The kinds in which something falls: rain, snow, sleet or hail. Under one of them the Map at NOW is never told a rate of
 * 0, which the stage reads as "nothing falls" and so left the snow and the sleet out from under their cloud (D603).
 */
const FALLING_KINDS: Kind[] = [...RAIN_KINDS, 'thunderstorm', 'snow', 'blizzard', 'ice', 'tornado', 'hurricane'];
export const isFallingKind = (kind: Kind | null | undefined): boolean => !!kind && FALLING_KINDS.includes(kind);
/** A rain, snow, thunder or wind kind: such a place is not "quiet" (3.11, places headline). */
export const isLoudKind = (kind: Kind | null | undefined): boolean => !!kind && LOUD_KINDS.includes(kind);

/** Intensity (4.4, D11): the station's words for now; the grid's word for an hour; else moderate. */
export function intensityOfText(words: string | null | undefined): Intensity | null {
  if (!words) return null;
  if (/light/i.test(words)) return 'light';
  if (/heavy/i.test(words)) return 'heavy';
  return 'moderate';
}
export function intensityOfGrid(words: { intensity: string | null }[]): Intensity | null {
  const all = words.map((w) => w.intensity);
  if (all.includes('heavy')) return 'heavy';
  if (all.includes('moderate')) return 'moderate';
  if (all.includes('light') || all.includes('very_light')) return 'light';
  return null;
}
/**
 * BLOWING SNOW IS NOT A BLIZZARD (a lab step on the table of 4.3, Dec 15, 2026). NWS draws its icon `blizzard` for any
 * blowing snow. SEEN on Live at Pinedale, Wyoming: the hours stood as "Blizzard" and the Week said "Today, blizzard"
 * where NWS said "Chance Snow Showers And Patchy Blowing Snow" at 20 mph, with no Blizzard Warning in the country.
 * MEASURED the same hour: 23 hours at 7 places carried the icon, at 17 to 30 mph, none in NWS's words a blizzard. So
 * the code stands as a blizzard only when the source's own words say so or its wind is a blizzard's by NWS's own line
 * (35 mph sustained). Under that it is snow when the words name snow that falls, else null: the sky is then said.
 */
export const BLIZZARD_FROM_MPH = 35;
export function blowingSnowCode(windMph: number | null, words: string | null | undefined): 'blizzard' | 'snow' | null {
  if (/blizzard/i.test(words ?? '') || (windMph !== null && windMph >= BLIZZARD_FROM_MPH)) return 'blizzard';
  return /snow/i.test((words ?? '').replace(/blowing snow/gi, '')) ? 'snow' : null;
}
/** When there is no code (4.6, D13): the grid's weather word, when its coverage is likely or definite. */
export function codeOfGridWeather(words: { coverage: string | null; weather: string | null }[]): string | null {
  const sure = words.filter((w) => w.coverage === 'likely' || w.coverage === 'definite').map((w) => w.weather ?? '');
  if (sure.some((w) => w.includes('thunder'))) return 'tsra';
  if (sure.some((w) => w.includes('snow'))) return 'snow';
  if (sure.some((w) => w.includes('rain') || w.includes('drizzle'))) return 'rain';
  return null;
}

// ---- 4.5: computed kinds. Each threshold is one named constant. ----

export const RAINBOW_SUN_MOST_DEG = 40;
export const RAINBOW_SKY_COVER_MOST = 75;
export const AURORA_SUN_MOST_DEG = -12;
export const AURORA_FROM = 30;
export const WINDY_SPEED_FROM_MPH = 20;
export const WINDY_GUST_FROM_MPH = 30;
export const HOT_FROM_F = 100;
export const COLD_TEMP_MOST_F = 10;
export const COLD_FEELS_MOST_F = 0;

export interface KindInputs {
  code: string;
  day: boolean;
  intensity: Intensity;
  moon: MoonInput | null;
  /** Null when no sun is to hand: rules 3 and 4 are then false. */
  sunAltitudeDeg: number | null;
  inTornadoWarning: boolean;
  inThunderstormWarning: boolean;
  skyCoverPercent: number | null;
  auroraA: number | null;
  /** Unrounded, in the app's units; null when absent. */
  windMph: number | null;
  gustMph: number | null;
  tempF: number | null;
  feelsF: number | null;
}
/** The look of "now", or of an hour that is turned to on Now (4.5 and 4.8): the table, then every rule in order. */
export function kindOf(input: KindInputs): Look | null {
  const base = lookOf(input.code, input.day, input.intensity, input.moon);
  if (input.inTornadoWarning) return look('I33', 'tornado', word.tornado);
  if (input.inThunderstormWarning) return look('I17', 'thunderstorm', word.thunderstorms, STORMS);
  if (!base) return null;
  const sun = input.sunAltitudeDeg;
  if (['I11', 'I12', 'I14'].includes(base.icon) && sun !== null && sun > 0 && sun <= RAINBOW_SUN_MOST_DEG && ((input.skyCoverPercent !== null && input.skyCoverPercent <= RAINBOW_SKY_COVER_MOST) || input.code === 'rain_showers_hi')) {
    return { ...base, icon: 'I16', kind: 'rainbow' };
  }
  if (!SKY_CODES.includes(input.code)) return base;
  if (sun !== null && sun <= AURORA_SUN_MOST_DEG && ['skc', 'few', 'sct'].includes(input.code) && input.auroraA !== null && input.auroraA >= AURORA_FROM) {
    return { ...base, icon: 'I36', kind: 'northern_lights' };
  }
  if ((input.windMph !== null && input.windMph >= WINDY_SPEED_FROM_MPH) || (input.gustMph !== null && input.gustMph >= WINDY_GUST_FROM_MPH)) {
    return look(['skc', 'few'].includes(input.code) ? 'I25' : 'I26', 'windy', word.windy);
  }
  return hotOrCold(input) ?? base;
}
function hotOrCold(input: Pick<KindInputs, 'code' | 'day' | 'tempF' | 'feelsF'>): Look | null {
  if (!SKY_CODES.includes(input.code)) return null;
  const { tempF, feelsF } = input;
  if (input.day && ['skc', 'few', 'sct'].includes(input.code) && ((tempF !== null && tempF >= HOT_FROM_F) || (feelsF !== null && feelsF >= HOT_FROM_F))) return look('I31', 'hot', word.hot);
  if ((tempF !== null && tempF <= COLD_TEMP_MOST_F) || (feelsF !== null && feelsF <= COLD_FEELS_MOST_F)) return look('I32', 'cold', word.cold);
  return null;
}
/** The small icon of an hour or a day (4.5): the table, then rules 6 and 7 and the moon rule only. */
export function hourLookOf(input: Pick<KindInputs, 'code' | 'day' | 'intensity' | 'moon' | 'tempF' | 'feelsF'>): Look | null {
  const base = lookOf(input.code, input.day, input.intensity, input.moon);
  if (!base) return null;
  return hotOrCold(input) ?? base;
}

// ---- the aurora number A (4.5) ----

/** A is the highest value from the place's latitude to this many degrees north of it. */
export const AURORA_REACH_NORTH_DEG = 4;
/** And within this many degrees of longitude either side. */
export const AURORA_REACH_SIDE_DEG = 2;
/** The copy must be under this old, or rule 4 is false. */
export const AURORA_MAX_AGE_MS = 3 * 3600000;
export interface AuroraGrid {
  observation: number | null;
  north: number;
  south: number;
  west: number;
  east: number;
  rows: number;
  columns: number;
  values: number[];
}
/** The aurora number A at a place and an instant; null when the copy is missing, too old, or holds no point in reach. */
export function auroraAt(grid: AuroraGrid | null | undefined, latitude: number, longitude: number, instantMs: number): number | null {
  if (!grid || grid.observation === null || instantMs - grid.observation >= AURORA_MAX_AGE_MS) return null;
  const stepLat = grid.rows > 1 ? (grid.north - grid.south) / (grid.rows - 1) : 1;
  const stepLon = grid.columns > 1 ? (grid.east - grid.west) / (grid.columns - 1) : 1;
  let highest: number | null = null;
  for (let row = 0; row < grid.rows; row += 1) {
    const lat = grid.north - row * stepLat;
    if (lat < latitude || lat > latitude + AURORA_REACH_NORTH_DEG) continue;
    for (let column = 0; column < grid.columns; column += 1) {
      const lon = grid.west + column * stepLon;
      if (Math.abs(lon - longitude) > AURORA_REACH_SIDE_DEG) continue;
      const value = grid.values[row * grid.columns + column] ?? 0;
      highest = highest === null ? value : Math.max(highest, value);
    }
  }
  return highest;
}
