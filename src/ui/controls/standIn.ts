// STAND-IN (`controls-flat` in parts/PARTS.json). The shared controls are in
// their true places, at their true sizes, with their true behaviour and
// words. Their glass is a flat fill and the `search` glyph is a plain ring
// and stroke. Their words are in the roles of src/ui/type/.
export const STAND_IN_CONTROLS = true;

/** The flat fill that stands for glass. `type` is the family under any text that has no role yet. */
export const FLAT = {
  glass: 'rgba(255, 255, 255, 0.16)',
  glassLit: 'rgba(255, 255, 255, 0.30)',
  edge: 'rgba(255, 255, 255, 0.30)',
  type: "'Inter', system-ui, sans-serif",
} as const;
