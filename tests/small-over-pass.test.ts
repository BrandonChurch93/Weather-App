// THE ICON BOXES REACH THE PASS AFTER THE PANELS THROUGH THE WORLD ITSELF (kit/FAULTS.md 303; the lead's ruling of
// Dec 8, 2026, 9:43 PM MT). The boxes' drawer is in that pass only in a frame whose `glass` pass found a box on a panel
// (`boxPasses`: a frame with none pays no copy of the scene), so its `passes` is read anew at every pass, as the pipeline
// reads it (src/world/pipeline.ts, `inPass`). MEASURED Dec 8, 2026 on Desktop and iPad Search, frame 240: the world handed
// the pipeline a wrapper that kept the word the drawer said when the wrapper was made (`['glass']`), the later pass never
// called the drawer, and no row of the list had its icon. Here the world is built whole with the boxes' own drawer and the
// glass's real dress on a card that draws nothing; the pipeline is a plain list that reads `passes` at each pass in its order.
import { Vector2, type WebGLRenderer } from 'three';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import type { WorldFrame } from '../src/core/frame';
import { readJson } from './helpers';

const called = vi.hoisted(() => ({ passes: [] as string[], part: '' }));

vi.mock('../src/world/pipeline', async (original) => {
  const actual = await original<typeof import('../src/world/pipeline')>();
  const order = ['stamp', 'mirror', 'behind', 'glass-back', 'glass', 'front', 'over', 'over-glass'];
  return {
    ...actual,
    createFramePipeline: () => ({
      run(frame: WorldFrame, camera: unknown, drawers: readonly { part: string | null; drawer: { passes?: readonly string[]; draw(pass: unknown): void } }[]) {
        // The boxes' drawer alone (the world's other drawers want a renderer), asked for its passes at each pass, never once for the frame.
        for (const name of order) for (const one of drawers) if (one.part === called.part && (one.drawer.passes ?? ['behind']).includes(name)) {
          called.passes.push(name);
          one.drawer.draw({ name, mirrored: name === 'mirror', shared: { behind: null, mirror: null, light: { sunDirection: [0.6, 0.2, -0.77], sunAltitudeDeg: 7.5 }, near: null }, frame, objects: [], camera });
        }
      },
      info: () => ({}),
      dispose() {},
    }),
  };
});

const config = readJson<AppConfig>('config/showcase.json');

describe('the icon boxes in the pass after the panels, through the world (kit/FAULTS.md 303)', () => {
  let draw: (frame: WorldFrame) => string[];
  let now: WorldFrame;
  let over: string;
  const icon = (id: string, code: string, panel?: string) => ({ id, rect: { x: 100, y: 100, width: 30, height: 30 }, code, state: 'rest', phase: 1, ...(panel === undefined ? {} : { panel }) });

  beforeAll(async () => {
    const world = await import('../src/world/index');
    const { stageFrame } = await import('../src/scenes');
    const { GLASS_OVER_PASS, publishGlass } = await import('../src/world/glass/dress');
    const { ICON_BOX_PART } = await import('../src/world/small/settings');
    over = GLASS_OVER_PASS; called.part = ICON_BOX_PART;
    expect(world.builtParts()).toContain(ICON_BOX_PART);
    // A card that draws nothing: the glass's real dress is made on it and its draws go nowhere.
    const renderer = { autoClear: true, info: { reset() {}, render: { calls: 0, triangles: 0 } }, render() {} } as unknown as WebGLRenderer;
    publishGlass(renderer, { uRT: { value: new Vector2(800, 600) } });
    const size = config.sizes.desktop;
    now = stageFrame({
      address: parseAddress('/', config),
      format: { layout: 'desktop', width: size.width, height: size.height, pixelRatio: size.pixelRatio, tier: 'final', capture: true, diagnostic: null },
      motionBars: 0, worldMs: Date.parse(config.showcase.moment),
      place: { id: 'denver-co', latDeg: 39.7392, lonDeg: -104.9903, heightM: 1609, utcOffsetMinutes: -360 },
      config, values: null,
    });
    const one = world.createWorld({ renderer, config, seed: 1 });
    draw = (frame) => { called.passes.length = 0; one.draw(frame); return [...called.passes]; };
  });

  it('a frame with a box on a panel: the drawer is called in `glass` and then in the pass after the panels', () => {
    const frame = { ...now, icons: [icon('reading', 'wind'), icon('row', 'I07', 'search-list')] } as WorldFrame;
    expect(draw(frame)).toEqual(['glass', over]);
  });

  it('a frame with no box on a panel: `glass` alone, also right after a frame that had one, and the later pass comes back with the next that has', () => {
    const plain = { ...now, icons: [icon('reading', 'wind')] } as WorldFrame, panel = { ...now, icons: [icon('reading', 'wind'), icon('row', 'I07', 'search-list')] } as WorldFrame;
    expect(draw(plain)).toEqual(['glass']);
    expect(draw(panel)).toEqual(['glass', over]);
    expect(draw(plain)).toEqual(['glass']);
    expect(draw(panel)).toEqual(['glass', over]);
  });
});
