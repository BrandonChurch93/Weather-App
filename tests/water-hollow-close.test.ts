// The dark under a landing with the camera come close (HOLLOW.close): the approved Rain picture has a dark oval
// under every crown, wider than the crown; ours had none to see in the close view. Worked by the text of the
// stamp's shader and by its own arithmetic, no drawing.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CROWN, HOLLOW, RINGS, WATER } from '../src/world/water/settings';
import { RING_VERT } from '../src/world/water/shaders';

const read = (path: string) => readFileSync(new URL(path, import.meta.url), 'utf8');
const smooth = (a: number, b: number, v: number) => { const t = Math.min(1, Math.max(0, (v - a) / (b - a))); return t * t * (3 - 2 * t); };
const mix = (a: number, b: number, t: number) => a * (1 - t) + b * t;
/** The nearness the stamp reads, as the sea and the crowns read it. */
const close = (camFromAxisM: number, standM: number) => smooth(WATER.closeNear[0], WATER.closeNear[1], 1 - Math.min(camFromAxisM / Math.max(standM, 1e-4), 1));

describe('the hollow under a landing with the camera close', () => {
  it('on a screen the hollow is the old one to the bit: the gains are 1 exactly', () => {
    // The camera stands at its screen's own distance: nearness 0.
    expect(close(1, 1)).toBe(0);
    expect(mix(1, HOLLOW.close.times, close(1, 1))).toBe(1);
    expect(mix(1, HOLLOW.close.lifeTimes, close(1, 1))).toBe(1);
  });
  it('come close it is wider than the burst and outlives the crown', () => {
    expect(HOLLOW.close.times).toBeGreaterThan(1);
    expect(HOLLOW.close.lifeTimes).toBeGreaterThan(1);
    // Wider than the burst it stands under: the burst's parts stand CROWN.close.wide times as far apart about a base of tallR.
    const hollowR = HOLLOW.baseTimes * CROWN.tallR[1] * HOLLOW.close.times, burstR = CROWN.tallR[1] * CROWN.close.wide;
    expect(hollowR).toBeGreaterThan(burstR);
    // And the ring's front, which the stamp ends on, has reached that far before the hollow is gone.
    const lifeS = CROWN.lifeS * HOLLOW.close.lifeTimes;
    expect(RINGS.frontStartM + RINGS.speedMS * lifeS).toBeGreaterThan(hollowR);
    // It stays a small dark under a splash, never a pool: under a tenth of the largest ring's reach.
    expect(hollowR).toBeLessThan(0.1 * RINGS.reachM[2]);
  });
  it('the stamp reads the nearness as the sea does and widens and lengthens by the named numbers', () => {
    expect(RING_VERT).toContain('uniform vec3 uClose;');
    expect(RING_VERT).toContain('float hClose = smoothstep(uClose.y, uClose.z, 1.0 - min(length(uCamPos.xz) / max(uClose.x, 1e-4), 1.0));');
    expect(RING_VERT).toContain(`float hLife = uHollow.w * mix(1.0, ${HOLLOW.close.lifeTimes.toFixed(1)}`);
    expect(RING_VERT).toContain(`* mix(1.0, ${HOLLOW.close.times.toFixed(1)}`);
    // The stamp is handed the sea's own holder (one nearness for sea, crowns and hollow).
    expect(read('../src/world/pipeline.ts')).toContain('uClose: bgMat.uniforms.uClose, uHollowShape:');
  });
  it('a foot\'s dark reads no nearness: its copy of the stamp is handed a nearness that is always 0', () => {
    expect(read('../src/world/water/feet.ts')).toContain('uClose: { value: new Vector3(0, 1, 2) },');
    expect(smooth(1, 2, 1 - Math.min(5 / Math.max(0, 1e-4), 1))).toBe(0);
  });
});
