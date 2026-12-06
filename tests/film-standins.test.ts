// `npm run film -- --standins`: a preview's choice, never the final's. For that build alone the world's entry is
// handed src/film/standin-world.ts where it asks for its pipeline, and the app is drawn by the stand-in drawer alone.
import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import { createFramePipeline, registerWorldParts } from '../src/film/standin-world';

describe('film-standins', () => {
  it('a frame is one clear and the stand-in drawer alone in two steps, the sky and the sea and then the rest over a cleared depth, with every object of the frame', () => {
    const calls: string[] = [];
    const renderer = { autoClear: true, setClearColor: () => calls.push('colour'), clear: () => calls.push('clear') };
    const pipeline = createFramePipeline({ renderer, config: {}, seed: 1 } as never);
    const standIn = { draw: vi.fn(() => calls.push('stand-in')), dispose: () => {} };
    const built = { draw: vi.fn(), dispose: () => {} };
    const objects = [{ id: 'a', part: 'glass' }, { id: 'b', part: 'water' }, { id: 'c', part: 'sky' }, { id: 'd', part: 'rain' }];
    const frame = { objects };
    pipeline.run(frame as never, {} as never, [
      { standIn: true, part: null, drawer: standIn, objects: [] },
      { standIn: false, part: 'glass', drawer: built, objects: [objects[0]] as never },
    ]);
    expect(calls).toEqual(['colour', 'clear', 'stand-in', 'clear', 'stand-in']);
    expect(built.draw).not.toHaveBeenCalled();
    const pass = (standIn.draw.mock.calls[0] as unknown[])[0] as { name: string; mirrored: boolean; objects: unknown[]; shared: object };
    expect(pass.name).toBe('behind');
    expect(pass.mirrored).toBe(false);
    expect(pass.objects).toEqual([objects[1], objects[2]]);
    const second = (standIn.draw.mock.calls[1] as unknown[])[0] as { name: string; objects: unknown[] };
    expect(second.name).toBe('behind');
    expect(second.objects).toEqual([objects[0], objects[3]]);
    expect(pass.shared).toEqual({ behind: null, mirror: null, light: null });
    expect(renderer.autoClear).toBe(true);
    expect(pipeline.info()).toMatchObject({ standInsOnly: true });
  });

  it('registers no part, so every object is the stand-in drawer\'s', () => {
    const register = vi.fn();
    (registerWorldParts as (register: unknown) => void)(register);
    expect(register).not.toHaveBeenCalled();
  });

  it('a --standins build says so in the page\'s address, and no other build does', async () => {
    const tool = readFileSync('tools/film.mjs', 'utf8');
    expect(tool).toContain('__FILM_STAND_INS__: JSON.stringify(Boolean(standIns)),');
    const page = readFileSync('src/film/main.ts', 'utf8');
    expect(page).toContain("if (standInsBuild()) query.set('drawer', 'standins');");
    expect(page.indexOf("query.set('drawer', 'standins')")).toBeLessThan(page.indexOf("await import('../app/main')"));
    const g = globalThis as Record<string, unknown>;
    const config = await import('../src/film/config');
    delete g.__FILM_STAND_INS__;
    expect(config.standInsBuild()).toBe(false);
    g.__FILM_STAND_INS__ = true;
    expect(config.standInsBuild()).toBe(true);
    g.__FILM_STAND_INS__ = false;
    expect(config.standInsBuild()).toBe(false);
    delete g.__FILM_STAND_INS__;
  });

  it('the swap is made only by the tool, only with --standins, and only where the world\'s entry asks for its pipeline', () => {
    const tool = readFileSync('tools/film.mjs', 'utf8');
    expect(tool).toContain("async function filmViteConfig(command, standIns = flag('standins'))");
    expect(tool).toContain('if (standIns) plugins.unshift(STAND_INS_ONLY);');
    // The real stills beside a stand-in preview are built without the swap, into a folder of their own, never dist/.
    expect(tool).toContain('await buildFilm(FILM_BUILD_REAL, false);');
    expect(tool).toContain("const FILM_BUILD_REAL = join(WORK, 'film-build-real');");
    expect(tool).toContain("join(ROOT, 'src', 'world', 'index.ts')");
    expect(tool).toMatch(/--standins\s+a preview's choice, never the final's/);
    const config = readFileSync('vite.config.ts', 'utf8');
    expect(config).not.toContain('standin-world');
  });
});
