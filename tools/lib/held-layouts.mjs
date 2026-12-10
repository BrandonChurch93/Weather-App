// "The weather held and let go" (tests/motion-held.mjs), as the gate runs it (the lead's rulings of 3:27 PM and
// 3:40 PM MT, Dec 9, 2026): the file once for each layout, `--layouts desktop`, then `ipad`, then `iphone`, each a
// line of the gate with its own exit code, its own count line and its own limit (the file's 25 minutes).
// Why: on this machine the file with no switch does not end inside its limit (MEASURED Dec 9, 2026 on c1d832d0 and
// on tree 35 at 3407463b: 13 of its 15 moves, each run alone, took 1,614 s; the limit is 1,500 s), so the gate's one
// line ended "NOT DONE: over the limit of 25 minutes; 1 failed so far" and the failing line itself was lost with the
// rest of what the file had printed. A layout's five moves took 697 s (Desktop) and 616 s (iPad) run one by one.
// A layout's line is green only where the file ended 0 AND its count line says pass with the five moves on that
// layout; a red line quotes every FAIL line of the file whole, and the NOT DONE line where the limit ended it, so
// the gate names the failing move itself. The gate keeps the whole of what the file printed, and the file's own
// record, apart for each layout (out/work/gate/), because the file writes one record and the next layout would
// write over it.

/** The layouts tests/motion-held.mjs is run on, in the gate's order. */
export const HELD_LAYOUTS = ['desktop', 'ipad', 'iphone'];

/** The moves of one layout in the file: kind, place, screen, hour and size. */
export const HELD_MOVES = 5;

/** The most FAIL lines a gate line quotes whole; the rest are counted. */
const QUOTED = 6;

/** The arguments the gate gives the file for one layout. */
export const heldArgs = (layout) => ['tests/motion-held.mjs', '--layouts', layout];

/** Where the gate keeps the whole of what the file printed for a layout, and the file's record of it. */
export const heldKept = (layout) => ({ log: `out/work/gate/motion-held-${layout}.log`, record: `out/work/gate/motion-held-${layout}.json` });

/** The file's own count line in what it printed: { line, pass, moves, layouts, failed }, or null where it wrote none. */
export function heldCountLine(text) {
  const found = /^motion held: (?:pass, (\d+) moves on (.+)|(\d+) failed)$/m.exec(text ?? '');
  if (!found) return null;
  return found[1] !== undefined
    ? { line: found[0], pass: true, moves: Number(found[1]), layouts: found[2], failed: 0 }
    : { line: found[0], pass: false, moves: null, layouts: null, failed: Number(found[3]) };
}

/** Every FAIL line of the file, whole and in its order. */
export const heldFailLines = (text) => (text ?? '').split('\n').filter((line) => line.startsWith('FAIL '));

/** The line the limit ends the file with (tests/motion-steps.mjs), or null. */
export const heldNotDone = (text) => (/^NOT DONE: .*$/m.exec(text ?? '') || [null])[0];

/**
 * The gate's line for one layout. `run`: { status, text, seconds } (`seconds` as the gate words it, "697 s").
 * Returns { pass, note }.
 */
export function heldLayoutLine(layout, run) {
  const count = heldCountLine(run.text);
  const fails = heldFailLines(run.text);
  const notDone = heldNotDone(run.text);
  const last = (run.text ?? '').trim().split('\n').slice(-1)[0] || '';
  const whole = count !== null && count.pass && count.moves === HELD_MOVES && count.layouts === layout;
  const pass = run.status === 0 && whole && fails.length === 0 && notDone === null;
  const counted = count ? `"${count.line}"` : `NO COUNT LINE (its last line: "${last.slice(0, 200)}")`;
  const short = count !== null && count.pass && !whole ? `; not the ${HELD_MOVES} moves on ${layout} the gate asked for` : '';
  const quoted = fails.length === 0 ? '' : `; its FAIL lines whole: ${fails.slice(0, QUOTED).map((line) => `"${line}"`).join(' ')}${fails.length > QUOTED ? ` and ${fails.length - QUOTED} more` : ''}`;
  const ended = notDone ? `; "${notDone}"` : '';
  return { pass, note: `exit ${run.status}, ${counted}, ${run.seconds}${short}${ended}${quoted}; the whole of it: ${heldKept(layout).log}` };
}
