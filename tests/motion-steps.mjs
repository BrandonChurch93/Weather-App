// The limit in minutes and the time by step, for every page script of the motion module (tests/motion-*.mjs):
// each check line ends with the seconds since the script began, and a script over its limit says NOT DONE and
// ends with exit code 3 instead of waiting on.
export function steps(limitMinutes) {
  const began = process.hrtime.bigint();
  const failures = [];
  const sinceS = () => (Number(process.hrtime.bigint() - began) / 1e9).toFixed(1);
  const check = (ok, text) => { if (!ok) failures.push(text); console.log(`${ok ? 'ok  ' : 'FAIL'} ${text} [${sinceS()} s]`); };
  const lap = (text) => console.log(`     [${sinceS()} s] ${text}`);
  const timer = setTimeout(() => {
    console.log(`NOT DONE: over the limit of ${limitMinutes} minutes; ${failures.length} failed so far`);
    process.exit(3);
  }, limitMinutes * 60 * 1000);
  // The limit does not hold a finished script open.
  timer.unref();
  return { failures, check, lap, sinceS };
}

/**
 * The word a stepped live page is opened with (src/app/frameGate.ts, the frame's builder, Dec 5, 2026): the page's
 * clock is held and stepped by the script, so every tick must draw; a tick the frame gate held back would leave a
 * step with no picture.
 */
export const GATE_OFF = 'gate=off';

/** The most seconds of the machine's own time a page is waited on for the values of a state (`dataOnHand`). */
const DATA_WAIT_SECONDS = 30;
/** How often it is asked, in ms of the machine's own time. */
const DATA_ASK_MS = 50;

/**
 * Waits, in the machine's own time, until the values of the state the page is going to are on hand (`readout('data')`,
 * src/capture/drawn.ts). A page stepped by hand reads its values from files, and they come when they are read, not on a
 * beat of the page's clock: stepped on without this, the frame they land on differs from one run to the next.
 * It is asked after a step, not after the change of address: the page takes a change up on its next frame, so the
 * first frame of a change is drawn before its values can be there, on every run.
 * Gives the ms waited; throws when they do not come.
 */
export async function dataOnHand(page) {
  const began = process.hrtime.bigint();
  for (;;) {
    const read = await page.evaluate(() => window.drawn.readout('data', 0));
    const waited = Number(process.hrtime.bigint() - began) / 1e6;
    if (read.onHand) return waited;
    if (waited > DATA_WAIT_SECONDS * 1000) throw new Error(`the values of ${read.address} are not on hand after ${DATA_WAIT_SECONDS} s`);
    await new Promise((done) => setTimeout(done, DATA_ASK_MS));
  }
}
