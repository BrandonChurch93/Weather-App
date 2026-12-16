// ONE SUN AT A TIME IN A CROSS-OVER OF TWO SKIES (the lead's rulings of 9:46 AM and 12:36 PM MT, Dec 8, 2026; kit/spec/MOTION.md,
// 9.3, kind to kind: "The sky, the light and the water's state cross over the whole bar"). The two skies are drawn whole, each
// by its own light (the sky's piece, `end`). What is drawn ONCE (the sculpture, the plates, the panels' glass, the sea's light)
// must not read the frame's own gliding sun: its instant runs through other days between the ends, and whatever reads it flashes
// (MEASURED Dec 8 by tools/live-move.mjs on partly cloudy night to full moon: 82 pops of a tile with it, 9 without, none of
// them a light). So one end is held, the leaving one until the hands change and the arriving one after, and where the two suns
// stand apart the direct light goes through nothing at the change. This pins the form in the pipeline's text.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const src = readFileSync('src/world/pipeline.ts', 'utf8');

describe('the lights in a cross-over of two skies', () => {
  it('the frame\'s own gliding sun lights nothing there: its holder is out of the text', () => {
    expect(src).not.toContain('sunOwn');
  });
  it('the hands change at 0.59 of the leaving share, 0.09 to either side, where the two suns stand more than a degree apart', () => {
    expect(src).toContain('export const SUN_HANDS = { at: 0.59, wide: 0.09, apartDeg: 1, least: 0.001 } as const;'); // the land reads it (row 436) and holds no copy
    expect(src).toContain('holds = ends.share > SUN_HANDS.at, held = holds ? from : to;');
    expect(src).toContain('if (sunTo.dot(sunFrom) < Math.cos(rad(SUN_HANDS.apartDeg))) {');
  });
  it('one sun at a time: the held end\'s direction, never a direction between two suns that stand apart', () => {
    expect(src).toContain('sunOne.copy(holds ? sunFrom : sunTo);');
    expect(src).toContain('} else sunOne.copy(sunTo).lerp(sunFrom, part).normalize();');
    // Every place that hands the sun back after the two skies or the two panoramas hands that one.
    expect(src.split('sunDir.copy(sunOne)').length - 1).toBe(3);
  });
  it('the direct light alone goes through nothing at the change: the held end\'s, by its part and by how far the share is from the hand', () => {
    expect(src).toContain("SUN_NAMES = ['uSunCol', 'uSunSeen', 'uSunBand'];");
    // D1820 (Dec 14, 2026): the light stops at a thousandth of whole at the change, not at nothing, and the lines' hue (the glass's gate under
    // GLASS.lineHue.dark of light()) does not see the hand: its dark level falls with what the hand leaves, and is the setting's own outside it.
    expect(src).toContain('    let hand = 1; // how much of the direct light the change of hands leaves (SUN_HANDS): whole outside it');
    expect(src).toContain('hand = Math.max(SUN_HANDS.least, Math.min(1, Math.abs(ends.share - SUN_HANDS.at) / SUN_HANDS.wide));');
    expect(src).toContain('k = (holds ? part : 1 - part) * hand;');
    expect(src).toContain('glassU.uLineHueDark.value = GLASS.lineHue.dark * hand;');
    expect(src.split('uLineHueDark.value').length - 1).toBe(1);
    expect(src).toContain('for (const name of SUN_NAMES) skyCross.light[name] = (of[name] as number[]).map((v) => v * k);');
  });
  it('the held end hands its light, its moon and its height to every reader of the frame\'s', () => {
    expect(src).toContain('lit = held.l; moon = moonInStage(held.e.worldMs, held.e.place, held.e.headingDeg); sunAt = { altitudeDeg: held.l.sunAltitudeDeg, azimuthDeg: held.l.sunAzimuthDeg };');
    expect(src).toContain('const alt = rad(Math.max(SUN_LOWEST_DEG, sunAt.altitudeDeg));');
  });
  it('what reads the sun\'s height through a curve reads the two ends\' mixed by the leaving part, the frame\'s own at rest', () => {
    expect(src).toContain('const byAlt = (of: (altitudeDeg: number) => number): number => (skyCross ? of(altFrom) * skyCross.fromPart + of(altTo) * (1 - skyCross.fromPart) : of(sunAt.altitudeDeg));');
    expect(src).toContain('dayShare = byAlt((deg) => THREE.MathUtils.smoothstep(deg, night.sunDeg[0], night.sunDeg[1]));');
    expect(src).toContain('sunLights(frame, byAlt(fireShare))');
  });
});
