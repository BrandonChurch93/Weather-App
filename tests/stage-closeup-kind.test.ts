// The close view's box by kind (fault 286; the lead's order of Dec 8, 2026, 7:14 PM MT). The close-up's camera was solved
// from the Rainbow picture's box for every kind, so Sunny's glass stood 1.148 of its picture's width with its top ray cut by
// the frame's top. Held here: a kind with a row in `CLOSEUP_SEEN_BY_KIND` is seen by its own picture's box; a kind with
// none, and a call that names no kind, by the Rainbow's, to the last figure; every row is a box that can be seen (inside
// Desktop's reference frame, its horizon under its glass's top); and each such kind's glass stands uncut, as kit/02-SUBJECT.md
// asks of a close-up still, at its picture's width and on its picture's columns.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import type { WorldFormat, WorldFrame } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
import { closeupRest } from '../src/scenes/now/closeup';
import { CLOSEUP_SEEN, CLOSEUP_SEEN_BY_KIND, CLOSEUP_VIEW } from '../src/scenes/now/settings';
import { SCULPTURE_ID } from '../src/scenes/plates';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const framing = config.framing as { horizonPx: number; boxPx: number; closeup: { minFill: number; maxFill: number } };
const format: WorldFormat = { layout: 'desktop', width: config.sizes.desktop.width, height: config.sizes.desktop.height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: CLOSEUP_VIEW };
const close = (kind: string): WorldFrame =>
  stageFrame({ address: parseAddress(`/?kind=${kind}`, config), format, motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: 'denver-co', ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null, config });
/** The glass's box as a level camera sees it, on the upright plane through its centre, CSS px of the frame. */
function glassSeen(frame: WorldFrame) {
  const glass = frame.objects.find((object) => object.id === SCULPTURE_ID)!;
  const { position, focalPx, axisX, horizonY } = frame.camera;
  const [x, y, z] = glass.at.position, [w, h] = glass.box, depth = position[2] - z;
  const across = (at: number) => axisX + (focalPx * (at - position[0])) / depth, down = (at: number) => horizonY! - (focalPx * (at - position[1])) / depth;
  return { x0: across(x - w / 2), x1: across(x + w / 2), y0: down(y + h / 2), y1: down(y - h / 2) };
}
const BODY = { widthM: 0.6, lowM: 0.23, heightM: 0.36 };

describe('the close view\'s box by kind', () => {
  it('a kind with no row, and a call that names no kind, is seen by the Rainbow picture\'s box', () => {
    expect(Object.keys(CLOSEUP_SEEN_BY_KIND)).not.toContain('rainbow');
    expect(closeupRest(config, BODY, 'rainbow')).toEqual(closeupRest(config, BODY));
    expect(closeupRest(config, BODY, 'no_such_kind')).toEqual(closeupRest(config, BODY));
    expect(closeupRest(config, BODY).box).toBe(CLOSEUP_SEEN.box);
    // A word that is no kind's name, and one every object carries, find no row.
    expect(closeupRest(config, BODY, 'toString')).toEqual(closeupRest(config, BODY));
  });

  it('a kind with a row is seen by its own: the camera stands by that box and that horizon', () => {
    for (const [kind, row] of Object.entries(CLOSEUP_SEEN_BY_KIND)) {
      expect(Object.keys(config.kinds), kind).toContain(kind);
      const rest = closeupRest(config, BODY, kind);
      expect(rest.box, kind).toBe(row.box);
      expect(rest.horizonY, kind).toBe(row.horizonY);
      expect(rest.axisX, kind).toBe((row.box.x0 + row.box.x1) / 2);
    }
  });

  it('every row is a box that can be seen: inside Desktop\'s frame, left of its right, over its foot, the horizon under the glass\'s top', () => {
    const { width, height } = config.sizes.desktop;
    for (const [kind, { box, horizonY }] of Object.entries(CLOSEUP_SEEN_BY_KIND)) {
      expect(box.x0, kind).toBeGreaterThan(0);
      expect(box.x1, kind).toBeLessThan(width);
      expect(box.x1, kind).toBeGreaterThan(box.x0);
      expect(box.y0, kind).toBeGreaterThan(0);
      expect(box.y1, kind).toBeGreaterThan(box.y0);
      expect(box.y1, kind).toBeLessThan(height);
      // The horizon's row is under the glass's top and inside the frame; a glass that hangs low over the water (Hurricane's arms) may dip under it.
      expect(horizonY, kind).toBeGreaterThan(box.y0);
      expect(horizonY, kind).toBeLessThan(height);
    }
  });

  it('each such kind\'s sculpture is seen as wide as its picture shows it, on its picture\'s columns, its horizon on the picture\'s row', async () => {
    for (const [kind, row] of Object.entries(CLOSEUP_SEEN_BY_KIND)) {
      // The sculpture's own width, metres: the kind's where it names one, the world's where it names none (src/scenes/now/stage.ts).
      const own = (await import(`../src/scenes/${kind}/settings.ts`)) as { SCULPTURE_WIDTH_M?: number };
      const widthM = own.SCULPTURE_WIDTH_M ?? config.world.sculptureWidthM;
      const frame = close(kind), glass = frame.objects.find((object) => object.id === SCULPTURE_ID)!;
      const { position, focalPx, axisX, horizonY } = frame.camera;
      // On the upright plane the sculpture stands in, a metre is this many CSS px: the picture's width over the sculpture's.
      expect((focalPx * widthM) / (position[2] - glass.at.position[2]), kind).toBeCloseTo(row.box.x1 - row.box.x0, 6);
      expect(axisX, kind).toBeCloseTo((row.box.x0 + row.box.x1) / 2, 6);
      expect(Math.abs(horizonY! - row.horizonY), kind).toBeLessThanOrEqual(framing.horizonPx);
    }
  });

  it('a kind whose glass is its whole sculpture stands uncut by the frame, its top and its foot sharing the miss of its shape', () => {
    for (const [kind, row] of Object.entries(CLOSEUP_SEEN_BY_KIND)) {
      const frame = close(kind), seen = glassSeen(frame);
      if (Math.abs(seen.x1 - seen.x0 - (row.box.x1 - row.box.x0)) > framing.boxPx) continue;
      expect(Math.abs(seen.x0 - row.box.x0), kind).toBeLessThanOrEqual(framing.boxPx);
      expect((seen.y0 + seen.y1) / 2, kind).toBeCloseTo((row.box.y0 + row.box.y1) / 2, 6);
      expect(seen.y0, kind).toBeGreaterThan(0);
      expect(seen.y1, kind).toBeLessThan(config.sizes.desktop.height);
      // No floor is asked of a kind without a fall: the approved picture governs over `framing.closeup.minFill` (the lead, Dec 8, 2026, 7:22 PM MT).
      expect((seen.y1 - seen.y0) / config.sizes.desktop.height, kind).toBeLessThanOrEqual(framing.closeup.maxFill);
    }
    // Sunny, the kind the fault was found on, is one of them.
    const sunny = glassSeen(close('sunny'));
    expect(sunny.x1 - sunny.x0).toBeCloseTo(CLOSEUP_SEEN_BY_KIND.sunny!.box.x1 - CLOSEUP_SEEN_BY_KIND.sunny!.box.x0, 6);
  });

  it('under the Rainbow\'s box the same glass was cut by the frame\'s top: the fault this mends', () => {
    const frame = close('sunny'), glass = frame.objects.find((object) => object.id === SCULPTURE_ID)!;
    const old = closeupRest(config, { widthM: glass.box[0], lowM: glass.at.position[1] - glass.box[1] / 2, heightM: glass.box[1] });
    const focalPx = frame.camera.focalPx;
    expect(old.horizonY - (focalPx * (glass.at.position[1] + glass.box[1] / 2 - old.heightM)) / old.distanceM).toBeLessThan(0);
  });
});
