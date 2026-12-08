// THE TOWER THROUGH A STEP OF SIZE (the lead's ruling of Dec 7, 2026, 11:29 PM MT; MEASURED on live Storm, Desktop to iPhone,
// Dec 8, 2026: every frame of the step made the tower's three pieces again, 12 buffers and about 3 MB a frame, and the
// drawer's kept meshes grew by 3 a frame, 3 to 93, none ended). Held here: the scene names iPhone's make apart from the one
// Desktop and iPad share, so through a step the one leaves and the other arrives, each in its own staged box; no frame
// hands a box between the two; the drawer makes the size in hand's own make in the step's first frame and nothing after.
import type { WebGLRenderer } from 'three';
import { describe, expect, it, vi } from 'vitest';

const dressed: { triangles: number; sent: number }[] = [];
vi.mock('../src/world/glass/dress', async (original) => {
  const real = await original<typeof import('../src/world/glass/dress')>();
  return {
    ...real,
    // A dress that writes down that it was made and how often its own door was met: no GL is needed to count the makes.
    dressGlass: (_renderer: unknown, mesh: { indices: ArrayLike<number> }) => {
      const one = { triangles: mesh.indices.length / 3, sent: 0 };
      dressed.push(one);
      return { draw: () => true, inner() {}, rimTimes() {}, arrival() {}, warmBuffers: () => { one.sent += 1; return false; }, dispose() {} };
    },
  };
});

import { parseAddress } from '../src/app/address';
import { loadConfig, type Layout } from '../src/core/config';
import { LAYOUTS } from '../src/core/config/validate';
import type { WorldFormat, WorldFrame } from '../src/core/frame';
import { BEATS_PER_BAR } from '../src/core/settings';
import { moveEndBars, moveState, sizeMove } from '../src/motion/moves';
import { stageMove } from '../src/motion/stageMove';
import { stageFrame } from '../src/scenes';
import type { Staged } from '../src/scenes/contract';
import { FIRST_PLACE_AT } from '../src/scenes/settings';
import { SCULPTURE_BOXES } from '../src/scenes/storm/settings';
import { stormSculpture } from '../src/scenes/storm/sculpture';
import type { PartPass } from '../src/world';
import { GLASS_PASSES } from '../src/world/glass/dress';
import { createTowerDrawer, towerKey, towerPieces } from '../src/world/stage/tower';

const config = loadConfig();
const renderer = { getRenderTarget: () => null, getDrawingBufferSize: (size: { set(x: number, y: number): void }) => size.set(1, 1), render() {} } as unknown as WebGLRenderer;
const PART = 'storm-sculpture';
// A live frame's step: a sixtieth of a second, in bars; the step begins a quarter of a beat past a beat.
const FRAME_BARS = 1 / 60 / config.motion.liveBeatSeconds / BEATS_PER_BAR;
const START_BARS = 3 + 0.25 / BEATS_PER_BAR;
const NEAR = 1e-9;
const formatOf = (layout: Layout): WorldFormat => ({ layout, width: config.sizes[layout].width, height: config.sizes[layout].height, pixelRatio: 1, tier: 'high', capture: false, diagnostic: null });
const staged = (layout: Layout, bars: number): WorldFrame => {
  const address = parseAddress('/storm', config);
  return stageFrame({ address, format: formatOf(layout), motionBars: bars, worldMs: Date.parse(config.showcase.moment), place: { id: address.place, ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null, config });
};
const asStaged = (frame: WorldFrame): Staged => ({ camera: frame.camera, air: frame.air, objects: [...frame.objects] });
/** Every frame of a step of size on Storm, first to last before its end, as the runtime hands it: the size in hand is the new one from the first frame. */
function framesOf(from: Layout, to: Layout): WorldFrame[] {
  const move = sizeMove(), end = moveEndBars(move, START_BARS), frames: WorldFrame[] = [];
  for (let bars = START_BARS; bars < end - NEAR; bars += FRAME_BARS) {
    const there = staged(to, bars);
    frames.push({ ...there, objects: stageMove(asStaged(staged(from, bars)), asStaged(there), moveState(move, START_BARS, bars)).objects as WorldFrame['objects'] });
  }
  return frames;
}
function drawAll(drawer: { draw(pass: PartPass): void }, frame: WorldFrame) {
  const objects = frame.objects.filter((object) => object.part === PART);
  for (const name of GLASS_PASSES) drawer.draw({ name, mirrored: name === 'mirror', shared: { behind: null, mirror: null, light: null }, frame, objects, camera: {} as never } as PartPass);
}
/** The steps between two layouts whose makes differ, both ways. */
const STEPS: readonly (readonly [Layout, Layout])[] = LAYOUTS.flatMap((from) => LAYOUTS.filter((to) => SCULPTURE_BOXES[to] !== SCULPTURE_BOXES[from]).map((to) => [from, to] as const));
const makeOf = (layout: Layout): string => towerKey(towerPieces(stormSculpture(config, layout)));

describe('the tower through a step of size', () => {
  it('two layouts name the sculpture\'s boxes alike where they share a make and apart where they do not', () => {
    for (const one of LAYOUTS) for (const other of LAYOUTS) {
      const a = stormSculpture(config, one).map((object) => object.id), b = stormSculpture(config, other).map((object) => object.id);
      const shared = SCULPTURE_BOXES[one] === SCULPTURE_BOXES[other];
      if (shared) expect(a, `${one} ${other}`).toEqual(b);
      else for (const id of a) expect(b, `${one} ${other}`).not.toContain(id);
      expect(makeOf(one) === makeOf(other), `${one} ${other} boxes`).toBe(shared);
    }
    expect(STEPS.length).toBeGreaterThan(0);
  });

  it('on every frame of the step the sculpture is one make, whole in its own staged boxes: never a box between the two', () => {
    for (const [from, to] of STEPS) {
      const makes = [makeOf(from), makeOf(to)];
      const atRest = new Map([...stormSculpture(config, from), ...stormSculpture(config, to)].map((object) => [object.id, object]));
      let seen = 0;
      for (const frame of framesOf(from, to)) {
        const objects = frame.objects.filter((object) => object.part === PART);
        if (!objects.length) continue;
        seen += 1;
        expect(makes, `${from} to ${to}`).toContain(towerKey(towerPieces(objects)));
        // Every object of the part, not the first make alone: its box is the box it has at rest on its own size.
        for (const object of objects) expect(object.box, `${from} to ${to} ${object.id}`).toEqual(atRest.get(object.id)?.box);
      }
      expect(seen, `${from} to ${to}`).toBeGreaterThan(0);
    }
  });

  it('the drawer makes the size in hand\'s own make in the step\'s first frame, sends it, and makes nothing in any frame after', () => {
    for (const [from, to] of STEPS) {
      dressed.length = 0;
      const drawer = createTowerDrawer({ renderer, config, seed: 1 });
      drawAll(drawer, staged(from, START_BARS - FRAME_BARS));
      const atRest = dressed.length;
      expect(atRest, `${from} to ${to}`).toBe(3);
      const frames = framesOf(from, to);
      expect(frames.length, `${from} to ${to}`).toBeGreaterThan(30);
      drawAll(drawer, frames[0]!);
      const afterFirst = dressed.length;
      expect(afterFirst - atRest, `${from} to ${to} first frame`).toBe(3);
      expect(dressed.slice(atRest).every((one) => one.sent >= 1), `${from} to ${to} sent`).toBe(true);
      for (const frame of frames.slice(1)) drawAll(drawer, frame);
      expect(dressed.length, `${from} to ${to} after the first frame`).toBe(afterFirst);
      // At rest on the new size, and back again: nothing more.
      drawAll(drawer, staged(to, moveEndBars(sizeMove(), START_BARS)));
      for (const frame of framesOf(to, from)) drawAll(drawer, frame);
      drawAll(drawer, staged(from, START_BARS));
      expect(dressed.length, `${from} to ${to} and back`).toBe(afterFirst);
      drawer.dispose();
    }
  });

  it('a frame that hands two makes at once draws the first alone and makes nothing for the pair', () => {
    dressed.length = 0;
    const drawer = createTowerDrawer({ renderer, config, seed: 1 });
    const [from, to] = STEPS[0]!;
    const one = staged(from, START_BARS), other = staged(to, START_BARS);
    drawAll(drawer, one);
    const both = { ...one, objects: [...one.objects, ...other.objects.filter((object) => object.part === PART)] };
    expect(towerKey(towerPieces(both.objects.filter((object) => object.part === PART)))).toBe(makeOf(from));
    drawAll(drawer, both);
    expect(dressed.length).toBe(3);
    drawer.dispose();
  });
});
