// STAND-IN (`controls-flat` in parts/PARTS.json). The shared controls are in
// their true places, at their true sizes, with their true behaviour and
// words, their words in the roles of src/ui/type/, and their glass is the
// canvas's (src/world/panels/). What this flag still stands for: the
// `search` glyph and the Back chevron are plain page-drawn strokes, and the
// flat fill below is still laid directly by two of the screens' own buttons.
// The flag is no switch: who draws the glass is `PANELS_BY`
// (src/ui/frame/settings.ts, `glassByCanvas`).
export const STAND_IN_CONTROLS = true;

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
