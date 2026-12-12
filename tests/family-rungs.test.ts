// THE RUNGS KEPT AND AHEAD (SMALL ICONS' count of Dec 12, 2026, 1:08 AM MT, live, iPad, Now to This Week and back: the part small-icons made 7 meshes in one step and let 7 go in the next, about
// every half second, 402 KB of buffers a time; FRAME's count D559). A row's icon on its way wears a mesh at each step of a ladder of sizes (`CARRY.ladder`); every step of every move made the
// seven icons anew and let the last seven go. Held here, on real frames (`stageFrame`, folded by the mover's own `stageMove`) and a dress that only counts: after the door on Now no frame of
// Now to This Week, of the way back or of the move again makes a dress or lets one go; with no door the first move makes them and no later one does; a row that changes at rest lets them go;
// and on iPhone the icons' word of size no longer changes in a move's first frame (the frame is staged by the screen arrived at from its first frame, and the word was read at that screen's rest).
import type { WebGLRenderer } from 'three';
import { beforeEach, describe, expect, it, vi } from 'vitest';
const dressed: { n: number }[] = [];
let gone = 0;
vi.mock('../src/world/glass/dress', async (original) => {
  const real = await original<typeof import('../src/world/glass/dress')>();
  return { ...real, dressGlass: (_r: unknown, mesh: { positions: ArrayLike<number> }) => { dressed.push({ n: mesh.positions.length }); return { draw: () => true, inner() {}, rimTimes() {}, arrival() {}, milkLight() {}, fireLight() {}, warmBuffers: () => false, dispose() { gone += 1; } }; } };
});
import { parseAddress } from '../src/app/address';
import type { AppConfig, Layout } from '../src/core/config';
import type { WorldFormat, WorldFrame } from '../src/core/frame';
import { BEATS_PER_BAR } from '../src/core/settings';
import { moveEndBars, moveState, screenMove } from '../src/motion/moves';
import { stageMove } from '../src/motion/stageMove';
import { stageFrame } from '../src/scenes';
import type { Staged } from '../src/scenes/contract';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import type { PartPass } from '../src/world';
import { GLASS_PASSES } from '../src/world/glass/dress';
import { WARM_MOST_CALLS_KNOWN } from '../src/app/warm';
import { createIconsDrawer, standOf } from '../src/world/family/index';
import { loopAt } from '../src/world/family/motion';
import { ROW_CODES } from './family-row';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
const renderer = {} as unknown as WebGLRenderer;
const LAYOUTS: Layout[] = ['desktop', 'ipad', 'iphone'];
const FRAME_BARS = 1 / 60 / config.motion.liveBeatSeconds / BEATS_PER_BAR, START_BARS = 3;
const formatOf = (layout: Layout): WorldFormat => ({ layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'high', capture: false, diagnostic: null });
/** The row's seven codes by the day in each icon's name (the stage gives them from `day[d].icon` on the page), `shift` days on. */
const coded = <T extends Pick<WorldFrame, 'objects'>>(frame: T, shift = 0): T => ({ ...frame, objects: frame.objects.map((object) => (object.part !== 'small-icons' ? object : { ...object, values: { ...object.values, code: ROW_CODES[(Number(/\.(\d+)\.icon$/.exec(object.id)?.[1] ?? 0) + shift) % ROW_CODES.length] } })) });
const staged = (path: string, bars: number, layout: Layout): WorldFrame => {
  const address = parseAddress(path, config);
  return coded({ ...stageFrame({ address, format: formatOf(layout), motionBars: bars, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null, config }), reducedMotion: true });
};
const asStaged = (frame: WorldFrame): Staged => ({ camera: frame.camera, air: frame.air, objects: [...frame.objects] });
function framesOf(fromPath: string, toPath: string, layout: Layout): WorldFrame[] {
  const move = screenMove(parseAddress(fromPath, config).route, parseAddress(toPath, config).route), end = moveEndBars(move, START_BARS), frames: WorldFrame[] = [];
  for (let bars = START_BARS; bars < end + FRAME_BARS / 2; bars += FRAME_BARS) {
    const to = staged(toPath, bars, layout);
    frames.push({ ...to, ...stageMove(asStaged(staged(fromPath, bars, layout)), asStaged(to), moveState(move, START_BARS, Math.min(bars, end))) } as WorldFrame);
  }
  return frames;
}
function drawAll(one: ReturnType<typeof createIconsDrawer>, frame: WorldFrame) {
  const objects = frame.objects.filter((object) => object.part === 'small-icons');
  for (const name of GLASS_PASSES) one.draw({ name, mirrored: name === 'mirror', shared: { behind: null, mirror: null, light: null }, frame, objects, camera: {} as never } as PartPass);
}
const drawer = () => createIconsDrawer({ renderer, config } as unknown as Parameters<typeof createIconsDrawer>[0]);
/** The door on a frame, called till it says no more is left: how many calls. */
function door(one: ReturnType<typeof drawer>, layout: Layout, frame: WorldFrame): number {
  let calls = 1;
  while (one.warmBuffers!(renderer, layout, frame) === true) { calls += 1; if (calls > 1000) throw new Error('the door never ends'); }
  return calls;
}
/** A move drawn frame by frame: how many dresses its frames made and let go, and the most made in one frame. */
function drawn(one: ReturnType<typeof drawer>, frames: WorldFrame[]) {
  const made = dressed.length, let0 = gone;
  let most = 0;
  for (const frame of frames) { const before = dressed.length; drawAll(one, frame); most = Math.max(most, dressed.length - before); }
  return { made: dressed.length - made, gone: gone - let0, most };
}
const WAYS = [['/', '/week'], ['/week', '/'], ['/', '/week']] as const;

describe('family-rungs: the row\'s icons are made once, behind the door, for the whole way to This Week and back', () => {
  beforeEach(() => { dressed.length = 0; gone = 0; });

  for (const layout of LAYOUTS) {
    it(`${layout}: after the door on Now, Now to This Week, the way back and the move again make no dress and let none go`, () => {
      const one = drawer(), rest = staged('/', START_BARS, layout);
      const calls = door(one, layout, rest), atDoor = dressed.length;
      expect(calls).toBeLessThan(WARM_MOST_CALLS_KNOWN);
      for (let n = 0; n < 3; n += 1) drawAll(one, rest);
      expect(dressed.length, 'the rest makes none after the door').toBe(atDoor);
      for (const [from, to] of WAYS) expect(drawn(one, framesOf(from, to, layout)), `${from} to ${to}`).toEqual({ made: 0, gone: 0, most: 0 });
    });

    it(`${layout}: with no door the first move makes its steps, each once, and the way back and the move again make none`, () => {
      const one = drawer();
      drawAll(one, staged('/', START_BARS, layout));
      const first = drawn(one, framesOf('/', '/week', layout));
      expect(first.made).toBeGreaterThan(20);
      expect(first.gone).toBe(0);
      expect(drawn(one, framesOf('/week', '/', layout))).toEqual({ made: 0, gone: 0, most: 0 });
      expect(drawn(one, framesOf('/', '/week', layout))).toEqual({ made: 0, gone: 0, most: 0 });
    });

    it(`${layout}: a row that takes other codes at rest lets the kept go, and the next rest holds no more than the door's`, () => {
      const one = drawer(), rest = staged('/', START_BARS, layout);
      door(one, layout, rest);
      const atDoor = dressed.length;
      drawn(one, framesOf('/', '/week', layout));
      drawn(one, framesOf('/week', '/', layout));
      const other = coded(rest, 1);
      for (let n = 0; n < 4; n += 1) drawAll(one, other);
      expect(gone).toBeGreaterThan(atDoor / 2);
      expect(dressed.length - gone).toBeLessThan(atDoor);
    });

    it(`${layout}: an icon's word of size in the first frame of a move is its rest's, both ways`, () => {
      drawer(); // the family's config, by which a rest is read
      for (const [from, to] of WAYS.slice(0, 2)) {
        const rest = staged(from, START_BARS, layout), first = framesOf(from, to, layout)[0]!;
        const words = (frame: WorldFrame) => frame.objects.filter((object) => object.part === 'small-icons').map((icon) => standOf(icon, String(icon.values.code), frame.objects.filter((object) => object.part === 'platforms'), frame, loopAt(frame.motionBars)).scale);
        expect(words(first), `${from} to ${to}`).toEqual(words(rest));
        expect(first.stagedBy).not.toBe(rest.stagedBy);
      }
    });
  }
});
