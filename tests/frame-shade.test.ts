// The type blocks of a frame for the scene's soft shade (src/ui/frame/shade.ts; kit/spec/SCREENS.md 8): a part is
// a block by the box it states, parts that tile one box are one block, a part on glass or not yet arrived is left
// out, the tab pill is none, each block carries the share its type is seen at, and the list is never
// longer than the stage's most. The last test counts the parts of the real screens that state no box: that number
// may only fall.
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import { screenValues, setValues } from '../src/data/load';
import { moveNow, moverOfMove, type MoveNow } from '../src/motion';
import { placeStyle } from '../src/ui/frame/PartView';
import { interfacePanels, type InterfacePanel, type WordWidth } from '../src/ui/frame/panels';
import { SHADE_LIMIT_WHITE, TILES_WITHIN, partBlockRect, shadeBlocksOf, unboxed, type BlockPart, type ShadeSide } from '../src/ui/frame/shade';
import { frameLayout } from '../src/ui/layout/layout';
import type { OpeningView, ScreenDefinition, ScreenPart, ScreenProps, Values } from '../src/ui/screens/contract';
import { screenPanels } from '../src/ui/screens/icons';
import { SCREENS } from '../src/ui/screens/registry';
import { SHADE_BLOCKS_MOST } from '../src/world/shared/shade';
import { diskSet, SHOWCASE } from './dataSet';

const CONFIG = JSON.parse(readFileSync('config/showcase.json', 'utf8')) as AppConfig;
const SIZES = { desktop: [1408, 792], ipad: [1194, 834], iphone: [393, 852] } as const;
type Layout = keyof typeof SIZES;
const LAYOUTS = ['desktop', 'ipad', 'iphone'] as const;
const ROUTES = ['', 'tonight', 'week', 'wind', 'humidity', 'pressure', 'sun', 'moon', 'map', 'storm', 'warning', 'places', 'sources', 'search'] as const;
const IPHONE_INSETS = { top: 54, right: 0, bottom: 22, left: 0 };
const never = () => undefined;
/** A word's width as the tests of the face give it: 8 px a letter, 9 lit. */
const wide: WordWidth = (word, lit) => word.length * (lit ? 9 : 8);
const frameOf = (layout: Layout) => frameLayout(SIZES[layout][0], SIZES[layout][1], layout === 'iphone' ? IPHONE_INSETS : undefined);
const on = (hash: string) => parseAddress(hash, CONFIG);

function propsOf(hash: string, layout: Layout, values: Values, more: Partial<ScreenProps> = {}): ScreenProps {
  return {
    frame: frameOf(layout),
    address: { ...on(hash), place: 'denver-co', mode: 'capture' },
    nav: { go: never, set: never, back: never, openSearch: never, closeSearch: never, askLocation: never, href: () => '' },
    values,
    state: { name: null, words: [], slot: null, note: null, bare: false },
    time: { motionBars: 0, worldMinutes: 0 },
    reducedMotion: false,
    ...more,
  } as unknown as ScreenProps;
}
const partsOf = (props: ScreenProps): ScreenPart[] => (SCREENS as unknown as Record<string, ScreenDefinition>)[props.address.route]!.parts(props);
const sideOf = (props: ScreenProps): ShadeSide => ({ props, parts: partsOf(props) });
const panelsOf = (props: ScreenProps): InterfacePanel[] => [...interfacePanels(props.address, props.frame, null, wide).panels, ...screenPanels(props)];
const blocksOf = (props: ScreenProps, most = SHADE_BLOCKS_MOST) => shadeBlocksOf(sideOf(props), null, panelsOf(props), most);

/** A part of a made-up screen: a box in CSS px of the frame. */
const part = (name: string, x: number, y: number, width?: number, height?: number, more: Partial<ScreenPart> = {}): ScreenPart =>
  ({ name, at: { x, y, width, height, space: 'frame' }, content: null, ...more }) as ScreenPart;
const desktop = frameOf('desktop');
const made = (parts: ScreenPart[], more: Partial<ShadeSide['props']> = {}, hash = '#/'): ShadeSide => ({ props: { address: on(hash), frame: desktop, ...more }, parts });
const opening = (shares: Partial<OpeningView['parts']>): OpeningView => ({ state: 'opening', parts: { condition: 1, readings: 1, hours: 1, week: 1, 'tab-pill': 1, ...shares }, numbers: true, words: false });

describe('the box of a part of type', () => {
  it('is the part own stated box, by the frame own arithmetic', () => {
    const frame = frameOf('ipad');
    const one: BlockPart = { name: 'own:one', at: { x: 100, y: 200, width: 50, height: 20 } };
    const style = placeStyle(one.at, frame);
    expect(partBlockRect(one, frame)).toEqual({ x: style.left, y: style.top, width: style.width, height: style.height });
  });

  it('hangs as the part hangs: a part centred on its x has its block centred on it', () => {
    expect(partBlockRect({ name: 'own:label', at: { x: 300, y: 100, space: 'frame', hang: ['centre', 'top'] }, block: { width: 60, height: 40 } }, desktop)).toEqual({ x: 270, y: 100, width: 60, height: 40 });
    expect(partBlockRect({ name: 'own:mark', at: { x: 300, y: 100, space: 'frame', hang: ['right', 'middle'] }, block: { width: 60, height: 40 } }, desktop)).toEqual({ x: 240, y: 80, width: 60, height: 40 });
  });

  it('a stated block wins over the part own box, with its own corner, and is scaled as the part is', () => {
    const frame = frameOf('ipad');
    const got = partBlockRect({ name: 'hero', at: { x: 50, y: 150, width: 400, height: 300 }, block: { x: -4, y: 10, width: 330, height: 200 } }, frame)!;
    const style = placeStyle({ x: 50, y: 150 }, frame);
    expect(got.x).toBeCloseTo((style.left as number) - 4 * frame.s, 9);
    expect(got.y).toBeCloseTo((style.top as number) + 10 * frame.s, 9);
    expect(got.width).toBeCloseTo(330 * frame.s, 9);
    expect(got.height).toBeCloseTo(200 * frame.s, 9);
  });

  it('no block: a part that says so, and a part that states no box', () => {
    expect(partBlockRect({ name: 'own:swipe', at: { x: 0, y: 0, width: 100, height: 100 }, block: false }, desktop)).toBeNull();
    expect(partBlockRect({ name: 'place', at: { x: 50, y: 47 } }, desktop)).toBeNull();
    expect(partBlockRect({ name: 'hour:0', at: { x: 50, y: 47, width: 72 } }, desktop)).toBeNull();
    expect(partBlockRect({ name: 'hour:0', at: { x: 50, y: 47, width: 72 }, block: { height: 30 } }, desktop)).not.toBeNull();
    expect(unboxed([{ name: 'place', at: { x: 50, y: 47 } }, { name: 'own:swipe', at: { x: 0, y: 0 }, block: false }, { name: 'day:0', at: { x: 0, y: 0, width: 10, height: 10 } }], desktop)).toEqual(['place']);
  });
});

describe('the type blocks of a frame', () => {
  it('parts that tile one box are one block; parts that stand apart stay apart', () => {
    const row = [0, 1, 2, 3].map((i) => part(`day:${i}`, 100 + 164 * i, 700, 120, 48));
    const far = [part('label:a', 100, 100, 60, 40), part('label:b', 500, 300, 60, 40)];
    const got = shadeBlocksOf(made([...row, ...far]), null, [], SHADE_BLOCKS_MOST);
    expect(got).toEqual([
      { rect: { x: 100, y: 700, width: 612, height: 48 }, limit: SHADE_LIMIT_WHITE },
      { rect: { x: 100, y: 100, width: 60, height: 40 }, limit: SHADE_LIMIT_WHITE },
      { rect: { x: 500, y: 300, width: 60, height: 40 }, limit: SHADE_LIMIT_WHITE },
    ]);
    expect(TILES_WITHIN).toBeGreaterThan(1);
  });

  it('a merged block keeps the strictest of its limits', () => {
    const got = shadeBlocksOf(made([part('a', 0, 0, 100, 20, { block: { limit: 0.115 } }), part('b', 0, 20, 100, 20), part('c', 0, 40, 100, 20, { block: { limit: 0.141 } })]), null, [], SHADE_BLOCKS_MOST);
    expect(got).toEqual([{ rect: { x: 0, y: 0, width: 100, height: 60 }, limit: 0.115 }]);
  });

  it('never more than the most: beyond it the two that stand nearest are made one', () => {
    // Five boxes on one line, the gaps 300, 30, 300 and 200 px (none tiles with its neighbour): with room for four the pair 30 apart is made one, with room for three the pair 200 apart after it.
    const five = [part('a', 0, 0, 20, 20), part('b', 320, 0, 20, 20), part('c', 370, 0, 20, 20), part('d', 690, 0, 20, 20), part('e', 910, 0, 20, 20)];
    expect(shadeBlocksOf(made(five), null, [], 5)).toHaveLength(5);
    expect(shadeBlocksOf(made(five), null, [], 4).map((block) => block.rect)).toEqual([
      { x: 0, y: 0, width: 20, height: 20 }, { x: 320, y: 0, width: 70, height: 20 }, { x: 690, y: 0, width: 20, height: 20 }, { x: 910, y: 0, width: 20, height: 20 },
    ]);
    expect(shadeBlocksOf(made(five), null, [], 3).map((block) => block.rect)).toEqual([
      { x: 0, y: 0, width: 20, height: 20 }, { x: 320, y: 0, width: 70, height: 20 }, { x: 690, y: 0, width: 240, height: 20 },
    ]);
    const many = Array.from({ length: 40 }, (_, i) => part(`label:${i}`, (i % 8) * 170, Math.floor(i / 8) * 150, 40, 30));
    expect(shadeBlocksOf(made(many), null, [], SHADE_BLOCKS_MOST)).toHaveLength(SHADE_BLOCKS_MOST);
  });

  it('a part whose middle lies on a glass panel is left out; one beside the panel is not; a dim is no ground', () => {
    const glass: InterfacePanel = { id: 'search-list', rect: { x: 1000, y: 100, width: 300, height: 200 }, radius: 8, kind: 'glass', brightness: 1, state: 'rest', phase: 1 };
    const dim: InterfacePanel = { id: 'search-dim', rect: { x: 0, y: 0, width: 1408, height: 792 }, radius: 0, kind: 'dim', brightness: 0.72, state: 'rest', phase: 1 };
    const parts = [part('title', 1010, 110, 280, 40), part('place', 50, 47, 200, 40)];
    expect(shadeBlocksOf(made(parts), null, [dim, glass], SHADE_BLOCKS_MOST)).toEqual([{ rect: { x: 50, y: 47, width: 200, height: 40 }, limit: SHADE_LIMIT_WHITE }]);
    // A panel that has not begun to arrive is no ground yet.
    expect(shadeBlocksOf(made(parts), null, [{ ...glass, phase: 0 }], SHADE_BLOCKS_MOST)).toHaveLength(2);
  });

  it('the tab pill is no block: it stands on glass in every layout (the lead, 5:59 AM MT, Dec 6, 2026)', () => {
    const pill: InterfacePanel = { id: 'tab-pill', rect: { x: 500, y: 20, width: 300, height: 44 }, radius: 22, kind: 'glass', brightness: 1, state: 'rest', phase: 1 };
    expect(shadeBlocksOf(made([]), null, [pill], SHADE_BLOCKS_MOST)).toEqual([]);
  });

  it('in the opening a part not yet arrived is left out, one arriving carries its share, and the place stands whole', () => {
    const parts = [part('place', 50, 47, 200, 40), part('reading:wind', 1058, 394, 140, 56), part('reading:humidity', 1208, 394, 140, 56), part('day:0', 152, 696, 120, 48)];
    const got = shadeBlocksOf(made(parts, { opening: opening({ readings: 0.4, week: 0 }) }), null, [], SHADE_BLOCKS_MOST);
    expect(got).toEqual([
      { rect: { x: 50, y: 47, width: 200, height: 40 }, limit: SHADE_LIMIT_WHITE },
      { rect: { x: 1058, y: 394, width: 290, height: 56 }, limit: SHADE_LIMIT_WHITE, share: 0.4 },
    ]);
  });

  it('in a move between two screens each side goes and comes by the screens own word', () => {
    const BEAT = 0.25;
    const ends = (hash: string) => ({ address: on(hash), layout: 'desktop' as const });
    const moveAt = (beats: number): MoveNow | null => moveNow(moverOfMove(ends('#/'), ends('#/wind'), 8, { reducedMotion: false }), 8 + beats * BEAT);
    const leaving = shadeBlocksOf(made([part('place', 50, 47, 200, 40)], { move: moveAt(0.5) }, '#/'), null, [], SHADE_BLOCKS_MOST);
    expect(leaving).toHaveLength(1);
    expect(leaving[0]!.share).toBeGreaterThan(0);
    expect(leaving[0]!.share).toBeLessThan(1);
    // No move, or a move that has ended: whole, and the share is left out.
    expect(shadeBlocksOf(made([part('place', 50, 47, 200, 40)], { move: null }), null, [], SHADE_BLOCKS_MOST)).toEqual([{ rect: { x: 50, y: 47, width: 200, height: 40 }, limit: SHADE_LIMIT_WHITE }]);
  });

  it('the two sides of a cross in one box are one block with both shares together, 1 at most', () => {
    const BEAT = 0.25;
    const [A, B] = ['#/?place=denver-co', '#/?place=nampa-id'];
    const ends = (hash: string) => ({ address: on(hash), layout: 'desktop' as const });
    const moveAt = (beats: number): MoveNow | null => moveNow(moverOfMove(ends(A), ends(B), 8, { reducedMotion: false }), 8 + beats * BEAT);
    for (const beats of [1.1, 1.5, 1.9]) {
      const move = moveAt(beats);
      const own = shadeBlocksOf(made([part('hero', 50, 150, 300, 200)], { move }, B), null, [], SHADE_BLOCKS_MOST);
      const both = shadeBlocksOf(made([part('hero', 50, 150, 300, 200)], { move }, B), made([part('hero', 50, 150, 300, 200)], { move }, A), [], SHADE_BLOCKS_MOST);
      expect(both).toHaveLength(1);
      expect(both[0]!.rect).toEqual({ x: 50, y: 150, width: 300, height: 200 });
      expect(both[0]!.share ?? 1).toBeGreaterThanOrEqual(own[0]?.share ?? 0);
      expect(both[0]!.share ?? 1).toBeLessThanOrEqual(1);
    }
  });

  it('nothing where the canvas is not seen or no interface is drawn', () => {
    const parts = [part('own:location', 20, 120, 353, 44)];
    expect(shadeBlocksOf({ props: { address: on('#/search'), frame: frameOf('iphone') }, parts }, null, [], SHADE_BLOCKS_MOST)).toEqual([]);
    expect(shadeBlocksOf({ props: { address: { ...on('#/'), ui: false }, frame: desktop }, parts }, null, [], SHADE_BLOCKS_MOST)).toEqual([]);
    expect(shadeBlocksOf({ props: { address: on('#/'), frame: frameLayout(320, 240) }, parts }, null, [], SHADE_BLOCKS_MOST)).toEqual([]);
  });
});

describe('the type blocks of the real screens', () => {
  let showcase: Values;
  beforeAll(async () => {
    showcase = screenValues(setValues(await diskSet(SHOWCASE), 'showcase'), 'denver-co') as unknown as Values;
  });

  it('Desktop Now: the right column (the hours list and the four readings under it, which tile one box) and the week row', () => {
    const got = blocksOf(propsOf('#/', 'desktop', showcase));
    const round = (rect: { x: number; y: number; width: number; height: number }) => [rect.x, rect.y, rect.width, rect.height].map((n) => Math.round(n * 10) / 10);
    expect(got.map((block) => round(block.rect))).toEqual([
      // The hours list 1058, 150, 300 by 216 and the readings 1058, 394, 290 by 122.
      [1058, 150, 300, 366],
      // The seven days, 120 wide, from 152 to 1255.4.
      [152, 696, 1103.4, 48],
    ]);
    for (const block of got) expect(block).toEqual({ rect: block.rect, limit: SHADE_LIMIT_WHITE });
    // The place and the hero state no box yet: they are not handed, and the count below holds them.
    expect(unboxed(partsOf(propsOf('#/', 'desktop', showcase)), desktop)).toEqual(['place', 'hero', 'own:swipe']);
  });

  it('every screen on every layout: no more than the most, every block inside the frame, the same list twice', () => {
    for (const route of ROUTES) {
      for (const layout of LAYOUTS) {
        const props = propsOf(`#/${route}`, layout, showcase);
        const got = blocksOf(props);
        expect(got.length, `${route} ${layout}`).toBeLessThanOrEqual(SHADE_BLOCKS_MOST);
        expect(blocksOf(props)).toEqual(got);
        for (const block of got) {
          expect(block.rect.width, `${route} ${layout}`).toBeGreaterThan(0);
          expect(block.rect.height, `${route} ${layout}`).toBeGreaterThan(0);
          expect(block.rect.x + block.rect.width, `${route} ${layout}`).toBeGreaterThan(0);
          expect(block.rect.x, `${route} ${layout}`).toBeLessThan(props.frame.W);
          expect(block.rect.y, `${route} ${layout}`).toBeLessThan(props.frame.H);
          expect(block.limit).toBeGreaterThan(0);
        }
      }
    }
  });

  it('the parts that state no box, counted: the number may only fall', () => {
    // MEASURED Dec 6, 2026 on the showcase day at Denver, 14 routes: 378 parts, 285 with no box. A screen states a
    // part's type with `block` (src/ui/screens/contract.ts) and the number falls; it is never raised.
    const NO_BOX_AT_MOST = { desktop: 90, ipad: 104, iphone: 91 } as const;
    const found = { desktop: 0, ipad: 0, iphone: 0 };
    let all = 0;
    for (const route of ROUTES) {
      for (const layout of LAYOUTS) {
        const props = propsOf(`#/${route}`, layout, showcase);
        const parts = partsOf(props);
        all += parts.length;
        found[layout] += unboxed(parts, props.frame).length;
      }
    }
    expect(all).toBeGreaterThan(0);
    for (const layout of LAYOUTS) expect(found[layout], `${layout}: parts with no box`).toBeLessThanOrEqual(NO_BOX_AT_MOST[layout]);
  });
});
