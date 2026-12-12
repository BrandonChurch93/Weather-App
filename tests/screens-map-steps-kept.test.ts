// The Map's chips through the steps of the time bar (ruling D516, the lead's order of 4:04 PM MT, Dec 11, 2026): a town
// shown at NOW stays shown at every step. Before, the count (CHIP_CAP: 12 on Desktop, 11 on iPad) was taken in the
// order of R24 at each step alone: where the headline block of NOW kept an earlier town out, that town found room at
// step 1 (the block is gone there) and the count left the last anchor, Minneapolis, out. Now the towns of NOW are
// taken first, in their own order, then the rest, to the cap.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { createSource } from '../src/data/source';
import { frameLayout } from '../src/ui/layout/layout';
import type { ScreenProps, Values } from '../src/ui/screens/contract';
import { CHIP_CAP, placeChips, type ChipPoint, type ChipWords } from '../src/ui/screens/group3/chips';
import map from '../src/ui/screens/map';
import { SHOWCASE, fromDisk } from './dataSet';

const FRAMES = { desktop: [1408, 792], ipad: [1194, 834] } as const;
const LAYERS = ['rain', 'temperature', 'wind', 'cloud'] as const;
const STEPS = [1, 2, 4, 12, 24] as const;
const never = () => undefined;

function props(values: Values, size: readonly [number, number], layer: string, step: number): ScreenProps {
  return {
    frame: frameLayout(size[0], size[1]),
    address: { route: 'map', place: 'denver-co', layer, view: null, step },
    nav: { go: never, set: never, back: never, openSearch: never, closeSearch: never, href: () => '' },
    values,
    state: { name: null, words: [], slot: null, note: null, bare: false },
    time: { motionBars: 0, worldMinutes: 0 },
    reducedMotion: false,
  } as unknown as ScreenProps;
}

describe.skipIf(!existsSync(join(SHOWCASE, 'manifest.json')))('the Map\'s chips through the steps: a town shown at NOW stays (D516)', () => {
  const config = loadConfig();
  const ROOT = join(__dirname, '..');
  const SHOWN_AT = Date.parse('2026-06-19T01:42:00Z');
  const bytesOf = async (file: string) => (existsSync(join(ROOT, file)) ? new Uint8Array(readFileSync(join(ROOT, file))) : null);
  const SHIPPED = /\/(pres|wind)[^/]*\.png$|\/fields\/now\/.*\/(temp|cloud)\.png$|\/day\/fields\/forecast\/.*\/(temp|cloud)-f(09|[12][0-9]|3[0-2])\.png$/;
  const source = createSource(config, parseAddress('/map?mode=capture', config), { shipped: (file) => fromDisk(join(ROOT, file)), shippedBytes: async (file) => (SHIPPED.test(file) ? bytesOf(file) : null) });
  const towns = (layout: keyof typeof FRAMES, layer: string, step: number): string[] => {
    const address = parseAddress(`/map?mode=capture&layer=${layer}&step=${step}`, config);
    return map
      .parts(props(source.values(address, SHOWN_AT) as unknown as Values, FRAMES[layout], layer, step))
      .filter((part) => part.name.startsWith('chip:'))
      .map((part) => part.name.slice(5));
  };
  beforeAll(async () => {
    for (const layer of ['wind', 'temperature', 'cloud']) await source.load(parseAddress(`/map?mode=capture&layer=${layer}&step=1`, config));
    await source.load(parseAddress('/map?mode=capture&place=new-york-ny', config));
  });

  it('Desktop and iPad, every layer, steps 1, 2, 4, 12 and 24: no town of NOW is gone, and the count keeps the cap', () => {
    const gone: string[] = [];
    for (const layout of ['desktop', 'ipad'] as const) {
      for (const layer of LAYERS) {
        const now = towns(layout, layer, 0);
        expect(now.length, `${layout} ${layer} NOW`).toBeGreaterThan(4);
        for (const step of STEPS) {
          const then = towns(layout, layer, step);
          expect(then.length, `${layout} ${layer} step ${step}`).toBeLessThanOrEqual(CHIP_CAP[layout]);
          for (const id of now) if (!then.includes(id)) gone.push(`${layout} ${layer} step ${step}: ${id}`);
        }
      }
    }
    expect(gone).toEqual([]);
  });

  it('Minneapolis on Desktop and iPad stands at NOW and at step 1 on every layer', () => {
    for (const layout of ['desktop', 'ipad'] as const) {
      for (const layer of LAYERS) {
        expect(towns(layout, layer, 0), `${layout} ${layer} NOW`).toContain('minneapolis-mn');
        expect(towns(layout, layer, 1), `${layout} ${layer} step 1`).toContain('minneapolis-mn');
      }
    }
  });
});

describe('placeChips: `first` takes the named towns before the rest and keeps the cap', () => {
  const words = (id: string): ChipWords => ({ name: id, value: '70°', notes: [] }) as unknown as ChipWords;
  const points: ChipPoint[] = ['a', 'b', 'c', 'd'].map((id, row) => ({ id, x: 200, y: 100 + 60 * row, inFrame: true }));
  const room = { keepOut: [], within: { x: 0, y: 0, width: 1408, height: 792 } };
  const ids = (first?: string[]): string[] => placeChips({ layout: 'desktop', scale: 1, points, words, kind: () => 'plain', cap: 2, first, ...room }).map((chip) => chip.id);

  it('with none named the order of R24 stands; a named town is counted before an earlier one', () => {
    expect(ids()).toEqual(['a', 'b']);
    expect(ids([])).toEqual(['a', 'b']);
    expect(ids(['d'])).toEqual(['d', 'a']);
    // Restated Dec 11, 2026 (was ['c', 'd'], the list's order): the towns taken first stand in the order they are handed in, the order NOW placed them.
    expect(ids(['d', 'c'])).toEqual(['d', 'c']);
    expect(ids(['zzz'])).toEqual(['a', 'b']);
  });

  it('a town the headline block kept out at NOW finds room at a step: the last town of NOW stays, the newcomer waits for a free count', () => {
    const block = { x: 150, y: 140, width: 300, height: 40 };
    const at = (keepOut: typeof block[], first?: string[]): string[] => placeChips({ layout: 'desktop', scale: 1, points, words, kind: () => 'plain', cap: 3, first, keepOut, within: room.within }).map((chip) => chip.id);
    const now = at([block]);
    expect(now).toEqual(['a', 'c', 'd']);
    // The step alone, as it was: b takes the count and d is gone.
    expect(at([])).toEqual(['a', 'b', 'c']);
    expect(at([], now)).toEqual(['a', 'c', 'd']);
    // With a count to spare the newcomer stands too, after the towns of NOW.
    expect(placeChips({ layout: 'desktop', scale: 1, points, words, kind: () => 'plain', cap: 4, first: now, ...room }).map((chip) => chip.id)).toEqual(['a', 'c', 'd', 'b']);
  });
});
