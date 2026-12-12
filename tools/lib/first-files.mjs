// The files a visitor's browser asks for BEFORE the program has run a line: those the built index.html names itself,
// as a script, a style sheet or a module to preload. A chunk the program fetches later (an `import()` at a door, the
// data chunks) is not among them. tools/hostcheck.mjs prints their compressed size beside perf.codeKb's sum, as
// information only (decision D531): the sum is every program file, so a door made lazy does not lower it, but it
// does lower this.

/** The paths, relative to the folder, that `html` names as a script, a style sheet or a preloaded module; each once. */
export function firstFilesOf(html) {
  const out = [];
  const add = (path) => {
    if (!path || /^(?:[a-z]+:)?\/\//i.test(path) || path.startsWith('data:')) return;
    const clean = path.replace(/[?#].*$/, '').replace(/^\.?\//, '');
    if (clean && !out.includes(clean)) out.push(clean);
  };
  const attr = (tag, name) => { const m = new RegExp(`\\s${name}\\s*=\\s*(?:"([^"]*)"|'([^']*)'|([^\\s>]+))`, 'i').exec(tag); return m ? (m[1] ?? m[2] ?? m[3]) : null; };
  for (const [tag] of html.matchAll(/<script\b[^>]*>/gi)) add(attr(tag, 'src'));
  for (const [tag] of html.matchAll(/<link\b[^>]*>/gi)) {
    const rel = (attr(tag, 'rel') ?? '').toLowerCase().split(/\s+/);
    if (rel.includes('stylesheet') || rel.includes('modulepreload')) add(attr(tag, 'href'));
  }
  return out;
}
