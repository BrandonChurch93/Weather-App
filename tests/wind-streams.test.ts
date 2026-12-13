// THE WIND'S STREAMS OF LIGHT (kit/spec/MOTION.md 6.1, Leading and Tests: "The stream pass count equals the wind-speed step";
// 9: with reduced motion one pass a loop). Held here: the steps (src/world/small/settings.ts, WIND_STREAM), the lights the
// figure's drawer is handed (src/world/small/windstream.ts) and that the Wind scene hands the figure the speed it is written by.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig, Layout } from '../src/core/config';
import { stageFrame } from '../src/scenes';
import type { SceneValues } from '../src/scenes/contract';
import { FIRST_PLACE_AT, KIND_VALUE, SHOWCASE_KIND } from '../src/scenes/settings';
import { GLASS } from '../src/world/glass/settings';
import { WIND_STREAM } from '../src/world/small/settings';
import { streamLights, streamPasses, streamShare } from '../src/world/small/windstream';
import { STREAMS } from '../src/world/stage/streams';
import { readJson } from './helpers';

const config = readJson('config/showcase.json') as AppConfig;
const HIGH = 1.2, DAY = 30, FRAMES = 480;
const key = (lights: ReturnType<typeof streamLights>): string => lights.map((l) => [...l.at, l.amount].map((n) => n.toFixed(6)).join(',')).sort().join(';');

describe("the Wind's streams of light", () => {
  it('pass a loop as the wind-speed step says: 1, 2, 4, 8, 16 for calm, light, moderate, strong and gale', () => {
    expect([0, 1, 2, 5, 7, 8, 9, 18, 19, 25, 38, 39, 45, 120].map((mph) => streamPasses(mph))).toEqual([1, 1, 2, 2, 2, 4, 4, 4, 8, 8, 8, 16, 16, 16]);
    expect(streamPasses(7.6)).toBe(4); // the step is read off the whole mph the page writes
    expect(WIND_STREAM.passes.map((step) => step.passes)).toEqual([1, 2, 4, 8, 16]);
  });
  it('pass once a loop with reduced motion, and with no speed to read', () => {
    for (const mph of [0, 9, 25, 45]) expect(streamPasses(mph, true)).toBe(1);
    for (const none of [undefined, null, NaN, '9']) expect(streamPasses(none)).toBe(1);
  });
  it('are a list the glass can hold, inside the streams, and never still', () => {
    for (const mph of [0, 5, 9, 25, 45]) {
      let before = '';
      for (let frame = 0; frame < FRAMES; frame += 1) {
        const lights = streamLights(HIGH, mph, frame / FRAMES, false, DAY);
        expect(lights.length).toBe(STREAMS.lines.length * WIND_STREAM.each);
        expect(lights.length).toBeLessThanOrEqual(GLASS.innerMost);
        for (const light of lights) {
          expect(light.amount).toBeGreaterThanOrEqual(0);
          expect(light.amount).toBeLessThanOrEqual(WIND_STREAM.amount + 1e-9);
          expect(Math.hypot(light.at[0], light.at[1])).toBeLessThan(HIGH); // within the ring's reach of its middle
          expect(light.at[2]).toBe(0);
        }
        const now = key(lights);
        expect(now).not.toBe(before);
        before = now;
      }
    }
  });
  it('close with the loop: the picture at the loop\'s end is the picture at its start', () => {
    for (const mph of [0, 5, 9, 25, 45]) expect(key(streamLights(HIGH, mph, 1, false, DAY))).toBe(key(streamLights(HIGH, mph, 0, false, DAY)));
  });
  it('run from the tail to the curl, the given passes a loop, and are dark at both ends of a stream', () => {
    const passes = streamPasses(9);
    let turns = 0, was = streamShare(0, 0, passes, 0);
    for (let frame = 1; frame <= FRAMES; frame += 1) {
      const now = streamShare(0, 0, passes, frame / FRAMES);
      if (now < was) turns += 1; else expect(now).toBeGreaterThan(was);
      was = now;
    }
    expect(turns).toBe(passes / WIND_STREAM.each); // each light crosses its stream passes / each times: a point of the stream is passed `passes` times
    const start = streamLights(HIGH, 0, 0, false, DAY);
    expect(start[0].amount).toBe(0); // light 0 of stream 0 stands at the tail's tip at the loop's start
  });
  it('are held against the hour as the small things\' own lights are', () => {
    const day = streamLights(HIGH, 9, 0.3, false, 40), night = streamLights(HIGH, 9, 0.3, false, -30), untold = streamLights(HIGH, 9, 0.3);
    expect(day.some((light) => light.amount > 0)).toBe(true);
    day.forEach((light, k) => { expect(untold[k].amount).toBe(light.amount); expect(night[k].amount).toBeLessThanOrEqual(light.amount); });
    expect(night.reduce((sum, light) => sum + light.amount, 0)).toBeLessThan(day.reduce((sum, light) => sum + light.amount, 0));
  });
  it('the Wind scene hands the figure the speed', () => {
    for (const layout of ['desktop', 'ipad', 'iphone'] as Layout[]) {
      for (const mph of [9, 27.4, null]) {
        const address = parseAddress('/wind', config);
        // RESTATED Dec 12, 2026 (the stage's builder; src/scenes/settings.ts, `NO_WEATHER.reads`). OLD: the fixture's values hold no kind. NEW: they hold
        // the showcase's kind: a Live page with no kind and none of the values Wind reads has no weather known and stages no ring, no arrow and no figure.
        const values = { get: (name: string) => (name === KIND_VALUE ? { raw: SHOWCASE_KIND } : name === 'wind.speed' && mph !== null ? { raw: mph } : undefined), ids: () => [], count: () => 0 } as unknown as SceneValues;
        const frame = stageFrame({ address, format: { layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null }, motionBars: 0, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values, config } as Parameters<typeof stageFrame>[0]);
        const figure = frame.objects.find((object) => object.id === 'wind.figure')!;
        expect(figure.values?.mph ?? null).toBe(mph);
      }
    }
  });
});
