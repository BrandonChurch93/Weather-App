// THE NAMED FALLBACK (`controls-flat` in parts/PARTS.json; D214). The shared controls are in their true places, at
// their true sizes, with their true behaviour and words, their words in the roles of src/ui/type/, and their glass is
// the canvas's (src/world/panels/). The flat fill below is laid by the page only where the canvas draws no panels (no
// WebGL2, `drawer=standins` in capture, `PANELS_BY` 'page'); every control and every button of a screen reads it
// through the page's own properties (`--page-glass`, `--page-glass-lit`, `--page-edge`), which stand clear while the
// canvas draws the glass. Who draws the glass is `PANELS_BY` (src/ui/frame/settings.ts, `glassByCanvas`).
// A stand-in until Dec 11, 2026: the flag STAND_IN_CONTROLS went that day, when no control of a screen laid the fill
// by itself any more (the Add pill on Now and the remove buttons of Places stand on the canvas's glass) and the
// search glyph and the Back chevron were shapes fit to the approved pictures (`SearchGlyph`, `Chevron`, Controls.tsx).

/**
 * The flat fill, the named fallback for the canvas's glass (D214): laid by the page where the canvas draws no panels
 * (no WebGL2, `drawer=standins` in capture, `PANELS_BY` 'page'). `type` is the family under any text that has no role yet.
 */
export const FLAT = {
  glass: 'rgba(255, 255, 255, 0.16)',
  glassLit: 'rgba(255, 255, 255, 0.30)',
  edge: 'rgba(255, 255, 255, 0.30)',
  type: "'Inter', system-ui, sans-serif",
} as const;
