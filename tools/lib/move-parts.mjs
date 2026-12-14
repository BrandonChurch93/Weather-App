// The long form of the pixel proof of a move, as the gate runs it (the lead's ruling of 5:37 AM MT, Dec 8, 2026):
// tests/motion-move.mjs in its three parts, part 1, part 2 and then part 3, each on a page of its own and each under the file's
// own limit. On two cores and the software card the whole does not end inside that limit; the whole with no switch
// stays in the file for a faster machine and is not what the gate runs.
// Each part ends with its own count line ("motion-move, part 1 of 3: 93 check lines, 1 failed, in 2024.4 s") and its own
// exit code. The gate's line is green only where all three parts ran, all ended 0 and all count lines say 0 failed; it
// quotes each count line as the file wrote it and gives their sum. A part with no count line (NOT DONE, a browser that
// ended) is red and is said so with its last line; the sum is then not given, because it would not be the whole's.
// The whole of what each part printed is kept by the gate, a file a part (the lead's ruling of 7:55 PM MT, Dec 10, 2026:
// on Dec 10 part 1 said "6 failed" and the gate had kept only its count line, so the six lines were lost with the run).
// A red part's FAIL lines are quoted whole in the gate's line, the first six, and the line names the kept file.

/** The parts of tests/motion-move.mjs, in the order the gate runs them. */
export const MOVE_PARTS = ['1', '2', '3'];

/** The most FAIL lines of a part the gate's line quotes whole; the rest are counted. */
const QUOTED = 6;

/** Where the gate keeps the whole of what a part printed (both streams), from the top of the tree. */
export const movePartKept = (part) => `out/work/gate/motion-move-part-${part}.log`;

/** What the gate writes into a part's kept file: what the part printed, whole, and after it what it wrote as errors, if anything. */
export const movePartText = (stdout, stderr) => `${stdout ?? ''}${(stderr ?? '').trim() === '' ? '' : `\n--- written as errors (stderr) ---\n${stderr}`}`;

/** Every FAIL line of a part, whole and in its order. */
export const moveFailLines = (text) => (text ?? '').split('\n').filter((line) => line.startsWith('FAIL '));

/** The count line of one part in what the file printed: { line, lines, failed }, or null where it wrote none. */
export function countLineOf(text, part) {
  const found = new RegExp(`^motion-move, part ${part} of 3: (\\d+) check lines, (\\d+) failed, in [\\d.]+ s$`, 'm').exec(text ?? '');
  return found ? { line: found[0], lines: Number(found[1]), failed: Number(found[2]) } : null;
}

/**
 * The gate's line for the three parts. `runs`: one { part, status, text, seconds } for each part that ran, in order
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
    const fails = moveFailLines(run.text);
    const quoted = fails.length === 0 ? '' : `, its FAIL lines whole: ${fails.slice(0, QUOTED).map((line) => `"${line}"`).join(' ')}${fails.length > QUOTED ? ` and ${fails.length - QUOTED} more` : ''}`;
    return { part, ran: true, ok: run.status === 0 && count !== null && count.failed === 0 && fails.length === 0, count, words: `${words}${quoted}, the whole of it: ${movePartKept(part)}` };
  });
  const counted = told.every((one) => one.count !== null);
  const sum = counted
    ? `together ${told.reduce((all, one) => all + one.count.lines, 0)} check lines, ${told.reduce((all, one) => all + one.count.failed, 0)} failed`
    : `together: not given, ${told.filter((one) => one.count === null).map((one) => `part ${one.part}`).join(' and ')} wrote no count line`;
  return { pass: told.every((one) => one.ok), note: `${told.map((one) => one.words).join('; ')}; ${sum}` };
}
