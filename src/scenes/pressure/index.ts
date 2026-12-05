// The `pressure` unit's staging (kit/spec/MOTION.md 6 and 12.6): the glass
// instrument ring, floating over the sea, under the camera the five
// instrument pages share. Stand-in box: the ring as it is seen at rest,
// 0.66 m across and 0.70 m tall, without its four pointed marks.

import { defineScene } from '../contract';
import { cameraConfig, screenRest } from '../camera';
import { at, instrumentCamera, instrumentPlace } from '../instruments';
import { RING_DEPTH_SHARE } from '../instruments.settings';
import { airOf, box, kindOf, worldOf } from '../shared';

const UNIT = 'pressure';

export default defineScene({
  unit: UNIT,
  parts: ['sky', 'light', 'water', 'instrument-ring'],
  stage(input) {
    const { address, format, config } = input;
    const layout = format.layout;
    const ring = cameraConfig(config).heroes.instrumentRing;
    const place = instrumentPlace(config, layout, UNIT);
    const seen = screenRest(config, UNIT, layout).seen;
    // The hover is that of the lowest point, the pointed mark under the ring; the ring's own glass ends that much higher.
    const point = seen.boxWithPoints && seen.box ? (seen.boxWithPoints.y1 - seen.box.y1) * place.mPerPx : 0;
    const objects = worldOf(input);
    objects.push(box(UNIT, 'pressure.ring', 'instrument-ring', at(place, ring.hoverM + point + ring.heightM / 2), [ring.widthM, ring.heightM, ring.widthM * RING_DEPTH_SHARE], { phase: 0, pointM: point }));
    return { camera: instrumentCamera(config, format, kindOf(address, config).kind.headingDeg), air: airOf(address, config), objects };
  },
});
