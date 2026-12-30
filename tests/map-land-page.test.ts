// THE MAP'S LAND IS THE PAGE'S OWN ON A VISITOR'S PAGE (src/scenes/map/page.ts; the lead's order of Dec 30, 2026, 1:07 AM
// MST: "One map only on phone Map, checked at phone, tablet and desktop sizes"). Here: which addresses carry the word;
// that a capture's frame never reads it; that the page writes it on a visitor's page alone; that with it the Map stages
// the world's sky and sea under its own camera and nothing of its own, and its land reads nothing ahead. What a visitor's
// page gains by it is measured on a built page, not here.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterEach, describe, expect, it } from 'vitest';
import { MAP_LAND_WORD, mapLandIsPage, visitorMapLandWord } from '../src/scenes/map/page';
import { ROOT } from './helpers';

const page = globalThis as Record<string, unknown>;
afterEach(() => { delete page[MAP_LAND_WORD]; });
const read = (file: string): string => readFileSync(join(ROOT, file), 'utf8');

describe("the Map's land is the page's own", () => {
  it("a visitor's page writes `page` unless the address says `land=slab`", () => {
    expect(visitorMapLandWord('')).toBe('page');
    expect(visitorMapLandWord('?place=denver&ask=2')).toBe('page');
    expect(visitorMapLandWord('?moves=film')).toBe('page');
    expect(visitorMapLandWord('?land=slab')).toBeNull();
    expect(visitorMapLandWord('?place=denver&land=slab&moves=film')).toBeNull();
    expect(visitorMapLandWord('?land=slabs')).toBe('page');
    expect(visitorMapLandWord('?island=slab')).toBe('page');
  });

  it('is read by a live frame alone, and only where the word is written', () => {
    expect(mapLandIsPage({ capture: false })).toBe(false);
    page[MAP_LAND_WORD] = 'page';
    expect(mapLandIsPage({ capture: false })).toBe(true);
    expect(mapLandIsPage({ capture: true })).toBe(false);
    page[MAP_LAND_WORD] = 'slab';
    expect(mapLandIsPage({ capture: false })).toBe(false);
  });

  it("is written by the page on a visitor's page alone, before any frame is staged", () => {
    const main = read('src/app/main.tsx');
    expect(main).toContain('const mapLandWordNow = visitor ? visitorMapLandWord(window.location.search) : null;');
    expect(main).toContain('if (mapLandWordNow) (globalThis as Record<string, unknown>)[MAP_LAND_WORD] = mapLandWordNow;');
    expect(main.split('[MAP_LAND_WORD] =').length - 1).toBe(1);
    expect(main.indexOf('const mapLandWordNow')).toBeLessThan(main.indexOf('function resetVisitorGraphics'));
  });

  it("stages the world's sky and sea under the Map's own camera, and nothing of the Map's own", () => {
    const scene = read('src/scenes/map/index.ts');
    const at = scene.indexOf('if (mapLandIsPage(format)) {');
    expect(at).toBeGreaterThan(scene.indexOf('const worldCamera: WorldCamera = {'));
    expect(at).toBeLessThan(scene.indexOf('const heard = mapFallHeard();'));
    const body = scene.slice(at, scene.indexOf('\n    }\n', at));
    expect(body).toContain("worldOf(input).filter((object) => object.part === 'sky' || object.part === 'water')");
    expect(body).toContain('return { camera: worldCamera, air: mapAir(airOf(address, config), bare), objects: bare };');
    expect(read('src/scenes/index.ts')).toContain('const held = unit === ROUTE_UNITS.map && mapLandIsPage(input.format) ? heldAll.filter((object) => !falls(object)) : heldAll;');
  });

  it('reads nothing of the land ahead and makes none of it', () => {
    expect(read('src/scenes/map/land.ts')).toContain('if (begun || frame.format.capture || mapLandIsPage(frame.format)) return;');
  });
});
