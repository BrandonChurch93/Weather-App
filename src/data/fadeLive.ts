// A changed answer on a Live page, the words (kit/spec/SCREENS.md 5, `loading`: "the old values stay until the new ones
// arrive, then change by a fade"; kit/FAULTS.md row 573). Live asks again while the page is open, and a nearer station's
// reading can take the place of the first one (./load.ts, D55's one replacement): until Dec 13, 2026 a word a visitor
// reads stepped to the new answer in one frame (Pressure's 30.10 to 30.03). Here the source keeps the answer that stood
// and says, for `length` of the page's time, how far the new one has come: the frame draws the old screen under the new
// one and crosses them (src/ui/frame/late.ts, `lateShares`). The raw numbers the stage reads have their own road
// (./easeLive.ts). A first form. It does not fade a first arrival (from nothing: that is the late values' own cross),
// a change of place or of screen (a move's), a view met again after it was out of view, or a made page (Showcase,
// capture, a recorded day: their values never change). The Map and Search are not read here.

/** The words read to tell two answers apart: the readings of the place, and what Now says of today. */
export const FADED: readonly string[] = [
  'now.temp', 'now.condition', 'now.feels', 'now.note',
  'wind.speed', 'wind.dir', 'wind.gust', 'wind.scale', 'wind.outlook',
  'hum.value', 'hum.dew', 'hum.comfort', 'hum.visibility', 'hum.low_tonight', 'hum.outlook',
  'pres.value', 'pres.trend', 'pres.next6', 'pres.past3', 'pres.outlook',
  'tonight.summary', 'week.summary', 'day[0].high', 'day[0].low',
];

/** A view that was not read for this long has left the page: what it held is no longer what stands there. */
export const OUT_OF_VIEW_MS = 1500;
/** The views kept at most. */
export const VIEWS_KEPT = 8;

interface Readable { get(name: string): { text: string } | undefined }
interface Stood<V> { words: string; values: V; seenMs: number }
interface Fade<V> { before: V; startMs: number }

/** The words of an answer, in one line; empty where it holds none of them. */
export function wordsOf(values: Readable): string {
  let any = false;
  const line = FADED.map((name) => {
    const text = values.get(name)?.text;
    if (text !== undefined) any = true;
    return text ?? '';
  }).join('\u0001');
  return any ? line : '';
}

export interface Fader<V> {
  /** One read of a view's answer at `worldMs`. */
  note(view: string, values: V, worldMs: number): void;
  /** The answer that stood before and how far the new one has come, 0 to 1; null: nothing is crossing. */
  fading(view: string, worldMs: number): { before: V; share: number } | null;
}

/** The fader of one source: a changed answer of a view in view crosses over `lengthMs`. */
export function createFader<V extends Readable>(lengthMs: number): Fader<V> {
  const stood = new Map<string, Stood<V>>();
  const fades = new Map<string, Fade<V>>();
  return {
    note(view, values, worldMs) {
      const was = stood.get(view);
      if (was !== undefined && was.values === values) {
        was.seenMs = worldMs;
        return;
      }
      const words = wordsOf(values);
      const inView = was !== undefined && worldMs - was.seenMs <= OUT_OF_VIEW_MS && worldMs >= was.seenMs;
      if (!inView) fades.delete(view);
      else if (was.words !== '' && words !== '' && was.words !== words) {
        // A second change on the way. In the first half the old answer still stands whole under the new one: it stays
        // the one underneath and the cross goes on (two replies of one round land a moment apart). In the second half
        // the cross begins again from the answer that stood last.
        const running = fades.get(view);
        const early = running !== undefined && worldMs >= running.startMs && (worldMs - running.startMs) * 2 < lengthMs;
        if (!early) fades.set(view, { before: was.values, startMs: worldMs });
      }
      stood.delete(view);
      stood.set(view, { words, values, seenMs: worldMs });
      if (stood.size > VIEWS_KEPT) {
        const oldest = stood.keys().next().value as string;
        stood.delete(oldest);
        fades.delete(oldest);
      }
    },
    fading(view, worldMs) {
      const fade = fades.get(view);
      if (fade === undefined) return null;
      const share = lengthMs > 0 ? (worldMs - fade.startMs) / lengthMs : 1;
      if (!(share >= 0 && share < 1)) {
        fades.delete(view);
        return null;
      }
      return { before: fade.before, share };
    },
  };
}
