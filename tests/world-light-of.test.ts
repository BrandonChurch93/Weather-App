// THE LIGHT OF ONE FRAME BY ONE RECKONING (the lead's order B, Dec 7, 2026): `lightOf(frame)` (src/world/light/frame.ts)
// is what the pipeline hands every pass as `pass.shared.light`, and what a door asked before the frame is drawn can
// reckon for itself from the frame it is handed. This pins that there is one: the pipeline reckons the sun nowhere else.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { sunInStage } from '../src/world/light/bodies';
import { lightOf } from '../src/world/light/frame';

const place = { latDeg: 39.7392, lonDeg: -104.9903 };

describe('the light of one frame', () => {
  it('is the sun in the stage at the frame\'s own instant, place and heading, the same to the bit at every call', () => {
    for (const worldMs of [Date.UTC(2026, 5, 18, 19, 30), Date.UTC(2026, 5, 18, 6, 0) + 12345.678, Date.UTC(2026, 11, 7, 14, 22, 9, 1)]) for (const headingDeg of [0, 140, 251.5]) {
      const frame = { worldMs, place, camera: { headingDeg } }, sun = sunInStage(worldMs, place, headingDeg), light = lightOf(frame);
      expect(light).toEqual({ sunDirection: sun.direction, sunAltitudeDeg: sun.altitudeDeg, sunAzimuthDeg: sun.azimuthDeg });
      expect(lightOf(frame)).toEqual(light);
      expect(Math.hypot(...light.sunDirection)).toBeCloseTo(1, 12);
    }
  });

  it('is the pipeline\'s one reckoning of the sun: the pass hands that object, from the frame\'s instant itself', () => {
    const src = readFileSync('src/world/pipeline.ts', 'utf8');
    expect(src).not.toContain('sunInStage');
    // Twice in the text: the frame's own, and the one line that reckons each end of a sky's cross-over by its own instant (`end`).
    expect(src.split('lightOf(').length - 1).toBe(2);
    expect(src).toContain('        const l = lightOf({ worldMs: e.worldMs, place: e.place, camera: e })');
    expect(src).toContain('    lit = lightOf({ worldMs: ms, place: at, camera: { headingDeg } });');
    // The instant is the frame's own number, not minutes multiplied back: a door's `lightOf(frame)` holds the same.
    expect(src).toContain('    const ms = worldMs ?? momentMin * 60000;');
    // RESTATED Dec 11, 2026, 6:03 PM MT: the pass's instant is now the stage's shown one (worldShownMs(frame), the
    // stage's line of c1e93187, the Map's hour; told to WORLD at 4:52 PM MT). Until then: frame.worldMs itself.
    expect(src).toContain('    state(frame.motionBars, worldShownMs(frame), frame.camera.headingDeg, frame.place,');
    // RESTATED Dec 12, 2026, 1:05 PM MT by the water's seat (a foreign line, told to FAMILY and TOOLS): the pass's shares
    // now hold the family's bySun too (c06f8242, on main 144dc33d). Until then the text ended: near: nearU };
    // RESTATED Dec 13, 2026 (the lead's D1088): the pass's shares now hold the dim's own hand too (WORLD's dim head d6be8208, Search's dim). Until then
    // the text read: near: nearU, bySun: byAlt
    expect(src).toContain('mirror: rtMirror.texture as THREE.Texture, light: lit, near: nearU, dim: dimShown, bySun: byAlt');
  });
});
