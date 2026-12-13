// The fine bubbles inside Tonight's tube (kit/spec/MOTION.md 7.3, Ambient: "Fine bubbles inside the tube: each is born at a
// seeded point, drifts half an hour-step to the right in 1 bar, and fades"; Loop: "The bead, the bubbles and the glow close
// every loop"; Reduced motion: "Bubbles at half count"). A first form: one draw of small soft rounds after the glass.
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
import { MOTION } from '../src/world/shared/motion';
import { TUBE_BUBBLES } from '../src/world/small/settings';
import { createTubeBubblesDrawer, tubeOf, tubeSpeckAt, tubeSpeckCount, tubeSpecks } from '../src/world/small/tube';
import { ribbonHeightAt } from '../src/world/stage';

const config = JSON.parse(readFileSync('config/showcase.json', 'utf8')) as AppConfig;
const B = TUBE_BUBBLES;
const frameOf = (route: string, layout: 'desktop' | 'iphone' = 'desktop', motionBars = 0, reducedMotion = false) => {
  const at = config.sizes[layout];
  const format: WorldFormat = { layout, width: at.width, height: at.height, pixelRatio: 1, tier: 'final', capture: true, diagnostic: null };
  return { ...stageFrame({ address: parseAddress(`/${route}?size=${layout}`, config), format, motionBars, worldMs: Date.parse(config.showcase.moment), place: { id: 'denver-co', ...FIRST_PLACE_AT, utcOffsetMinutes: -360 }, values: null, config }), reducedMotion };
};
const specks = tubeSpecks(config.seed);

describe("the tube's fine bubbles", () => {
  it('read the stage\'s own tube on Tonight and find none on another screen', () => {
    const tube = tubeOf(frameOf('tonight'))!;
    expect(tube).not.toBeNull();
    expect(tube.east).toBeGreaterThan(tube.west); expect(tube.wideM).toBeGreaterThan(0);
    // An hour-step is the mean way between two hours of the row: nine hours on Desktop, eight steps.
    const hours = frameOf('tonight').objects.filter((object) => object.part === B.hours).map((object) => object.at.position[0]);
    expect(hours.length).toBe(9);
    expect(tube.stepM).toBeCloseTo((Math.max(...hours) - Math.min(...hours)) / 8, 9);
    expect(tubeOf(frameOf('now'))).toBeNull();
    expect(tubeOf(frameOf('week'))).toBeNull();
  });

  it('are born at a seeded place, drift half an hour-step east in 1 bar, and come and go', () => {
    expect(B.lifeBars).toBe(1); expect(B.driftSteps).toBe(0.5);
    const tube = tubeOf(frameOf('tonight'))!, life = B.lifeBars / MOTION.loopBars;
    for (const speck of specks.slice(0, 50)) {
      const born = tubeSpeckAt(speck, speck.birth, tube.west, tube.east, tube.stepM), mid = tubeSpeckAt(speck, speck.birth + life / 2, tube.west, tube.east, tube.stepM);
      const last = tubeSpeckAt(speck, speck.birth + life - 1e-9, tube.west, tube.east, tube.stepM);
      // Nothing at its birth and at its end, most at the middle of its life.
      expect(born.light).toBe(0); expect(last.light).toBeLessThan(1e-6); expect(mid.light).toBeGreaterThan(0);
      // East, by half an hour-step over the life, evenly.
      expect(last.x - born.x).toBeCloseTo(tube.stepM * 0.5, 6);
      expect(mid.x - born.x).toBeCloseTo(tube.stepM * 0.25, 6);
      // Within the tube: between its ends, and no further from its line than `inner` of its radius.
      for (const now of [born, mid, last]) { expect(now.x).toBeGreaterThanOrEqual(tube.west); expect(now.x).toBeLessThanOrEqual(tube.east); expect(Math.abs(now.off)).toBeLessThanOrEqual(B.inner); }
      // Its next life is at another place.
      expect(tubeSpeckAt(speck, speck.birth + life, tube.west, tube.east, tube.stepM).x).not.toBeCloseTo(born.x, 6);
    }
  });

  it('close every loop', () => {
    const tube = tubeOf(frameOf('tonight'))!;
    for (const speck of specks.slice(0, 50)) for (const loop of [0, 0.13, 0.5, 0.77]) {
      const now = tubeSpeckAt(speck, loop, tube.west, tube.east, tube.stepM);
      for (const loops of [1, 3]) {
        const again = tubeSpeckAt(speck, loop + loops, tube.west, tube.east, tube.stepM);
        expect(again.x).toBeCloseTo(now.x, 9); expect(again.light).toBeCloseTo(now.light, 9); expect(again.off).toBe(now.off); expect(again.wide).toBe(now.wide);
      }
    }
  });

  it('are mostly small and faint, a few large and bright, by one seed', () => {
    const tube = tubeOf(frameOf('tonight'))!, all = specks.map((speck) => tubeSpeckAt(speck, speck.birth + 0.25, tube.west, tube.east, tube.stepM));
    const small = all.filter((now) => now.wide < (B.sizes[0] + B.sizes[1]) / 2).length;
    expect(small / all.length).toBeGreaterThan(0.7);
    for (const now of all) { expect(now.wide).toBeGreaterThanOrEqual(B.sizes[0]); expect(now.wide).toBeLessThanOrEqual(B.sizes[1]); expect(now.light).toBeLessThanOrEqual(B.light[1]); }
    const sorted = [...all].sort((a, b) => a.wide - b.wide);
    expect(sorted[sorted.length - 1]!.light).toBeGreaterThan(sorted[0]!.light);
  });

  it('are half the count with reduced motion, and never more than the pool', () => {
    expect(B.reducedK).toBe(0.5);
    expect(tubeSpeckCount(60, 1, false)).toBe(60 * B.perWidth);
    expect(tubeSpeckCount(60, 1, true)).toBe(30 * B.perWidth);
    expect(tubeSpeckCount(1e6, 1, false)).toBe(B.most);
  });

  it('are one draw after the glass where a tube stands, nothing where none does, and half as many with reduced motion', () => {
    const asked: number[] = [];
    const renderer = { render: (scene: Scene) => { asked.push(((scene.children[0] as Mesh).geometry as InstancedBufferGeometry).instanceCount); }, autoClear: true } as unknown as WebGLRenderer;
    const drawer = createTubeBubblesDrawer({ renderer, config, seed: config.seed }), told = () => drawer.info!() as { part: string; shown: number; draws: number };
    const passOf = (frame: ReturnType<typeof frameOf>): PartPass => ({ name: B.pass, frame, objects: [], camera: {} as Camera }) as unknown as PartPass;
    expect(drawer.passes).toEqual(['front']);
    // No frame being drawn yet (no light published): nothing.
    drawer.draw(passOf(frameOf('tonight')));
    expect(asked).toEqual([]);
    publishGlass(renderer, {});
    // A frame that holds no tube asks for nothing.
    drawer.draw(passOf(frameOf('now')));
    expect(asked).toEqual([]); expect(told()).toEqual({ part: 'tube-bubbles', shown: 0, draws: 0 });
    // The door makes the program: one ask with no speck in it; met again it asks for nothing.
    expect(drawer.warmBuffers!(renderer, undefined as never, frameOf('now'), 'empty')).toBe(false);
    expect(asked).toEqual([0]);
    expect(drawer.warmBuffers!(renderer, undefined as never, frameOf('now'), 'empty')).toBe(false);
    expect(asked).toEqual([0]);
    // Tonight: one draw, every speck of the tube's count that is not at its birth.
    const tonight = frameOf('tonight', 'desktop', 0.37), tube = tubeOf(tonight)!, count = tubeSpeckCount(tube.east - tube.west, tube.wideM, false);
    drawer.draw(passOf(tonight));
    expect(asked.length).toBe(2); expect(asked[1]).toBeGreaterThan(count * 0.9); expect(asked[1]).toBeLessThanOrEqual(count); expect(told()).toEqual({ part: 'tube-bubbles', shown: asked[1], draws: 1 });
    // Reduced motion: half the count.
    drawer.draw(passOf(frameOf('tonight', 'desktop', 0.37, true)));
    expect(asked[2]).toBeGreaterThan(count * 0.45); expect(asked[2]).toBeLessThanOrEqual(Math.round(count / 2));
    // A tube that has not arrived holds no speck.
    drawer.draw(passOf({ ...tonight, objects: tonight.objects.map((object) => (object.part === B.tube ? { ...object, arrival: { ...(object.arrival ?? {}), glass: 0, opacity: 1 } } : object)) } as typeof tonight));
    expect(asked.length).toBe(3); expect(told()).toMatchObject({ shown: 0, draws: 0 });
    publishGlass(renderer, null);
    drawer.dispose!();
  });

  it('stand on the tube\'s own line, and have no shader text of their own', () => {
    const tonight = frameOf('tonight'), tube = tubeOf(tonight)!;
    // The line the specks ride is the stage's own reader of its pieces.
    const mid = (tube.west + tube.east) / 2;
    expect(Number.isFinite(ribbonHeightAt(tube.pieces, mid))).toBe(true);
    const text = readFileSync('src/world/small/tube.ts', 'utf8');
    // Restated Dec 12, 2026 (the specks' own light by night, ./specks.ts): the fragment text is the pillars' by import, the vertex text the pillars' with one more light (was: both by import as they are).
    expect(text).toContain("import { BUBBLE_FRAG } from '../weather/shaders';");
    expect(text).toContain("import { OWN_SPECK_VERT, nightSpeckLight } from './specks';");
    expect(text).not.toMatch(/gl_Position|gl_FragColor|\/\* glsl \*\//);
    expect(text.match(/new ShaderMaterial\(/g)?.length).toBe(1);
    expect(text.match(/context\.renderer\.render\(/g)?.length).toBe(1);
    expect(readFileSync('src/world/small/index.ts', 'utf8')).toContain('register(TUBE_BUBBLES.part, createTubeBubblesDrawer, (frame) => tubeOf(frame) !== null);');
  });
});
