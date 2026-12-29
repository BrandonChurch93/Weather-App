// TONIGHT'S GLINT AND THE DOOR (src/world/small/index.ts, `createDomeWeatherDrawer`; settings: TONIGHT_GLINT). The star
// of light at an hour's foot is drawn for a part of a loop alone, so a door that walks one frame meets it only where
// that frame has one lit. MEASURED Dec 29, 2026 on a rented Tesla T4 (the lead's log of a first visit): a visit whose
// door and rehearsal met no lit star made the star's two programs in sight at the first arrival at Tonight, "frame 21
// drawn in 1400 ms, programs 57 to 59". Here: the door met at a frame with NO star lit makes the star's programs all
// the same, so a loop of frames after it hands the card no program it has not had.
import { NormalBlending, Vector2, type ShaderMaterial, type WebGLRenderer } from 'three';
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig } from '../src/core/config';
import type { WorldFrame, WorldObject } from '../src/core/frame';
import { MOTION } from '../src/world/shared/motion';
import { stageFrame } from '../src/scenes';
import { cameraOf, type PartDrawer, type PartFactory, type PartPass } from '../src/world';
import { GLASS_OVER_PASS, publishGlass } from '../src/world/glass/dress';
import { registerSmallParts } from '../src/world/small';
import { tonightGlint } from '../src/world/small/motion';
import { TONIGHT_GLINT, TONIGHT_HOURS_PART } from '../src/world/small/settings';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
type Layout = 'desktop' | 'ipad' | 'iphone';
const NIGHT = ['I12', 'I09', 'I06', 'I07', 'I01'] as const;
/** A card that draws nothing and writes down the programs it is handed: a material's two texts, its defines, its side and whether it blends. */
function card() {
  const programs = new Set<string>();
  let draws = 0;
  const renderer = { autoClear: true, getRenderTarget: () => null, render(scene: { children: { material: ShaderMaterial }[] }) { const m = scene.children[0]?.material; if (!m) return; draws += 1; programs.add(`${m.vertexShader}\n${m.fragmentShader}\n${JSON.stringify(m.defines ?? {})}|${m.side}|${m.transparent === false && m.blending === NormalBlending}`); } };
  publishGlass(renderer as unknown as WebGLRenderer, { uRT: { value: new Vector2(800, 600) } });
  return { renderer: renderer as unknown as WebGLRenderer, programs: () => programs.size, draws: () => draws };
}
function staged(layout: Layout, motionBars: number): WorldFrame {
  const size = config.sizes[layout];
  const values = { get: (name: string) => { const hour = /^hour\[(\d+)\]\.icon$/.exec(name); return hour ? { raw: NIGHT[Number(hour[1]) % NIGHT.length]! } : undefined; }, count: () => 0, ids: () => [] };
  return stageFrame({ address: parseAddress('/tonight', config), format: { layout, width: size.width, height: size.height, pixelRatio: size.pixelRatio, tier: 'final', capture: false, diagnostic: null }, motionBars, worldMs: Date.parse(config.showcase.moment), place: { id: 'denver-co', latDeg: 39.7392, lonDeg: -104.9903, heightM: 1609, utcOffsetMinutes: -360 }, values: values as never, config });
}
/** The frame's hours, each with a made code and standing whole. */
const hoursOf = (frame: WorldFrame): WorldObject[] => frame.objects.filter((object) => object.part === TONIGHT_HOURS_PART).map((hour, n): WorldObject => ({ ...hour, values: { ...hour.values, code: NIGHT[n % NIGHT.length]! } }));
const DUSK = { sunDirection: [0.6, 0.2, -0.77], sunAltitudeDeg: 7.5 } as const;
function drawFrame(drawer: PartDrawer, frame: WorldFrame, objects: readonly WorldObject[]): void {
  const camera = cameraOf(frame);
  for (const name of ['mirror', 'glass-back', 'glass', GLASS_OVER_PASS] as const) if (drawer.passes?.includes(name)) drawer.draw({ name, mirrored: name === 'mirror', shared: { behind: null, mirror: null, light: DUSK, near: null }, frame, objects, camera } as unknown as PartPass);
}
function factory(): PartFactory {
  const made = new Map<string, PartFactory>();
  registerSmallParts((name, one) => { made.set(name, one); });
  return made.get(TONIGHT_HOURS_PART)!;
}
/** How many of the hours' stars are lit at `bars`. */
const lit = (hours: readonly WorldObject[], bars: number): number => hours.filter((hour) => typeof hour.values.phase === 'number' && tonightGlint(bars, hour.values.phase, TONIGHT_GLINT.riseBeats, TONIGHT_GLINT.fadeBeats) > 0).length;

describe('Tonight\'s glint and the door', () => {
  for (const layout of ['desktop', 'ipad', 'iphone'] as const) {
    it(`${layout}: the door met at a frame with no star lit makes the star's programs too`, () => {
      const steps = 96, loop = MOTION.loopBars, at = (n: number) => (n / steps) * loop;
      const first = hoursOf(staged(layout, 0));
      for (const hour of first) expect(typeof hour.values.phase).toBe('number');
      // A moment of the loop with no star lit, and one with a star lit: the glint is a part of a loop, so both are there.
      const dark = Array.from({ length: steps }, (_, n) => n).find((n) => lit(first, at(n)) === 0), bright = Array.from({ length: steps }, (_, n) => n).find((n) => lit(first, at(n)) > 0);
      expect(dark, 'a moment with no star lit').toBeDefined();
      expect(bright, 'a moment with a star lit').toBeDefined();

      // WITHOUT THE DOOR the lit star is the first of its programs (what the visit of 57 programs met in sight).
      {
        const { renderer, programs } = card(), drawer = factory()({ renderer, config, seed: 1 } as never);
        const frame = staged(layout, at(dark!));
        drawFrame(drawer, frame, hoursOf(frame));
        const before = programs(), then = staged(layout, at(bright!));
        drawFrame(drawer, then, hoursOf(then));
        expect(programs() - before, 'no door: the lit star brings programs of its own').toBeGreaterThan(0);
        drawer.dispose?.();
      }
      // WITH THE DOOR met at the dark frame: a whole loop after it hands the card no new program.
      const { renderer, programs, draws } = card(), drawer = factory()({ renderer, config, seed: 1 } as never);
      const frame = staged(layout, at(dark!)), doorFrame = { ...frame, objects: hoursOf(frame) };
      let calls = 0;
      while (drawer.warmBuffers!(renderer, layout, doorFrame, 'empty') === true) { calls += 1; if (calls > 5000) throw new Error('the door never says no more'); }
      const after = programs();
      expect(after).toBeGreaterThan(0);
      let most = 0;
      for (let n = 0; n <= steps; n += 1) { const one = staged(layout, at(n)), before = draws(); drawFrame(drawer, one, hoursOf(one)); most = Math.max(most, draws() - before); }
      expect(programs(), 'a loop of frames after the door').toBe(after);
      // And the loop did draw a star: some frame of it draws more than the dark frame does.
      const quiet = draws(); drawFrame(drawer, frame, hoursOf(frame));
      expect(most).toBeGreaterThan(draws() - quiet);
      drawer.dispose?.();
    });
  }
});
