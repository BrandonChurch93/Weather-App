// Tonight and This week on the Short layout (a phone on its side, a wide low window): the words that name the
// world's things. kit/spec/SCREENS.md 2, Short layout: "Tonight, This week, Storm and the reading pages keep their
// text block left and their object right, with the bottom row and facts along the foot". Before this file the two
// screens gave their title alone: the ribbon had no hour and no temperature, the pillars no day and no number.
// Held here: the hours stand over the ribbon and the days under the pillars WHERE THE STAGE DRAWS THEM (a short
// frame is staged as the nearest reference frame), inside the frame, apart from each other and clear of the title.
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { screenValues, setValues } from '../src/data/load';
import { stagingOf } from '../src/scenes/staging';
import { placeStyle } from '../src/ui/frame/PartView';
import { frameLayout } from '../src/ui/layout/layout';
import type { ScreenDefinition, ScreenPart, ScreenProps, Values } from '../src/ui/screens/contract';
import { SCREENS } from '../src/ui/screens/registry';
import { stagedFrame, stagingNear } from '../src/ui/screens/shared/staged';
import { SHORT_COLUMN } from '../src/ui/screens/week';
import { diskSet, SHOWCASE } from './dataSet';

const CONFIG = JSON.parse(readFileSync('config/showcase.json', 'utf8'));
const never = () => undefined;
/** A phone on its side, the two short wide windows of the frame's short face, the least Short frame, and one nearer iPad's shape. */
const SIZES = [[667, 375], [704, 396], [852, 393], [560, 340], [620, 430]] as const;

function propsOf(size: readonly [number, number], values: Values, more: Partial<ScreenProps> = {}): ScreenProps {
  return {
    frame: frameLayout(size[0], size[1]),
    address: { ...parseAddress('#/', CONFIG), place: 'denver-co', mode: 'capture' },
    nav: { go: never, set: never, back: never, openSearch: never, closeSearch: never, askLocation: never, href: () => '' },
    values,
    state: { name: null, words: [], slot: null, note: null, bare: false },
    time: { motionBars: 0, worldMinutes: 0 },
    reducedMotion: false,
    ...more,
  } as unknown as ScreenProps;
}
const partsOf = (route: string, props: ScreenProps): ScreenPart[] => (SCREENS as unknown as Record<string, ScreenDefinition>)[route]!.parts(props);
/** A part's box in px of the frame, as the frame places it (a part hung by its centre has its left edge half its width back). */
function boxOf(part: ScreenPart, props: ScreenProps): { x: number; y: number; width: number; height: number } {
  const style = placeStyle(part.at, props.frame);
  const width = (style.width as number | undefined) ?? 0;
  const left = (style.left as number) - (part.at.hang?.[0] === 'centre' ? width / 2 : 0);
  return { x: left, y: style.top as number, width, height: (style.height as number | undefined) ?? 0 };
}

describe('Short: the words that name the world\'s things stand where the stage draws them', () => {
  let showcase: Values;
  beforeAll(async () => {
    showcase = screenValues(setValues(await diskSet(SHOWCASE), 'showcase'), 'denver-co') as unknown as Values;
  });

  it('every size here is the Short layout, and the interface names the staging the stage names', () => {
    for (const size of SIZES) expect(propsOf(size, showcase).frame.layout, size.join('x')).toBe('short');
    for (let W = 320; W <= 1300; W += 20) for (let H = 240; H <= 660; H += 20) expect(stagingNear(W, H), `${W}x${H}`).toBe(stagingOf('short', W, H, CONFIG));
  });

  it('a frame of the three is its own staging; a short one is laid as its staging, from the centre and the middle', () => {
    const desktop = frameLayout(1408, 792);
    expect(stagedFrame(desktop)).toEqual({ as: 'desktop', laid: desktop });
    const { as, laid } = stagedFrame(frameLayout(704, 396));
    expect(as).toBe('desktop');
    expect(laid.x(704, 'centre')).toBe(352);
    expect(laid.y(396, 'middle')).toBe(198);
    expect(laid.x(234.8, 'centre')).toBeCloseTo(117.4, 6);
    // A wider frame: the picture keeps its height's scale and stands on the frame's middle column.
    const wide = stagedFrame(frameLayout(852, 393)).laid;
    expect(wide.s).toBeCloseTo(393 / 792, 9);
    expect(wide.x(704, 'centre')).toBe(426);
  });

  it('This week: seven days, each a column on its own pillar, along the foot, inside the frame and apart', () => {
    for (const size of SIZES) {
      const props = propsOf(size, showcase);
      const days = partsOf('week', props).filter((part) => part.name.startsWith('day:'));
      expect(days.map((part) => part.name), size.join('x')).toEqual([0, 1, 2, 3, 4, 5, 6].map((d) => `day:${d}`));
      const boxes = days.map((part) => boxOf(part, props));
      for (const box of boxes) {
        expect(box.width).toBe(SHORT_COLUMN.width);
        expect(box.x, size.join('x')).toBeGreaterThanOrEqual(0);
        expect(box.x + box.width, size.join('x')).toBeLessThanOrEqual(size[0]);
        expect(box.y + box.height, size.join('x')).toBeLessThanOrEqual(size[1] - props.frame.margin + 1e-9);
        expect(box.y, size.join('x')).toBeGreaterThan(size[1] / 2);
      }
      for (let d = 1; d < boxes.length; d += 1) expect(boxes[d]!.x - (boxes[d - 1]!.x + boxes[d - 1]!.width), `${size.join('x')} day ${d}`).toBeGreaterThanOrEqual(8);
      // The row is the picture's row: centred on the frame's middle column as the pillars are.
      const middle = (boxes[0]!.x + boxes[6]!.x + boxes[6]!.width) / 2;
      const { as, laid } = stagedFrame(props.frame);
      expect(middle, size.join('x')).toBeCloseTo(laid.x(as === 'desktop' ? 234.8 + 3 * 156.4 : 181 + 3 * 138.7, 'centre'), 6);
    }
  });

  it('Tonight: the labelled hours of the staging, each over the ribbon, inside the frame, apart, under the title', () => {
    for (const size of SIZES) {
      const props = propsOf(size, showcase);
      const parts = partsOf('tonight', props);
      const hours = parts.filter((part) => part.name.startsWith('hour:'));
      expect(hours.map((part) => part.name), size.join('x')).toEqual([0, 2, 4, 6, 8, 10, 12, 14, 16].map((k) => `hour:${k}`));
      expect(parts.some((part) => part.name === 'own:travel'), size.join('x')).toBe(true);
      const boxes = hours.map((part) => boxOf(part, props));
      const title = boxOf(parts.find((part) => part.title)!, props);
      for (const box of boxes) {
        expect(box.x, size.join('x')).toBeGreaterThanOrEqual(0);
        expect(box.x + box.width, size.join('x')).toBeLessThanOrEqual(size[0]);
        // Under the row of the pill and the search button; under the title block where it stands in the title's column.
        expect(box.y, size.join('x')).toBeGreaterThan(props.frame.top + 44);
        if (box.x < props.frame.margin + 300) expect(box.y, size.join('x')).toBeGreaterThan(title.y + 40);
        expect(box.y, size.join('x')).toBeLessThan(size[1] * 0.6);
      }
      for (let i = 1; i < boxes.length; i += 1) expect(boxes[i]!.x - (boxes[i - 1]!.x + boxes[i - 1]!.width), `${size.join('x')} point ${i}`).toBeGreaterThanOrEqual(4);
    }
  });

  it('a bare state and Glance keep the title alone', () => {
    const bare = propsOf([704, 396], showcase, { state: { name: null, words: [], slot: null, note: null, bare: true } } as unknown as Partial<ScreenProps>);
    for (const route of ['week', 'tonight']) {
      expect(partsOf(route, bare).filter((part) => /^(day|hour):/.test(part.name)), route).toEqual([]);
      const glance = propsOf([320, 240], showcase);
      expect(glance.frame.layout).toBe('glance');
      expect(partsOf(route, glance).filter((part) => /^(day|hour):|^own:/.test(part.name)), route).toEqual([]);
    }
  });
});
