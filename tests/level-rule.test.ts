// The level a live page draws at (src/app/level.ts; kit/03-METHOD.md part 16; fault 147, the lead's order of
// Dec 6, 2026, 7:10 PM MT): the probe's pick, the step down after 2 s under the floor, the step up after 10 s well
// over it, and the first 2 s after drawing starts again that are not counted. The page's side is tests/level-probe.mjs.
import { describe, expect, it } from 'vitest';
import { readJson } from './helpers';
import { levelOf } from '../src/app/address';
import { createFrameGate } from '../src/app/frameGate';
import {
  LEVELS, LEVEL_DOWN_SECONDS, LEVEL_QUIET_SECONDS, LEVEL_RATE_SECONDS, LEVEL_UP_SECONDS, LEVEL_WELL_OVER, LEVEL_ONCE, LEVEL_STEPS, LEVEL_FAR_UNDER,
  createLevelRule, createProbeCount, heavier, lighter, pickLevel, probeMostSeconds,
} from '../src/app/level';
import { FRAME_GATE_SLOW_SECONDS } from '../src/app/settings';
import { PROBE_PASSES, runLevelProbe } from '../src/app/levelProbe';
import type { CoreRenderer } from '../src/core/renderer';
import type { Level } from '../src/core/config';

const config = readJson<{ tiers: { floorFps: Record<Level, number>; probeFrames: number } }>('config/showcase.json');
const floors = config.tiers.floorFps;

/** Draws at a steady rate from `from` for `seconds`; the levels the rule stepped to, with their times. */
function run(rule: ReturnType<typeof createLevelRule>, from: number, seconds: number, rate: number): { at: number; to: Level }[] {
  const steps: { at: number; to: Level }[] = [];
  const frames = Math.round(seconds * rate);
  for (let k = 1; k <= frames; k += 1) {
    const at = from + k / rate;
    const to = rule.drew(at);
    if (to) steps.push({ at, to });
  }
  return steps;
}

describe('level: the numbers', () => {
  it('are METHOD part 16\'s: 2 s under the floor, 10 s well over, the first 2 s not counted', () => {
    expect([LEVEL_DOWN_SECONDS, LEVEL_UP_SECONDS, LEVEL_QUIET_SECONDS]).toEqual([2, 10, 2]);
    expect(LEVELS).toEqual(['high', 'medium', 'low']);
    expect([heavier('high'), heavier('medium'), heavier('low')]).toEqual([null, 'high', 'medium']);
    expect([lighter('high'), lighter('medium'), lighter('low')]).toEqual(['medium', 'low', null]);
  });
  it('the floors of the config fall with the level, and well over the heavier floor is a rate a 60 Hz display can show', () => {
    expect(floors.high).toBeGreaterThan(floors.medium);
    expect(floors.medium).toBeGreaterThan(floors.low);
    for (const level of LEVELS) expect(floors[level] * LEVEL_WELL_OVER).toBeLessThan(60);
  });
});

describe('level: the probe', () => {
  it('picks the heaviest level whose floor the rate holds', () => {
    expect(pickLevel({ rate: 60 }, floors)).toBe('high');
    expect(pickLevel({ rate: floors.high }, floors)).toBe('high');
    expect(pickLevel({ rate: floors.high - 0.1 }, floors)).toBe('medium');
    expect(pickLevel({ rate: floors.medium }, floors)).toBe('medium');
    expect(pickLevel({ rate: floors.medium - 0.1 }, floors)).toBe('low');
    expect(pickLevel({ rate: 1 }, floors)).toBe('low');
  });
  it('draws every frame on a card that keeps up, and says the rate over them all', () => {
    const count = createProbeCount(config.tiers.probeFrames, floors, 10);
    let found = null;
    let drawn = 0;
    while (found === null) { drawn += 1; found = count.drew(10 + drawn / 60); }
    expect(drawn).toBe(config.tiers.probeFrames);
    expect(found.frames).toBe(config.tiers.probeFrames);
    expect(found.cut).toBe(false);
    expect(found.rate).toBeCloseTo(60, 6);
    expect(pickLevel(found, floors)).toBe('high');
  });
  it('ends at the time its frames take at the lowest floor, and a probe cut there picks the lowest level', () => {
    const most = probeMostSeconds(config.tiers.probeFrames, floors);
    expect(most).toBe(config.tiers.probeFrames / floors.low);
    // A card with no graphics chip: a frame of the test scene a second.
    const count = createProbeCount(config.tiers.probeFrames, floors, 0);
    let found = null;
    let drawn = 0;
    while (found === null) { drawn += 1; found = count.drew(drawn); }
    expect(drawn).toBe(Math.ceil(most));
    expect(found.cut).toBe(true);
    expect(found.rate).toBeLessThan(floors.low);
    expect(pickLevel(found, floors)).toBe('low');
    // A rate just under the lowest floor draws nearly every frame and is cut all the same.
    const near = createProbeCount(config.tiers.probeFrames, floors, 0);
    let last = null;
    for (let k = 1; last === null; k += 1) last = near.drew(k / (floors.low - 1));
    expect(last.cut).toBe(true);
    expect(pickLevel(last, floors)).toBe('low');
  });
});

describe('level: the rule', () => {
  it('holds its level on a card that keeps up', () => {
    const rule = createLevelRule('high', floors, 'probe', null);
    expect(run(rule, 0, 60, 60)).toEqual([]);
    expect(rule.read().level).toBe('high');
    expect(rule.read().rate).toBe(60);
    expect(rule.read().underSeconds).toBe(0);
  });
  it('steps down after 2 s under its floor, and not before', () => {
    const rule = createLevelRule('high', floors, 'probe', null);
    const rate = floors.high - 5;
    const steps = run(rule, 0, 30, rate);
    expect(steps[0].to).toBe('medium');
    // Not counted: the first 2 s; then the rate is read over its second; then 2 s under.
    const least = LEVEL_QUIET_SECONDS + LEVEL_RATE_SECONDS + LEVEL_DOWN_SECONDS;
    expect(steps[0].at).toBeGreaterThanOrEqual(least - 1e-9);
    expect(steps[0].at).toBeLessThan(least + 2 / rate);
    // 45 frames a second holds the floor of `medium`: no further step.
    expect(steps).toHaveLength(1);
    expect(rule.read().steps).toEqual([{ from: 'high', to: 'medium', atSeconds: steps[0].at, rate: expect.any(Number) }]);
  });
  it('steps straight to the lowest on a card far under every floor, and stays there', () => {
    const rule = createLevelRule('high', floors, 'probe', null);
    const steps = run(rule, 0, 60, 10);
    expect(steps.map((step) => step.to)).toEqual(['low']);
    expect(rule.read().level).toBe('low');
  });
  it('a frame that takes seconds (a card with no graphics chip) steps down too', () => {
    const rule = createLevelRule('high', floors, 'probe', null);
    const steps = run(rule, 0, 60, 1 / 3);
    expect(steps.map((step) => step.to)).toEqual(['low']);
  });
  it('far under the lowest floor the step goes straight to the lowest level, in one step', () => {
    expect(LEVEL_FAR_UNDER).toBeGreaterThan(0);
    expect(LEVEL_FAR_UNDER).toBeLessThan(1);
    const far = floors.low * LEVEL_FAR_UNDER;
    // A page that draws 3 frames a second (read Dec 11, 2026): one step, at the first time the rule may step.
    const rule = createLevelRule('high', floors, 'probe', null);
    const steps = run(rule, 0, 30, 3);
    expect(steps.map((step) => step.to)).toEqual(['low']);
    expect(steps[0].at).toBeLessThanOrEqual(LEVEL_QUIET_SECONDS + LEVEL_RATE_SECONDS + LEVEL_DOWN_SECONDS + 1);
    expect(rule.read().steps).toEqual([{ from: 'high', to: 'low', atSeconds: steps[0].at, rate: expect.any(Number) }]);
    // From `medium` the same: one step, as before.
    expect(run(createLevelRule('medium', floors, 'probe', null), 0, 30, 3).map((step) => step.to)).toEqual(['low']);
    // Under the lowest floor and not far under it: level by level, as before.
    const near = Math.ceil(far) + 2;
    expect(near).toBeLessThan(floors.low);
    expect(run(createLevelRule('high', floors, 'probe', null), 0, 60, near).map((step) => step.to)).toEqual(['medium', 'low']);
    // At the lowest level nothing is left to step to.
    expect(run(createLevelRule('low', floors, 'probe', null), 0, 30, 3)).toEqual([]);
  });
  it('once: a card that fell straight to the lowest may step up one level and never back to the one it fell from', () => {
    const rule = createLevelRule('high', floors, 'probe', null, true, true);
    expect(run(rule, 0, 10, 3).map((step) => step.to)).toEqual(['low']);
    expect(run(rule, 10, 60, 60).map((step) => step.to)).toEqual(['medium']);
    expect(rule.read().level).toBe('medium');
  });
  it('under its floor for less than 2 s is not a step: the count begins again when the rate holds the floor', () => {
    // The rate is read over a second, so 1 s of slow frames holds it under the floor for about 1.5 s, and 2 s of
    // them for about 2.5 s.
    const slowFor = (seconds: number): Level[] => {
      const rule = createLevelRule('high', floors, 'probe', null);
      let at = 0;
      const all: Level[] = [];
      for (let round = 0; round < 6 && all.length === 0; round += 1) {
        all.push(...run(rule, at, 4, 60).map((step) => step.to)); at += 4;
        all.push(...run(rule, at, seconds, 20).map((step) => step.to)); at += seconds;
      }
      return all;
    };
    expect(slowFor(1)).toEqual([]);
    expect(slowFor(2)).toEqual(['medium']);
  });
  it('steps up after 10 s well over the heavier level\'s floor, and not at a rate between the floor and well over it', () => {
    const between = createLevelRule('medium', floors, 'probe', null);
    expect(run(between, 0, 60, floors.high + 2)).toEqual([]);
    const rule = createLevelRule('medium', floors, 'probe', null);
    const steps = run(rule, 0, 60, 60);
    expect(steps.map((step) => step.to)).toEqual(['high']);
    const least = LEVEL_QUIET_SECONDS + LEVEL_RATE_SECONDS + LEVEL_UP_SECONDS;
    expect(steps[0].at).toBeGreaterThanOrEqual(least - 1e-9);
    expect(steps[0].at).toBeLessThan(least + 2 / 60);
  });
  it('down under a slow card and up again when it is lifted (`level-both-ways`)', () => {
    const rule = createLevelRule('high', floors, 'probe', null);
    const down = run(rule, 0, 8, 20);
    expect(down.map((step) => step.to)).toEqual(['medium']);
    const up = run(rule, 8, 20, 60);
    expect(up.map((step) => step.to)).toEqual(['high']);
    expect(rule.read().steps.map((step) => `${step.from}>${step.to}`)).toEqual(['high>medium', 'medium>high']);
  });
  it('the first 2 s after drawing starts again are not counted', () => {
    const rule = createLevelRule('high', floors, 'probe', null);
    run(rule, 0, 10, 60);
    // The tab was hidden for a minute; the page says drawing starts again, and its first frames are slow.
    rule.starts(70);
    expect(rule.read().rate).toBe(null);
    expect(run(rule, 70, 1.9, 5)).toEqual([]);
    expect(rule.read().rate).toBe(null);
    expect(run(rule, 71.9, 30, 60)).toEqual([]);
    expect(rule.read().level).toBe('high');
    // Without the word of a start the same slow frames are counted: 2 s of them, read over a second, step down
    // (5 a second is far under the lowest floor: straight to the lowest).
    const told = createLevelRule('high', floors, 'probe', null);
    run(told, 0, 10, 60);
    expect(run(told, 10, 3.5, 5).map((step) => step.to)).toEqual(['low']);
  });
  it('a step is a start of drawing: what the step cost is not counted against the new level', () => {
    const rule = createLevelRule('high', floors, 'probe', null);
    const first = run(rule, 0, 6, 20)[0];
    expect(first.to).toBe('medium');
    expect(rule.read().rate).toBe(null);
    // The next step down is a whole round of the rule later, never the frame after.
    const second = run(rule, first.at, 20, 20)[0];
    expect(second.to).toBe('low');
    expect(second.at - first.at).toBeGreaterThanOrEqual(LEVEL_QUIET_SECONDS + LEVEL_RATE_SECONDS + LEVEL_DOWN_SECONDS - 1e-9);
  });
  it('a level forced by a word of the address never steps, and still reads the rate', () => {
    const rule = createLevelRule('high', floors, 'word', null, false);
    expect(run(rule, 0, 60, 5)).toEqual([]);
    expect(rule.read()).toMatchObject({ level: 'high', by: 'word', rate: 5, steps: [] });
    expect(rule.read().underSeconds).toBeGreaterThan(LEVEL_DOWN_SECONDS);
  });
});

describe('level: the words of the address and the frames the rule counts', () => {
  it('reads `level=` where a page was opened: a level for good, or the level a page starts at', () => {
    expect(levelOf('http://host/app/?level=low#/wind')).toEqual({ level: 'low', steps: false });
    expect(levelOf('http://host/app/#/map?level=medium')).toEqual({ level: 'medium', steps: false });
    expect(levelOf('http://host/app/?level=from-high#/')).toEqual({ level: 'high', steps: true });
    expect(levelOf('http://host/app/?level=final#/')).toBe(null);
    expect(levelOf('http://host/app/?level=from-#/')).toBe(null);
    expect(levelOf('http://host/app/#/')).toBe(null);
  });
  it('the product steps its level, a first form: the row is built and names the rule\'s file', () => {
    expect(LEVEL_STEPS).toBe(true);
    expect(LEVEL_ONCE).toBe(true);
    const row = readJson<{ parts: { name: string; state: string; file: string }[] }>('parts/PARTS.json').parts.find((part) => part.name === 'level-steps');
    expect(row).toMatchObject({ state: 'built', file: 'src/app/level.ts' });
  });
  it('once: a level stepped down from is not stepped up to again; the plain rule goes back up', () => {
    const floors = { high: 50, medium: 40, low: 30 };
    const run = (once: boolean) => {
      const rule = createLevelRule('high', floors, 'probe', null, true, once);
      const taken: string[] = [];
      let now = 0;
      const draw = (seconds: number, rate: number) => { for (const end = now + seconds; now < end; now += 1 / rate) { const to = rule.drew(now); if (to !== null) taken.push(to); } };
      draw(8, 45);   // under high's floor: down to medium
      draw(30, 60);  // well over high's floor at medium
      return taken;
    };
    expect(run(true)).toEqual(['medium']);
    expect(run(false).slice(0, 2)).toEqual(['medium', 'high']);
  });
  it('the frame gate counts the frames the card has finished, which is what the rule is handed', () => {
    // A card that needs 0.1 s a frame under ticks 1/60 s apart: the gate holds, one frame in flight, ten finished a second.
    let now = 0;
    let freeAt = 0;
    const gate = createFrameGate<number>('auto', FRAME_GATE_SLOW_SECONDS, { set: () => { freeAt = Math.max(freeAt, now) + 0.1; return freeAt; }, ended: (end) => now >= end, drop: () => undefined }, () => now);
    const rule = createLevelRule('high', floors, 'probe', null);
    let counted = 0;
    const steps: Level[] = [];
    for (let tick = 1; tick <= 60 * 12; tick += 1) {
      now = tick / 60;
      const may = gate.mayDraw();
      for (; counted < gate.ended(); counted += 1) { const to = rule.drew(now); if (to) steps.push(to); }
      if (may) gate.drew();
    }
    expect(gate.ended()).toBeGreaterThan(100);
    expect(gate.ended()).toBeLessThanOrEqual(120);
    // Ten a second is far under the lowest floor: one step, straight to the lowest.
    expect(steps).toEqual(['low']);
    // Under `off` no fence is set: nothing is counted and the rule never steps.
    const off = createFrameGate<number>('off', FRAME_GATE_SLOW_SECONDS, { set: () => 0, ended: () => true, drop: () => undefined }, () => now);
    off.mayDraw(); off.drew(); off.mayDraw();
    expect(off.ended()).toBe(0);
  });
});

describe('level: the probe on a card', () => {
  /** A card that ends each frame `frameSeconds` after it was drawn, under ticks 1/60 s apart (or `ticksASecond`); `hiddenAt` takes the page out of sight for `hiddenFor` s once. */
  const probeOn = async (frameSeconds: number, hiddenAt: number | null = null, hiddenFor = 0, ticksASecond = 60) => {
    let now = 0;
    let hidden = false;
    let rendered = 0;
    const fences = new Map<object, number>();
    const gl = {
      SYNC_GPU_COMMANDS_COMPLETE: 1, SYNC_STATUS: 2, SIGNALED: 3,
      fenceSync: () => { const fence = {}; fences.set(fence, now + frameSeconds); return fence; },
      flush: () => undefined,
      deleteSync: (fence: object) => { fences.delete(fence); },
      getSyncParameter: (fence: object) => (now >= (fences.get(fence) ?? 0) ? 3 : 0),
      isContextLost: () => false,
    };
    const three = {
      getDrawingBufferSize: (into: { set(x: number, y: number): unknown }) => { into.set(64, 36); return into; },
      getRenderTarget: () => null, setRenderTarget: () => undefined, render: () => { rendered += 1; },
    };
    const ticks: (() => void)[] = [];
    const probe = runLevelProbe({ three, gl } as unknown as CoreRenderer, 90, floors, () => now, (step) => { ticks.push(step); }, () => { const was = hidden; hidden = false; return was; });
    let found: Awaited<typeof probe> | null = null;
    void probe.then((value) => { found = value; });
    for (let tick = 0; tick < ticksASecond * 30 && found === null; tick += 1) {
      now += 1 / ticksASecond;
      if (hiddenAt !== null && now >= hiddenAt) { now += hiddenFor; hidden = true; hiddenAt = null; }
      ticks.shift()?.();
      await Promise.resolve();
    }
    return { found: found as Awaited<typeof probe> | null, rendered, left: fences.size, now };
  };

  it('a card that keeps up with the ticks draws all 90 frames and starts at high', async () => {
    const { found, left } = await probeOn(0);
    expect(found).toMatchObject({ frames: 90, cut: false });
    expect(found!.rate).toBeGreaterThan(55);
    expect(pickLevel(found!, floors)).toBe('high');
    expect(left).toBe(0);
  });
  it('the rate is the one the display shows: under 240 ticks a second 48 frames start at medium, 34 at low', async () => {
    const medium = await probeOn(5 / 240 - 1e-6, null, 0, 240);
    expect(medium.found).toMatchObject({ frames: 90, cut: false });
    expect(medium.found!.rate).toBeGreaterThan(46);
    expect(medium.found!.rate).toBeLessThan(50);
    expect(pickLevel(medium.found!, floors)).toBe('medium');
    const low = await probeOn(7 / 240 - 1e-6, null, 0, 240);
    expect(low.found!.rate).toBeGreaterThan(33);
    expect(low.found!.rate).toBeLessThan(36);
    expect(pickLevel(low.found!, floors)).toBe('low');
  });
  it('under 60 ticks a second a card that needs 1/45 s a frame shows 30 and starts at low', async () => {
    const { found } = await probeOn(1 / 45, null, 0, 60);
    expect(found!.rate).toBeGreaterThan(28);
    expect(found!.rate).toBeLessThan(31);
    expect(pickLevel(found!, floors)).toBe('low');
  });
  it('a card that never ends a frame is cut at the probe\'s longest time and starts at low', async () => {
    const { found, rendered, now, left } = await probeOn(1000);
    expect(found).toMatchObject({ frames: 0, cut: true });
    expect(rendered).toBe(PROBE_PASSES);
    expect(now).toBeLessThan(probeMostSeconds(90, floors) + 0.1);
    expect(pickLevel(found!, floors)).toBe('low');
    expect(left).toBe(0);
  });
  it('a frame of the probe is the sheet drawn more than once, and one fence for them all', async () => {
    expect(PROBE_PASSES).toBeGreaterThan(1);
    const { found, rendered, left } = await probeOn(0);
    expect(found).toMatchObject({ frames: 90, cut: false });
    expect(rendered).toBe(90 * PROBE_PASSES);
    expect(left).toBe(0);
  });
  it('time out of sight is not read as a slow card: the probe begins again', async () => {
    const { found } = await probeOn(0, 0.5, 20);
    expect(found).toMatchObject({ frames: 90, cut: false });
    expect(pickLevel(found!, floors)).toBe('high');
  });
});
