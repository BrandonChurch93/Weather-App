// A STILL WITH NO WORLD MUST FAIL (the lead's order of Dec 8, 2026, 4:46 PM MT).
// What happened: twice that day a page opened in capture, `drawn.frame(n)` came back, the page threw nothing, and the
// world was not in the picture: the type stood on the bare ground. `drawn.pixelHash()` gave the sha256 of no bytes,
// which is what it gives when the canvas's drawing buffer has no size (a WebGL context that was lost), the tool
// printed "pixels e3b0c44298fc1c14" and ended 0. A still like that looks like a result and is none.
// The rule, for every tool that saves a still of the built app: after the frame is drawn, ask `notDrawn(info, hash)`;
// words back mean the still is NOT a picture of the world, the tool names the still, says the words and ends non-zero.
import { createHash } from 'node:crypto';

/** The sha256 of no bytes: what `drawn.pixelHash()` gives when the canvas's read gave nothing. */
export const NO_BYTES = createHash('sha256').update('').digest('hex');

/**
 * Why a frame just drawn is not a picture of the world, in words, or null when it is one.
 * `info` is the page's `drawn.info()` after the frame, `pixelSha256` its `drawn.pixelHash()`.
 * - The canvas gave no bytes (the hash of nothing, or no hash).
 * - The page says nothing of its world, or its world drew no frame, or the frame had no draw call.
 * The one view that has no world by its own word (`info().world.built === false`, the interface view) is let be:
 * it is asked for by name and its canvas is one flat colour, with bytes.
 */
export function notDrawn(info, pixelSha256) {
  if (typeof pixelSha256 !== 'string' || pixelSha256 === '' || pixelSha256 === NO_BYTES) {
    return `the canvas gave no bytes (pixelHash ${pixelSha256 === NO_BYTES ? `${NO_BYTES.slice(0, 16)}, the hash of nothing` : JSON.stringify(pixelSha256 ?? null)}): the drawing buffer has no size, as when the WebGL context is lost`;
  }
  const world = info?.world;
  if (!world || typeof world !== 'object') return 'the page says nothing of its world (info().world is absent)';
  if (world.built === false && world.drawn === false) return null;
  const last = world.last;
  if (!last || typeof last !== 'object') return 'the world drew nothing: it has drawn no frame (info().world.last is empty)';
  if (!(Number(last.calls) > 0)) return `the world drew nothing: ${JSON.stringify(last.calls ?? null)} draw calls in the frame (info().world.last.calls)`;
  return null;
}

/** The words a tool ends by: the still by its file, then why. */
export const notDrawnLine = (still, why) => `NOT DRAWN: ${still}: ${why}. This still is not a picture of the world and nothing may be read from it.`;

/** Throws, naming the still, when the frame just drawn is not a picture of the world. */
export function mustBeDrawn(still, info, pixelSha256) {
  const why = notDrawn(info, pixelSha256);
  if (why) throw new Error(notDrawnLine(still, why));
}

/** Why a still's RECORD (the .json beside it) is of a frame that was not drawn, or null: for the tools that read stills. */
export function recordNotDrawn(record) {
  if (record?.notDrawn) return String(record.notDrawn);
  if (record?.pixelSha256 === NO_BYTES) return `its record's pixel hash is the hash of no bytes (${NO_BYTES.slice(0, 16)}): the canvas gave nothing`;
  return null;
}
