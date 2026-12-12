// The `pressure` unit's staging (kit/spec/MOTION.md 6 and 12.6): the glass
// instrument ring, floating over the sea, under the camera the five
// instrument pages share. Stand-in box: the ring as it is seen at rest,
// 0.66 m across and 0.70 m tall, without its four pointed marks.

import { defineScene } from '../contract';
import { cameraConfig, screenRest } from '../camera';
import { at, instrumentCamera, instrumentPlace, ringAsideM, ringMarks } from '../instruments';
import { HUB_DEPTH_SHARE, HUB_SHARE, NEEDLE_DEG_PER_INHG, NEEDLE_LENGTH_SHARE, NEEDLE_STOP_DEG, NEEDLE_THICK_SHARE, NEEDLE_TIP_SHARE, NEEDLE_UP_INHG, RING_DEPTH_SHARE } from '../instruments.settings';
import { airOf, box, kindOf, worldOf } from '../shared';
import { needleQuiverDeg, trendWay } from './alive';

const UNIT = 'pressure';

const RAD = Math.PI / 180;

export default defineScene({
  unit: UNIT,
  parts: ['sky', 'light', 'water', 'instrument-ring', 'pressure-hub', 'pressure-needle', 'pressure-ticks'],
  stage(input) {
    const { address, format, config } = input;
    const layout = format.layout;
    const ring = cameraConfig(config).heroes.instrumentRing;
    const place = instrumentPlace(config, layout, UNIT);
    const rest = screenRest(config, UNIT, layout), seen = rest.seen;
    // The hover is that of the lowest point, the pointed mark under the ring; the ring's own glass ends that much higher.
    const point = seen.boxWithPoints && seen.box ? (seen.boxWithPoints.y1 - seen.box.y1) * place.mPerPx : 0;
    const objects = worldOf(input);
    const asideM = ringAsideM(ring.widthM, ring.heightM, rest.distanceM);
    objects.push(box(UNIT, 'pressure.ring', 'instrument-ring', at(place, ring.hoverM + point + ring.heightM / 2), [ring.widthM, ring.heightM, ring.widthM * RING_DEPTH_SHARE], { phase: 0, pointM: point, asideM }));
    // The ring's marks (../instruments.ts, `ringMarks`: the same set as Wind's) and the needle (SCREENS section 4, R20), in the ring's
    // plane about its middle: the needle from the middle outward at R20's angle from straight up (to the right for higher); with no
    // value it stands straight up with `inHg` null.
    const middleY = ring.hoverM + point + ring.heightM / 2;
    const radial = (deg: number, radius: number) => at({ x: place.x + asideM + Math.sin(deg * RAD) * radius, z: place.z }, middleY + Math.cos(deg * RAD) * radius);
    const thick = ring.widthM * NEEDLE_THICK_SHARE;
    objects.push(...ringMarks(UNIT, ring.widthM, ring.heightM, at({ x: place.x + asideM, z: place.z }, middleY)));
    // The hub (approved 06: the ribbed glass disc at the needle's foot), in the ring's plane and turned as the ring is; it stands
    // behind the needle by half its own depth and the needle's, so the needle lies on its face.
    const hubHigh = ring.heightM * HUB_SHARE, hubDeep = hubHigh * HUB_DEPTH_SHARE;
    objects.push(box(UNIT, 'pressure.hub', 'pressure-hub', [place.x + asideM, middleY, place.z - (hubDeep + thick) / 2], [(hubHigh * ring.widthM) / ring.heightM, hubHigh, hubDeep], { phase: 0, trend: trendWay(input.values?.get('pres.trend')?.raw) }));
    const pressure = input.values?.get('pres.value')?.raw;
    const inHg = typeof pressure === 'number' ? pressure : null;
    const needleDeg = inHg === null ? 0 : Math.min(NEEDLE_STOP_DEG, Math.max(-NEEDLE_STOP_DEG, (inHg - NEEDLE_UP_INHG) * NEEDLE_DEG_PER_INHG));
    const needle = ring.widthM * NEEDLE_LENGTH_SHARE;
    // The needle is never dead still (./alive.ts; MOTION 6.3; a line of the small things' builder, Dec 12, 2026): it is drawn `quiverDeg` off its mark, about
    // the ring's middle; the value `deg` it carries stays the mark itself. `trend` on the hub above: the way the pressure is going, for the rings of light.
    const quiverDeg = needleQuiverDeg(input.motionBars, input.reducedMotion ?? false), drawnDeg = needleDeg + quiverDeg;
    objects.push(box(UNIT, 'pressure.needle', 'pressure-needle', radial(drawnDeg, needle / 2), [thick, needle, thick], { inHg, deg: needleDeg, tip: NEEDLE_TIP_SHARE, quiverDeg }, [0, 0, -drawnDeg]));
    return { camera: instrumentCamera(config, format, kindOf(address, config).kind.headingDeg), air: airOf(address, config), objects };
  },
});
