import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { closeOf } from '../src/world/water/curtains';
import { WATER } from '../src/world/water/settings';
import { backgroundFrag } from '../src/world/water/shaders';

const pipeline = readFileSync('src/world/pipeline.ts', 'utf8');
const frag = backgroundFrag(1);

// The crowns' images with the camera close (the lead's look of Dec 7, 2026, 5:37 AM MT, on rainbow's close-up): a
// crown's image in the sea is a column cut into flecks by the swell. It is read from the mirror alone (D88: no second
// mechanism), and only in a rain, with the camera close, inside the rain's square: on Now no read is made, so no
// body's light is copied into the water.
describe('the crowns\' images with the camera close', () => {
  it('has sane numbers', () => {
    const s = WATER.streak;
    expect(Number.isInteger(s.taps)).toBe(true);
    expect(s.taps).toBeGreaterThan(0);
    expect(s.taps).toBeLessThanOrEqual(4); // each is one more read of the mirror for every pixel of the close sea
    expect(s.reach).toBeGreaterThan(0);
    expect(s.from[0]).toBeGreaterThan(0);
    expect(s.from[1]).toBeGreaterThan(s.from[0]);
    expect(s.keep).toBeGreaterThan(0);
    expect(s.keep).toBeLessThanOrEqual(1); // an image is never brighter than the thing
  });
  it('is held to a rain, the camera close and the rain\'s square, and reads nothing outside them', () => {
    expect(frag).toContain('float streak = uStreak * close * ringIn * (1.0 - behind);');
    expect(frag).toContain('if(streak > 0.0){');
    expect(frag.split('uStreak').length - 1).toBe(2); // the uniform and the one line that holds the reads
    expect(frag).toContain('ringIn = e.x * e.y;');
    // On Now the camera stands at its own distance: the nearness is 0, so the product is 0 and no read is made.
    for (const distanceM of [0.9, 1.41, 3]) expect(closeOf(0, distanceM, distanceM)).toBe(0);
    expect(frag).toContain('float close = smoothstep(uClose.y, uClose.z, 1.0 - min(length(uCamPos.xz) / max(uClose.x, 1e-4), 1.0));');
  });
  it('reads the mirror alone, and keeps only what is bright there', () => {
    const from = frag.indexOf('if(streak > 0.0){'), body = frag.slice(from, frag.indexOf('m.rgb += st * streak;', from));
    expect(body.split('texture2D(').length - 1).toBe(1);
    expect(body).toContain('texture2D(uMirror, ');
    expect(body).toContain(`j < ${WATER.streak.taps};`);
    expect(body).toContain(`smoothstep(${WATER.streak.from[0].toFixed(4)}, ${WATER.streak.from[1].toFixed(4)}, max(t.r, max(t.g, t.b)))`);
  });
  it('is lit by the pipeline only while a rain is in the frame', () => {
    expect(pipeline.split('bgMat.uniforms.uStreak.value = rainHere ? WATER.streak.keep : 0;').length - 1).toBe(1);
    expect(pipeline.split('uStreak: { value: 0 }').length - 1).toBe(1);
  });
});
