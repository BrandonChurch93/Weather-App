// The small things' motion, on numbers (kit/spec/MOTION.md 4.4, 4.5, 4.6 and 5): one clear motion each, a formula of
// the frame's motion time, the loop closed, each icon from its own seeded start, and the seam: a box given in CSS px
// is drawn where the frame's camera sees that box.
import { describe, expect, it } from 'vitest';
import { Matrix4, Vector3 } from 'three';
import type { WorldFrame } from '../src/core/frame';
import { MOTION } from '../src/world/shared/motion';
import { builtParts, cameraOf } from '../src/world';
import { boxInView, boxesOf, enterNear, markDress, piecesOf, sightLean, type Moment } from '../src/world/small';
import { nearUniforms, setNear } from '../src/world/light/bodies';
import { NEAR } from '../src/world/light/settings';
import { arrowSink, barSlide, boltGlow, crossing, fadeAtFoot, lanePeriods, loopOf, markSwell, needleDeg, needleSwingDeg, onceALoop, ribbonPasses, runnerTurn, starSwell, startOf, swellsALoop, tearAt } from '../src/world/small/motion';
import { BOX_FILL, DRAWN_CODES, FINEST_PX, FOG, GAUGE, HAZE, GLEAM, GLYPH_TRAVEL_MOST, ICON_BOX_PART, LAB_BOXES, LAB_VIEW, REDUCED, RING, RING_PART_NAME, STARS, SUNSET, TEAR } from '../src/world/small/settings';
import { DROPS } from '../src/world/family/settings';
import { staged } from './camera-shared';

const SPAN = 0.02;
const near = (v: number) => Math.round(v * 1e9) / 1e9 + 0; // + 0: a rest that rounds to -0 (a bar whose own place is 0, I28's) is the rest 0
// Where every piece of an icon stands at an instant, with the lights its bodies hold and the places of the pieces of a one-draw mesh: all that moves.
const poses = (code: string, px: number, loop: number, windMph: number | null = 9, reduced = false) => piecesOf(code, SPAN, 'small', px)!.map((piece) => {
  const moment: Moment = { loop, px, windMph, reduced }, row = (p: { x: number; y: number; z: number; turn: number; size: number } | null) => p && [near(p.x), near(p.y), near(p.z), near(p.turn), near(p.size)];
  const all: unknown[] = [row(piece.pose(moment)), (piece.lanes?.(moment) ?? []).map(row), (piece.lights?.(moment) ?? []).map((light) => [...light.at.map(near), near(light.amount)])];
  return piece.lanes || piece.lights ? all : all[0];
});

describe('the small things: motion', () => {
  it('both drawers are registered, the ring in place of its stand-in', () => {
    expect(builtParts()).toContain(ICON_BOX_PART);
    expect(builtParts()).toContain(RING_PART_NAME);
  });
  it('nothing is still: every drawn code differs between two instants of the loop', () => {
    for (const code of DRAWN_CODES) {
      const first = JSON.stringify(poses(code, 30, 0.1));
      expect([0.3, 0.7, 1.1, 2.0].some((beats) => JSON.stringify(poses(code, 30, 0.1 + beats / (MOTION.loopBars * MOTION.beatsPerBar))) !== first), code).toBe(true);
    }
  });
  it('the loop closes: an instant and the instant one loop later give the same places', () => {
    for (const code of DRAWN_CODES) for (const bars of [0, 0.37, 1.2, 5.75]) {
      const start = startOf(7, `x.${code}`);
      expect(poses(code, 30, loopOf(bars + MOTION.loopBars, start))).toEqual(poses(code, 30, loopOf(bars, start)));
    }
  });
  it('each icon has its own seeded start, the same every time', () => {
    const starts = LAB_BOXES.map((box) => startOf(20261204, box.id));
    expect(new Set(starts.map((s) => s.toFixed(6))).size).toBe(LAB_BOXES.length);
    expect(LAB_BOXES.map((box) => startOf(20261204, box.id))).toEqual(starts);
    for (const s of starts) { expect(s).toBeGreaterThanOrEqual(0); expect(s).toBeLessThan(1); }
  });
  it('the wind passes step with the wind: 2 up to 7 mph, 4 from 8 to 18, 8 from 19', () => {
    expect([0, 7, 8, 9, 18, 19, 38].map(ribbonPasses)).toEqual([2, 2, 4, 4, 4, 8, 8]);
    expect(crossing(0.5, 4).along).toBeCloseTo(0);
    expect(crossing(0.125, 4).size).toBeCloseTo(1);
  });
  it('the stars take turns: a fifth of a loop apart, by 15%', () => {
    for (let i = 0; i < STARS.at.length; i++) expect(starSwell(i, 0.25 + i * STARS.apart)).toBeCloseTo(1 + STARS.swell);
  });
  it('the stars are one size and only the light at each heart rises and falls (MOTION 4.4, D232 item 3)', () => {
    for (const where of ['box', 'ring'] as const) {
      const pieces = piecesOf('I07', SPAN, where === 'box' ? 'small' : 'medium', where === 'box' ? 30 : 96, where)!;
      expect(pieces.map((piece) => piece.key)).toEqual(['star']);
      for (const loop of [0, 0.3, 0.7]) {
        const moment = { loop, px: 30, windMph: 9 } as Moment, lights = pieces[0].lights!(moment);
        expect(pieces[0].pose(moment)!.size).toBe(1);
        expect(lights.length).toBe(STARS.at.length);
        lights.forEach((light, i) => expect(light.amount).toBeCloseTo((where === 'ring' ? GLEAM.ringStar : GLEAM.star).amount * starSwell(i, loop)));
      }
    }
  });
  it('the NOW mark is a light: the glass\'s own fire, fullest on beat 1 of every bar by 15%, at rest by the bar\'s middle (MOTION 7.1, LOOK line 41)', () => {
    for (const bar of [0, 1, 7]) expect(markSwell(bar)).toBeCloseTo(1 + RING.mark.swell);
    expect(RING.mark.swell).toBe(0.15);
    expect(markSwell(0.5)).toBeCloseTo(1);
    const dress = markDress(0.008, RING.mark.glow);
    expect(dress.body).toBe('solid');
    expect(dress.fire!.radiusM).toBe(0.008);
    expect(dress.fire!.rgb).toEqual([RING.mark.glow, RING.mark.glow, RING.mark.glow]);
    expect(dress.milk).toBeUndefined();
  });
  it('the light that runs round the ticks goes once round per loop (MOTION 7.1, Ambient)', () => {
    expect(runnerTurn(0)).toBe(0);
    expect(runnerTurn(MOTION.loopBars / 4)).toBeCloseTo(0.25);
    expect(runnerTurn(MOTION.loopBars * 1.5)).toBeCloseTo(0.5);
  });
  it('the ring\'s lights enter light()\'s small lights beside another drawer\'s: a dark place only, its own cleared first, none left over', () => {
    const u = nearUniforms(), held = new Map<number, string>();
    const sun = { centreM: [1, 2, 3] as const, radiusM: 0.02, colour: [5, 3, 1] as const }, mark = { centreM: [0.1, 0.2, 0.3] as const, radiusM: 0.01, colour: [2, 2, 2] as const };
    setNear(u, [sun]);
    enterNear(u, [mark], held);
    expect(u.uGlowAt.value.slice(0, 8)).toEqual([1, 2, 3, 0.02, 0.1, 0.2, 0.3, 0.01]);
    expect(u.uGlowCol.value.slice(0, 6)).toEqual([5, 3, 1, 2, 2, 2]);
    // Again with nobody else writing between: its own place is taken again, no second copy.
    enterNear(u, [{ ...mark, colour: [3, 3, 3] }], held);
    expect(u.uGlowCol.value.slice(3, 9)).toEqual([3, 3, 3, 0, 0, 0]);
    // With no dark place left a light is left out and nothing lit is touched.
    setNear(u, new Array(NEAR.count).fill(sun));
    const before = [...u.uGlowAt.value];
    enterNear(u, [mark], held);
    expect(u.uGlowAt.value).toEqual(before);
    enterNear(u, [], held);
    expect(u.uGlowAt.value).toEqual(before);
  });
  it('the fog\'s bars slide opposite to their neighbours, once a loop (MOTION 4.4 bars)', () => {
    expect(barSlide(0, 0.25)).toBeCloseTo(FOG.slide);
    expect(barSlide(1, 0.25)).toBeCloseTo(-FOG.slide);
    expect(barSlide(2, 1.25)).toBeCloseTo(barSlide(2, 0.25));
    const fog = piecesOf('I27', SPAN, 'small', 30)!;
    expect(fog.map((piece) => piece.key)).toEqual(['cloud', 'bars']);
    // The three bars are one mesh that names its pieces, each standing at its own place in the one draw.
    const bars = fog[1].lanes!({ loop: 0.25, px: 30, windMph: 9 } as Moment);
    expect(bars.map((bar) => bar!.x)).toEqual(FOG.bars.map((bar, index) => bar.x + barSlide(index, 0.25)));
    expect(new Set(Array.from(fog[1].mesh().piece!)).size).toBe(FOG.bars.length);
  });
  it('the gauge needle and the sunset arrow travel at least 1.5 CSS px and no more than 8% of the glyph, at 20, 24 and 30 px', () => {
    for (const px of [20, 24, 30]) {
      const tip = 2 * GAUGE.needle * px * Math.sin((needleSwingDeg(px) * Math.PI) / 180);
      expect(tip).toBeGreaterThanOrEqual(FINEST_PX - 1e-9);
      expect(tip).toBeLessThanOrEqual(Math.max(GLYPH_TRAVEL_MOST * px, FINEST_PX) + 1e-9);
      let low = 0, high = -Infinity, swing = 0;
      for (let k = 0; k <= 400; k++) { low = Math.min(low, arrowSink(k / 400, px)); high = Math.max(high, arrowSink(k / 400, px)); swing = Math.max(swing, Math.abs(needleDeg(k / 400, px))); }
      expect(-low * px).toBeCloseTo(SUNSET.sinkPx, 3);
      expect(high).toBeLessThanOrEqual(0);
      expect(swing).toBeCloseTo(needleSwingDeg(px), 2);
    }
  });
  it('a code on the sight line (settings: ON_SIGHT) keeps its depth behind its own middle: the haze\'s bars, set before the sun, are seen on the Desktop\'s list within 1 px of the still of their place on the cut', () => {
    // The list's fourth hour on Desktop Now: the box of the still's (2240, 444) to (2300, 514), in CSS px.
    const frame = staged('/', 'desktop'), camera = cameraOf(frame), rect = { x: 1120, y: 222, width: 30, height: 35 }, seen = boxInView(frame, rect, 'I28');
    const base = new Matrix4().copy(camera.matrixWorld).setPosition(new Vector3(...seen.view).applyMatrix4(camera.matrixWorld));
    // Where a piece that stands HAZE.before of the span before the icon's middle is seen, CSS px from the box's middle.
    const off = (lean: readonly number[]): number => {
      const p = new Vector3(lean[0] * HAZE.before, lean[1] * HAZE.before, HAZE.before * seen.spanM).applyMatrix4(base).project(camera);
      return Math.hypot(((p.x + 1) / 2) * frame.format.width - rect.x - rect.width / 2, ((1 - p.y) / 2) * frame.format.height - rect.y - rect.height / 2);
    };
    expect(off(sightLean('I28', base.elements, camera.matrixWorld.elements, seen.spanM))).toBeLessThan(0.5);
    // With no lean it stands over 2 CSS px off (6.4 px of the still, MEASURED Dec 7, 2026, 9:06 PM MT), and a code not named leans by nothing.
    expect(off([0, 0])).toBeGreaterThan(2);
    expect(Math.hypot(...sightLean('I12', base.elements, camera.matrixWorld.elements, seen.spanM))).toBe(0);
  });
  it('a box given in CSS px is drawn where the camera sees that box', () => {
    for (const layout of ['desktop', 'ipad', 'iphone'] as const) {
      const frame = staged('/', layout), camera = cameraOf(frame);
      for (const rect of [{ x: 1120, y: 152, width: 30, height: 30 }, { x: 40, y: 500, width: 20, height: 20 }]) {
        const seen = boxInView(frame, rect, 'I12');
        const p = new Vector3(...seen.view).applyMatrix4(camera.matrixWorld).project(camera);
        expect(((p.x + 1) / 2) * frame.format.width).toBeCloseTo(rect.x + rect.width / 2, 3);
        expect(((1 - p.y) / 2) * frame.format.height).toBeCloseTo(rect.y + rect.height / 2, 3);
        expect(seen.px).toBeCloseTo(rect.width * BOX_FILL.icon, 6);
        expect((seen.spanM * frame.camera.focalPx) / -seen.view[2]).toBeCloseTo(seen.px, 6);
      }
    }
  });
  it('the lab view alone gives itself the ten boxes; the app draws only the boxes the interface gives', () => {
    const frame = staged('/', 'desktop');
    expect(boxesOf(frame)).toEqual([]);
    const lab: WorldFrame = { ...frame, format: { ...frame.format, diagnostic: LAB_VIEW } };
    expect(boxesOf(lab).map((box) => box.code)).toEqual(LAB_BOXES.map((box) => box.code));
    const given: WorldFrame = { ...lab, icons: [{ id: 'now.hour.1.icon', rect: { x: 1120, y: 152, width: 30, height: 30 }, code: 'I12', state: 'rest', phase: 1 }, { id: 'search:glyph', rect: { x: 0, y: 0, width: 18, height: 18 }, code: 'search', state: 'rest', phase: 1 }] };
    expect(boxesOf(given).map((box) => box.id)).toEqual(['now.hour.1.icon']);
  });

  it('the list rain cloud is never bare: of its three drops no more than one is coming in or fading at any moment, and the three stand at three heights (MOTION 4.4 `drops` at the small size)', () => {
    // The list's own spacing and phase (TEAR.list), and the small drops' elsewhere (the hour ring on iPhone).
    for (const lanes of [TEAR.list, TEAR]) {
      for (let k = 0; k < 400; k++) {
        const loop = k / 400, drops = [0, 1, 2].map((lane) => tearAt(lane, loop, false, lanes));
        expect(drops.filter((drop) => drop.size * fadeAtFoot(drop.fall) >= 0.999).length).toBeGreaterThanOrEqual(2);
        for (const drop of drops) { expect(drop.fall).toBeGreaterThanOrEqual(0); expect(drop.fall).toBeLessThanOrEqual(1); }
      }
      for (const lane of [0, 1, 2]) { expect(tearAt(lane, 1, false, lanes).fall).toBeCloseTo(tearAt(lane, 0, false, lanes).fall, 9); expect(tearAt(lane, 1, false, lanes).size).toBeCloseTo(tearAt(lane, 0, false, lanes).size, 9); }
      // A drop only falls: within one cycle its fall never turns back. The centre lane's cycle begins `phase` of a cycle before the loop does, so it is followed from its own beginning.
      const phase = 'phase' in lanes ? lanes.phase : 0, begins = (1 - phase) / (lanePeriods(false) * TEAR.times);
      let last = -1;
      for (let k = 0; k < 100; k++) { const fall = tearAt(0, begins + k / (100 * lanePeriods(false) * TEAR.times), false, lanes).fall; expect(fall).toBeGreaterThanOrEqual(last); last = fall; }
      expect(last).toBeGreaterThan(0.95);
      // The lanes let go in the family's order, the centre first, and the last still before the centre's next.
      expect(lanes.apart * (DROPS.lanes.length - 1)).toBeLessThan(1 - lanes.apart);
    }
    expect(TEAR.list.reach.length).toBe(DROPS.lanes.length);
    // Elsewhere the small drops keep their spacing: the list's is its own.
    expect(tearAt(1, 0.2)).toEqual(tearAt(1, 0.2, false, TEAR));
  });
  it('with the reduced-motion word the NOW point swells once per loop, and once per bar without it (MOTION 7.1, Reduced motion)', () => {
    expect(swellsALoop(true)).toBe(1);
    expect(swellsALoop(false)).toBe(MOTION.loopBars);
    // The same height either way, and the loop closes on the reduced form too.
    expect(markSwell(0, true)).toBeCloseTo(1 + RING.mark.swell);
    expect(markSwell(MOTION.loopBars / 2, true)).toBeCloseTo(1);
    expect(markSwell(MOTION.loopBars, true)).toBeCloseTo(markSwell(0, true));
  });
  it('with the reduced-motion word every icon keeps its reduced form (MOTION 4.4 and 4.5, the Reduced motion columns) and its loop still closes', () => {
    for (const code of DRAWN_CODES) expect(poses(code, 30, 1, 9, true), code).toEqual(poses(code, 30, 0, 9, true));
    // Bars: half the distance. Drops: the lane period doubles. Bolt: the glow swells once per loop.
    expect(barSlide(0, 0.25, true)).toBeCloseTo(barSlide(0, 0.25) * REDUCED.barsShare);
    expect(lanePeriods(true) * 2).toBe(lanePeriods(false));
    // MOTION 4.4 `drops`: lane period 1 beat for rain, a whole 8 a lane a loop; this folder's own count over the family's (settings: TEAR.times).
    expect(lanePeriods(false) * TEAR.times).toBe(MOTION.loopBars * MOTION.beatsPerBar);
    let born = 0;
    for (let k = 0; k < 1600; k += 1) if (tearAt(0, (k + 1) / 1600).fall < tearAt(0, k / 1600).fall) born += 1;
    expect(born).toBe(MOTION.loopBars * MOTION.beatsPerBar);
    expect(tearAt(0, 0.3, true)).toEqual(tearAt(0, 0.15));
    expect(boltGlow(0.5, true)).toBeGreaterThan(boltGlow(0.25, true));
    expect(boltGlow(0.25, true)).toBeGreaterThan(boltGlow(0, true));
    // The needle is steady and the arrow still; the tip and the half sun show a light once per loop in their place.
    for (const loop of [0.1, 0.4, 0.8]) { expect(needleDeg(loop, 30, true)).toBeCloseTo(0); expect(arrowSink(loop, 30, true)).toBe(0); }
    expect([onceALoop(0), onceALoop(0.5), onceALoop(1)].map((v) => Math.round(v * 1e6) / 1e6)).toEqual([0, 1, 0]);
    const lightOf = (code: string, key: string, loop: number, reduced: boolean) => piecesOf(code, SPAN, 'small', 30)!.find((piece) => piece.key === key)!.lights!({ loop, px: 30, windMph: 9, reduced });
    for (const [code, key] of [['gauge', 'needle'], ['sunset', 'dome']] as const) {
      // The gauge's needle carries ONE steady light at plain motion, the same at every share of the loop (the lead's ruling of Dec 6, 2026, 8:55 PM MT: the picture's needle is amber); the half sun none.
      if (code === 'gauge') for (const loop of [0.1, 0.5, 0.8]) expect(lightOf(code, key, loop, false), code).toEqual(lightOf(code, key, 0, false));
      expect(lightOf(code, key, 0.5, false).length, code).toBe(code === 'gauge' ? 1 : 0);
      expect(lightOf(code, key, 0.5, true).length, code).toBe(1);
      expect(lightOf(code, key, 0.5, true)[0].amount, code).toBeGreaterThan(lightOf(code, key, 0.1, true)[0].amount);
    }
    // The ribbons' light makes 1 pass a loop whatever the wind; the moon's gleam is kept, half as bright; the rays do not turn.
    expect(JSON.stringify(poses('wind', 30, 0.3, 30, true))).toBe(JSON.stringify(poses('wind', 30, 0.3, 2, true)));
    const gleam = (reduced: boolean) => lightOf('I06', piecesOf('I06', SPAN, 'small', 30)![0].key, 0.5, reduced).at(-1)!.amount; // the gleam is the last of the moon's lights, after its still glows
    expect(gleam(true)).toBeCloseTo(gleam(false) * REDUCED.gleamShare);
    const sun = piecesOf('I01', SPAN, 'small', 30)!.find((piece) => piece.pose({ loop: 0.3, px: 30, windMph: 9 })!.turn !== 0);
    if (sun) expect(sun.pose({ loop: 0.3, px: 30, windMph: 9, reduced: true })!.turn).toBe(0);
  });
});
