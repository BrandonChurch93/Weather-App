// The first files (tools/lib/first-files.mjs, decision D531): what the built index.html names itself. hostcheck prints
// their compressed size as information beside perf.codeKb's sum.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { firstFilesOf } from '../tools/lib/first-files.mjs';

test('first files: the script, the style sheet and the preloaded modules index.html names, each once, in the order named', () => {
  const html = `<!doctype html><html><head>
    <link rel="icon" href="./favicon.png">
    <script type="module" crossorigin src="./assets/index-AAAA.js"></script>
    <link rel="modulepreload" crossorigin href="./assets/three-BBBB.js">
    <link rel="stylesheet" crossorigin href="./assets/index-CCCC.css">
    <link rel="modulepreload" href='./assets/three-BBBB.js'>
    <link rel="preload" as="font" href="./assets/type.woff2">
    </head><body><script>window.x = 1</script></body></html>`;
  assert.deepEqual(firstFilesOf(html), ['assets/index-AAAA.js', 'assets/three-BBBB.js', 'assets/index-CCCC.css']);
});

test('first files: an address of another host, a data address and a query are not files of the folder', () => {
  const html = '<script src="https://example.com/a.js"></script><script src="//example.com/b.js"></script><script src=/assets/c.js?v=2></script><link rel=stylesheet href="data:text/css,a{}">';
  assert.deepEqual(firstFilesOf(html), ['assets/c.js']);
});

test('first files: a page that names none gives none', () => {
  assert.deepEqual(firstFilesOf('<html><body>no program</body></html>'), []);
});
