// Type that names a 3D thing travels with the thing (the lead's rulings of Dec 8, 2026, 1:45 and 2:10 PM MT, by
// kit/spec/SCREENS.md, "Each block stays fixed to the corner or edge it is nearest in the reference" and "The 3D
// objects stay centred in the room left between the blocks"). A thing staged by the camera alone stands where the
// reference picture's own px falls under the camera's fit: the reference frame times s, half of the room left over on
// each side, across and down. A label of such a thing is laid by the layout's sum from the same middle, so on a frame
// wider or taller than the reference's shape the two do not part, and on a frame of the reference's shape nothing moves.
// One label of each site: Storm's ladder, the marks of an instrument (Wind, Pressure, Sun), This week's day columns,
// Tonight's hour labels and its travelling label's points, and Now's row of day words, whose plates stand on them.
// The fit is one sum on all three layouts (the stage's word of Dec 8, 2:24 PM MT: the layout's own reference frame,
// its own s, iPhone's held between its low and high, no inset known to it), so the four sites are held on iPad and
// iPhone frames too. Now's row is held on Desktop alone: on iPad the camera lays the hero on the page's own ring
// (`format.ring`), which is laid from the corner, so there the row keeps its distance to the ring; on iPhone the row
// is laid by the bands.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import { createSource } from '../src/data/source';
import { screenPropsOf } from '../src/ui/frame/face';
import { placeStyle } from '../src/ui/frame/PartView';
import { weekColumns } from '../src/ui/frame/week';
import { frameLayout, type FrameLayout, type Insets } from '../src/ui/layout/layout';
import { ringSeen } from '../src/ui/screens/now/ringSeen';
import type { Navigation, ScreenDefinition, ScreenPart, ScreenProps, Values } from '../src/ui/screens/contract';
import { SCREENS } from '../src/ui/screens/registry';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const places = async () => JSON.parse(readFileSync('data/places/places.json', 'utf8')) as unknown;
const NONE: Insets = { top: 0, right: 0, bottom: 0, left: 0 };
const NOTCH: Insets = config.sizes.iphone.insets;

/** Desktop frames wider or taller than the reference's shape: the room left over is 440 px a side, 324 px over and under, 180 px over and under. */
const ROOMY: Frame[] = [['desktop', 3440, 1440, NONE], ['desktop', 1408, 1440, NONE], ['desktop', 1920, 1440, NONE]];
/** Desktop frames of the reference's shape: no room is left over. */
const SHAPED: Frame[] = [['desktop', 1408, 792, NONE], ['desktop', 1920, 1080, NONE], ['desktop', 2560, 1440, NONE]];
/** iPad and iPhone frames not of their reference's shape, and iPhone's own with no inset at its head (the fit knows none). */
const ROOMY_SMALL: Frame[] = [['ipad', 1024, 768, NONE], ['ipad', 960, 838, NONE], ['iphone', 430, 932, NOTCH], ['iphone', 393, 852, NONE]];
/** The reference frames of iPad and iPhone. */
const SHAPED_SMALL: Frame[] = [['ipad', 1194, 834, NONE], ['iphone', 393, 852, NOTCH]];
type Frame = [layout: 'desktop' | 'ipad' | 'iphone', W: number, H: number, insets: Insets];

/** The sites: a route, the first part of the name of its labels, and the frames it is held on. */
const SITES: [name: string, route: string, start: string, roomy: Frame[], shaped: Frame[]][] = [
  ['Storm\'s ladder', 'storm', 'own:rod-', [...ROOMY, ...ROOMY_SMALL], [...SHAPED, ...SHAPED_SMALL]],
  ['Wind\'s letters', 'wind', 'own:mark-', [...ROOMY, ...ROOMY_SMALL], [...SHAPED, ...SHAPED_SMALL]],
  ['Pressure\'s LOW and HIGH', 'pressure', 'own:mark-', [...ROOMY, ...ROOMY_SMALL], [...SHAPED, ...SHAPED_SMALL]],
  ['Sun\'s two times', 'sun', 'own:mark-', [...ROOMY, ...ROOMY_SMALL], [...SHAPED, ...SHAPED_SMALL]],
  ['This week\'s day columns', 'week', 'day:', [...ROOMY, ...ROOMY_SMALL], [...SHAPED, ...SHAPED_SMALL]],
  ['Tonight\'s hour labels', 'tonight', 'hour:', [...ROOMY, ...ROOMY_SMALL], [...SHAPED, ...SHAPED_SMALL]],
  ['Now\'s day words', '', 'day:', ROOMY, SHAPED],
];
const titleOf = ([layout, W, H, insets]: Frame): string => `${layout} ${W} x ${H}${layout === 'iphone' ? (insets === NONE ? ', no inset' : ', its insets') : ''}`;
const frameOf = ([layout, W, H, insets]: Frame): FrameLayout => {
  const frame = frameLayout(W, H, insets);
  expect(frame.layout).toBe(layout);
  return frame;
};

async function propsFor(route: string, frame: FrameLayout): Promise<ScreenProps> {
  const address = parseAddress(`http://app.invalid/index.html?mode=capture&size=desktop#/${route}`, config);
  const source = createSource(config, address, { places });
  await source.load(address);
  const values = source.values(address, Date.parse(config.showcase.moment)) as unknown as Values;
  return screenPropsOf({ frame, address, nav: { go: () => undefined, set: () => undefined } as unknown as Navigation, values, motionBars: 0, worldMinutes: 600, reducedMotion: false, moving: null, opening: null, hours: null, timeBar: null, touch: null, scroll: null });
}
const partsOf = (props: ScreenProps): ScreenPart[] => (SCREENS as unknown as Record<string, ScreenDefinition>)[props.address.route]!.parts(props);

/** The camera's fit: where a px of the layout's reference picture stands on a frame. */
function fit(frame: FrameLayout, x: number, y: number): { x: number; y: number } {
  const reference = config.sizes[frame.layout as 'desktop' | 'ipad' | 'iphone'];
  return { x: x * frame.s + (frame.W - reference.width * frame.s) / 2, y: y * frame.s + (frame.H - reference.height * frame.s) / 2 };
}
/** A label's hanging point as the page places it. */
function laid(part: ScreenPart, frame: FrameLayout): { x: number; y: number } {
  const style = placeStyle(part.at, frame);
  return { x: style.left as number, y: style.top as number };
}
/** The points an element is handed, its own or those of the first child that is handed some (the screen wraps a part's content). */
function pointsIn(element: unknown): { x: number; y: number }[] {
  const props = (element as { props?: { points?: { x: number; y: number }[]; children?: unknown } } | null | undefined)?.props;
  return props === undefined ? [] : props.points ?? pointsIn(props.children);
}
async function labelsOf(route: string, start: string, frame: FrameLayout): Promise<ScreenPart[]> {
  return partsOf(await propsFor(route, frame)).filter((part) => part.name.startsWith(start));
}

describe('type that names a 3D thing travels with the thing', () => {
  describe.each(SITES)('%s', (_name, route, start, roomy, shaped) => {
    it.each(roomy.map((one) => [titleOf(one), one] as const))('%s: every label stands where the camera\'s fit puts its px of the reference picture', async (_title, one) => {
      const frame = frameOf(one);
      const labels = await labelsOf(route, start, frame);
      expect(labels.length).toBeGreaterThan(0);
      for (const label of labels) {
        expect(label.at.space ?? 'reference', label.name).toBe('reference');
        const on = laid(label, frame), thing = fit(frame, label.at.x, label.at.y);
        expect([label.name, on.x - thing.x, on.y - thing.y]).toEqual([label.name, expect.closeTo(0, 6), expect.closeTo(0, 6)]);
      }
    });

    it.each(shaped.map((one) => [titleOf(one), one] as const))('%s: every label stands where the sum from the corner puts it, as it did', async (_title, one) => {
      const frame = frameOf(one);
      const labels = await labelsOf(route, start, frame);
      expect(labels.length).toBeGreaterThan(0);
      for (const label of labels) {
        const on = laid(label, frame);
        expect([label.name, on.x, on.y]).toEqual([label.name, expect.closeTo(frame.x(label.at.x), 6), expect.closeTo(frame.y(label.at.y), 6)]);
      }
    });
  });

  it.each([...ROOMY, ...SHAPED, ...ROOMY_SMALL, ...SHAPED_SMALL].map((one) => [titleOf(one), one] as const))('%s: the points Tonight\'s travelling label runs on are its hour labels\' own', async (_title, one) => {
    const frame = frameOf(one);
    const parts = partsOf(await propsFor('tonight', frame));
    const hours = parts.filter((part) => part.name.startsWith('hour:'));
    const travel = parts.find((part) => part.name === 'own:travel');
    const points = pointsIn(travel?.content);
    expect(points).toHaveLength(hours.length);
    expect(points.length).toBeGreaterThan(1);
    hours.forEach((hour, i) => {
      const thing = fit(frame, hour.at.x, hour.at.y);
      expect([hour.name, points[i]!.x - thing.x, points[i]!.y - thing.y]).toEqual([hour.name, expect.closeTo(0, 6), expect.closeTo(0, 6)]);
    });
  });

  it.each([...ROOMY, ...SHAPED].map((one) => [titleOf(one), one] as const))('%s: the columns Now hands the stage for its plates are the middles and the top of its day words', async (_title, one) => {
    const frame = frameOf(one);
    const days = await labelsOf('', 'day:', frame);
    const columns = weekColumns(frame);
    expect(columns).not.toBeNull();
    expect(days).toHaveLength(columns!.xs.length);
    days.forEach((day, d) => {
      const on = laid(day, frame);
      expect([day.name, on.x + ((day.at.width ?? 0) * frame.s) / 2 - columns!.xs[d]!, on.y - columns!.top]).toEqual([day.name, expect.closeTo(0, 6), expect.closeTo(0, 6)]);
    });
  });

  it.each(ROOMY_SMALL.filter(([layout]) => layout === 'ipad').map((one) => [titleOf(one), one] as const))('%s: Now\'s day words keep their distance to the ring the hero is laid on, the reference\'s times s', async (_title, one) => {
    const frame = frameOf(one), reference = frameOf(SHAPED_SMALL[0]!);
    const here = await labelsOf('', 'day:', frame), there = await labelsOf('', 'day:', reference);
    const ring = ringSeen(frame), ringThere = ringSeen(reference);
    expect(ring).not.toBeNull();
    expect(here).toHaveLength(there.length);
    expect(here.length).toBeGreaterThan(0);
    here.forEach((day, d) => {
      const on = laid(day, frame), was = laid(there[d]!, reference);
      expect([day.name, on.x - ring!.x, on.y - ring!.y]).toEqual([day.name, expect.closeTo((was.x - ringThere!.x) * frame.s, 6), expect.closeTo((was.y - ringThere!.y) * frame.s, 6)]);
    });
  });
});
