// Behind Search: the flat layer (the named fallback, D214) is reached where the canvas draws no panels, and in no
// other case. This is the test the row `search-dim` of parts/PARTS.json stood for as a stand-in.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import { SearchDim, searchDimBy, SEARCH_DIM_FILL } from '../src/ui/frame/dim';
import { glassByCanvas, glassByCanvasAt } from '../src/ui/frame/panels';
import { SEARCH_DIM_BRIGHTNESS, SEARCH_PLAIN_DARK } from '../src/ui/frame/settings';
import { LAYOUTS } from '../src/ui/layout/layout';
import { ROOT } from './helpers';

const read = (path: string): string => readFileSync(join(ROOT, path), 'utf8');
const isWide = (layout: string): boolean => layout === 'desktop' || layout === 'ipad';

describe('the dim behind Search', () => {
  it('is the flat layer on Desktop and iPad where the canvas draws no panels, and nowhere else', () => {
    const cases: { layout: string; by: 'canvas' | 'page'; drawer: 'pipeline' | 'standins'; webgl2: boolean; means: string }[] = [];
    for (const layout of LAYOUTS) for (const by of ['canvas', 'page'] as const) for (const drawer of ['pipeline', 'standins'] as const) for (const webgl2 of [true, false]) {
      // What the page is told (src/app/main.tsx): the switch, and false where the browser cannot draw the picture.
      const asked = webgl2 ? glassByCanvas(drawer, by) : false;
      // What the frame hands the layer (src/ui/frame/Frame.tsx): the switch at this screen and layout.
      // Restated Dec 11, 2026 (the world's builder): off Desktop and iPad the layer is told what the page asked.
      const canvas = isWide(layout) ? glassByCanvasAt(asked, 'search', layout) : asked;
      cases.push({ layout, by, drawer, webgl2, means: searchDimBy(isWide(layout), canvas) });
    }
    expect(cases.length).toBe(LAYOUTS.length * 8);
    for (const one of cases) {
      const noPanels = !one.webgl2 || one.drawer === 'standins' || one.by === 'page';
      const wanted = noPanels ? (isWide(one.layout) ? 'flat' : 'plain') : 'canvas';
      expect(one.means, JSON.stringify(one)).toBe(wanted);
    }
    // The flat layer: on the two wide layouts, in the three named cases (seven of the eight rows of each), and in no row else.
    const flat = cases.filter((one) => one.means === 'flat');
    expect(flat.length).toBe(2 * 7);
    expect(new Set(flat.map((one) => one.layout))).toEqual(new Set(['desktop', 'ipad']));
    expect(flat.some((one) => one.webgl2 && one.drawer === 'pipeline' && one.by === 'canvas')).toBe(false);
  });

  it('each means lays its own fill: none under the canvas\'s dim, the flat share, the plain dark screen', () => {
    expect(SEARCH_DIM_FILL).toEqual({ canvas: 'none', flat: `rgb(0 0 0 / ${(1 - SEARCH_DIM_BRIGHTNESS).toFixed(2)})`, plain: SEARCH_PLAIN_DARK });
    const html = (plain: boolean, canvas: boolean) => renderToStaticMarkup(createElement(SearchDim, { plain, canvas, onLeave: () => undefined }));
    expect(html(false, true)).toMatch(/data-dim-by="canvas"/);
    expect(html(false, true)).toMatch(/data-dim="canvas"/);
    expect(html(false, true)).toMatch(/background:none/);
    expect(html(false, false)).toMatch(/data-dim-by="page"/);
    expect(html(false, false)).toMatch(/data-dim="flat"/);
    // Restated Dec 12, 2026 (D769): the flat share is 0.34 since the dim is 0.66 of the brightness, was 0.28 at 0.72.
    expect(html(false, false)).toMatch(/background:rgb\(0 0 0 \/ 0\.34\)/);
    // The plain dark screen stands where the canvas draws no panels; where it does, the canvas draws the ground
    // (`search-ground`) and the layer is clear. Restated Dec 11, 2026: before, plain whatever the canvas did.
    expect(html(true, false)).toMatch(/data-dim="plain"/);
    expect(html(true, false)).toMatch(/background:#0b1626/);
    expect(html(true, true)).toMatch(/data-dim="canvas"/);
    expect(html(true, true)).toMatch(/background:none/);
  });

  it('the page and the frame hand the layer what this test stands on', () => {
    // The frame: wide is Desktop or iPad, and the layer is told the switch at this screen.
    const frame = read('src/ui/frame/Frame.tsx');
    expect(frame).toMatch(/const wide = frame\.layout === 'desktop' \|\| frame\.layout === 'ipad';/);
    expect(frame).toMatch(/const canvasGlass = glassByCanvasAt\(canvasGlassAsked, route, frame\.layout\);/);
    expect(frame).toMatch(/<SearchDim key="dim" plain=\{!wide\} canvas=\{canvasGlass\} /);
    // The page: the switch by the drawer asked, and no canvas glass where the runtime could not be made (no WebGL2).
    const main = read('src/app/main.tsx');
    expect(main).toMatch(/let canvasGlass = glassByCanvas\(drawerOf\(window\.location\.href\) === 'standins' \? 'standins' : 'pipeline'\);/);
    // Restated Dec 11, 2026 (was: `} catch (error) { note = error instanceof NoWebGL2Error ...; canvasGlass = false;`): with no
    // WebGL2 the frame says the line (noPicture), the plain block is for any other fault; the switch is still set off there.
    // Limit the check to runtime creation. The visitor fallback can install
    // subscriptions and redraw inside nested blocks before the legacy path.
    const fallback = main.match(/const initializeCanvas\b[\s\S]*?runtime\s*=\s*createRuntime\([\s\S]*?\bcatch\s*\([^)]*\)\s*\{([\s\S]*?)\n    \}/)?.[1] ?? '';
    expect(fallback).toMatch(/instanceof\s+NoWebGL2Error\b[\s\S]*?\bnoPicture\s*=/);
    expect(fallback).toMatch(/\bnote\s*=/);
    expect(fallback).toMatch(/\bcanvasGlass\s*=\s*false\s*;/);
    expect(fallback).toMatch(/\bvisitor\b|\baddress\.mode\s*===\s*['"]live['"]/);
    expect(fallback).toMatch(/\brender\s*\(/);
    // No flag is left: the layer is a means with a name, and its row is a fallback.
    expect(read('src/ui/frame/dim.tsx')).not.toMatch(/STAND_IN/);
  });
});
