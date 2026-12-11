// The whole tests in holds of the heavy lock (tools/test-holds.mjs): the units' table and the rules of a hold,
// apart from the processes so that both are tested (kit/FAULTS.md row 461; the lead's ruling of Dec 10, 2026,
// 7:55 PM MT, (g)).
//
// WHY UNITS. `npm run test` is one command that holds the heavy lock for as long as every test takes; a seat that
// waits for the lock waits that long. In holds, the whole tests give the lock back about every 163 s, and a seat
// that waits goes in between. A unit is a list of test files run by one command; a hold runs the units that still
// fit in what is left of it. The table says, for each unit, the least seconds a hold must still have for it to
// begin (its floor), or that it must begin a hold (`first`), or that it has a hold to ITSELF with a limit NAMED in
// the table (`own:<seconds>`): tests/twice-same.test.ts no longer fits a hold beside anything (row 461: 163 s by
// one count, 187 to 220 s MEASURED), so it is a unit of its own with a limit of 300 s.
//
// The table: one unit a line, `id|kind|floor|files`. `kind` is `typed` (vitest) or `plain` (node --test); `floor`
// is `first`, a count of seconds, or `own:<seconds>`; `files` are paths from the tree's root with spaces between.
// A line that begins with # is a note.

/** A hold's units end inside this many seconds from when the lock was had. */
export const HOLD_SECONDS = 163;
/** A unit cut by a hold's end that began with fewer seconds than this had no whole hold: it is not a red, and runs again at the start of a hold. */
export const WHOLE_HOLD_SECONDS = 150;

/** The table's text read: `{ units: [{ id, kind, first, floor, own, files, line }], problems }`. */
export function parseUnits(text) {
  const units = [];
  const problems = [];
  const ids = new Set();
  const held = new Map();
  text.split('\n').forEach((raw, index) => {
    const line = raw.trim();
    if (line === '' || line.startsWith('#')) return;
    const at = `line ${index + 1}`;
    const cells = line.split('|').map((cell) => cell.trim());
    if (cells.length !== 4) { problems.push(`${at}: not id|kind|floor|files`); return; }
    const [id, kind, word, list] = cells;
    const files = list.split(/\s+/).filter(Boolean);
    const own = /^own:(\d+)$/.exec(word);
    if (!/^[\w-]+$/.test(id)) problems.push(`${at}: the id "${id}" is not letters, digits, - and _`);
    else if (ids.has(id)) problems.push(`${at}: the id ${id} is entered twice`);
    ids.add(id);
    if (kind !== 'typed' && kind !== 'plain') problems.push(`${at} (${id}): the kind "${kind}" is neither typed nor plain`);
    if (word !== 'first' && !own && !/^\d+$/.test(word)) problems.push(`${at} (${id}): the floor "${word}" is not first, a count of seconds or own:<seconds>`);
    if (own && Number(own[1]) <= 0) problems.push(`${at} (${id}): a hold of its own needs a limit over 0 s`);
    if (!own && /^\d+$/.test(word) && Number(word) > WHOLE_HOLD_SECONDS) problems.push(`${at} (${id}): a floor of ${word} s is more than a whole hold gives (${WHOLE_HOLD_SECONDS} s); such a unit begins a hold (first) or has its own (own:<seconds>)`);
    if (files.length === 0) problems.push(`${at} (${id}): no files`);
    for (const file of files) {
      if (held.has(file)) problems.push(`${at} (${id}): ${file} is in the unit ${held.get(file)} too`);
      else held.set(file, id);
      const typed = /\.test\.tsx?$/.test(file);
      if (kind === 'typed' && !typed) problems.push(`${at} (${id}): ${file} is not a typed test (.test.ts) in a typed unit`);
      if (kind === 'plain' && !/\.test\.mjs$/.test(file)) problems.push(`${at} (${id}): ${file} is not a plain test (.test.mjs) in a plain unit`);
    }
    units.push({ id, kind, first: word === 'first', floor: /^\d+$/.test(word) ? Number(word) : 0, own: own ? Number(own[1]) : null, files, line });
  });
  return { units, problems };
}

/** The table against the tree's test files: those of the tree in no unit (they would not be run), and those of the table the tree does not hold. */
export function againstTree(units, treeFiles) {
  const listed = new Set(units.flatMap((unit) => unit.files));
  const tree = new Set(treeFiles);
  return { unlisted: treeFiles.filter((file) => !listed.has(file)), missing: [...listed].filter((file) => !tree.has(file)) };
}

/**
 * What a hold runs, of the units not yet done (`done`: ids with a record; `again`: ids cut once with less than a
 * whole hold). A unit of its own takes the hold alone, the first of them in the table's order. Else: `first`, those
 * that must begin a hold (and those cut before), then `rest` in the table's order, each begun only while the
 * hold still has its floor (`mayBegin`).
 */
export function holdPlan(units, done, again) {
  const left = units.filter((unit) => !done.has(unit.id));
  const own = left.find((unit) => unit.own !== null);
  if (own) return { own, first: [], rest: [] };
  const first = left.filter((unit) => unit.first || again.has(unit.id));
  return { own: null, first, rest: left.filter((unit) => !first.includes(unit)) };
}

/** Whether a unit of the rest may begin with `leftSeconds` of the hold left. */
export const mayBegin = (unit, leftSeconds) => leftSeconds >= unit.floor && leftSeconds > 0;

/**
 * What became of a unit's one run. `timedOut`: its seconds ran out; `hadSeconds`: what it was given; `own`: it had
 * the hold to itself. `cut`: not a red, it had less than a whole hold and runs once more at the start of one.
 * `ran out`: red, it had a whole hold (or its own named limit) and did not end. `ended`: by its own exit code.
 * Nothing is run again for a red.
 */
export function outcomeOf({ timedOut, hadSeconds, own = false, beganHold = false }) {
  if (!timedOut) return 'ended';
  return !own && !beganHold && hadSeconds < WHOLE_HOLD_SECONDS ? 'cut' : 'ran out';
}

/** A run's own count lines out of its output, the colour codes of a terminal taken off first: vitest's two, or node's six. */
export function countsOf(kind, text) {
  const clean = String(text).replace(/\x1b\[[0-9;]*m/g, '');
  const lines = clean.split('\n').filter((line) => (kind === 'typed' ? /^\s*(Test Files|Tests)\s/.test(line) : /^# (tests|pass|fail|cancelled|skipped|todo) \d+$/.test(line.trim())));
  return lines.map((line) => line.trim().replace(/\s+/g, ' ')).join('; ');
}

/**
 * The run's last line and its exit code, from the units and their records (`results`: id to `{ outcome, exit }`).
 * Exit 0: every unit ended 0, every test file of the tree is in a unit and the table names no file the tree lacks.
 * Exit 1: a unit is red (it ended other than 0, or ran out), or files are in no unit. Exit 3: units are not run yet
 * (the run was stopped, or a hold ran nothing).
 */
export function countLine({ units, results, holds, unlisted = [], missing = [], stopped = '' }) {
  const of = (test) => units.filter((unit) => results.has(unit.id) && test(results.get(unit.id))).map((unit) => unit.id);
  const green = of((one) => one.outcome === 'ended' && one.exit === 0);
  const red = of((one) => one.outcome === 'ended' && one.exit !== 0);
  const out = of((one) => one.outcome === 'ran out');
  const notRun = units.filter((unit) => !results.has(unit.id)).map((unit) => unit.id);
  const named = (list) => (list.length > 0 ? ` (${list.join(', ')})` : '');
  const line = `test-holds: ${units.length} units of ${units.reduce((sum, unit) => sum + unit.files.length, 0)} files, ${holds} holds now: ${green.length} ended 0, ${red.length} red${named(red)}, ${out.length} ran out${named(out)}, ${notRun.length} not run${named(notRun)}`
    + `; ${unlisted.length} test files of the tree in no unit${named(unlisted)}${missing.length > 0 ? `; ${missing.length} files of the table the tree does not hold${named(missing)}` : ''}${stopped ? `; ${stopped}` : ''}`;
  const exit = red.length > 0 || out.length > 0 || unlisted.length > 0 || missing.length > 0 ? 1 : notRun.length > 0 ? 3 : 0;
  return { line, exit, green, red, out, notRun };
}
