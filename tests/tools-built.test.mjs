// What a built text must never hold (tools/lib/built.mjs; fault 122): a text with each mark fails, a clean text
// passes, and `npm run build` states its own mode and reads the same rule.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { parseAst } from 'rolldown/parseAst';
import { ROOT } from '../tools/lib/facts.mjs';
import { DEV_MARKS, devMarkCounts, devMarksIn, devProblems } from '../tools/lib/built.mjs';

const CLEAN = 'const a=jsx("div",{children:"Now"});const b="./assets/index.js";const c="https://example.org/tmp";const d="home/ and tmp/ and /home and /tmp alone";';

test('built text: a clean text holds no mark', () => {
  assert.deepEqual(devMarksIn(CLEAN), []);
  assert.deepEqual(devProblems('assets/index.js', CLEAN), []);
  assert.deepEqual(devMarkCounts(CLEAN), { jsxDEV: 0, react_stack_bottom_frame: 0, '/home/': 0, '/tmp/': 0 });
});

test('built text: each mark alone fails, by its own name', () => {
  const marked = {
    jsxDEV: `${CLEAN}jsxDEV("div",{},void 0,false,{fileName:"x",lineNumber:1,columnNumber:1},this);`,
    react_stack_bottom_frame: `${CLEAN}var f={react_stack_bottom_frame:function(){}};`,
    '/home/': `${CLEAN}var g="/home/user/workspace/Weather-App/src/app/main.tsx";`,
    '/tmp/': `${CLEAN}var h="/tmp/build-1/src/app/main.tsx";`,
  };
  assert.deepEqual(Object.keys(marked), DEV_MARKS.map((mark) => mark.name));
  for (const [name, text] of Object.entries(marked)) {
    assert.deepEqual(devMarksIn(text), [name], name);
    const problems = devProblems('assets/index-abc.js', text);
    assert.equal(problems.length, 1, name);
    assert.ok(problems[0].startsWith('assets/index-abc.js '), problems[0]);
    assert.equal(devMarkCounts(text)[name], 1, name);
  }
  assert.deepEqual(devMarksIn(Object.values(marked).join('')), DEV_MARKS.map((mark) => mark.name));
});

test('built text: the folder marks ask for a path after the folder, not the bare word', () => {
  assert.deepEqual(devMarksIn('"/home/" + name'), []);
  assert.deepEqual(devMarksIn('"/tmp/" + name'), []);
  assert.deepEqual(devMarksIn('"/home/user"'), ['/home/']);
  assert.deepEqual(devMarksIn('"/tmp/x"'), ['/tmp/']);
});

test('npm run build: states the production mode just before it builds, and fails on a mark in any built .js', () => {
  const text = readFileSync(join(ROOT, 'tools/build.mjs'), 'utf8');
  const sets = text.indexOf("process.env.NODE_ENV = 'production';");
  const buildIndex = text.indexOf('await build({');
  assert.ok(sets > -1 && buildIndex > sets, 'NODE_ENV is set to production before build()');
  const { body } = parseAst(text);
  const flags = body.filter(node => node.type === 'VariableDeclaration' && node.kind === 'const')
    .flatMap(node => node.declarations).filter(node => node.id.name === 'privatePreview');
  assert.equal(flags.length, 1, 'one top-level private preview flag');
  const flag = flags[0].init;
  assert.equal(flag.type, 'CallExpression');
  assert.equal(text.slice(flag.callee.start, flag.callee.end), 'process.argv.includes');
  assert.deepEqual(flag.arguments.map(arg => arg.value), ['--private']);

  const builds = body.filter(node => node.type === 'ExpressionStatement' &&
    node.expression.type === 'AwaitExpression' && node.expression.argument.type === 'CallExpression' &&
    node.expression.argument.callee.name === 'build');
  assert.equal(builds.length, 1, 'exactly one awaited build()');
  const [options] = builds[0].expression.argument.arguments;
  assert.equal(options.type, 'ObjectExpression');
  const modes = options.properties.filter(prop => !prop.computed && prop.key?.name === 'mode');
  assert.equal(modes.length, 1, 'one explicit build mode');
  const mode = modes[0].value;
  assert.equal(mode.type, 'ConditionalExpression');
  assert.equal(mode.test.name, 'privatePreview');
  assert.equal(mode.consequent.value, 'private');
  assert.equal(mode.alternate.value, 'production', 'production is the default');
  // No dev server is begun between the two.
  assert.ok(!/loadSource|createServer/.test(text.slice(sets, buildIndex)));
  assert.ok(text.includes("devProblems(name, text)"), 'the check of what was made reads the rule');
});
