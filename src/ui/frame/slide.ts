// A step of layout's slide (fault 305, way 1; MOTION 12.12): through a size-to-size move the type and the glass of
// the layout arrived at travel from where the layout left had them, at its scale, by the move's own word, so the
// interface moves with the picture and does not stand at its rest places from the move's first frame.
//
// One rule for the page and the canvas (SCREENS.md R05): a part both layouts have (by its name) keeps its identity
// and travels, drawn as the new layout draws it, shifted and scaled about its own top left; one the new layout has
// alone comes in at its place, late in the move's second half. What the old layout had alone goes with the old
// layout, at the step.
//
// Where the layout left would be drawn under the floor of SCREENS.md line 52 (or over its inverse) nothing travels:
// the place, the hero, the tab pill and the search control stand whole in the new layout from the first frame, and
// the rest comes in as a new part does.
//
// From iPhone, where the slide fits, two things stand in the new layout from the first frame and the rest travels:
// the tab pill, which is at the foot there (its way would be the frame's height, a step of over 40 px a frame),
// and the four readings, a column of rows there and a grid of cells elsewhere (drawn on each other on the way).

import { BACK_TREE } from '../../app/store';
import { CONTROL, controlPlaces, FIELD_PLACES } from '../controls/places';
import { PLATE_SPREAD } from '../../scenes/now/settings';
import { swell } from '../../motion';
import { frameLayout, type FrameLayout, type LayoutName } from '../layout/layout';
import { listedHours } from '../screens/now/desktop';
import { HOUR_ROW } from '../screens/now/hourWords';
import { ringSeen } from '../screens/now/ringSeen';
import type { ScreenPart, ScreenProps } from '../screens/contract';
import { blockClock, furniture, gridAndColumn, HOURS_AWAY, ringAndList, rowOf, seatSeen, STEPS, YIELD, type BlockClock } from './clocks';
import { partBlockRect } from './shade';
import { placeStyle } from './PartView';
import type { InterfaceIcon, InterfacePanel, InterfacePanels, PanelRect } from './panels';

/** The slide the frame drawn is in: the layout left, how far the move's word has come (`place`) and its share. */
export interface SlideNow { from: LayoutName; way: number; share: number; ring?: { x: number; y: number; r: number } | null; /** LAB RIDING: the ring as the frame of this instant shows it, by the stage's one function (src/scenes/ring.ts, `ringSeen`): its middle and radius, CSS px. */ seat?: { x: number; y: number; r: number } | null; /** The middles of the week row's seven plates as the world stages them in this frame, CSS px across; null where it does not stage all seven. */ week?: readonly number[] | null; /** The row those plates stand on as staged in this frame, CSS px down, and each layout's rise of that row over the day words on its reference picture. */ weekY?: number | null; rise?: Readonly<Partial<Record<LayoutName, number | null>>>; /** The scale of the frame the slide left, at the size it was left at. */ scaleLeft?: number | null; /** LAB (step 2): the scale of the frame the slide arrives at, at the size it arrives at. */ scaleTo?: number | null; /** LAB (step 2): the two layouts' frames at their own sizes (capture's road), where the tab pill stands while it unforms and forms. */ restLeft?: FrameLayout | null; restTo?: FrameLayout | null }

/** One part's pose: a shift in px of the frame and a scale about `at`, its top left at rest; `shown` is how much of it is seen. */
export interface Slid { x: number; y: number; k: number; shown: number; at: readonly [number, number]; /** LAB (row 358, 5): the search field's own width before `k`, from the layout left's to this one's by the way left (the two layouts state two widths; without it the glass is the new width in the move's first frame). */ wide?: number | undefined; /** Of a part both layouts have that travels: its place in the layout left and how much of its way is left, 1 to 0 (the shade's block of it, shade.ts). */ from?: { at: readonly [number, number]; left: number }; /** How much of the part's icons of the canvas is seen, where it is not `shown`. */ icon?: number | undefined; /** LAB (step 2): how much of the part's GLASS is seen where that is not `shown` (the tab pill's body stands while its words go, and forms before they come). */ glass?: number | undefined; /** LAB (step 2): the search control between the round button (0) and the field (1). */ open?: number | undefined }

/** The pose of a part of the layout in view, by its name; null where it has none. */
export type Slide = ((name: string) => Slid | null) & { olds: Old[]; left: ScreenProps | null; /** The layout left: its parts and its frame at this size. */ before: { parts: ScreenPart[]; frame: FrameLayout }; /** LAB (step 2): the tab pill in a change of size where one layout has it at the foot and the other at the top: two parts, each at its layout's own REST place and size, or null where the pill is the layout's own part. */ pills: { was: PillRest | null; here: PillRest | null } | null; /** LAB (step 2): the scale a part that does not wear its own sizes is drawn at in this frame. */ sizeNow: number; was: (name: string) => Shift | null; /** LAB (road iv by the gap): how much of an hour word is seen where the hero's block stands near it in this frame (clocks.ts, `YIELD`); left out, all of it. */ yields?: (name: string, oneWay: boolean) => number };

/** LAB (step 2): one of the tab pill's two parts: the pill as `layout` rests it (`frame`: that layout's frame at its own size), its box's top middle at `x`, `y` of the window, how far across the window of this instant stands from that rest's (`dx`, half the difference of the two widths: the part keeps the window's middle), and how much of its glass and of its words is seen. */
export interface PillRest { layout: LayoutName; frame: FrameLayout; s: number; x: number; y: number; dx: number; /** LAB (the lead's ruling of Dec 10, 2026, 3:15 AM MT): a part at the foot keeps its rest's distance from the window's foot; a part at the top, 0. */ dy: number; glass: number; words: number }

/**
 * LAB (step 2; the lead's ruling of Dec 9, 2026, 8:08 PM MT, way 2): between iPhone and iPad the tab pill does not travel. The pill of
 * the layout left UNFORMS at its own place over the move's first `PILL.leaves`, the pill of the layout arrived at FORMS at its own over
 * the last `PILL.comes`, in shares of the move's time; between the two no pill is drawn. The glass is the body (a panel's `phase`: the
 * whole body thins, src/world/panels/shaders.ts); the words ride the glass's own share (the lead's ruling of Dec 9, 2026, 11:31 PM MT),
 * so no word outlasts its glass and none is seen without it. The share is `pillThin`: a cube all the way stepped the words by 36 of 255
 * in the first instant of 18 (MEASURED), so it falls in a line first (the words' even step) and as a cube at its faint end (the glass's).
 * LAB (the lead's rulings of Dec 10, 2026, 2:15 and 2:36 AM MT): each part keeps the WINDOW'S MIDDLE while it thins or forms, at its
 * layout's own height (at its rest place a part stood up to 113 px off the middle, MEASURED); and the wider layout's part begins `PILL.gap`
 * after the narrower one's begins to leave, as soon as its room at the middle is there (8 instants of 60 with no pill, MEASURED; they were 25).
 * Before this each part stood at its rest place, because a pill riding the middle changed by 165 of 255 at its letters' edges from one
 * instant to the next (MEASURED, iPhone to iPad, instant 0 to 1): that is given up by the ruling.
 */
export const PILL = { leaves: 0.4, comes: 0.4, line: 1.7, until: 0.385, gap: 19 / 60, /** Between iPhone and iPad the narrower part begins to leave here (the top part's room is there from 25 of 60). */ begins: 0.1 } as const;
/** The pill's share (glass and words alike) at `way` of its going, 0 whole to 1 gone: a line to `PILL.until`, a cube's faint end from there. */
export const pillThin = (way: number): number => (way < PILL.until ? 1 - PILL.line * way : ((1 - PILL.line * PILL.until) * ((1 - way) / (1 - PILL.until)) ** 3));
/**
 * LAB (step 2; the lead's ruling of Dec 9, 2026, 8:46 PM MT): the search control ends its travel at `long` of the move's time, on its own
 * ease over that window, so the pill that forms beside it forms beside a neighbour that has arrived ("room first, then the forming").
 * It travels as one part: its width, its top and its gap to the window's right edge go from the box it leaves to the box it arrives at,
 * each as its layout rests it; across it stands by the window's right edge as that edge moves.
 */
export const SEARCH = { long: 0.7 } as const;

/** Where an icon of the layout left stands now, from its place there, and how much of it is seen. */
export interface Shift { x: number; y: number; shown: number }

/** A part drawn in the form it left, in the frame it left (ported by name from b8405dff; no mask). */
export interface Old { part: ScreenPart; frame: FrameLayout; slid: Slid }

/** The shared controls' parts by the places they stand in. */
const CONTROLS = [['tabPill', 'tab-pill'], ['searchField', 'search-field'], ['searchButton', 'search-field'], ['backPill', 'back-pill'], ['cancel', 'own:cancel'], ['bottomRow', 'bottom-row']] as const;

const clamp = (n: number): number => Math.min(1, Math.max(0, n));
/** LAB RIDING: the ring's travel from its iPhone place to its iPad place over which the six words only iPad has are seen: from `from` over `span`, each word over `each` of it. */
const RIDE = { from: 0.8, span: 0.2, each: 0.1 } as const;
/** LAB R: how far inside its seat, reference px toward the ring's middle, an hour's type begins its way in (and ends its way out). */
const RING_RISE = 14;
/** A plate's own point as the stage reads it out stands this far under the row of its top face, px of the layout's reference frame (MEASURED at rest, Dec 9, 2026). */
const PLATE_UNDER: Readonly<Partial<Record<LayoutName, number>>> = { desktop: 3, ipad: 2.8, iphone: 1.28 };
/** Between iPad and Desktop a reading goes sideways over this much less of its way than it goes up or down: the bend in its way. */
const READ_BEND = 0.3;
/** On the way to iPhone the left pair of readings stand this far over their row, CSS px (the rows' pitch is not scaled either), while they are there in the grid's form: iPad's two lines are taller than the column's row, and the value that goes across needs air over the row under it (clocks.ts, `COLUMN`). */
const READ_LIFT = 6;
/** A reading's ease between iPad and Desktop: slower into its end than `swell` (the last tenth of a second of 270 px in 1.5 s is under 1 px; `swell`'s is 3.6). */
const soft = (x: number): number => x * x * x * (x * (6 * x - 15) + 10);
/** The box the magnifier is drawn in, px of the reference frame (panels.ts, `GLYPH`). */
const GLYPH_BOX = 18;

function anchors(props: ScreenProps, parts: readonly ScreenPart[], wide: Map<string, number>, round: Set<string> = new Set()): Map<string, readonly [number, number]> {
  const { frame, address } = props;
  const at = new Map<string, readonly [number, number]>();
  const places = controlPlaces(frame, address.route, (BACK_TREE[address.route] ?? null) !== null);
  for (const [place, name] of CONTROLS) {
    const box = places[place];
    if (box) at.set(name, [box.x, box.y]);
    if (box?.width && place === 'searchField') wide.set(name, box.width);
    // LAB (step 2): the round search button is the field's own part at its least width.
    if (box?.width && place === 'searchButton') { wide.set(name, box.width); round.add(name); }
  }
  for (const part of parts) {
    const placed = placeStyle(part.at, frame);
    at.set(part.name, [Number(placed.left), Number(placed.top)]);
    if (placed.width !== undefined) wide.set(part.name, Number(placed.width));
  }
  return at;
}

/**
 * LAB (the lead's ruling of Dec 9, 2026, 10:41 PM MT): the ring's own run in a move between iPhone and Desktop, where the frame is laid by
 * the window of the instant and the layout left runs its leaving where it stands. `up`: toward Desktop, the layout with no ring.
 */
export interface RingRun { up: boolean; share: number; /** The week row's plates as the world stages them in this frame, and each layout's rise of that row (as `SlideNow` has them). */ week?: SlideNow['week']; weekY?: number | null; rise?: SlideNow['rise']; /** LAB (G4 on this pair): the frame of the size left and of the size arrived at, each at its rest, for the tab pill's two parts. */ restLeft?: FrameLayout | null; restTo?: FrameLayout | null }

/**
 * The slide of one frame, or null where none runs. With a ring's run (`run`) the hours round the ring, NOW's word and the ring's control are
 * seen on their seat's clock (clocks.ts, `seatSeen`: the stage's own clock for the hour's body), in whichever layout holds the ring, and
 * nothing else of that layout moves for it: a word goes with its body and comes with it.
 */
/** One part of the tab pill at its layout's rest place, `glass` of it seen; null where that layout has no pill or none of it is seen. */
const pillAt = (props: ScreenProps, rest: FrameLayout, glass: number): PillRest | null => {
  const box = controlPlaces(rest, props.address.route, (BACK_TREE[props.address.route] ?? null) !== null).tabPill, dx = (props.frame.W - rest.W) / 2;
  const dy = box && box.y > rest.H / 2 ? props.frame.H - rest.H : 0;
  return box && glass > 0 ? { layout: rest.layout, frame: rest, s: rest.s, x: box.x + dx, y: box.y + dy, dx, dy, glass, words: glass } : null;
};
/** The two parts of one frame: `wider` says the move goes to the wider layout, `way` is its share of the change of size, `begins` where the narrower part begins to leave going wider. Going narrower the mirror. */
const pillsAt = (props: ScreenProps, left: FrameLayout, to: FrameLayout, wider: boolean, way: number, begins: number): { was: PillRest | null; here: PillRest | null } => {
  const u = (wider ? way : 1 - way) - begins, narrow = pillThin(clamp(u / PILL.leaves)), wide = pillThin(1 - clamp((u - PILL.gap) / PILL.comes));
  return { was: pillAt(props, left, wider ? narrow : wide), here: pillAt(props, to, wider ? wide : narrow) };
};
export function slideOf(props: ScreenProps, partsOf: (props: ScreenProps) => ScreenPart[], now: SlideNow | null, run: RingRun | null = null): Slide | null {
  const inner = slideBetween(props, partsOf, now);
  const { frame } = props;
  if (run === null) return inner;
  // LAB (the type's finding of Dec 9, 2026, 11:28 PM MT): on the pair laid by the window a day's words stand under their stand as the world
  // stages it in this frame, in whichever layout is laid: across on the stand's middle (drawn in by the layout's `PLATE_SPREAD`), down at
  // the layout's own gap under the row at the scale it is drawn at. Laid by its columns alone a layout spread them up to 184 px off the row.
  // iPad's layout never rests on this pair, so there the words stand on the stands' middles (its own spread, 5.6 px at its rest, was 6.6 px in the wider window).
  const wide = new Map<string, number>();
  const parts = partsOf(props), at = anchors(props, parts, wide);
  const layout = frame.layout === 'desktop' || frame.layout === 'iphone' ? frame.layout : 'ipad';
  const week = run.week, rise = run.rise?.[layout];
  const dayOf = (name: string): Slid | null => {
    const day = /^day:(\d)$/.exec(name), corner = at.get(name), across = wide.get(name);
    if (!week || !day || !corner || across === undefined || typeof run.weekY !== 'number' || typeof rise !== 'number') return null;
    const middle = (week[0] + week[6]) / 2;
    return { x: middle + (week[Number(day[1])] - middle) / (layout === 'ipad' ? 1 : PLATE_SPREAD[layout]) - across / 2 - corner[0], y: run.weekY + (rise - (PLATE_UNDER[layout] ?? 0)) * frame.s - corner[1], k: 1, shown: 1, at: corner };
  };
  // What a slide holds beside its poses where no slide runs under this one.
  const bare = { pills: null, sizeNow: frame.s, olds: [] as Old[], left: null, before: { parts, frame }, was: (): Shift | null => null };
  // LAB (G4 on the pair laid by the window): the tab pill's two parts over the room's step alone (the window changes size in it and nowhere else),
  // in the shares the pill has between iPhone and iPad (`PILL`, `pillThin`): the same count of instants, the same steps. Outside the step the layout's own pill stands.
  const step = clamp(run.up ? (run.share - (1 - STEPS.room)) / STEPS.room : run.share / STEPS.room);
  const pills = step > 0 && step < 1 && run.restLeft && run.restTo && at.has('tab-pill')
    ? pillsAt(props, run.restLeft, run.restTo, run.up, step, 0)
    : null;
  const unposed = (name: string): Slid | null => (pills && name === 'tab-pill' ? { x: 0, y: 0, k: 1, shown: 0, at: at.get(name)! } : null);
  if (frame.layout === 'desktop') return Object.assign((name: string): Slid | null => unposed(name) ?? dayOf(name) ?? (inner ? inner(name) : null), inner ?? bare, pills ? { pills } : {});
  const listed = listedHours(props.values);
  const seenOf = (name: string): number | null => {
    const hour = /^(?:was:)?hour:(\d+)$/.exec(name);
    if (!hour && !/^(?:was:)?own:(now-mark|ring)$/.test(name)) return null;
    return seatSeen(run.up, hour ? Math.max(0, Number(hour[1]) - (listed[0] ?? Number(hour[1]))) : 0, run.share);
  };
  if (inner === null) {
    const pose = (name: string): Slid | null => { const seen = seenOf(name), corner = at.get(name); return unposed(name) ?? (seen === null || seen >= 1 || !corner ? dayOf(name) : { x: 0, y: 0, k: 1, shown: seen, at: corner }); };
    return Object.assign(pose, bare, { pills });
  }
  const pose = (name: string): Slid | null => { const slid = unposed(name) ?? dayOf(name) ?? inner(name), seen = seenOf(name); return slid && seen !== null ? { ...slid, shown: slid.shown * seen } : slid; };
  const olds = inner.olds.map((old) => { const seen = seenOf(old.part.name); return seen === null ? old : { ...old, slid: { ...old.slid, shown: old.slid.shown * seen } }; });
  return Object.assign(pose, inner, { olds }, pills ? { pills } : {});
}

/** The slide of a step of layout, or null where none runs or the layout left is the one in view. */
function slideBetween(props: ScreenProps, partsOf: (props: ScreenProps) => ScreenPart[], now: SlideNow | null): Slide | null {
  const { frame } = props;
  if (now === null || now.from === frame.layout) return null;
  const from: ScreenProps = { ...props, frame: frameLayout(frame.W, frame.H, frame.insets, null, now.from) };
  const parts = partsOf(props);
  const left0 = partsOf(from);
  const wideHere = new Map<string, number>();
  const wideWas = new Map<string, number>();
  const roundWas = new Set<string>(), roundHere = new Set<string>();
  const was = anchors(from, left0, wideWas, roundWas), here = anchors(props, parts, wideHere, roundHere);
  // A part that wears its own eased sizes (contract.ts, `sized`) is shifted and never scaled.
  const sized = new Set<string>(parts.filter((part) => part.sized).map((part) => part.name));
  // LAB R: between iPad and Desktop the move's own word is the room's (the stage re-timed the mover's `parts` traveller over the room's step).
  const way = now.way;
  const left = 1 - way;
  // LAB FL (row 340): where the layout left would be drawn under the floor the ride's start is held at the floor, not dropped.
  // LAB (step 2): no floor at all. The move's first share must draw a part at the size the layout left has it (a floor of 0.78 drew
  // the pill, the search control and NOW's word at 0.42 of their size one instant after the rest, iPhone to iPad).
  const begins = from.frame.s / frame.s;
  const column = gridAndColumn(now.from, frame.layout);
  // LAB (step 2): a part that does not wear its own sizes is sized by the share between the two layouts' rests (`scaleLeft`, `scaleTo`:
  // the scale each layout has at its own size), not by the scale the layout left would have in the window as it is now.
  const byRests = !ringAndList(now.from, frame.layout) && typeof now.scaleLeft === 'number' && typeof now.scaleTo === 'number';
  const sizeNow = byRests ? now.scaleLeft! * left + now.scaleTo! * way : frame.s * (begins * left + way);
  const k = sizeNow / frame.s;
  // From iPhone and to it the tab pill stands (see the head of this file), and a reading that does not wear its own sizes.
  // LAB P (row 340): between iPad and iPhone a reading that does (the type's block) is carried from its old corner on its own clock.
  const stands = (name: string): boolean => (now.from === 'iphone' || frame.layout === 'iphone') && name.startsWith('reading') && !(column && sized.has(name));
  // LAB (step 2, way 2): the tab pill where one layout has it at the foot and the other at the top (every leg with iPhone): two parts.
  // LAB (G4): the glass's share ends as the cube of the way left, so its faint end steps small (`pillThin`).
  const pills = (now.from === 'iphone' || frame.layout === 'iphone') && was.has('tab-pill') && here.has('tab-pill') && now.restLeft && now.restTo
    ? pillsAt(props, now.restLeft, now.restTo, now.restTo.W > now.restLeft.W, now.share, PILL.begins)
    : null;
  // What comes in does so over the move's last quarter: by then the picture under it has under a sixth of its way left.
  const shown = clamp(now.share * 4 - 3);
  // LAB R (row 340, INTERIM, iPad and Desktop; the clocks are clocks.ts): an hour the ring and the list both have is ONE
  // block, its row in the list or its stack on the ring as the world stages it (`now.ring`: the marks' middle and
  // reach) and never on the way between; an hour the list has not, the word NOW and the ring's control are seen on
  // their seat's clock, none of them before the ring is whole. The readings travel inside the room's step, on an arc.
  const pair = ringAndList(now.from, frame.layout);
  const up = pair && frame.layout === 'desktop', down = pair && !up;
  const listed = pair ? listedHours(props.values) : [];
  const clock = (name: string): BlockClock => blockClock(now.from, frame.layout, name, now.share, way, listed);
  const RING = /^(hour:|own:(now-mark|ring))/, LIST = /^own:(hours|trace)/;
  const seen = up ? ringSeen(from.frame) : down ? ringSeen(frame) : null;
  const ringK = seen && now.ring ? now.ring.r / seen.radiusPx : 1;
  /** A point of the ring's layout, where the ring as drawn carries it. */
  const onRing = (at: readonly [number, number]): readonly [number, number] => (seen && now.ring ? [now.ring.x + ringK * (at[0] - seen.x), now.ring.y + ringK * (at[1] - seen.y)] : at);
  const listShown = furniture(up, now.share);
  /** A point of the ring's type on its way out of the ring: `RING_RISE` px of the ring's layout nearer the ring's middle while none of it is seen, at its seat when all of it is. */
  const risen = (to: readonly [number, number], shownNow: number): readonly [number, number] => {
    const middle = now.ring ?? seen;
    if (!middle) return to;
    const far = Math.hypot(middle.x - to[0], middle.y - to[1]), short = far > 0 ? Math.min(1, ((1 - swell(shownNow)) * RING_RISE * (up ? from.frame.s : frame.s)) / far) : 0;
    return [to[0] + (middle.x - to[0]) * short, to[1] + (middle.y - to[1]) * short];
  };
  const gap = (a: string, b: string, i: 0 | 1): number => { const w0 = was.get(a), w1 = was.get(b), h0 = here.get(a), h1 = here.get(b); return w0 && w1 && h0 && h1 && h1[i] !== h0[i] ? (w1[i] - w0[i]) / (h1[i] - h0[i]) : begins; };
  const small = Math.min(begins, gap('reading:wind', 'reading:humidity', 0), gap('reading:wind', 'reading:pressure', 1));
  const olds: Old[] = [];
  if (pair) for (const part of left0) {
    const at = was.get(part.name);
    // The list's line is not a leaving part: each row carries its own piece of it (the type's, hourWords.tsx), so the line goes with its rows.
    if (!at || here.has(part.name) || !(up ? RING : /^own:hours/).test(part.name)) continue;
    const shownNow = up ? clock(part.name).seen ?? 0 : listShown;
    const to = up ? risen(onRing(at), shownNow) : at;
    olds.push({ part: { ...part, name: `was:${part.name}` as ScreenPart['name'] }, frame: from.frame, slid: { x: to[0] - at[0], y: to[1] - at[1], k: 1, shown: shownNow, at } });
  }
  // LAB (step 2, the lead's rulings of 7:29 and 9:37 PM MT, Dec 9, 2026): where each layout RESTS its parts, at its own size. The place goes
  // straight between its two rests on the search's clock (home by `SEARCH.long`, never rising with the frame's row); between iPhone and iPad the hero goes
  // straight too, while the ring's hour words are away (road iii: with the hours seen its last line lay on the ring's 11 PM in 5 instants of 61, iPhone to iPad); a reading goes
  // from the box it rests in to the box it rests in, counted from the window's right edge as the search is (clocks.ts, `COLUMN_ROAD`).
  const restOf = (rest: FrameLayout | null | undefined) => { if (!byRests || !rest) return null; const one = { ...props, frame: rest }, parts = partsOf(one); return Object.assign(anchors(one, parts, new Map()), { parts, frame: rest }); };
  const restWas = restOf(now.restLeft), restHere = restOf(now.restTo);
  // LAB RIDING (the lead's order of Dec 10, 2026, 12:10 AM MT; kit/spec/MOTION.md, Size to size: "the ring keeps its size and slides and
  // rises as a whole", "the six labels iPhone does not show fade up as the ring reaches its iPad place"): between iPhone and iPad an hour
  // word RIDES the ring as the frame of the instant shows it (`now.seat`, the stage's one function). Its seat is its anchor's place from
  // the ring's middle counted in the ring's radii: as its own layout has it, and where both layouts have the word, the two mixed by the
  // move's word. The six words iPhone has not are seen by the ring's TRAVEL (how far its middle has come from its iPhone place to its
  // iPad place): they fade up over its last fifth, clockwise from NOW, and go the same way back. NOW's word rides as the hours do.
  const HOUR = /^hour:\d+$/, RIDES = /^(hour:\d+|own:now-mark)$/;
  const ringWas = column ? ringSeen(from.frame) : null, ringHere = column ? ringSeen(frame) : null;
  // With no world to read (a test's frame), the two layouts' rings mixed by the move's word stand in for the ring seen.
  const seat = ringWas && ringHere ? now.seat ?? { x: ringWas.x * left + ringHere.x * way, y: ringWas.y * left + ringHere.y * way, r: ringWas.radiusPx * left + ringHere.radiusPx * way } : null;
  // A word's place in radii is read where its layout RESTS (a layout staged wider than its rest holds its side words at the window's edge, not on the ring).
  const restRingWas = column && now.restLeft ? ringSeen(now.restLeft) : null, restRingHere = column && now.restTo ? ringSeen(now.restTo) : null;
  const radii = (at: readonly [number, number] | undefined, ring: { x: number; y: number; radiusPx: number }): readonly [number, number] | null => (at ? [(at[0] - ring.x) / ring.radiusPx, (at[1] - ring.y) / ring.radiusPx] : null);
  const seatOf = (name: string): readonly [number, number] | null => {
    if (!seat) return null;
    const a = restWas && restRingWas ? radii(restWas.get(name), restRingWas) : radii(was.get(name), ringWas!), b = restHere && restRingHere ? radii(restHere.get(name), restRingHere) : radii(here.get(name), ringHere!);
    const rel = a && b ? [a[0] * left + b[0] * way, a[1] * left + b[1] * way] : a ?? b;
    return rel ? [seat.x + seat.r * rel[0], seat.y + seat.r * rel[1]] : null;
  };
  const toPad = frame.layout !== 'iphone';
  const phoneRing = toPad ? restRingWas : restRingHere, padRing = toPad ? restRingHere : restRingWas;
  const along = phoneRing && padRing ? [padRing.x - phoneRing.x, padRing.y - phoneRing.y] : null;
  const travel = seat && now.seat && along && phoneRing ? clamp(((seat.x - phoneRing.x) * along[0] + (seat.y - phoneRing.y) * along[1]) / (along[0] ** 2 + along[1] ** 2)) : toPad ? way : left;
  const lone = column ? [...(toPad ? here : was).keys()].filter((name) => HOUR.test(name) && !(toPad ? was : here).has(name)).sort((a, b) => Number(a.slice(5)) - Number(b.slice(5))) : [];
  /** How much of a word only iPad has is seen: the ring's travel over its last fifth, each word's own half of it, clockwise from NOW. */
  const loneShown = (name: string): number => { const c = clamp((travel - RIDE.from - (RIDE.span - RIDE.each) * (lone.indexOf(name) / Math.max(1, lone.length - 1))) / RIDE.each); return c * c * (3 - 2 * c); };
  if (seat && !toPad) for (const part of left0) {
    const at = was.get(part.name), to = seatOf(part.name);
    if (!at || !to || here.has(part.name) || !HOUR.test(part.name)) continue;
    const seenNow = loneShown(part.name);
    if (seenNow > 0) olds.push({ part: { ...part, name: `was:${part.name}` as ScreenPart['name'] }, frame: from.frame, slid: { x: to[0] - at[0], y: to[1] - at[1], k: 1, shown: seenNow, at } });
  }
  // LAB W (row 340): between iPad and iPhone a day's words stand over their plate as the world stages it in this frame
  // (`now.week`), not on the straight line between the two layouts' columns: the plates' row, drawn in by the spread the
  // plates have over the words (the stage's `PLATE_SPREAD`), and the middle of the day's words on it. Up and down it rides the move's word.
  const week = column || pair ? now.week : null;
  // LAB (the lead's order of Dec 9, 2026, 1:45 PM MT): between iPad and Desktop a day's words keep their gap to the plates' row as the
  // world stages it in this frame: the gap of the layout left in px of the size it was left at at the first instant, the one arrived at at the last, on the move's word
  // between; never the picture's own scale. Across, the words' middle is carried, not their corner (the two layouts' boxes differ in width).
  const gapOf = (layout: LayoutName, s: number): number | null => { const rise = now.rise?.[layout]; return rise === null || rise === undefined ? null : (rise - (PLATE_UNDER[layout] ?? 0)) * s; };
  const gapWas = gapOf(now.from, now.scaleLeft ?? from.frame.s), gapHere = gapOf(frame.layout, frame.s);
  // Over the move's last twentieth the words come off the plate onto the layout's own place: the end is the layout at rest to the px (the plates' row is read to about half a px).
  const onPlate = 1 - clamp((way - 0.95) / 0.05) ** 2;
  const underPlate = pair && typeof now.weekY === 'number' && gapWas !== null && gapHere !== null ? now.weekY + gapWas * left + gapHere * way : null;
  const spreadOf = (layout: LayoutName): number => PLATE_SPREAD[layout === 'iphone' || layout === 'desktop' ? layout : 'ipad'];
  const spread = spreadOf(now.from) * left + spreadOf(frame.layout) * way;
  const overPlate = (name: string): number | null => {
    const day = /^day:(\d)$/.exec(name), wide = wideHere.get(name);
    if (!week || !day || wide === undefined) return null;
    // The day's words are set about the middle of the box the layout in view gives it, through the whole move (MEASURED on the type's block).
    const middle = (week[0] + week[6]) / 2;
    return middle + (week[Number(day[1])] - middle) / spread - wide / 2;
  };
  const pose = (name: string): Slid | null => {
    const at = here.get(name);
    if (!at) return null;
    const before = was.get(name);
    const a = restWas?.get(name), b = restHere?.get(name);
    if (a && b && before && (name === 'place' || (column && name === 'hero'))) {
      // The hero waits until the ring's hours are gone (clocks.ts, `HOURS_AWAY`) and is home with the search.
      const t = name === 'hero' ? swell(clamp((now.share - HOURS_AWAY.gone) / (SEARCH.long - HOURS_AWAY.gone))) : swell(clamp(now.share / SEARCH.long));
      return { x: a[0] + (b[0] - a[0]) * t - at[0], y: a[1] + (b[1] - a[1]) * t - at[1], k: sized.has(name) ? 1 : k, shown: 1, at, from: { at: before, left: 1 - t } };
    }
    if (a && b && before && column && name.startsWith('reading:') && sized.has(name)) {
      const { travel, across = travel, arrange } = clock(name);
      const fromRight = now.restLeft!.W - a[0], toRight = now.restTo!.W - b[0];
      return { x: frame.W - (fromRight + (toRight - fromRight) * across) - at[0], y: a[1] + (b[1] - a[1]) * travel - at[1], k: 1, shown: 1, at, from: { at: before, left: 1 - arrange } };
    }
    if (pair && before && rowOf(name, listed) !== null) {
      // In the list or on the ring, nothing between (clocks.ts): the row goes and comes a third of its height under its place.
      const { travel, seen = 1 } = clock(name), inList = (up ? travel : 1 - travel) === 1;
      // The point the part is placed by: Desktop's row by its corner, the ring's stack by its hang point, `HOUR_ROW.hang` right of that corner (hourWords.tsx).
      const hung = onRing(up ? before : at);
      const ring = up ? [hung[0] - HOUR_ROW.hang * frame.s, hung[1]] : hung;
      const list = up ? at : [before[0] + HOUR_ROW.hang * from.frame.s, before[1] + (1 - swell(seen)) * 12 * from.frame.s];
      const to = inList ? (up ? [at[0], at[1] + (1 - swell(seen)) * 12 * frame.s] : list) : risen([ring[0], ring[1]], seen);
      return { x: to[0] - at[0], y: to[1] - at[1], k: 1, shown: seen, icon: inList ? seen : 0, at };
    }
    if (up && LIST.test(name)) return { x: 0, y: 0, k: 1, shown: listShown, at };
    if (down && RING.test(name)) { const shownNow = clock(name).seen ?? 0, to = risen(onRing(at), shownNow); return { x: to[0] - at[0], y: to[1] - at[1], k: 1, shown: shownNow, at }; }
    if (pair && before && name.startsWith('reading:')) {
      // The share of the way from iPad's place to Desktop's: the same bent way both ways, slow to start and slow to stop on each axis (no step at either end).
      const travel = clock(name).travel, toDesk = up ? travel : 1 - travel;
      const ipad = up ? before : at, desk = up ? at : before;
      const grown = up ? swell(travel) : 1 - swell(1 - travel);
      return { x: ipad[0] + (desk[0] - ipad[0]) * soft(clamp((toDesk - READ_BEND) / (1 - READ_BEND))) - at[0], y: ipad[1] + (desk[1] - ipad[1]) * soft(toDesk) - at[1], k: sized.has(name) ? 1 : small * (1 - grown) + grown, shown: 1, icon: up ? clamp(2 * travel - 1) : 1, at, from: { at: before, left: 1 - travel } };
    }
    // The pill's two parts are drawn at their rests (`pills`): the part of the layout in view is not posed.
    if (pills && name === 'tab-pill') return { x: 0, y: 0, k: 1, shown: 0, at };
    if (name === 'search-field' && byRests && now.restLeft && now.restTo) {
      // One part from box to box, each as its layout rests it (`SEARCH`).
      const boxIn = (one: FrameLayout) => {
        const places = controlPlaces(one, props.address.route, (BACK_TREE[props.address.route] ?? null) !== null), box = places.searchField ?? places.searchButton;
        return box && box.width !== null ? { right: one.W - box.x - box.width, top: box.y, wide: box.width, round: places.searchField === null } : null;
      };
      const a = boxIn(now.restLeft), b = boxIn(now.restTo);
      if (a && b) {
        const t = swell(clamp(now.share / SEARCH.long)), mix = (x: number, y: number): number => x + (y - x) * t, width = mix(a.wide, b.wide);
        return { x: frame.W - mix(a.right, b.right) - width - at[0], y: mix(a.top, b.top) - at[1], k, shown: 1, at, wide: width / k, open: a.round === b.round ? undefined : b.round ? 1 - t : t };
      }
    }
    const rest = column && name.startsWith('reading') ? 1 - clock(name).travel : left;
    const lift = column && frame.layout === 'iphone' && /^reading:(wind|pressure)/.test(name) ? READ_LIFT * clock(name).travel * (1 - clock(name).arrange) : 0;
    const plate = overPlate(name);
    const day = /^day:\d$/.test(name), wide = day ? (wideWas.get(name) ?? 0) - (wideHere.get(name) ?? 0) : 0;
    // LAB (step 2): the search control is one part from the box it leaves to the box it arrives at: its width between the two layouts' own at their rests.
    const wideAt = (width: number, s: number, restS: number | null | undefined): number => (byRests && typeof restS === 'number' ? (width / s) * restS : width);
    const span = name === 'search-field' && wideWas.has(name) && wideHere.has(name) ? (wideAt(wideWas.get(name)!, from.frame.s, now.scaleLeft) * rest + wideAt(wideHere.get(name)!, frame.s, now.scaleTo) * (1 - rest)) / k : undefined;
    // Between the round button (0) and the field (1), where the two layouts differ in it.
    const open = name === 'search-field' && span !== undefined && roundWas.has(name) !== roundHere.has(name) ? (roundHere.has(name) ? rest : 1 - rest) : undefined;
    const posed: Slid = before && !stands(name) ? { x: plate === null ? (before[0] + (pair && day ? wide / 2 : 0) - at[0]) * rest : (plate - at[0]) * (pair ? onPlate : 1), y: day && underPlate !== null ? (underPlate - at[1]) * onPlate : (before[1] - at[1]) * rest - lift, k: sized.has(name) ? 1 : k, shown: 1, at, wide: span, open, from: { at: [before[0] + (pair && day ? wide / 2 : 0), before[1]], left: rest } } : { x: 0, y: 0, k: 1, shown: before ? 1 : shown, at };
    // LAB RIDING: between iPhone and iPad the ring's hour words and NOW's word ride the ring as seen; a word only iPad has is seen by the ring's travel.
    const to = column && RIDES.test(name) ? seatOf(name) : null;
    return to ? { ...posed, x: to[0] - at[0], y: to[1] - at[1], shown: before ? posed.shown : loneShown(name) } : posed;
  };
  // LAB road (iv) BY THE GAP (clocks.ts, `YIELD`): a part's type box about its corner as one rest has it ([right of it, under it, width, height]),
  // and in this frame: the two rests' boxes mixed by the way of the size (the sizes go between the rests), one rest's where the other has no such part.
  type Rest = NonNullable<ReturnType<typeof restOf>>;
  const boxAt = (rest: Rest | null, name: string): number[] | null => {
    const part = rest?.parts.find((one) => one.name === name), at = rest?.get(name), rect = part ? partBlockRect(part, rest!.frame) : null;
    return rect && at ? [rect.x - at[0], rect.y - at[1], rect.width, rect.height] : null;
  };
  // Where the type does not go by the rests (`oneWay` false: today's sizes), each rest's box is worn at the scale its layout has in this window.
  const boxNow = (name: string, oneWay: boolean): number[] | null => {
    const a = boxAt(restWas, name)?.map((n) => (oneWay ? n : (n * from.frame.s) / now.scaleLeft!)), b = boxAt(restHere, name)?.map((n) => (oneWay ? n : (n * frame.s) / now.scaleTo!));
    return a && b ? a.map((n, i) => n * left + b[i] * way) : a ?? b ?? null;
  };
  /** The clear distance across and down between two boxes [x, y, width, height]: under 0 where they share that span. */
  const apart = (a: number[], b: number[]): number[] => [Math.max(b[0] - a[0] - a[2], a[0] - b[0] - b[2]), Math.max(b[1] - a[1] - a[3], a[1] - b[1] - b[3])];
  const yields = (name: string, oneWay: boolean): number => {
    const hero = column && HOUR.test(name) ? pose('hero') : null, word = hero ? pose(name) : null, heroBox = boxNow('hero', oneWay), wordBox = boxNow(name, oneWay);
    if (!hero || !word || !heroBox || !wordBox) return 1;
    // Where the word rests by the hero: nearer than `near`, it is 0 from `rest` px under that distance, and whole at the distance itself.
    const rests = [restWas, restHere].flatMap((rest) => { const at = rest?.get('hero'), to = rest?.get(name), a = boxAt(rest, 'hero'), b = boxAt(rest, name); return at && to && a && b ? [apart([at[0] + a[0], at[1] + a[1], a[2], a[3]], [to[0] + b[0], to[1] + b[1], b[2], b[3]])] : []; });
    const near = Math.min(YIELD.near, ...rests.map((one) => Math.max(one[0], one[1]) - YIELD.rest));
    const reach = (i: number, most: number): number => Math.min(most, ...rests.map((one) => one[i] - near).filter((n) => n > 0));
    const now = apart([hero.at[0] + hero.x + heroBox[0], hero.at[1] + hero.y + heroBox[1], heroBox[2], heroBox[3]], [word.at[0] + word.x + wordBox[0], word.at[1] + word.y + wordBox[1], wordBox[2], wordBox[3]]);
    return clamp(Math.max((now[0] - near) / reach(0, YIELD.across), (now[1] - near) / reach(1, YIELD.down)));
  };
  // Back, the list's own icons (an hour's, a reading's glyph) are of the layout left: an hour's stays beside its block
  // until the block is half way to the ring, a reading's glyph goes over the first half of the reading's way.
  const wasAt = (name: string): Shift | null => {
    // An hour in the form of the layout left, either way (the shade's block of it, shade.ts): the list's row by its corner, the ring's stack by its hang point.
    const row = pair && rowOf(name, listed) !== null;
    const at = here.get(name), before = was.get(name), slid = (down || row) && before ? pose(name) : null;
    if (!at || !before || !slid) return null;
    const { travel, seen = 1 } = clock(name);
    if (row) return { x: at[0] + slid.x - (before[0] + HOUR_ROW.hang * (down ? from.frame.s : -frame.s)), y: at[1] + slid.y - before[1], shown: travel === 0 ? seen : 0 };
    return name.startsWith('reading:') ? { x: at[0] + slid.x - before[0], y: at[1] + slid.y - before[1], shown: clamp(1 - 2 * travel) } : null;
  };
  return Object.assign(pose, { pills, sizeNow, olds, left: down ? from : null, before: { parts: left0, frame: from.frame }, was: wasAt, yields });
}

/** A part's style in its pose: the shift and the scale go before its own hang, about its top left. */
export function slidStyle<T extends { transform?: string; opacity?: number | string }>(style: T, slid: Slid | null): T {
  if (slid === null) return style;
  const moved = { ...style, transform: `translate(${slid.x}px, ${slid.y}px) scale(${slid.k})${style.transform ? ` ${style.transform}` : ''}`, transformOrigin: '0 0' };
  if (slid.wide !== undefined) Object.assign(moved, { width: slid.wide });
  return slid.shown < 1 ? { ...moved, opacity: Number(style.opacity ?? 1) * slid.shown } : moved;
}

/** The part a panel or an icon of the canvas belongs to: its own id, or the id less its last segments; the iPhone search button stands in the field's part. */
function poseOf(id: string, slide: Slide): Slid | null {
  for (let name = id.replace(/^search-button/, 'search-field'); ; name = name.slice(0, name.lastIndexOf(':'))) {
    const slid = slide(name);
    if (slid !== null || !name.includes(':')) return slid;
  }
}

export const rectIn = (rect: PanelRect, slid: Slid): PanelRect => ({
  x: slid.at[0] + slid.x + slid.k * (rect.x - slid.at[0]),
  y: slid.at[1] + slid.y + slid.k * (rect.y - slid.at[1]),
  width: rect.width * slid.k,
  height: rect.height * slid.k,
});

/** The canvas's panels and icons in the same poses as the page's parts. */
export function slidFace(face: InterfacePanels, slide: Slide, iconsOf?: (props: ScreenProps) => readonly InterfaceIcon[], pillPanels?: (frame: FrameLayout, layout: LayoutName) => readonly InterfacePanel[]): InterfacePanels {
  // The icons of the layout left that the layout in view has not: each by the part it stood in.
  const left = iconsOf && slide.left ? iconsOf(slide.left).flatMap((icon) => {
    const shift = slide.was(icon.id.slice(0, icon.id.lastIndexOf(':')));
    return shift && shift.shown > 0 ? [{ ...icon, rect: { ...icon.rect, x: icon.rect.x + shift.x, y: icon.rect.y + shift.y }, phase: icon.phase * shift.shown }] : [];
  }) : [];
  const posed = <T extends InterfacePanel | InterfaceIcon>(one: T): T => {
    const slid = poseOf(one.id, slide);
    if (slid === null) return one;
    const moved = { ...one, rect: rectIn(one.rect, slid) };
    if (slid.wide !== undefined && (one.id === 'search-field' || one.id === 'search-button')) moved.rect.width = slid.wide * slid.k;
    // LAB (step 2): the magnifier stands in the button's middle at the button's end and at the field's own inset at the field's.
    if (slid.open !== undefined && /^search-(field|button):glyph$/.test(one.id)) moved.rect.x = slid.at[0] + slid.x + ((CONTROL.searchButton - GLYPH_BOX) / 2 + (FIELD_PLACES.wide.pad - (CONTROL.searchButton - GLYPH_BOX) / 2) * slid.open) * slide.sizeNow;
    return 'radius' in moved ? { ...moved, phase: one.phase * (slid.glass ?? slid.shown), radius: moved.radius * slid.k } : { ...moved, phase: one.phase * (slid.icon ?? slid.shown) };
  };
  // LAB (step 2): the glass of the tab pill's two parts, each as its layout forms it at rest, by how much of it is seen.
  const pill = (one: PillRest | null, prefix: string): InterfacePanel[] => (one && pillPanels ? pillPanels(one.frame, one.layout).map((panel) => ({ ...panel, id: `${prefix}${panel.id}`, rect: { ...panel.rect, x: panel.rect.x + one.dx, y: panel.rect.y + one.dy }, phase: panel.phase * one.glass })) : []);
  const own = slide.pills && pillPanels ? face.panels.filter((panel) => !panel.id.startsWith('tab-pill')) : face.panels;
  const leaving = slide.pills ? [...pill(slide.pills.here, ''), ...pill(slide.pills.was, 'was:')] : [];
  return { ...face, panels: [...own.map(posed), ...leaving], icons: [...face.icons.map(posed), ...left] };
}
