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
// counted and not failed. `readLinks(page)` gives the list: { programs, read, gone, lost, texts, bad }.
// A live page and the recorder take LATE_LINK_HOOK, which asks the driver nothing until `readLinks` (see `linkHook`).
//
// Its limit: it knows only the programs the page linked up to the moment it is read, at the one size, address and
// frame the page was given; and a context made in a worker is not seen (the app makes none).
//
// After the rain's lab file of Dec 7, 2026 (lab/glass/compile.scratch.mjs). Other than that file: WebGL 1 is
// wrapped as well; each program's name (`#define SHADER_NAME`) and a hash of its two texts are kept, so a set of
// pages can be counted; a lost context is told apart; the failure is thrown into the page's errors; the driver's
// words are cut to their first 400 characters on one line; there is a late form; and "no program at all" is not a
// failure here (a page with no canvas is a page too): tools/compile.mjs keeps that rule.

/** The driver's words, as they are quoted: the first characters, on one line. */
export const MOST_LOG_CHARS = 400;

/**
 * The hook as a script.
 * `raise: false` keeps the list only (a page whose own proof counts its errors).
 * `late: true` asks the driver nothing while the page draws: at a link it only notes the program, and every status
 * is read when `readLinks(page)` asks, at the proof's end. For a live page and the recorder: three.js with
 * KHR_parallel_shader_compile lets the driver compile beside the page, and a status asked at the link makes the
 * page wait there, which can move a live page's start time and what its doors count. A program the page deleted
 * before the read is counted as gone, not failed. The late form throws nothing: the proof reads `bad` itself.
 */
export function linkHook({ raise = true, late = false } = {}) {
  return `(() => {
  if (window.__links) return;
  const MOST = ${MOST_LOG_CHARS};
  const RAISE = ${raise && !late ? 'true' : 'false'};
  const LATE = ${late ? 'true' : 'false'};
  const found = { programs: 0, read: 0, gone: 0, lost: 0, texts: [], bad: [] };
  const waiting = [];
  const hash = (text) => { let h = 5381; for (let i = 0; i < text.length; i += 1) h = ((h << 5) + h + text.charCodeAt(i)) >>> 0; return h.toString(16).padStart(8, '0'); };
  const nameOf = (text) => { const hit = /#define SHADER_NAME ([^\\n]+)/.exec(text); return hit ? hit[1].trim() : ''; };
  const short = (text) => String(text || '').replace(/\\0/g, '').replace(/\\s+/g, ' ').trim().slice(0, MOST);
  // What the driver says of one program: null where it compiled and linked, else the failure.
  const ask = (gl, program, number) => {
    let failed = null;
    try {
      const shaders = (gl.getAttachedShaders(program) || []).map((shader) => {
        const source = gl.getShaderSource(shader) || '';
        return {
          stage: gl.getShaderParameter(shader, gl.SHADER_TYPE) === gl.VERTEX_SHADER ? 'vertex' : 'fragment',
          name: nameOf(source), text: hash(source), chars: source.length,
          compiled: gl.getShaderParameter(shader, gl.COMPILE_STATUS) === true,
          log: short(gl.getShaderInfoLog(shader)),
        };
      });
      const linked = gl.getProgramParameter(program, gl.LINK_STATUS) === true;
      const name = (shaders.find((shader) => shader.name) || { name: '' }).name;
      const key = shaders.map((shader) => shader.stage + ':' + shader.text).sort().join(' ');
      if (!found.texts.some((one) => one.key === key)) found.texts.push({ key, name });
      if (!linked || shaders.some((shader) => !shader.compiled)) {
        failed = { program: number, name, linked, log: short(gl.getProgramInfoLog(program)), shaders: shaders.map((shader) => ({ stage: shader.stage, text: shader.text, chars: shader.chars, compiled: shader.compiled, log: shader.log })) };
      }
    } catch (error) {
      failed = { program: number, name: '', linked: false, log: short('the read itself threw: ' + String(error)), shaders: [] };
    }
    found.read += 1;
    if (!failed) return null;
    const stages = failed.shaders.filter((shader) => !shader.compiled).map((shader) => 'the ' + shader.stage + ' shader did not compile: ' + (shader.log || 'no words from the driver'));
    if (stages.length === 0) stages.push('it did not link: ' + (failed.log || 'no words from the driver'));
    failed.words = 'shader: program ' + failed.program + ' of this page' + (failed.name ? ' (' + failed.name + ')' : '') + ', ' + stages.join('; ');
    found.bad.push(failed);
    return failed;
  };
  // The late form's read, at the proof's end: every program noted and not yet asked.
  const read = () => {
    for (const one of waiting.splice(0)) {
      if (one.gl.isContextLost()) { found.programs -= 1; found.lost += 1; continue; }
      if (!one.gl.isProgram(one.program)) { found.gone += 1; continue; }
      ask(one.gl, one.program, one.number);
    }
    return found;
  };
  Object.defineProperty(window, '__links', { value: found });
  Object.defineProperty(found, 'readNow', { value: read });
  const wrap = (Context) => {
    if (typeof Context !== 'function') return;
    const link = Context.prototype.linkProgram;
    Context.prototype.linkProgram = function linkProgram(program) {
      link.call(this, program);
      if (LATE) { found.programs += 1; waiting.push({ gl: this, program, number: found.programs }); return; }
      if (this.isContextLost()) { found.lost += 1; return; }
      found.programs += 1;
      const failed = ask(this, program, found.programs);
      if (failed && RAISE) queueMicrotask(() => { throw new Error(failed.words); });
    };
  };
  wrap(window.WebGL2RenderingContext);
  wrap(window.WebGLRenderingContext);
})();`;
}

/** The hook every capture carries. */
export const LINK_HOOK = linkHook();

/** The hook of a live page and of the recorder: nothing asked of the driver until `readLinks`. */
export const LATE_LINK_HOOK = linkHook({ late: true });

/**
 * What the hook found on a page so far: { programs, read, gone, lost, texts, bad }; null where the page never ran
 * the hook. `programs` were linked, `read` of them were asked, `gone` were deleted by the page before the late read,
 * `lost` were linked on a lost context. On a page with the late hook this is the read itself.
 */
export async function readLinks(page) {
  return page.evaluate(() => (window.__links ? JSON.parse(JSON.stringify(window.__links.readNow())) : null));
}

/** A proof's last line of it: `programs: N read, M gone, K failed`, with the lost where there are any. */
export function linksLine(links) {
  if (!links) return 'programs: the page did not take the hook';
  return `programs: ${links.read} read, ${links.gone} gone, ${links.bad.length} failed${links.lost > 0 ? `, ${links.lost} linked on a lost context` : ''}`;
}

/** The failed programs of a read as a proof's fails: the driver's words, one a program. A red is a failed program alone. */
export const linksFails = (links) => (links ? links.bad.map((bad) => bad.words) : []);
