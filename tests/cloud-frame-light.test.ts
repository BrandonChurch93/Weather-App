// The seam (the lead's grant of Dec 6, 2026, 7:08 PM MT): ONE reader beside `publishGlass` in the glass's dress
// (src/world/glass/dress.ts), `glassOfFrame(renderer)`, so a drawer of the vapour's own (a body free of glass, or one
// inside another seat's glass) is lit by the frame's own light: the very uniforms the pipeline published for the frame
// being drawn, the same objects, not copies. Read only: the reader hands the set and writes nothing.
import type * as THREE from 'three';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { glassOfFrame, publishGlass } from '../src/world/glass/dress';

describe("the frame's light for a drawer: the seam beside publishGlass", () => {
  it('hands the very set the pipeline published for this renderer, each uniform the same object, and none where no frame is being drawn', () => {
    const renderer = {} as THREE.WebGLRenderer, other = {} as THREE.WebGLRenderer;
    const set = { uSunDir: { value: 1 }, uPano: { value: 2 }, uGlowAt: { value: 3 } };
    expect(glassOfFrame(renderer)).toBeNull();
    publishGlass(renderer, set);
    const read = glassOfFrame(renderer);
    expect(read).toBe(set);
    for (const name of Object.keys(set) as (keyof typeof set)[]) expect(read![name]).toBe(set[name]);
    expect(glassOfFrame(other)).toBeNull(); // a frame of one renderer is not another's
    publishGlass(renderer, null);
    expect(glassOfFrame(renderer)).toBeNull();
  });
  it('reads and nothing else: the set is as it was after the read, and the reader is one line that sets, deletes and makes nothing', () => {
    const renderer = {} as THREE.WebGLRenderer, sun = { value: 1 }, set = { uSunDir: sun };
    publishGlass(renderer, set);
    glassOfFrame(renderer); glassOfFrame(renderer);
    expect(Object.keys(set)).toEqual(['uSunDir']); expect(set.uSunDir).toBe(sun); expect(sun.value).toBe(1);
    publishGlass(renderer, null);
    const text = readFileSync(new URL('../src/world/glass/dress.ts', import.meta.url), 'utf8');
    const lines = text.split('\n').filter((line) => line.includes('function glassOfFrame'));
    expect(lines.length).toBe(1);
    expect(lines[0]).toContain('return live.get(renderer) ?? null;');
    expect(lines[0]).not.toMatch(/live\.(set|delete)|new |=\s*\{/);
  });
});
