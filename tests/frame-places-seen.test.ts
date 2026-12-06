// The cells of Places for the stage (src/ui/frame/placesSeen.ts, D256 i 2; `WorldFormat.places`): the boxes handed
// are the screen's own `cell:<id>` parts as the page places them, on the three reference frames and on a width
// between two layouts, and nothing is handed off Places.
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

const FRAMES: [string, FrameLayout][] = [
  ['Desktop', frameLayout(1408, 792)],
  ['iPad', frameLayout(1194, 834)],
  ['iPhone', frameLayout(393, 852, config.sizes.iphone.insets)],
  ['step 794', frameLayout(794, 843, config.sizes.iphone.insets, 'iphone')],
  ['Short', frameLayout(900, 420)],
];

describe('the cells of Places as the stage is handed them', () => {
  it.each(FRAMES)('%s: one box a cell drawn, in the order shown, where the page places the part', async (_name, frame) => {
    const props = await propsFor('#/places', frame);
    const parts = SCREENS.places.parts(props).filter((part) => part.name.startsWith(CELL_PART));
    const seen = placesSeen(props, SCREENS.places.parts);
    expect(parts.length).toBeGreaterThan(0);
    expect(seen).not.toBeNull();
    expect(seen!.cells.map((cell) => cell.id)).toEqual(parts.map((part) => part.name.slice(CELL_PART.length)));
    parts.forEach((part, i) => {
      // The page's own rule for where a part stands.
      const placed = placeStyle(part.at, frame), cell = seen!.cells[i]!;
      expect(placed.transform).toBeUndefined();
      expect(cell.x).toBeCloseTo(placed.left as number, 9);
      expect(cell.y).toBeCloseTo(placed.top as number, 9);
      expect(cell.width).toBeCloseTo(placed.width as number, 9);
      expect(cell.height).toBeCloseTo(placed.height as number, 9);
      expect(cell.width).toBeGreaterThan(0);
      expect(cell.height).toBeGreaterThan(0);
    });
    // No two cells of a row overlap: a base stood on one cell's middle is clear of its neighbour's type.
    const row = [...seen!.cells].sort((a, b) => a.x - b.x);
    for (let i = 1; i < row.length; i++) if (Math.abs(row[i]!.y - row[i - 1]!.y) < 1) expect(row[i]!.x).toBeGreaterThanOrEqual(row[i - 1]!.x + row[i - 1]!.width - 1e-9);
  });

  it('hands nothing off Places, with no interface and on Glance', async () => {
    expect(placesSeen(await propsFor('#/', frameLayout(1408, 792)), SCREENS.places.parts)).toBeNull();
    expect(placesSeen(await propsFor('&ui=0#/places', frameLayout(1408, 792)), SCREENS.places.parts)).toBeNull();
    expect(placesSeen(await propsFor('#/places', frameLayout(300, 200)), SCREENS.places.parts)).toBeNull();
  });

  it('is the same list twice (pure)', async () => {
    const props = await propsFor('#/places', frameLayout(1194, 834));
    expect(placesSeen(props, SCREENS.places.parts)).toEqual(placesSeen(props, SCREENS.places.parts));
  });
});
