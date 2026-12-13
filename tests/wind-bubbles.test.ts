// The fine bubbles in Wind's streams (kit/spec/MOTION.md 6.1, Leading: "Light and fine bubbles stream through the rigid glass
// swirls the way the wind blows"; Reduced motion: "Streams at 1 pass per loop"). A first form: one draw of small soft rounds
// after the glass, each on a stream's own line, going as the streams' light goes.
import { readFileSync } from 'node:fs';
import type { Camera, InstancedBufferGeometry, Mesh, Scene, WebGLRenderer } from 'three';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import type { WorldFormat } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { publishGlass } from '../src/world/glass/dress';
import type { PartPass } from '../src/world/index';
import { WIND_BUBBLES, WIND_STREAM } from '../src/world/small/settings';
import { createWindBubblesDrawer, figureOf, streamRadius, streamSpeckAt, streamSpeckCount, streamSpecks } from '../src/world/small/windbubbles';
import { LINES, along, streamPasses } from '../src/world/small/windstream';
import { STREAMS } from '../src/world/stage/streams';

const config = JSON.parse(readFileSync('config/showcase.json', 'utf8')) as AppConfig;
const B = WIND_BUBBLES;
const frameOf = (route: string, layout: 'desktop' | 'iphone' = 'desktop', motionBars = 0, reducedMotion = false) => {
  const at = config.sizes[layout];
  const format: WorldFormat = { layout, width: at.width, height: at.height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null };
  return { ...stageFrame({ address: parseAddress(`/${route}?size=${layout}`, config), format, motionBars, worldMs: Date.parse(config.showcase.moment), place: { id: 'denver-co', ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null, config }), reducedMotion };
};

describe("the fine bubbles in Wind's streams", () => {
  it("read the stage's own figure on Wind and find none on another screen", () => {
    const found = figureOf(frameOf('wind'))!;
    expect(found).not.toBeNull();
    expect(found.figure.part).toBe('wind-figure'); expect(found.figure.box[1]).toBeGreaterThan(0);
    expect(figureOf(frameOf('now'))).toBeNull();
    expect(figureOf(frameOf('pressure'))).toBeNull();
  });

  it('stand inside a stream: on its line, no further off than `inner` of the tube there, and no wider than the tube', () => {
    for (let line = 0; line < LINES.length; line += 1) for (const speck of streamSpecks(config.seed, line)) for (const loop of [0, 0.21, 0.5, 0.83]) {
      const s = (((speck.along + (1 / WIND_STREAM.each) * loop) % 1) + 1) % 1, { at } = along(LINES[line]!.path, LINES[line]!.lengths, s), r = streamRadius(line, s);
      const now = streamSpeckAt(speck, line, 0, 1, loop);
      expect(Math.hypot(now.x - at[0], now.y - at[1])).toBeLessThanOrEqual(B.inner * r + 1e-9);
      expect(now.wide).toBeLessThanOrEqual(2 * r * B.sizes[1] + 1e-12); expect(now.wide).toBeGreaterThanOrEqual(2 * r * B.sizes[0] - 1e-12);
      expect(now.light).toBeGreaterThanOrEqual(0); expect(now.light).toBeLessThanOrEqual(B.light[1]);
    }
    // The tube: thin at the tail, full along the lead, less at the curl's inner end.
    expect(streamRadius(0, 0)).toBeCloseTo(STREAMS.thick * STREAMS.tail, 9);
    expect(streamRadius(0, LINES[0]!.curlFrom)).toBeCloseTo(STREAMS.thick, 9);
    expect(streamRadius(0, 1)).toBeCloseTo(STREAMS.thick * STREAMS.end, 9);
  });

  it('go from tail to curl as the light goes: the more wind the more of the stream a loop, and a gust pushes them on', () => {
    const speck = { along: 0.2, off: 0, own: 0.5 }, slow = streamPasses(1), fast = streamPasses(25);
    expect(fast).toBeGreaterThan(slow);
    // Off the line by nothing: it stands on the stream's line where its share of the stream is.
    for (const [passes, loop, push] of [[slow, 0.1, 0], [fast, 0.1, 0], [slow, 0.1, 0.25]] as const) {
      const s = (speck.along + push / WIND_STREAM.each + (passes / WIND_STREAM.each) * loop) % 1, { at } = along(LINES[1]!.path, LINES[1]!.lengths, s), now = streamSpeckAt(speck, 1, 0, passes, loop, push);
      expect(now.x).toBeCloseTo(at[0], 9); expect(now.y).toBeCloseTo(at[1], 9);
    }
    // East along the lead (the wind going east as the figure is made).
    expect(streamSpeckAt(speck, 1, 0, slow, 0.1).x).toBeGreaterThan(streamSpeckAt(speck, 1, 0, slow, 0).x);
    expect(streamSpeckAt(speck, 1, 0, fast, 0.02).x - streamSpeckAt(speck, 1, 0, fast, 0).x).toBeGreaterThan(streamSpeckAt(speck, 1, 0, slow, 0.02).x - streamSpeckAt(speck, 1, 0, slow, 0).x);
    // Nothing at the tail's very end and at the curl's inner end.
    expect(streamSpeckAt({ along: 0, off: 0, own: 1 }, 0, 0, 1, 0).light).toBe(0);
    expect(streamSpeckAt({ along: 0.5, off: 0, own: 1 }, 0, 0, 1, 0).light).toBeCloseTo(B.light[1], 9);
  });

  it('close every loop: the copies of a speck stand a light apart, so the whole is the same a loop on', () => {
    const key = (now: { x: number; y: number; wide: number; light: number }) => [now.x, now.y, now.wide, now.light].map((n) => n.toFixed(7)).join(',');
    for (const passes of [1, 2, 4, 8, 16]) for (const loop of [0, 0.37]) for (let line = 0; line < LINES.length; line += 1) {
      const all = (at: number) => streamSpecks(config.seed, line).flatMap((speck) => Array.from({ length: WIND_STREAM.each }, (_, copy) => key(streamSpeckAt(speck, line, copy, passes, at)))).sort();
      expect(all(loop + 1)).toEqual(all(loop));
    }
  });

  it('are mostly small and faint, a few large and bright, by one seed, and half the count with reduced motion', () => {
    const owns = streamSpecks(config.seed, 0, 400).map((speck) => Math.pow(speck.own, B.skew));
    expect(owns.filter((own) => own < 0.5).length / owns.length).toBeGreaterThan(0.7);
    expect(B.reducedK).toBe(0.5);
    expect(streamSpeckCount(false)).toBe(B.perStream); expect(streamSpeckCount(true)).toBe(B.perStream / 2);
    expect(streamSpecks(config.seed, 0)).toEqual(streamSpecks(config.seed, 0));
    expect(streamSpecks(config.seed, 0)).not.toEqual(streamSpecks(config.seed, 1));
  });

  it('are one draw after the glass where the figure stands, nothing where none does, and half as many with reduced motion', () => {
    const asked: number[] = [];
    const renderer = { render: (scene: Scene) => { asked.push(((scene.children[0] as Mesh).geometry as InstancedBufferGeometry).instanceCount); }, autoClear: true } as unknown as WebGLRenderer;
    const drawer = createWindBubblesDrawer({ renderer, config, seed: config.seed }), told = () => drawer.info!() as { part: string; shown: number; draws: number };
    const passOf = (frame: ReturnType<typeof frameOf>): PartPass => ({ name: B.pass, frame, objects: [], camera: {} as Camera }) as unknown as PartPass;
    expect(drawer.passes).toEqual(['front']);
    // No frame being drawn yet (no light published): nothing.
    drawer.draw(passOf(frameOf('wind')));
    expect(asked).toEqual([]);
    publishGlass(renderer, {});
    // A frame that holds no figure asks for nothing.
    drawer.draw(passOf(frameOf('now')));
    expect(asked).toEqual([]); expect(told()).toEqual({ part: 'wind-bubbles', shown: 0, draws: 0 });
    // The door makes the program: one ask with no speck in it; met again it asks for nothing.
    expect(drawer.warmBuffers!(renderer, undefined as never, frameOf('now'), 'empty')).toBe(false);
    expect(asked).toEqual([0]);
    expect(drawer.warmBuffers!(renderer, undefined as never, frameOf('now'), 'empty')).toBe(false);
    expect(asked).toEqual([0]);
    // Wind: one draw, every speck that is not at a stream's very end.
    const wind = frameOf('wind', 'desktop', 0.37), count = LINES.length * B.perStream * WIND_STREAM.each;
    drawer.draw(passOf(wind));
    expect(asked.length).toBe(2); expect(asked[1]).toBeGreaterThan(count * 0.9); expect(asked[1]).toBeLessThanOrEqual(count); expect(told()).toEqual({ part: 'wind-bubbles', shown: asked[1], draws: 1 });
    // Reduced motion: half the count.
    drawer.draw(passOf(frameOf('wind', 'desktop', 0.37, true)));
    expect(asked[2]).toBeGreaterThan(count * 0.45); expect(asked[2]).toBeLessThanOrEqual(count / 2);
    // A figure that has not arrived holds no speck.
    drawer.draw(passOf({ ...wind, objects: wind.objects.map((object) => (object.part === B.figure ? { ...object, arrival: { ...(object.arrival ?? {}), glass: 0, opacity: 1 } } : object)) } as typeof wind));
    expect(asked.length).toBe(3); expect(told().shown).toBe(0);
    drawer.dispose!();
  });
});
