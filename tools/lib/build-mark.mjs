// THE BUILD'S MARK (the lead's order of Dec 8, 2026, 9:12 AM MT): which build a page was SERVED, written beside a still, so
// that a still of one build is never read as another's. No byte of the page: everything here is read by the tool.
//
//   - the dist's folder (tools/lib/browser.mjs `DIST`: dist/, or the folder WEATHER_DIST names);
//   - index.html and every script AS THE PAGE RECEIVED THEM: the sha256 and the length of each response's own bytes, and
//     whether the folder still holds those bytes when the mark is made (a dist built again under a run shows here);
//   - the page's own words of its build, baked in at build: `codeHash` and `configHash` (vite.config.ts);
//   - the tree's commit, ONLY where the folder says it: the dist's parent is a git tree's top, the tree's files as they
//     stand hash to the page's `codeHash` and `configHash` (`treeCodeHash`, vite.config.ts's own sum), and those files are
//     clean against HEAD. Then the build is that commit's code and config. Otherwise the head is given as the tree's, the
//     commit is null, and `why` says which of the three failed. public/ and data/ are in no hash: the commit is not proved for them;
//   - within one run (one process): whether this page's index.html and code hash are the first page's (`sameAsFirst`).
//
// A tool that is served no build and reads the tree's own files (tools/framing.mjs) says the tree's mark (`treeMark`).
// `labelOf(mark)` is the mark in a few words for a sheet's label.
// `whole` is true where nothing above is missing or odd; `faults` says each thing that is, in words.
// A seat reads a mark with `npm run build-mark -- <the still's json> [--dist <folder>]` (tools/build-mark.mjs).
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, realpathSync, statSync } from 'node:fs';
import { dirname, join, normalize } from 'node:path';

export const sha256 = (data) => createHash('sha256').update(data).digest('hex');

/** The files under a folder, each folder's names sorted, as vite.config.ts lists them. */
function filesUnder(folder) {
  return readdirSync(folder).sort().flatMap((name) => {
    const path = join(folder, name);
    return statSync(path).isDirectory() ? filesUnder(path) : [path];
  });
}

/** The files vite.config.ts's code hash is made of, as paths from the tree's top, and the config's. */
export const CODE_FILES = ['src', 'parts/PARTS.json', 'package.json', 'index.html'];
export const CONFIG_FILE = 'config/showcase.json';

/**
 * A tree's code hash as its files stand: vite.config.ts's own sum (`codeHash`, baked into the page as `__CODE_HASH__`): every
 * file under src/, then parts/PARTS.json, package.json and index.html, each by its path from the top (a leading slash) and its
 * bytes. Null where one of them is missing. tests/tools-build-mark.test.mjs holds this list to vite.config.ts's own line.
 */
export function treeCodeHash(root) {
  const [src, ...rest] = CODE_FILES.map((name) => join(root, name));
  if (!existsSync(src) || rest.some((file) => !existsSync(file))) return null;
  const hash = createHash('sha256');
  for (const file of [...filesUnder(src), ...rest]) hash.update(file.slice(root.length).replace(/\\/g, '/')).update(readFileSync(file));
  return hash.digest('hex');
}

const git = (folder, ...words) => {
  try { return execFileSync('git', ['-C', folder, ...words], { encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'] }).trim(); } catch { return null; }
};

/** A git tree's own facts where `folder` is its top: its head, its code and config hashes as its files stand, and how many of those files are not as HEAD has them. Null where it is not a tree's top. */
function treeFacts(folder, also = []) {
  const top = git(folder, 'rev-parse', '--show-toplevel');
  if (top === null || realpathSync(top) !== realpathSync(folder)) return null;
  const head = git(folder, 'rev-parse', 'HEAD');
  const status = git(folder, 'status', '--porcelain', '--', ...CODE_FILES, CONFIG_FILE, ...also);
  const statusLines = status === null ? null : status.split('\n').filter(Boolean).length;
  const codeHash = treeCodeHash(folder);
  const configHash = existsSync(join(folder, CONFIG_FILE)) ? sha256(readFileSync(join(folder, CONFIG_FILE))) : null;
  return { folder, head, statusLines, codeHash, configHash };
}

/** Why a tree's head is not said as the commit of what was read from its files; none where it may be said. */
function notClean(facts, also = []) {
  const why = [];
  if (facts.head === null) why.push('the tree has no head');
  if (facts.statusLines === null) why.push("the tree's status could not be read");
  else if (facts.statusLines > 0) why.push(`${facts.statusLines} of the tree's ${also.length ? `code, config and ${also.join(', ')}` : 'code and config'} files are not as HEAD has them (git status)`);
  return why;
}

/**
 * What the dist's folder says of its tree. Null where its parent is not a git tree's top. `commit` is the head only where the
 * build is proved to be its code and config (`page`: the page's own `{ code, config }` hashes); else null, and `why` says why.
 */
export function treeOf(dist, page) {
  const facts = treeFacts(dirname(dist));
  if (facts === null) return null;
  const why = [];
  if (!page?.code) why.push('the page gave no code hash');
  else if (facts.codeHash !== page.code) why.push(`the tree's code as it stands hashes to ${String(facts.codeHash).slice(0, 12)}, the page's build to ${page.code.slice(0, 12)}: the dist was not built from these files`);
  if (page?.config && facts.configHash !== page.config) why.push(`the tree's config hashes to ${String(facts.configHash).slice(0, 12)}, the page's build to ${page.config.slice(0, 12)}`);
  why.unshift(...notClean(facts).filter((words) => /no head/.test(words)));
  why.push(...notClean(facts).filter((words) => !/no head/.test(words)));
  return { ...facts, commit: why.length === 0 ? facts.head : null, why: why.length === 0 ? null : why.join('; ') };
}

/**
 * The mark of a tool that is served NO build and reads the tree's own files (tools/framing.mjs stages from src/ and the
 * config through Vite): the tree's code and config hashes as its files stand, and its head as the commit only where those
 * files are clean against HEAD. `also` names more of the tree that the tool's figures come from (framing: `tools`, its own
 * lines); they are not in the hashes, and a change in them withholds the commit. `staged: true` tells it from a page's mark;
 * `dist` and `index` are null.
 */
export function treeMark(root, also = []) {
  const facts = treeFacts(root, also);
  const why = facts === null ? ["the folder is not a git tree's top"] : notClean(facts, also);
  const codeHash = facts?.codeHash ?? treeCodeHash(root);
  const configHash = facts?.configHash ?? (existsSync(join(root, CONFIG_FILE)) ? sha256(readFileSync(join(root, CONFIG_FILE))) : null);
  const faults = codeHash === null ? ["the tree's code files are not all there"] : [];
  return {
    staged: true, dist: null, index: null, scripts: [], codeHash, configHash,
    tree: facts === null ? null : { ...facts, commit: why.length === 0 ? facts.head : null, why: why.length === 0 ? null : why.join('; ') },
    commit: facts !== null && why.length === 0 ? facts.head : null, sameAsFirst: null, whole: faults.length === 0, faults,
  };
}

/** The first page's mark of this run (this process), to say a later page was served another build. */
let first = null;

/**
 * Begins the reading on a fresh page, before it goes anywhere: keeps every response of the page's own address that is a
 * document or a script. Nothing is read from the browser until `mark()` is asked, so a tool that asks no mark is as it was.
 */
export function watchBuild(page, origin, dist) {
  const kept = [];
  page.on('response', (response) => {
    const type = response.request().resourceType();
    if ((type === 'document' || type === 'script') && response.url().startsWith(origin)) kept.push({ type, response });
  });
  /** The mark of the build this page was served. `info`: the page's own `window.drawn.info()`, or nothing. */
  return async function mark(info = null) {
    const faults = [];
    const inFolder = (path) => {
      const file = join(dist, normalize(path));
      return file.startsWith(dist) && existsSync(file) && statSync(file).isFile() ? sha256(readFileSync(file)) : null;
    };
    // What the page received does not change: each response's bytes are read from the browser and hashed once, at the first
    // mark that asks. What the folder holds is read again at every mark.
    const received = (one) => {
      one.received ??= one.response.body().then((body) => ({ sha256: sha256(body), bytes: body.length }), (error) => ({ notRead: String(error).split('\n')[0].slice(0, 200) }));
      return one.received;
    };
    const read = async (one) => {
      const path = decodeURIComponent(new URL(one.response.url()).pathname);
      const got = await received(one);
      if (got.notRead) return { path, sha256: null, bytes: null, inFolder: null, notRead: got.notRead };
      // The server gives the app for every path that is not a file (the host's own way): a document is index.html.
      const held = one.type === 'document' ? inFolder('index.html') : inFolder(path);
      return { path, sha256: got.sha256, bytes: got.bytes, inFolder: held === got.sha256 };
    };
    const documents = [], scripts = [];
    for (const one of [...kept]) (one.type === 'document' ? documents : scripts).push(await read(one));
    const index = documents[0] ?? null;
    if (!index) faults.push('the page received no document from the build');
    if (documents.length > 1 && documents.some((one) => one.sha256 !== index.sha256)) faults.push(`the page received ${documents.length} documents and they are not one: ${documents.map((one) => String(one.sha256).slice(0, 12)).join(', ')}`);
    if (scripts.length === 0) faults.push('the page received no script from the build');
    for (const one of [...documents, ...scripts]) {
      if (one.notRead) faults.push(`${one.path} was received and its bytes could not be read: ${one.notRead}`);
      else if (!one.inFolder) faults.push(`${one.path} as the page received it (${one.sha256.slice(0, 12)}) is not what the folder holds now: the dist changed under the run`);
    }
    const page = { code: info?.hashes?.code ?? null, config: info?.hashes?.config ?? null };
    if (!page.code) faults.push("the page's own code hash was not given (window.drawn.info().hashes.code)");
    const tree = treeOf(dist, page);
    let sameAsFirst = null;
    if (index && index.sha256) {
      if (first === null) first = { index: index.sha256, code: page.code };
      sameAsFirst = first.index === index.sha256 && first.code === page.code;
      if (!sameAsFirst) faults.push(`this page was served another build than the first page of this run: index.html ${index.sha256.slice(0, 12)} against ${first.index.slice(0, 12)}, code ${String(page.code).slice(0, 12)} against ${String(first.code).slice(0, 12)}`);
    }
    return {
      dist,
      index: index ? { sha256: index.sha256, bytes: index.bytes, inFolder: index.inFolder } : null,
      scripts: scripts.map(({ path, sha256: sum, bytes, inFolder: held }) => ({ path, sha256: sum, bytes, inFolder: held })),
      codeHash: page.code,
      configHash: page.config,
      tree,
      commit: tree?.commit ?? null,
      sameAsFirst,
      whole: faults.length === 0,
      faults,
    };
  };
}

/**
 * Ends a run by a mark that is not whole: a page served another build than the first page of its run, or bytes the folder no
 * longer holds, is no proof of a build (the lead's word of Dec 8, 2026, 9:17 AM MT: it must fail its run loudly, not only record it).
 */
export function mustBeWhole(mark) {
  if (!mark.whole) throw new Error(`The build's mark is not whole: ${mark.faults.join(' | ')}. Build: ${mark.dist}`);
  return mark;
}

/** A folder's own mark by reading, with no browser: its index.html's hash and the scripts index.html names, and its tree's head. */
export function folderMark(dist) {
  const file = join(dist, 'index.html');
  if (!existsSync(file)) return null;
  const html = readFileSync(file);
  const named = [...html.toString('utf8').matchAll(/<script[^>]*\ssrc="([^"]+)"/g)].map((found) => found[1].replace(/^\.?\//, '/'));
  const scripts = named.map((path) => { const at = join(dist, normalize(path)); return { path, sha256: existsSync(at) ? sha256(readFileSync(at)) : null }; });
  const tree = treeOf(dist, null);
  return { dist, index: { sha256: sha256(html), bytes: html.length }, scripts, tree: tree ? { folder: tree.folder, head: tree.head, statusLines: tree.statusLines, codeHash: tree.codeHash, configHash: tree.configHash } : null };
}

/** A mark in a few words, for a sheet's label: the code hash and the commit, and NOT WHOLE where it is not. */
export function labelOf(mark) {
  if (!mark) return 'no build\'s mark';
  return `code ${String(mark.codeHash).slice(0, 12)}, ${mark.commit ? `commit ${mark.commit.slice(0, 8)}` : 'no commit said'}${mark.whole ? '' : ', NOT WHOLE'}`;
}

/** One line of a mark, for a tool's own print. */
export function markLine(mark) {
  if (mark.staged) return `staged from the tree's own files, no build served: code ${String(mark.codeHash).slice(0, 12)}, config ${String(mark.configHash).slice(0, 12)}, of ${mark.tree?.folder ?? 'a folder that is no git tree'}; ${mark.commit ? `commit ${mark.commit.slice(0, 8)}` : `no commit said (${mark.tree ? mark.tree.why : "the folder is not a git tree's top"})`}${mark.whole ? '' : `; NOT WHOLE: ${mark.faults.join(' | ')}`}`;
  const commit = mark.commit ? `commit ${mark.commit.slice(0, 8)}` : `no commit said (${mark.tree ? mark.tree.why : "the folder's parent is not a git tree's top"})`;
  return `build: index.html ${mark.index ? `${mark.index.sha256.slice(0, 16)} (${mark.index.bytes} B as received)` : 'not received'}, ${mark.scripts.length} scripts, code ${String(mark.codeHash).slice(0, 12)}, of ${mark.dist}; ${commit}${mark.whole ? '' : `; NOT WHOLE: ${mark.faults.join(' | ')}`}`;
}
