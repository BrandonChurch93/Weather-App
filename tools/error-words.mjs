#!/usr/bin/env node
// The words of an error the product shows as a code (tools/lib/error-words.mjs; D538 (3), row E).
//
//   npm run error-words -- E3fa      the file, the line and the words of every error whose code begins so
//   npm run error-words -- E3fa 12   the same; what follows the code on the page are the words' values, in order
//   npm run error-words              every error of the tree: code, file, line, words
//
// The answer is for the tree it is run in: on the commit the product was built from it names one error.
// Exit 0 with one or more found (or the whole list), 1 with none.
import { readFileSync } from 'node:fs';
import { errorRows } from './lib/error-words.mjs';
import { ROOT } from './lib/facts.mjs';
import { sourceFiles } from './lib/strict.mjs';

const asked = process.argv.slice(2).find((word) => /^E[0-9a-f]+$/i.test(word));
const rows = errorRows(sourceFiles().map((file) => ({ path: file.slice(ROOT.length + 1).replace(/\\/g, '/'), source: readFileSync(file, 'utf8') })));
const letters = asked ? asked.slice(1).toLowerCase() : null;
const found = letters ? rows.filter((row) => row.letters.startsWith(letters) || row.code.slice(1) === letters) : rows;
for (const row of found) console.log(`${row.code}  ${row.path}:${row.line}  ${row.words}`);
if (letters && found.length === 0) console.log(`${asked}: no error of this tree has a code that begins so (${rows.length} errors read); the product may be of another commit`);
if (!letters) console.log(`${rows.length} errors with words as written, in ${new Set(rows.map((row) => row.path)).size} files`);
process.exit(found.length > 0 ? 0 : 1);
