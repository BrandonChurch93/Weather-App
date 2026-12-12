// The marks of Wind and Pressure stand on the world's bodies: the letters round the ring, LOW and HIGH on the domes.
// Where not one of the values the body is the figure of came (the forecast alone down, the stage's `NO_WEATHER.reads`)
// the stage leaves the body out, and the marks go with it. SEEN by the stage's builder, Dec 12, 2026, on a Live Desktop
// page with the forecast's host cut: N, E, S and W in the air with no ring.
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import { screenValues, setValues } from '../src/data/load';
import * as stage from '../src/scenes/settings';
import { frameLayout } from '../src/ui/layout/layout';
import type { ScreenProps, Values } from '../src/ui/screens/contract';
import { PRESSURE_DOMES_READ } from '../src/ui/screens/pressure';
import { figureCame } from '../src/ui/screens/reading/marks';
import { SCREENS } from '../src/ui/screens/registry';
import { WIND_RING_READS } from '../src/ui/screens/wind';
import { diskSet, SHOWCASE } from './dataSet';

const CONFIG = JSON.parse(readFileSync('config/showcase.json', 'utf8')) as AppConfig;
const never = (): void => undefined;
const SIZES = [[1440, 900], [1024, 768], [393, 852], [844, 390]] as const;
const READS = { wind: WIND_RING_READS, pressure: PRESSURE_DOMES_READ } as const;
const MARKS = { wind: 4, pressure: 2 } as const;

describe('Wind and Pressure: the marks stand only where the body has a figure to show', () => {
  let base: Values;
  beforeAll(async () => {
    base = screenValues(setValues(await diskSet(SHOWCASE), 'showcase'), 'denver-co') as unknown as Values;
  });
  /** The showcase's values with some left out, as a page whose forecast did not come. */
  const without = (names: readonly string[]): Values => ({ ...base, get: ((key: Parameters<Values['get']>[0]) => (names.includes(key) ? undefined : base.get(key))) as Values['get'] }) as Values;
  const marksOf = (route: 'wind' | 'pressure', size: readonly [number, number], values: Values, data: 'live' | 'showcase' = 'live'): string[] => {
    const props = {
      frame: frameLayout(size[0], size[1]),
      address: { ...parseAddress(`#/${route}`, CONFIG), place: 'denver-co', mode: 'live', data },
      nav: { go: never, set: never, back: never, openSearch: never, closeSearch: never, askLocation: never, savePlace: never, href: () => '' },
      values,
      state: { name: null, words: [], slot: null, note: null, bare: false },
      time: { motionBars: 0, worldMinutes: 0 },
      reducedMotion: false,
    } as unknown as ScreenProps;
    return SCREENS[route].parts(props).map((part) => part.name).filter((name) => name.startsWith('own:mark-'));
  };

  for (const route of ['wind', 'pressure'] as const) {
    it(`${route}: every mark with the values, none on Live data with none of the body's, all with one of them`, () => {
      for (const size of SIZES) {
        const tag = `${route} ${size.join('x')}`;
        expect(marksOf(route, size, base), tag).toHaveLength(MARKS[route]);
        expect(marksOf(route, size, without(READS[route])), `${tag} none came`).toHaveLength(0);
        // A page on Showcase data stages from the config's own figures: the marks stay on them.
        expect(marksOf(route, size, without(READS[route]), 'showcase'), `${tag} showcase`).toHaveLength(MARKS[route]);
        // One that came is enough: a true forecast may leave one out (the wind's bearing in a calm).
        if (READS[route].length > 1) expect(marksOf(route, size, without(READS[route].slice(1))), `${tag} one came`).toHaveLength(MARKS[route]);
      }
    });
  }

  it('a value that came with nothing in it is none', () => {
    const get = (name: string) => (name === 'a' ? { raw: null } : name === 'b' ? { raw: 0 } : undefined);
    const came = (names: string[]): boolean => figureCame({ get } as unknown as Values, names as unknown as Parameters<typeof figureCame>[1]);
    expect(came(['a'])).toBe(false);
    expect(came(['a', 'b'])).toBe(true);
    expect(came(['c'])).toBe(false);
  });

  it('the lists are the stage\'s own, where the stage names them', () => {
    const reads = (stage.NO_WEATHER as { reads?: Partial<Record<string, readonly string[]>> }).reads;
    if (reads === undefined) return;
    expect([...(reads.wind ?? [])]).toEqual([...WIND_RING_READS]);
    expect([...(reads.pressure ?? [])]).toEqual([...PRESSURE_DOMES_READ]);
  });
});
