#!/usr/bin/env node
// The lead's pen for kit/PROGRESS.md. It edits one section or one Status line and keeps every other byte.
//   node tools/note.mjs status "<Label>" "<value>"        replaces the line "- <Label>: ..." under Status
//   node tools/note.mjs add "<Section>" "<line>" [...]    appends lines to a section (a body of "none" is replaced)
//   node tools/note.mjs set "<Section>" <file|->          replaces a section's body with a file's text (or stdin)
//   node tools/note.mjs row "<Unit>" "<Column>" "<value>" writes one cell of the Units table
import { readFileSync, writeFileSync } from 'node:fs';
import { PROGRESS } from './lib/progress.mjs';

const [cmd, ...args] = process.argv.slice(2);
let text = readFileSync(PROGRESS, 'utf8');
const lines = text.split('\n');

function bounds(name, level = '## ') {
  const start = lines.findIndex((l) => l.trim() === `${level}${name}`);
  if (start < 0) throw new Error(`No section "${name}" in kit/PROGRESS.md`);
  let end = lines.length;
  for (let i = start + 1; i < lines.length; i += 1) if (/^## /.test(lines[i]) || (level === '### ' && /^### /.test(lines[i]))) { end = i; break; }
  return { start, end };
}

if (cmd === 'status') {
  const [label, value] = args;
  const { start, end } = bounds('Status');
  const i = lines.findIndex((l, n) => n > start && n < end && l.startsWith(`- ${label}:`));
  if (i < 0) throw new Error(`No Status line "${label}"`);
  lines[i] = `- ${label}: ${value}`;
} else if (cmd === 'add') {
  const [name, ...add] = args;
  const { start, end } = bounds(name);
  let last = end - 1;
  while (last > start && lines[last].trim() === '') last -= 1;
  const body = lines.slice(start + 1, last + 1).filter((l) => l.trim() !== '');
  if (body.length === 1 && body[0].trim() === 'none') lines.splice(start + 1, end - start - 1, '', ...add, '');
  else if (body.length && body[body.length - 1].trim() === '- none' ) lines.splice(last, 1, ...add);
  else lines.splice(last + 1, 0, ...add);
} else if (cmd === 'set') {
  const [name, file] = args;
  const body = readFileSync(file === '-' || !file ? 0 : file, 'utf8').replace(/\s+$/, '');
  const { start, end } = bounds(name);
  lines.splice(start + 1, end - start - 1, '', ...body.split('\n'), '');
} else if (cmd === 'row') {
  const [unit, column, value] = args;
  const { start, end } = bounds('Units');
  const cells = (l) => l.trim().replace(/^\|/, '').replace(/\|$/, '').split('|').map((c) => c.trim());
  const h = lines.findIndex((l, n) => n > start && n < end && l.trim().startsWith('| Unit'));
  const head = cells(lines[h]);
  const c = head.indexOf(column);
  if (c < 0) throw new Error(`No column "${column}" in the Units table`);
  const r = lines.findIndex((l, n) => n > h && n < end && cells(l)[0] === `\`${unit}\``);
  if (r < 0) throw new Error(`No unit "${unit}" in the Units table`);
  const row = cells(lines[r]);
  row[c] = value;
  lines[r] = `| ${row.join(' | ')} |`;
} else {
  console.error('Use: node tools/note.mjs status|add|set|row ...');
  process.exit(2);
}
writeFileSync(PROGRESS, lines.join('\n'));
