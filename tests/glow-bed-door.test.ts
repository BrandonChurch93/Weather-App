// THE GLOW'S BED'S PROGRAM IS ASKED FOR BEHIND THE SIMPLE PICTURE (src/world/pipeline.ts, `Pipeline.bed`). The bed is
// drawn only by a frame that holds the Map's land, and the land stands only once its picture files are in. MEASURED
// Dec 29, 2026 (software drawing, 390 by 844 at 3, the land's files held back 8 s): the Map's frames tried behind the
// simple picture had no land, and the bed's program was linked by a frame of the Map in sight ("programs 54 to 55");
// with the door, the first Map made none (60 to 60). The door is a visitor's alone: no list of a capture names it.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { visitorWarmPlans, WARM_GLOW_BED, WARM_PIPELINE, warmPlans } from '../src/app/warm';
import { WARM_GLOW_BED as WORLD_GLOW_BED } from '../src/world';

const pipeline = readFileSync(new URL('../src/world/pipeline.ts', import.meta.url), 'utf8');
const world = readFileSync(new URL('../src/world/index.ts', import.meta.url), 'utf8');
const parts = readFileSync(new URL('../parts/PARTS.json', import.meta.url), 'utf8');
const main = readFileSync(new URL('../src/app/main.tsx', import.meta.url), 'utf8');

describe("the glow's bed's own door", () => {
  const registered = ['sky', 'water', 'map-slab', 'map-clouds'];
  const first = [WARM_PIPELINE, 'sky', 'water'];
  const names = (list: readonly { part: string; step?: string }[]): string[] => list.map((item) => (item.step ? `${item.part}:${item.step}` : item.part));

  it('ends the second list of a page whose frames ask for their own, where it is asked for', () => {
    const plans = visitorWarmPlans(registered, first, [], 'ask', ['sky@map', 'map-slab@map'], true);
    expect(plans.cover).toEqual([]);
    expect(names(plans.after)).toEqual(['sky@map:frame', 'map-slab@map:empty', `${WARM_GLOW_BED}:empty`]);
  });
  it('is in no list unless asked for, and in none of the other ways', () => {
    expect(names(visitorWarmPlans(registered, first, [], 'ask', ['sky@map']).after)).toEqual(['sky@map:frame']);
    for (const way of ['doors', 'frame', 'card'] as const) {
      const plans = visitorWarmPlans(registered, first, ['map-slab'], way, ['sky@map'], true);
      expect([...names(plans.cover), ...names(plans.after)].some((name) => name.startsWith(WARM_GLOW_BED))).toBe(false);
    }
  });
  it('is no part of the registry, so no list of a capture or of the cover holds it', () => {
    expect(parts).not.toContain(`"${WARM_GLOW_BED}"`);
    for (const plan of ['whole', 'first', 'live'] as const) {
      const plans = warmPlans(registered, first, plan);
      expect([...plans.cover, ...plans.after].some((item) => item.part === WARM_GLOW_BED)).toBe(false);
    }
  });
  it('has one name in the app and in the world', () => {
    expect(WORLD_GLOW_BED).toBe(WARM_GLOW_BED);
  });
  it("is asked for by a visitor's page alone, while the simple picture stands, and not where the Map's land is the page's own", () => {
    // With the word of src/scenes/map/page.ts no frame of a visitor's page draws the Map's land, so none draws the bed.
    expect(main).toContain("awayParts(), sceneShown && !visitorFrameReady && mapLandWordNow === null)");
    expect(main.split('visitorWarmPlans(').length).toBe(2);
    expect(main.slice(main.indexOf('const plans = visitor && warmPlan'), main.indexOf('visitorWarmPlans(')).trim().endsWith("'first' ?")).toBe(true);
  });
  it("draws no triangle, by the bed's own mesh in the bed's own scene into the bed's own target, and leaves what it found", () => {
    const at = pipeline.indexOf('function bed(): void {');
    const body = pipeline.slice(at, pipeline.indexOf('\n  }\n', at));
    expect(at).toBeGreaterThan(0);
    expect(body).toContain('if (!glow) return;');
    expect(body).toContain('renderer.autoClear = false; bedMesh.geometry = bedGeo;');
    expect(body).toContain('renderer.setRenderTarget(glowRT[0][1]); renderer.render(sBed, cam);');
    expect(body).toContain('finally { bedMesh.geometry = worn; renderer.setRenderTarget(kept); renderer.autoClear = auto; }');
    expect(body).not.toContain('.clear(');
  });
  it("wears a normal beside its position, as the land's geometry does, so the card's key is the frame's", () => {
    const line = pipeline.split('\n').find((one) => one.includes('const bedGeo = '))!;
    expect(line).toContain("bedGeo.setAttribute('position'");
    expect(line).toContain("bedGeo.setAttribute('normal'");
    expect(line).toContain('bedGeo.setDrawRange(0, 0);');
  });
  it('is not among the parts a frame names, so no list of the parts holds it', () => {
    const named = world.slice(world.indexOf('partsOf(frame) {'), world.indexOf('warmPart(part, frame, step) {'));
    expect(named.length).toBeGreaterThan(0);
    expect(named).not.toContain('WARM_GLOW_BED');
    expect(world).toContain("if (part === WARM_GLOW_BED) { pipeline.bed?.(frame); return 'done'; }");
  });
});
