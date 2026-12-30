// THE MAP'S OWN 3D LAND, BEHIND A CHECK'S WORD (`?land=3d`; src/scenes/map/page.ts, `visitorMapLand3d`; the lead's order
// of Dec 30, 2026, 2:12 AM MST: "build the 3D land back behind a NEW flag ?land=3d ... with exactly one map at every size
// and no flat slab under or over it"). Here: which addresses carry the word; that with it no land word is written, so the
// Map stages its own land; and that the page lays its flat map only where the 3D picture is not in sight. What it looks
// like and what its frames cost is measured on a built page, not here.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { visitorMapLand3d, visitorMapLandWord } from '../src/scenes/map/page';
import { landFirstInFrame } from '../src/ui/frame/land';
import { ROOT } from './helpers';

const read = (file: string): string => readFileSync(join(ROOT, file), 'utf8');

describe("the Map's own 3D land behind `?land=3d`", () => {
  it('is asked by the word alone', () => {
    expect(visitorMapLand3d('?land=3d')).toBe(true);
    expect(visitorMapLand3d('?place=denver&land=3d&moves=film')).toBe(true);
    expect(visitorMapLand3d('?land=3d#top')).toBe(true);
    expect(visitorMapLand3d('')).toBe(false);
    expect(visitorMapLand3d('?land=slab')).toBe(false);
    expect(visitorMapLand3d('?land=3ds')).toBe(false);
    expect(visitorMapLand3d('?island=3d')).toBe(false);
  });

  it('writes no land word, so the Map stages its own land; the default and `land=slab` are as before', () => {
    expect(visitorMapLandWord('?land=3d')).toBeNull();
    expect(visitorMapLandWord('?place=denver&land=3d')).toBeNull();
    expect(visitorMapLandWord('')).toBe('page');
    expect(visitorMapLandWord('?land=slab')).toBeNull();
    expect(visitorMapLandWord('?land=3ds')).toBe('page');
  });

  it("lays the page's flat map only where the 3D picture is not in sight", () => {
    const main = read('src/app/main.tsx');
    expect(main).toContain('const mapLand3d = visitor && visitorMapLand3d(window.location.search);');
    expect(main).toContain('return !canvasGlass && !(mapLand3d && visitorFrameReady);');
    // The canvas's face, the frame's word and the flat map itself, and the flat map read ahead: all by the one rule.
    expect(main).toContain("const external = at.route === 'tonight' || at.route === 'week' || (at.route === 'map' && mapIsPages());");
    expect(main).toContain("lightMap: at.route === 'map' && !choosing && mapIsPages(),");
    expect(main).toContain("lightMap: at.route === 'map' && !choosing && mapIsPages()\n");
    expect(main).toContain("{at.route !== 'map' && mapIsPages()\n            ? <LightMap ahead ");
    expect(main).not.toMatch(/at\.route === 'map' && (?:!choosing && )?!canvasGlass/);
  });

  it('makes the land whole behind the page in sight at a tap to the Map, so its first body is never what is seen', () => {
    const main = read('src/app/main.tsx');
    const tapped = main.slice(main.indexOf('visitorAhead = (page) => {'), main.indexOf('uxNote(`tab tapped: ${page} is made ready behind the page in sight'));
    // The other parts as before, each for what its frame wears; the slab by its whole door (no step), under the word alone.
    expect(tapped).toContain("!part.endsWith('-slab')).map((part): WarmItem => ({ part: awayItem(part, page), step: 'frame' }));");
    expect(tapped).toContain("if (mapLand3d && page === 'map' && parts.includes(LAND_PART) && registered.includes(LAND_PART)) items.push({ part: awayItem(LAND_PART, page) });");
    expect(read('src/ui/frame/land.ts')).toContain("export const LAND_PART = 'map-slab';");
  });

  it('reads the small first body in the frame drawn last, and nothing where the land is not in it', () => {
    const info = (first: unknown, built = ['sky', 'map-slab'], failed: unknown = null) => ({ world: { parts: { 'map-slab': { asked: true, read: true, firstRead: true, share: 1, first, failed } }, last: { builtParts: built } } });
    expect(landFirstInFrame(info(true))).toBe(true);
    expect(landFirstInFrame(info(false))).toBe(false);
    expect(landFirstInFrame(info(true, ['sky', 'water']))).toBe(false);
    expect(landFirstInFrame(info(true, ['map-slab'], 'land/land.json 404'))).toBe(false);
    expect(landFirstInFrame(null)).toBe(false);
    expect(landFirstInFrame({ world: { parts: {}, last: { builtParts: ['map-slab'] } } })).toBe(false);
  });

  it('makes the Map in sight whole behind the simple picture, and hands over to no frame whose land is the first body', () => {
    const main = read('src/app/main.tsx');
    // The Map's own slab in sight, under the word alone, while the frame's land is the first body; once a run.
    expect(main).toContain("const landHere = (): string | null => (mapLand3d && !landHereOver && store.address().route === 'map' && landFirstInFrame(infoOf(live)) ? awayItem(LAND_PART, 'map') : null);");
    // The slab one tap away as before (before the tabs are made, once), or the Map's own in sight (also after).
    expect(main).toContain('const landDue = (): boolean => visitor && fenced && asksFirst && behindSimple() && afterOver && !movesDue() && ((!tabsMade && !landOver && landItem() !== null) || landHere() !== null);');
    expect(main).toContain('const item = here ?? landItem();');
    expect(main).toContain('if (here !== null) landHereOver = true; else landOver = true;');
    // The pictures change places on no frame whose land is the first body, under the word alone.
    expect(main).toContain('&& !(mapLand3d && runtime !== null && landFirstInFrame(runtime.drawn.info())) && (!sceneShown');
  });
});
