// The `wind` unit's staging (kit/spec/MOTION.md 6 and 12.6): the glass
// instrument ring, floating over the sea, under the camera the five
// instrument pages share. Stand-in box: the ring as it is seen at rest,
// 0.66 m across and 0.70 m tall, without its four pointed marks.

import { defineScene } from '../contract';
import { cameraConfig, screenRest } from '../camera';
import { at, instrumentCamera, instrumentPlace, ringAsideM, ringMarks } from '../instruments';
import { ARROW_HEAD_LENGTH_SHARE, ARROW_HEAD_TIP_SHARE, ARROW_HEAD_WIDTH_SHARE, ARROW_HUB_EAST_SHARE, ARROW_LENGTH_SHARE, ARROW_THICK_SHARE, RING_DEPTH_SHARE, SHORT_FIGURE_SHARE } from '../instruments.settings';
import { airOf, box, kindOf, worldOf } from '../shared';
import { gustPush, gustSwing, windGustShare } from './gust';
import { arrowSwingDeg } from './swing';

const UNIT = 'wind';

const HALF_TURN_DEG = 180;
const FULL_TURN_DEG = 360;

export default defineScene({
  unit: UNIT,
  parts: ['sky', 'light', 'water', 'instrument-ring', 'wind-figure', 'wind-arrow', 'pressure-ticks'],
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
    objects.push(box(UNIT, 'wind.ring', 'instrument-ring', at(place, ring.hoverM + point + ring.heightM / 2), [ring.widthM, ring.heightM, ring.widthM * RING_DEPTH_SHARE], { phase: 0, pointM: point, asideM }));
    // The arrow that points where the wind is going (SCREENS section 4), drawn by the stage's rods (src/world/stage): a shaft through the
    // ring's middle in the ring's plane, north up and east to the right, turned to `towardDeg` (the bearing the wind comes from, `wind.deg`,
    // and half a turn); with no value it points up with `towardDeg` null. The wind moving through the ring is the world's vapour and is not staged here.
    const from = input.values?.get('wind.deg')?.raw;
    const towardDeg = typeof from === 'number' ? (from + HALF_TURN_DEG) % FULL_TURN_DEG : null;
    const length = ring.widthM * ARROW_LENGTH_SHARE;
    const thick = ring.widthM * ARROW_THICK_SHARE;
    // The whole arrow's middle is the ring's hub, where the pictures have it (`ARROW_HUB_EAST_SHARE`): west of the outline's middle on Desktop and iPad.
    const hub = at(place, ring.hoverM + point + ring.heightM / 2);
    // The ring's marks (../instruments.ts, `ringMarks`: the same set as Pressure's), about the middle of the ring's body as it is drawn
    // (`ringAsideM`: the body stands aside of its box; the lead's ruling of Dec 8, 2026, 4:53 PM MT, form A). The arrow keeps its hub.
    objects.push(...ringMarks(UNIT, ring.widthM, ring.heightM, [hub[0] + asideM, hub[1], hub[2]]));
    const middle: [number, number, number] = [hub[0] + ring.widthM * ARROW_HUB_EAST_SHARE[layout], hub[1], hub[2]];
    // The figure (approved 04: three streams of glass with curled ends about the arrow), drawn by the stage (src/world/stage/streams.ts):
    // one body about the middle of the ring as it is drawn, in the ring's plane and turned as the ring is (about the upright, the right side
    // nearer the eye), its streams running to where the wind goes (east as it is made: a quarter turn less than the arrow's). It stands the
    // ring's own depth nearer the eye, so the streams cross in front of the ring's far side. A first form.
    // `mph` (a line of the small things' builder, Dec 12, 2026): the wind's speed, by which the light in the streams runs (MOTION 6.1; src/world/small/windstream.ts).
    const speed = input.values?.get('wind.speed')?.raw;
    // `gust` (./gust.ts; MOTION 6.1; a line of the small things' builder, Dec 12, 2026): while one runs the streams' light is pushed on by `gustPush` passes and the arrow swings wider.
    const gusting = windGustShare(speed, input.values?.get('wind.gust')?.raw, input.motionBars, input.reducedMotion ?? false);
    const ringTurnDeg = (-Math.acos(Math.min(1, ring.widthM / ring.heightM)) * HALF_TURN_DEG) / Math.PI;
    // Short (../instruments.settings.ts, `SHORT_FIGURE_SHARE`; row 648, the lead's D1730 (3)): the figure is drawn smaller about its own middle, so its tails'
    // tips end clear of the page's letters, which are not drawn smaller there. Its box is the smaller figure's (the lights and the bubbles read it) and `drawnShare`
    // tells the drawer the share (src/world/stage/index.ts: one body for every frame, drawn at that share). Not Short: the box and the values as they were.
    const drawn = format.short === true ? SHORT_FIGURE_SHARE : 1;
    objects.push(box(UNIT, 'wind.figure', 'wind-figure', [hub[0] + asideM, hub[1], hub[2] + ring.widthM * RING_DEPTH_SHARE], drawn === 1 ? [ring.widthM, ring.heightM, ring.widthM * RING_DEPTH_SHARE] : [ring.widthM * drawn, ring.heightM * drawn, ring.widthM * RING_DEPTH_SHARE * drawn], { phase: 0, towardDeg, mph: typeof speed === 'number' ? speed : null, gustPush: gustPush(gusting), ...(drawn !== 1 && { drawnShare: drawn }) }, [0, ringTurnDeg, HALF_TURN_DEG / 2 - (towardDeg ?? 0)]));
    // Its head (the same part): a cone at the end the wind is going to, the last of the arrow's length, its tip on the arrow's end. The shaft
    // ends at the head's base (it ran on to the tip: seen through the glass cone, a stub of it past the point; the lead's fault of Dec 7, 2026,
    // 11:44 AM MT), so the shaft's own middle stands half a head back of the hub.
    const head = ring.widthM * ARROW_HEAD_LENGTH_SHARE;
    // The arrow swings gently about its heading (./swing.ts; MOTION 6.1; a line of the small things' builder, Dec 12, 2026): its two boxes are turned
    // about the hub by `swingDeg` more than the heading; the value `towardDeg` they carry stays the heading itself. No heading: no swing.
    const swingDeg = towardDeg === null ? 0 : arrowSwingDeg(speed, input.values?.get('wind.gust')?.raw, input.motionBars, input.reducedMotion ?? false) * gustSwing(gusting);
    const drawnDeg = (towardDeg ?? 0) + swingDeg;
    const toward = (drawnDeg * Math.PI) / HALF_TURN_DEG;
    const along = (m: number): [number, number, number] => [middle[0] + Math.sin(toward) * m, middle[1] + Math.cos(toward) * m, middle[2]];
    objects.push(box(UNIT, 'wind.arrow', 'wind-arrow', along(-head / 2), [thick, length - head, thick], { towardDeg, fromDeg: typeof from === 'number' ? from : null, swingDeg }, [0, 0, -drawnDeg]));
    objects.push(box(UNIT, 'wind.arrow.head', 'wind-arrow', along((length - head) / 2), [ring.widthM * ARROW_HEAD_WIDTH_SHARE, head, thick], { towardDeg, tip: ARROW_HEAD_TIP_SHARE }, [0, 0, -drawnDeg]));
    return { camera: instrumentCamera(config, format, kindOf(address, config).kind.headingDeg), air: airOf(address, config), objects };
  },
});
