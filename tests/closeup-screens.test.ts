// The close-up views of the screen units (the lead's order of Dec 5, 2026): `diag=closeup` in capture on Desktop, one shared solver
// (src/scenes/closeup.ts). The subject is uncut and fills the frame's height as `framing.closeup` asks (or the widest share of its
// width where it is wider than tall), its middle on the frame's middle; nothing staged moves; any other frame is as before.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig, Layout } from '../src/core/config';
import type { WorldFrame } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
import { closeupSubject, seenBox } from '../src/scenes/closeup';
import { CLOSEUP_LOWEST_M, CLOSEUP_MIDDLE_ROW_SHARE, CLOSEUP_SUBJECTS, CLOSEUP_UNDER_MOST_FILL, CLOSEUP_VIEW, CLOSEUP_WIDEST_SHARE, MAP_UNIT } from '../src/scenes/closeup.settings';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { readJson } from './helpers';

const config = readJson('config/showcase.json') as AppConfig;
const framing = config.framing as unknown as { closeup: { minFill: number; maxFill: number } };
const ROUTE_OF: Record<string, string> = { tonight: '/tonight', week: '/week', wind: '/wind', humidity: '/humidity', pressure: '/pressure', sun: '/sun', moon: '/moon', map: '/map?layer=cloud', storm: '/storm', places: '/places' };
const UNITS = [...Object.keys(CLOSEUP_SUBJECTS), MAP_UNIT];
/** A px of slack for the solver's last pass. */
const SLACK_PX = 1;

const frameOf = (address: string, diagnostic: string | null, layout: Layout = 'desktop', capture = true): WorldFrame => {
  const parsed = parseAddress(address, config);
  return stageFrame({
    address: parsed,
    format: { layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'final', capture, diagnostic },
    motionBars: 0,
    worldMs: Date.parse(config.showcase.moment),
    place: { id: parsed.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 },
    values: null,
    config,
  });
};

describe('the close-ups of the screen units', () => {
  it('every screen unit has a route here and a subject that is staged', () => {
    expect(UNITS.sort()).toEqual(Object.keys(ROUTE_OF).sort());
    for (const unit of UNITS) {
      const rest = frameOf(ROUTE_OF[unit], null);
      expect(closeupSubject({ format: rest.format, config }, unit, rest).length, unit).toBeGreaterThan(0);
    }
  });

  it('holds the subject uncut, at the fill or the widest share, with its middle on the frame\'s middle', () => {
    const { width, height } = config.sizes.desktop;
    const fill = framing.closeup.maxFill - CLOSEUP_UNDER_MOST_FILL;
    for (const unit of UNITS) {
      const close = frameOf(ROUTE_OF[unit], CLOSEUP_VIEW);
      const box = seenBox(close.camera, close.format, closeupSubject({ format: close.format, config }, unit, close));
      const tall = (box.y1 - box.y0) / height;
      const wide = (box.x1 - box.x0) / width;
      expect(box.x0, unit).toBeGreaterThanOrEqual(0);
      expect(box.x1, unit).toBeLessThanOrEqual(width);
      expect(tall, unit).toBeLessThanOrEqual(framing.closeup.maxFill + SLACK_PX / height);
      expect(wide, unit).toBeLessThanOrEqual(CLOSEUP_WIDEST_SHARE + SLACK_PX / width);
      // One of the two limits is met: the fill of the height, or the widest share of the width.
      expect(Math.min(Math.abs(tall - fill) * height, Math.abs(wide - CLOSEUP_WIDEST_SHARE) * width), unit).toBeLessThanOrEqual(SLACK_PX);
      expect(Math.abs((box.x0 + box.x1) / 2 - width / 2), unit).toBeLessThanOrEqual(SLACK_PX);
      // The middle row is kept unless the camera would stand under the lowest it may over the water.
      if (close.camera.pitchDeg !== 0 || close.camera.position[1] > CLOSEUP_LOWEST_M) expect(Math.abs((box.y0 + box.y1) / 2 - height * CLOSEUP_MIDDLE_ROW_SHARE), unit).toBeLessThanOrEqual(SLACK_PX);
      expect(box.y0, unit).toBeGreaterThanOrEqual(0);
      expect(box.y1, unit).toBeLessThanOrEqual(height);
    }
  });

  it('moves the camera alone: the lens, the tilt, the axis, the horizon\'s row, the air and every object are the screen\'s own', () => {
    for (const unit of UNITS) {
      const rest = frameOf(ROUTE_OF[unit], null);
      const close = frameOf(ROUTE_OF[unit], CLOSEUP_VIEW);
      expect(close.objects, unit).toEqual(rest.objects);
      expect(close.air, unit).toEqual(rest.air);
      expect({ ...close.camera, position: rest.camera.position }, unit).toEqual(rest.camera);
      expect(close.camera.position, unit).not.toEqual(rest.camera.position);
      // Nearer than the rest view: the subject is seen larger.
      const subject = (frame: WorldFrame) => seenBox(frame.camera, frame.format, closeupSubject({ format: frame.format, config }, unit, frame));
      expect(subject(close).y1 - subject(close).y0, unit).toBeGreaterThan(subject(rest).y1 - subject(rest).y0);
      if (close.camera.pitchDeg === 0) expect(close.camera.position[1], unit).toBeGreaterThanOrEqual(CLOSEUP_LOWEST_M);
    }
  });

  it('is asked for in capture on Desktop alone: live, and on iPad and iPhone, the frame is the screen\'s own', () => {
    for (const unit of UNITS) {
      expect(frameOf(ROUTE_OF[unit], CLOSEUP_VIEW, 'desktop', false).camera, unit).toEqual(frameOf(ROUTE_OF[unit], null, 'desktop', false).camera);
      for (const layout of ['ipad', 'iphone'] as Layout[]) expect(frameOf(ROUTE_OF[unit], CLOSEUP_VIEW, layout).camera, `${unit} ${layout}`).toEqual(frameOf(ROUTE_OF[unit], null, layout).camera);
    }
  });
});
