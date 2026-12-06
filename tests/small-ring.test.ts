import { describe, expect, it } from 'vitest';
import { heldPx } from '../src/world/small/index';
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
  it('a kept thing is made with a stepped width: frame 0 and frame 500 of iPhone make the same one (MEASURED widths of the 10 PM glyph)', () => {
    expect(heldPx(32.17716755846038)).toBe(heldPx(32.17597908637303));
    expect(heldPx(32.17716755846038)).toBe(32);
    expect(Math.abs(heldPx(47.3) - 47.3)).toBeLessThanOrEqual(KEPT_PX_STEP / 2);
  });
});
