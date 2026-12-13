// Tonight and This week on the Short layout (a phone on its side, a wide low window): the words that name the
// world's things. kit/spec/SCREENS.md 2, Short layout: "Tonight, This week, Storm and the reading pages keep their
// text block left and their object right, with the bottom row and facts along the foot". Before this file the two
// screens gave their title alone: the ribbon had no hour and no temperature, the pillars no day and no number.
// Held here: the hours stand over the ribbon and the days under the pillars WHERE THE STAGE DRAWS THEM (a short
// frame is staged as the nearest reference frame, by the fitted framing or by Short's own: the interface's framing
// is held to the stage's camera), inside the frame, apart from each other and clear of the title.
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { screenValues, setValues } from '../src/data/load';
import type { AppConfig } from '../src/core/config';
import type { WorldFormat } from '../src/core/frame';
import { restCamera, screenRest } from '../src/scenes/camera';
import { stagingOf } from '../src/scenes/staging';
import { placeStyle } from '../src/ui/frame/PartView';
import { frameLayout } from '../src/ui/layout/layout';
import type { ScreenDefinition, ScreenPart, ScreenProps, Values } from '../src/ui/screens/contract';
import { SCREENS } from '../src/ui/screens/registry';
import { stagedOn, stagingNear } from '../src/ui/screens/shared/staged';
import { SHORT_COLUMN } from '../src/ui/screens/week';
import { diskSet, SHOWCASE } from './dataSet';

const CONFIG = JSON.parse(readFileSync('config/showcase.json', 'utf8')) as AppConfig;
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

  it('a frame of the three is laid from its centre and middle; a short one by the framing of the stage\'s own camera', () => {
    const desktop = stagedOn(frameLayout(1408, 792), 'week');
    expect([desktop.as, desktop.scale, desktop.x(234.8), desktop.y(668)]).toEqual(['desktop', 1, 234.8, 668]);
    // Tonight's ribbon is as wide as the picture: the stage keeps the fitted framing, the picture on the frame's middle.
    const ribbon = stagedOn(frameLayout(704, 396), 'tonight');
    expect([ribbon.as, ribbon.scale, ribbon.x(704), ribbon.y(396)]).toEqual(['desktop', 0.5, 352, 198]);
    const wide = stagedOn(frameLayout(852, 393), 'tonight');
    expect(wide.scale).toBeCloseTo(393 / 792, 9);
    expect(wide.x(704)).toBeCloseTo(426, 9);
    // Every screen with a level rest value, every size: the place the interface gives the camera's axis and horizon is the camera's own, and its scale the focal length's.
    for (const size of SIZES) for (const screen of ['tonight', 'week', 'wind', 'humidity', 'pressure', 'sun', 'moon', 'storm', 'places']) {
      const staged = stagedOn(frameLayout(size[0], size[1]), screen);
      const format = { layout: staged.as, width: size[0], height: size[1], pixelRatio: 1, tier: 'final', capture: true, diagnostic: null, short: true } as unknown as WorldFormat;
      const rest = screenRest(CONFIG, screen, staged.as);
      const camera = restCamera(CONFIG, format, rest, 0);
      const focal = (CONFIG.camera as unknown as { focalPx: Record<string, number> }).focalPx[staged.as]!;
      expect(staged.x(rest.axisX), `${screen} ${size.join('x')} axis`).toBeCloseTo(camera.axisX, 6);
      expect(staged.y(rest.horizonY), `${screen} ${size.join('x')} horizon`).toBeCloseTo(camera.horizonY as number, 6);
      expect(staged.scale, `${screen} ${size.join('x')} scale`).toBeCloseTo(camera.focalPx / focal, 9);
    }
    // This week on Short is not the fitted picture: the pillars stand in the room right of the text column.
    const week = stagedOn(frameLayout(704, 396), 'week');
    expect(week.scale).toBeLessThan(0.5);
    expect(week.x(200)).toBeGreaterThanOrEqual(312);
  });

  it('This week: seven days in the pillars\' order along the foot, inside the frame and apart; each under its own pillar where the pillars leave the room', () => {
    for (const size of SIZES) {
      const props = propsOf(size, showcase);
      const days = partsOf('week', props).filter((part) => part.name.startsWith('day:'));
      expect(days.map((part) => part.name), size.join('x')).toEqual([0, 1, 2, 3, 4, 5, 6].map((d) => `day:${d}`));
      const boxes = days.map((part) => boxOf(part, props));
      for (const box of boxes) {
        expect(box.width).toBe(SHORT_COLUMN.width);
        expect(box.x, size.join('x')).toBeGreaterThanOrEqual(props.frame.margin - 1e-9);
        expect(box.x + box.width, size.join('x')).toBeLessThanOrEqual(size[0] - props.frame.margin + 1e-9);
        expect(box.y + box.height, size.join('x')).toBeLessThanOrEqual(size[1] - props.frame.margin + 1e-9);
        expect(box.y, size.join('x')).toBeGreaterThan(size[1] / 2);
      }
      for (let d = 1; d < boxes.length; d += 1) expect(boxes[d]!.x - (boxes[d - 1]!.x + boxes[d - 1]!.width), `${size.join('x')} day ${d}`).toBeGreaterThanOrEqual(SHORT_COLUMN.room - 1e-9);
      const staged = stagedOn(props.frame, 'week');
      const first = staged.as === 'desktop' ? 234.8 : 181;
      const step = staged.as === 'desktop' ? 156.4 : 138.7;
      if (step * staged.scale >= SHORT_COLUMN.width + SHORT_COLUMN.room) {
        boxes.forEach((box, d) => expect(box.x + box.width / 2, `${size.join('x')} day ${d}`).toBeCloseTo(staged.x(first + d * step), 6));
        // The type begins at or under the place the picture's own type begins under the pillars.
        expect(boxes[0]!.y, size.join('x')).toBeLessThanOrEqual(staged.y(staged.as === 'desktop' ? 668 : 716) + 1e-9);
      }
    }
    // A phone on its side from 640 px wide: the pillars stand 40 px apart or more, so each day stands under its own pillar
    // (at the old least step of 48 the days of 640 x 360 and 667 x 375 stood off theirs).
    for (const size of [[640, 360], [667, 375]] as const) {
      const frame = frameLayout(size[0], size[1]);
      const staged = stagedOn(frame, 'week');
      expect(156.4 * staged.scale, size.join('x')).toBeGreaterThanOrEqual(SHORT_COLUMN.width + SHORT_COLUMN.room);
      const days = partsOf('week', propsOf(size, showcase)).filter((part) => part.name.startsWith('day:'));
      days.forEach((part, d) => {
        const box = boxOf(part, propsOf(size, showcase));
        expect(box.x + box.width / 2, `${size.join('x')} day ${d}`).toBeCloseTo(staged.x(234.8 + d * 156.4), 6);
      });
    }
    // The smallest: the pillars stand nearer than the type can (31.5 px at 560 x 320), and the frame's edge holds the row
    // left of them; the row's middle stands no further than 24 px from the pillars' middle (48 px at the old least step).
    for (const size of [[560, 320], [568, 320]] as const) {
      const props = propsOf(size, showcase);
      const staged = stagedOn(props.frame, 'week');
      const boxes = partsOf('week', props).filter((part) => part.name.startsWith('day:')).map((part) => boxOf(part, props));
      const middle = boxes[3]!.x + boxes[3]!.width / 2;
      expect(Math.abs(middle - staged.x(234.8 + 3 * 156.4)), size.join('x')).toBeLessThanOrEqual(24);
      expect(boxes[1]!.x - boxes[0]!.x, size.join('x')).toBeCloseTo(SHORT_COLUMN.width + SHORT_COLUMN.room, 6);
    }
    // The two windows of the frame's short face: the days are on their pillars there.
    for (const size of [[704, 396], [852, 393]] as const) {
      const staged = stagedOn(frameLayout(size[0], size[1]), 'week');
      expect(156.4 * staged.scale, size.join('x')).toBeGreaterThanOrEqual(SHORT_COLUMN.width + SHORT_COLUMN.room);
    }
  });

  it('Tonight: the labelled hours of the staging, each over the ribbon, inside the frame, apart, under the title', () => {
    for (const size of SIZES) {
      const props = propsOf(size, showcase);
      const parts = partsOf('tonight', props);
      const hours = parts.filter((part) => part.name.startsWith('hour:'));
      // All nine on a phone on its side. On the least frames a point whose type would cross the title block's is not
      // written (tests/short-tonight.test.ts): the labelled hours are then some of the nine, in their order.
      const nine = [0, 2, 4, 6, 8, 10, 12, 14, 16].map((k) => `hour:${k}`);
      const names: string[] = hours.map((part) => part.name);
      if (size[0] >= 667) expect(names, size.join('x')).toEqual(nine);
      else {
        expect(nine.filter((name) => names.includes(name)), size.join('x')).toEqual(names);
        expect(names.length, size.join('x')).toBeGreaterThanOrEqual(7);
      }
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
