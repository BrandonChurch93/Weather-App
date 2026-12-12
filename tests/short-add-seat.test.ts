// Now on the Short layout (a phone on its side): the "Add" pill after the name of a place that is not saved never
// stands in the tab pill. FOUND, MEASURED on live stills of 0445c157 (Dec 12, 2026): at 560 x 320 "Seal Beach" and its
// pill reached 11 px into the tab pill, "Seagoville" 5 px. Held here: on every Short frame the pill's box ends 8 px or
// more before the tab pill, or begins 8 px or more after it and ends 8 px or more before the search button.
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import { screenValues, setValues } from '../src/data/load';
import { controlPlaces } from '../src/ui/controls/places';
import { frameLayout } from '../src/ui/layout/layout';
import type { ScreenProps, Values } from '../src/ui/screens/contract';
import { addPanelBox, SHORT_LINE_CLEAR } from '../src/ui/screens/now/desktop';
import { SHORT_PILL_HALF } from '../src/ui/screens/reading/marks';
import { diskSet, SHOWCASE } from './dataSet';

const CONFIG = JSON.parse(readFileSync('config/showcase.json', 'utf8')) as AppConfig;
const never = () => undefined;

function propsOf(size: readonly [number, number], values: Values, place: string): ScreenProps {
  return {
    frame: frameLayout(size[0], size[1]),
    address: { ...parseAddress('#/', CONFIG), mode: 'live', place },
    nav: { go: never, set: never, back: never, openSearch: never, closeSearch: never, askLocation: never, savePlace: never, href: () => '' },
    values,
    state: { name: null, words: [], slot: null, note: null, bare: false },
    time: { motionBars: 0, worldMinutes: 0 },
    reducedMotion: false,
  } as unknown as ScreenProps;
}
/** The same values under another name: a place the showcase does not hold, for the length of its name alone. */
function named(values: Values, name: string): Values {
  return new Proxy(values, {
    get(target, key) {
      if (key === 'get') return (value: string) => (value === 'place.name' ? { ...target.get('place.name' as never)!, text: name, spoken: name } : target.get(value as never));
      const member = (target as unknown as Record<string | symbol, unknown>)[key];
      return typeof member === 'function' ? (member as (...all: unknown[]) => unknown).bind(target) : member;
    },
  });
}

describe('Short: the "Add" pill of Now stands clear of the tab pill', () => {
  let seal: Values;
  beforeAll(async () => {
    seal = screenValues(setValues(await diskSet(SHOWCASE), 'showcase'), 'seal-beach-ca') as unknown as Values;
  });
  const sides = (props: ScreenProps) => {
    const controls = controlPlaces(props.frame, 'now', false);
    return { before: controls.tabPill!.x - SHORT_PILL_HALF - SHORT_LINE_CLEAR, after: controls.tabPill!.x + SHORT_PILL_HALF + SHORT_LINE_CLEAR, search: controls.searchButton!.x - SHORT_LINE_CLEAR, tabs: controls.tabPill! };
  };

  it('the place is offered: it is not saved, and the pill has a box', () => {
    expect(seal.get('place.name' as never)?.text).toBe('Seal Beach');
    expect(addPanelBox(propsOf([852, 393], seal, 'seal-beach-ca'))).not.toBeNull();
  });

  it('on every Short frame, for a short and a long name, the pill is before the tab pill or after it, never in it', () => {
    let beside = 0, away = 0;
    for (const name of ['Seal Beach', 'Ada', 'Colorado Springs', 'Rancho Cucamonga', 'Truth or Consequences']) {
      const values = named(seal, name);
      for (let W = 560; W <= 1290; W += 6) {
        for (const H of [320, 375, 393, 430, 600]) {
          const props = propsOf([W, H], values, 'seal-beach-ca');
          if (props.frame.layout !== 'short') continue;
          const box = addPanelBox(props)!;
          const { before, after, search, tabs } = sides(props);
          const tag = `${name} ${W}x${H}`;
          if (box.x + box.width <= before + 0.001) {
            beside += 1;
            // After the name, its middle on the name's line: inside the top row.
            expect(box.y, tag).toBeLessThan(tabs.y + tabs.height);
          } else {
            away += 1;
            expect(box.x, tag).toBeGreaterThanOrEqual(after - 0.001);
            expect(box.x + box.width, tag).toBeLessThanOrEqual(search + 0.001);
            expect(box.y + box.height / 2, tag).toBeCloseTo(tabs.y + tabs.height / 2, 3);
          }
        }
      }
    }
    expect(beside).toBeGreaterThan(0);
    expect(away).toBeGreaterThan(0);
  });

  it('the frames MEASURED: Seal Beach at 560 x 320 is seated after the tab pill; at 667 x 375 and 852 x 393 it stays after the name', () => {
    const at = (size: readonly [number, number]) => { const props = propsOf(size, seal, 'seal-beach-ca'); return { box: addPanelBox(props)!, ...sides(props) }; };
    const narrow = at([560, 320]);
    expect(narrow.box.x).toBeCloseTo(narrow.after, 3);
    for (const size of [[667, 375], [852, 393]] as const) {
      const wide = at(size);
      expect(wide.box.x + wide.box.width, size.join('x')).toBeLessThanOrEqual(wide.before);
    }
  });

  it('Desktop, iPad and iPhone keep the pill after the name', () => {
    for (const size of [[1408, 792], [1194, 834], [393, 852]] as const) {
      const short = addPanelBox(propsOf(size, named(seal, 'Ada'), 'seal-beach-ca'))!;
      const long = addPanelBox(propsOf(size, named(seal, 'Truth or Consequences'), 'seal-beach-ca'))!;
      expect(long.x, size.join('x')).toBeGreaterThan(short.x);
      expect(long.y, size.join('x')).toBeCloseTo(short.y, 6);
    }
  });
});
