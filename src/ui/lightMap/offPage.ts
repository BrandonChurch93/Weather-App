// THE MAP'S PICTURE PAINTED OFF THE PAGE'S THREAD (round 42; root's Order 7, Dec 30, 2026, 7:48 AM MT). MEASURED in
// round 41 (a rented Tesla T4, R37): a forecast picture painted anew held the page's thread 38 to 39 ms in one task some
// 0.5 s after the Map's tab was pressed, the painting most of it. Here a forecast picture that is not kept (./raster.ts,
// `keptPaint`) is painted by a worker (./paint.worker.ts) with the page's own `paintWhole` on the same numbers, so the
// bytes are the same as the page's (the check of round 42: the SHA-256 of the picture either way). The page keeps the
// bare land, the two kept pictures and `putImageData` as they were.
//   - The Map's first forecast picture is painted on the page, as in R37, and the worker is made in a task of its own
//     once that picture is put (`paintsAfter`, round 43), never at load, and only on a visitor's page whose address
//     does not say `paint=page` (src/app/main.tsx): a capture, the film and a check that asks it paint every picture on
//     the page as before.
//   - The land's lines go to it once, as its own copy: the page's are not handed over (the bare land paints from them).
//   - The newest ask wins: one picture in flight and the newest waiting, each ask numbered. A late answer is kept, never
//     drawn.
//   - The page paints a picture itself where the worker threw, failed, fell silent or is not ready when it is due.
//   - Each picture is noted with the way it was painted, each one not kept with why (the uxLog), and timed for a check
//     as `wa:map-…` measures (src/core/liveClock.ts, `timelineSpan`).
import PaintWorker from './paint.worker?worker&inline';
import type { PaintAnswer, PaintAsk } from './paint.worker';
import { keepPaint, keptPaint, paint, paintAnew, paintedOf, type Base } from './raster';
import { createLiveClock, timelineMs, timelineSpan } from '../../core/liveClock';
import type { Address } from '../../app/address';
import type { LayerRead } from '../../data/fields';

type Layer = Address['layer'];

/** Seconds of the live clock a picture in flight may go unanswered before the page paints it itself. */
const SILENT_SECONDS = 3;
/** The most of the Map's notes on a page. */
const NOTES_MOST = 300;

interface Job {
  seq: number; base: Base; layer: Layer; field: LayerRead; of: string; why: string;
  target: Uint8ClampedArray; current: () => boolean; put: (ok: boolean) => boolean;
  done: (drawn: boolean | null) => void; fail: (error: unknown) => void; postedAt: number;
}

let offPage = false;
let note: (word: string) => void = () => {};
let notes = 0;
let worker: Worker | null = null;
/** Why the worker was left; from then on the page paints every picture. */
let left: string | null = null;
let land = 0;
let landOf: Base | null = null;
let ready = false;
let seq = 0;
let flying: Job | null = null;
let waiting: Job | null = null;
let clock: ReturnType<typeof createLiveClock> | null = null;

const say = (word: string): void => {
  if (notes >= NOTES_MOST) return;
  notes++;
  note(word);
};
const words = (error: unknown): string => (error instanceof Error ? error.message : String(error));
const tenths = (ms: number): number => Math.round(ms * 10) / 10;

/** A visitor's page, once (src/app/main.tsx): pictures are painted off the page unless its address says `paint=page`. */
export function paintOffPage(setup: { page: boolean; note: (word: string) => void }): void {
  offPage = !setup.page;
  note = setup.note;
  say(setup.page ? 'map paint: on the page (paint=page)' : 'map paint: off the page after the first picture, the worker made once it is put');
}

/**
 * THE MAP'S FIRST PICTURE ON THE PAGE (round 43; root's Order 8, Dec 30, 2026, 8:56 AM MT: "the smallest change that
 * brings pre-ask main-thread busy time back to R37's level"). MEASURED in round 43 (a rented Tesla T4, a phone's size,
 * the network taken out, 5 runs each): the first Map tap's picture landed at a median 473 ms with the worker made at the
 * first picture asked (round 42), 458 ms with it made at the press of the Map's tab, and 351 ms in R37; in 5 runs each of
 * another session, painted on the page with no worker made (round 42 with `paint=page`) it landed a median 40 ms sooner
 * than R37 by pairs. So the Map's first picture is painted on the page (./index.tsx: no worker is made before it), and
 * the worker is made and given the land in a task of its own once it is put, for every later picture.
 */
export function paintsAfter(base: Base): void {
  if (!offPage || left !== null || landOf === base) return;
  setTimeout(() => paintsAhead(base), 0);
}

/** The Map's page asks for a forecast picture: the worker is made if it is not, and given this land if it has another. */
export function paintsAhead(base: Base): void {
  if (!offPage || left !== null) return;
  if (worker === null) {
    const at = timelineMs();
    try {
      worker = new PaintWorker({ name: 'map-paint' });
    } catch (error) {
      leave(`not made: ${words(error)}`);
      return;
    }
    worker.onmessage = (event: MessageEvent<PaintAnswer>) => heard(event.data);
    worker.onerror = (event: ErrorEvent) => leave(`error: ${event.message || 'unknown'}`);
    worker.onmessageerror = () => leave('an answer could not be read');
    timelineSpan('wa:map-made', at);
    say('map paint: worker made');
  }
  if (landOf === base) return;
  const at = timelineMs();
  land++;
  landOf = base;
  ready = false;
  const { width, height, data } = base.lines;
  try {
    // A copy, not handed over: the page's own lines stay the page's.
    worker.postMessage({ kind: 'land', land, width, height, lines: data, grid: base.grid, box: base.box } satisfies PaintAsk);
  } catch (error) {
    leave(`the land not sent: ${words(error)}`);
    return;
  }
  timelineSpan('wa:map-lines', at, { land, bytes: data.length });
}

/** The bare land, painted on the page as before (kept or anew), noted. */
export function paintBare(base: Base, layer: Layer, out: Uint8ClampedArray): boolean {
  const at = timelineMs();
  const kept = keptPaint(base, layer, null, '', out.length);
  const ok = paint(base, layer, null, out);
  timelineSpan('wa:map-bare', at, { kept: typeof kept !== 'string' });
  if (typeof kept === 'string') say(`map paint bare: page (not kept: ${kept})`);
  return ok;
}

/**
 * A picture for the Map's page: laid in `target` and put on the canvas (`put`, which says whether it was drawn), at
 * once where it is kept or must be painted on the page, or when the worker answers. `current` says whether the page
 * still wants it. The answer: drawn or not, or null where it was not drawn because a newer picture was asked.
 */
export function paintSoon(base: Base, layer: Layer, field: LayerRead | null, target: Uint8ClampedArray, current: () => boolean, put: (ok: boolean) => boolean): boolean | Promise<boolean | null> {
  const mine = ++seq;
  const at = timelineMs();
  const of = paintedOf(layer, field);
  const kept = keptPaint(base, layer, field, of, target.length);
  if (typeof kept !== 'string') {
    target.set(kept.out);
    const drawn = put(kept.ok);
    timelineSpan('wa:map-kept', at, { seq: mine, layer, bare: field === null });
    say(`map paint ${mine} ${layer}: kept`);
    return drawn;
  }
  const page = field === null ? 'no field' : !offPage ? 'paint=page' : left !== null ? `worker left (${left})`
    : worker === null ? 'no worker' : landOf !== base ? 'another land' : !ready ? 'worker not ready' : null;
  if (field === null || page !== null) {
    const drawn = put(paintAnew(base, layer, field, of, target));
    timelineSpan('wa:map-page', at, { seq: mine, layer, miss: kept, why: page });
    say(`map paint ${mine} ${layer}: page (${page}; not kept: ${kept})`);
    return drawn;
  }
  return new Promise<boolean | null>((done, fail) => {
    const job: Job = { seq: mine, base, layer, field, of, why: kept, target, current, put, done, fail, postedAt: at };
    if (flying === null) post(job);
    else {
      if (waiting !== null) {
        say(`map paint ${waiting.seq} ${waiting.layer}: dropped, a newer picture asked`);
        waiting.done(null);
      }
      waiting = job;
    }
    timelineSpan('wa:map-ask', at, { seq: mine, layer, miss: kept, waits: waiting === job });
  });
}

function post(job: Job): void {
  const at = timelineMs();
  const key = job.layer === 'temperature' ? 'temp' : job.layer;
  const layerOf = job.field.meta.layers[key];
  // Only what `paintWhole` reads of the field: its grid, this layer's numbers and its picture.
  const field: LayerRead = { meta: { grid: job.field.meta.grid, layers: layerOf ? { [key]: layerOf } : {} }, picture: job.field.picture };
  try {
    worker!.postMessage({ kind: 'paint', seq: job.seq, land, layer: job.layer, field } satisfies PaintAsk);
  } catch (error) {
    leave(`not sent: ${words(error)}`, job);
    return;
  }
  flying = job;
  job.postedAt = timelineMs();
  timelineSpan('wa:map-post', at, { seq: job.seq, bytes: job.field.picture.data.byteLength });
  watch(job);
}

function heard(answer: PaintAnswer): void {
  if (answer.kind === 'ready') {
    if (answer.land === land) {
      ready = true;
      say('map paint: worker ready');
    }
    return;
  }
  const job = flying;
  // An answer for a picture the page has painted itself: nothing to do.
  if (job === null || job.seq !== answer.seq) return;
  flying = null;
  if (answer.kind === 'failed') {
    leave(`it failed: ${answer.why}`, job);
    return;
  }
  const at = timelineMs();
  // Kept as it came, the worker's own bytes handed over (not copied), drawn or not.
  keepPaint(job.base, job.layer, job.field, job.of, answer.out, answer.ok);
  if (job.current() && job.seq === seq) {
    try {
      job.target.set(answer.out);
      const drawn = job.put(answer.ok);
      timelineSpan('wa:map-land', at, { seq: job.seq, layer: job.layer, workerMs: tenths(answer.ms), flightMs: tenths(at - job.postedAt) });
      say(`map paint ${job.seq} ${job.layer}: worker (not kept: ${job.why}), ${Math.round(at - job.postedAt)} ms in flight, ${Math.round(answer.ms)} ms its own`);
      job.done(drawn);
    } catch (error) {
      job.fail(error);
    }
  } else {
    say(`map paint ${job.seq} ${job.layer}: worker, late: kept, not drawn`);
    job.done(null);
  }
  next();
}

/** The newest picture waiting is painted next, or laid at once where the answer just kept is its own. */
function next(): void {
  const job = waiting;
  waiting = null;
  if (job === null) return;
  if (!job.current() || job.seq !== seq) {
    say(`map paint ${job.seq} ${job.layer}: dropped, no longer asked`);
    job.done(null);
    return;
  }
  const kept = keptPaint(job.base, job.layer, job.field, job.of, job.target.length);
  if (typeof kept === 'string') {
    job.why = kept;
    post(job);
    return;
  }
  const at = timelineMs();
  try {
    job.target.set(kept.out);
    const drawn = job.put(kept.ok);
    timelineSpan('wa:map-kept', at, { seq: job.seq, layer: job.layer, bare: false });
    say(`map paint ${job.seq} ${job.layer}: kept (waited)`);
    job.done(drawn);
  } catch (error) {
    job.fail(error);
  }
}

/** A picture in flight unanswered for `SILENT_SECONDS` of the live clock: the worker is left (looked at each frame). */
function watch(job: Job): void {
  clock ??= createLiveClock();
  const due = clock.seconds() + SILENT_SECONDS;
  const look = (): void => {
    if (flying !== job) return;
    if (clock!.seconds() >= due) leave(`no answer in ${SILENT_SECONDS} s`);
    else requestAnimationFrame(look);
  };
  requestAnimationFrame(look);
}

/** The worker is left for good: the picture in flight and the one waiting are painted on the page, if still asked. */
function leave(why: string, also: Job | null = null): void {
  if (left === null) {
    left = why;
    say(`map paint: the worker is left (${why}); the page paints every picture from here`);
  }
  const gone = worker;
  worker = null;
  ready = false;
  landOf = null;
  try {
    gone?.terminate();
  } catch {
    // Gone already.
  }
  const jobs = [also, flying, waiting].filter((one, at, all): one is Job => one !== null && all.indexOf(one) === at);
  flying = null;
  waiting = null;
  for (const job of jobs) onPage(job, `worker left (${why})`);
}

function onPage(job: Job, why: string): void {
  if (!job.current() || job.seq !== seq) {
    say(`map paint ${job.seq} ${job.layer}: dropped, no longer asked`);
    job.done(null);
    return;
  }
  const at = timelineMs();
  try {
    const drawn = job.put(paint(job.base, job.layer, job.field, job.target));
    timelineSpan('wa:map-page', at, { seq: job.seq, layer: job.layer, miss: job.why, why });
    say(`map paint ${job.seq} ${job.layer}: page (${why}; not kept: ${job.why})`);
    job.done(drawn);
  } catch (error) {
    job.fail(error);
  }
}
