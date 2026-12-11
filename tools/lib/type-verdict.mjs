// The verdict of the type's judge (tests/standin-type.mjs), apart from its browser so that it is tested
// (tests/tools-type-verdict.test.mjs). The lead's ruling D433 of Dec 10, 2026, 8:52 PM MT.
//
// WHAT WENT WRONG. The judge measured every word and NAMED each one under the floor, but counted a case as failed
// only where such a word stood on a stand-in. A word under the floor that was not on a stand-in was printed on a
// line that began `ok`, the run ended "PASSED", exit 0: the sky's rc1 on iPad named "80%" at 2.07 and at 2.94 to 1
// and passed. A judge that names a failing word must not exit 0.
//
// THE RULE NOW. A case fails where ANY word is under the floor. The two kinds stay named apart on the case's line,
// because whose a word is has not changed: on a stand-in (the stand-ins' owner's), or not on one (the owner of what
// lies behind it: the sky, the water, a built part). The last line counts the cases of each kind; PASSED is said
// only where no word is named. What is measured (the floor, the share of a box, whose a pixel is) is the judge's
// own and is not touched here.

const namedWords = (words) => words.map((one) => `"${one.text}" ${one.low}`).join('; ');

/**
 * A case's verdict from its words under the floor: `lost` (on a stand-in), `left` (on a stand-in that is a kind's
 * own sculpture, named in the judge's table) and `others` (not on a stand-in). `failed`: any of them is named.
 */
export function caseVerdict({ lost = [], left = [], others = [] }) {
  const onStandIn = lost.length + left.length > 0;
  const notOn = others.length > 0;
  return { failed: onStandIn || notOn, onStandIn, notOn };
}

/** A case's line. Its first word is FAIL where any word is named; after that it reads as it always did. */
export function caseLine({ size, kind, when, runs, lost = [], left = [], others = [], unread = [], pageErrors, since, floor }) {
  const { failed } = caseVerdict({ lost, left, others });
  return `${failed ? 'FAIL' : 'ok  '} ${size} ${kind} ${when}: ${runs} runs of type, ${lost.length} lost on a stand-in${lost.length ? `: ${namedWords(lost)}` : ''}; ${others.length} under ${floor} to 1 not on a stand-in${others.length ? `: ${namedWords(others)}` : ''}${unread.length ? `; colour not read: ${unread.join(', ')}` : ''}; page errors ${pageErrors} [${since}]`;
}

/** The count of a run: each case's verdict added. A case with words of both kinds is counted once in `cases` and once in each kind. */
export function tally(verdicts) {
  return {
    cases: verdicts.filter((one) => one.failed).length,
    onStandIn: verdicts.filter((one) => one.onStandIn).length,
    notOn: verdicts.filter((one) => one.notOn).length,
  };
}

/** The run's last line and its exit code: PASSED and 0 only where no word is named. */
export function lastLine({ cases, onStandIn, notOn }, floor, since) {
  return cases === 0
    ? { line: `PASSED in ${since}`, exit: 0 }
    : { line: `${cases} cases with a word under ${floor} to 1 (${onStandIn} lost on a stand-in, ${notOn} not on a stand-in), in ${since}`, exit: 1 };
}
