// THE SNOW'S DRAWS A FRAME (src/world/weather/parts.ts, the snow's drawer; SNOW.driving.drawsMost; kit/03-METHOD.md part 16,
// the table of draws; kit/FAULTS.md 163; the lead's ruling of Dec 8, 2026, 7:00 PM MT): a hard line by the level on the
// draws the snow opens in a frame of the page, whatever its count asks, so the frame stays under the table with the
// frame's other draws as they stand today. The film's frames are not the page's and are not held.
// The glass is not drawn here: its dress is stood in for by one that counts its draws.
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';

const made = vi.hoisted(() => ({ draws: 0 }));
vi.mock('../src/world/glass/dress', async (real) => ({
  ...(await real<typeof import('../src/world/glass/dress')>()),
  dressGlass: () => ({ draw: () => { made.draws += 1; return true; }, arrival: () => undefined, milkLight: () => undefined, dispose: () => undefined }),
}));

import { parseAddress } from '../src/app/address';
import type { AppConfig, Layout } from '../src/core/config';
import type { WorldFrame } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { GLASS_PASSES } from '../src/world/glass/dress';
import { createSnowDrawer, drivingCount } from '../src/world/weather/parts';
import { RAIN, SNOW } from '../src/world/weather/settings';
import { MOTION } from '../src/world/shared/motion';

const config = JSON.parse(readFileSync('config/showcase.json', 'utf8')) as AppConfig;
type Level = 'high' | 'medium' | 'low';
/** The blizzard as the stage stages it on a live page of a layout at a level (`final`: a frame of the film), at a share of the loop. */
const blizzard = (layout: Layout, tier: Level | 'final', motionBars: number): WorldFrame => {
  const parsed = parseAddress('/?kind=blizzard', config);
  return stageFrame({
    address: parsed, format: { layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier, capture: tier === 'final', diagnostic: null },
    motionBars, worldMs: Date.parse(config.showcase.moment), place: { id: parsed.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null, config,
  });
};
/** The draws the snow's drawer makes in one frame, through every pass it names. */
const drawsOf = (drawer: ReturnType<typeof createSnowDrawer>, frame: WorldFrame): number => {
  const from = made.draws, objects = frame.objects.filter((object) => object.part === 'snow');
  for (const name of drawer.passes!) drawer.draw({ name, objects, frame, camera: {} } as never);
  return made.draws - from;
};
/** Frames over the whole loop, and the first bars frame by frame at 60 to the second (the opening). */
const BARS = [...Array.from({ length: 180 }, (_, frame) => frame / 60 / (MOTION.beatsPerBar * config.motion.liveBeatSeconds)), ...Array.from({ length: 64 }, (_, step) => (step / 64) * MOTION.loopBars)];

describe('the snow\'s draws a frame', () => {
  it('the line at medium and at low is Desktop\'s table less the frame without the snow as it stands today and 3 to spare; at high it is still the line of Dec 8', () => {
    // MEASURED by the tools' counter on a live Desktop page 1408 by 792, blizzard, level low, take 168, Dec 8, 2026, 6:55 PM MT: 95 draws that are not the snow's on every frame.
    // MEASURED again Dec 12, 2026, blizzard, 1408 by 792. Frames 300 and 420 of the capture page: without the snow 107 at high (214 less the snow's 107),
    // 104 at medium (181 less 77; 106 to 107 by the vapour's count on a live page, so medium stands on 107) and 104 at low (139 less 35).
    // The tools' live page, 12 frames at high and 27 at low: 109 without the snow at high (213 to 219 a frame, the snow 104 to 110) and 106 at low
    // (139 to 142 a frame, over the table's 140 on 14 of the frames; the snow 33 to 36). Low and medium stand on the live page's numbers.
    const dec8 = 95, today = { high: 109, medium: 107, low: 106 }, spare = 3, table = config.tiers.budgets.desktop;
    for (const level of ['medium', 'low'] as const) expect(SNOW.driving.drawsMost[level]).toBe(table[level].maxDrawCalls - today[level] - spare);
    // AN OPEN ROW, said here and not hidden: the line of high is still sized on Dec 8's 95, so with today's frame it no longer keeps the table by itself
    // (109 + 122 = 231 over 220), though the live page read 219 at the most. Turn these two lines when high is sized again (a pair first: the lead's ruling).
    expect(SNOW.driving.drawsMost.high).toBe(table.high.maxDrawCalls - dec8 - spare);
    expect(today.high + SNOW.driving.drawsMost.high).toBeGreaterThan(table.high.maxDrawCalls);
    expect(SNOW.driving.drawsMost.final).toBe(Infinity);
    expect(SNOW.driving.passes).toEqual(['glass']);
    expect(GLASS_PASSES).toContain('glass');
  });

  it('on a live Desktop page no frame of the blizzard opens more than the level\'s most, over the opening and the whole loop; no count asks more than its line', () => {
    for (const level of ['high', 'medium', 'low'] as const) {
      const drawer = createSnowDrawer({ renderer: null, config, seed: 7 } as never);
      let most = 0, least = Infinity;
      for (const bars of BARS) { const draws = drawsOf(drawer, blizzard('desktop', level, bars)); most = Math.max(most, draws); least = Math.min(least, draws); }
      console.log(`the blizzard's snow on Desktop at ${level}: ${least} to ${most} draws a frame over ${BARS.length} frames, the line ${SNOW.driving.drawsMost[level]}, the count ${drivingCount('desktop', level)}`);
      expect(most, level).toBeLessThanOrEqual(SNOW.driving.drawsMost[level]);
      // Dec 12, 2026 (24 flecks to a draw from 8): the line is a hard line no count meets. A frame that held a fleck back would
      // stand AT the line (the draw refused is the one past it), so a fullest frame under the line holds none back, at every level.
      expect(most, level).toBeLessThan(SNOW.driving.drawsMost[level]);
      expect(Math.ceil(drivingCount('desktop', level) / SNOW.perDraw), level).toBeLessThan(SNOW.driving.drawsMost[level]);
      // And the snow is one snowfall over the loop: the thinnest frame keeps nine in ten of the fullest frame's draws.
      expect(least, level).toBeGreaterThanOrEqual(most * 0.9);
      drawer.dispose();
    }
  }, 120_000);

  it('at Desktop low the count is sized under the line: with the line lifted every frame opens the same draws, so no fleck is held back and none blinks', () => {
    // The lead's ruling of Dec 8, 2026, 9:16 PM MT: the count falls, the tail does not blink. No fleck is culled here, so this is the most a live page can ask.
    const read = (): number[] => { const drawer = createSnowDrawer({ renderer: null, config, seed: 7 } as never), draws = BARS.map((bars) => drawsOf(drawer, blizzard('desktop', 'low', bars))); drawer.dispose(); return draws; };
    const held = read(), line = SNOW.driving.drawsMost as { low: number }, was = line.low;
    line.low = Infinity;
    try {
      const free = read();
      expect(free).toEqual(held);
      expect(Math.max(...free)).toBeLessThanOrEqual(was);
    } finally { line.low = was; }
  }, 120_000);

  it('a frame of the film is not held: it draws what the count asks', () => {
    const drawer = createSnowDrawer({ renderer: null, config, seed: 7 } as never);
    const film = drawsOf(drawer, blizzard('desktop', 'final', MOTION.loopBars / 2)), page = drawsOf(drawer, blizzard('desktop', 'high', MOTION.loopBars / 2));
    expect(page).toBeLessThanOrEqual(SNOW.driving.drawsMost.high);
    expect(film).toBeGreaterThanOrEqual(page);
    drawer.dispose();
  });

  it('on iPad and iPhone the open blizzard never meets the line: every frame draws what its count asks', () => {
    for (const layout of ['ipad', 'iphone'] as const) for (const level of ['high', 'medium', 'low'] as const) {
      const drawer = createSnowDrawer({ renderer: null, config, seed: 7 } as never);
      let most = 0;
      for (const bars of BARS.filter((_, at) => at % 8 === 0)) most = Math.max(most, drawsOf(drawer, blizzard(layout, level, bars)));
      // A draw for each SNOW.perDraw of the count and one more for each of a layer's two lots.
      expect(most, `${layout} ${level}`).toBeLessThanOrEqual(Math.ceil(drivingCount(layout, level) / SNOW.perDraw) + 2 * SNOW.driving.layers.atM.length);
      expect(most, `${layout} ${level}`).toBeLessThan(SNOW.driving.drawsMost[level]);
      drawer.dispose();
    }
  }, 120_000);

  it('under a cloud that says its gap (the Map) leaves the large flakes out and keeps every small one; the open fall keeps both', () => {
    // The frame the stills are taken at: 300 of 60 to the second.
    const bars = 300 / 60 / (MOTION.beatsPerBar * config.motion.liveBeatSeconds);
    const staged = (path: string, layout: Layout): WorldFrame => {
      const parsed = parseAddress(path, config);
      return stageFrame({
        address: parsed, format: { layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null },
        motionBars: bars, worldMs: Date.parse(config.showcase.moment), place: { id: parsed.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null, config,
      });
    };
    const shownOf = (frame: WorldFrame): { shown: number; makes: string[] } => {
      const drawer = createSnowDrawer({ renderer: null, config, seed: 7 } as never);
      drawsOf(drawer, frame);
      const info = drawer.info!() as { shown: number; trianglesEach: Record<string, number> }, out = { shown: info.shown, makes: Object.keys(info.trianglesEach).sort() };
      drawer.dispose();
      return out;
    };
    for (const layout of ['desktop', 'ipad', 'iphone'] as const) {
      const map = staged('/map?kind=snow', layout), fall = map.objects.find((object) => object.part === 'snow')!;
      expect(Number(fall.values[RAIN.box.states]), layout).toBeGreaterThan(0);
      // The same frame with the carry's words taken off the fall (its gap and its share): the open fall's rule, every flake drawn.
      const open = { ...map, objects: map.objects.map((object) => (object === fall ? { ...object, values: { ...object.values, [RAIN.box.states]: 0, [RAIN.box.share]: 0 } } : object)) } as WorldFrame;
      const under = shownOf(map), whole = shownOf(open);
      console.log(`the Map's snow on ${layout} at frame 300: ${whole.shown} flakes in the air, ${whole.shown - under.shown} large left out, ${under.shown} small drawn`);
      expect(under.makes, layout).toEqual(['far']); // the soft fleck of its box (SNOW.gap.fleck), one make as before
      expect(whole.makes, layout).toEqual(['large', 'small']);
      expect(under.shown, layout).toBeGreaterThan(0);
      // Two small flakes to a large one (SNOW.smallPer), give or take the flakes not yet born or landed in this frame.
      expect(whole.shown - under.shown, layout).toBeGreaterThan(0);
      expect(under.shown, layout).toBeGreaterThan(whole.shown - under.shown);
    }
    // Now's fall says no gap: both makes are drawn.
    expect(shownOf(staged('/?kind=snow', 'desktop')).makes).toEqual(['large', 'small']);
  });
});
