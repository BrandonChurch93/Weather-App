// THE LAND'S WORK AHEAD and THE LAND THAT COMES LATE (src/world/land/index.ts, `warm`, `comeBars`, `came`; kit/FAULTS.md 132;
// kit/05-ARCHITECTURE.md, Load order): the ground's reading made a slice a call is the reading made at once, to the byte.
import { describe, expect, it } from 'vitest';
import { landSamplers, landSamplersSteps } from '../src/world/land/baked';
import { cameShare } from '../src/world/land/index';
import { WARM } from '../src/world/land/settings';
import { baked } from './land-shared';

describe('the land\'s work ahead', () => {
  // Two readings of the whole ground and no more (about 3 s each on the builders' machine): one at once, one in slices.
  it('a slice a call gives the reading that is made at once, to the byte, and stops', async () => {
    const land = await baked();
    const once = landSamplers(land);
    const steps = landSamplersSteps(land);
    let slices = 0, sliced: ReturnType<typeof landSamplers> | null = null;
    for (;;) { const step = steps.next(); if (step.done) { sliced = step.value; break; } slices += 1; }
    expect(steps.next().done).toBe(true);   // nothing left: a further call does nothing
    for (const name of ['tops', 'coasts', 'states', 'lakes'] as const) {
      expect(sliced.at[name].length).toBe(once.at[name].length);
      let differ = 0;
      for (let i = 0; i < once.at[name].length; i++) if (!Object.is(sliced.at[name][i], once.at[name][i])) differ += 1;
      expect(differ, name).toBe(0);
    }
    for (const [u, v] of [[300.5, 400.25], [1024, 603], [1800.75, 250.5], [5, 5]] as const) for (const read of ['groundM', 'topM', 'meshM', 'coast', 'state', 'lake'] as const) expect(sliced[read](u, v)).toBe(once[read](u, v));
    // The work is in many slices, none the whole of a pass: several hundred with the settings' sizes (670 on Dec 6, 2026).
    expect(slices).toBeGreaterThan(300);
    expect(slices).toBeLessThan(2000);
    expect(WARM.sliceSums).toBeGreaterThan(0);
  });
});

describe('the land that comes late', () => {
  it('is never whole in the frame it first draws in, comes evenly over its length, and is whole after', () => {
    expect(cameShare(10, 10, 0.5)).toBe(0);
    expect(cameShare(10.25, 10, 0.5)).toBe(0.5);
    expect(cameShare(10.5, 10, 0.5)).toBe(1);
    expect(cameShare(99, 10, 0.5)).toBe(1);
    for (let bars = 10; bars < 10.5; bars += 0.01) expect(cameShare(bars + 0.01, 10, 0.5)).toBeGreaterThanOrEqual(cameShare(bars, 10, 0.5));
  });

  it('a land that was never late, or is given no length, is whole at once', () => {
    expect(cameShare(10, null, 0.5)).toBe(1);
    expect(cameShare(10, 10, 0)).toBe(1);
    expect(cameShare(9, 10, 0.5)).toBe(1);   // the bars began again under it
  });
});
