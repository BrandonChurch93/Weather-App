// PRESSURE'S NEEDLE TAPS ON ARRIVAL (kit/spec/MOTION.md 6.3, Loop and events: "`needle.tap`: on arrival and each time the reading changes (new data, or a
// new time shown), never on its own schedule; 2 beats; the needle passes its new mark by 3 degrees and settles back once"; Reduced motion: "`needle.tap`
// becomes a 1-beat fade to the new angle"). Held here: the tap's turn by the beats since the page arrived and the needle turned by it about its foot
// (src/scenes/pressure/alive.ts, settings NEEDLE_TAP), and that the runtime hands it on arrival alone (src/capture/drawn.ts).
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import { stageFrame } from '../src/scenes';
import type { SceneValues } from '../src/scenes/contract';
import { NEEDLE_TAP } from '../src/scenes/instruments.settings';
import { NEEDLE_ID, needleTapDeg, needleTapped } from '../src/scenes/pressure/alive';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { ownShareOf } from '../src/world/small/ownlight';
import { needleTipLights } from '../src/world/small/rodlight';
import { NEEDLE_TIP } from '../src/world/small/settings';
import { readJson } from './helpers';

const config = readJson('config/showcase.json') as AppConfig;
const RAD = Math.PI / 180;

function objects(inHg: number) {
  const address = parseAddress('/pressure', config);
  const values = { get: (name: string) => (name === 'pres.value' ? { raw: inHg } : undefined), ids: () => [], count: () => 0 } as unknown as SceneValues;
  // Bar 0: the quiver stands on its mark, so the needle's own turn is the mark.
  return stageFrame({ address, format: { layout: 'desktop', width: config.sizes.desktop.width, height: config.sizes.desktop.height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null }, motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values, config } as Parameters<typeof stageFrame>[0]).objects;
}
const footOf = (needle: { at: { position: readonly number[]; rotation: readonly number[] }; box: readonly number[] }) => {
  const deg = -needle.at.rotation[2], half = needle.box[1] / 2;
  return [needle.at.position[0] - Math.sin(deg * RAD) * half, needle.at.position[1] - Math.cos(deg * RAD) * half];
};

describe("the needle's tap on arrival", () => {
  it('is the kit\'s: 3 degrees past the mark, over in 2 beats', () => {
    expect(NEEDLE_TAP.deg).toBe(3);
    expect(NEEDLE_TAP.beats).toBe(2);
  });

  it('starts on the mark, passes it by 3 degrees once, and is home at 2 beats with no step and no second swing', () => {
    expect(needleTapDeg(0)).toBe(0);
    expect(needleTapDeg(NEEDLE_TAP.beats * NEEDLE_TAP.out)).toBeCloseTo(NEEDLE_TAP.deg, 9);
    expect(needleTapDeg(NEEDLE_TAP.beats)).toBe(0);
    expect(needleTapDeg(NEEDLE_TAP.beats + 5)).toBe(0);
    let most = 0, turns = 0, last = 0, rising = true;
    for (let frame = 0; frame <= 120; frame += 1) {
      const deg = needleTapDeg(frame / 60);
      expect(deg).toBeGreaterThanOrEqual(0);
      expect(Math.abs(deg - last)).toBeLessThan(0.45); // no step between two frames
      if (rising && deg < last) { rising = false; turns += 1; } else if (!rising && deg > last) { rising = true; turns += 1; }
      most = Math.max(most, deg); last = deg;
    }
    expect(most).toBeGreaterThan(NEEDLE_TAP.deg - 0.01);
    expect(most).toBeLessThanOrEqual(NEEDLE_TAP.deg);
    expect(turns).toBe(1); // out once and home: it settles back once
  });

  it('is nothing before the arrival, with no arrival told, and with reduced motion', () => {
    expect(needleTapDeg(null)).toBe(0);
    expect(needleTapDeg(-0.5)).toBe(0);
    expect(needleTapDeg(0.5, true)).toBe(0);
  });

  it('turns the needle about its foot, away from straight up, and leaves every other object as it is', () => {
    for (const [inHg, way] of [[30.42, 1], [29.42, -1], [29.92, -1]] as const) {
      const before = objects(inHg), after = needleTapped(before, 3);
      const was = before.find((one) => one.id === NEEDLE_ID)!, is = after.find((one) => one.id === NEEDLE_ID)!;
      expect(-is.at.rotation[2] - -was.at.rotation[2]).toBeCloseTo(3 * way, 9);
      const [fx, fy] = footOf(was), [gx, gy] = footOf(is);
      expect(gx).toBeCloseTo(fx, 9);
      expect(gy).toBeCloseTo(fy, 9);
      expect(is.at.position[2]).toBe(was.at.position[2]);
      expect(is.values.deg).toBe(was.values.deg); // the mark itself stays the value
      expect(is.values.tapDeg).toBe(3 * way);
      expect(is.box).toEqual(was.box);
      for (const one of before) if (one.id !== NEEDLE_ID) expect(after.find((other) => other.id === one.id)).toBe(one);
    }
  });

  it('hands the very same objects at no tap, and on a page with no needle', () => {
    const list = objects(30.1);
    expect(needleTapped(list, 0)).toBe(list);
    const none = list.filter((one) => one.id !== NEEDLE_ID);
    expect(needleTapped(none, 3)).toBe(none);
  });

  it('is handed by the runtime on the Pressure page alone, once no move runs, by the end of the move that brought the page', () => {
    const text = readFileSync('src/capture/drawn.ts', 'utf8');
    expect(text).toContain("address.route === 'pressure' && mover.legs.every((leg) => legState(leg, motionBars).done) && !mover.reducedMotion");
    expect(text).toContain('needleTapped(frame.objects, needleTapDeg(');
    expect(text).toContain('objectsDrawn = objects;');
  });
});

// THE TIP'S GLOW WITH REDUCED MOTION (MOTION 6.3, Reduced motion: "Needle steady; its tip glows once per loop"; src/world/small/rodlight.ts, settings NEEDLE_TIP).
describe("the needle's tip with reduced motion", () => {
  const box = [0.02, 0.4, 0.02];

  it('has no light without the reduced-motion word', () => {
    for (const loop of [0, 0.25, 0.5, 0.75]) expect(needleTipLights(box, loop, false)).toEqual([]);
  });

  it('glows once a loop with it: none at the seam, whole at the middle, the same at both ends of the loop', () => {
    expect(needleTipLights(box, 0, true)).toEqual([]);
    expect(needleTipLights(box, 1, true).reduce((sum, one) => sum + one.amount, 0)).toBeCloseTo(0, 9);
    const [mid] = needleTipLights(box, 0.5, true);
    expect(mid.amount).toBeCloseTo(NEEDLE_TIP.amount * ownShareOf(null), 9);
    let peaks = 0, last = 0, rising = true;
    for (let step = 0; step <= 100; step += 1) {
      const amount = needleTipLights(box, step / 100, true)[0]?.amount ?? 0;
      if (rising && amount < last) { rising = false; peaks += 1; } else if (!rising && amount > last) rising = true;
      last = amount;
    }
    expect(peaks).toBe(1);
  });

  it('stands inside the needle near its far end, and is the stage\'s for the needle\'s part alone', () => {
    const [mid] = needleTipLights(box, 0.5, true);
    expect(mid.at[0]).toBe(0);
    expect(mid.at[1]).toBeGreaterThan(box[1] * 0.3);
    expect(mid.at[1]).toBeLessThan(box[1] / 2);
    expect(mid.radiusM).toBeCloseTo(box[1] * NEEDLE_TIP.radius, 9);
    const stage = readFileSync('src/world/stage/index.ts', 'utf8');
    expect(stage).toContain('part === NEEDLE_TIP.part ? { inner: { own: NEEDLE_TIP.rgb } }');
    expect(stage).toContain('else if (part === NEEDLE_TIP.part) one.dress.inner(needleTipLights(rod.box, pass.frame.motionBars / MOTION.loopBars, pass.frame.reducedMotion');
    expect(NEEDLE_TIP.part).toBe('pressure-needle');
  });
});
