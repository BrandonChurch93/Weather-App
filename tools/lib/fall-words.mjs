// The two words of a fall that the stage leaves on the frame past a move's end, for the page scripts of the motion
// module (the lead's ruling of 7:55 PM MT, Dec 10, 2026, (e)). A move that ends a fall or begins one says how long
// ago (the stage's `bornStoppedBeats`, `bornStartedBeats` on the falling part) while it runs AND for
// FALL_AFTER_BEATS after its end (src/motion/settings.ts: what was in the air at the end still lands, the new fall
// fills past the end). So such a move's end is NOT yet the arrived address drawn alone: a drop or a flake older than
// the new fall is in the air alone and not in the move (Dec 10: rain to snow ended one flake short, a flake born
// 0.014 beat before the new fall began whose fall lasts 2.667 beats). The first instant the move IS the arrived
// address alone is the first where neither word is said: the end plus FALL_AFTER_BEATS.
//
// Nothing is typed twice: the words' names, FALL_AFTER_BEATS and the beats of a bar are read from the source's own
// lines, and a line that no longer reads is an error, never a number of this file's.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from './facts.mjs';

const read = (file, pattern, what, root) => {
  const found = pattern.exec(readFileSync(join(root, file), 'utf8'));
  if (!found) throw new Error(`${file}: ${what} is not read there any more (tools/lib/fall-words.mjs looks for ${pattern})`);
  return found[1];
};

/** What the stage says of a fall past a move's end, each from its own line of the source: `{ words, afterBeats, beatsPerBar }`. */
export function fallSettings(root = ROOT) {
  const stopped = read('src/scenes/settings.ts', /^export const BORN_STOPPED_VALUE = '([A-Za-z]+)';/m, 'BORN_STOPPED_VALUE', root);
  const started = read('src/scenes/settings.ts', /^export const BORN_STARTED_VALUE = '([A-Za-z]+)';/m, 'BORN_STARTED_VALUE', root);
  const afterBeats = Number(read('src/motion/settings.ts', /^export const FALL_AFTER_BEATS = (\d+(?:\.\d+)?);/m, 'FALL_AFTER_BEATS', root));
  const beatsPerBar = Number(read('src/core/settings.ts', /^export const BEATS_PER_BAR = (\d+);/m, 'BEATS_PER_BAR', root));
  return { words: [stopped, started], afterBeats, beatsPerBar };
}

/**
 * The fall's words said in a list of the objects the world is handed (`drawn.readout('objects', t)`): one entry for
 * each object and word that holds a number, as `<id>.<word> = <beats>`. None: the frame says nothing of a fall's
 * stop or start, and is the address drawn alone as far as the fall goes.
 */
export function fallWordsSaid(objects, words) {
  if (!Array.isArray(objects)) return [];
  return objects.flatMap((object) => words.filter((word) => typeof object?.values?.[word] === 'number').map((word) => `${object.id}.${word} = ${object.values[word]}`));
}

/** The first instant, in bars, a move that ends at `endBars` says neither word: its end plus FALL_AFTER_BEATS. */
export const fallFreeAtBars = (endBars, settings) => endBars + settings.afterBeats / settings.beatsPerBar;
