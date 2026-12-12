// THE DOOR BY NAME (src/world/index.ts, `World.partsOf`, `World.warmPart`, WARM_PIPELINE; the lead's order of Dec 7, 2026,
// 3:38 AM MT, the line agreed with the frame's builder at 3:45 AM MT). Behind the preloader the frame's driver asks which
// parts an address draws in its first frame BEFORE a frame is drawn, then meets ONE NAMED part a call: `'more'`, `'wait'`
// (more is left and no work was done: yield a frame) or `'done'`. The pipeline's own door has the name `'pipeline'` and
// is first. Held on the world's half: the pipeline is one that counts its calls, the parts are plain drawers.
import { readFileSync } from 'node:fs';
import { beforeAll, describe, expect, it, vi } from 'vitest';
import type { AppConfig } from '../src/core/config';
import type { WorldFrame } from '../src/core/frame';
import { readJson } from './helpers';

const seen = vi.hoisted(() => ({ made: 0, warm: [] as string[], runs: 0, left: 2, doors: [] as { part: string; layout: string; frame: unknown; step?: string }[], factories: [] as string[], targets: [] as unknown[], own: { name: 'a target of the pipeline\'s own, bound while a part\'s door is met' } }));

vi.mock('../src/world/pipeline', async (original) => ({
  ...(await original<typeof import('../src/world/pipeline')>()),
  createFramePipeline: () => {
    seen.made += 1;
    // The pipeline's door: "more" while a program is left to link, as the built one answers (FramePipeline.warm).
    return { run() { seen.runs += 1; }, warm(frame: WorldFrame) { seen.warm.push(frame.format.layout); seen.left -= 1; return seen.left > 0; }, doorTarget: () => seen.own, info: () => ({}), dispose() {} };
  },
}));
vi.mock('../src/world/standin', async (original) => ({
  ...(await original<typeof import('../src/world/standin')>()),
  createStandInDrawer: () => ({ passes: ['behind'], draw() {}, dispose() {} }),
}));

const config = readJson<AppConfig>('config/showcase.json');
const bound = { name: 'the target bound at the call' };
// The canvas has the iPad's shape: with no frame drawn yet the layout in hand is the nearest to it.
const renderer = { domElement: { width: config.sizes.ipad.width, height: config.sizes.ipad.height }, info: { reset() {}, render: { calls: 0, triangles: 0 } }, getRenderTarget: () => bound, setRenderTarget(target: unknown) { seen.targets.push(target); } };
const info = (world: { info(): object }) => world.info() as { warmReady: boolean; warmed: string[]; warmLeft: number };
const frameOf = (layout: string, parts: readonly string[]): WorldFrame => ({ format: { layout }, objects: parts.map((part, i) => ({ id: `o${i}`, part })) }) as unknown as WorldFrame;

describe('the door by name', () => {
  let world: typeof import('../src/world/index');
  const answers: Record<string, (boolean | 'wait' | void)[]> = { 'zz-sliced': [true, 'wait', 'wait', false], 'zz-door': [] };

  beforeAll(async () => {
    world = await import('../src/world/index');
    for (const part of ['zz-door', 'zz-sliced']) world.registerPart(part, () => {
      seen.factories.push(part);
      return { draw() {}, dispose() {}, warmBuffers(_renderer, layout, frame, step) { seen.doors.push({ part, layout, frame, step }); return answers[part].shift(); } };
    });
    world.registerPart('zz-plain', () => { seen.factories.push('zz-plain'); return { draw() {}, dispose() {} }; });
    // A part that draws with no object of its own says by the frame alone whether it draws.
    world.registerPart('zz-boxes', () => { seen.factories.push('zz-boxes'); return { draw() {}, dispose() {} }; }, (frame) => frame.format.layout === 'ipad');
  });

  it('names the pipeline first, then the frame\'s own parts in the registry\'s order, then those that draw with no object, and makes nothing', () => {
    const one = world.createWorld({ renderer: renderer as never, config, seed: 1 });
    const made = seen.made;
    // The vapour's `pillar-wisp` says yes on every frame (src/world/vapour/parts.ts: made at every page's door), so every list names it, in the registry's order.
    expect(one.partsOf(frameOf('ipad', ['zz-plain', 'no-drawer', 'zz-door', 'zz-plain']))).toEqual([world.WARM_PIPELINE, 'zz-door', 'zz-plain', 'pillar-wisp', 'zz-boxes']);
    expect(one.partsOf(frameOf('desktop', ['zz-sliced']))).toEqual(['pipeline', 'zz-sliced', 'pillar-wisp']);
    expect(one.partsOf(frameOf('desktop', []))).toEqual(['pipeline', 'pillar-wisp']);
    expect(seen.factories).toEqual([]);
    expect(seen.warm).toEqual([]);
    expect(seen.made).toBe(made);
    expect(info(one).warmReady).toBe(false);
    // The stand-in drawer alone has no pipeline and nothing to warm: no name, and every name is done at once.
    const plain = world.createWorld({ renderer: renderer as never, config, seed: 1, drawer: 'stand-ins' } as never);
    expect(plain.partsOf(frameOf('ipad', ['zz-door']))).toEqual([]);
    expect(plain.warmPart('zz-door', frameOf('ipad', ['zz-door']))).toBe('done');
    expect(seen.factories).toEqual([]);
  });

  it('meets the named part alone: the pipeline\'s door with no frame drawn, a part\'s door with the layout and the frame, the bound target put back', () => {
    const one = world.createWorld({ renderer: renderer as never, config, seed: 1 });
    const frame = frameOf('ipad', ['zz-door', 'zz-sliced', 'zz-plain']);
    seen.left = 2; seen.warm.length = 0; seen.runs = 0; seen.targets.length = 0;
    expect(one.warmPart('pipeline', frame)).toBe('more');
    expect(info(one).warmReady).toBe(false);
    expect(one.warmPart('pipeline', frame, 'empty')).toBe('done');
    expect(info(one).warmReady).toBe(true);
    expect(seen.warm).toEqual(['ipad', 'ipad']);
    expect(seen.runs).toBe(0); // no frame was drawn
    expect(seen.factories).toEqual([]); // and no part was met
    expect(one.warmPart('zz-door', frame)).toBe('done');
    expect(seen.factories).toEqual(['zz-door']);
    expect(seen.doors).toEqual([{ part: 'zz-door', layout: 'ipad', frame, step: undefined }]);
    expect(seen.doors[0].frame).toBe(frame);
    // "more" and "wait" are the door's own answers; a call that waits did no work and a later call goes on.
    expect(['a', 'b', 'c', 'd'].map(() => one.warmPart('zz-sliced', frame))).toEqual(['more', 'wait', 'wait', 'done']);
    expect(seen.factories).toEqual(['zz-door', 'zz-sliced']);
    expect(seen.doors.map((door) => door.part)).toEqual(['zz-door', 'zz-sliced', 'zz-sliced', 'zz-sliced', 'zz-sliced']);
    // A drawer with no door and a name nobody registered are done at once; the unknown name is no part met.
    expect(one.warmPart('zz-plain', frame)).toBe('done');
    expect(one.warmPart('nobody', frame)).toBe('done');
    expect(info(one).warmed).toEqual(['zz-door', 'zz-sliced']);
    // The step is handed on to the door as its fourth word: 'empty' behind the cover, 'fill' after it. A door that does not split its work finds nothing left at 'fill'.
    const calls = seen.doors.length;
    expect(one.warmPart('zz-door', frame, 'fill')).toBe('done');
    expect(seen.doors.slice(calls)).toEqual([{ part: 'zz-door', layout: 'ipad', frame, step: 'fill' }]);
    expect(one.warmPart('zz-door', frame, 'empty')).toBe('done');
    expect(seen.doors[calls + 1].step).toBe('empty');
    // The pipeline's own door makes all it has at 'empty': 'fill' is done at once and nothing of it is asked.
    const asked = seen.warm.length;
    expect(one.warmPart('pipeline', frame, 'fill')).toBe('done');
    expect(seen.warm.length).toBe(asked);
    expect(info(one).warmed).toEqual(['zz-door', 'zz-sliced']);
    // Every call put back what was bound when it came.
    expect(seen.targets.length).toBeGreaterThan(0);
    expect(seen.targets[seen.targets.length - 1]).toBe(bound);
    for (const target of seen.targets) expect([bound, seen.own]).toContain(target);
    // A part's door is met with the pipeline's own target bound (a program is linked for the output's colour space: the frame's, not the canvas's); the pipeline's own door binds what it needs itself.
    seen.targets.length = 0; one.warmPart('zz-door', frame, 'fill');
    expect(seen.targets).toEqual([seen.own, bound]);
    seen.targets.length = 0; one.warmPart('pipeline', frame);
    expect(seen.targets).toEqual([bound]);
    // A part met by name is met for `warmBuffers(layout)` too, which still meets the next part and counts.
    const left = info(one).warmLeft;
    expect(left).toBe(world.builtParts().length - 3);
    expect(one.warmBuffers('ipad')).toBe(left - 1);
    expect(info(one).warmed.slice(0, 2)).toEqual(['zz-door', 'zz-sliced']);
    // Another layout: the pipeline's door is asked again before the readout says ready.
    seen.left = 1;
    expect(one.warmBuffers('iphone')).toBe(world.builtParts().length - 1);
    expect(info(one).warmReady).toBe(false);
    expect(one.warmPart('pipeline', frameOf('iphone', []))).toBe('done');
    expect(info(one).warmReady).toBe(true);
  });

  it('the target a part\'s door is met with is the frame\'s first draw\'s own, and every pass draws into one of the same making (A)', () => {
    const src = readFileSync('src/world/pipeline.ts', 'utf8');
    // The card's key of a program holds the output's colour space and tone mapping, read from the target bound (three's
    // WebGLPrograms): the canvas gives another key than a target of the pipeline's, so a door met with the canvas bound
    // links a program the frame never uses. Were the two to part again, the first frame links every door's text twice.
    const door = /\bdoorTarget: (rt[A-Za-z]+)\b/.exec(src)?.[1];
    const calls = [...src.matchAll(/\bcall\('([a-z-]+)', (rt[A-Za-z]+),/g)].map((m) => ({ pass: m[1], target: m[2] }));
    expect(calls.length).toBeGreaterThanOrEqual(8);
    expect(door).toBe(calls[0].target); // the first pass a frame draws
    expect(calls[0].pass).toBe('stamp');
    // One maker for every target a pass draws into.
    const made = new Set([...src.matchAll(/\b(rt[A-Za-z]+) = mkRT\(/g)].map((m) => m[1]));
    for (const { target } of calls) expect(made, target).toContain(target);
    // And the world's door by name binds it before the part is met (index.ts), where the frame's pipeline hands it.
    expect(src).toContain('    doorTarget: (frame) => stand(frame.format).doorTarget ?? null,');
    expect(readFileSync('src/world/index.ts', 'utf8')).toContain('const into = pipeline.doorTarget?.(frame); if (into) renderer.setRenderTarget(into);\n        const now = warmNext(renderer, [part], drawerOf, one, hand, frame, step);');
  });

  it('the pipeline\'s own door stands the pipeline with no frame drawn and links one program a call by a draw of no triangle, the bound target and the clear put back', () => {
    const src = readFileSync('src/world/pipeline.ts', 'utf8');
    // The frame's pipeline: the same standing (make, level, size) for the door and for a frame; the door draws no frame.
    // The door is handed the frame's kind; the call that stood the pipeline answers "more" and draws nothing else (the lead's ruling of Dec 7, 2026, 7:52 PM MT).
    expect(src).toContain('    warm: (frame) => { const before = madeCount, now = stand(frame.format); return madeCount > before || now.warm?.(frame.air.kind ?? undefined) === true; },');
    // The kind's define is set before a program is linked, so a kind that takes the flash links none again in the first drawn frame.
    expect(src).toContain('  function warm(kind?: string): boolean {\n    setVapourProgram([glassMat, halfMarchMat, halfKeyMat, glassMirrorMat, vapMat], { kind });\n');
    expect(src).toContain('      const now = stand(frame.format);\n      running.set(context.renderer, now);');
    const at = src.indexOf('  function warm(kind?: string): boolean {'), body = src.slice(at, src.indexOf('  return { render, runFrame, drawPart, resize, relevel, warm, doorTarget: rtRings, dispose, info, slotList };'));
    expect(at).toBeGreaterThan(0);
    expect(src.slice(at - 600, at)).toContain('warmGeo.setDrawRange(0, 0);'); // no triangle is drawn
    expect(body).toContain('publishGlass(renderer, glassU);'); // a dress made behind the preloader finds the glass\'s uniforms
    // Every material the pipeline makes by `mat` (but the raw view\'s, a diagnostic\'s alone), the strike\'s channel\'s, then the panorama by its own draw.
    expect(src).toContain('ownMats.push(m); return m; };');
    expect(body).toContain('const list: THREE.Material[] = ownMats.filter((m) => m !== rawMat);');
    expect(body).toContain('bolt.scene.traverse(');
    expect(body).toContain('if (warmAt > list.length) pano.draw(renderer, envU, undefined, warmAt - list.length);');
    // The last pass\'s program is linked into what was bound at the call (the frame links it for that target\'s colour space): every other into a target of ours.
    // A material that samples the rings' stamp is drawn into another target of the same make: the card refuses a draw into the texture it reads and links nothing (fault 295).
    // The outline's material (the pass after the last, src/world/light/post.ts POST_SOFT_FRAG) is drawn to the same target as the last pass's, so it is linked as the last pass's is.
    expect(body).toContain('if (warmMesh.material !== postMat && warmMesh.material !== softMat) renderer.setRenderTarget(warmMesh.material.uniforms.uRings ? rtBehind : rtRings); renderer.render(warmScene, cam);');
    expect(body).toContain('renderer.autoClear = false; warmAt += 1;');
    expect(body).toContain('finally { renderer.setRenderTarget(kept); renderer.autoClear = auto; }');
    expect(body).toContain('return warmAt < list.length + PANORAMA_DOOR_SCENES;');
  });

  it('hands the card every held mesh, the finest too, by a draw of no triangle each, and gives the range back (fault 181)', () => {
    const src = readFileSync('src/world/pipeline.ts', 'utf8');
    const at = src.indexOf('    const kept = renderer.getRenderTarget(), unseen = new THREE.Scene();'), block = src.slice(at, src.indexOf('  let warmAt = 0;'));
    expect(at).toBeGreaterThan(0);
    // Every held mesh and every run of the fall is met once behind the preloader, so a step of level makes no buffer. The finest mesh too (the lead's word of Dec 8, 2026, 5:02 AM MT): a page that
    // begins at `low` has not drawn it, and its first step up handed the card three buffers in a frame (iPad, low to medium: 3,402,000 B, counted on the page).
    // The water's glitter is drawn only while a ball lights it: its spots are met here too, so a change of weather to Sunny makes no buffer.
    // The water's rings are stamped only where rain lands: in a kind with no rain their three buffers were made in the first frame of the first rain the reader moves to (the water's ask, Dec 7, 2026, 7:28 AM MT).
    expect(block).toContain('for (const g of [...rungsHeld.map((rung) => cloudBy.get(rung)!.geometry), ...[rainGeo, rainMirrorGeo, crownGeo].flatMap((held) => [...held.values()].flat()), glitterGeo, ringGeo, quad, unit, cyl, softGeo, ...bolt.scene.children.map((one) => (one as THREE.Mesh).geometry)])'); // the pipeline's own flat shapes too (FRAME's count ME04, Dec 11, 2026: 8 buffers at the first frame of Now)
    // The strike's channel and its foot's glare are met here too: the first strike made 18 buffers in sight (the frame's count, Dec 7, 2026).
    // Met, not filled: a mesh drawn whole by its raw positions fills the stamp (about 790 of them: 30 s on a software card).
    expect(block).toContain('m.frustumCulled = false; g.setDrawRange(0, 0); unseen.add(m); }');
    // The frame's own draws find every mesh whole again.
    expect(block).toContain('for (const m of unseen.children) (m as THREE.Mesh).geometry.setDrawRange(0, Infinity);');
    expect(block.indexOf('renderer.render(unseen, cam);')).toBeLessThan(block.indexOf('setDrawRange(0, Infinity)'));
  });
});
