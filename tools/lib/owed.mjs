// The gate's live scripts that are owed only where the head's changed paths touch what they prove (tools/gate.mjs, Phase 2;
// the lead's ruling of Dec 8, 2026, 9:36 AM MT). The first: tests/opening-tap.mjs, about 460 s of one browser, owed where a
// path under src/app/ (the preloader is src/app/preloader.ts) or index.html changed.
// "Changed" is against the merge-base of the head with the tree's ref, `GATE_BASE_REF`, ONE NAMED SETTING of the gate
// (`--base <ref>` gives another for one run). Not main: main holds the joins and the status pictures, and its merge-base
// would owe the script on every head. The head's paths are those of its commits since that base and of its working files
// (changed or new and not ignored).
// A wrong base would skip a proof silently, so: the line says the base and the count of changed paths; a script not owed
// is printed NOT OWED with its reason and is never counted as a pass; and WHERE THE PATHS TELL NOTHING THE SCRIPT IS RUN:
// the base cannot be read, or no path is changed at all (the head is the tree's own tip, or behind it).
import { spawnSync } from 'node:child_process';

/** The tree's ref the head is compared to. Today's tree; change it here when the tree's name changes. */
export const GATE_BASE_REF = 'origin/lead/tree34';

/** The scripts, each with the paths that owe it and those paths in words. */
export const OWED_BY_PATHS = [
  { file: 'tests/opening-tap.mjs', what: 'a tap or a key in the opening, and under the cover', touches: [/^src\/app\//, /^index\.html$/], words: 'under src/app/ or index.html' },
];

const git = (root, ...words) => {
  const out = spawnSync('git', ['-C', root, ...words], { encoding: 'utf8' });
  return out.status === 0 ? out.stdout.trim() : null;
};

/** The head's changed paths against the merge-base with `ref`: `{ ref, base, paths }`, or `{ ref, base: null, paths: null, why }` where it cannot be read. */
export function changedSince(root, ref = GATE_BASE_REF) {
  const none = (why) => ({ ref, base: null, paths: null, why });
  if (git(root, 'rev-parse', '--verify', '--quiet', `${ref}^{commit}`) === null) return none(`${ref} is no commit of this tree`);
  const base = git(root, 'merge-base', 'HEAD', ref);
  if (!base) return none(`HEAD has no merge-base with ${ref}`);
  // Row 516: no rename search. With it git pairs every added path with every deleted one (about 25 s a call on a
  // slow machine, 1.7 s against 0.09 s on the tools' machine, MEASURED Dec 12, 2026); without it a moved file is
  // told under both its names, which names the same folders or more, never fewer.
  const committed = git(root, 'diff', '--no-renames', '--name-only', base);
  const fresh = git(root, 'ls-files', '--others', '--exclude-standard');
  if (committed === null || fresh === null) return none(`the paths changed since ${base.slice(0, 8)} could not be listed`);
  return { ref, base, paths: [...new Set(`${committed}\n${fresh}`.split('\n').filter(Boolean))].sort() };
}

/** Is one script owed by these changed paths? `{ file, what, owed, note }`; the note is the gate line's own words. */
export function owedBy(script, changed) {
  const one = (owed, note) => ({ file: script.file, what: script.what, owed, note });
  if (changed.paths === null) return one(true, `owed: the base could not be read (${changed.why}), so it is run`);
  const since = `since ${changed.base.slice(0, 8)} (the merge-base with ${changed.ref})`;
  if (changed.paths.length === 0) return one(true, `owed: no path is changed ${since}: the head is the tree's own or behind it and its paths tell nothing, so it is run`);
  const hits = changed.paths.filter((path) => script.touches.some((touch) => touch.test(path)));
  if (hits.length === 0) return one(false, `none of ${changed.paths.length} paths changed ${since} is ${script.words}`);
  return one(true, `owed: ${hits.length} of ${changed.paths.length} paths changed ${since} ${hits.length === 1 ? 'is' : 'are'} ${script.words} (${hits.slice(0, 3).join(', ')}${hits.length > 3 ? ', ...' : ''})`);
}

/** What the head of the tree at `root` owes now, one line a script. */
export function owedNow(root, ref = GATE_BASE_REF) {
  const changed = changedSince(root, ref);
  return OWED_BY_PATHS.map((script) => owedBy(script, changed));
}

/**
 * The gate's lines for the scripts, each `[state, name, note]`, by one maker for the whole gate and for `--owed --run`:
 * NOT OWED with its reason; FAIL where an owed script is not on the tree or there is no build (`noBuild` says why); else the
 * script is RUN (`run(file)` gives `{ status, text, seconds }`) and the line is PASS or FAIL with the owed note, the
 * script's own last line and its seconds.
 */
export function owedGateLines(owed, { there, built, noBuild, run, lastLine }) {
  return owed.map(({ file, what, owed: isOwed, note }) => {
    const name = `${what} (node ${file})`;
    if (!isOwed) return ['NOT OWED', name, note];
    if (!there(file)) return ['FAIL', name, `${note}; ${file} is not on this tree`];
    if (!built) return ['FAIL', name, `${note}; not run: ${noBuild}`];
    const one = run(file);
    return [one.status === 0 ? 'PASS' : 'FAIL', name, `${note}; ${one.status === 0 ? '' : `exit ${one.status}: `}${lastLine(one.text)}, ${one.seconds}`];
  });
}

/** A line as `--owed` prints it, in the gate's own form. */
export const owedLine = (line) => `${(line.owed ? 'OWED' : 'NOT OWED').padEnd(8)} ${line.what} (node ${line.file}): ${line.note}`;

/** The gate's count line. A script not owed is no pass: it is counted apart, and the line is as it was where none is. */
export function gateCountLine(phase, lines) {
  const count = (state) => lines.filter((line) => line.state === state).length;
  const [failed, byHand, notOwed] = [count('FAIL'), count('BY HAND'), count('NOT OWED')];
  return `Phase ${phase} gate: ${lines.length - failed - byHand - notOwed} pass, ${failed} fail, ${byHand} by hand${notOwed ? `, ${notOwed} not owed` : ''}`;
}
