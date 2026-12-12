// The week's icons by night (src/world/family/settings.ts, NIGHT_RIM): the glass's own line is lifted only under the horizon, by a number named for each scale, and a body with a light of its own keeps its line.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { NIGHT_RIM, nightShare } from '../src/world/family/settings';

describe('the week\'s icons by night', () => {
  it('is no night from the horizon up and where no height is told', () => {
    for (const deg of [90, 7.5, 0.01, 0]) expect(nightShare(deg)).toBe(0);
    for (const none of [undefined, null, NaN, 'x']) expect(nightShare(none)).toBe(0);
  });
  it('rises evenly to whole at the named height and stays whole under it', () => {
    expect(nightShare(NIGHT_RIM.fullDeg / 2)).toBeCloseTo(0.5, 12);
    for (const deg of [NIGHT_RIM.fullDeg, -18, -90]) expect(nightShare(deg)).toBe(1);
  });
  it('names a line of 1 or more for each scale, the small the greater', () => {
    expect(NIGHT_RIM.medium).toBeGreaterThanOrEqual(1);
    expect(NIGHT_RIM.small).toBeGreaterThanOrEqual(NIGHT_RIM.medium);
  });
  it('keeps the medium\'s line under the height at which the clouds stood in a white halo under the northern lights', () => {
    expect(NIGHT_RIM.medium).toBeLessThan(1.6);
  });
  it('is told for every draw, and a sun, a moon and a bolt keep their own line', () => {
    const source = readFileSync(new URL('../src/world/family/index.ts', import.meta.url), 'utf8');
    expect(source).toContain('const nightLine = 1 + (NIGHT_RIM[scale] - 1) * nightShare(pass.shared.light?.sunAltitudeDeg);');
    expect(source).toContain('one.dress.rimTimes(piece.fire || piece.inner || piece.pulse ? 1 : nightLine);');
  });
});
