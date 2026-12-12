// Places on the Short layout: a cell stands under its own dome. The stage draws a Short frame as the nearest of the
// three reference frames, five domes to a page (two as iPhone), and is handed that staging's cells; before this file
// the page laid three cells of its own, 187 px apart, under those five domes, so a name stood under another place's
// weather and the second page's names stood under empty glass. Held here: on Short the page shows as many cells as
// the stage shows domes, the same places in the same order, each cell's middle on the middle of the cell the stage
// is handed, no two cells over each other, every cell inside the frame.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import { createSource } from '../src/data/source';
import { screenPropsOf } from '../src/ui/frame/face';
import { placeStyle } from '../src/ui/frame/PartView';
import { CELL_PART, placesSeen } from '../src/ui/frame/placesSeen';
import { frameLayout, type FrameLayout } from '../src/ui/layout/layout';
import type { Navigation, ScreenProps, Values } from '../src/ui/screens/contract';
import { SCREENS } from '../src/ui/screens/registry';
import { stagingNear } from '../src/ui/screens/shared/staged';
import { COLUMNS } from '../src/scenes/places/settings';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const places = async () => JSON.parse(readFileSync('data/places/places.json', 'utf8')) as unknown;

async function propsFor(hash: string, frame: FrameLayout): Promise<ScreenProps> {
  const address = parseAddress(`http://app.invalid/index.html?mode=capture${hash}`, config);
  const source = createSource(config, address, { places });
  await source.load(address);
  const values = source.values(address, Date.parse(config.showcase.moment)) as unknown as Values;
  return screenPropsOf({ frame, address, nav: { go: () => undefined } as unknown as Navigation, values, motionBars: 0, worldMinutes: 600, reducedMotion: false, moving: null, opening: null, hours: null, timeBar: null, touch: null, scroll: null });
}
const cellsOf = (props: ScreenProps) =>
  SCREENS.places.parts(props)
    .filter((part) => part.name.startsWith(CELL_PART))
    .map((part) => {
      const placed = placeStyle(part.at, props.frame);
      return { id: part.name.slice(CELL_PART.length), x: placed.left as number, y: placed.top as number, width: placed.width as number, height: placed.height as number };
    });

const SHORTS: [number, number][] = [[704, 396], [852, 393], [667, 375], [620, 430], [560, 340]];

describe('Places on Short: a cell under its own dome', () => {
  it.each(SHORTS)('%i x %i: as many cells as domes, the same places, each on its dome\'s column', async (W, H) => {
    const frame = frameLayout(W, H);
    expect(frame.layout).toBe('short');
    const as = stagingNear(W, H);
    for (const page of [1, 2]) {
      const hash = page === 1 ? '#/places' : `#/places?page=${page}`;
      const props = await propsFor(hash, frame);
      const ids = props.values.ids('place');
      const cells = cellsOf(props);
      // The stage's page: `COLUMNS` domes, the saved places counted from the page's first.
      // A page past the last is the last (the showcase day's places fill one page of five).
      const shown = (page - 1) * COLUMNS[as] < ids.length ? page : 1;
      expect(cells.map((cell) => cell.id)).toEqual(ids.slice((shown - 1) * COLUMNS[as], shown * COLUMNS[as]));
      expect(cells.length).toBeGreaterThan(0);
      // The cells the stage is handed on this frame: the staging's own (src/app/main.tsx, `placesFor`).
      const handed = placesSeen(await propsFor(hash, frameLayout(W, H, undefined, null, as)), SCREENS.places.parts)!.cells;
      expect(handed.map((cell) => cell.id)).toEqual(cells.map((cell) => cell.id));
      cells.forEach((cell, i) => {
        const own = cell.x + cell.width / 2, domes = handed[i]!.x + handed[i]!.width / 2;
        // An end cell may be held inside the frame's margin: by less than the margin.
        expect(Math.abs(own - domes), `${cell.id} on page ${page}`).toBeLessThanOrEqual(i === 0 || i === COLUMNS[as] - 1 ? frame.margin : 0.01);
        expect(cell.x).toBeGreaterThanOrEqual(0);
        expect(cell.x + cell.width).toBeLessThanOrEqual(W);
        expect(cell.y + cell.height).toBeLessThanOrEqual(H);
        expect(cell.width).toBeGreaterThan(80);
      });
      const row = [...cells].sort((a, b) => a.x - b.x);
      for (let i = 1; i < row.length; i += 1) expect(row[i]!.x).toBeGreaterThanOrEqual(row[i - 1]!.x + row[i - 1]!.width - 1e-9);
    }
  });

  it('the three layouts keep their cells', async () => {
    for (const frame of [frameLayout(1408, 792), frameLayout(1194, 834), frameLayout(393, 852, config.sizes.iphone.insets)]) {
      const cells = cellsOf(await propsFor('#/places', frame));
      expect(cells.length).toBe(frame.layout === 'iphone' ? 2 : 5);
    }
  });
});
