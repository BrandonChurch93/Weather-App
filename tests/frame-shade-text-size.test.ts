// The shade's type blocks at the text size of R44 (src/ui/frame/shade.ts, `blockAtTextSize`). A part states the box of
// its type as the type stands at 1; on the page the type grows by f from the corner its part hangs on, so the block
// handed to the scene is the stated box grown by f from that corner. At 1 nothing changes.
// MEASURED Dec 14, 2026, 11:38 AM MT, on main f21aa1e8, LIVE WINDOW at rest, Storm under kind=tornado on iPad 1194x834
// at text 1.3 (the type as drawn, the box around each part's text): title 44.0..319.1 x to 202.4 y; fact:0
// 44.0..161.5 x to 287.8 y; fact:1 178.9..277.7 x to 271.2 y. The boxes stated for them ended at 281.8, 140.5 and
// 258.2 x: short by 37.3, 21.0 and 19.5 px.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { createSource } from '../src/data/source';
import { interfacePanels, type WordWidth } from '../src/ui/frame/panels';
import { blockAtTextSize, shadeBlocksOf, type BlockRect, type ShadeBlock } from '../src/ui/frame/shade';
import { frameLayout } from '../src/ui/layout/layout';
import type { ScreenDefinition, ScreenProps } from '../src/ui/screens/contract';
import { screenPanels } from '../src/ui/screens/icons';
import { SCREENS } from '../src/ui/screens/registry';
import { SHADE_BLOCKS_MOST } from '../src/world/shared/shade';

const ROOT = join(__dirname, '..');
const config = loadConfig();
const SIZES = { desktop: [1408, 792], ipad: [1194, 834], iphone: [393, 852] } as const;
type Size = keyof typeof SIZES;
const ROUTES = ['', 'tonight', 'week', 'wind', 'humidity', 'pressure', 'sun', 'moon', 'map', 'storm', 'warning', 'places', 'sources'] as const;
const never = () => undefined;
const wide: WordWidth = (word, lit) => word.length * (lit ? 9 : 8);
const right = (rect: BlockRect): number => rect.x + rect.width;
const foot = (rect: BlockRect): number => rect.y + rect.height;
const box: BlockRect = { x: 100, y: 200, width: 80, height: 40 };

/** The blocks of one screen as main.tsx asks for them, at a text size or (left out) at the root's own. */
async function blocksOf(route: string, size: Size, kind: string, f?: number): Promise<ShadeBlock[]> {
  const address = parseAddress(`/${route}?mode=capture&kind=${kind}&time=12:00`, config);
  const source = createSource(config, address, {
    shipped: async (file) => (existsSync(join(ROOT, file)) ? JSON.parse(readFileSync(join(ROOT, file), 'utf8')) : null),
    shippedBytes: async (file) => (existsSync(join(ROOT, file)) ? new Uint8Array(readFileSync(join(ROOT, file))) : null),
  });
  await source.load(address);
  const frame = frameLayout(SIZES[size][0], SIZES[size][1], size === 'iphone' ? { top: 54, right: 0, bottom: 22, left: 0 } : undefined);
  const props = {
    frame, address,
    nav: { go: never, set: never, back: never, openSearch: never, closeSearch: never, askLocation: never, href: () => '' },
    values: source.values(address, Date.parse(config.showcase.moment)),
    state: { name: null, words: [], slot: null, note: null, bare: false }, time: { motionBars: 0, worldMinutes: 0 }, reducedMotion: false,
  } as unknown as ScreenProps;
  const parts = (SCREENS as unknown as Record<string, ScreenDefinition>)[address.route]!.parts(props);
  const panels = [...interfacePanels(address, frame, null, wide).panels, ...screenPanels(props)];
  return f === undefined ? shadeBlocksOf({ props, parts }, null, panels, SHADE_BLOCKS_MOST) : shadeBlocksOf({ props, parts }, null, panels, SHADE_BLOCKS_MOST, null, f);
}

describe('a type block at the text size', () => {
  it('at 1 is the box as stated, the same object', () => {
    expect(blockAtTextSize(box, { at: { x: 0, y: 0 } }, 1)).toBe(box);
    expect(blockAtTextSize(box, { at: { x: 0, y: 0, hang: ['centre', 'bottom'] } }, 1)).toBe(box);
    // A factor that is no number, or under 1, grows nothing.
    expect(blockAtTextSize(box, { at: { x: 0, y: 0 } }, Number.NaN)).toBe(box);
    expect(blockAtTextSize(box, { at: { x: 0, y: 0 } }, 0.8)).toBe(box);
  });

  it('grows by f from the corner its part hangs on', () => {
    // Hung by its left top (the rule where no hang is said): to the right and down.
    const leftTop = blockAtTextSize(box, { at: { x: 0, y: 0 } }, 1.3);
    expect(leftTop.x).toBe(100);
    expect(leftTop.y).toBe(200);
    expect(leftTop.width).toBeCloseTo(104, 9);
    expect(leftTop.height).toBeCloseTo(52, 9);
    // Hung by its centre: to both sides the same.
    const centre = blockAtTextSize(box, { at: { x: 0, y: 0, hang: ['centre', 'middle'] } }, 1.3);
    expect(centre.x).toBeCloseTo(88, 9);
    expect(right(centre)).toBeCloseTo(192, 9);
    expect(centre.y).toBeCloseTo(194, 9);
    expect(foot(centre)).toBeCloseTo(246, 9);
    // Hung by its right foot: to the left and up; the right side and the foot stay.
    const rightFoot = blockAtTextSize(box, { at: { x: 0, y: 0, hang: ['right', 'bottom'] } }, 1.3);
    expect(right(rightFoot)).toBeCloseTo(180, 9);
    expect(foot(rightFoot)).toBeCloseTo(240, 9);
    expect(rightFoot.x).toBeCloseTo(76, 9);
    expect(rightFoot.y).toBeCloseTo(188, 9);
  });

  it('never stands inside the box at 1: at every factor from 1 to 1.3 and every hang it holds that box', () => {
    for (const f of [1, 1.05, 1.15, 1.3]) {
      for (const hangX of ['left', 'centre', 'right'] as const) {
        for (const hangY of ['top', 'middle', 'bottom'] as const) {
          const grown = blockAtTextSize(box, { at: { x: 0, y: 0, hang: [hangX, hangY] } }, f);
          expect(grown.x).toBeLessThanOrEqual(box.x + 1e-9);
          expect(grown.y).toBeLessThanOrEqual(box.y + 1e-9);
          expect(right(grown)).toBeGreaterThanOrEqual(right(box) - 1e-9);
          expect(foot(grown)).toBeGreaterThanOrEqual(foot(box) - 1e-9);
        }
      }
    }
  });
});

describe('the blocks of the real screens at the text size', () => {
  let at1: ShadeBlock[];
  let at13: ShadeBlock[];
  beforeAll(async () => {
    at1 = await blocksOf('storm', 'ipad', 'tornado', 1);
    at13 = await blocksOf('storm', 'ipad', 'tornado', 1.3);
  });
  const named = (blocks: ShadeBlock[], name: string): BlockRect => blocks.find((block) => block.name.split(' + ').includes(name))!.rect;

  it('Storm on iPad under tornado at 1.3: each stated box holds the type as MEASURED on the page', () => {
    // The type as drawn at 1.3 (this file's first lines): right side and foot of each.
    const drawn = { title: [319.1, 202.4], 'fact:0': [161.5, 287.8], 'fact:1': [277.7, 271.2] } as const;
    for (const [name, [typeRight, typeFoot]] of Object.entries(drawn)) {
      expect(right(named(at13, name)), name).toBeGreaterThanOrEqual(typeRight);
      expect(foot(named(at13, name)), name).toBeGreaterThanOrEqual(typeFoot);
      // The find: the same box at 1 ends short of that type on the right.
      expect(right(named(at1, name)), name).toBeLessThan(typeRight);
      // The parts hang by their left top, so no box starts further right or lower than at 1 (grown, the title's
      // box and the facts' tile one box and are one block, which starts at the title's corner).
      expect(named(at13, name).x, name).toBeLessThanOrEqual(named(at1, name).x);
      expect(named(at13, name).y, name).toBeLessThanOrEqual(named(at1, name).y);
    }
  });

  it('at 1.3 the title and the two facts are one block from the title\'s corner; at 1 they are three', () => {
    expect(at1.map((block) => block.name).filter((name) => /title|fact/.test(name))).toEqual(['title', 'fact:0', 'fact:1']);
    const one = at13.filter((block) => /title|fact/.test(block.name));
    expect(one.map((block) => block.name)).toEqual(['title + fact:0 + fact:1']);
    expect(one[0]!.rect.x).toBe(44);
    expect(one[0]!.rect.y).toBe(117);
  });

  it('the switch\'s block is the pill\'s own rectangle at every text size: it is not grown here', () => {
    expect(named(at13, 'tab-pill')).toEqual(named(at1, 'tab-pill'));
  });

  it('where no text size is given and no page stands, the blocks are the blocks at 1 on every screen and size', async () => {
    let blocks = 0;
    for (const route of ROUTES) {
      for (const size of ['desktop', 'ipad', 'iphone'] as const) {
        const plain = await blocksOf(route, size, 'sunny');
        expect(plain, `${route} ${size}`).toEqual(await blocksOf(route, size, 'sunny', 1));
        blocks += plain.length;
        // At 1.3 no part loses its shade: the same parts are named.
        const said = (list: ShadeBlock[]): string[] => list.flatMap((block) => block.name.split(' + ')).sort();
        expect(said(await blocksOf(route, size, 'sunny', 1.3)), `${route} ${size} at 1.3`).toEqual(said(plain));
      }
    }
    expect(blocks).toBeGreaterThan(40);
  });
});
