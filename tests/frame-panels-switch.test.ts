// Who draws a panel's glass (kit/03-METHOD.md part 15): the canvas, with the page's own fill as the named fallback.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { glassByCanvas, glassByCanvasAt, interfacePanels, panelsForCanvas, searchCoversCanvas, underCut, type InterfacePanel } from '../src/ui/frame/panels';
import { frameLayout } from '../src/ui/layout/layout';
import { PANELS_BY } from '../src/ui/frame/settings';
import { PAGE_FILLS_PANELS } from '../src/ui/screens/contract';
import { ROOT } from './helpers';

describe('the switch between the canvas\'s glass and the page\'s fill', () => {
  it('the setting names the canvas; the page\'s fill is the fallback', () => {
    expect(PANELS_BY).toBe('canvas');
  });

  it('the canvas draws the glass wherever the pipeline draws the picture, whatever the view', () => {
    expect(glassByCanvas('pipeline')).toBe(true);
    expect(glassByCanvas('pipeline', 'canvas')).toBe(true);
  });

  it('never where the stand-in drawer draws the picture, and never when the setting names the page', () => {
    expect(glassByCanvas('standins')).toBe(false);
    expect(glassByCanvas('standins', 'canvas')).toBe(false);
    expect(glassByCanvas('pipeline', 'page')).toBe(false);
    expect(glassByCanvas('standins', 'page')).toBe(false);
  });

  it('the canvas is handed every panel, and none where the setting names the page', () => {
    const panels = [{ id: 'tab-pill' }, { id: 'search-field' }];
    expect(panelsForCanvas(panels)).toBe(panels);
    expect(panelsForCanvas(panels, 'canvas')).toBe(panels);
    expect(panelsForCanvas(panels, 'page')).toEqual([]);
  });

  it('a screen is told the same thing by the contract\'s plain setting, so a panel is never filled twice or not at all', () => {
    expect(PAGE_FILLS_PANELS).toBe(PANELS_BY === 'page');
    expect(PAGE_FILLS_PANELS).toBe(!glassByCanvas('pipeline'));
  });

  it('the switch reads no stand-in flag and no view of capture: the drawer draws every panel it is handed', () => {
    const read = (path: string): string => readFileSync(join(ROOT, path), 'utf8');
    for (const path of ['src/ui/frame/panels.ts', 'src/world/panels/index.ts', 'src/world/panels/settings.ts']) {
      // The one stand-in these files name, which the switch does not read: the ring of light of a press (MOTION 9.6)
      // in the drawer's settings. The iPhone Search pill's flag is gone: its fill is fitted to the picture.
      expect(read(path), path).not.toMatch(/STAND_IN_(?!RING_OF_LIGHT\b)/);
      expect(read(path), path).not.toMatch(/format\.diagnostic\s*===/);
    }
    // The switch itself, `glassByCanvas`, reads no flag at all: its whole body is the setting and the drawer.
    const body = read('src/ui/frame/panels.ts').match(/export function glassByCanvas\([^{]*\{([^}]*)\}/)?.[1] ?? '';
    expect(body.trim()).toBe("return by === 'canvas' && drawer === 'pipeline';");
    // Restated Dec 11, 2026 (was: `return canvasGlass && !searchCoversCanvas(route, layout);`): no screen is handed to the page's fill by the screen alone.
    expect(read('src/ui/frame/panels.ts')).toMatch(/export function glassByCanvasAt\([^{]*\{\s*return canvasGlass;\s*\}/);
    expect(read('src/app/main.tsx')).toMatch(/glassByCanvas\(drawerOf\(/);
  });
});

describe('where the canvas is not seen, and where its glass stands over the page', () => {
  const desktop = frameLayout(1408, 792);
  const ipad = frameLayout(1194, 834);
  const iphone = frameLayout(393, 852, { top: 54, right: 0, bottom: 22, left: 0 });

  it('Search off Desktop and iPad: the canvas draws its ground and its field\'s glass; the page fills only where the canvas draws none', () => {
    expect([desktop.layout, ipad.layout, iphone.layout]).toEqual(['desktop', 'ipad', 'iphone']);
    for (const frame of [desktop, ipad]) {
      expect(searchCoversCanvas('search', frame.layout)).toBe(false);
      expect(glassByCanvasAt(true, 'search', frame.layout)).toBe(true);
    }
    expect(searchCoversCanvas('search', iphone.layout)).toBe(true);
    expect(searchCoversCanvas('now', iphone.layout)).toBe(false);
    // Restated Dec 11, 2026 (was false, and no panel handed): the field's panel is handed in its dark look.
    expect(glassByCanvasAt(true, 'search', iphone.layout)).toBe(true);
    expect(glassByCanvasAt(false, 'search', iphone.layout)).toBe(false);
    expect(glassByCanvasAt(true, 'now', iphone.layout)).toBe(true);
    expect(glassByCanvasAt(false, 'now', desktop.layout)).toBe(false);
    const wide = (word: string): number => word.length * 8;
    expect(interfacePanels({ route: 'search', ui: true }, iphone, 'now', wide).panels.map((panel) => `${panel.id} ${panel.state}`)).toEqual(['search-field dark']);
    expect(interfacePanels({ route: 'now', ui: true }, iphone, null, wide).panels.length).toBeGreaterThan(0);
  });

  const list: InterfacePanel = { id: 'search-list', rect: { x: 1058, y: 102, width: 300, height: 282 }, radius: 22, kind: 'glass', brightness: 1, state: 'rest', phase: 1 };

  it('the screen underneath is cut away under the list by the share the glass has arrived', () => {
    expect(underCut(null)).toBeNull();
    expect(underCut({ ...list, phase: 0 })).toBeNull();
    expect(underCut({ ...list, rect: { ...list.rect, height: 0 } })).toBeNull();
    const cut = underCut(list)!;
    // The layers of a CSS list: split at the commas that lie outside every bracket.
    const layers = (value: string): string[] => {
      const out: string[] = [];
      let depth = 0, from = 0;
      for (let i = 0; i < value.length; i += 1) {
        if (value[i] === '(') depth += 1;
        else if (value[i] === ')') depth -= 1;
        else if (value[i] === ',' && depth === 0) { out.push(value.slice(from, i).trim()); from = i + 1; }
      }
      return [...out, value.slice(from).trim()];
    };
    // The whole layer, then seven pieces of the box: every list of the mask is as long.
    for (const key of ['maskImage', 'maskPosition', 'maskSize', 'maskComposite'] as const) expect(layers(cut[key]), key).toHaveLength(8);
    expect(layers(cut.maskComposite)).toEqual(['subtract', 'add', 'add', 'add', 'add', 'add', 'add', 'add']);
    expect(layers(cut.maskImage)[0]).toBe('linear-gradient(#000, #000)');
    expect(layers(cut.maskSize)[0]).toBe('100% 100%');
    expect(cut.maskImage).toContain('rgb(0 0 0 / 1)');
    expect(underCut({ ...list, phase: 0.25 })!.maskImage).toContain('rgb(0 0 0 / 0.25)');
    // The pieces tile the box and nothing else: their areas with the corners' squares sum to the rectangle's.
    const sizes = layers(cut.maskSize).slice(1).map((size) => size.split(' ').map((one) => Number.parseFloat(one)));
    const places = layers(cut.maskPosition).slice(1).map((place) => place.split(' ').map((one) => Number.parseFloat(one)));
    expect(sizes.reduce((sum, [w, h]) => sum + w! * h!, 0)).toBeCloseTo(300 * 282, 6);
    expect(Math.min(...places.map(([x]) => x!))).toBe(1058);
    expect(Math.min(...places.map(([, y]) => y!))).toBe(102);
    expect(Math.max(...places.map(([x], i) => x! + sizes[i]![0]!))).toBe(1358);
    expect(Math.max(...places.map(([, y], i) => y! + sizes[i]![1]!))).toBe(384);
  });

  it('a box with no corner radius is one piece', () => {
    const cut = underCut({ ...list, radius: 0 })!;
    expect(cut.maskComposite).toBe('subtract, add');
    expect(cut.maskSize).toBe('100% 100%, 300px 282px');
  });
});
