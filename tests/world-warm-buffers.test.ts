// THE DOOR BEHIND THE PRELOADER (src/world/index.ts, `PartDrawer.warmBuffers`, `warmParts`, `World.warmBuffers`; the
// lead's order of Dec 6, 2026, 8:27 PM MT; kit/03-METHOD.md, part 16). The world makes every registered part's drawer
// and calls its door once; a drawer without one is made and left alone. Held on the world's half with plain drawers:
// no card is needed to say who is called, how often and in which order.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import type { WebGLRenderer } from 'three';
import { describe, expect, it } from 'vitest';
import { warmParts, type PartDrawer } from '../src/world';

const renderer = { name: 'the one renderer' } as unknown as WebGLRenderer;

/** Plain drawers by name: `with` have the door, `without` have none. Every make and every call is written down. */
function parts(withDoor: readonly string[], without: readonly string[]) {
  const made: string[] = [];
  const calls: { part: string; renderer: WebGLRenderer }[] = [];
  const kept = new Map<string, PartDrawer>();
  const drawerOf = (part: string): PartDrawer | null => {
    if (!withDoor.includes(part) && !without.includes(part)) return null;
    let drawer = kept.get(part);
    if (!drawer) {
      made.push(part);
      drawer = { draw() {}, dispose() {}, ...(withDoor.includes(part) ? { warmBuffers: (given: WebGLRenderer) => { calls.push({ part, renderer: given }); } } : {}) };
      kept.set(part, drawer);
    }
    return drawer;
  };
  return { made, calls, drawerOf };
}

describe('the door behind the preloader', () => {
  it('makes every part\'s drawer and calls the door of each that has one, once, in the list\'s order, with the renderer', () => {
    const { made, calls, drawerOf } = parts(['b', 'd'], ['a', 'c']);
    const done = new Set<string>();
    expect(warmParts(renderer, ['a', 'b', 'c', 'd'], drawerOf, done)).toEqual(['b', 'd']);
    expect(made).toEqual(['a', 'b', 'c', 'd']);
    expect(calls.map((call) => call.part)).toEqual(['b', 'd']);
    for (const call of calls) expect(call.renderer).toBe(renderer);
    expect([...done]).toEqual(['a', 'b', 'c', 'd']);
  });

  it('calls nothing a second time, and reaches a part that was registered since', () => {
    const { made, calls, drawerOf } = parts(['b', 'e'], ['a']);
    const done = new Set<string>();
    warmParts(renderer, ['a', 'b'], drawerOf, done);
    expect(warmParts(renderer, ['a', 'b'], drawerOf, done)).toEqual([]);
    expect(calls.length).toBe(1);
    expect(warmParts(renderer, ['a', 'b', 'e'], drawerOf, done)).toEqual(['e']);
    expect(made).toEqual(['a', 'b', 'e']);
    expect(calls.map((call) => call.part)).toEqual(['b', 'e']);
  });

  it('passes over a name with no drawer, and lets a door\'s own fault be heard', () => {
    const { calls, drawerOf } = parts(['b'], []);
    expect(warmParts(renderer, ['nobody', 'b'], drawerOf, new Set())).toEqual(['b']);
    expect(calls.length).toBe(1);
    const broken = (): PartDrawer => ({ draw() {}, dispose() {}, warmBuffers() { throw new Error('the door failed'); } });
    expect(() => warmParts(renderer, ['x'], broken, new Set())).toThrow('the door failed');
  });

  it('is the world\'s own call: nothing with the stand-in drawer alone, the bound target put back, and not the land\'s work ahead', () => {
    const src = readFileSync(join(__dirname, '..', 'src', 'world', 'index.ts'), 'utf8');
    const at = src.indexOf('    warmBuffers() {');
    expect(at).toBeGreaterThan(0);
    const body = src.slice(at, src.indexOf('    dispose() {', at));
    expect(body).toContain('if (!pipeline) return;');
    expect(body).toContain('const target = renderer.getRenderTarget();');
    expect(body).toContain('warmParts(renderer, registry.keys(), drawerOf, warmMet)');
    expect(body).toContain('finally { renderer.setRenderTarget(target); }');
    // The land's drawer keeps its own `warm(frame)` (one slice of its work ahead a call): the door is another name on a part's drawer.
    expect(src).toContain('  warmBuffers?(renderer: WebGLRenderer): void;');
    expect(src).not.toMatch(/\n  warm\?\(/);
  });
});
