// Which built chunk is program and which is data (npm run hostcheck). The code
// limit `perf.codeKb` counts the program, compressed (kit/05-ARCHITECTURE.md:
// "the code at most 600 kB compressed"); a data module (the place list, the
// states, a place's days) counts toward `perf.firstPaintMb` and `perf.loadedMb`.
//
// THE RULE. A .js chunk is data when it imports nothing and runs nothing: its
// whole text is declarations of literals (objects, arrays, strings, numbers,
// `JSON.parse` of a literal string, a literal string split into a list, and
// `new URL(<literal>, import.meta.url)`, the address of a data file beside it)
// and its exports. One import, function,
// class, `new`, or any call but `JSON.parse` makes it program. A chunk that
// cannot be parsed is program. The style sheet is program.
import { parseAst } from 'rolldown/parseAst';

const RUNS = new Set(['ImportDeclaration', 'ImportExpression', 'FunctionDeclaration', 'FunctionExpression', 'ArrowFunctionExpression', 'ClassDeclaration', 'ClassExpression',
  'NewExpression', 'TaggedTemplateExpression', 'AssignmentExpression', 'UpdateExpression', 'AwaitExpression', 'YieldExpression',
  'IfStatement', 'ForStatement', 'ForInStatement', 'ForOfStatement', 'WhileStatement', 'DoWhileStatement', 'TryStatement', 'ThrowStatement', 'SwitchStatement']);
const TOP = new Set(['VariableDeclaration', 'ExportNamedDeclaration', 'ExportDefaultDeclaration', 'EmptyStatement']);

const jsonParse = (node) => node.callee?.type === 'MemberExpression' && node.callee.object?.name === 'JSON' && node.callee.property?.name === 'parse'
  && node.arguments.length === 1 && (node.arguments[0].type === 'Literal' || (node.arguments[0].type === 'TemplateLiteral' && node.arguments[0].expressions.length === 0));

// `"a,b,c".split(",")`: how the build writes a long list of strings.
const plain = (node) => node && (node.type === 'Literal' || (node.type === 'TemplateLiteral' && node.expressions.length === 0));
const splitList = (node) => node.callee?.type === 'MemberExpression' && node.callee.property?.name === 'split' && plain(node.callee.object) && node.arguments.length === 1 && plain(node.arguments[0]);
// `new URL(`<file>`, import.meta.url)`: the address of a data file beside the chunk (a picture of a recorded field).
const addressOfFile = (node) => node.callee?.name === 'URL' && node.arguments.length === 2 && (node.arguments[0].type === 'Literal' || (node.arguments[0].type === 'TemplateLiteral' && node.arguments[0].expressions.length === 0))
  && node.arguments[1].type === 'MemberExpression' && node.arguments[1].object?.type === 'MetaProperty' && node.arguments[1].property?.name === 'url';

/** True when the chunk's text is declarations of literals and exports and nothing else. */
export function isData(source) {
  let ast;
  try {
    ast = parseAst(source, { lang: 'js' });
  } catch {
    return false;
  }
  if (ast.body.length === 0 || !ast.body.every((node) => TOP.has(node.type))) return false;
  if (ast.body.some((node) => node.type === 'ExportNamedDeclaration' && node.source)) return false;
  const stack = [...ast.body];
  while (stack.length > 0) {
    const node = stack.pop();
    if (node.type === 'NewExpression' && addressOfFile(node)) continue;
    if (RUNS.has(node.type)) return false;
    if (node.type === 'CallExpression' && !jsonParse(node) && !splitList(node)) return false;
    if (node.type === 'TemplateLiteral' && node.expressions.length > 0) return false;
    for (const key of Object.keys(node)) {
      const value = node[key];
      if (Array.isArray(value)) {
        for (const one of value) if (one && typeof one.type === 'string') stack.push(one);
      } else if (value && typeof value.type === 'string') stack.push(value);
    }
  }
  return true;
}
