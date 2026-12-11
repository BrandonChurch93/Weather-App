// A guard against a hang, step by step (the lead's ruling of 8:11 PM MT, Dec 10, 2026, on tests/motion-again.mjs):
// a limit over a whole run is an expectation of how fast a machine draws, and a slower build's honest run goes over
// it with nothing wrong (that file's 5 minutes, Dec 10: thirteen draws of 20 to 27 s each, cut at the thirteenth
// with every hash equal). A hang is one step that never ends. So the clock is set anew at each step's start; the
// run ends, loudly and with the step's name, when one step alone outruns its limit, and never because many honest
// steps add up.
//
// It judges nothing: what a file proves stays in the file's own check lines.

/**
 * `seconds`: a step's limit unless the step names its own. `over(line)`: called once, with the line to print, when
 * a step outruns its limit (a test file exits there). Returns
 *   step(label, seconds?)  the step before ends and this one begins;
 *   end()                  the last step ends; no clock is left running;
 *   line()                 the count line: the steps, the longest and its name, and the limit used.
 */
export function stepGuard({ seconds, over, now = () => Date.now() }) {
  if (!(seconds > 0)) throw new Error(`stepGuard: a limit in seconds, not ${seconds}`);
  let timer = null;
  let open = null;
  const ended = [];
  const limits = new Set();
  const close = () => {
    if (timer) clearTimeout(timer);
    timer = null;
    if (open) ended.push({ label: open.label, seconds: (now() - open.began) / 1000, limit: open.limit });
    open = null;
  };
  return {
    step(label, own = seconds) {
      if (!(own > 0)) throw new Error(`stepGuard: a limit in seconds for "${label}", not ${own}`);
      close();
      open = { label, began: now(), limit: own };
      limits.add(own);
      timer = setTimeout(() => {
        timer = null;
        over(`OVER THE LIMIT: step ${ended.length + 1}, "${label}", ran over its ${own} s (the limit is a step's, a guard against a hang; ${ended.length} steps ended before it)`);
      }, own * 1000);
    },
    end() { close(); },
    ended: () => ended.map((one) => ({ ...one })),
    line() {
      const longest = ended.reduce((most, one) => (most === null || one.seconds > most.seconds ? one : most), null);
      const used = [...limits].sort((a, b) => a - b).map((one) => `${one} s`).join(' and ');
      return `${ended.length} steps, each under its limit (${used || `${seconds} s`} a step, a guard against a hang)${longest ? `; the longest ${longest.seconds.toFixed(1)} s, "${longest.label}"` : ''}`;
    },
  };
}
