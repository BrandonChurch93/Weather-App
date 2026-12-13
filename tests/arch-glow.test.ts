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
import { archGlow, archInner, archLights, archLit, archTicks, glowRiseShare } from '../src/world/small/archlights';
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

  it("is off, and the running points with it, where no sunrise and no sunset is in reach (the lead's ruling of Dec 12, 2026, 5:28 PM MT)", () => {
    expect(archLit({ values: { share: 0.4, sunk: 0 } })).toBe(true); // by day
    expect(archLit({ values: { share: null, sunk: 1 } })).toBe(true); // by night, sunk at a foot
    expect(archLit(undefined)).toBe(false); // a polar night: no sun is staged
    expect(archLit({ values: { share: null, sunk: 0 } })).toBe(false); // a polar day, and before any value: the sun stands with no share
    const { arch, sun } = stagedSun('desktop');
    expect(archLit(sun)).toBe(false); // this file's stage is handed no values: the sun stands at the top with no share
    expect(archInner(arch, null, 0.3, false, NIGHT, 300, false)).toEqual([]);
    expect(archInner(arch, sun!.at.position, 0.3, false, DAY, 180, false)).toEqual([]);
    expect(archInner(arch, null, 0.3, false, NIGHT, 300, true).length).toBeGreaterThan(1);
    expect(readFileSync('src/world/stage/index.ts', 'utf8')).toContain('pass.shared.light?.sunAzimuthDeg, archLit(sun));');
  });

  it("is the stage's own word for the arch's lights (one line of the stage's drawer)", () => {
    const stage = readFileSync('src/world/stage/index.ts', 'utf8');
    expect(stage).toContain('archInner(pass.objects');
    expect(stage).not.toContain('archLights(');
  });
});
// WHICH FOOT (Dec 12, 2026, the small things' builder; MOTION 6.4: "at the nearer foot"; a first form for the lead's ruling): after sunset the glow stands where the sun went
// down, toward morning where it will rise, and it goes over smoothly as the sun passes under the pole (`glowRiseShare`, ARCH_LIGHTS.glow.cross).
describe('the foot the glow stands at', () => {
  it('is the rise foot with no bearing, and east of the north-south line; the set foot west of it; half and half on the line, in both halves of the earth', () => {
    expect(glowRiseShare(null)).toBe(1);
    expect(glowRiseShare(undefined)).toBe(1);
    expect(glowRiseShare(Number.NaN)).toBe(1);
    for (const east of [30, 60, 90, 120, 150]) expect(glowRiseShare(east)).toBe(1);
    for (const west of [210, 240, 270, 300, 330]) expect(glowRiseShare(west)).toBe(0);
    expect(glowRiseShare(0)).toBeCloseTo(0.5, 9);
    expect(glowRiseShare(360)).toBeCloseTo(0.5, 9);
    expect(glowRiseShare(180)).toBeCloseTo(0.5, 9);
  });
  it('goes over without a step as the sun passes under the pole (north) or under the south', () => {
    let before = glowRiseShare(300);
    for (let deg = 300.25; deg <= 420; deg += 0.25) { // a northern night: from the north-west through north to the north-east
      const now = glowRiseShare(deg % 360);
      expect(now).toBeGreaterThanOrEqual(before);
      expect(now - before).toBeLessThan(0.03); // a quarter degree is about a minute of the night there: under 3% of the glow a minute (cross 0.13, D610)
      before = now;
    }
    expect(before).toBe(1);
    before = glowRiseShare(240);
    for (let deg = 239.75; deg >= 120; deg -= 0.25) { // a southern night: from the south-west through south to the south-east
      const now = glowRiseShare(deg);
      expect(now).toBeGreaterThanOrEqual(before);
      expect(now - before).toBeLessThan(0.03); // a quarter degree is about a minute of the night there: under 3% of the glow a minute (cross 0.13, D610)
      before = now;
    }
    expect(before).toBe(1);
  });
  it('puts the glow on the right leg at the water line after sunset, on the left toward morning, and shares one light between them in the middle of the night', () => {
    for (const layout of LAYOUTS) {
      const { arch } = stagedSun(layout), ticks = archTicks(arch), origin = arch[arch.length >> 1].at.position;
      const whole = archGlow(arch, null, 0.3, NIGHT)[0];
      expect(archGlow(arch, null, 0.3, NIGHT, 0, 1)).toEqual([whole]);
      const set = archGlow(arch, null, 0.3, NIGHT, 0, 0);
      expect(set.length).toBe(1);
      expect(set[0].at[0] + origin[0]).toBeGreaterThan(origin[0]);
      expect(Math.abs(set[0].at[0] + origin[0] - ticks[ticks.length - 1].at.position[0])).toBeLessThan(set[0].radiusM);
      expect(Math.abs((set[0].at[0] + whole.at[0]) / 2 + origin[0] - (ticks[0].at.position[0] + ticks[ticks.length - 1].at.position[0]) / 2)).toBeLessThan(whole.radiusM / 10); // the two feet stand alike either side of the arch's middle
      expect(set[0].at[1]).toBe(whole.at[1]);
      expect(set[0].amount).toBe(whole.amount);
      const both = archGlow(arch, null, 0.3, NIGHT, 0, 0.25);
      expect(both.length).toBe(2);
      expect(both[0].at).toEqual(whole.at);
      expect(both[1].at).toEqual(set[0].at);
      expect(both[0].amount + both[1].amount).toBeCloseTo(whole.amount, 12);
      expect(both[0].amount).toBeCloseTo(whole.amount * 0.25, 12);
      // The drawer's list: by the bearing, and never more than the glass can take, the middle of the night too.
      expect(archInner(arch, null, 0.3, false, NIGHT, 300)[0]).toEqual(set[0]);
      expect(archInner(arch, null, 0.3, false, NIGHT, 60)[0]).toEqual(whole);
      const mid = archInner(arch, null, 0.3, false, NIGHT, 0);
      expect(mid.length).toBe(2 + ARCH_LIGHTS.each);
      expect(mid.length).toBeLessThanOrEqual(GLASS.innerMost);
    }
  });
  it("is told the sun's bearing by the stage's drawer (one argument more on the stage's line)", () => {
    expect(readFileSync('src/world/stage/index.ts', 'utf8')).toContain('pass.shared.light?.sunAltitudeDeg, pass.shared.light?.sunAzimuthDeg, archLit(sun))');
  });
  // The stage may hold the sun's object by night, sunk under the water line (agent/stage-sun-sinks, told Dec 12, 2026, 4:13 PM MT): a sun under the water does not stand on the arch.
  it('stays while a sun is held under the water line, and is none once that sun stands at the water line or over it', () => {
    for (const layout of LAYOUTS) {
      const { arch } = stagedSun(layout), ticks = archTicks(arch), foot = ticks[ticks.length - 1].at.position;
      expect(archGlow(arch, [foot[0], -0.05, foot[2]], 0.3, NIGHT, 0, 0)).toEqual(archGlow(arch, null, 0.3, NIGHT, 0, 0));
      expect(archGlow(arch, [foot[0], -0.05, foot[2]], 0.3, NIGHT, 0, 0).length).toBe(1);
      expect(archGlow(arch, [foot[0], 0, foot[2]], 0.3, NIGHT, 0, 0)).toEqual([]);
      expect(archGlow(arch, [foot[0], 0.05, foot[2]], 0.3, NIGHT, 0, 0)).toEqual([]);
    }
  });
});

