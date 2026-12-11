// The last pass's mark for a not-a-number, as tests/no-magenta.mjs looks for it in the shader's text on its way to the
// graphics card (src/world/light/post.ts: `if(!(c.r == c.r && c.g == c.g && c.b == c.b)) c = vec3(1.0, 0.0, 1.0);`),
// and the pass's first line, after which the test puts a not-a-number of its own.
//
// The test follows the product (the lead's ruling of 7:55 PM MT, Dec 10, 2026, way B): the product's build writes a
// float's zeros lean (tools/lib/lean.mjs, `zeros`: `1.0` is `1.`, `0.0` is `0.`) and takes the spaces beside marks
// out, so on the built app the mark reads `c=vec3(1.,0.,1.)`. The patterns accept each number as it stands in the
// source and as that pass writes it, and nothing wider: not `1`, not `1.00`, not `.0`.
//
// Both patterns stand here alone, so that three readers hold one text: the test in the page, the quick check of the
// built text in tests/build-lean.mjs (a pass that hides the mark shows there before any browser opens), and
// tests/tools-nan-mark.test.mjs.

/** A float as the source writes it and as the lean step's `zeros` writes it: `1.0` or `1.`; `0.0` or `0.`. */
const ONE = '1\\.0?';
const ZERO = '0\\.0?';

/** The mark: group 1 is everything before the colour, so a reader can put another colour after it. */
export const NAN_MARK_SOURCE = `(c\\.r\\s*==\\s*c\\.r\\s*&&\\s*c\\.g\\s*==\\s*c\\.g\\s*&&\\s*c\\.b\\s*==\\s*c\\.b\\s*\\)\\s*\\)\\s*c\\s*=\\s*)vec3\\(\\s*${ONE}\\s*,\\s*${ZERO}\\s*,\\s*${ONE}\\s*\\)`;

/** The last pass's first line: group 1 is the line whole, so a reader can put a statement after it. */
export const NAN_FIRST_SOURCE = '(vec3\\s+c\\s*=\\s*texture2D\\(\\s*uTex\\s*,\\s*vUv\\s*\\)\\.rgb\\s*\\*\\s*uExposure\\s*;)';

export const nanMark = () => new RegExp(NAN_MARK_SOURCE);
export const nanFirst = () => new RegExp(NAN_FIRST_SOURCE);

/**
 * Of a list of texts (the strings of a built script, or one shader text): how many hold the mark, how many the
 * first line, and the mark as it reads in the first that holds it (null where none does).
 */
export function nanMarkIn(texts) {
  const mark = nanMark(), first = nanFirst();
  let marks = 0, firsts = 0, reads = null;
  for (const text of texts) {
    const found = mark.exec(text);
    if (found) { marks += 1; if (reads === null) reads = found[0]; }
    if (first.test(text)) firsts += 1;
  }
  return { marks, firsts, reads };
}
