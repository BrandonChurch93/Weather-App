// The names of the pictures, in whole words (kit/spec/SCREENS.md 9, Names read aloud), from the values of the
// place in view. Each is the copy's own sentence (`copy.readAloud`); a name that needs a value that is absent
// is undefined, and the screen then gives no page element for its picture.
import { copy } from '../../copy';
import type { Values } from '../contract';
import { numberOf } from './words';

const digits = (text: string | undefined): string | undefined => {
  const found = text === undefined ? '' : numberOf(text).replace(copy.unit.degree, '').trim();
  return found === '' ? undefined : found;
};
const compassWord = (short: string | undefined): string | undefined => {
  const point = short === undefined ? -1 : (copy.compass.short as readonly string[]).indexOf(short);
  return point < 0 ? undefined : copy.compass.word[point];
};
const temperature = (text: string | undefined): number | null => {
  const found = /-?\d+/.exec((text ?? '').replace('\u2212', '-'));
  return found ? Number(found[0]) : null;
};

/** The hours the ribbon runs through after now: 15 (SCREENS, screen 2). */
export const RIBBON_HOURS = 15;

/** The showcase: "Light rain over Denver". */
export function showcaseName(values: Values): string | undefined {
  const condition = values.get('now.condition');
  const place = values.get('place.name');
  return condition && place ? copy.readAloud.showcase(condition.text, place.text) : undefined;
}

/** The ribbon: "Temperature tonight, from 64 degrees now to a low of 57 at 3 AM": the lowest of the hours it runs through, the first of equals. */
export function ribbonName(values: Values): string | undefined {
  const now = digits(values.get('now.temp')?.text);
  if (now === undefined) return undefined;
  let low: { degrees: number; said: string; hour: string } | null = null;
  for (let k = 1; k <= RIBBON_HOURS; k += 1) {
    const temp = values.get(`hour[${k}].temp`);
    const label = values.get(`hour[${k}].label`);
    const degrees = temperature(temp?.text);
    const said = digits(temp?.text);
    if (degrees === null || said === undefined || label === undefined) continue;
    if (low === null || degrees < low.degrees) low = { degrees, said, hour: label.text };
  }
  return low === null ? undefined : copy.readAloud.ribbon(now, low.said, low.hour);
}

/** The instrument of a reading page. */
export function instrumentName(page: 'wind' | 'humidity' | 'pressure' | 'sun' | 'moon', values: Values): string | undefined {
  if (page === 'wind') {
    const speed = values.get('wind.speed');
    const word = compassWord(values.get('wind.dir')?.text);
    if (speed === undefined) return undefined;
    // In calm air the reading is the word "Calm" and the wind comes from nowhere: the name's first words, then "calm".
    if (speed.text === copy.calm || speed.raw === 0) return `${copy.readAloud.windInstrument('', '').split(':')[0]}: ${copy.calm.toLowerCase()}`;
    const said = digits(speed.text);
    return word === undefined || said === undefined ? undefined : copy.readAloud.windInstrument(word, said);
  }
  if (page === 'humidity') {
    const said = digits(values.get('hum.value')?.text);
    return said === undefined ? undefined : copy.readAloud.humidityInstrument(said);
  }
  if (page === 'pressure') {
    const said = digits(values.get('pres.value')?.text);
    const trend = values.get('pres.trend')?.text;
    if (said === undefined) return undefined;
    // With no trend the name ends at the reading.
    return trend === undefined ? copy.readAloud.pressureInstrument(said, '').replace(/, $/, '') : copy.readAloud.pressureInstrument(said, trend);
  }
  if (page === 'sun') {
    const next = values.get('sun.next')?.raw;
    const time = values.get('sun.next_time')?.text;
    const until = values.get('sun.until')?.text;
    if ((next !== 'sunrise' && next !== 'sunset') || time === undefined || until === undefined) return undefined;
    // "In 48 minutes" is said "in 48 minutes" inside the name.
    return copy.readAloud.sunInstrument(next, time, until.replace(/^in\s+/i, ''));
  }
  const lit = digits(values.get('moon.lit')?.text);
  const phase = values.get('moon.phase')?.text;
  return lit === undefined || phase === undefined ? undefined : copy.readAloud.moonInstrument(phase, lit);
}

/** The storm sculpture: "Thunderstorm, top at 50,000 feet, moving northeast at 25 miles per hour". A tornado and a hurricane are named by their own word. */
export function stormName(values: Values): string | undefined {
  const top = digits(values.get('storm.top')?.text);
  const word = compassWord(values.get('storm.dir')?.text);
  const speed = digits(values.get('storm.speed')?.text);
  if (top === undefined || word === undefined || speed === undefined) return undefined;
  const said = copy.readAloud.stormSculpture(top, word, speed);
  const event = values.get('storm.event')?.raw;
  const other = typeof event !== 'string' ? null : /tornado/i.test(event) ? copy.readAloud.warning.tornado : /hurricane/i.test(event) ? copy.readAloud.warning.hurricane : null;
  // The first word of the warning's own name: "Tornado", "Hurricane".
  return other === null ? said : said.replace(/^[^,]+/, other.split(' ')[0]!);
}
