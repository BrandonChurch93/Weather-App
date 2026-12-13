// The whole tests in holds of the heavy lock (tools/test-holds.mjs): the units' table and the rules of a hold,
// apart from the processes so that both are tested (kit/FAULTS.md row 461; the lead's ruling of Dec 10, 2026,
// 7:55 PM MT, (g)).
//
// WHY UNITS. `npm run test` is one command that holds the heavy lock for as long as every test takes; a seat that
// waits for the lock waits that long. In holds, the whole tests give the lock back about every 163 s, and a seat
// that waits goes in between. A unit is a list of test files run by one command; a hold runs the units that still
// fit in what is left of it. The table says, for each unit, the least seconds a hold must still have for it to
// begin (its floor), or that it must begin a hold (`first`), or that it has a hold to ITSELF with a limit NAMED in
// the table (`own:<seconds>`): tests/twice-same.test.ts no longer fitted a hold beside anything (row 461: 163 s by
// one count, 187 to 220 s MEASURED), so it was a unit of its own with a limit of 300 s, until it was cut into three
// files of two pages each that each begin a hold (Dec 12, 2026); the table names no unit of its own today.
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
 * A HANDED TABLE (`--units <file>` other than the tree's own) is a PART of the tests by its maker's word. Of the tree's
 * test files it does not name (`notInTable`), those the tree's OWN table names (`ownUnits`) are LEFT OUT: not run, and
 * no red; those neither table names are `unnamed` and are run in units made for them, as under the tree's own table.
 * With no own units (the tree's own table is the one in hand) nothing is left out.
 */
export function leftOutByHanded(notInTable, ownUnits = []) {
  const own = new Set(ownUnits.flatMap((unit) => unit.files));
  return { leftOut: notInTable.filter((file) => own.has(file)), unnamed: notInTable.filter((file) => !own.has(file)) };
}

/** How many typed test files the table does not name go into one unit made for them. */
export const UNNAMED_TYPED = 8;

/**
 * Units MADE for the test files of the tree the table does not name yet (`unlisted` of `againstTree`), so that a
 * seat's new test file is RUN from the day it lands and reads red only by its own failing, never for want of a
 * line here (Dec 11, 2026: three such files on main made tests/tools-test-holds.test.mjs red for every seat). Typed
 * files go `UNNAMED_TYPED` to a unit, `T-new-01` on; a plain file is a unit to itself, `P-new-01` on, since its
 * seconds are not known. Each begins a hold. A unit's record is kept by its line, so one more file makes a new run
 * of that unit alone. The table stays the place where a unit's floor is tuned: the run names these files each time.
 */
export function unnamedUnits(unlisted, taken = new Set()) {
  const id = (stem, at) => { let n = at; let name; do { n += 1; name = `${stem}-${String(n).padStart(2, '0')}`; } while (taken.has(name)); taken.add(name); return name; };
  const typed = unlisted.filter((file) => /\.test\.tsx?$/.test(file));
  const plain = unlisted.filter((file) => /\.test\.mjs$/.test(file));
  const units = [];
  for (let at = 0; at < typed.length; at += UNNAMED_TYPED) {
    const files = typed.slice(at, at + UNNAMED_TYPED);
    const name = id('T-new', units.length);
    units.push({ id: name, kind: 'typed', first: true, floor: 0, own: null, files, line: `${name}|typed|first|${files.join(' ')}`, made: true });
  }
  plain.forEach((file) => {
    const name = id('P-new', 0);
    units.push({ id: name, kind: 'plain', first: true, floor: 0, own: null, files: [file], line: `${name}|plain|first|${file}`, made: true });
  });
  return units;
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
