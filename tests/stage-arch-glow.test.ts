// THE GLOW AT THE FOOT BY NIGHT STANDS WITH THE SUNK SUN (found Dec 12, 2026, 8:14 PM MT, on stills of 11:00 PM). The small things'
// glow (`archGlow`, src/world/small/archlights.ts) stands "none while a sun stands on the arch". Main 0f9eb684 staged no sun by night;
// the stage's later heads stage it sunk under the water (cut there, not seen), and the stage's drawer handed that sun on as a sun on
// the arch: the glow went out and the night's arch stood empty with nothing at its foot. Held here (`archSunOn`,
// src/world/stage/index.ts): a sun whose box stands wholly under the water line is no sun on the arch.
import { describe, expect, it } from 'vitest';
import { ARCH_SUN_UNDER_SHARE } from '../src/scenes/instruments.settings';
import { archGlow } from '../src/world/small/archlights';
import { ARCH_LIGHTS } from '../src/world/small/settings';
import { archSunOn } from '../src/world/stage';

const sun = (y: number, box = 0.36) => ({ part: ARCH_LIGHTS.sun, at: { position: [0.5, y, -1] }, box: [box, box, box] });

describe('the sun on the arch, as the arch\'s own lights are told it', () => {
  it('is where the staged sun stands while any of its box is over the water', () => {
    expect(archSunOn([sun(0.4)])).toEqual([0.5, 0.4, -1]);
    expect(archSunOn([sun(0)])).toEqual([0.5, 0, -1]); // sunset and sunrise: half the disc over the line
    expect(archSunOn([sun(-0.17)])).toEqual([0.5, -0.17, -1]); // going under: a tip still stands out
  });

  it('is none when no sun is staged (a polar night) and none when it rests wholly under the water', () => {
    expect(archSunOn([])).toBeUndefined();
    expect(archSunOn([{ part: 'arch', at: { position: [0, 1, 0] }, box: [1, 1, 1] }])).toBeUndefined();
    expect(archSunOn([sun(-0.18)])).toBeUndefined();
    expect(archSunOn([sun(-0.36 * ARCH_SUN_UNDER_SHARE)])).toBeUndefined(); // the night's rest, as the Sun page stages it
  });

  it('so the glow at the foot stands by night with the sunk sun staged, and not while a sun is seen', () => {
    const mark = (x: number, y: number, deg: number) => ({ at: { position: [x, y, 0], rotation: [0, 0, -deg] }, box: [0.01, 0.05, 0.01], values: { tick: 1 } });
    const leg = (x: number) => ({ at: { position: [x, 0.3, 0], rotation: [0, 0, 0] }, box: [0.09, 0.6, 0.09], values: {} });
    const arch = [leg(-0.6), mark(-0.5, 0.2, -80), mark(0, 0.9, 0), mark(0.5, 0.2, 80), leg(0.6)];
    expect(archGlow(arch, archSunOn([sun(-0.36 * ARCH_SUN_UNDER_SHARE)]), 0, -30)).toHaveLength(1);
    expect(archGlow(arch, archSunOn([sun(0.1)]), 0, -30)).toHaveLength(0);
  });
});
