/** Reference geometry only. The map never imports the recording or its copy. */
export const REFERENCE_PAGE = { width: 1920, height: 1080 } as const;
export const MAP_LINE = {
  sizePx: 48,
  centre: { x: 0.5, y: 0.228 },
  widthPx: 1262,
  lineHeight: 1.25,
  gapPx: 12,
} as const;
