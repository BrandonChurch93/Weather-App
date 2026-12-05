// `glass-bend` (kit/03-METHOD.md, 1. Glass), read for what it proves (the lead's ruling, D51): on a test sky of
// numbered bands a `solid` ball shows the bands in reverse order down its centre line, a `shell` shows them in
// order, and the drawn shift at a quarter and at a half of the radius agrees with the exact trace for the built
// wall within a fifth of that shift. The kit's flat 3% cannot hold away from the middle for any wall.
// The drawn side here is the drawn glass's own way through a ball (`traceDrawn`, the steps of the full glass route),
// not yet pixels of a draw: the draw of a ball before a banded sky is the todo at the foot.
import { describe, expect, it } from 'vitest';
import { GLASS } from '../src/world/glass/settings';
import { traceDrawn, traceExact, type Ball } from '../src/world/glass/trace';
import { config } from './camera-shared';

/** The ball: the size of the sculpture's top lobe, as measured on the built shape. */
const BALL_RADIUS_M = 0.118;
/** The bands of the test sky: their height, and how far along the centre line they are read. */
const BAND_M = 0.25;
const LINE_SHARES = [-0.6, -0.45, -0.3, -0.15, 0, 0.15, 0.3, 0.45, 0.6];
/** Where the shift is held against the trace, and by what share of the shift. */
const HELD_AT = [0.25, 0.5];
const HELD_WITHIN = 0.2;

/** How far the camera stands from the sculpture on Desktop 1 (config `camera.now.desktop.distanceM`). */
const CAMERA_M = (config.camera as { now: { desktop: { distanceM: number } } }).now.desktop.distanceM;

const ball = (kind: Ball['kind']): Ball => ({
  kind, radiusM: BALL_RADIUS_M, wallM: GLASS.wallM, ior: GLASS.ior, cameraM: CAMERA_M, reachM: GLASS.reachM,
});
const bands = (b: Ball): number[] => LINE_SHARES.map((s) => Math.floor(traceExact(b, s)!.wallX / BAND_M));

describe('glass-bend', () => {
  it('a solid ball shows the numbered bands in reverse order down its centre line', () => {
    const seen = bands(ball('solid'));
    for (let i = 1; i < seen.length; i++) expect(seen[i]).toBeLessThanOrEqual(seen[i - 1]);
    expect(seen[0]).toBeGreaterThan(seen[seen.length - 1]);
  });
  it('a shell shows them in order', () => {
    const seen = bands(ball('shell'));
    for (let i = 1; i < seen.length; i++) expect(seen[i]).toBeGreaterThanOrEqual(seen[i - 1]);
    expect(seen[0]).toBeLessThan(seen[seen.length - 1]);
  });
  it.each(HELD_AT)('the drawn shift at %s of the radius is within a fifth of the exact trace for the built wall', (share) => {
    const exact = traceExact(ball('shell'), share)!, drawn = traceDrawn(ball('shell'), share, GLASS.wallShare)!;
    expect(Math.abs(drawn.shiftShare - exact.shiftShare)).toBeLessThanOrEqual(HELD_WITHIN * Math.abs(exact.shiftShare));
  });
  it.todo('the same, read from the pixels of a ball drawn before a sky of numbered bands');
});
