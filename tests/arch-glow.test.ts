// THE SUN'S GLOW AT THE ARCH'S FOOT BY NIGHT (kit/spec/MOTION.md 6.4, Numbers: "Outside sunrise to sunset the sun rests just under the water at the
// nearer foot as a glow beneath the surface"; "the core light (6%, once per loop, (start))"; kit/spec/SCREENS.md, Sun: "at night it rests under the
// water line at the foot it will rise from"). Held here: the standing light the arch's drawer is handed by night (src/world/small/archlights.ts,
// ARCH_LIGHTS.glow) on the arch the Sun scene stages. A first form.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig, Layout } from '../src/core/config';
import { stageFrame } from '../src/scenes';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { GLASS } from '../src/world/glass/settings';
import { archGlow, archInner, archLights, archTicks } from '../src/world/small/archlights';
import { ARCH_LIGHTS } from '../src/world/small/settings';
import { readJson } from './helpers';

const config = readJson('config/showcase.json') as AppConfig;
const LAYOUTS: Layout[] = ['desktop', 'ipad', 'iphone'];
const DAY = 30, NIGHT = -30;
const stagedSun = (layout: Layout) => {
  const address = parseAddress('/sun', config);
  const frame = stageFrame({ address, format: { layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null }, motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null, config } as Parameters<typeof stageFrame>[0]);
  return { arch: frame.objects.filter((object) => object.part === ARCH_LIGHTS.part), sun: frame.objects.find((object) => object.part === ARCH_LIGHTS.sun) };
};

describe("the sun's glow at the arch's foot by night", () => {
  it('stands in the left leg at the water line, under the first mark, while no sun stands on the arch', () => {
    for (const layout of LAYOUTS) {
      const { arch } = stagedSun(layout), ticks = archTicks(arch), origin = arch[arch.length >> 1].at.position;
      for (const none of [null, undefined]) {
        const glow = archGlow(arch, none, 0, NIGHT);
        expect(glow.length).toBe(1);
        const at = [glow[0].at[0] + origin[0], glow[0].at[1] + origin[1]];
        // At the resting water (the world's height 0), left of the arch's middle, and on the leg: within the glow's own radius of the first mark's upright.
        expect(at[1]).toBeCloseTo(0, 9);
        expect(at[0]).toBeLessThan(origin[0]);
        expect(Math.abs(at[0] - ticks[0].at.position[0])).toBeLessThan(glow[0].radiusM);
        expect(glow[0].at[2]).toBe(0);
        expect(glow[0].radiusM).toBeCloseTo(Math.min(...ticks.map((mark) => mark.box[1])) * ARCH_LIGHTS.glow.radius, 9);
      }
    }
  });

  it('is none by day, while the sun stands on the arch', () => {
    for (const layout of LAYOUTS) {
      const { arch, sun } = stagedSun(layout);
      expect(sun).toBeDefined();
      expect(archGlow(arch, sun!.at.position, 0.3, DAY)).toEqual([]);
      expect(archInner(arch, sun!.at.position, 0.3, false, DAY)).toEqual(archLights(arch, sun!.at.position, 0.3, false, DAY));
    }
  });

  it('rises and falls by 6 percent once a loop and closes with the loop', () => {
    expect(ARCH_LIGHTS.glow.breath).toBe(0.06);
    const { arch } = stagedSun('desktop'), of = (loop: number) => archGlow(arch, null, loop, NIGHT)[0].amount, mean = of(0);
    expect(of(0.25) / mean).toBeCloseTo(1.06, 9);
    expect(of(0.75) / mean).toBeCloseTo(0.94, 9);
    expect(of(0.5)).toBeCloseTo(mean, 9);
    expect(of(1.3)).toBeCloseTo(of(0.3), 9);
    // The place never moves.
    expect(archGlow(arch, null, 0.4, NIGHT)[0].at).toEqual(archGlow(arch, null, 0, NIGHT)[0].at);
  });

  it('is handed with the running points, first, and with reduced motion too; never more than the glass can take', () => {
    for (const layout of LAYOUTS) {
      const { arch } = stagedSun(layout);
      for (const reduced of [false, true]) {
        const all = archInner(arch, null, 0.3, reduced, NIGHT);
        expect(all[0]).toEqual(archGlow(arch, null, 0.3, NIGHT)[0]);
        expect(all.slice(1)).toEqual(archLights(arch, null, 0.3, reduced, NIGHT));
        expect(all.length).toBe(1 + (reduced ? ARCH_LIGHTS.reduced : ARCH_LIGHTS.each));
        expect(all.length).toBeLessThanOrEqual(GLASS.innerMost);
      }
    }
  });

  it("is the stage's own word for the arch's lights (one line of the stage's drawer)", () => {
    const stage = readFileSync('src/world/stage/index.ts', 'utf8');
    expect(stage).toContain('archInner(pass.objects');
    expect(stage).not.toContain('archLights(');
  });
});
