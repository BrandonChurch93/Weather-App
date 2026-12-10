// The two halves of `npm run test` (tools/test.mjs), in their order, apart from the runners so that the order is
// tested (tests/tools-test-halves.test.mjs).
//
// vitest runs the `.test.ts` files first; Node's own runner then runs the `.test.mjs` files. WHEN VITEST ENDS RED
// NODE'S HALF IS NOT RUN, as it never was: the run is red already and its exit code is vitest's. Until Dec 9, 2026
// no line said so, and a red `.test.ts` hid whether the `.test.mjs` files were green or had not run at all. The run
// now says it in one line, with the count of the files left out (the lead's ruling of Dec 9, 2026, 10:15 PM MT);
// the exit code is as it was.

/**
 * Runs the two halves and gives the run's exit status. `typed` and `plain`: the files of each half
 * (tools/lib/test-names.mjs). `runTyped(files)` and `runPlain(files)`: the runners, each giving its exit status.
 * `say`: where a line of the tool goes. A runner that gives no status is red (1).
 */
export function runHalves({ typed, plain, runTyped, runPlain, say = console.log }) {
  let status = 0;
  if (typed.length > 0) status = runTyped(typed) ?? 1;
  if (plain.length === 0) return status;
  if (status !== 0) {
    say(notRunLine(plain.length));
    return status;
  }
  return runPlain(plain);
}

/** What the tool says when Node's half is left out. */
export const notRunLine = (files) => `NOT RUN: Node's runner, ${files} ${files === 1 ? 'file' : 'files'}, because vitest ended red`;
