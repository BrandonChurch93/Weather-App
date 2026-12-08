// The close-up views of the screen units (`diag=closeup`, capture, Desktop; kit/02-SUBJECT.md, The units): what each one looks at,
// and where the shared solver of `./closeup.ts` stands it on the frame. Start numbers; the fill itself is the config's
// (`framing.closeup.maxFill`, the most an uncut subject may fill: the solver aims `CLOSEUP_UNDER_MOST_FILL` under it, since an
// instrument at rest already fills 0.67 to 0.80 of the frame's height and a close-up is nearer than the rest view).

/** The view's name in the address (`diag=closeup`) and the one layout it is drawn on, as Now's close-up. */
export const CLOSEUP_VIEW = 'closeup';
export const CLOSEUP_LAYOUT = 'desktop';

/** One unit's subject: the staged objects whose ids match, and of those the `nearest` whose middles are seen nearest the frame's middle column (absent: all). */
export interface CloseupSubject {
  ids: RegExp;
  nearest?: number;
}

/**
 * The subject of each screen unit's close-up, by the words of kit/02-SUBJECT.md: the ribbon (three hours of it), the pillars (three),
 * the instrument, the cloud layer over the storm (the Map's is a spot of the slab, `MAP_SPOT`, since the layer stages no object
 * there), the sculpture at a strike, one dome.
 */
export const CLOSEUP_SUBJECTS: Readonly<Record<string, CloseupSubject>> = {
  tonight: { ids: /^tonight\.hour\.\d+$/, nearest: 3 },
  // Three pillars and the icon over each (a pillar and its icon stand on one column, so the six nearest are three pairs).
  week: { ids: /^week\.pillar\.\d+(\.icon)?$/, nearest: 6 },
  wind: { ids: /^wind\.(ring|arrow)$/ },
  humidity: { ids: /^humidity\.drop$/ },
  pressure: { ids: /^pressure\.(ring|needle)$/ },
  sun: { ids: /^sun\.arch\./ },
  moon: { ids: /^moon\.ball$/ },
  // The three boxes of either make (src/scenes/storm/settings.ts, `SCULPTURE_ID`: iPhone's are named apart).
  storm: { ids: /^storm\.sculpture\.(iphone\.)?\w+$/ },
  places: { ids: /^places\.dome\.\d+$/, nearest: 1 },
};

/** The Map's unit, and its subject: a spot of the slab about the place of the storm in view (about Denver where the values tell none), this share of the slab's width across and this tall over the slab's top face. */
export const MAP_UNIT = 'map';
export const MAP_SPOT = { widthShare: 0.12, heightM: 0.12 } as const;

/** How far under `framing.closeup.maxFill` the solver aims, a share of the frame's height. */
export const CLOSEUP_UNDER_MOST_FILL = 0.02;
/** The subject is never seen wider than this share of the frame's width, so a wide one (the arch, three pillars) is not cut. */
export const CLOSEUP_WIDEST_SHARE = 0.86;
/** The row the subject's middle stands on, a share of the frame's height from its top. */
export const CLOSEUP_MIDDLE_ROW_SHARE = 0.5;
/** The camera stays at least this high over the resting water, metres. */
export const CLOSEUP_LOWEST_M = 0.04;
/** The solver's passes: each one stands the camera where the last pass's seen box asks; the box settles in a few. */
export const CLOSEUP_PASSES = 12;

/** How far the close view has travelled on a frame that names no share (`format.closeup`): the whole close-up, as before the share (Q47). */
export const CLOSEUP_WHOLE = 1;
/**
 * The small bodies the close-up leaves out (Now's platforms and the icons over them), by the close view's share (Q47): not staged
 * from `absentFrom` up, whole from `wholeTo` down, arriving by `form` between. The film's builder's numbers (asked Dec 6, 2026,
 * 12:57 AM MT): the film hands share 1 - swell(u) over film frames 5829 to 5897, so the first body is first seen at frame 5839
 * (frame 5838 hands share 0.9521, still over `absentFrom`) and the last is whole at frame 5888, nine frames before the cue. Start
 * numbers, for the lead to rule by the picture.
 */
export const CLOSEUP_BODIES = {
  absentFrom: 0.95,
  wholeTo: 0.05,
  /**
   * The stagger across the row (the lead's order of 4:20 AM MT, Dec 6, 2026; fault 100): the last body of the row starts this
   * share of the way from `absentFrom` to `wholeTo` after the first, and the bodies between at even steps, in the row's own order
   * (the first day first). Each body's own forming takes the rest of the way, so the first is first seen where the row was
   * (frame 5839 of the film) and the last is whole where the row was (frame 5888). At 0.5 with seven bodies: a body starts 0.075
   * of the share after the one before it and forms over 0.45. A start number, for the lead to rule by the picture.
   */
  stagger: 0.5,
  /**
   * Where the frame's edge bounds the row's turns (`SmallBodyTurns.insideFrom`; the lead's ruling of Dec 6, 2026, 5:59 AM MT: "a
   * forming of 7 to 10 frames is a pop. The row is whole at the cue, 5897; each body forms over 12 frames or more"). The row's way
   * then runs from where its first body stands whole inside the frame down to `edge.wholeTo`, share 0: the screen's own frame, the
   * film's cue. `edge.stagger` is the share of that way by which the last body of the row starts after the first; each body forms
   * over the rest. At 0.35 on the film's desktop frames each of the seven forms over 13 frames or more (tests/closeup-share.test.ts
   * pins the frames). Start numbers.
   */
  edge: { wholeTo: 0, stagger: 0.35 },
} as const;
/**
 * The halvings by which the share a body comes whole inside the frame at is found (`wholeInsideFrom`): after 24 the share is known
 * to under a ten-millionth, far under one film frame's step of it.
 */
export const CLOSEUP_EDGE_PASSES = 24;
/** Two depths nearer than this share of one another are one depth: the camera then travels evenly with the share. */
export const CLOSEUP_SAME_DEPTH_SHARE = 1e-9;
/** The shares the travelling close view is proved at by `tests/closeup-share.test.ts`: eleven, from the screen's frame to the close-up. */
export const CLOSEUP_PROVED_SHARES = [0, 0.1, 0.2, 0.3, 0.4, 0.5, 0.6, 0.7, 0.8, 0.9, 1] as const;
