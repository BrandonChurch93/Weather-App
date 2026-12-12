// Fault 310, the stage's side (the lead's word of Dec 9, 2026, 4:13 AM MT; kit/spec/SCREENS.md line 58: on a Glance frame "the
// showcase, the temperature and the condition, nothing else", and line 59, the same for a frame that would get Short): where the
// frame's format says `glance`, Now's stage places the showcase alone. No hour ring, no week row (its plates and their icons).
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { Layout } from '../src/core/config';
import type { WorldFrame } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
import { cameraConfig, glanceFraming } from '../src/scenes/camera';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { config, LAYOUTS } from './camera-shared';

/** The parts the interface's rows stand on: left out on a Glance frame. */
const ROWS = ['hour-ring', 'platforms', 'small-icons'];

const staged = (layout: Layout, kind: string, glance?: boolean): WorldFrame => {
  const size = config.sizes[layout];
  return stageFrame({
    address: parseAddress(`/now?kind=${kind}`, config),
    format: { layout, width: size.width, height: size.height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null, ...(glance === undefined ? {} : { glance }) },
    motionBars: 0,
    worldMs: Date.parse(config.showcase.moment),
    place: { id: 'denver-co', ...FIRST_PLACE_AT, utcOffsetMinutes: -360 },
    values: null,
    config,
  });
};

describe('Now on a Glance frame: the showcase alone', () => {
  for (const layout of LAYOUTS) for (const kind of ['partly_cloudy', 'full_moon', 'thunderstorm']) {
    it(`${layout}, ${kind}: no hour ring and no week row; the showcase, the sky and the water stand as on the whole Now, the camera in its place with Glance's own lens`, () => {
      const whole = staged(layout, kind), glance = staged(layout, kind, true);
      expect(whole.objects.filter((one) => ROWS.includes(one.part)).length).toBeGreaterThan(0);
      expect(glance.objects.filter((one) => ROWS.includes(one.part))).toEqual([]);
      expect(glance.objects).toEqual(whole.objects.filter((one) => !ROWS.includes(one.part)));
      // The camera stands where the whole Now's does; its lens lays the picture by Glance's own framing (src/scenes/camera.ts, `glanceFraming`).
      const rest = cameraConfig(config).now[layout];
      const framing = glanceFraming(glance.format, rest.box, rest.horizonY)!;
      const k = framing.scale;
      expect(glance.camera).toEqual({ ...whole.camera, focalPx: whole.camera.focalPx * k, farSoftPx: (whole.camera.farSoftPx ?? 0) * k, axisX: rest.axisX * k + framing.shiftX, horizonY: rest.horizonY * k + framing.shiftY });
      // The word left out or false is the whole Now, to the last figure (the frame carries its format, so the word itself is set aside).
      expect({ ...staged(layout, kind, false), format: whole.format }).toEqual(whole);
    });
  }
});
