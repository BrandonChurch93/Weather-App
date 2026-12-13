// The marks of an instrument stand only where the instrument has a figure to show (src/ui/screens/reading/marks.tsx,
// `figureCame`): with no wind speed and no bearing the stage draws no ring (src/scenes/settings.ts, `NO_WEATHER`), and
// "N", "E", "S", "W" would stand in the air; the same for "LOW" and "HIGH" on no dial. SEEN Dec 12, 2026 on a Live
// Desktop page with the forecast's host cut.
import { beforeAll, describe, expect, it } from 'vitest';
import { screenValues, setValues } from '../src/data/load';
import { frameLayout } from '../src/ui/layout/layout';
import type { ScreenDefinition, ScreenPart, ScreenProps, Value, Values } from '../src/ui/screens/contract';
import pressure, { PRESSURE_FIGURE } from '../src/ui/screens/pressure';
import { figureCame } from '../src/ui/screens/reading/marks';
import sun from '../src/ui/screens/sun';
import wind, { WIND_FIGURE } from '../src/ui/screens/wind';
import { diskSet, SHOWCASE } from './dataSet';

const SIZES = [[1408, 792], [1194, 834], [393, 852], [852, 393], [740, 360]] as const;
let day: Values;

beforeAll(async () => {
  day = screenValues(setValues(await diskSet(SHOWCASE), 'showcase'), 'denver-co') as unknown as Values;
});

/** The day's values with every name that starts with one of `gone` absent: the forecast's own, as when its host is down. */
const without = (values: Values, gone: readonly string[]): Values =>
  ({ ...values, get: (name: string): Value | undefined => (gone.some((start) => name.startsWith(start)) ? undefined : values.get(name as never)), mode: 'live' }) as unknown as Values;

function partsOf(screen: ScreenDefinition, size: readonly [number, number], values: Values): ScreenPart[] {
  const never = () => undefined;
  return screen.parts({
    frame: frameLayout(size[0], size[1]),
    address: { route: screen.route, place: 'denver-co' },
    nav: { go: never, set: never, back: never, openSearch: never, closeSearch: never, href: () => '' },
    values,
    state: { name: 'source-down', words: [], slot: null, note: 'Forecast unavailable', bare: false },
    time: { motionBars: 0, worldMinutes: 0 },
    reducedMotion: false,
  } as unknown as ScreenProps);
}
const marks = (parts: ScreenPart[]): string[] => parts.map((part) => part.name).filter((name) => name.startsWith('own:mark-'));

describe('the marks stand where the instrument does', () => {
  it('the figures named are the ones the stage reads for the ring and the dial', () => {
    expect([...WIND_FIGURE]).toEqual(['wind.speed', 'wind.deg']);
    expect([...PRESSURE_FIGURE]).toEqual(['pres.value']);
  });

  it('a figure came when one of its values holds a number or a word; an absent value and a null one did not come', () => {
    const of = (held: Record<string, unknown>): Pick<Values, 'get'> => ({ get: (name: string) => (name in held ? ({ raw: held[name], text: '' } as unknown as Value) : undefined) }) as unknown as Pick<Values, 'get'>;
    expect(figureCame(of({}), WIND_FIGURE)).toBe(false);
    expect(figureCame(of({ 'wind.speed': null }), WIND_FIGURE)).toBe(false);
    expect(figureCame(of({ 'wind.speed': 0 }), WIND_FIGURE)).toBe(true);
    expect(figureCame(of({ 'wind.deg': 270 }), WIND_FIGURE)).toBe(true);
    expect(figureCame(of({ 'wind.gust': 20 }), WIND_FIGURE)).toBe(false);
  });

  it('on the showcase day Wind has its four letters and Pressure its two words, at every size', () => {
    for (const size of SIZES) {
      expect(marks(partsOf(wind, size, day)), size.join('x')).toEqual(['own:mark-north', 'own:mark-east', 'own:mark-south', 'own:mark-west']);
      expect(marks(partsOf(pressure, size, day)), size.join('x')).toEqual(['own:mark-low', 'own:mark-high']);
    }
  });

  it('with the forecast down (no wind, no pressure, the Sun still reckoned) Wind and Pressure give no mark, the Sun keeps its two times', () => {
    const down = without(day, ['wind.', 'pres.', 'now.', 'hour[', 'day[', 'hum.']);
    for (const size of SIZES) {
      expect(marks(partsOf(wind, size, down)), size.join('x')).toEqual([]);
      expect(marks(partsOf(pressure, size, down)), size.join('x')).toEqual([]);
    }
    expect(marks(partsOf(sun, [1408, 792], down))).toEqual(['own:mark-rise', 'own:mark-set']);
  });

  it('in a calm (speed 0, no bearing) the ring stands and so do the four letters, none lit', () => {
    const calm = { ...day, get: (name: string): Value | undefined => (name === 'wind.deg' || name === 'wind.dir' ? undefined : name === 'wind.speed' ? ({ ...day.get('wind.speed')!, raw: 0 } as Value) : day.get(name as never)) } as unknown as Values;
    expect(marks(partsOf(wind, [1408, 792], calm))).toEqual(['own:mark-north', 'own:mark-east', 'own:mark-south', 'own:mark-west']);
  });

  it('one figure is enough: the bearing alone keeps the letters', () => {
    const bearing = { ...day, get: (name: string): Value | undefined => (name === 'wind.speed' ? undefined : day.get(name as never)) } as unknown as Values;
    expect(marks(partsOf(wind, [1408, 792], bearing))).toEqual(['own:mark-north', 'own:mark-east', 'own:mark-south', 'own:mark-west']);
  });
});
