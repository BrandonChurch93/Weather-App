import assert from 'node:assert/strict';
import { test } from 'node:test';
import { parseAst } from 'rolldown/parseAst';
import { leanWorkerText } from '../tools/lib/lean.mjs';

function tree(text) {
  return JSON.stringify(parseAst(text), (key, value) => key === 'start' || key === 'end' ? undefined : value);
}

function equivalent(input) {
  const result = leanWorkerText(input);
  assert.equal(tree(result.code), tree(input));
  assert.equal(result.saved, input.length - result.code.length);
  return result;
}

test('worker removes notes and excess gaps without changing the syntax tree', () => {
  const result = equivalent('// generation publication\n\n  const put = async ( key, value ) => {\n    await cache.put( key, value );\n  };\n');
  assert.ok(result.saved > 20);
  assert.doesNotMatch(result.code, /publication/);
});

test('worker retains punctuation and whitespace in strings, templates and regular expressions', () => {
  const code = '  const mime = " text / css ; charset = utf-8 ";\n  const page = \x60 a : b, ( c ) \x24{mime} = d \x60;\n  const pattern = /a = b[ ,:] +c/gi;\n';
  const { code: output } = equivalent(code);
  for (const literal of ['" text / css ; charset = utf-8 "', ' a : b, ( c ) ', ' = d ', '/a = b[ ,:] +c/gi']) assert.ok(output.includes(literal), literal);
});

test('worker preserves automatic semicolon insertion at return and prefix update boundaries', () => {
  const { code } = equivalent('function view(x) {\n  return\n  { value: x }\n}\nlet count = 1\nlet old = count\n++count\n');
  assert.match(code, /return\s*\n/);
  assert.match(code, /count\s*\n\+\+/);
});

test('worker never drops note-like content from a multiline literal', () => {
  const input = 'const diagnostic = \x60open\n  // data, not a note\n\n  close\x60;\n';
  const result = equivalent(input);
  assert.ok(result.code.includes('  // data, not a note\n\n  close'));
});

test('worker syntax errors fall back to the input with a reason', () => {
  const input = '  const broken = ( ;\n';
  const result = leanWorkerText(input);
  assert.equal(result.code, input);
  assert.equal(result.saved, 0);
  assert.ok(result.why);
});
