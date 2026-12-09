// A MOVE LEAVES NO MORE DRESSES THAN IT FOUND, AND UNMAKES NO PROGRAM (the lead's word of Dec 8, 2026, 7:00 PM MT).
// MEASURED on a live page of the tree that day, one move from clear night to partly cloudy night: 137 programs linked
// inside the move (the stars' one-body dress let go before its successor stood, twice a frame through the last
// quarter) and 951 buffers grown to 4,099 (a dress kept for good for every size the mover handed). Held here: a dress
// not drawn for two frames is let go; the first dress made for a program never is.
import type { WebGLRenderer } from 'three';
import { beforeEach, describe, expect, it, vi } from 'vitest';

type Opts = import('../src/world/glass/dress').GlassDressOptions;
// A dress that writes down what it was made with and whether it was let go.
const made: { opts: Opts; gone: boolean }[] = [];
vi.mock('../src/world/glass/dress', async (original) => {
  const real = await original<typeof import('../src/world/glass/dress')>();
  return {
    ...real,
    dressGlass: (_renderer: unknown, _mesh: unknown, opts: Opts) => {
      const one = { opts, gone: false };
      made.push(one);
      return { draw: () => true, inner() {}, rimTimes() {}, arrival() {}, milkLight() {}, fireLight() {}, warmBuffers: () => false, dispose() { one.gone = true; } };
    },
  };
});

import { loadConfig } from '../src/core/config';
import type { WorldObject } from '../src/core/frame';
import type { PartPass } from '../src/world';
import { GLASS_PASSES } from '../src/world/glass/dress';
import { programName } from '../src/world/small/door';
import { createNightDrawer } from '../src/world/small/night';
import { staged } from './camera-shared';

const config = loadConfig(), renderer = {} as unknown as WebGLRenderer;
const alive = (): typeof made => made.filter((dress) => !dress.gone);
/** A night part's drawer on the frame its kind stages, and a call that draws the frame's three glass passes over the part's objects as `change` hands them. */
function drawer(part: string, kind: string): { kept: () => number; frame: (change: (object: WorldObject, index: number) => object) => number } {
  const frame = staged(`/now?kind=${kind}`, 'desktop'), one = createNightDrawer(part)({ renderer, config, seed: 1 });
  return {
    kept: () => (one.info!() as { dresses: number }).dresses,
    frame: (change) => {
      const objects = frame.objects.filter((object) => object.part === part).map((object, index) => change(object as WorldObject, index) as WorldObject);
      for (const name of GLASS_PASSES) one.draw({ name, mirrored: name === 'mirror', shared: { behind: null, mirror: null, light: null }, frame, objects, camera: {} as never } as unknown as PartPass);
      return objects.length;
    },
  };
}
const sized = (scale: number) => (object: WorldObject): object => ({ ...object, at: { ...object.at, scale: object.at.scale.map((v) => v * scale) } });
const thinned = (here: number) => (object: WorldObject): object => ({ ...object, arrival: { way: 'cloud', share: 0.5, vapour: 1, glass: 1, opacity: here, weatherBorn: true } });
const shifted = (shift: number) => (object: WorldObject, index: number): object => ({ ...object, at: { ...object.at, position: [object.at.position[0] + shift * index, object.at.position[1], object.at.position[2]] } });

describe('the small things: a night part lets go the dresses a move made', () => {
  beforeEach(() => { made.length = 0; });

  it('a body settling, a new size a frame: a dress a frame, and two frames on only the first is left', () => {
    const part = drawer('partly-cloudy-night-crescent', 'partly_cloudy_night');
    expect(part.frame(sized(1))).toBe(1);
    expect([made.length, alive().length, part.kept()]).toEqual([1, 1, 1]);
    for (let step = 1; step <= 60; step += 1) {
      part.frame(sized(1 + step / 1000));
      // Alive: the first (its program's), this frame's and the last frame's.
      expect([made.length, alive().length], `step ${step}`).toEqual([step + 1, Math.min(step + 1, 3)]);
    }
    part.frame(sized(1));
    part.frame(sized(1));
    expect([made.length, alive().length, part.kept(), made[0]!.gone]).toEqual([61, 1, 1, false]);
  });
  it('ten moves in a row leave what the first left, and every program that was made still has a dress', () => {
    const part = drawer('clear-night-crescent', 'clear_night');
    part.frame(sized(1));
    const after: number[][] = [];
    for (let move = 0; move < 10; move += 1) {
      // Out: thinner a frame. In again: a new size a frame, then at rest.
      for (let step = 1; step <= 20; step += 1) part.frame(thinned(1 - step / 21));
      for (let step = 20; step >= 1; step -= 1) part.frame(sized(1 + step / 1000));
      part.frame(sized(1));
      part.frame(sized(1));
      after.push([alive().length, part.kept()]);
    }
    expect(after.every((row) => row[0] === after[0]![0] && row[1] === after[0]![1]), JSON.stringify(after)).toBe(true);
    expect(after[0]![0]).toBeLessThanOrEqual(4);
    const names = (list: typeof made): string[] => [...new Set(list.map((dress) => programName({ opts: dress.opts, pieced: false })))].sort();
    expect(names(alive())).toEqual(names(made));
  });
  it('the stars of a part, whole and moving, are one body a frame: none is let go before the next stands, and none is left behind', () => {
    const part = drawer('partly-cloudy-night-small-stars', 'partly_cloudy_night');
    expect(part.frame(shifted(0))).toBeGreaterThan(1);
    expect([made.length, alive().length, part.kept()]).toEqual([1, 1, 1]);
    for (let step = 1; step <= 20; step += 1) {
      part.frame(shifted(step / 1000));
      expect([made.length, alive().length], `step ${step}`).toEqual([step + 1, Math.min(step + 1, 3)]);
    }
    part.frame(shifted(0));
    part.frame(shifted(0));
    expect([made.length, alive().length, part.kept(), made[0]!.gone]).toEqual([21, 1, 1, false]);
  });
});
