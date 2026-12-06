import { describe, expect, it } from 'vitest';
import { CROWN } from '../src/world/water/settings';
import { CROWN_FRAG, CROWN_VERT } from '../src/world/water/shaders';

// The crowns with the camera come close (the lead's order of Dec 6, 1:31 AM MT): fewer, larger, on one line. On a
// screen the nearness is 0 and the burst is the old one: every factor is a mix from 1, the line's test is skipped.
describe('the crowns with the camera close', () => {
  it('has sane numbers, and the card is as tall as its parts', () => {
    const c = CROWN.close;
    expect(c.wide).toBeGreaterThanOrEqual(1);
    expect(c.part).toBeGreaterThanOrEqual(1);
    expect(c.tall).toBeGreaterThanOrEqual(c.part);
    expect(c.lineM).toBeGreaterThan(0);
  });
  it('is a mix from 1 by the nearness, and skips the line on a screen', () => {
    expect(CROWN_VERT).toContain(`mix(1.0, ${CROWN.close.wide.toFixed(3)}, close)`);
    expect(CROWN_VERT).toContain(`mix(1.0, ${CROWN.close.tall.toFixed(3)}, close)`);
    expect(CROWN_VERT).toContain(`mix(1.0, ${CROWN.close.part.toFixed(3)}, close)`);
    expect(CROWN_VERT).toContain(`(close > 0.0 ? step(abs(c.y) * close, ${CROWN.close.lineM.toFixed(4)}) : 1.0)`);
  });
  it('keeps a crown where its drop lands: the spread moves the parts about the hit, never the hit', () => {
    expect(CROWN_VERT).toContain('vec3 wp = vec3(c.x + uPlace.x, 0.0, c.y + uPlace.y) + right * qx + vec3(0.0, qy, 0.0);');
    expect(CROWN_FRAG).toContain('at * vSpread.xy');
  });
});
