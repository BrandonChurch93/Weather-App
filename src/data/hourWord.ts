// THE WORD BY THE HOUR'S OWN PICTURES. On the Rain layer at a step other than 0 the chip of the place in view reads the
// words of the place's own forecast for that hour (./load.ts, THE NOTE AT A STEP), and the cloud and the rain over it are
// drawn from the forecast's pictures of the same hour: two sources, which can part ("Clear" under a rain). Here the
// pictures win where the two part, and only there:
//   - the picture rains and the words hold no rain: the words are the picture's (light, plain or heavy; snow at or under
//     `SNOW_AT_OR_UNDER_F`);
//   - the picture holds no rain and the words do: the words are the sky's by the share of cloud;
//   - neither rains, and one says a clear sky where the other stages a cloud: the sky's words by the share of cloud.
// Where they agree the forecast's own words stand, so a day whose hours and pictures are made together reads as before.
// The cost: at such an hour the chip's word is not the Hourly screen's word for the same hour.
import { copy } from '../ui/copy';
import { skyWord } from './units';
import { CLEAR_UNDER_SHARE, RAIN_HEAVY_MM_HR, RAIN_PLAIN_MM_HR, SNOW_AT_OR_UNDER_F, rainsAt } from './rainLine';

const word = copy.conditionWord;
const WET: readonly string[] = [word.lightRain, word.rain, word.heavyRain, word.showers, word.thunderstorms, word.lightSnow, word.snow, word.heavySnow, word.blizzard, word.rainAndSnow, word.sleet, word.freezingRain, word.tornado, word.hurricane, word.tropicalStorm];
const BARE: readonly string[] = [word.sunny, word.clear];
const SKY: readonly string[] = [...BARE, word.mostlySunny, word.mostlyClear, word.partlyCloudy, word.mostlyCloudy, word.cloudy];

/** What an hour's pictures tell over a place: the rate of rain (millimetres an hour), the share of cloud (0 to 1), the temperature (F). */
export interface HourPictures { rateMmHr: number; cloudShare: number; tempF: number | null }

/** The picture's own words for a rain. */
function rainWord(hour: HourPictures): string {
  const snow = hour.tempF !== null && hour.tempF <= SNOW_AT_OR_UNDER_F;
  if (hour.rateMmHr >= RAIN_HEAVY_MM_HR) return snow ? word.heavySnow : word.heavyRain;
  if (hour.rateMmHr >= RAIN_PLAIN_MM_HR) return snow ? word.snow : word.rain;
  return snow ? word.lightSnow : word.lightRain;
}

/**
 * The chip's words at an hour: `said`, the forecast's own, where they agree with the hour's pictures; else the pictures'.
 * Null: `said` stands.
 */
export function wordByPictures(said: string, hour: HourPictures): string | null {
  const wet = WET.includes(said);
  if (rainsAt(hour.rateMmHr)) return wet ? null : rainWord(hour);
  // No rain in the picture. Words of the sky alone are held to the cloud staged; fog, wind and the like stand.
  const cloud = hour.cloudShare >= CLEAR_UNDER_SHARE;
  if (!wet && (!SKY.includes(said) || cloud !== BARE.includes(said))) return null;
  const sky = skyWord(hour.cloudShare * 100);
  return sky === null || sky === said ? null : sky;
}
