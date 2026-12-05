// SCREENS section 7, line 40: "no string of section 6 is typed in a second place". The copy file is the one
// home of the app's words (src/ui/copy.ts); this scan holds the frame's and the controls' sources to it
// (src/ui/frame, src/ui/controls, src/app). The screens' and the type's sources are scanned by their own test.
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { copy } from '../src/ui/copy';
import { ROOT } from './helpers';

const FOLDERS = ['src/ui/frame', 'src/ui/controls', 'src/app'];

function sources(folder: string): string[] {
  return readdirSync(join(ROOT, folder)).flatMap((name) => {
    const path = join(folder, name);
    if (statSync(join(ROOT, path)).isDirectory()) return sources(path);
    return /\.tsx?$/.test(name) ? [path] : [];
  });
}

/** Every phrase of the copy file: the strings it holds, at any depth. A function's phrases are not read. */
function phrases(value: unknown, found = new Set<string>()): Set<string> {
  if (typeof value === 'string') found.add(value);
  else if (Array.isArray(value)) value.forEach((one) => phrases(one, found));
  else if (value !== null && typeof value === 'object') Object.values(value).forEach((one) => phrases(one, found));
  return found;
}

/** The source without its comments. A `//` inside a string (an address) is kept: only one after a space or at a line's start goes. */
const code = (text: string): string => text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, '$1');

/** The words a source types: its quoted strings and the text between its tags. */
function typed(text: string): string[] {
  const out: string[] = [];
  for (const match of text.matchAll(/'((?:[^'\\\n]|\\.)*)'|"((?:[^"\\\n]|\\.)*)"|`((?:[^`\\]|\\.)*)`/g)) out.push((match[1] ?? match[2] ?? match[3] ?? '').replace(/\\(['"`])/g, '$1'));
  for (const match of text.matchAll(/>([^<>{}\n]+)</g)) out.push(match[1]!.trim());
  return out;
}

/**
 * A phrase is a word of the visitor's: it has a capital or a space. A lone lower-case token (`rain`, `now`,
 * `mph`) is also a name the code uses (a route, a layer, a unit of the config), and typing it is not typing copy.
 */
const isWords = (phrase: string): boolean => phrase.length >= 3 && /[A-Z ]/.test(phrase) && /[A-Za-z]/.test(phrase);

describe('the words of the frame and the controls (SCREENS section 7, line 40)', () => {
  const held = [...phrases(copy)].filter(isWords);
  const files = FOLDERS.flatMap(sources);

  it('reads the copy file and the sources', () => {
    expect(held.length).toBeGreaterThan(100);
    expect(files.length).toBeGreaterThan(20);
  });

  it('type no phrase of the copy file a second time', () => {
    const phrase = new Set(held);
    const found = files.flatMap((file) => typed(code(readFileSync(join(ROOT, file), 'utf8'))).filter((one) => phrase.has(one)).map((one) => `${file}: "${one}"`));
    expect(found).toEqual([]);
  });
});
