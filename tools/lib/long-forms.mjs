// The long forms of the Phase 2 gate (tools/gate.mjs, `--long`): the checks too long for every gate, run only when
// asked. A gate run without `--long` SAYS each one was not run, as BY HAND (never counted as a pass), so no reader
// takes a gate's lines for more than they ran. Until Dec 9, 2026 only the move's was said.

/** Each long form: the line's name and how it is run. */
export const LONG_FORMS = {
  world: { what: 'every address opens over the world, one frame each', run: '`node tests/every-address.mjs --world` is the long form, run by `--long`' },
  move: { what: 'the pixel proof of a move', run: '`node tests/motion-move.mjs --part 1` and `--part 2` are the long form, run by `--long`' },
};

/** The gate's line for a long form it did not run: the word, the name, the reason. */
export function notLongLine(name) {
  const form = LONG_FORMS[name];
  if (!form) throw new Error(`No long form named ${name}: ${Object.keys(LONG_FORMS).join(', ')}.`);
  return ['BY HAND', form.what, `not run: ${form.run}`];
}
