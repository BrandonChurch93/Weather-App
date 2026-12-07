// The compile read: what WebGL said of every program a page linked.
//
// A shader that does not compile throws nothing: the driver keeps its words in an info log, the program draws
// nothing, the build ends 0 and a page's `errors` (uncaught errors only) stays empty. So the read asks the driver.
// LINK_HOOK is a script for a page, run before any of the page's own (`openCapture` adds it to every capture; any
// other page takes it by `context.addInitScript(LINK_HOOK)`). It wraps `linkProgram` of both WebGL contexts and,
// after each link, reads COMPILE_STATUS and the info log of every attached shader, LINK_STATUS and the program's
// info log. It changes no state of the context and no file of the app. A failed program is kept in the page's
// list and is thrown as an uncaught error of the page (in a microtask, so the app's own call goes on as it would),
// which is how it reaches the `errors` list every tool and test already fails on. A link on a lost context is
// counted and not failed. `readLinks(page)` gives the list: { programs, lost, texts, bad }.
//
// Its limit: it knows only the programs the page linked up to the moment it is read, at the one size, address and
// frame the page was given; and a context made in a worker is not seen (the app makes none).
//
// After the rain's lab file of Dec 7, 2026 (lab/glass/compile.scratch.mjs). Other than that file: WebGL 1 is
// wrapped as well; each program's name (`#define SHADER_NAME`) and a hash of its two texts are kept, so a set of
// pages can be counted; a lost context is told apart; the failure is thrown into the page's errors.

/** The driver's words, as they are quoted: the first characters, on one line. */
export const MOST_LOG_CHARS = 400;

/** The hook as a script. `raise: false` keeps the list only (a page whose own proof counts its errors). */
export function linkHook({ raise = true } = {}) {
  return `(() => {
  if (window.__links) return;
  const MOST = ${MOST_LOG_CHARS};
  const RAISE = ${raise ? 'true' : 'false'};
  const found = { programs: 0, lost: 0, texts: [], bad: [] };
  Object.defineProperty(window, '__links', { value: found });
  const hash = (text) => { let h = 5381; for (let i = 0; i < text.length; i += 1) h = ((h << 5) + h + text.charCodeAt(i)) >>> 0; return h.toString(16).padStart(8, '0'); };
  const nameOf = (text) => { const hit = /#define SHADER_NAME ([^\\n]+)/.exec(text); return hit ? hit[1].trim() : ''; };
  const short = (text) => String(text || '').replace(/\\0/g, '').replace(/\\s+/g, ' ').trim().slice(0, MOST);
  const wrap = (Context) => {
    if (typeof Context !== 'function') return;
    const link = Context.prototype.linkProgram;
    Context.prototype.linkProgram = function linkProgram(program) {
      link.call(this, program);
      let failed = null;
      try {
        if (this.isContextLost()) { found.lost += 1; return; }
        found.programs += 1;
        const shaders = (this.getAttachedShaders(program) || []).map((shader) => {
          const source = this.getShaderSource(shader) || '';
          return {
            stage: this.getShaderParameter(shader, this.SHADER_TYPE) === this.VERTEX_SHADER ? 'vertex' : 'fragment',
            name: nameOf(source), text: hash(source), chars: source.length,
            compiled: this.getShaderParameter(shader, this.COMPILE_STATUS) === true,
            log: short(this.getShaderInfoLog(shader)),
          };
        });
        const linked = this.getProgramParameter(program, this.LINK_STATUS) === true;
        const name = (shaders.find((shader) => shader.name) || { name: '' }).name;
        const key = shaders.map((shader) => shader.stage + ':' + shader.text).sort().join(' ');
        if (!found.texts.some((one) => one.key === key)) found.texts.push({ key, name });
        if (!linked || shaders.some((shader) => !shader.compiled)) {
          failed = { program: found.programs, name, linked, log: short(this.getProgramInfoLog(program)), shaders: shaders.map((shader) => ({ stage: shader.stage, text: shader.text, chars: shader.chars, compiled: shader.compiled, log: shader.log })) };
        }
      } catch (error) {
        failed = { program: found.programs, name: '', linked: false, log: short('the read itself threw: ' + String(error)), shaders: [] };
      }
      if (!failed) return;
      const stages = failed.shaders.filter((shader) => !shader.compiled).map((shader) => 'the ' + shader.stage + ' shader did not compile: ' + (shader.log || 'no words from the driver'));
      if (stages.length === 0) stages.push('it did not link: ' + (failed.log || 'no words from the driver'));
      failed.words = 'shader: program ' + failed.program + ' of this page' + (failed.name ? ' (' + failed.name + ')' : '') + ', ' + stages.join('; ');
      found.bad.push(failed);
      if (RAISE) queueMicrotask(() => { throw new Error(failed.words); });
    };
  };
  wrap(window.WebGL2RenderingContext);
  wrap(window.WebGLRenderingContext);
})();`;
}

/** The hook every capture carries. */
export const LINK_HOOK = linkHook();

/** What the hook found on a page so far; null where the page never ran the hook. */
export async function readLinks(page) {
  return page.evaluate(() => (window.__links ? JSON.parse(JSON.stringify(window.__links)) : null));
}
