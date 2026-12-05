// Part 0, `prompt`: With Prompt cut only, before frame 0 of the body, silent.
// `film.promptText` is typed character for character from the film clock: a
// frame number of the part in, what is on the screen out.

import { filmBlock } from '../config';
import { PROMPT } from '../settings';

export interface PromptState {
  frame: number;
  phase: 'wait' | 'typing' | 'typed' | 'sent' | 'building';
  /** The characters typed so far. */
  typed: string;
  /** How many characters that is (a character is one code point: U+2026 is one). */
  characters: number;
  caret: boolean;
  sent: boolean;
  /** The send button is pressed: on for the last `PROMPT.pressFrames` frames before the text is sent. */
  pressed: boolean;
  /** The build steps shown, and how many of them are done. */
  steps: string[];
  stepsDone: number;
}

const frameOf = (character: string) => (character === '\u2026' ? PROMPT.framesPerEllipsis : PROMPT.framesPerCharacter);

/** The frame of Part 0 on which each character of `text` first stands, and the frames after. */
export function promptClock(text: string = filmBlock().promptText) {
  const characters = [...text];
  const appears: number[] = [];
  let at = PROMPT.leadFrames;
  for (const character of characters) {
    appears.push(at);
    at += frameOf(character);
  }
  const lastTypingFrame = appears.length > 0 ? appears[appears.length - 1] : PROMPT.leadFrames;
  const sentFrame = lastTypingFrame + PROMPT.holdFrames;
  const buildFrame = sentFrame + PROMPT.sendFrames;
  const frames = buildFrame + PROMPT.steps.length * PROMPT.framesPerStep + PROMPT.tailFrames;
  return { characters, appears, lastTypingFrame, sentFrame, buildFrame, frames };
}

/** What Part 0 shows on its frame `frame` (0 is its first; the body's frame 0 follows its last). */
export function promptState(frame: number, text: string = filmBlock().promptText): PromptState {
  const clock = promptClock(text);
  if (!Number.isInteger(frame) || frame < 0 || frame >= clock.frames) throw new Error(`Part 0 has frames 0 to ${clock.frames - 1}; ${frame} is not one.`);
  const count = clock.appears.filter((at) => at <= frame).length;
  const sent = frame >= clock.sentFrame;
  const building = frame >= clock.buildFrame;
  const stepsIn = building ? Math.min(PROMPT.steps.length, 1 + Math.floor((frame - clock.buildFrame) / PROMPT.framesPerStep)) : 0;
  return {
    frame,
    phase: building ? 'building' : sent ? 'sent' : count === clock.characters.length ? 'typed' : count === 0 ? 'wait' : 'typing',
    typed: clock.characters.slice(0, count).join(''),
    characters: count,
    // The caret blinks on the film clock: 30 frames on, 30 off, and it stays on while a character has just landed.
    caret: !sent && (count > 0 && frame - clock.appears[count - 1] < 20 ? true : Math.floor(frame / 30) % 2 === 0),
    sent,
    pressed: !sent && count === clock.characters.length && frame >= clock.sentFrame - PROMPT.pressFrames,
    steps: PROMPT.steps.slice(0, stepsIn),
    stepsDone: building ? Math.min(PROMPT.steps.length, Math.floor((frame - clock.buildFrame) / PROMPT.framesPerStep)) : 0,
  };
}
