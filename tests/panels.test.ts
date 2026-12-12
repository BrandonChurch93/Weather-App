// The panels the interface hands the canvas (src/ui/frame/panels.ts): a pure
// function of the address and the frame's layout, back to front, in CSS px of
// the frame from its top left.
import { describe, expect, it } from 'vitest';
import { interfacePanels, type WordWidth } from '../src/ui/frame/panels';
import { frameLayout } from '../src/ui/layout/layout';

const desktop = frameLayout(1408, 792);
const iphone = frameLayout(393, 852, { top: 54, right: 0, bottom: 22, left: 0 });
/** A stand-in for the font's advance widths: 8 px a character, 9 when lit. */
const wide: WordWidth = (word, lit) => word.length * (lit ? 9 : 8);
const at = (route: Parameters<typeof interfacePanels>[0]['route'], ui = true) => ({ route, ui });

describe('the panels of the interface', () => {
  it('Now on Desktop: the tab pill, its lit inner pill on it, the search field with its glyph', () => {
    const { panels, icons, unsized } = interfacePanels(at('now'), desktop, null, wide);
    expect(panels.map((panel) => panel.id)).toEqual(['tab-pill', 'tab-pill:now', 'search-field']);
    expect(unsized).toEqual([]);
    const [pill, lit, field] = panels;
    expect(pill!.rect.x + pill!.rect.width / 2).toBeCloseTo(1408 / 2, 6);
    expect(pill!.rect).toMatchObject({ y: 50, height: 44 });
    expect(pill!.radius).toBe(22);
    expect(lit).toMatchObject({ state: 'chosen', kind: 'glass', brightness: 1, phase: 1, radius: 18 });
    // A word's cell: 20 px either side of it; the cells stand 2 px apart and 4 px in from the pill (approved Desktop 01, 09 and 16, the cells' middle line).
    expect(lit!.rect).toMatchObject({ x: pill!.rect.x + 4, y: 54, width: 3 * 9 + 40, height: 36 });
    expect(pill!.rect.width).toBe(2 * 4 + 'Now'.length * 9 + ('Map'.length + 'Places'.length) * 8 + 3 * 40 + 2 * 2);
    expect(field!.rect).toEqual({ x: 1408 - 50 - 300, y: 50, width: 300, height: 44 });
    expect(icons).toEqual([{ id: 'search-field:glyph', rect: { x: 1408 - 50 - 300 + 16, y: 50 + 13, width: 18, height: 18 }, code: 'search', state: 'rest', phase: 1 }]);
  });
  it('a reading page has the Back pill at the left margin', () => {
    const { panels } = interfacePanels(at('wind'), desktop, null, wide);
    expect(panels.map((panel) => panel.id)).toEqual(['back-pill', 'tab-pill', 'tab-pill:now', 'search-field']);
    expect(panels[0]!.rect).toEqual({ x: 50, y: 50, width: 16.5 + 6.5 + 9 + 'Now'.length * 9 + 18, height: 44 });
  });
  it('behind Search on Desktop: the screen underneath, then the dim over the whole frame, then the field', () => {
    const { panels } = interfacePanels(at('search'), desktop, 'wind', wide);
    // The tab pill is dimmed with the screen (SCREENS.md 3): once, under the dim, never again over it.
    expect(panels.map((panel) => panel.id)).toEqual(['under:back-pill', 'under:tab-pill', 'under:tab-pill:now', 'search-dim', 'search-field']);
    expect(panels[3]).toEqual({ id: 'search-dim', rect: { x: 0, y: 0, width: 1408, height: 792 }, radius: 0, kind: 'dim', brightness: 0.72, state: 'rest', phase: 1 });
  });
  it('iPhone: the round search button; on Search the field\'s glass in its dark look and no dim, and the glyph', () => {
    expect(interfacePanels(at('now'), iphone, null, wide).panels.map((panel) => panel.id)).toEqual(['tab-pill', 'tab-pill:now', 'search-button']);
    // Restated Dec 11, 2026 (was: no glass is handed): the canvas draws that screen's ground now, and the field's pill stands on it as glass.
    const search = interfacePanels(at('search'), iphone, 'now', wide);
    expect(search.panels.map((panel) => [panel.id, panel.kind, panel.state])).toEqual([['search-field', 'glass', 'dark']]);
    expect(search.icons.map((icon) => icon.id)).toEqual(['search-field:glyph']);
  });
  it('with no word widths the word-sized pills are left out and named', () => {
    const { panels, unsized } = interfacePanels(at('wind'), desktop);
    expect(panels.map((panel) => panel.id)).toEqual(['search-field']);
    expect(unsized).toEqual(['back-pill', 'tab-pill']);
  });
  it('`ui=0` and Glance give nothing', () => {
    expect(interfacePanels(at('now', false), desktop, null, wide)).toEqual({ panels: [], icons: [], unsized: [] });
    expect(interfacePanels(at('now'), frameLayout(300, 300), null, wide).panels).toEqual([]);
  });
});
