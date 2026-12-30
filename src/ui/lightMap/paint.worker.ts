// THE MAP'S WORKER (round 42; root's Order 7, Dec 30, 2026, 7:48 AM MT): paints a forecast picture of the Map off the
// page's thread with the page's own function (./paintWhole.ts, and `cellHeld` with it from src/data/fields.ts), not
// one written again, on the same numbers: the land's lines as the page holds them (its own copy, sent once), the land's
// grid and box, and the field's grid, layer and picture as read. Its answer is a picture of the land's size, begun at
// zero as the page's own is (`createImageData`), handed over to the page whole, not copied (./offPage.ts).
import type { Address } from '../../app/address';
import type { FieldGrid, LayerRead } from '../../data/fields';
import type { GridRectangle } from '../../world/land/projection';
import { createLiveClock } from '../../core/liveClock';
import { paintWhole } from './paintWhole';
import type { Base } from './raster';

type Layer = Address['layer'];

/** The page's asks: the land once (`land`, numbered), then a picture at a time (`paint`, numbered by the page). */
export type PaintAsk =
  | { kind: 'land'; land: number; width: number; height: number; lines: Uint8ClampedArray; grid: FieldGrid; box: GridRectangle }
  | { kind: 'paint'; seq: number; land: number; layer: Layer; field: LayerRead };

/** The worker's answers: the land held, a picture painted (with what `paintWhole` said and its own ms), or why not. */
export type PaintAnswer =
  | { kind: 'ready'; land: number }
  | { kind: 'painted'; seq: number; ok: boolean; out: Uint8ClampedArray; ms: number }
  | { kind: 'failed'; seq: number; why: string };

const scope = self as unknown as { onmessage: ((event: { data: PaintAsk }) => void) | null; postMessage(answer: PaintAnswer, transfer?: ArrayBufferLike[]): void };
let base: Base | null = null;
let land = 0;

scope.onmessage = (event) => {
  const ask = event.data;
  if (ask.kind === 'land') {
    // The lines as the page holds them (only their width, height and bytes are read by `paintWhole`).
    base = { grid: ask.grid, box: ask.box, lines: { width: ask.width, height: ask.height, data: ask.lines } as unknown as ImageData };
    land = ask.land;
    scope.postMessage({ kind: 'ready', land });
    return;
  }
  if (base === null || ask.land !== land) {
    scope.postMessage({ kind: 'failed', seq: ask.seq, why: base === null ? 'no land' : 'another land' });
    return;
  }
  try {
    const clock = createLiveClock();
    const out = new Uint8ClampedArray(base.lines.data.length);
    const ok = paintWhole(base, ask.layer, ask.field, out);
    scope.postMessage({ kind: 'painted', seq: ask.seq, ok, out, ms: clock.seconds() * 1000 }, [out.buffer]);
  } catch (error) {
    scope.postMessage({ kind: 'failed', seq: ask.seq, why: error instanceof Error ? error.message : String(error) });
  }
};
