// Type that names a 3D thing travels with the thing (the lead's rulings of Dec 8, 2026, 1:45 and 2:10 PM MT, by
// kit/spec/SCREENS.md, "Each block stays fixed to the corner or edge it is nearest in the reference" and "The 3D
// objects stay centred in the room left between the blocks"). A thing staged by the camera alone stands where the
// reference picture's own px falls under the camera's fit: the reference frame times s, half of the room left over on
// each side, across and down. A label of such a thing is laid by the layout's sum from the same middle, so on a frame
// wider or taller than the reference's shape the two do not part, and on a frame of the reference's shape nothing moves.
// One label of each site: Storm's ladder, the marks of an instrument (Wind, Pressure, Sun), This week's day columns,
// Tonight's hour labels and its travelling label's points, and Now's row of day words, whose plates stand on them.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import { createSource } from '../src/data/source';
import { screenPropsOf } from '../src/ui/frame/face';
import { placeStyle } from '../src/ui/frame/PartView';
import { weekColumns } from '../src/ui/frame/week';
import { frameLayout, type FrameLayout } from '../src/ui/layout/layout';
import type { Navigation, ScreenDefinition, ScreenPart, ScreenProps, Values } from '../src/ui/screens/contract';
import { SCREENS } from '../src/ui/screens/registry';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const places = async () => JSON.parse(readFileSync('data/places/places.json', 'utf8')) as unknown;
const REFERENCE = config.sizes.desktop;

/** Frames wider or taller than the reference's shape: the room left over is 440 px a side, 324 px over and under, 180 px over and under. */
const ROOMY = [[3440, 1440], [1408, 1440], [1920, 1440]] as const;
/** Frames of the reference's shape: no room is left over. */
const SHAPED = [[1408, 792], [1920, 1080], [2560, 1440]] as const;

/** The sites: a route and the first part of the name of its labels. */
const SITES = [
  ['Storm\'s ladder', 'storm', 'own:rod-'],
  ['Wind\'s letters', 'wind', 'own:mark-'],
  ['Pressure\'s LOW and HIGH', 'pressure', 'own:mark-'],
  ['Sun\'s two times', 'sun', 'own:mark-'],
  ['This week\'s day columns', 'week', 'day:'],
  ['Tonight\'s hour labels', 'tonight', 'hour:'],
  ['Now\'s day words', '', 'day:'],
] as const;

async function propsFor(route: string, frame: FrameLayout): Promise<ScreenProps> {
  const address = parseAddress(`http://app.invalid/index.html?mode=capture&size=desktop#/${route}`, config);
  const source = createSource(config, address, { places });
  await source.load(address);
  const values = source.values(address, Date.parse(config.showcase.moment)) as unknown as Values;
  return screenPropsOf({ frame, address, nav: { go: () => undefined, set: () => undefined } as unknown as Navigation, values, motionBars: 0, worldMinutes: 600, reducedMotion: false, moving: null, opening: null, hours: null, timeBar: null, touch: null, scroll: null });
}
const partsOf = (props: ScreenProps): ScreenPart[] => (SCREENS as unknown as Record<string, ScreenDefinition>)[props.address.route]!.parts(props);

/** The camera's fit: where a px of the reference picture stands on a frame. */
function fit(frame: FrameLayout, x: number, y: number): { x: number; y: number } {
  return { x: x * frame.s + (frame.W - REFERENCE.width * frame.s) / 2, y: y * frame.s + (frame.H - REFERENCE.height * frame.s) / 2 };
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
  describe.each(SITES)('%s', (_name, route, start) => {
    it.each(ROOMY)('%i x %i: every label stands where the camera\'s fit puts its px of the reference picture', async (W, H) => {
      const frame = frameLayout(W, H);
      expect(frame.layout).toBe('desktop');
      const labels = await labelsOf(route, start, frame);
      expect(labels.length).toBeGreaterThan(0);
      for (const label of labels) {
        expect(label.at.space ?? 'reference', label.name).toBe('reference');
        const on = laid(label, frame), thing = fit(frame, label.at.x, label.at.y);
        expect([label.name, on.x - thing.x, on.y - thing.y]).toEqual([label.name, expect.closeTo(0, 6), expect.closeTo(0, 6)]);
      }
    });

    it.each(SHAPED)('%i x %i: every label stands at its px of the reference picture times s, as it did', async (W, H) => {
      const frame = frameLayout(W, H);
      const labels = await labelsOf(route, start, frame);
      expect(labels.length).toBeGreaterThan(0);
      for (const label of labels) {
        const on = laid(label, frame);
        expect([label.name, on.x, on.y]).toEqual([label.name, expect.closeTo(label.at.x * frame.s, 6), expect.closeTo(label.at.y * frame.s, 6)]);
      }
    });
  });

  it.each([...ROOMY, ...SHAPED])('%i x %i: the points Tonight\'s travelling label runs on are its hour labels\' own', async (W, H) => {
    const frame = frameLayout(W, H);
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

  it.each([...ROOMY, ...SHAPED])('%i x %i: the columns Now hands the stage for its plates are the middles and the top of its day words', async (W, H) => {
    const frame = frameLayout(W, H);
    const days = await labelsOf('', 'day:', frame);
    const columns = weekColumns(frame);
    expect(columns).not.toBeNull();
    expect(days).toHaveLength(columns!.xs.length);
    days.forEach((day, d) => {
      const on = laid(day, frame);
      expect([day.name, on.x + ((day.at.width ?? 0) * frame.s) / 2 - columns!.xs[d]!, on.y - columns!.top]).toEqual([day.name, expect.closeTo(0, 6), expect.closeTo(0, 6)]);
    });
  });
});
