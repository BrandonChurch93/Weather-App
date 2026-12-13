// The smallest phones of kit/spec/SCREENS.md section 2 (360 x 640, 375 x 667) and every phone lower than the reference
// frame (a browser's bars take the height: 393 x 700): This week's day words and Places' cells stand over the tab pill
// and inside the frame, and the world's objects stand over them as on the reference frame. MEASURED Dec 11, 2026, on
// main 17532865 at 360 x 640: the day words under the tab pill and cut by the foot, the cells' first line at y 647 of
// 640, the word "Edit" under the search button. R03: "Each block stays fixed to the corner or edge it is nearest in
// the reference".
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import { loadConfig } from '../src/core/config';
import { createSource } from '../src/data/source';
import { fitFraming, footFraming, narrowShare, screenRest } from '../src/scenes/camera';
import { stageFrame } from '../src/scenes';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { controlPlaces } from '../src/ui/controls/places';
import { frameLayout } from '../src/ui/layout/layout';
import type { FrameLayout } from '../src/ui/layout/layout';
import type { ScreenPart, ScreenProps, Values } from '../src/ui/screens/contract';
import places, { phoneCell } from '../src/ui/screens/places';
import week from '../src/ui/screens/week';
import { fromDisk } from './dataSet';

const config = loadConfig();
const SHORT = [[360, 640], [375, 667], [393, 700], [320, 640]] as const;
const REFERENCE = [393, 852] as const;
const never = () => undefined;
const ROOT = join(__dirname, '..');
const json = (file: string) => fromDisk(join(ROOT, file));
const bytes = async (file: string) => (existsSync(join(ROOT, file)) ? new Uint8Array(readFileSync(join(ROOT, file))) : null);

function props(route: 'week' | 'places', values: Values, size: readonly [number, number]): ScreenProps {
  return {
    frame: frameLayout(size[0], size[1]),
    address: { route, place: 'denver-co', layer: 'rain', view: null, step: 0, page: 1, recorded: null, kind: null, time: null, editing: false },
    nav: { go: never, set: never, back: never, openSearch: never, closeSearch: never, href: () => '' },
    values,
    state: { name: null, words: [], slot: null, note: null, bare: false },
    time: { motionBars: 0, worldMinutes: 0 },
    reducedMotion: false,
  } as unknown as ScreenProps;
}
/** A part's box, px of the frame, as the frame lays it. */
function boxOf(frame: FrameLayout, part: ScreenPart): { x: number; y: number; width: number; height: number } {
  const at = part.at;
  const inFrame = at.space === 'frame';
  const k = inFrame ? 1 : frame.s;
  return { x: inFrame ? at.x : frame.x(at.x, at.from?.[0]), y: inFrame ? at.y : frame.y(at.y, at.from?.[1]), width: (at.width ?? 0) * k, height: (at.height ?? 0) * k };
}
const worldOf = (route: string, size: readonly [number, number]) =>
  stageFrame({
    address: parseAddress(route, config),
    format: { layout: 'iphone', width: size[0], height: size[1], pixelRatio: 1, tier: 'final', capture: true, diagnostic: null },
    motionBars: 0,
    worldMs: Date.parse(config.showcase.moment),
    place: { id: 'denver-co', ...FIRST_PLACE_AT, utcOffsetMinutes: -360 },
    values: null,
    config,
  });

describe('a phone lower than the reference frame', () => {
  const values = new Map<string, Values>();
  beforeAll(async () => {
    for (const route of ['week', 'places'] as const) {
      const address = parseAddress(`/${route}?mode=capture&place=denver-co`, config);
      const source = createSource(config, address, { places: () => json('data/places/places.json'), shipped: json, sameOrigin: json, sameOriginBytes: bytes, shippedBytes: bytes } as never);
      await source.load(address);
      values.set(route, source.values(address, Date.parse(config.showcase.moment)) as unknown as Values);
    }
  });

  it('the layout is the iPhone layout at its own type size on each of these frames', () => {
    for (const size of [...SHORT, REFERENCE]) {
      const frame = frameLayout(size[0], size[1]);
      expect(frame.layout, size.join('x')).toBe('iphone');
      expect(frame.s, size.join('x')).toBe(1);
    }
  });

  it('This week: the seven days\' words stand inside the frame, 8 px or more over the tab pill, and where the kit has them on the reference frame', () => {
    for (const size of [...SHORT, REFERENCE]) {
      const given = props('week', values.get('week')!, size);
      const days = week.parts(given).filter((part) => part.name.startsWith('day:'));
      expect(days.length, size.join('x')).toBe(7);
      const pill = controlPlaces(given.frame, 'week', true).tabPill!;
      for (const day of days) {
        const box = boxOf(given.frame, day);
        expect(box.y + box.height, `${size.join('x')} ${day.name}`).toBeLessThanOrEqual(pill.y - 8);
        expect(box.y, `${size.join('x')} ${day.name}`).toBe(size[1] - (852 - 699));
      }
    }
    // A frame taller than its scaled reference keeps the middle, as before (412 x 915: s 1.048, 22 px to spare).
    const tall = props('week', values.get('week')!, [412, 915]);
    const day = week.parts(tall).find((part) => part.name === 'day:0')!;
    expect(day.at.from).toEqual(['centre', 'middle']);
    for (const size of [[1408, 792], [1194, 834], [1366, 650]] as const) {
      expect(week.parts(props('week', values.get('week')!, size)).find((part) => part.name === 'day:0')!.at.from, size.join('x')).toEqual(['centre', 'middle']);
    }
  });

  it('This week: the world lays its picture by the same rule, so the pillars keep their place over the words', () => {
    const at852 = worldOf('/week', REFERENCE).camera;
    for (const size of SHORT) {
      const lack = size[1] - 852;
      const framing = footFraming(config, { layout: 'iphone', width: size[0], height: size[1] })!;
      expect(framing.shiftY, size.join('x')).toBe(lack);
      expect(framing.scale).toBe(1);
      expect(framing.shiftX).toBe(fitFraming(config, { layout: 'iphone', width: size[0], height: size[1] }).shiftX);
      const camera = worldOf('/week', size).camera;
      // RESTATED by the stage, Dec 12, 2026 (`narrowFraming`, tests/stage-narrow-phone.test.ts). Old: the horizon's row goes up by
      // the whole of the missing height and the lens is the reference frame's, on every one of these frames. New: that holds where
      // the row of pillars stands inside the frame's width (375 and 393 px); on a narrower frame (360 and 320 px) the picture is
      // laid smaller by `narrowShare` about the row the pillars stand on, so that row goes up by the whole of the missing height,
      // as the words do, and the horizon stands that share of its distance over it.
      const rest = screenRest(config, 'week', 'iphone');
      const share = narrowShare(config, { layout: 'iphone', width: size[0], height: size[1] }, rest.box);
      const foot = rest.seen.contactY as number;
      expect(share < 1, size.join('x')).toBe(size[0] < 375);
      expect(camera.horizonY! - at852.horizonY!, size.join('x')).toBeCloseTo(lack + (foot - at852.horizonY!) * (1 - share), 9);
      expect(camera.focalPx).toBeCloseTo(at852.focalPx * share, 9);
      const frame = frameLayout(size[0], size[1]);
      expect(frame.y(699, 'bottom') - 699, size.join('x')).toBeCloseTo(lack, 9);
    }
  });

  it('the foot framing is no framing on the reference frames, on a taller phone, on Desktop and on iPad', () => {
    expect(footFraming(config, { layout: 'iphone', width: 393, height: 852 })).toBeNull();
    expect(footFraming(config, { layout: 'iphone', width: 412, height: 915 })).toBeNull();
    expect(footFraming(config, { layout: 'iphone', width: 430, height: 932 })).toBeNull();
    expect(footFraming(config, { layout: 'desktop', width: 1366, height: 650 })).toBeNull();
    expect(footFraming(config, { layout: 'ipad', width: 1024, height: 700 })).toBeNull();
  });

  it('Places: the two cells stand inside the frame, over the tab pill, side by side, and where the kit has them on the reference frame', () => {
    const frame852 = frameLayout(393, 852);
    expect(phoneCell(frame852, 0)).toEqual({ x: 20, y: 685, width: 166, space: 'frame' });
    expect(phoneCell(frame852, 1)).toEqual({ x: 207, y: 685, width: 166, space: 'frame' });
    for (const size of SHORT) {
      const given = props('places', values.get('places')!, size);
      const cells = places.parts(given).filter((part) => part.name.startsWith('cell:'));
      expect(cells.length, size.join('x')).toBe(2);
      const pill = controlPlaces(given.frame, 'places', false).tabPill!;
      const [left, right] = cells.map((cell) => boxOf(given.frame, cell)) as [ReturnType<typeof boxOf>, ReturnType<typeof boxOf>];
      for (const box of [left, right]) {
        expect(box.y + box.height, size.join('x')).toBeLessThanOrEqual(pill.y - 8);
        expect(box.y, size.join('x')).toBe(size[1] - (852 - 685));
        expect(box.x, size.join('x')).toBeGreaterThanOrEqual(20);
        expect(box.x + box.width, size.join('x')).toBeLessThanOrEqual(size[0] - 20 + 1e-9);
      }
      expect(right.x - (left.x + left.width), size.join('x')).toBeCloseTo(21, 9);
    }
  });

  it('Places: the word "Edit" keeps 16 px before the search button on a narrow phone and its own place on the reference frame', () => {
    for (const size of [...SHORT, REFERENCE]) {
      const given = props('places', values.get('places')!, size);
      const edit = places.parts(given).find((part) => part.name === 'own:edit')!;
      const button = controlPlaces(given.frame, 'places', false).searchButton!;
      const right = given.frame.x(edit.at.x);
      expect(right, size.join('x')).toBeLessThanOrEqual(button.x - 16 + 1e-9);
      if (size[0] === 393) expect(right).toBe(313);
    }
  });

  it('Places: the world lays its picture foot on foot: the horizon goes up by the whole of the missing height and the lens is the reference frame\'s', () => {
    const at852 = worldOf('/places', REFERENCE);
    for (const size of SHORT) {
      const own = worldOf('/places', size);
      expect(own.camera.horizonY! - at852.camera.horizonY!, size.join('x')).toBeCloseTo(size[1] - 852, 9);
      expect(own.camera.focalPx).toBe(at852.camera.focalPx);
    }
  });
});
