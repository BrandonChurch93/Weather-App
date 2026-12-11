// The script the compile read puts into a page to keep the shader texts the driver is handed (tools/compile.mjs),
// apart from the tool so that it is tested without a browser (tests/tools-compile-zeros.test.mjs).
import { leanZeros } from './lean.mjs';

/**
 * Runs in the page before any of its own, after the hook: keeps the text of every shader handed to the driver,
 * comments and all white space out, as `shaderPieces` cuts the text of src/ (`__shaderTexts`: a page opened for one
 * text waits on it), and the same text with every number written the build's leanest way before the white space
 * goes (`__shaderTextsZeroless`, by `leanZeros` of tools/lib/lean.mjs, the product's own number pass as a spelling):
 * the count of the shader texts of src/ searches there, with the same spelling on its own side, so a number is
 * found whether the build took its zeros or left them.
 */
export const KEEP_TEXTS = `(() => {
  const leanZeros = ${leanZeros.toString()};
  const kept = new Set();
  const zeroless = new Set();
  window.__shaderTexts = kept;
  window.__shaderTextsZeroless = zeroless;
  for (const Context of [window.WebGL2RenderingContext, window.WebGLRenderingContext]) {
    if (typeof Context !== 'function') continue;
    const source = Context.prototype.shaderSource;
    Context.prototype.shaderSource = function shaderSource(shader, text) {
      const plain = String(text).replace(/\\/\\*[\\s\\S]*?\\*\\//g, ' ').replace(/\\/\\/[^\\n]*/g, ' ');
      kept.add(plain.replace(/\\s+/g, ''));
      zeroless.add(leanZeros(plain).replace(/\\s+/g, ''));
      return source.call(this, shader, text);
    };
  }
})();`;
