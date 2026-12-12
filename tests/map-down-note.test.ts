// The Map says which source is down (kit/spec/DATA.md 12.1 and D49; SCREENS.md 5, `source-down`): the note stands
// after the date in the title block, as Now's place line carries it. Until Dec 11, 2026 the state's note reached
// the Map's parts and was drawn by none of them, so a Map with the warnings, the radar or the rain map down said
// nothing at all.
import type { ReactElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { beforeAll, describe, expect, it } from 'vitest';
import { screenValues, setValues } from '../src/data/load';
import { copy, SEPARATOR } from '../src/ui/copy';
import { stateView } from '../src/ui/frame/states';
import { frameLayout } from '../src/ui/layout/layout';
import type { ScreenPart, ScreenProps, Values } from '../src/ui/screens/contract';
import map from '../src/ui/screens/map';
import { diskSet, SHOWCASE } from './dataSet';

const FRAMES = { desktop: [1408, 792], ipad: [1194, 834], iphone: [393, 852] } as const;
const DOWN = { warnings: copy.dataNote.warningsUnavailable, radar: copy.dataNote.radarUnavailable, 'rain-map': copy.dataNote.rainMapUnavailable } as const;

let day: Values;
beforeAll(async () => {
  day = screenValues(setValues(await diskSet(SHOWCASE), 'showcase'), 'denver-co');
});

function props(size: readonly [number, number], values: Values, state: Partial<ScreenProps['state']>): ScreenProps {
  const never = () => undefined;
  return {
    frame: frameLayout(size[0], size[1]),
    address: { route: 'map', place: 'denver-co', layer: 'rain', view: null, step: 0 },
    nav: { go: never, set: never, back: never, openSearch: never, closeSearch: never, href: () => '' },
    values,
    state: { name: null, words: [], slot: null, note: null, bare: false, ...state },
    time: { motionBars: 0, worldMinutes: 0 },
    reducedMotion: false,
  } as unknown as ScreenProps;
}
const dateOf = (parts: ScreenPart[]): string | undefined => {
  const part = parts.find((one) => one.name === 'place');
  return part === undefined ? undefined : /data-map-date="">([^<]*)</.exec(renderToStaticMarkup(part.content as ReactElement))?.[1];
};

describe('the Map says which source is down', () => {
  it('with no state the date stands alone', () => {
    for (const size of Object.values(FRAMES)) expect(dateOf(map.parts(props(size, day, {})))).toBe(day.get('place.date')?.text);
  });

  it('source-down: each of the Map\'s three notes stands after the date, on the three layouts', () => {
    const date = day.get('place.date')?.text;
    expect(date).toBeDefined();
    for (const [down, note] of Object.entries(DOWN)) {
      const values: Values = { ...day, get: day.get, count: day.count, ids: day.ids, state: 'source-down', down: down as Values['down'] };
      const view = stateView({ route: 'map', state: null }, values);
      expect(view.note, down).toBe(note);
      for (const size of Object.values(FRAMES)) expect(dateOf(map.parts(props(size, values, view))), down).toBe(`${date}${SEPARATOR}${note}`);
    }
  });

  it('the block is as wide as the longer line, so the scene shades it and the chips keep clear', () => {
    const plain = map.parts(props(FRAMES.desktop, day, {})).find((one) => one.name === 'place')!;
    const noted = map.parts(props(FRAMES.desktop, day, { name: 'source-down', note: DOWN.warnings })).find((one) => one.name === 'place')!;
    expect(noted.block!.width!).toBeGreaterThan(plain.block!.width!);
  });

  it('a state that bares the screen shows no note', () => {
    expect(dateOf(map.parts(props(FRAMES.desktop, day, { name: 'offline', note: DOWN.warnings, bare: true })))).toBe(day.get('place.date')?.text);
  });
});
