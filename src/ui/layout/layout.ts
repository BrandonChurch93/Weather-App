// The five layouts (kit/spec/SCREENS.md, section 2, R02 to R04). Pure
// arithmetic on the frame's own width and height: nothing here reads the
// window, the device name or a clock.

export const LAYOUTS = ['desktop', 'ipad', 'iphone', 'short', 'glance'] as const;
/** The layout names of R03: Desktop, iPad, iPhone, Short, Glance. */
export type LayoutName = (typeof LAYOUTS)[number];

export interface Insets {
  top: number;
  right: number;
  bottom: number;
  left: number;
}
export const NO_INSETS: Insets = { top: 0, right: 0, bottom: 0, left: 0 };

/** The reference frame a layout's positions are written in (section 2, The three reference frames). */
export interface Reference {
  width: number;
  height: number;
  /** The margin in the reference, CSS px. */
  margin: number;
  /** The y of things placed at the top in the reference (R02): the margin, or 60 on iPhone. */
  top: number;
}

/** The numbers of R03 and R04. Every one is a line of the specification. */
export const LAYOUT_RULES = {
  desktop: { minWidth: 1300, minHeight: 634 },
  ipad: { minWidth: 931, minHeight: 651 },
  iphone: { minHeight: 640, minWidth: 320, narrowBelow: 931, scaleLow: 1.0, scaleHigh: 1.6 },
  short: { minWidth: 560, minHeight: 320, margin: 12, column: 300 },
  glance: { margin: 12 },
  /** R04: a boundary between two layouts has 24 px of give. */
  give: 24,
  /** The interface never spreads wider than this times the frame height. */
  widestByHeight: 2.4,
  /** The iPhone column is never wider than this times the frame height. */
  columnByHeight: 0.62,
  /** R02: things at the top sit at the larger of the margin and the top inset plus this. */
  clearOfInset: 6,
  /** R02: the tab pill on iPhone keeps its bottom edge this far above the frame's bottom edge. */
  tabPillOverBottom: 22,
} as const;

export const REFERENCES: Record<'desktop' | 'ipad' | 'iphone', Reference> = {
  desktop: { width: 1408, height: 792, margin: 50, top: 50 },
  ipad: { width: 1194, height: 834, margin: 44, top: 44 },
  iphone: { width: 393, height: 852, margin: 20, top: 60 },
};

/** R03 with no memory: the first test that passes, top to bottom, wins. */
export function layoutOf(W: number, H: number): LayoutName {
  const r = LAYOUT_RULES;
  if (W >= r.desktop.minWidth && H >= r.desktop.minHeight) return 'desktop';
  if (W >= r.ipad.minWidth && H >= r.ipad.minHeight) return 'ipad';
  if (H >= r.iphone.minHeight && W >= r.iphone.minWidth && (W < r.iphone.narrowBelow || H >= W)) return 'iphone';
  if (W >= r.short.minWidth && H >= r.short.minHeight) return 'short';
  return 'glance';
}

/**
 * R04: the layout of a frame that had the layout `before`. The frame keeps
 * `before` until it is 24 px past the boundary, so a frame resting on a
 * boundary does not flicker. With no `before` this is `layoutOf`.
 */
export function pickLayout(W: number, H: number, before: LayoutName | null = null): LayoutName {
  const now = layoutOf(W, H);
  if (before === null || now === before) return now;
  const reach = LAYOUT_RULES.give - 1e-6;
  for (const dw of [0, -reach, reach]) {
    for (const dh of [0, -reach, reach]) {
      if (layoutOf(W + dw, H + dh) === before) return before;
    }
  }
  return now;
}

/**
 * D58 (MOTION 9.3): inside a move between two sizes the interface lays out by the pane's width of the instant,
 * coming from the layout the move left, with R04's 24 px of give at each boundary. A function of the move
 * and the instant alone, and the same rule the runtime uses for the world (`info().format.layout`).
 */
export function layoutInMove(from: { width: number; height: number }, at: { width: number; height: number }): LayoutName {
  return pickLayout(at.width, at.height, layoutOf(from.width, from.height));
}

/** The scale s of R03. */
export function scaleOf(layout: LayoutName, W: number, H: number): number {
  if (layout === 'desktop') return Math.min(W / REFERENCES.desktop.width, H / REFERENCES.desktop.height);
  if (layout === 'ipad') return Math.min(W / REFERENCES.ipad.width, H / REFERENCES.ipad.height);
  if (layout === 'iphone') {
    const s = Math.min(W / REFERENCES.iphone.width, H / REFERENCES.iphone.height);
    return Math.min(LAYOUT_RULES.iphone.scaleHigh, Math.max(LAYOUT_RULES.iphone.scaleLow, s));
  }
  return 1;
}

/** The bands of the iPhone layout, from the top of the frame, in CSS px of the frame (R03, short phone). */
export interface PhoneBands {
  /** Top of the controls band (R02). */
  controlsTop: number;
  controlsHeight: number;
  heroTop: number;
  heroHeight: number;
  /** 112, or 88 on a short phone, times s. */
  heroNumeral: number;
  ringTop: number;
  ringHeight: number;
  /** r = (ring band - 116 px) / 2, at most 120 s. */
  ringRadius: number;
  weekTop: number;
  weekHeight: number;
  /** False when the week row has lost its platform icons. */
  weekIcons: boolean;
  tabPillTop: number;
  tabPillHeight: number;
  /** How many of the three short-phone steps were taken, 0 to 3. */
  steps: number;
}

export const PHONE_BANDS = {
  controls: 44, gapUnderControls: 16, hero: 154, heroShort: 130, gap: 10, gapClosed: 8,
  week: 126, weekShort: 60, tabPill: 44, underTabPill: 22,
  heroNumeral: 112, heroNumeralShort: 88, ringLess: 116, ringRadiusMost: 120, ringRadiusLeast: 80,
} as const;

/**
 * The band arithmetic. `top` is where the controls start: the top inset plus
 * 6 px (R03), and never less than the margin (R02). Every band is multiplied
 * by s, which is 1 on every phone and more on an upright tablet.
 */
export function phoneBands(H: number, insetTop: number, s = 1): PhoneBands {
  const b = PHONE_BANDS;
  const top = insetTop + LAYOUT_RULES.clearOfInset;
  const band = (steps: number) => {
    const hero = (steps >= 1 ? b.heroShort : b.hero) * s;
    const gapA = (steps >= 2 ? b.gapClosed : b.gapUnderControls) * s;
    const gap = (steps >= 2 ? b.gapClosed : b.gap) * s;
    const week = (steps >= 3 ? b.weekShort : b.week) * s;
    const fixed = top + b.controls * s + gapA + hero + gap + gap + week + gap + b.tabPill * s + b.underTabPill;
    return { hero, gapA, gap, week, ring: H - fixed };
  };
  let steps = 0;
  let cut = band(0);
  const radius = (ring: number) => (ring - b.ringLess * s) / 2;
  while (radius(cut.ring) < b.ringRadiusLeast * s && steps < 3) {
    steps += 1;
    cut = band(steps);
  }
  const controlsTop = top;
  const heroTop = controlsTop + b.controls * s + cut.gapA;
  const ringTop = heroTop + cut.hero + cut.gap;
  const weekTop = ringTop + cut.ring + cut.gap;
  const tabPillTop = weekTop + cut.week + cut.gap;
  return {
    controlsTop,
    controlsHeight: b.controls * s,
    heroTop,
    heroHeight: cut.hero,
    heroNumeral: (steps >= 1 ? b.heroNumeralShort : b.heroNumeral) * s,
    ringTop,
    ringHeight: cut.ring,
    ringRadius: Math.min(b.ringRadiusMost * s, Math.max(0, radius(cut.ring))),
    weekTop,
    weekHeight: cut.week,
    weekIcons: steps < 3,
    tabPillTop,
    tabPillHeight: b.tabPill * s,
    steps,
  };
}

export type Across = 'left' | 'centre' | 'right';
export type Down = 'top' | 'middle' | 'bottom';

/** Everything a part needs to know about the frame it is drawn in. */
export interface FrameLayout {
  layout: LayoutName;
  /** The scale s of R03. */
  s: number;
  /** The frame's width and height, CSS px. */
  W: number;
  H: number;
  /** The parts a device covers, CSS px. */
  insets: Insets;
  /** The clear distance from a frame edge to the nearest type or control, CSS px of the frame (the reference margin times s). */
  margin: number;
  /** The clear distance from the frame's foot, CSS px of the frame: the margin, or on a Short or a Glance frame what clears a covered bottom (`coveredFoot`). */
  foot: number;
  /** Where things placed at the top sit (R02): the larger of the margin and the top inset + 6 px. */
  top: number;
  /** The part of the frame the interface may use: the 2.4 H cap on a very wide frame, the 0.62 H column of the iPhone layout. */
  area: { x: number; width: number };
  /** The reference frame the layout's positions are written in. Short and Glance have none: theirs is the frame itself. */
  reference: Reference;
  /** The bands of the iPhone layout; null in the other layouts. */
  bands: PhoneBands | null;
  /**
   * Turns an x of the reference frame into an x of this frame. `from` is the
   * edge the block is nearest in the reference: it stays fixed to that edge
   * when the frame is wider than the scaled reference.
   */
  x(referenceX: number, from?: Across): number;
  /** The same for y. `top` follows R02, so a top row clears the top inset. */
  y(referenceY: number, from?: Down): number;
  /** A size of the reference frame in CSS px of this frame: n times s. */
  px(n: number): number;
}

/**
 * The side margin of a Short or a Glance frame on a device that covers its left or its right (a phone on its side):
 * the larger of the layout's own margin and the wider covered side + 6 px (as things at the top do, R02). With no
 * side covered further than the margin it is the layout's own.
 */
export function coveredMargin(insets: Insets, own: number): number {
  const side = Math.max(insets.left, insets.right);
  return Math.max(own, side > 0 ? side + LAYOUT_RULES.clearOfInset : 0);
}

/** The same at the foot: the larger of the layout's own margin and the bottom inset + 6 px (as the bands do, R03). */
export function coveredFoot(insets: Insets, own: number): number {
  return Math.max(own, insets.bottom > 0 ? insets.bottom + LAYOUT_RULES.clearOfInset : 0);
}

export function frameLayout(W: number, H: number, insets: Insets = NO_INSETS, before: LayoutName | null = null, as?: LayoutName): FrameLayout {
  // `as`: the layout named, not picked: the end of a size move is laid in its own layout on the frame of the instant (MOTION 12.12).
  const layout = as ?? pickLayout(W, H, before);
  const s = scaleOf(layout, W, H);
  const rules = LAYOUT_RULES;
  const reference: Reference =
    layout === 'desktop' || layout === 'ipad' || layout === 'iphone'
      ? REFERENCES[layout]
      : { width: W, height: H, margin: rules[layout].margin, top: rules[layout].margin };
  const own = reference.margin * s;
  const top = Math.max(own, insets.top + rules.clearOfInset);
  // A phone on its side: a Short or a Glance frame keeps the page's own size; its margin clears the covered sides
  // and the bottom the device covers (`coveredMargin`). The picture and what is staged on it stay the page's own.
  const margin = layout === 'short' || layout === 'glance' ? coveredMargin(insets, own) : own;
  const foot = layout === 'short' || layout === 'glance' ? coveredFoot(insets, own) : own;
  let width = Math.min(W, rules.widestByHeight * H);
  if (layout === 'iphone') width = Math.min(W, rules.columnByHeight * H);
  if (layout === 'short' || layout === 'glance') width = W;
  const area = { x: (W - width) / 2, width };
  return {
    layout, s, W, H, insets, margin, foot, top, area, reference,
    bands: layout === 'iphone' ? phoneBands(H, top - rules.clearOfInset, s) : null,
    x(referenceX, from = 'left') {
      if (from === 'left') return area.x + referenceX * s;
      if (from === 'right') return area.x + area.width - (reference.width - referenceX) * s;
      return area.x + area.width / 2 + (referenceX - reference.width / 2) * s;
    },
    y(referenceY, from = 'top') {
      if (from === 'top') return top + (referenceY - reference.top) * s;
      if (from === 'bottom') return H - (reference.height - referenceY) * s;
      return H / 2 + (referenceY - reference.height / 2) * s;
    },
    px: (n) => n * s,
  };
}
