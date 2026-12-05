// Who draws a panel's glass (kit/03-METHOD.md part 15): the canvas, with the page's own fill as the named fallback.
import { describe, expect, it } from 'vitest';
import { canvasDrawsGlass, panelsForCanvas } from '../src/ui/frame/panels';
import { PANELS_BY, PANELS_VIEW } from '../src/ui/frame/settings';
import { STAND_IN_CONTROLS } from '../src/ui/controls/standIn';
import { STAND_IN_PANELS, panelsDrawn } from '../src/world/panels';
import { PAGE_STILL_FILLS, PANELS_VIEW as WORLD_VIEW } from '../src/world/panels/settings';

describe('the switch between the canvas\'s glass and the page\'s fill', () => {
  it('the setting names the canvas; the page\'s fill is the fallback', () => {
    expect(PANELS_BY).toBe('canvas');
  });

  it('while the controls are a stand-in the canvas draws the glass in the view panels of capture alone', () => {
    expect(canvasDrawsGlass(null, 'pipeline', 'canvas', true)).toBe(false);
    expect(canvasDrawsGlass('interface', 'pipeline', 'canvas', true)).toBe(false);
    expect(canvasDrawsGlass(PANELS_VIEW, 'pipeline', 'canvas', true)).toBe(true);
  });

  it('once they are built it draws it in every view of the pipeline', () => {
    expect(canvasDrawsGlass(null, 'pipeline', 'canvas', false)).toBe(true);
    expect(canvasDrawsGlass('interface', 'pipeline', 'canvas', false)).toBe(true);
  });

  it('never where the stand-in drawer draws the picture, and never when the setting names the page', () => {
    expect(canvasDrawsGlass(PANELS_VIEW, 'standins', 'canvas', false)).toBe(false);
    expect(canvasDrawsGlass(null, 'standins', 'canvas', false)).toBe(false);
    expect(canvasDrawsGlass(PANELS_VIEW, 'pipeline', 'page', false)).toBe(false);
    expect(canvasDrawsGlass(null, 'pipeline', 'page', false)).toBe(false);
  });

  it('the canvas is handed every panel, and none where the setting names the page', () => {
    const panels = [{ id: 'tab-pill' }, { id: 'search-field' }];
    expect(panelsForCanvas(panels)).toBe(panels);
    expect(panelsForCanvas(panels, 'canvas')).toBe(panels);
    expect(panelsForCanvas(panels, 'page')).toEqual([]);
  });

  it('the drawer and the page turn on one view and one flag, so a panel is never filled twice or not at all', () => {
    expect(WORLD_VIEW).toBe(PANELS_VIEW);
    expect(PAGE_STILL_FILLS).toBe(STAND_IN_CONTROLS);
    for (const diag of [null, 'interface', PANELS_VIEW]) {
      for (const flagged of [true, false]) expect(panelsDrawn(diag, flagged), `${diag} ${flagged}`).toBe(canvasDrawsGlass(diag, 'pipeline', 'canvas', flagged));
    }
  });

  it('the two flags stand together: the page\'s flat fill goes when the canvas\'s panels are no stand-in', () => {
    // The controls may be flagged while the panels are built (their type or glyph still a stand-in), never the reverse.
    if (!STAND_IN_CONTROLS) expect(STAND_IN_PANELS).toBe(false);
    expect(canvasDrawsGlass(null, 'pipeline')).toBe(!STAND_IN_CONTROLS);
  });
});
