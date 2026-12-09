// The long form of the pixel proof of a move, as the gate runs it (the lead's ruling of 5:37 AM MT, Dec 8, 2026):
// tests/motion-move.mjs in its two parts, part 1 and then part 2, each on a page of its own and each under the file's
// own limit. On two cores and the software card the whole does not end inside that limit; the whole with no switch
// stays in the file for a faster machine and is not what the gate runs.
// Each part ends with its own count line ("motion-move, part 1 of 2: 93 check lines, 1 failed, in 2024.4 s") and its own
// exit code. The gate's line is green only where both parts ran, both ended 0 and both count lines say 0 failed; it
// quotes each count line as the file wrote it and gives their sum. A part with no count line (NOT DONE, a browser that
// ended) is red and is said so with its last line; the sum is then not given, because it would not be the whole's.

/** The parts of tests/motion-move.mjs, in the order the gate runs them. */
export const MOVE_PARTS = ['1', '2'];

/** The count line of one part in what the file printed: { line, lines, failed }, or null where it wrote none. */
export function countLineOf(text, part) {
  const found = new RegExp(`^motion-move, part ${part} of 2: (\\d+) check lines, (\\d+) failed, in [\\d.]+ s$`, 'm').exec(text ?? '');
  return found ? { line: found[0], lines: Number(found[1]), failed: Number(found[2]) } : null;
}

/**
 * The gate's line for the two parts. `runs`: one { part, status, text, seconds } for each part that ran, in order
 * (`seconds` as the gate words it, "2031 s"). Returns { pass, note }.
 */
export function movePartsLine(runs) {
  const told = MOVE_PARTS.map((part) => {
    const run = runs.find((one) => one.part === part);
    if (!run) return { part, ran: false, ok: false, count: null, words: `part ${part}: not run` };
    const count = countLineOf(run.text, part);
    const last = (run.text ?? '').trim().split('\n').slice(-1)[0] || '';
    const words = count
      ? `part ${part}: exit ${run.status}, "${count.line}", ${run.seconds}`
      : `part ${part}: exit ${run.status}, NO COUNT LINE (its last line: "${last.slice(0, 160)}"), ${run.seconds}`;
    return { part, ran: true, ok: run.status === 0 && count !== null && count.failed === 0, count, words };
  });
  const counted = told.every((one) => one.count !== null);
  const sum = counted
    ? `together ${told.reduce((all, one) => all + one.count.lines, 0)} check lines, ${told.reduce((all, one) => all + one.count.failed, 0)} failed`
    : `together: not given, ${told.filter((one) => one.count === null).map((one) => `part ${one.part}`).join(' and ')} wrote no count line`;
  return { pass: told.every((one) => one.ok), note: `${told.map((one) => one.words).join('; ')}; ${sum}` };
}
