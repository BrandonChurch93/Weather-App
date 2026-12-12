// THE LAND RIDES THE STAGE'S SLAB (src/world/land/index.ts, `rideM`; kit/FAULTS.md 177; kit/spec/MOTION.md 12, Now to
// Map: "The slab rises out of the sea as a rigid whole"). The body is built to the slab's top at rest (fault 176) and is
// placed, in every frame, as far under its place as the frame's slab stands under its own rest: so a body made early in
// the rise, or behind the door, comes out of the sea with the slab and is never whole at its rest height before the
// slab is. At rest nothing is added: the frame's top and the body's are one number.
// The glass is not drawn here: its dress is stood in for by one that keeps the matrix it was drawn with.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';

vi.mock('../src/world/glass/dress', () => ({
  GLASS_PASSES: ['a', 'b', 'c'],
  GLASS_OVER_PASS: 'over-glass',
  dressGlass: () => ({ draw: (pass: { seen: number[] }, model: { elements: number[] }) => { pass.seen.push(model.elements[13]!); return true; }, warmBuffers: () => false, dispose: () => undefined }),
}));

import { parseAddress } from '../src/app/address';
import type { AppConfig, Layout } from '../src/core/config';
import { stageFrame } from '../src/scenes';
import { mapLandGiven } from '../src/scenes/map/land';
import { DENVER_DEG } from '../src/scenes/map/settings';
import { slowThroughLowM } from '../src/world/land/cross';
import { landPart, rideM, type LandGiven } from '../src/world/land/index';
import { LAND_FILES } from '../src/world/land/settings';
import { landTopM } from '../src/world/land/top';
import { readJson } from './helpers';
import { fields, rectangle, ROOT, testLay } from './land-shared';

const lay = testLay(3 / 1540.7, -8, 0.73, 5, [-1.4, 0.9]);
/** The slab's box, where its middle stands at rest, and where it stands under the sea before its rise (the test's own numbers). */
const BOX = [3, 0.04, 2] as const, REST_Y = 0.05, UNDER_Y = -0.4;
const REST_TOP_M = REST_Y + BOX[1] / 2;
/** The shares of the slab's way a frame is read at. */
const SHARES = [0.1, 0.3, 0.5, 0.7, 0.9] as const;
/** The slab at a share of its way: at 1 its own place, to the bit (as the stage hands a slab that has arrived). */
const slabAt = (way: number) => ({ at: { position: [0, way === 1 ? REST_Y : UNDER_Y + (REST_Y - UNDER_Y) * way, 0], scale: [1, 1, 1] }, box: [...BOX] });
const topOf = (slab: ReturnType<typeof slabAt>) => slab.at.position[1]! + (slab.box[1]! * slab.at.scale[1]!) / 2;
/** Where the body stands by the slab's lift: the slab's own, told slowly through the low ground (src/world/land/cross.ts, `slowThroughLowM`). */
const stoodBy = (drawer: { info?: () => unknown }, slab: ReturnType<typeof slabAt>): number => slowThroughLowM(topOf(slab) - REST_TOP_M, (drawer.info!() as { highestM: number }).highestM, REST_TOP_M);
const read = (path: string) => Promise.resolve(new Uint8Array(readFileSync(join(ROOT, 'public', path))));
type Door = { warmBuffers(renderer: unknown, layout: string): boolean | 'wait' | void };
type Drawer = ReturnType<ReturnType<typeof landPart>>;

const tells: NonNullable<LandGiven['layingOf']> = () => ({ key: 'one', lay, fields: { grid: fields.grid, rectangle }, wallM: REST_TOP_M });
const given = (): LandGiven => ({ read, fields: () => ({ grid: fields.grid, rectangle }), laying: () => ({ key: 'one', lay }), first: 'none', layingOf: tells });

/** The door called until nothing is left: the ground read and, the laying told, the country's own body made. */
async function throughTheDoor(drawer: Drawer): Promise<void> {
  const more = (): boolean => { const answer = (drawer as unknown as Door).warmBuffers(null, 'desktop'); return answer === true || answer === 'wait'; };
  for (let calls = 0; more(); calls += 1) {
    if (calls === 0) await drawer.settled!();
    if (calls > 40_000) throw new Error('the door never ended');
  }
}

let bars = 10;
/** One live frame holding `slab`: the lifts the body's dresses were drawn with (none where no body was drawn). */
function frameOn(drawer: Drawer, slab: object): number[] {
  const seen: number[] = [];
  bars += 0.05;
  for (const name of ['a', 'b', 'c']) drawer.draw({ name, objects: [slab], frame: { format: { capture: false, pixelRatio: 1, layout: 'desktop', tier: 'high' }, motionBars: bars }, seen } as never);
  return seen;
}

describe('the land rides the stage\'s slab (fault 177)', () => {
  it('a body made behind the door stands at the slab\'s height at five shares of the rise and of the way back, and at its own at rest', async () => {
    const drawer = landPart(given())({ renderer: null } as never);
    await throughTheDoor(drawer);
    expect((drawer.info!() as { topM: number | null }).topM).toBe(REST_TOP_M);
    // A point of the land, and its top at rest.
    expect(frameOn(drawer, slabAt(1)).every((lift) => lift === 0)).toBe(true);
    let at: readonly [number, number] | null = null;
    for (let x = -1.4; x <= 1.4 && !at; x += 0.05) for (let z = -0.9; z <= 0.9 && !at; z += 0.05) if (landTopM('desktop', x, z) !== null) at = [x, z];
    expect(at).not.toBeNull();
    const restTop = landTopM('desktop', at![0], at![1])!;
    for (const ways of [SHARES, [...SHARES].reverse()]) {
      for (const way of ways) {
        const slab = slabAt(way), lifts = frameOn(drawer, slab);
        expect(lifts.length).toBeGreaterThan(0);
        // The body's lift is the slab's: the frame's slab top less the top the body was built to.
        for (const lift of lifts) expect(lift).toBeCloseTo(stoodBy(drawer, slab), 12);
        expect(lifts[0]!).toBeLessThan(0);
        // The top the body was built to stands with the slab in the frame, not at the rest's height: at the slab's top while all the ground is under.
        if (way <= 0.7) expect(REST_TOP_M + lifts[0]!).toBeCloseTo(topOf(slab), 12);
        // What rides the land rides with it.
        expect(landTopM('desktop', at![0], at![1])! - restTop).toBeCloseTo(lifts[0]!, 12);
      }
      // At rest: nothing is added, to the last bit.
      const rest = frameOn(drawer, slabAt(1));
      expect(rest.length).toBeGreaterThan(0);
      for (const lift of rest) expect(lift).toBe(0);
      expect(landTopM('desktop', at![0], at![1])).toBe(restTop);
    }
    drawer.dispose();
  }, 120_000);

  it('a body made behind the door in the middle of a move stands at the slab\'s height in the frame that first shows it', async () => {
    const drawer = landPart(given())({ renderer: null } as never);
    // Frames of the rise before the body is there: nothing of the land is drawn until the ground is read.
    await drawer.settled?.();
    await throughTheDoor(drawer);
    const slab = slabAt(0.5), lifts = frameOn(drawer, slab);
    expect(lifts.length).toBeGreaterThan(0);
    for (const lift of lifts) expect(REST_TOP_M + lift).toBeCloseTo(topOf(slab), 12);
    expect(topOf(slab)).toBeLessThan(0);
    drawer.dispose();
  }, 120_000);

  it('a body whose making begins in a frame of the rise stands at the slab\'s height in every frame after, and at its own at rest', async () => {
    let ready = false;
    const drawer = landPart({ ...given(), layingOf: (layout) => (ready ? tells(layout) : null) })({ renderer: null } as never);
    // The ground is read ahead (the door, told no laying yet, makes no body), as on Now.
    await throughTheDoor(drawer);
    ready = true;
    const slab = slabAt(0.1);
    let lifts: number[] = [];
    for (let frames = 0; frames < 5000 && lifts.length === 0; frames += 1) lifts = frameOn(drawer, slab);
    expect(lifts.length).toBeGreaterThan(0);
    for (const lift of lifts) expect(REST_TOP_M + lift).toBeCloseTo(topOf(slab), 12);
    for (const way of SHARES) for (const lift of frameOn(drawer, slabAt(way))) expect(lift).toBeCloseTo(stoodBy(drawer, slabAt(way)), 12);
    for (const lift of frameOn(drawer, slabAt(1))) expect(lift).toBe(0);
    drawer.dispose();
  }, 120_000);

  it('at rest nothing is added, by construction: the top the body is built to and the staged slab\'s are one number on every layout, live and in capture', async () => {
    const config = readJson<AppConfig>('config/showcase.json');
    const stage = mapLandGiven(config, { file: read, shipped: async (path: string) => JSON.parse(readFileSync(join(ROOT, path), 'utf8')) as unknown });
    await stage.read(LAND_FILES.sheet);
    for (const layout of ['desktop', 'ipad', 'iphone'] as Layout[]) for (const capture of [false, true]) {
      const size = config.sizes[layout];
      const frame = stageFrame({
        address: parseAddress('/map', config),
        format: { layout, width: size.width, height: size.height, pixelRatio: size.pixelRatio, tier: 'high', capture, diagnostic: null },
        motionBars: 0,
        worldMs: Date.parse(config.showcase.moment),
        place: { id: 'denver-co', latDeg: DENVER_DEG.lat, lonDeg: DENVER_DEG.lon, heightM: 1609, utcOffsetMinutes: -360 },
        config,
        values: null,
      });
      const slab = frame.objects.find((object) => object.id === 'map.slab')!;
      // Not near nothing: nothing.
      expect(rideM(slab, stage.layingOf(layout)!.wallM), `${layout} ${capture ? 'capture' : 'live'}`).toBe(0);
    }
  });
});
