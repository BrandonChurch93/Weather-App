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

// A WORLD THAT WAS LOST IS AN ERROR OF THE PAGE (the lead's YES of Dec 8, 2026, 5:27 PM MT): the one seat for every
// test and tool that opens a page through `openCapture` (tools/lib/browser.mjs).
// MEASURED that day (tests/world-lost.mjs, before this hook): the WebGL context of a page of Now lost by the driver's
// own extension, `drawn.frame(30)` came back, `drawn.pixelHash()` gave the hash of no bytes and the page's errors
// stayed 0, whether the context went before the frame or after it. A test that asserts "errors 0" and "the two
// hashes are equal" passes on two such pages.
// LOST_HOOK is a script for a page, run before any of the page's own. It wraps `getContext` of a canvas and, on the
// first WebGL context a canvas gives, listens on that canvas for `webglcontextlost`. At a loss it throws an uncaught
// error of the page from a task of its own (so the page's own listeners run as they would), which is how the loss
// reaches the `errors` list every test already reads, at the moment it happens and before the page's close. It
// changes no state of the context and no file of the app.
// Only where the address asks for the world: a page whose own word says it has none (`info().world.built === false`
// and `drawn === false`, the interface view) is let be, and its loss is only counted.
// `readLost(page)` asks at the page's close as well: a context that is lost or a drawing buffer of no size, on a
// page that asks for the world, with nothing thrown yet, is said then (`lostWords`). A test that reads its errors
// only before the close is reached by the thrown error, not by this second ask.
// Its limits: a canvas whose context was made before the hook ran is not seen (the hook runs first on every capture);
// a context made in a worker or on an OffscreenCanvas is not seen (the app makes none); a page that is gone at its
// close is not asked (how a browser ended is tools/lib/browser-ended.mjs's to say).

/** The loss, as the page throws it and as a tool quotes it. */
export const LOST_WORDS = "NOT DRAWN: the WebGL context of the page's canvas was lost, so the world is not in the picture: the drawing buffer has no size and the canvas gives no bytes. Nothing drawn on this page after the loss may be read.";

/** The hook as a script (see above). */
export const LOST_HOOK = `(() => {
  if (window.__worldLost) return;
  const state = { canvases: 0, events: 0, thrown: 0, contexts: [] };
  const asksWorld = () => {
    try {
      const world = window.drawn && typeof window.drawn.info === 'function' ? window.drawn.info().world : null;
      return !(world && world.built === false && world.drawn === false);
    } catch (error) { return true; }
  };
  const seen = new WeakSet();
  const getContext = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (kind, ...more) {
    const context = getContext.call(this, kind, ...more);
    if (context && /^(webgl2|webgl|experimental-webgl)$/.test(String(kind)) && !seen.has(this)) {
      seen.add(this);
      state.canvases += 1;
      state.contexts.push(context);
      this.addEventListener('webglcontextlost', () => {
        state.events += 1;
        if (!asksWorld()) return;
        state.thrown += 1;
        setTimeout(() => { throw new Error(${JSON.stringify(LOST_WORDS)}); }, 0);
      });
    }
    return context;
  };
  window.__worldLost = {
    read: () => ({
      asks: asksWorld(), canvases: state.canvases, events: state.events, thrown: state.thrown,
      contexts: state.contexts.map((gl) => ({ lost: gl.isContextLost(), width: gl.drawingBufferWidth, height: gl.drawingBufferHeight })),
    }),
  };
})();`;

/** What the hook saw, asked of a page: { asks, canvases, events, thrown, contexts: [{ lost, width, height }] }, or null on a page without the hook. */
export const readLost = (page) => page.evaluate(() => (window.__worldLost ? window.__worldLost.read() : null));

/**
 * The words for a page's errors at its close, or null: a page that asks for the world, with a context lost or a
 * drawing buffer of no size, of which nothing was thrown yet (a loss already thrown is in the errors once).
 */
export function lostWords(read) {
  if (!read || read.asks === false || read.thrown > 0) return null;
  const lost = read.contexts.filter((context) => context.lost).length;
  if (lost > 0) return LOST_WORDS;
  const empty = read.contexts.find((context) => !(context.width > 0 && context.height > 0));
  if (empty) return `NOT DRAWN: the drawing buffer of the page's canvas has no size (${empty.width} by ${empty.height}), so the canvas gives no bytes and the world is not in the picture.`;
  return null;
}
