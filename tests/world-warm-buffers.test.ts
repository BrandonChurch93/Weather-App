// THE DOOR BEHIND THE PRELOADER (src/world/index.ts, `PartDrawer.warmBuffers`, `warmNext`, `World.warmBuffers`; the
// lead's orders of Dec 6, 2026, 8:27 and 8:55 PM MT; kit/03-METHOD.md, part 16). The world meets ONE registered part a
// call: its drawer is made and its door called where it has one, and the call says how many parts are left, so the
// preloader holds the warm-up in its slices. By the lead's orders of 9:38 PM MT the door is handed the layout in hand
// (part 16's warm-up list is the list of the size in hand; after a change of layout the parts are met again), and a
// door may answer "more": the same part is met again on the next call (a slice is 50 ms). Held on the world's half with
// plain drawers: no card is needed to say who is called, how often and in which order.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { NormalBlending, type ShaderMaterial, type WebGLRenderer } from 'three';
import { describe, expect, it } from 'vitest';
import { warmNext, type PartDrawer } from '../src/world';
import { GLASS_PASSES, dressGlass, publishGlass } from '../src/world/glass/dress';
import { layoutByShape } from '../src/world/pipeline';

const renderer = { name: 'the one renderer' } as unknown as WebGLRenderer;

/** Plain drawers by name: `withDoor` have the door, `without` have none. Every make and every call is written down. */
function parts(withDoor: readonly string[], without: readonly string[]) {
  const made: string[] = [];
  const calls: { part: string; renderer: WebGLRenderer; layout: string }[] = [];
  const kept = new Map<string, PartDrawer>();
  const drawerOf = (part: string): PartDrawer | null => {
    if (!withDoor.includes(part) && !without.includes(part)) return null;
    let drawer = kept.get(part);
    if (!drawer) {
      made.push(part);
      drawer = { draw() {}, dispose() {}, ...(withDoor.includes(part) ? { warmBuffers: (given: WebGLRenderer, layout: string) => { calls.push({ part, renderer: given, layout }); } } : {}) };
      kept.set(part, drawer);
    }
    return drawer;
  };
  return { made, calls, drawerOf };
}

describe('the door behind the preloader', () => {
  it('meets one part a call in the list\'s order, makes its drawer, calls the door where there is one, and says how many are left', () => {
    const { made, calls, drawerOf } = parts(['b', 'd'], ['a', 'c']);
    const done = new Set<string>();
    const list = ['a', 'b', 'c', 'd'];
    expect(warmNext(renderer, list, drawerOf, done, 'ipad')).toEqual({ part: 'a', called: false, more: false, left: 3 });
    expect(made).toEqual(['a']);
    expect(calls.length).toBe(0);
    expect(warmNext(renderer, list, drawerOf, done, 'ipad')).toEqual({ part: 'b', called: true, more: false, left: 2 });
    expect(warmNext(renderer, list, drawerOf, done, 'ipad')).toEqual({ part: 'c', called: false, more: false, left: 1 });
    expect(warmNext(renderer, list, drawerOf, done, 'ipad')).toEqual({ part: 'd', called: true, more: false, left: 0 });
    expect(made).toEqual(list);
    expect(calls.map((call) => call.part)).toEqual(['b', 'd']);
    for (const call of calls) { expect(call.renderer).toBe(renderer); expect(call.layout).toBe('ipad'); }
    expect([...done]).toEqual(list);
  });

  it('does nothing with nothing left, and reaches a part that was registered since', () => {
    const { made, calls, drawerOf } = parts(['b', 'e'], ['a']);
    const done = new Set<string>();
    warmNext(renderer, ['a', 'b'], drawerOf, done, 'ipad');
    warmNext(renderer, ['a', 'b'], drawerOf, done, 'ipad');
    expect(warmNext(renderer, ['a', 'b'], drawerOf, done, 'ipad')).toEqual({ part: null, called: false, more: false, left: 0 });
    expect(warmNext(renderer, ['a', 'b'], drawerOf, done, 'ipad')).toEqual({ part: null, called: false, more: false, left: 0 });
    expect(calls.length).toBe(1);
    expect(warmNext(renderer, ['a', 'b', 'e'], drawerOf, done, 'ipad')).toEqual({ part: 'e', called: true, more: false, left: 0 });
    expect(made).toEqual(['a', 'b', 'e']);
    expect(calls.map((call) => call.part)).toEqual(['b', 'e']);
  });

  it('counts a name with no drawer as met, and lets a door\'s own fault be heard once', () => {
    const { calls, drawerOf } = parts(['b'], []);
    const done = new Set<string>();
    expect(warmNext(renderer, ['nobody', 'b'], drawerOf, done, 'ipad')).toEqual({ part: 'nobody', called: false, more: false, left: 1 });
    expect(warmNext(renderer, ['nobody', 'b'], drawerOf, done, 'ipad')).toEqual({ part: 'b', called: true, more: false, left: 0 });
    expect(calls.length).toBe(1);
    const broken = (): PartDrawer => ({ draw() {}, dispose() {}, warmBuffers() { throw new Error('the door failed'); } });
    const met = new Set<string>();
    expect(() => warmNext(renderer, ['x', 'y'], broken, met, 'ipad')).toThrow('the door failed');
    // The part whose door failed is met: the next call goes on to the next part and does not fail on the same one for ever.
    expect([...met]).toEqual(['x']);
  });

  it('meets a part again while its door answers "more", counts it among those left, and goes on when it answers anything else', () => {
    const answers: (boolean | void)[] = [true, true, false];
    let calls = 0;
    const sliced: PartDrawer = { draw() {}, dispose() {}, warmBuffers() { calls += 1; return answers.shift(); } };
    const plain: PartDrawer = { draw() {}, dispose() {}, warmBuffers() {} };
    const drawerOf = (part: string): PartDrawer | null => (part === 'tower' ? sliced : plain);
    const done = new Set<string>();
    const list = ['tower', 'rod'];
    expect(warmNext(renderer, list, drawerOf, done, 'iphone')).toEqual({ part: 'tower', called: true, more: true, left: 2 });
    expect([...done]).toEqual([]);
    expect(warmNext(renderer, list, drawerOf, done, 'iphone')).toEqual({ part: 'tower', called: true, more: true, left: 2 });
    expect(warmNext(renderer, list, drawerOf, done, 'iphone')).toEqual({ part: 'tower', called: true, more: false, left: 1 });
    expect(warmNext(renderer, list, drawerOf, done, 'iphone')).toEqual({ part: 'rod', called: true, more: false, left: 0 });
    expect(warmNext(renderer, list, drawerOf, done, 'iphone')).toEqual({ part: null, called: false, more: false, left: 0 });
    expect(calls).toBe(3);
    // Only `true` is "more": a door that answers nothing, or any other thing, is done.
    const odd: PartDrawer = { draw() {}, dispose() {}, warmBuffers: (() => 1) as unknown as PartDrawer['warmBuffers'] };
    expect(warmNext(renderer, ['odd'], () => odd, new Set(), 'desktop')).toEqual({ part: 'odd', called: true, more: false, left: 0 });
    // 'wait' is "more" with no work done: the part is met again, and the answer says so. The frame handed is the door's third word.
    const frame = { name: 'the frame to come' } as unknown as Parameters<typeof warmNext>[5];
    const got: unknown[] = [];
    const slow: PartDrawer = { draw() {}, dispose() {}, warmBuffers(_renderer, _layout, given) { got.push(given); return got.length < 2 ? 'wait' : undefined; } };
    const met = new Set<string>();
    expect(warmNext(renderer, ['slow'], () => slow, met, 'ipad', frame)).toEqual({ part: 'slow', called: true, more: true, left: 1, wait: true });
    expect([...met]).toEqual([]);
    expect(warmNext(renderer, ['slow'], () => slow, met, 'ipad')).toEqual({ part: 'slow', called: true, more: false, left: 0 });
    expect(got).toEqual([frame, undefined]);
  });

  it('hands the layout in hand: the one named, else the last frame\'s, else the nearest to the canvas\'s shape; a new layout meets every part again', () => {
    const src = readFileSync(join(__dirname, '..', 'src', 'world', 'index.ts'), 'utf8');
    const pick = src.slice(src.indexOf('  const layoutInHand = (named?: Layout): Layout => {'), src.indexOf('  // `reducedMotion` is the frame\'s own word'));
    expect(pick.indexOf('if (named) return named;')).toBeGreaterThan(0);
    expect(pick.indexOf('if (drawnLayout) return drawnLayout;')).toBeGreaterThan(pick.indexOf('if (named) return named;'));
    expect(pick.indexOf('layoutByShape(')).toBeGreaterThan(pick.indexOf('if (drawnLayout) return drawnLayout;'));
    expect(src).toContain('      drawnLayout = frame.format.layout;\n');
    const at = src.indexOf('    warmBuffers(layout) {');
    const body = src.slice(at, src.indexOf('    dispose() {', at));
    expect(body).toContain('const hand = layoutInHand(layout);');
    expect(body).toContain('if (hand !== warmLayout) { warmMet.clear(); warmed.length = 0; warmLayout = hand; stood = false; }');
    // The readout counts every part as left while the layout in hand is not the one the parts were met for.
    expect(src).toContain('warmLeft: pipeline ? builtParts().length - (layoutInHand() === warmLayout ? warmMet.size : 0) : 0,');
    // "No pipeline yet" is told from "done": the readout says whether a frame was drawn, and the face's comment says a 0 counts only then.
    expect(src).toContain('      warmReady: pipeline !== null && (drawnLayout !== null || stood),\n'); // or the pipeline's own door answered "done" (tests/world-warm-part.test.ts)
    expect(src.slice(src.indexOf('   * Behind the preloader, ONE part a call'), src.indexOf('  warmBuffers(layout?: Layout): number;'))).toContain('A 0 is "nothing left" only where `info().warmReady` is true.');
    // The pick by shape is the pipeline's own, for a frame with no layout named: the three sizes of the config each pick themselves.
    const sizes = JSON.parse(readFileSync(join(__dirname, '..', 'config', 'showcase.json'), 'utf8')).sizes as Record<'desktop' | 'ipad' | 'iphone', { width: number; height: number }>;
    for (const name of ['desktop', 'ipad', 'iphone'] as const) expect(layoutByShape({ sizes }, sizes[name].width * 2, sizes[name].height * 2)).toBe(name);
  });

  it('is the world\'s own call: 0 with the stand-in drawer alone, the bound target put back, and not the land\'s work ahead', () => {
    const src = readFileSync(join(__dirname, '..', 'src', 'world', 'index.ts'), 'utf8');
    const at = src.indexOf('    warmBuffers(layout) {');
    expect(at).toBeGreaterThan(0);
    const body = src.slice(at, src.indexOf('    dispose() {', at));
    expect(body).toContain('if (!pipeline) return 0;');
    expect(body).toContain('const target = renderer.getRenderTarget();');
    expect(body).toContain('warmNext(renderer, registry.keys(), drawerOf, warmMet, hand)');
    expect(body).toContain('return now.left;');
    expect(body).toContain('finally { renderer.setRenderTarget(target); }');
    // The land's drawer keeps its own `warm(frame)` (one slice of its work ahead a call): the door is another name on a part's drawer.
    expect(src).toContain('  warmBuffers?(renderer: WebGLRenderer, layout: Layout, frame?: WorldFrame, step?: WarmStep): boolean | \'wait\' | void;');
    expect(src).toContain('  warmBuffers(layout?: Layout): number;');
    expect(src).not.toMatch(/\n  warm\?\(/);
  });

  // WHAT THE DOOR MADE IS WHAT AN ARRIVAL DRAWS (the lead's ruling of Dec 8, 2026, 1:38 AM MT; MEASURED on a live page
  // of iPhone This week, Dec 8, 1:45 AM MT: three programs linked in sight by bodies drawn forming, each a text the
  // door had linked whole). Three writes one word more into the program of a material that is drawn plain
  // (node_modules/three/src/renderers/webgl/WebGLPrograms.js, `opaque`: not transparent, three's own blend), so a
  // PROGRAM here is a material's two texts, its defines, its side and that word. A card that only writes down what it
  // is asked to draw: the dress's own door walked to its end, then the body drawn forming and drawn whole again, in
  // the two passes that take the forming. The count of programs must not rise.
  it('a body that arrives draws by the programs its door made: forming and whole again link no text a second time', () => {
    const programs = new Set<string>();
    const card = { autoClear: true, render(scene: { children: { material: ShaderMaterial }[] }) { const m = scene.children[0]!.material; programs.add([m.vertexShader, m.fragmentShader, JSON.stringify(m.defines ?? {}), m.side, m.transparent === false && m.blending === NormalBlending].join('|')); } } as unknown as WebGLRenderer;
    const tetra = { positions: new Float32Array([0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1]), normals: new Float32Array([-1, -1, -1, 1, 0, 0, 0, 1, 0, 0, 0, 1]), indices: new Uint32Array([0, 2, 1, 0, 1, 3, 0, 3, 2, 1, 2, 3]), radius: 1 };
    const model = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
    publishGlass(card, {});
    // A small solid, the same with a cover at its edge (its mirror blends), and the large shell: the three that arrive.
    const dresses = [dressGlass(card, tetra, { body: 'solid', grade: 'light', reachM: 0.05, arrival: {} }), dressGlass(card, tetra, { body: 'solid', grade: 'light', reachM: 0.05, edgeCoverPx: 1, arrival: {} }), dressGlass(card, tetra, { body: 'shell', grade: 'full', arrival: {} })];
    try {
      for (const dress of dresses) {
        for (let calls = 0; dress.warmBuffers(); calls++) if (calls > 20) throw new Error('the door never says no more');
        const made = programs.size; // texts two dresses share are one program on a card
        for (const share of [0.5, 1, 0, 1]) {
          dress.arrival(share, share, share);
          for (const name of ['mirror', 'glass'] as const) expect(dress.draw({ name, camera: {} as never }, model)).toBe(true);
        }
        expect(programs.size).toBe(made);
      }
      expect(programs.size).toBeGreaterThan(GLASS_PASSES.length); // more than one dress's: the shell's texts are its own
    } finally { publishGlass(card, null); for (const dress of dresses) dress.dispose(); }
  });
});
