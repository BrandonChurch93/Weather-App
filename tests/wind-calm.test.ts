// Wind in calm air (kit/spec/SCREENS.md, section 4): "With calm air (0 mph) the reading is "0 mph", the line reads
// "Calm" and the arrow rests." SEEN on a Live page, Boise, Dec 13, 2026, 11:47 PM: the reading "Calm" over the line
// "Calm". And a speed under half a mph that is not 0 had the reading "Calm" and no line at all.
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeAll, describe, expect, it } from 'vitest';
import { screenValues, setValues } from '../src/data/load';
import { isCalm, writeSpeed } from '../src/data/units';
import { frameLayout } from '../src/ui/layout/layout';
import type { ScreenPart, ScreenProps, Value, Values } from '../src/ui/screens/contract';
import wind from '../src/ui/screens/wind';
import { diskSet, SHOWCASE } from './dataSet';

const FRAMES = { desktop: [1408, 792], ipad: [1194, 834], iphone: [393, 852] } as const;
type Layout = keyof typeof FRAMES;
let day: Values;

function props(layout: Layout, values: Values): ScreenProps {
  const [W, H] = FRAMES[layout];
  const never = () => undefined;
  return {
    frame: frameLayout(W, H),
    address: { route: 'wind', place: 'denver-co' },
    nav: { go: never, set: never, back: never, openSearch: never, closeSearch: never, href: () => '' },
    values,
    state: { name: null, words: [], slot: null, note: null, bare: false },
    time: { motionBars: 0, worldMinutes: 0 },
    reducedMotion: false,
  } as unknown as ScreenProps;
}
const textOf = (part: ScreenPart | undefined): string =>
  part === undefined ? '' : renderToStaticMarkup(part.content as ReactElement).replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim();
const read = (layout: Layout, values: Values, name: string): string => textOf(wind.parts(props(layout, values)).find((p) => p.name === name));
/** The day with the wind as a station sends it in calm air: the speed's own word, no direction. */
function calmDay(mph: number): Values {
  const speed: Value = { text: writeSpeed(mph), spoken: 'calm', raw: mph } as Value;
  const gone = new Set(['wind.dir', 'wind.deg', 'wind.gust', 'wind.outlook']);
  return { get: (asked) => (asked === 'wind.speed' ? speed : gone.has(asked) ? undefined : day.get(asked)), count: (of) => day.count(of), ids: (of) => day.ids(of), mode: day.mode } as Values;
}

beforeAll(async () => {
  day = screenValues(setValues(await diskSet(SHOWCASE), 'showcase'), 'denver-co');
});

describe('Wind in calm air', () => {
  it('0 mph: the reading is "0 mph" and the line reads "Calm", on the three sizes', () => {
    for (const layout of ['desktop', 'ipad', 'iphone'] as const) {
      expect(read(layout, calmDay(0), 'own:reading'), layout).toBe('0 mph');
      expect(read(layout, calmDay(0), 'own:line'), layout).toBe('Calm');
    }
  });

  it('a speed under half a mph that is not 0 reads the same: no page with "Calm" and no line', () => {
    expect(isCalm(0.3)).toBe(true);
    expect(read('desktop', calmDay(0.3), 'own:reading')).toBe('0 mph');
    expect(read('desktop', calmDay(0.3), 'own:line')).toBe('Calm');
  });

  it('calm air lights no side of the ring', () => {
    const lit = wind.parts(props('desktop', calmDay(0.3))).filter((p) => renderToStaticMarkup(p.content as ReactElement).includes('data-lit'));
    expect(lit).toEqual([]);
  });

  it('a wind that blows is untouched: the showcase day reads its speed and its side', () => {
    expect(read('desktop', day, 'own:reading')).toBe(day.get('wind.speed')!.text);
    expect(read('desktop', day, 'own:line')).toBe('From the west');
  });

  it('the value keeps its own word: Now and the Map still read "Calm" (row 41)', () => {
    expect(writeSpeed(0)).toBe('Calm');
    expect(writeSpeed(0.3)).toBe('Calm');
  });
});
