// A changed answer on a Live page (kit/spec/DATA.md 12.2: Live asks again while the page is open, and a station's
// reading can land after the grid's). The stage reads some values as raw numbers: the arrow
// of Wind, the water of Humidity, the air's figures of Now (the wind's speed, the cloud's cover, the rain's rate).
// Until Dec 11, 2026 a new answer moved each of them in one frame. Here the raw number the stage reads goes from the
// old answer to the new one over `EASE_MS` of the page's time; the words a visitor reads are the new answer's at once.
// A first form. It does not ease a value's first arrival (from nothing: the stage's rest is the stage's own), a change
// of place, or a made page (Showcase, capture, a recorded day: their values never change).
// The needle of Pressure reads a raw number too and is not eased here: it has a move of its own (see `EASED`).
export const EASE_MS = 2000;

/** The values eased, by how: along the number line, or round the compass by the shorter way. */
export const EASED: Readonly<Record<string, 'line' | 'turn'>> = {
  'now.temp': 'line',
  'wind.speed': 'line',
  'wind.gust': 'line',
  'wind.dir': 'turn',
  'wind.deg': 'turn',
  'hum.value': 'line',
  'hum.visibility': 'line',
  'air.cover': 'line',
  'air.visibility': 'line',
  'air.rain': 'line',
  // NOT 'pres.value' (Dec 12, 2026; the lead's ruling for the small things' builder): the needle of Pressure moves itself
  // to a changed reading (kit/spec/MOTION.md 6.3, needle.tap, in src/scenes/pressure/alive.ts): it passes its new mark and
  // settles once, and that move begins only when the mark changes in one frame. Two easings of one number left it gliding.
};

interface Move { from: number; to: number; startMs: number }
interface Got { text: string; spoken: string; raw: string | number | boolean | null; short?: string }
interface Readable { get(name: string): Got | undefined }

const smooth = (t: number): number => t * t * (3 - 2 * t);
const FULL_TURN = 360;

/** A number between two answers, `share` of the way (0 to 1): on the line, or round the compass by the shorter way. */
export function between(from: number, to: number, share: number, how: 'line' | 'turn'): number {
  const t = smooth(Math.min(1, Math.max(0, share)));
  if (how === 'line') return from + (to - from) * t;
  const arc = ((((to - from) % FULL_TURN) + FULL_TURN + FULL_TURN / 2) % FULL_TURN) - FULL_TURN / 2;
  return (((from + arc * t) % FULL_TURN) + FULL_TURN) % FULL_TURN;
}

/**
 * The easer of one source: `ease(values, worldMs, place)` hands back `values` itself while nothing is on its way, and
 * else a slot that answers as `values` does but for the raw numbers of `EASED` on their way.
 */
export function createEaser(): <V extends Readable>(values: V, worldMs: number, place: string) => V {
  const moves = new Map<string, Move>();
  let of: string | null = null;
  return <V extends Readable>(values: V, worldMs: number, place: string): V => {
    if (of !== place) {
      moves.clear();
      of = place;
    }
    let moving = false;
    for (const [name, how] of Object.entries(EASED)) {
      const raw = values.get(name)?.raw;
      const move = moves.get(name);
      if (typeof raw !== 'number' || !Number.isFinite(raw)) {
        moves.delete(name);
        continue;
      }
      if (move === undefined) {
        moves.set(name, { from: raw, to: raw, startMs: worldMs });
        continue;
      }
      if (move.to !== raw) {
        // A new answer: from where the number stands now, so a second change mid-way does not jump either.
        const now = between(move.from, move.to, (worldMs - move.startMs) / EASE_MS, how);
        moves.set(name, { from: now, to: raw, startMs: worldMs });
        moving = true;
      } else if (move.from !== move.to && worldMs - move.startMs < EASE_MS) moving = true;
    }
    if (!moving) return values;
    const eased = Object.create(values) as V;
    const get = (name: string): Got | undefined => {
      const got = values.get(name);
      const how = EASED[name];
      const move = moves.get(name);
      if (got === undefined || how === undefined || move === undefined || move.from === move.to) return got;
      const share = (worldMs - move.startMs) / EASE_MS;
      return share >= 1 ? got : { ...got, raw: between(move.from, move.to, share, how) };
    };
    // Defined, not assigned: a slot that is frozen hands its `get` down as one that cannot be written over.
    Object.defineProperty(eased, 'get', { value: get, enumerable: true });
    return eased;
  };
}
