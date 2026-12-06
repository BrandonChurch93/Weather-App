import { describe, expect, it } from 'vitest';
import { merge, ringMesh, triangleCount } from '../src/world/family/geometry';
import { ringTicksMesh, shiftMesh } from '../src/world/small/geometry';
import { coreSide, heldPx } from '../src/world/small/index';
import { CLEAR, KEPT_PX_STEP, RING, SILVER, THIN_EDGE_PX } from '../src/world/small/settings';

// First look, fault 68: the hour ring's tube is clear glass with a bright edge and fine pale ticks, not a dark matte tube.
describe('the hour ring\'s tube and ticks (first look, fault 68)', () => {
  it('the tube is clear: it shows what is behind it no less than this folder\'s clear solids, with a line no stronger than theirs', () => {
    expect(RING.tube.blur).toBeLessThanOrEqual(CLEAR.blur);
    expect(RING.tube.rim).toBeGreaterThan(0);
    expect(RING.tube.rim).toBeLessThanOrEqual(CLEAR.rim);
    expect(RING.tube.edgeCoverPx).toBe(THIN_EDGE_PX);
  });
  it('its body is pale and lit by the horizon more than the zenith, the sun of light() taken evenly round the ring', () => {
    expect(SILVER.tube[1]).toBeGreaterThan(SILVER.tube[0]);
    expect(RING.tubeBody.sunEven).toBe(1);
    expect(RING.tubeBody.cover).toBeLessThan(0.5);
  });
  it('every tick starts inside the tube and ends inside the ring, the hour ticks the longer, and is finer than the tube', () => {
    const inner = 1 - RING.tubeShare;
    expect(RING.ticks.from).toBeGreaterThan(inner);
    expect(RING.ticks.from).toBeLessThan(1);
    expect(RING.ticks.to).toBeLessThan(inner);
    expect(RING.ticks.hourTo).toBeLessThan(RING.ticks.to);
    expect(RING.ticks.tube).toBeLessThan(RING.tubeShare / 4);
  });
  it('the tube\'s lit core lies inside the tube, to the side away from the sun of light(), and the ring is two draws under the medium budget', () => {
    expect(RING.core.off + RING.core.radius).toBeLessThan(1);
    expect(RING.core.rim).toBe(0);
    // The picture's sun stands low on the left: the core stands to the right. A sun on the right: to the left. Held to steps of a turn.
    expect(coreSide([-1, 0.1, 0.3]).x).toBeGreaterThan(0.9);
    expect(coreSide([1, 0, 0]).x).toBeLessThan(-0.9);
    expect(coreSide([0, -1, 0]).y).toBeGreaterThan(0.9);
    expect(coreSide([-1, 0.001, 0]).step).toBe(coreSide([-1, 0.002, 0]).step);
    const side = coreSide(RING.core.sunWhenNone);
    expect(Math.hypot(side.x, side.y)).toBeCloseTo(1, 9);
    const radius = 1, tube = radius * RING.tubeShare;
    const wall = ringMesh(radius, tube, RING.steps, RING.sides), ticks = ringTicksMesh(radius, RING.ticks);
    const core = merge([ringMesh(radius, tube * RING.core.radius, RING.steps, RING.sides), shiftMesh(ticks, -side.x * RING.core.off * tube, -side.y * RING.core.off * tube)]);
    expect(triangleCount(wall) + triangleCount(core)).toBeLessThanOrEqual(6000);
    // The ticks keep their places: the shift in the mesh undoes the core's shift at the draw.
    const moved = shiftMesh(ticks, 0.25, -0.5);
    expect(moved.positions[0]).toBeCloseTo(ticks.positions[0] + 0.25, 6);
    expect(moved.positions[1]).toBeCloseTo(ticks.positions[1] - 0.5, 6);
    expect(moved.positions[2]).toBe(ticks.positions[2]);
    expect(ticks.positions[0]).not.toBe(moved.positions[0]);
  });
  it('a kept thing is made with a stepped width: frame 0 and frame 500 of iPhone make the same one (MEASURED widths of the 10 PM glyph)', () => {
    expect(heldPx(32.17716755846038)).toBe(heldPx(32.17597908637303));
    expect(heldPx(32.17716755846038)).toBe(32);
    expect(Math.abs(heldPx(47.3) - 47.3)).toBeLessThanOrEqual(KEPT_PX_STEP / 2);
  });
});
