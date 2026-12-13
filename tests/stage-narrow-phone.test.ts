// A PHONE NARROWER THAN THE REFERENCE FRAME (the stage's find of Dec 12, 2026, 3:15 PM MT). READ on a Live page of main d881decf at
// 320 x 640: This week's first and last pillar and their days' words were cut by both edges of the frame ("ODAY" at the left,
// "FR" at the right). The iPhone layout's scale is held at 1.00 and over (SCREENS R03), so a frame narrower than 393 px showed the
// middle of the fitted picture only. Held here (`narrowShare`, `narrowFraming`, src/scenes/camera.ts; `NARROW_PHONE`,
// src/scenes/settings.ts): the row of pillars is laid smaller about the frame's middle column and the row it stands on until its
// box stands inside the frame with the margin to spare; nothing changes on a frame as wide as 375 px, on a taller phone, on
// Desktop or on iPad; and each day's words (src/ui/screens/week.tsx) stand under their own pillar, inside the frame.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { Layout } from '../src/core/config';
import { loadConfig } from '../src/core/config';
import { createSource } from '../src/data/source';
import { stageFrame } from '../src/scenes';
import { fitFraming, footFraming, narrowFraming, narrowShare, screenRest } from '../src/scenes/camera';
import { seenBy } from '../src/scenes/closeup';
import { FIRST_PLACE_AT, NARROW_PHONE } from '../src/scenes/settings';
import { frameLayout } from '../src/ui/layout/layout';
import type { FrameLayout } from '../src/ui/layout/layout';
import type { ScreenPart, ScreenProps, Values } from '../src/ui/screens/contract';
import week from '../src/ui/screens/week';
import { fromDisk } from './dataSet';

const config = loadConfig();
/** Phones narrower than the row of pillars wants: the least the layout goes to, and the common Android. */
const NARROW = [[320, 640], [360, 640], [360, 800]] as const;
/** Frames that keep the fitted picture: the first width with the margin to spare, the reference, a wider and taller phone. */
const KEPT = [[375, 667], [393, 852], [393, 700], [412, 915], [430, 932]] as const;
const DAYS = 7;
/** A px: a day's words stand under their pillar to within this. */
const WITHIN_PX = 1;
/** The staged row's outline is wider than the config's measured box by this much a side at most, px (MEASURED 3.0 at 320 px). */
const OUTLINE_OVER_BOX_PX = 4;
const never = () => undefined;
const ROOT = join(__dirname, '..');
const json = (file: string) => fromDisk(join(ROOT, file));
const bytes = async (file: string) => (existsSync(join(ROOT, file)) ? new Uint8Array(readFileSync(join(ROOT, file))) : null);
const box = screenRest(config, 'week', 'iphone').box;
const footY = screenRest(config, 'week', 'iphone').seen.contactY as number;
const phone = (size: readonly [number, number]) => ({ layout: 'iphone' as const, width: size[0], height: size[1] });

function worldOf(size: readonly [number, number], layout: Layout = 'iphone') {
  return stageFrame({
    address: parseAddress('/week', config),
    format: { layout, width: size[0], height: size[1], pixelRatio: 1, tier: 'final', capture: true, diagnostic: null },
    motionBars: 0,
    worldMs: Date.parse(config.showcase.moment),
    place: { id: 'denver-co', ...FIRST_PLACE_AT, utcOffsetMinutes: -360 },
    values: null,
    config,
  });
}
/** A pillar as the frame's camera sees it: its left and right edge and the row of its foot, px of the frame. */
function pillarSeen(frame: ReturnType<typeof worldOf>, day: number): { x0: number; x1: number; x: number; foot: number } {
  const pillar = frame.objects.find((object) => object.id === `week.pillar.${day}`)!;
  const [x, , z] = pillar.at.position;
  // A pillar is round: its outline is its width at its own middle's depth, not the near corners of the box that names it.
  const half = pillar.box![0] / 2;
  const xs = [x - half, x + half].map((edge) => seenBy(frame.camera, frame.format, [edge, 0, z]).x);
  return { x0: Math.min(...xs), x1: Math.max(...xs), x: seenBy(frame.camera, frame.format, [x, 0, z]).x, foot: seenBy(frame.camera, frame.format, [x, 0, z]).y };
}
function props(values: Values, size: readonly [number, number]): ScreenProps {
  return {
    frame: frameLayout(size[0], size[1]),
    address: { route: 'week', place: 'denver-co', layer: 'rain', view: null, step: 0, page: 1, recorded: null, kind: null, time: null, editing: false },
    nav: { go: never, set: never, back: never, openSearch: never, closeSearch: never, href: () => '' },
    values,
    state: { name: null, words: [], slot: null, note: null, bare: false },
    time: { motionBars: 0, worldMinutes: 0 },
    reducedMotion: false,
  } as unknown as ScreenProps;
}
/** A part's box, px of the frame, as the frame lays it. */
function boxOf(frame: FrameLayout, part: ScreenPart): { x: number; width: number } {
  const at = part.at;
  const inFrame = at.space === 'frame';
  return { x: inFrame ? at.x : frame.x(at.x, at.from?.[0]), width: (at.width ?? 0) * (inFrame ? 1 : frame.s) };
}

describe('a phone narrower than the reference frame', () => {
  let values: Values;
  beforeAll(async () => {
    const address = parseAddress('/week?mode=capture&place=denver-co', config);
    const source = createSource(config, address, { places: () => json('data/places/places.json'), shipped: json, sameOrigin: json, sameOriginBytes: bytes, shippedBytes: bytes } as never);
    await source.load(address);
    values = source.values(address, Date.parse(config.showcase.moment)) as unknown as Values;
  });

  it('the share is 1 on every frame the row of pillars stands inside with the margin to spare, and on Desktop and iPad', () => {
    for (const size of KEPT) {
      expect(narrowShare(config, phone(size), box), size.join('x')).toBe(1);
      expect(narrowFraming(config, phone(size), box, footY), size.join('x')).toBeNull();
    }
    expect(narrowShare(config, { layout: 'desktop', width: 1408, height: 792 }, screenRest(config, 'week', 'desktop').box)).toBe(1);
    expect(narrowShare(config, { layout: 'ipad', width: 1194, height: 834 }, screenRest(config, 'week', 'ipad').box)).toBe(1);
    expect(narrowShare(config, { layout: 'desktop', width: 300, height: 792 }, screenRest(config, 'week', 'desktop').box)).toBe(1);
    expect(narrowShare(config, phone([320, 640]), null)).toBe(1);
  });

  it('the share is the one at which the row keeps the margin on each side, and never under the least', () => {
    const half = (box.x1 - box.x0) / 2;
    for (const size of NARROW) {
      const share = narrowShare(config, phone(size), box);
      expect(share, size.join('x')).toBeCloseTo((size[0] / 2 - NARROW_PHONE.marginPx) / half, 12);
      expect(share).toBeLessThan(1);
      expect(share).toBeGreaterThanOrEqual(NARROW_PHONE.leastShare);
    }
    expect(narrowShare(config, phone([320, 640]), box)).toBeCloseTo(0.8397, 4);
    expect(narrowShare(config, phone([240, 640]), box)).toBe(NARROW_PHONE.leastShare);
    // No step where the framing begins: a px under the first kept width the share is a hair under 1.
    expect(narrowShare(config, phone([374, 667]), box)).toBeGreaterThan(0.99);
  });

  it('the framing lays the picture smaller about the frame\'s middle column and the row the pillars stand on', () => {
    for (const size of NARROW) {
      const share = narrowShare(config, phone(size), box);
      const framing = narrowFraming(config, phone(size), box, footY)!;
      const before = footFraming(config, phone(size)) ?? fitFraming(config, phone(size));
      expect(framing.scale, size.join('x')).toBeCloseTo(before.scale * share, 12);
      // The foot row keeps the row the short phone's rule gives it; the reference frame's middle column stays the frame's.
      expect(footY * framing.scale + framing.shiftY, size.join('x')).toBeCloseTo(footY * before.scale + before.shiftY, 9);
      expect((config.sizes.iphone.width / 2) * framing.scale + framing.shiftX, size.join('x')).toBeCloseTo(size[0] / 2, 9);
    }
  });

  it('This week: every pillar stands inside the frame with the margin to spare, on the row it stood on', () => {
    for (const size of NARROW) {
      const frame = worldOf(size);
      const before = footFraming(config, phone(size)) ?? fitFraming(config, phone(size));
      for (let day = 0; day < DAYS; day += 1) {
        const seen = pillarSeen(frame, day);
        expect(seen.x0, `${size.join('x')} day ${day}`).toBeGreaterThanOrEqual(NARROW_PHONE.marginPx - OUTLINE_OVER_BOX_PX);
        expect(seen.x1, `${size.join('x')} day ${day}`).toBeLessThanOrEqual(size[0] - NARROW_PHONE.marginPx + OUTLINE_OVER_BOX_PX);
        expect(Math.abs(seen.foot - (footY * before.scale + before.shiftY)), `${size.join('x')} day ${day}`).toBeLessThan(WITHIN_PX * 2);
      }
    }
  });

  it('This week: each day\'s words stand under their own pillar and inside the frame', () => {
    for (const size of NARROW) {
      const given = props(values, size);
      const frame = worldOf(size);
      const days = week.parts(given).filter((part) => part.name.startsWith('day:'));
      expect(days.length, size.join('x')).toBe(DAYS);
      for (const [day, part] of days.entries()) {
        const at = boxOf(given.frame, part);
        expect(at.x, `${size.join('x')} day ${day}`).toBeGreaterThanOrEqual(0);
        expect(at.x + at.width, `${size.join('x')} day ${day}`).toBeLessThanOrEqual(size[0]);
        expect(Math.abs(at.x + at.width / 2 - pillarSeen(frame, day).x), `${size.join('x')} day ${day}`).toBeLessThan(WITHIN_PX);
      }
    }
  });

  it('nothing changes on a frame that keeps the fitted picture: the camera and the words\' columns are the ones the kit names', () => {
    for (const size of KEPT) {
      const camera = worldOf(size).camera;
      const before = footFraming(config, phone(size)) ?? fitFraming(config, phone(size));
      const rest = screenRest(config, 'week', 'iphone');
      expect(camera.axisX, size.join('x')).toBe(rest.axisX * before.scale + before.shiftX);
      expect(camera.horizonY, size.join('x')).toBe(rest.horizonY * before.scale + before.shiftY);
      const given = props(values, size);
      const days = week.parts(given).filter((part) => part.name.startsWith('day:'));
      for (const [day, part] of days.entries()) expect(part.at.x, `${size.join('x')} day ${day}`).toBe(42 + day * 51.3 - 48 / 2);
    }
  });
});
