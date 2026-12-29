// The warm-up behind the preloader, the page's half (kit/03-METHOD.md, part 16, lines 303 to 308; the lead's
// rulings of Dec 7, 2026, 3:22, 3:38 and 3:48 AM MT). The world's door meets ONE part by name, one piece of its work
// a call (src/world/index.ts, `World.warmPart`, reached through the runtime's `warmPart()`), and says what the frame
// in hand draws (`partsOf`). This file writes the lists ahead and goes down one a call: ONE CALL IS ONE SLICE, so
// the page can give the browser a turn between two, a bar can stand at parts met over parts listed, and no slice
// asks the card for more than one program (a door's own rule). A door says "more" (met again by the next slice),
// "wait" (the card is building: nothing to do until a frame of the display has passed) or "done". A door that
// throws is heard once, written down, its part counted as met, and the next slice goes on: one part's fault never
// holds the page. It reads no clock of its own: it is handed the injected one's seconds.
//
// THE LISTS (`warmPlans`). Behind the cover: what the first frame draws, whole, the pipeline first; then every other
// part EMPTY (its programs, targets, buffers and textures made at their final size, nothing filled). After the first
// frame, behind the live page: those other parts FILLED, slabs last, at most one slice a frame and only after a
// frame that left room (`frameLeftRoom`), or at rest after `WARM_STARVED_FRAMES` frames that left none (`sliceDue`). A capture meets what its address draws, whole, and the rest at first use;
// a word of the address (`warm=whole`, src/app/address.ts) meets every part whole before the first frame.

import { PRELOADER_LEFT_ALONE_SECONDS } from './preloader';

/**
 * The most calls in a row one part's door is given before the warm-up ends without it: a door that says "more" for
 * ever never holds the page. At least four times the most calls any one part needs (the lead's word of Dec 6, 2026,
 * 9:58 PM MT): the most is the land's 392, the Map's door on iPhone at one slice of its work a call
 * (src/world/land/settings.ts, WARM `doorSlices`; STATED by the land), and four times it is 1,568 (the lead's ruling
 * of Dec 7, 2026, 3:22 AM MT). MEASURED before, Dec 7, 2026: at 240 the warm-up gave up at `storm-slab` (303 calls)
 * on all three sizes, 19 parts left.
 */
export const WARM_MOST_CALLS_A_PART = 1600;
/**
 * The longest one part's door may say "wait" before the warm-up ends without it, seconds of the clock handed, from
 * its first "wait": the cover's own limit (src/app/preloader.ts, `PRELOADER_LEFT_ALONE_SECONDS`). A door that waits
 * did no work (the card builds, a file is on its way), so its calls are ticks of the display and their count says
 * nothing: 1,600 ticks are 27 s at 60 a second and 13 s at 120 (the lead's ruling of Dec 7, 2026, 1:37 PM MT).
 * "wait" calls are not counted against `WARM_MOST_CALLS_A_PART`: that limit is the "more" calls' alone. Where the
 * clock handed stands still (a capture) a door that waits for ever is not given up: the capture's own wait ends red.
 */
export const WARM_MOST_WAIT_SECONDS = PRELOADER_LEFT_ALONE_SECONDS;
/** The most calls one part's door is known to need (the land's, as above): the limit is four times it at the least. */
export const WARM_MOST_CALLS_KNOWN = 392;

/** What a door is asked for: no step is the part whole. */
export type WarmStep = 'empty' | 'fill' | 'frame';
/** What a door says: the part is met, it has more to do, or the card is building and a frame must pass. */
export type WarmAnswer = 'done' | 'more' | 'wait';
/** One line of a list written ahead. */
export interface WarmItem {
  part: string;
  step?: WarmStep;
}

/** One slice, which is one call of a door: the part, the step asked, what the door said, how long it took, and what was heard from a door that threw. */
export interface WarmSlice {
  part: string;
  step: WarmStep | null;
  said: WarmAnswer;
  seconds: number;
  heard: string | null;
}

export interface WarmRead {
  /** The list written ahead: the parts to meet, in the order they are met. */
  listed: readonly string[];
  /** Parts met. The bar is `done` over `listed.length`: it never goes back. */
  done: number;
  /** Whether the list is over: every part met or given up. Over at once where the list is empty. */
  ended: boolean;
  /** Every slice, in order. A part whose door says "more" or "wait" is met again in the next slice, so a part may have several. */
  slices: readonly WarmSlice[];
  /** The longest slice and the part that took it; null before the first. */
  longest: { part: string; seconds: number } | null;
  /** All the slices' time together. */
  seconds: number;
  /** What was heard, one line each: a door that threw (`part: message`), a door that never said "done". */
  heard: readonly string[];
  /** The parts whose doors threw. Each is counted in `done` (the list went on, the bar with it) and is NOT warm: a throw is a fault of the door's code. */
  threw: readonly string[];
  /** How many parts of the list are not met: 0 where the list ended with every part met. */
  leftAtEnd: number;
  /** The parts given up: a door answered "more" `WARM_MOST_CALLS_A_PART` times, or said "wait" for `WARM_MOST_WAIT_SECONDS`, and never said "done"; the list went on without each. */
  gaveUp: readonly string[];
  /** The part whose slice is running now; null between two slices. What the card is asked to make meanwhile is that part's. */
  meeting: string | null;
}

export interface Warm {
  /** One slice: one call of a door. Gives the slice; null once the list is over, and nothing is called. */
  slice(): WarmSlice | null;
  read(): WarmRead;
}

/**
 * `items`: a list written ahead (`warmPlans`). `door`: one call is one slice of one part's work (the runtime's
 * `warmPart`). A part is met when its door says "done", or throws.
 */
export function createWarmPlan(items: readonly WarmItem[], door: (part: string, step?: WarmStep) => WarmAnswer, seconds: () => number): Warm {
  const list = [...items];
  const slices: WarmSlice[] = [];
  const heard: string[] = [];
  const gaveUp: string[] = [];
  const threw: string[] = [];
  let longest: { part: string; seconds: number } | null = null;
  let total = 0;
  let meeting: string | null = null;
  /** The line of the list in hand, the calls its door has been given, those answered "more", and when it first said "wait". */
  let at = 0;
  let calls = 0;
  let mores = 0;
  let waitFrom: number | null = null;
  return {
    slice() {
      if (at >= list.length) return null;
      const { part, step } = list[at];
      const from = seconds();
      let said: WarmAnswer = 'done';
      let line: string | null = null;
      meeting = part;
      try {
        const answer = door(part, step);
        if (answer === 'more' || answer === 'wait') said = answer;
      } catch (error) {
        line = `${part}: ${error instanceof Error ? error.message : String(error)}`;
        heard.push(line);
        threw.push(part);
      }
      meeting = null;
      const took = Math.max(0, seconds() - from);
      const slice: WarmSlice = { part, step: step ?? null, said, seconds: took, heard: line };
      slices.push(slice);
      total += took;
      if (longest === null || took > longest.seconds) longest = { part, seconds: took };
      calls += 1;
      if (said === 'more') mores += 1;
      else if (said === 'wait') waitFrom ??= from;
      if (said !== 'done' && (mores >= WARM_MOST_CALLS_A_PART || (waitFrom !== null && seconds() - waitFrom >= WARM_MOST_WAIT_SECONDS))) {
        gaveUp.push(part);
        heard.push(`${part}: its door was given ${calls} calls and never said "done"; the list went on without it`);
      } else if (said !== 'done') return slice;
      at += 1;
      calls = mores = 0;
      waitFrom = null;
      return slice;
    },
    read: () => ({
      listed: list.map((item) => item.part),
      done: at - gaveUp.length,
      ended: at >= list.length,
      slices: [...slices],
      longest,
      seconds: total,
      heard: [...heard],
      threw: [...threw],
      leftAtEnd: list.length - at + gaveUp.length,
      gaveUp: [...gaveUp],
      meeting,
    }),
  };
}

/** The world's own name for its pipeline in `partsOf` and at its door (src/world/index.ts). */
export const WARM_PIPELINE = 'pipeline';

/** The lists written ahead. `cover`: met before the first frame. `after`: met behind the live page, a slice a frame. */
export interface WarmPlans {
  cover: WarmItem[];
  after: WarmItem[];
}

/**
 * `registered`: the world's built parts (`warmList`). `first`: what the frame in hand draws, the pipeline first
 * (the runtime's `partsOf()`; empty where the view has no world, and then nothing is listed). `all`: 'whole' meets
 * every part whole before the first frame (the address's word), 'first' those of `first` alone (a capture), 'live'
 * those whole, the rest empty, and the rest filled after, slabs last.
 */
export function warmPlans(registered: readonly string[], first: readonly string[], all: 'whole' | 'first' | 'live'): WarmPlans {
  if (first.length === 0) return { cover: [], after: [] };
  const cover: WarmItem[] = first.map((part) => ({ part }));
  const rest = all === 'first' ? [] : registered.filter((part) => !first.includes(part));
  if (all !== 'live') return { cover: [...cover, ...rest.map((part) => ({ part }))], after: [] };
  const slab = (part: string): boolean => part.endsWith('-slab');
  // ONE TAP AWAY (the land's builder, Dec 11, 2026; MEASURED live at the low level on a machine that draws in software:
  // the Storm's slab stood last of 96 and a visitor who tapped the Map's storm met a Storm page with no ground): on
  // the Map the Storm's slab is what the Map's own tap opens, so it is filled first.
  const next = (part: string): boolean => part === 'storm-slab' && first.includes('map-slab');
  return {
    cover: [...cover, ...rest.map((part): WarmItem => ({ part, step: 'empty' }))],
    after: [...rest.filter(next), ...rest.filter((part) => !slab(part)), ...rest.filter((part) => slab(part) && !next(part))].map((part): WarmItem => ({ part, step: 'fill' })),
  };
}

/**
 * HOW A VISITOR'S PAGE COMES BY ITS PROGRAMS. A door links every program its part can ever wear, one a call, and each
 * call holds the page until the card has linked it: behind the cover that was 69 programs where the first frame
 * draws by 34 (MEASURED Dec 28, 2026, software drawing, Denver sunny, desktop).
 * 'ask', on every card: no door is walked before a frame. The frame is TRIED first (src/app/main.tsx, `tryFrame`):
 * each of its draws asks the card for the programs of what it would show and waits for none; the page learns that
 * they are built from the card itself (its own word where it has one, KHR_parallel_shader_compile: `parallel`; and
 * a fence set after each asking, which tells when the card has done all that was asked before it), and only then is
 * the frame drawn. So the programs made are the frame's own and no more, and the page's thread is held by none of
 * them. MEASURED Dec 28, 2026: on a machine that draws in software the frame that linked its own held the page for
 * six to eight seconds in one piece; on a real card that has the word (a rented Tesla T4, the lead's run) the doors
 * asking ahead made 50 programs and the first page still held the thread 2.7 to 7.2 s in its longest piece.
 * 'card': the doors ASK for their programs ahead, all at once, where the card has the word; then the frame is tried
 * as above. The way before; kept for a check to compare with.
 * 'frame': no door is walked before a frame and the frame links its own programs alone (each holds the page).
 * Kept for a check to compare with.
 * 'doors': the doors first, each waited for, as before. A check's words in the address name a way: `doors=walk`
 * ('doors'), `doors=after` ('frame'), `doors=ask` ('ask'), `doors=card` ('card', only where the card can).
 */
export type ProgramsWay = 'card' | 'ask' | 'frame' | 'doors';
export function programsWay(parallel: boolean, search: string): ProgramsWay {
  const word = /[?&]doors=(walk|after|card|ask)(?:&|#|$)/.exec(search)?.[1];
  if (word === 'walk') return 'doors';
  if (word === 'after') return 'frame';
  if (word === 'card' && parallel) return 'card';
  return 'ask';
}

/**
 * A CHECK'S WORD FOR HOW MANY PROGRAMS THE CARD IS ASKED FOR AT ONCE: `ask=N` in the address, 1 to 8 (the lead's
 * order of Dec 29, 2026, 6:47 AM MST: a first visit on a card whose driver keeps nothing, 51 to 63 s to the 3D
 * picture on a rented Tesla T4, "compile in stages ... use KHR_parallel_shader_compile"). The page found the number
 * by itself (src/app/main.tsx, `askAtOnce`): 1, doubled to 2 while the display ticks on, halved for good by one held
 * tick; on that card it had been 1 from the second program on, so how the card builds several side by side with
 * nothing kept had not been measured (it since was: `ASK_AT_ONCE`). The word holds the number at N, whatever
 * the display does, for the other tabs' doors behind the simple picture, the only place the page asks for more than
 * one (the arriving view's own tries and the changes of view ask for one at a time, as before). Nothing a visitor
 * sees is changed by it.
 */
export function askAtOnceWord(search: string): number | null {
  const word = /[?&]ask=([1-8])(?:&|#|$)/.exec(search)?.[1];
  return word === undefined ? null : Number(word);
}

/**
 * HOW MANY PROGRAMS THE CARD IS ASKED FOR AT ONCE BEHIND THE SIMPLE PICTURE: TWO, HELD (the lead's order of Dec 29,
 * 2026, 8:12 AM MST, from its run of that morning on a rented Tesla T4 with nothing kept by the driver, a phone:
 * the 3D picture after 52.4 and 53.0 s where the page found the number by itself, 48.7 s held at 2, 48.5 s held at
 * 4; the longest hold of the display 1650 and 1683 ms against 1733 and 1750 ms; with the driver's programs kept, 0.4
 * to 1.6 s sooner at 2 and no longer a hold. "ask=4 adds nothing over 2, so do not go higher."). The check's word
 * `ask=N` holds another number; `ask=find` is the way before (null): 1, doubled to 2 while the display ticks on,
 * halved for good by one held tick.
 */
export const ASK_AT_ONCE = 2;
export function askAtOnceHeld(search: string): number | null {
  if (/[?&]ask=find(?:&|#|$)/.test(search)) return null;
  return askAtOnceWord(search) ?? ASK_AT_ONCE;
}

/**
 * A CHECK'S WORD FOR THE CHANGES OF VIEW TRIED IN TURNS OF THE BROWSER: `tries=turns` in the address. Behind the
 * simple picture the frames of every change of view are tried a tick of the display at a time (src/app/main.tsx,
 * `tryMove`), so a frame that took 20 ms of the page's thread is followed by 13 ms of nothing. MEASURED on the lead's
 * rented Tesla T4, Dec 29, 2026 (a tablet, the driver's programs kept): 180 frames in 6172 ms, 60 of them 30 to 74 ms
 * of the page's thread and the rest under 30, and the card asked for 9 programs in all. In software drawing the same
 * frames in turns were slower (4.8 s against 4.0 to 4.1 s: there the card is the processor), so the way is not
 * changed: the word tries a frame after a frame in turns of the browser while nothing is asked of the card, for a
 * check on a card of its own. Nothing a visitor sees is changed by it.
 */
export function triesInTurns(search: string): boolean {
  return /[?&]tries=turns(?:&|#|$)/.test(search);
}

/**
 * A VISITOR'S LISTS. First, whole: what the arriving view draws (`first`), so its frame links no program and fills
 * no texture in sight. After: the parts one tap away (`soon`: the tabs' views for the weather in hand), whole, a slice
 * a call; the slabs last, as in `warmPlans`. A part no list names is met at the change of view that first draws it,
 * before that view's frame (src/app/main.tsx, `meetArriving`): a phone is not asked to hold every kind's sculpture.
 */
/** A door asked for a view one tap away is listed as `part@route` (`awayItem`, `awayOf`): the part's door, handed that view's frame at rest. */
export const awayItem = (part: string, route: string): string => `${part}@${route}`;
export const awayOf = (listed: string): { part: string; route: string | null } => {
  const at = listed.indexOf('@');
  return at < 0 ? { part: listed, route: null } : { part: listed.slice(0, at), route: listed.slice(at + 1) };
};

/**
 * `away` (the last word; none by default): for each view one tap away, the parts it draws, as `part@route`. They are
 * met after the pipeline and before the parts' whole doors, each for what that view's frame wears (`frame`): a part
 * the arriving view draws too (the small icons, the panels) is otherwise handed the arriving view's frame alone, and
 * the next view's own dresses and programs were made on the tap. Slabs are left to the list's end, as before.
 */
export function visitorWarmPlans(registered: readonly string[], first: readonly string[], soon: readonly string[], way: 'card' | 'frame' | 'doors' | 'ask' = 'doors', away: readonly string[] = []): WarmPlans {
  if (first.length === 0) return { cover: [], after: [] };
  const known = (part: string): boolean => part === WARM_PIPELINE || registered.includes(part);
  const slab = (part: string): boolean => part.endsWith('-slab');
  if (way !== 'doors') {
    // After: the pipeline's other programs (every view and move draws by them), then the parts of the views one tap
    // away in the tabs' order, the arriving view's own among them (a door makes all its part can ever wear: another
    // hour's icon, a body part-way in a move), slabs last. Before: nothing where the frame links its own ('frame');
    // where the card links off the page ('card'), the arriving view's doors, each for what its frame wears (`frame`).
    const all = [WARM_PIPELINE, ...soon, ...first].filter((part, at, list) => known(part) && list.indexOf(part) === at);
    const whole = [...all.filter((part) => !slab(part)), ...all.filter(slab)].map((part): WarmItem => ({ part }));
    const next = away.filter((listed, at) => { const { part } = awayOf(listed); return known(part) && part !== WARM_PIPELINE && !slab(part) && away.indexOf(listed) === at; }).map((part): WarmItem => ({ part, step: 'frame' }));
    const head = whole[0]?.part === WARM_PIPELINE ? 1 : 0;
    // 'ask': each frame asks the card for exactly what it draws and is not drawn until those are built, so nothing a
    // part could ever wear is made ahead: only what the views one tap away wear now (MEASURED Dec 28, 2026: the whole
    // list took a page from 36 programs to 70 and more, most of them never drawn by).
    // A slab one tap away, 'ask' alone: what of it needs no file and asks none (`'empty'`: its kept pictures' storage
    // and its holders' programs, the towns' lights among them). A frame asks for what it draws, and the towns' lights
    // are drawn only once the land's files are in, about two seconds into the Map's first visit: MEASURED Dec 29, 2026
    // (software drawing, 390 by 844 at 3, a clear night): their program was linked by a draw in sight 1.7 s after the
    // tap, the one program made in sight in a walk of the tabs.
    const slabs = away.filter((listed, at) => { const { part } = awayOf(listed); return known(part) && slab(part) && away.indexOf(listed) === at; }).map((part): WarmItem => ({ part, step: 'empty' }));
    if (way === 'ask') return { cover: [], after: [...next, ...slabs] };
    return {
      cover: way === 'card' ? first.map((part): WarmItem => ({ part, step: 'frame' })) : [],
      after: [...whole.slice(0, head), ...next, ...whole.slice(head)],
    };
  }
  const rest = soon.filter((part, at) => known(part) && !first.includes(part) && soon.indexOf(part) === at);
  return {
    cover: first.map((part): WarmItem => ({ part })),
    after: [...rest.filter((part) => !slab(part)), ...rest.filter(slab)].map((part): WarmItem => ({ part })),
  };
}

/**
 * WHAT IS READ OVER THE COVER ANSWERS (src/app/main.tsx, `unseen`), so the address may change while the cover
 * stands, and the first list was written for the screen the page opened on, every other part EMPTY. MEASURED by the
 * land's builder and the frame's, Dec 12, 2026 (row 511; the lead's D823): a visitor who went to the Map under the
 * cover met its slab made and not filled, and watched the land rise after the cover had gone. Whether the lists are
 * written again for the address now in hand and the first walked before the next frame: only while the cover holds,
 * only on a visitor's plan ('live': the other plans meet every part whole or meet at first use), and only where what
 * the address draws is not what the list in hand was written for. `written`: `first` of the list in hand.
 */
export function coverFollows(coverHolds: boolean, plan: 'whole' | 'first' | 'live' | null, written: readonly string[], now: readonly string[]): boolean {
  if (!coverHolds || plan !== 'live' || now.length === 0) return false;
  return now.length !== written.length || now.some((part, at) => part !== written[at]);
}

/**
 * The most of a tick of the display the page's own work of a frame may take for that frame to have left room: a
 * slice behind the live page is begun only after such a frame.
 */
export const WARM_ROOM_SHARE = 0.5;
/**
 * The most one slice behind the live page should cost, seconds, judged on a card (on a machine that draws in software
 * the times are logged, not asserted: kit/03-METHOD.md line 308): a quarter of a 60 Hz tick, so that with the page's
 * half a quarter is spare. A door is handed no clock: its own settings fix the work of one call by a count, the same
 * on every machine. Nothing is cut by this number; the readout's slices carry their times.
 */
export const WARM_LIVE_SLICE_SECONDS = 0.004;
/**
 * A walk of the first list begun at a step of layout on a live page takes slices in one turn of the browser until this
 * much time is used, seconds: `WARM_ROOM_SHARE` of a 60 Hz tick, what the page's own work of a frame may take. So a
 * step to a layout whose every part answers "done" at once ends inside the turn the step came in, before that frame's
 * tick, and the world's place is not left empty (the lead's ruling of Dec 7, 2026, 2:24 PM MT). A slice longer than
 * this ends its turn alone. The first page's walk keeps one slice a turn.
 */
export const WARM_STEP_TURN_SECONDS = WARM_ROOM_SHARE / 60;
/**
 * Whether the frame just drawn left room for a slice. `workSeconds`: the page's own work of its tick. `tickSeconds`:
 * from the tick before to this one. `heldTicks`: ticks since the frame before that drew nothing because the card had
 * not finished it (src/app/frameGate.ts): any is a card with no room.
 */
export function frameLeftRoom(workSeconds: number, tickSeconds: number, heldTicks: number): boolean {
  return heldTicks === 0 && tickSeconds > 0 && workSeconds <= WARM_ROOM_SHARE * tickSeconds;
}
/**
 * The frames in a row that left no room after which a page AT REST is given one slice all the same: the second list
 * must end on every machine (the lead's ruling of Dec 7, 2026, 4:12 AM MT), and a machine whose frames never leave
 * room (one that draws in software) would starve it. In a move between screens or kinds, and in the opening, a slice
 * is given only after a frame that left room.
 */
export const WARM_STARVED_FRAMES = 4;
/** Whether a slice of the second list is begun after this frame. `starvedFrames`: frames drawn since the last slice, none of which left room. */
export function sliceDue(room: boolean, atRest: boolean, starvedFrames: number): boolean {
  return room || (atRest && starvedFrames >= WARM_STARVED_FRAMES);
}

/** The list written ahead, from the world's own readout (`info().world`): the registered parts where the pipeline draws, none elsewhere. */
export function warmList(world: unknown): string[] {
  const read = world as { drawer?: unknown; registered?: unknown } | null;
  if (read === null || typeof read !== 'object' || read.drawer !== 'pipeline' || !Array.isArray(read.registered)) return [];
  return read.registered.filter((name): name is string => typeof name === 'string');
}

/** The probe page's line and the debug line of a page: parts met over parts listed, the longest slice with its part, and each door heard. */
export function warmLines(read: WarmRead): string[] {
  const longest = read.longest === null ? 'none' : `${(read.longest.seconds * 1000).toFixed(1)} ms (${read.longest.part})`;
  return [
    `warm-up: ${read.done} of ${read.listed.length} parts in ${read.slices.length} slices, ${(read.seconds * 1000).toFixed(0)} ms`,
    `the longest slice: ${longest}`,
    ...read.heard.map((line) => `warm-up heard: ${line}`),
  ];
}
