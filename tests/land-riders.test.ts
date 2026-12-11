// WHAT STANDS ON THE LAND GOES BY IT, BUILT OR NOT (src/world/index.ts, `PartDrawer.riding`; the lead's grant of Dec 6, 2026,
// 7:56 PM MT, point 7). The Map's cloud and cells ride the slab: while they were stand-ins the world handed the stand-in
// drawer each object as the land said it was in the frame; now that the land's own drawer builds them, the world hands a
// built drawer its objects the same way. Here the world is run with the passes called in their order by a plain list (no
// pipeline is made), the stand-in drawer and the clouds' drawer are ones that write down what they are handed, and a
// carrier stands in the land's place: it learns its share in its first pass and rides by the stage's own rule (`ridingAt`).
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import type { WorldFrame, WorldObject } from '../src/core/frame';
import { readJson } from './helpers';

const handed = vi.hoisted(() => ({ standIn: [] as { name: string; objects: readonly unknown[] }[], clouds: [] as { kind: string; name: string; objects: readonly unknown[] }[], plain: [] as { objects: readonly unknown[] }[], carrier: [] as { objects: readonly unknown[] }[], listed: new Map<string | null, readonly unknown[]>() }));

vi.mock('../src/world/pipeline', async (original) => {
  const actual = await original<typeof import('../src/world/pipeline')>();
  const order = ['stamp', 'mirror', 'behind', 'glass-back', 'glass', 'front', 'over', 'over-glass'];
  return {
    ...actual,
    createFramePipeline: () => ({
      run(frame: WorldFrame, camera: unknown, drawers: readonly { part: string | null; drawer: { passes?: readonly string[]; draw(pass: unknown): void }; objects: readonly WorldObject[] }[]) {
        for (const one of drawers) handed.listed.set(one.part, one.objects);
        for (const name of order) for (const one of drawers) if (one.objects.length > 0 && (one.drawer.passes ?? ['behind']).includes(name)) one.drawer.draw({ name, mirrored: name === 'mirror', shared: { behind: null, mirror: null, light: null }, frame, objects: one.objects, camera });
      },
      info: () => ({}),
      dispose() {},
    }),
  };
});
vi.mock('../src/world/standin', async (original) => ({
  ...(await original<typeof import('../src/world/standin')>()),
  createStandInDrawer: () => ({ passes: ['behind'], draw(pass: { name: string; objects: readonly unknown[] }) { handed.standIn.push({ name: pass.name, objects: pass.objects }); }, dispose() {} }),
}));
vi.mock('../src/world/land/clouds', async (original) => ({
  ...(await original<typeof import('../src/world/land/clouds')>()),
  mapCloudPart: (kind: string) => () => ({ passes: ['glass-back', 'over-glass'], draw(pass: { name: string; objects: readonly unknown[] }) { handed.clouds.push({ kind, name: pass.name, objects: pass.objects }); }, dispose() {} }),
}));

const config = readJson<AppConfig>('config/showcase.json');
const renderer = { info: { reset() {}, render: { calls: 0, triangles: 0 } } };

describe('what stands on the land goes by it, built or not', () => {
  let map: WorldFrame, cloud: WorldObject, cell: WorldObject, box: WorldObject, plain: WorldObject, carrier: WorldObject;
  let draw: (frame: WorldFrame) => void;
  let ridingAt: (object: WorldObject, share: number) => WorldObject;
  let standInHere: (object: WorldObject) => number;
  let share = 1;
  const UNBUILT = 'zz-no-drawer';

  beforeAll(async () => {
    const world = await import('../src/world/index');
    const { stageFrame } = await import('../src/scenes');
    const { DENVER_DEG, RIDES_THE_SLAB } = await import('../src/scenes/map/settings');
    ({ ridingAt } = await import('../src/scenes/map/land'));
    ({ standInHere } = await import('../src/world/standin'));
    const size = config.sizes.desktop;
    const staged = stageFrame({
      address: parseAddress('/map', config),
      format: { layout: 'desktop', width: size.width, height: size.height, pixelRatio: size.pixelRatio, tier: 'high', capture: false, diagnostic: null },
      motionBars: 0, worldMs: Date.parse(config.showcase.moment),
      place: { id: 'denver-co', latDeg: DENVER_DEG.lat, lonDeg: DENVER_DEG.lon, heightM: 1609, utcOffsetMinutes: -360 },
      config, values: null,
    });
    cloud = staged.objects.find((object) => object.id === 'map.cloud.denver')!;
    // A cell stands only where the day's values hold a storm; one is made of the cloud's box under the cells' part, and a
    // box of a part with no drawer in the cloud's place, as a stand-in that rides.
    cell = { ...cloud, id: 'map.cell.0', part: 'storm-cells' };
    box = { ...cloud, id: 'map.box.0', part: UNBUILT };
    expect(RIDES_THE_SLAB.parts).toEqual(['map-clouds', 'storm-cells', 'map-cloud-banks']);
    expect(world.builtParts()).toEqual(expect.arrayContaining(['map-clouds', 'storm-cells']));
    expect(world.builtParts()).not.toContain(UNBUILT);
    // The carrier, in the land's place: its share is learned in its first pass (`mirror`), and what rides it goes by the
    // stage's rule; the box of no drawer rides it as a cloud would.
    let learned = 1;
    world.registerPart('zz-carrier', () => ({
      passes: ['mirror'],
      draw(pass) { learned = share; handed.carrier.push({ objects: pass.objects }); },
      riding: (object) => (object.part !== UNBUILT ? ridingAt(object, learned) : learned >= 1 ? object : { ...ridingAt({ ...object, part: 'map-clouds' }, learned), part: UNBUILT }),
      dispose() {},
    }));
    // The frame holds the riders and the carrier alone; the list here calls a drawer only where it has an object (the world's other drawers want a renderer).
    // A built part that neither carries nor rides.
    world.registerPart('zz-plain', () => ({ passes: ['behind'], draw(pass) { handed.plain.push({ objects: pass.objects }); }, dispose() {} }));
    plain = { ...cloud, id: 'plain', part: 'zz-plain' };
    carrier = { ...cloud, id: 'carrier', part: 'zz-carrier' };
    map = { ...staged, objects: [cloud, cell, box, plain, carrier] };
    const one = world.createWorld({ renderer: renderer as never, config, seed: 1 });
    draw = (frame) => { handed.standIn.length = 0; handed.clouds.length = 0; handed.plain.length = 0; handed.carrier.length = 0; one.draw(frame); };
  });

  const got = (kind: string, name: string): readonly WorldObject[] => handed.clouds.find((one) => one.kind === kind && one.name === name)!.objects as readonly WorldObject[];

  it('with the land whole a built rider is handed its object as staged, the very one', () => {
    share = 1;
    draw(map);
    for (const name of ['glass-back', 'over-glass']) {
      expect(got('cloud', name)).toEqual([cloud]);
      expect(got('cloud', name)[0]).toBe(cloud);
      expect(got('cell', name)[0]).toBe(cell);
    }
  });

  it('a built rider rises late with the land: nothing of it while the land at its place is under the water, then forming, by the stage\'s rule, in each of its passes', async () => {
    const { RIDERS_FROM_SHARE } = await import('../src/scenes/map/settings');
    let before = 0;
    for (const at of [0, 0.3, RIDERS_FROM_SHARE, 0.7, 0.85, 0.99, 1]) {
      share = at;
      draw(map);
      for (const name of ['glass-back', 'over-glass']) {
        const [one] = got('cloud', name), [two] = got('cell', name);
        expect(one, `${name} at ${at}`).toEqual(ridingAt(cloud, at));
        expect(two, `${name} at ${at}`).toEqual(ridingAt(cell, at));
      }
      const here = standInHere(got('cloud', 'over-glass')[0]!);
      if (at <= RIDERS_FROM_SHARE) expect(here, `at ${at}`).toBe(0);
      else expect(here, `at ${at}`).toBeGreaterThan(0);
      expect(here, `at ${at}`).toBeGreaterThanOrEqual(before);
      before = here;
    }
    expect(before).toBe(standInHere(cloud));
  });

  it('the frame a stand-in is handed does not change: once, in `behind`, its objects by the same rule', () => {
    for (const at of [0, 0.7, 1]) {
      share = at;
      draw(map);
      expect(handed.standIn.length, `at ${at}`).toBe(1);
      expect(handed.standIn[0]!.name).toBe('behind');
      expect(handed.standIn[0]!.objects.length).toBe(1);
      const want = at >= 1 ? box : { ...ridingAt({ ...box, part: 'map-clouds' }, at), part: UNBUILT };
      expect(handed.standIn[0]!.objects[0]).toEqual(want);
      if (at >= 1) expect(handed.standIn[0]!.objects[0]).toBe(box);
    }
  });

  it('a part that does not ride is handed the very list of the frame, and the carrier its own object as staged, at every share', () => {
    for (const at of [0, 0.7, 1]) {
      share = at;
      draw(map);
      expect(handed.plain.length, `at ${at}`).toBe(1);
      expect(handed.plain[0]!.objects).toBe(handed.listed.get('zz-plain'));
      expect(handed.plain[0]!.objects[0]).toBe(plain);
      expect(handed.carrier.length).toBe(1);
      expect(handed.carrier[0]!.objects[0]).toBe(carrier);
    }
  });
});
