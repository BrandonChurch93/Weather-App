// THE WIND'S NEW HOUR IN 2 BEATS (kit/spec/MOTION.md 6.1, Numbers and data: "A new hour's values are reached in 2 beats"). Held here: the heading held
// from frame to frame and the arrow and the figure turned from the old heading to the new the shorter way (src/scenes/wind/hour.ts, settings WIND_HOUR),
// and that the runtime tells it live alone (src/capture/drawn.ts).
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import { stageFrame } from '../src/scenes';
import type { SceneValues } from '../src/scenes/contract';
import { WIND_HOUR } from '../src/scenes/instruments.settings';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { ARROW_HEAD_ID, ARROW_ID, FIGURE_ID, shorterWay, windHeld, windTowardDeg, windTurnDeg, windTurned } from '../src/scenes/wind/hour';
import { readJson } from './helpers';

const config = readJson('config/showcase.json') as AppConfig;
const BEAT = 1 / 4; // bars (4 beats a bar)

/** The Wind page's objects for a wind FROM `deg`, at bar 0 (the swing stands on the heading). */
function objects(deg: number | null) {
  const address = parseAddress('/wind', config);
  const raw: Record<string, number | null> = { 'wind.deg': deg, 'wind.speed': 9, 'wind.gust': 9 };
  const values = { get: (name: string) => (raw[name] === null || raw[name] === undefined ? undefined : { raw: raw[name] }), ids: () => [], count: () => 0 } as unknown as SceneValues;
  return stageFrame({ address, format: { layout: 'desktop', width: config.sizes.desktop.width, height: config.sizes.desktop.height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null }, motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values, config } as Parameters<typeof stageFrame>[0]).objects;
}

describe("the Wind's new hour in 2 beats", () => {
  it("is the kit's 2 beats, and reads the heading off the frame", () => {
    expect(WIND_HOUR.beats).toBe(2);
    expect(windTowardDeg(objects(270))).toBeCloseTo(90, 9); // from the west: it points east
    expect(windTowardDeg(objects(null))).toBeNull();
    expect(windTowardDeg([])).toBeNull();
  });

  it('goes the shorter way round', () => {
    expect(shorterWay(90, 180)).toBe(90);
    expect(shorterWay(350, 10)).toBe(20);
    expect(shorterWay(10, 350)).toBe(-20);
    expect(shorterWay(0, 180)).toBe(180);
    expect(shorterWay(90, 90)).toBe(0);
  });

  it('tells no change at first sight, on the same heading, under the least change, while quiet, or with no arrow', () => {
    const first = windHeld(null, 90, 5, false)!;
    expect(first).toEqual({ deg: 90, fromDeg: 90, atBars: null });
    expect(windHeld(first, 90, 6, false)).toBe(first);
    expect(windHeld(first, 90 + WIND_HOUR.least / 2, 6, false)!.atBars).toBeNull();
    expect(windHeld(first, 200, 6, true)).toEqual({ deg: 200, fromDeg: 200, atBars: null });
    expect(windHeld(first, null, 6, false)).toBeNull();
    expect(windTurnDeg(first, 6)).toBe(0);
    expect(windTurnDeg(null, 6)).toBe(0);
  });

  it('stands where it stood on the frame of the change, reaches the new heading in 2 beats the shorter way, with no step and no pass beyond', () => {
    for (const [from, to] of [[90, 135], [350, 10], [10, 350], [90, 91]] as const) {
      const held = windHeld(windHeld(null, from, 0, false), to, 10, false)!;
      expect(held).toEqual({ deg: to, fromDeg: from, atBars: 10 });
      const way = shorterWay(from, to);
      expect(windTurnDeg(held, 10)).toBeCloseTo(-way, 9);
      expect(windTurnDeg(held, 10 + (WIND_HOUR.beats / 2) * BEAT)).toBeCloseTo(-way / 2, 9);
      expect(windTurnDeg(held, 10 + WIND_HOUR.beats * BEAT)).toBe(0);
      expect(windTurnDeg(held, 9.9)).toBe(0);
      let last = -way;
      for (let frame = 0; frame <= 120; frame += 1) {
        const turn = windTurnDeg(held, 10 + (frame / 60) * BEAT);
        expect(Math.abs(turn - last)).toBeLessThan(Math.abs(way) / 30 + 1e-9); // no step between two frames
        expect(turn * Math.sign(-way)).toBeGreaterThanOrEqual(0); // never past the new heading
        expect(Math.abs(turn)).toBeLessThanOrEqual(Math.abs(last) + 1e-9); // always on toward it
        last = turn;
      }
      expect(last).toBe(0);
    }
  });

  it('a second change in the middle of the first starts from where the arrow is drawn', () => {
    const one = windHeld(windHeld(null, 0, 0, false), 80, 10, false)!;
    const mid = 10 + 0.5 * BEAT, drawn = 80 + windTurnDeg(one, mid);
    const two = windHeld(one, 20, mid, false)!;
    expect(two.fromDeg).toBeCloseTo(drawn, 9);
    expect(20 + windTurnDeg(two, mid)).toBeCloseTo(drawn, 9);
  });

  it('turns the arrow and the figure as one: a frame of heading 135 turned back 45 stands as the frame of heading 90 does', () => {
    const at90 = objects(270), at135 = objects(315), turned = windTurned(at135, -45);
    for (const id of [ARROW_ID, ARROW_HEAD_ID, FIGURE_ID]) {
      const want = at90.find((one) => one.id === id)!, got = turned.find((one) => one.id === id)!;
      for (let axis = 0; axis < 3; axis += 1) {
        expect(got.at.position[axis]).toBeCloseTo(want.at.position[axis], 9);
        expect(got.at.rotation[axis]).toBeCloseTo(want.at.rotation[axis], 9);
      }
      expect(got.box).toEqual(want.box);
      expect(got.values.towardDeg).toBeCloseTo(135, 9); // the heading itself stays the value
      expect(got.values.hourDeg).toBe(-45);
    }
    for (const one of at135) if (![ARROW_ID, ARROW_HEAD_ID, FIGURE_ID].includes(one.id)) expect(turned.find((other) => other.id === one.id)).toBe(one);
    expect(windTurned(at135, 0)).toBe(at135);
    const none = at135.filter((one) => one.id !== ARROW_ID);
    expect(windTurned(none, 20)).toBe(none);
  });

  it('is told by the runtime on the Wind page alone, never in a still, in a move or with reduced motion', () => {
    const text = readFileSync('src/capture/drawn.ts', 'utf8');
    expect(text).toContain("windTold = windHeld(windTold, address.route === 'wind' ? windTowardDeg(frame.objects) : null, motionBars, address.mode === 'capture' || mover.reducedMotion || !mover.legs.every((leg) => legState(leg, motionBars).done));");
    expect(text).toContain('const objects = windTurned(needled, windTurnDeg(windTold, motionBars));');
  });
});
