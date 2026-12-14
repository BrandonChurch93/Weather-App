// Q39 (the lead's ruling of Dec 5, 2026, 6:33 PM MT): every frame's pixels are a function of that frame's words
// alone, and no pipeline is made anew through a move or a change of route. The fault: the seam kept the height of the
// sculpture it saw last, made its pipeline for it and drew a frame with no sculpture by it, so loop frame 52 (no
// object of part `glass`) was two pictures, one after a sculpture 0.3708 m high and one after one of 0.37078 m.
// Here the seam itself is run, with a maker that records what each pipeline was made with and what each frame was
// drawn in. On main the seam takes no maker and this file fails. The pixels themselves are read on the built app by
// tests/motion-again.mjs (the keeper's) and lab/glass/route-move.mjs.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { createFramePipeline, fitStartHeightM, madeFor, sculptureOffset } from '../src/world/pipeline';
import { GLASS } from '../src/world/glass/settings';
import { SCULPTURE_HEIGHT_SHARE } from '../src/scenes/rainbow/settings';

const config = JSON.parse(readFileSync('config/showcase.json', 'utf8')) as { world: { sculptureWidthM: number; sculptureLowM: number } };
const W = config.world.sculptureWidthM, LOW = config.world.sculptureLowM;
const format = { layout: 'desktop', pixelRatio: 2, tier: 'final', capture: true, width: 1408, height: 792 };
const sculpture = (heightM: number) => ({ id: 'now.sculpture', part: 'glass', at: { position: [0, LOW + heightM / 2, 0], rotation: [0, 0, 0], scale: [1, 1, 1] }, box: [W, heightM, W * 0.5] });
const frameWith = (objects: object[], more: object = {}) => ({ format: { ...format, ...more }, objects });
const frame52 = frameWith([{ id: 'world.rain', part: 'rain', at: { position: [0, LOW / 2, 0], rotation: [0, 0, 0], scale: [1, 1, 1] }, box: [W, LOW, W] }]);

/** The seam over a maker that draws nothing: each pipeline's options, and for each frame which pipeline drew it. */
function seam() {
  const madeWith: Record<string, unknown>[] = [];
  const drawnIn: number[] = [];
  const leveled: string[] = [];
  const letGo: string[] = [];
  const pipeline = createFramePipeline({ renderer: {}, config, seed: 1 } as never, ((opts: Record<string, unknown>) => {
    const { renderer: _renderer, config: _config, ...own } = opts; madeWith.push(own);
    const mine = madeWith.length - 1;
    return { resize: () => {}, relevel: (level: string, ratio: number) => { leveled.push(`${level} ${ratio}`); }, runFrame: () => { drawnIn.push(mine); }, drawPart: () => {}, info: () => ({ own }), dispose: (last?: boolean) => { letGo.push(`${mine} ${last}`); } };
  }) as never);
  const draw = (frame: object) => { pipeline.run(frame as never, {} as never, []); return { made: madeWith[drawnIn[drawnIn.length - 1]], info: pipeline.info() }; };
  return { draw, madeWith, leveled, letGo, dispose: () => pipeline.dispose(), info: () => pipeline.info() as { made: number; format: string } };
}

describe('a frame is drawn from its own words alone (Q39)', () => {
  it('frame 52, with no sculpture, is drawn in the same pipeline after a sculpture 0.3708 m high and after one of 0.37078 m', () => {
    const one = seam();
    one.draw(frameWith([sculpture(0.3708)]));
    const afterTall = one.draw(frame52);
    one.draw(frameWith([sculpture(0.3707835407407407)]));
    const afterLower = one.draw(frame52);
    expect(afterLower.made).toEqual(afterTall.made);
    expect(afterLower.info).toEqual(afterTall.info);
    // And the same as on a fresh page, where no sculpture was ever drawn.
    const fresh = seam();
    expect(fresh.draw(frame52).made).toEqual(afterTall.made);
    expect(fresh.draw(frame52).info).toEqual(afterTall.info);
  });

  it('one pipeline is made through a move of the sculpture\'s box, a change of route and a size move; a new layout or capture makes one, and a new level or pixel ratio none (fault 149)', () => {
    const one = seam();
    for (const heightM of [0.3708, 0.37079, 0.3707835407407407, 0.35, 0.3708]) one.draw(frameWith([sculpture(heightM)]));
    one.draw(frame52); // the loop's weather change: no sculpture
    one.draw(frameWith([])); // Now to This Week
    one.draw(frameWith([sculpture(0.3708)])); // and back
    one.draw(frameWith([sculpture(0.3708)], { width: 1200, height: 700 })); // a size move within the layout
    expect(one.info().made).toBe(1);
    expect(one.madeWith).toHaveLength(1);
    expect(one.info().format).toBe('desktop|true');
    expect(madeFor(format)).toBe('desktop|true');
    // A step of level, with the pixel ratio its cap leaves the page, keeps the pipeline and hands it both, each
    // frame, before the frame is drawn.
    const stepped = seam();
    for (const [tier, pixelRatio] of [['high', 2], ['medium', 1.5], ['low', 1], ['high', 2]] as const) stepped.draw(frameWith([sculpture(0.3708)], { tier, pixelRatio, capture: false }));
    expect(stepped.info().made).toBe(1);
    expect(stepped.leveled).toEqual(['high 2', 'medium 1.5', 'low 1', 'high 2']);
    expect(one.leveled.every((level) => level === 'high 2')).toBe(true); // a capture's `final` is `high`
    for (const more of [{ layout: 'ipad' }, { capture: false }]) {
      const other = seam();
      other.draw(frameWith([sculpture(0.3708)]));
      other.draw(frameWith([sculpture(0.3708)], more));
      expect(other.info().made).toBe(2);
    }
  });

  it('the height the cloud\'s fit starts from is a named share of the width, the rainbow scene\'s own, never a frame\'s', () => {
    expect(GLASS.fitStartShare).toBe(SCULPTURE_HEIGHT_SHARE);
    expect(fitStartHeightM(config)).toBe(W * SCULPTURE_HEIGHT_SHARE); // the very number the scene stages its box by
    const one = seam();
    one.draw(frameWith([sculpture(0.35)]));
    expect(one.madeWith[0].heightM).toBe(fitStartHeightM(config));
  });

  it('the sculpture\'s place reaches the cloud each frame from the frame\'s own box', () => {
    expect(sculptureOffset(undefined, LOW)).toEqual([0, 0, 0]);
    for (const heightM of [0.3708, 0.3707835407407407, 0.35]) expect(sculptureOffset(sculpture(heightM) as never, LOW)).toEqual([0, 0, 0]);
    const lifted = sculpture(0.3708); lifted.at.position = [0.1, lifted.at.position[1] + 0.05, -0.2];
    const off = sculptureOffset(lifted as never, LOW);
    expect(off[0]).toBe(0.1); expect(off[1]).toBeCloseTo(0.05, 12); expect(off[2]).toBe(-0.2);
  });

  it('a step of layout lets nothing go: the pipeline of each layout met is kept, a step back to one met makes none, and the seam at its end lets each go whole in the order made', () => {
    // LAB (the lead's D1552, road 1, and D1584 term 2). Before, a step let the pipeline before go in two steps (the lead's GO of Dec 7, 2026, 4:08 PM MT, and
    // D1088: all but its materials, and its publish, before the next was made; its materials at the step after), and made one at every step.
    // What stands in its place: NOTHING is let go at a step. A layout or capture not yet met makes its pipeline, kept from then on; the one that was in hand
    // rests. At the seam's end each kept pipeline is let go WHOLE (dispose with no word), in the order made. D1088's order of letting go keeps its meaning
    // INSIDE that one call: the pictures, the targets, the buffers and the publish first, the materials last (the three text pins below).
    const one = seam();
    one.draw(frameWith([sculpture(0.3708)]));
    one.draw(frameWith([sculpture(0.3708)], { layout: 'ipad' }));
    expect(one.letGo).toEqual([]); // the first step: pipeline 0 rests, whole
    one.draw(frameWith([sculpture(0.3708)], { layout: 'iphone' }));
    expect(one.letGo).toEqual([]);
    const back = one.draw(frameWith([sculpture(0.3708)], { layout: 'ipad' })); // a step back to a layout met
    expect(one.letGo).toEqual([]);
    expect(back.made).toBe(one.madeWith[1]); // drawn in the pipeline made for iPad at the first step
    expect(one.madeWith.length).toBe(3); expect(one.info().made).toBe(3); // one a layout met, none for the step back
    one.dispose();
    expect(one.letGo).toEqual(['0 undefined', '1 undefined', '2 undefined']); // the seam's end: each whole, in the order made
    one.dispose();
    expect(one.letGo.length).toBe(3); // and none twice
    const seamText = readFileSync('src/world/pipeline.ts', 'utf8'); const seamOwn = seamText.slice(seamText.indexOf('export function createFramePipeline'), seamText.indexOf('/** Gives the registry'));
    expect(seamOwn).toContain("    dispose() { kept.forEach((one) => one.dispose()); kept.clear(); inner = null; key = ''; },");
    expect(seamOwn.match(/dispose\(/g)?.length).toBe(2); // the seam's own and the one call above: no pipeline is let go anywhere else in the seam
    const source = readFileSync('src/world/pipeline.ts', 'utf8');
    const whole = source.slice(source.indexOf('  function dispose(last?: boolean) {'), source.indexOf('  // What a step of level or a change of weather'));
    expect(whole.slice(0, whole.indexOf('    if (last !== false)'))).toContain('publishGlass(renderer, null);'); // in the first step, before the next pipeline publishes its own
    expect(whole.slice(whole.indexOf('    if (last !== false)'))).toBe('    if (last !== false) ownMats.forEach((m) => m.dispose());\n  }\n'); // the materials alone outlive the step: no target, no picture, no buffer
    expect(whole.slice(0, whole.indexOf('    if (last !== false)'))).toContain('      dimTex.dispose();'); // the dim's one picture goes in the first step with the other pictures (D1088)
  });

  it('the seam keeps no height from one frame to the next, and the pipeline draws by the frame\'s offset', () => {
    const source = readFileSync('src/world/pipeline.ts', 'utf8');
    const seamText = source.slice(source.indexOf('export function createFramePipeline'));
    expect(seamText).not.toMatch(/glassHeightM|\.box\[1\]/);
    expect(seamText.match(/^\s*let \w+/gm)?.map((line) => line.trim())).toEqual(['let inner', 'let key', 'let madeCount']); // LAB (D1552): no pipeline before is held for a second step
    expect(seamText).toContain('  const kept = new Map<string, Pipeline>();'); // what the seam keeps from frame to frame instead: the pipelines themselves, by layout and capture, never a height
    expect(source).toContain('const offset = sculptureOffset(glass, LOW);');
  });
});
