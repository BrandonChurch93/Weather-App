// The `pressure` unit's staging (kit/spec/MOTION.md 6 and 12.6): the glass
// instrument ring, floating over the sea, under the camera the five
// instrument pages share. Stand-in box: the ring as it is seen at rest,
// 0.66 m across and 0.70 m tall, without its four pointed marks.

import { defineScene } from '../contract';
import { cameraConfig, screenRest } from '../camera';
import { at, instrumentCamera, instrumentPlace } from '../instruments';
import { NEEDLE_DEG_PER_INHG, NEEDLE_LENGTH_SHARE, NEEDLE_STOP_DEG, NEEDLE_THICK_SHARE, NEEDLE_TIP_SHARE, NEEDLE_UP_INHG, RING_DEPTH_SHARE, TICK_LENGTH_SHARE, TICK_RADIUS_SHARE, TICK_STEP_INHG } from '../instruments.settings';
import { airOf, box, kindOf, worldOf } from '../shared';

const UNIT = 'pressure';

const RAD = Math.PI / 180;

export default defineScene({
  unit: UNIT,
  parts: ['sky', 'light', 'water', 'instrument-ring', 'pressure-needle', 'pressure-ticks'],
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
    // The tick marks and the needle (SCREENS section 4, R20), named stand-ins in the ring's plane about its middle: a tick each
    // `TICK_STEP_INHG` from the left stop to the right, and the needle from the middle outward at R20's angle from straight up (to the
    // right for higher); with no value it stands straight up with `inHg` null.
    const middleY = ring.hoverM + point + ring.heightM / 2;
    const radial = (deg: number, radius: number) => at({ x: place.x + Math.sin(deg * RAD) * radius, z: place.z }, middleY + Math.cos(deg * RAD) * radius);
    const tickStep = TICK_STEP_INHG * NEEDLE_DEG_PER_INHG;
    const ticks = Math.floor(NEEDLE_STOP_DEG / tickStep);
    const tickLength = ring.widthM * TICK_LENGTH_SHARE;
    const thick = ring.widthM * NEEDLE_THICK_SHARE;
    for (let index = -ticks; index <= ticks; index += 1) {
      const deg = index * tickStep;
      objects.push(box(UNIT, `pressure.tick.${index + ticks}`, 'pressure-ticks', radial(deg, ring.widthM * TICK_RADIUS_SHARE), [thick, tickLength, thick], { index: index + ticks, of: 2 * ticks + 1, inHg: NEEDLE_UP_INHG + index * TICK_STEP_INHG, deg }, [0, 0, -deg]));
    }
    const pressure = input.values?.get('pres.value')?.raw;
    const inHg = typeof pressure === 'number' ? pressure : null;
    const needleDeg = inHg === null ? 0 : Math.min(NEEDLE_STOP_DEG, Math.max(-NEEDLE_STOP_DEG, (inHg - NEEDLE_UP_INHG) * NEEDLE_DEG_PER_INHG));
    const needle = ring.widthM * NEEDLE_LENGTH_SHARE;
    objects.push(box(UNIT, 'pressure.needle', 'pressure-needle', radial(needleDeg, needle / 2), [thick, needle, thick], { inHg, deg: needleDeg, tip: NEEDLE_TIP_SHARE }, [0, 0, -needleDeg]));
    return { camera: instrumentCamera(config, format, kindOf(address, config).kind.headingDeg), air: airOf(address, config), objects };
  },
});
