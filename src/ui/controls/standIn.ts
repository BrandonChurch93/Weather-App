// STAND-IN (`controls-flat` in parts/PARTS.json). The shared controls are in
// their true places, at their true sizes, with their true behaviour and
// words. Their glass is a flat fill, their type is the system's until
// src/ui/type/ lands, and the `search` glyph is a plain ring and stroke.
export const STAND_IN_CONTROLS = true;

/** The flat fill that stands for glass, and the type that stands for the roles of SCREENS.md 8. */
export const FLAT = {
  glass: 'rgba(255, 255, 255, 0.16)',
  glassLit: 'rgba(255, 255, 255, 0.30)',
  edge: 'rgba(255, 255, 255, 0.30)',
  type: 'system-ui, -apple-system, "Segoe UI", Roboto, sans-serif',
} as const;
