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
