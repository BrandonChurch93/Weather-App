// Which test files a run of `npm run test` is of (tools/test.mjs), apart from the runners so that it is tested
// (tests/tools-test-names.test.mjs).
//
// Two runners read tests/: vitest runs the files named `.test.ts`, Node's own runner the files named `.test.mjs`.
// A NAME CAN HAVE BOTH (tests/places.test.ts and tests/places.test.mjs). Until Dec 9, 2026 a name was looked up as
// `.test.ts` first and as `.test.mjs` only where that was missing, so `npm run test -- places` ran the first and
// never reached the second, and said nothing of it (row 368). A name now runs every file it has.

/**
 * The files of a run. `names`: the names asked for, none for the whole run. `all`: the file names in tests/.
 * `typed`: the `.test.ts` files for vitest; `plain`: the `.test.mjs` files for Node's runner; `missing`: the names
 * asked for that have neither file. A name asked twice is run once.
 */
export function testFilesOf(names, all) {
  const there = new Set(all);
  if (names.length === 0) {
    return { typed: all.filter((file) => file.endsWith('.test.ts')), plain: all.filter((file) => file.endsWith('.test.mjs')), missing: [] };
  }
  const typed = [];
  const plain = [];
  const missing = [];
  for (const name of new Set(names)) {
    const isTyped = there.has(`${name}.test.ts`);
    const isPlain = there.has(`${name}.test.mjs`);
    if (isTyped) typed.push(`${name}.test.ts`);
    if (isPlain) plain.push(`${name}.test.mjs`);
    if (!isTyped && !isPlain) missing.push(name);
  }
  return { typed, plain, missing };
}

/** What the tool says of a name that has no file. */
export const noTestLine = (name) => `No test named ${name}: neither tests/${name}.test.ts nor tests/${name}.test.mjs exists.`;
