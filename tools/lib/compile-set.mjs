// The compile read's set and its judgement (tools/compile.mjs), apart from the browser so that both are tested.
//
// The set: the steps one capture of a size walks so that the page links every program the product can link.
// The judgement: what fails a run, and how the set is known to be whole (every shader text of src/ reached the
// driver on some page).

/**
 * The live pages, each on Showcase data (no call outside): a live page holds what a capture never makes (the three
 * levels' own programs, the opening's tint, the probe that picks the level where no word forces it).
 */
export const LIVE = [
  { name: 'live high', query: 'kind=thunderstorm&level=high', route: '' },
  { name: 'live medium', query: 'kind=thunderstorm&level=medium', route: '' },
  { name: 'live low', query: 'kind=thunderstorm&level=low', route: '' },
  // No word of a level: the probe that picks it runs.
  { name: 'live probe', query: 'kind=sunny', route: '' },
];

/**
 * The live pages opened once, at one size, in both sets: each waits for a text that only a live page links and
 * that is the same text on every size. `until`: how the text's piece starts (as `shaderPieces` cuts it);
 * `mostSeconds`: how long the page is given to link it, after which the page fails by its name.
 */
export const ONCE = [
  // The lay-up of a body marched small (src/world/vapour/body.ts, LIFT): a live page alone marches a body small, and
  // the one body a page draws is the mist round the crescent (`clear-night-mist`, src/scenes/clear_night). MEASURED
  // Dec 7, 2026, tree 33 at 363cba20: handed to the driver within 59 s of a fresh iPhone page.
  { name: 'live clear night', size: 'iphone', query: 'kind=clear_night', route: '', until: 'uniformsampler2DuBodyHalf', mostSeconds: 180 },
];

/**
 * The steps, in order. `address`: the app put there at the frame's motion time. `move`: the instant `beats` into
 * the move between two addresses (`lengthBeats`: the move's length, left out for the table's own). `cue`: an
 * event fired by name on the frame's bar, the address drawn `laterBars` after it.
 */
export function setOf(kinds) {
  return [
    ...kinds.map((kind) => ({ name: `kind ${kind}`, group: 'kinds', address: `/?kind=${kind}` })),
    ...['tonight', 'week', 'wind', 'humidity', 'pressure', 'sun', 'moon'].map((route) => ({ name: `screen ${route}`, group: 'screens', address: `/${route}` })),
    ...['rain', 'temperature', 'wind', 'cloud'].map((layer) => ({ name: `map ${layer}`, group: 'map', address: `/map?layer=${layer}&step=6` })),
    { name: 'storm', group: 'storm', address: '/storm' },
    { name: 'warning', group: 'storm', address: '/warning' },
    { name: 'places', group: 'places', address: '/places' },
    { name: 'places edit', group: 'places', address: '/places?edit=1' },
    { name: 'search', group: 'places', address: '/search?q=den' },
    { name: 'sources', group: 'places', address: '/sources' },
    { name: 'move now to map', group: 'moves', move: { from: '/', to: '/map', lengthBeats: 8 }, beats: 4 },
    { name: 'move places to a place', group: 'moves', move: { from: '/places', to: '/?place=seattle-wa', lengthBeats: 8 }, beats: 4 },
    // Reduced motion: the move is a fade of one beat, a mix of two held pictures (src/capture/still.ts).
    { name: 'fade now to map', group: 'moves', move: { from: '/', to: '/map', reducedMotion: true }, beats: 0.5 },
    // A diagnostic view is a word of the address (`setAddress` takes the view from it).
    { name: 'close view', group: 'views', address: '/?kind=rainbow&diag=closeup' },
    { name: 'raw view', group: 'views', address: '/?diag=raw' },
    // The strike's channel is linked when a strike fires: the cue fires one on the frame's bar.
    { name: 'strike', group: 'events', cue: { name: 'lightning.strike', lengthBeats: null }, laterBars: 0.02, address: '/?kind=thunderstorm' },
  ];
}

/**
 * The pixel ratio the capture walk is drawn at (the lead's ruling of Dec 8, 2026, 11:25 AM MT). The read asks the
 * driver what it said of each program and reads no pixel, and on the software card the pixels are what a step
 * costs; so the walk is drawn at 1, not at the size's own 2 or 3. The viewport is the size's own: the layout, the
 * level and the doors are as on the size. Proven by `sameLinked` on the whole set (`--same-as-full`).
 */
export const CAPTURE_PIXEL_RATIO = 1;

/** The format the capture walk is opened with: the size's own (tools/lib/browser.mjs, `formatFor`) at `CAPTURE_PIXEL_RATIO`, or as it is where full pixels are asked for. */
export function captureFormat(format, { fullPixels = false } = {}) {
  return fullPixels ? format : { ...format, scale: CAPTURE_PIXEL_RATIO };
}

/**
 * Whether the pages drawn at pixel ratio 1 linked the same texts as the same pages at full pixels, page by page:
 * the same texts TO THE LETTER (a text's key is the hash of its two sources), and so the same count and the same
 * names (a text's name is its `#define SHADER_NAME`). The built app's shaders carry no name (MEASURED Dec 8, 2026:
 * every one of Desktop's 144 texts is named ''), so name and count alone would say only the count; the hash is
 * the proof. `{ same, fails, told, pages, notCompared }`: a page of both whose count, names or texts differ fails
 * by its name and the text's; a page drawn at full pixels only fails; one drawn at ratio 1 only (a live page: it
 * was at 1 before) is listed in `notCompared`. Told and not failed: a step of the walk whose count so far differs.
 * Each page says how many of its texts are the same to the letter (`sameKeys`). No page of both is no proof.
 */
export function sameLinked(one, full) {
  const fails = [];
  const told = [];
  const pages = [];
  const notCompared = [];
  const count = (texts) => {
    const names = new Map();
    for (const text of texts) names.set(text.name, (names.get(text.name) ?? 0) + 1);
    return names;
  };
  for (const page of one) {
    const other = full.find((entry) => entry.page === page.page);
    if (!other) { notCompared.push(page.page); continue; }
    const mine = count(page.texts);
    const theirs = count(other.texts);
    if (page.texts.length !== other.texts.length) fails.push(`${page.page}: ${page.texts.length} texts at pixel ratio 1, ${other.texts.length} at full pixels`);
    for (const name of [...new Set([...mine.keys(), ...theirs.keys()])].sort()) {
      if ((mine.get(name) ?? 0) !== (theirs.get(name) ?? 0)) fails.push(`${page.page}: "${name}" linked ${mine.get(name) ?? 0} time(s) at pixel ratio 1, ${theirs.get(name) ?? 0} at full pixels`);
    }
    const keys = new Set(other.texts.map((text) => text.key));
    const here = new Set(page.texts.map((text) => text.key));
    const say = (text) => `${text.key} (${text.name || 'no name'})`;
    for (const text of page.texts) if (!keys.has(text.key)) fails.push(`${page.page}: a text linked at pixel ratio 1 and not at full pixels: ${say(text)}`);
    for (const text of other.texts) if (!here.has(text.key)) fails.push(`${page.page}: a text linked at full pixels and not at pixel ratio 1: ${say(text)}`);
    for (const step of page.steps ?? []) {
      const same = (other.steps ?? []).find((entry) => entry.name === step.name);
      if (same && (same.programs !== step.programs || same.texts !== step.texts)) told.push(`${page.page}: step ${step.name} linked ${step.programs} program(s), ${step.texts} text(s) so far at pixel ratio 1; ${same.programs} and ${same.texts} at full pixels`);
    }
    pages.push({ page: page.page, texts: page.texts.length, textsFull: other.texts.length, names: mine.size, sameKeys: page.texts.filter((text) => keys.has(text.key)).length });
  }
  for (const page of full) if (!one.some((entry) => entry.page === page.page)) fails.push(`${page.page}: drawn at full pixels and not at pixel ratio 1`);
  if (pages.length === 0 && fails.length === 0) fails.push('no page was drawn both ways: nothing is proven');
  return { same: fails.length === 0, fails, told, pages, notCompared };
}

/** The aim for the gate's set on this machine, seconds (the lead's ruling of Dec 7, 2026: an aim, not a limit). */
export const GATE_AIM_SECONDS = 1200;

/**
 * The end of the gate's set's last line: what its pages took when they were drawn, and whether that stands over the
 * aim. Nothing fails for it: the whole set's proof decides what may be let out, by name. Empty for the whole set
 * (it has no limit) and for a part of a set.
 */
export function aimWords(seconds, { wholeSet = false, partial = false } = {}) {
  if (wholeSet || partial) return '';
  const over = seconds - GATE_AIM_SECONDS;
  return `; the set's pages took ${seconds.toFixed(0)} s when drawn, ${over > 0 ? `OVER the aim of ${GATE_AIM_SECONDS} s by ${over.toFixed(0)} s (an aim, not a limit)` : `under the aim of ${GATE_AIM_SECONDS} s`}`;
}

/**
 * LET OUT OF THE GATE'S SET (the lead's ruling of Dec 7, 2026, 12:48 PM MT: two sets from one list). The whole set
 * is every step and every live page above; the gate's set is the whole set less the names here, each with the date
 * and the measure that let it out: a step that linked no text new on any of the three sizes, and a live level
 * that linked the same texts as the level kept. The whole set proves this list each time it runs (`judge`): a name
 * let out that links a text no kept step links FAILS BY NAME and goes back in (strike its line here).
 * `proven`: the tree (the commit of the lead's take) on which the whole set last proved the name, by walking it and
 * finding that it links no text a kept step does not link. The list is proven on that tree and UNKNOWN past it:
 * the tool says how many takes the tree stands past it (`provenWords`), and a whole set that ends with no fail of
 * the list says the tree to write here.
 */
// BACK IN, Dec 7, 2026, by the whole set on tree 34 at 3ef31b1e (the tools' merge d859c017): `kind heavy_rain` (3 texts
// no kept step linked, on iPad and iPhone), `screen week` (2, on the three sizes) and `places` (2, on the three sizes)
// failed by name, and their lines were struck. They had linked nothing new at 363cba20; the tree's takes since gave them texts.
// PROVEN AGAIN, Dec 7, 2026, 7:32 PM MT, by the whole set on tree 34 at d8cffe97 (join 32's frozen tree; the tools'
// merge 55d0bfc0): 16 pages, 604 programs linked, 150 program texts, 0 failed; no name of the list failed. Each line's
// `measure` stands as it was written when the name was let out (the counts in it are of 3ef31b1e).
// BACK IN, Dec 7, 2026, by the whole set on the world's head agent/world-tornado at 3c8a6c0d (tree d8cffe97 and that head):
// `kind tornado` (4 texts no kept step linked, on the three sizes: the funnel's and the spiral's, src/world/glass/tornado.ts)
// failed by name, and its line was struck.
// BACK IN, Dec 8, 2026, by a seat's whole set on its own merge of tree 34 (the rain's head 4f74d80a over the tree at
// 53cacc0b, ended near 1:50 AM MT: 16 pages, 648 programs linked, 159 program texts, 0 failed): `kind haze` (2 texts no
// kept step linked, on the three sizes), `kind smoke` (1, on iPad) and `kind dust` (1, on iPad) failed by name, and their
// lines are struck. A second seat's whole set (the water's, on its head taken as take 84) ended with exit 2 on three lines
// of the list as well. Whose the texts are (which take gave the three kinds them) is UNKNOWN: no one has walked them on the
// tree's own build. The 16 names left were walked by those runs and did not fail, but on a seat's merge and not on a commit
// of the tree: their `proven` stays d8cffe97 until a whole set runs on the tree itself.
// With `kind tornado` struck as well (the line of Dec 7 above), 15 names are left.
// PROVEN AGAIN, Dec 8, 2026, 4:47 AM MT, by the world's whole set in its Tornado gate (STATED by the world, not run by
// the tools): `npm run compile -- --whole` on agent/world-tornado at 8c71ae2a (tree 34 at 25c5f514, take 93, with main
// 44a964cf and that head's own commits), exit 0: "16 pages (3 sizes drawn now), 664 programs linked, 154 program texts,
// 0 failed", no FAIL line, no name of the list told. The tool named 25c5f514, the last take in that head's history, and
// the lead ruled the write when the head stood whole in the tree (take 98, bc189c09). So `proven` here says: walked on
// take 93 and the world's head over it; the takes past 93 are counted behind it by the tool until a whole set runs again.
// PROVEN AGAIN, Dec 8, 2026, 2:06 PM MT, by the tools' whole set on the tree itself: `npm run compile -- --whole` in a
// clean worktree at 1c3c5613 (tree 34, take 143; 0 lines of git status at its start and its end), exit 0: "16 pages
// (3 sizes drawn now), 2190 programs linked, 181 program texts, 0 failed; shader texts of src/: 98 of 99 reached whole,
// 0 in part, 1 not reached; 0 fail, 989 s", no FAIL line, no name of the list told. 1c3c5613 holds the tool that ran
// the set (take 143), so `proven` says that tip (the lead's ruling of 12:48 PM); the takes past 143 are counted behind it.
// PROVEN AGAIN, Dec 8, 2026, 7:39 PM MT, by the world's whole set in its streams gate (STATED by the world, not run by
// the tools; written on the lead's word of 8:46 PM): `npm run compile -- --whole` on agent/world-streams at e0660491
// (tree 34 at c7ba8e05, take 169, with main 5ca96f49 and that head's own commits), exit 0: "16 pages (3 sizes drawn
// now), 2177 programs linked, 180 program texts, 0 failed; shader texts of src/: 98 of 98 reached whole, 0 in part, 0
// not reached; 0 fail, 930 s", no FAIL line, no name of the list told. The tool named c7ba8e05, the last take in that
// head's history, and the head stands whole in the tree (take 175, 8cb2a968). So `proven` here says: walked on take 169
// and the world's head over it; the takes past 169 are counted behind it by the tool until a whole set runs again.
// BACK IN, Dec 11, 2026, by the tools' whole set on main itself: `node tools/compile.mjs --whole` in a clean worktree
// at 0cc3ef16 (main after 41 joins of order 278), ended 2:59 PM MT, exit 1: "16 pages (3 sizes drawn now), 2606 programs
// linked, 216 program texts, 0 failed; shader texts of src/: 112 of 115 reached whole, 1 in part, 2 not reached; 5 fail,
// 1112 s". `kind hurricane` (1 text no kept step linked), `screen tonight` (7) and `map wind` (1) failed by name, and
// their lines are struck: the hurricane's new parts, Tonight's tube with the hours in the water, and the Map's flow
// lines are walked by the gate's set again. 12 names are left; their `proven` is not written by this (that run was not
// green: two texts of src/world/glass/shaders.ts line 575 were not reached).
// Dec 11, 2026, 5:09 PM MT, main 330aee1a (its last take is 238, commit 939550c6): the whole set ran green with the 12 names in it, "16 pages (3
// sizes drawn now), 2546 programs linked, 226 program texts, 0 failed; shader texts of src/: 119 of 120 reached whole, 1
// in part, 0 not reached; 0 fail, 1158 s", and said "write proven: '939550c6' on every name of LET_OUT". Written as said.
// BACK IN, Dec 12, 2026, by the tools' hourly whole set on main itself: `node tools/compile.mjs --whole` in a clean worktree
// at 761a8e00 (main after join 327 of order 278), ended 8:04 AM MT, exit 2 (the list is stale, no program failed): "16 pages
// (3 sizes drawn now), 2377 programs linked, 218 program texts, 0 failed; shader texts of src/: 124 of 125 reached whole, 1
// in part, 0 not reached; 1 fail, 1237 s". `screen humidity` failed by name: it links 2 texts no kept step links
// (dress-drop-solid-full, on the capture page at all three sizes), and its line is struck: Humidity is walked by the gate's
// set again. The whole set of 109063f1 (ended 7:06 AM MT) was green with it let out, so the texts came with joins 313 to 327.
// 11 names are left; their `proven` is not written by this (that run was not green).
// BACK IN, Dec 12, 2026, by the next hourly whole set: the same command in a clean worktree at 91acc4e9 (main after join 342),
// ended 9:11 AM MT, exit 2 (the list is stale, no program failed): "16 pages (3 sizes drawn now), 2383 programs linked, 221
// program texts, 0 failed; shader texts of src/: 125 of 126 reached whole, 1 in part, 0 not reached; 2 fail, 1226 s".
// `kind fog` failed by name (2 texts no kept step links: dress-glass-solid-full, dress-glass-solid-light, on the capture page
// at all three sizes; they came with joins 328 to 342) beside `screen humidity`, struck above but not yet on that main. Its
// line is struck: Fog is walked by the gate's set again. 10 names are left; their `proven` is not written by this.
export const LET_OUT = [
  { name: 'map temperature', date: 'Dec 7, 2026', proven: '939550c6', measure: 'linked no text new on Desktop, iPad or iPhone in the whole set on tree 34 at 363cba20 (its step: 7, 7, 5 s)' },
  { name: 'map cloud', date: 'Dec 7, 2026', proven: '939550c6', measure: 'linked no text new on Desktop, iPad or iPhone in the whole set on tree 34 at 363cba20 (its step: 7, 8, 6 s)' },
  { name: 'warning', date: 'Dec 7, 2026', proven: '939550c6', measure: 'linked no text new on Desktop, iPad or iPhone in the whole set on tree 34 at 363cba20 (its step: 8, 8, 6 s)' },
  { name: 'places edit', date: 'Dec 7, 2026', proven: '939550c6', measure: 'linked no text new on Desktop, iPad or iPhone in the whole set on tree 34 at 363cba20 (its step: 5, 5, 5 s)' },
  { name: 'search', date: 'Dec 7, 2026', proven: '939550c6', measure: 'linked no text new on Desktop, iPad or iPhone in the whole set on tree 34 at 363cba20 (its step: 13, 10, 4 s)' },
  { name: 'sources', date: 'Dec 7, 2026', proven: '939550c6', measure: 'linked no text new on Desktop, iPad or iPhone in the whole set on tree 34 at 363cba20 (its step: 6, 5, 4 s)' },
  { name: 'move now to map', date: 'Dec 7, 2026', proven: '939550c6', measure: 'linked no text new on Desktop, iPad or iPhone in the whole set on tree 34 at 363cba20 (its step: 14, 12, 11 s)' },
  { name: 'close view', date: 'Dec 7, 2026', proven: '939550c6', measure: 'linked no text new on Desktop, iPad or iPhone in the whole set on tree 34 at 363cba20 (its step: 20, 10, 8 s)' },
  { name: 'live medium', date: 'Dec 7, 2026', proven: '939550c6', measure: 'linked the same 23, 23, 23 texts as live high in its first six frames on Desktop, iPad and iPhone in the whole set on tree 34 at 363cba20 (its page: 50, 48, 43 s)' },
  { name: 'live low', date: 'Dec 7, 2026', proven: '939550c6', measure: 'linked the same 23, 23, 23 texts as live high in its first six frames on Desktop, iPad and iPhone in the whole set on tree 34 at 363cba20 (its page: 46, 45, 39 s)' },
];

/** The gate's set of a list of steps or of live pages: those not let out. */
export function gateOf(list, letOut = LET_OUT) {
  const out = new Set(letOut.map((entry) => entry.name));
  return list.filter((one) => !out.has(one.name));
}

/** The exit of a run whose only fails are of the list: no program failed, the list of what is let out is stale. */
export const EXIT_LIST_STALE = 2;

/**
 * The subject of a commit that is one of the lead's takes into the tree, in the two forms the tree's history holds:
 * "Take (37) into tree 34: ..." (to take 95) and "Take 96: ..." (from take 96). The older subjects with no number
 * ("Take the stage's gated head: ...") are no numbered take and are not counted. One text for git's own search
 * (`git log --extended-regexp --grep`) and for `takeOf`, so the two cannot part.
 */
export const TAKE_SUBJECT = '^Take \\(?([0-9]+)\\)?[: ]';
/** The number of the take a subject names, as text; null where it names none. */
export function takeOf(subject) {
  return new RegExp(TAKE_SUBJECT).exec(subject)?.[1] ?? null;
}

/**
 * How a judged run ends: 0 green; 2 where every fail is a name of LET_OUT (the list is stale: a name links a text
 * no kept step links, or is no step of the set), so a seat can tell it from a failed program; 1 where any program,
 * page or text failed. `words` end the last line.
 */
export function endOf({ fails, stale = [] }) {
  if (fails.length === 0) return { exit: 0, words: '' };
  const names = stale.join(', ');
  if (stale.length === fails.length) return { exit: EXIT_LIST_STALE, words: `; THE LIST IS STALE: ${names}` };
  return { exit: 1, words: stale.length > 0 ? `; a program, a page or a text failed, and the list is stale too: ${names}` : '' };
}

/**
 * One line on how far the list is proven. `takesSince(tree)`: the numbers of the lead's takes this tree holds past
 * `tree` (an empty list where it stands on it), or null where that is not known here (the commit is not in the
 * history at hand). The names are grouped by the tree they were last proven on.
 */
export function provenWords(letOut, takesSince) {
  if (letOut.length === 0) return 'the list of what is let out is empty';
  const trees = new Map();
  for (const entry of letOut) trees.set(entry.proven ?? '', [...(trees.get(entry.proven ?? '') ?? []), entry.name]);
  const parts = [...trees].map(([tree, names]) => {
    const whose = trees.size === 1 ? `all ${names.length}` : `${names.length} (${names.join(', ')})`;
    if (!tree) return `${whose} carry no tree: UNKNOWN`;
    const takes = takesSince(tree);
    if (takes === null) return `${whose} last proven at ${tree}; the takes since are UNKNOWN here (this history does not hold ${tree})`;
    if (takes.length === 0) return `${whose} proven at ${tree}, the take this tree stands on`;
    return `${whose} last proven at ${tree}, ${takes.length} take${takes.length === 1 ? '' : 's'} behind this tree (${takes.join(', ')}): UNKNOWN on this tree until the whole set runs on it`;
  });
  return `the list: ${letOut.length} name${letOut.length === 1 ? '' : 's'} let out; ${parts.join('; ')}`;
}

/** How much of a piece that was not reached is quoted. */
const MOST_PIECE_CHARS = 60;

/**
 * The judgement of a run.
 * `pages`: each { page, programs, texts: [{ key, name }], bad: [{ words }], errors, outside, reached }, where
 * `reached[t][p]` says whether piece p of shader text t of src/ was in a shader the page handed to the driver.
 * `pieces`: the shader texts of src/ (tools/lib/strict.mjs, `shaderPieces`).
 * `partial`: a part of the set was asked, so a text not reached is told and does not fail.
 * `notLinked`: texts entered as not linked by the product, each { file, starts, why }: the file and how the
 *   text's first piece starts (a line number would move with every change of the file).
 * `letOut`: the names let out of the gate's set (LET_OUT), each { name, date, measure }. Where a page of the run
 *   walked one (the whole set does), every text it linked new must be a text a kept step or a kept live page
 *   links, on any size: else the name fails. A page's step says how many texts stood linked after it (`texts`) and
 *   how many of them were new (`newTexts`); the page's `texts` are in the order they were linked.
 * `wholeSet`: the whole set was asked on every size, so a name let out that no page walked is a line to strike.
 * Gives the fails (a run with any does not end 0: `endOf`), the names of the list among them (`stale`), the lines
 * only told, and the counts.
 */
export function judge({ pages, pieces, partial = false, notLinked = [], letOut = [], wholeSet = false }) {
  const fails = [];
  const told = [];
  /** The names of LET_OUT whose line failed: the list is stale by them (no program failed for it). */
  const stale = [];
  const texts = new Map();
  for (const page of pages) {
    for (const text of page.texts) if (!texts.has(text.key)) texts.set(text.key, text.name);
    for (const bad of page.bad) fails.push(`${page.page}: ${bad.words}`);
    // A failed program is thrown into the page's errors by the hook: it is said once, by its own line.
    for (const error of page.errors) if (!page.bad.some((bad) => error.includes(bad.words))) fails.push(`${page.page}: the page threw ${error}`);
    if (page.programs === 0) fails.push(`${page.page}: no program was linked`);
    if (page.outside.length > 0) fails.push(`${page.page}: the page called outside itself: ${page.outside.join(', ')}`);
  }
  const entered = (text) => notLinked.find((entry) => text.at.startsWith(`${entry.file}:`) && text.first.startsWith(entry.starts));
  const reach = pieces.map((text, at) => {
    const missed = text.pieces.filter((_, piece) => !pages.some((page) => page.reached[at]?.[piece]));
    return { at: text.at, main: text.main, pieces: text.pieces.length, first: text.pieces[0] ?? '', reached: text.pieces.length - missed.length, missed };
  });
  const counted = reach.filter((text) => text.pieces > 0);
  const whole = counted.filter((text) => text.reached === text.pieces);
  const partly = counted.filter((text) => text.reached > 0 && text.reached < text.pieces);
  const never = counted.filter((text) => text.reached === 0);
  for (const text of never) {
    const entry = entered(text);
    if (entry) { told.push(`${text.at}: NOT LINKED by any page of the set, entered in NOT_LINKED: ${entry.why}`); continue; }
    const line = `${text.at}: NOT REACHED, a shader text of src/${text.main ? ' with a main' : ''} none of whose ${text.pieces} pieces was handed to the driver by any page of the set`;
    if (partial) told.push(line);
    else fails.push(`${line}; add an address to the set (tools/lib/compile-set.mjs) or enter the text in NOT_LINKED of tools/compile.mjs with its reason`);
  }
  for (const text of partly) told.push(`${text.at}: ${text.reached} of its ${text.pieces} pieces reached the driver; the others are in a branch no page of the set takes, or are cut out of the text as it is put together: ${text.missed.map((piece) => `"${piece.slice(0, MOST_PIECE_CHARS)}"`).join(', ')}`);
  for (const entry of notLinked) if (!partial && !never.some((text) => entered(text) === entry)) fails.push(`${entry.file} (${entry.starts}) is entered in NOT_LINKED and is reached, or is no longer in src/: strike the entry`);
  // The list of what is let out, proven by what was walked.
  const out = new Map(letOut.map((entry) => [entry.name, { entry, walked: false, missing: new Map(), pages: [] }]));
  const kept = new Set();
  const outLinked = [];
  for (const page of pages) {
    const steps = page.steps ?? [];
    const runs = steps.length > 0
      ? steps.map((step) => ({ name: step.name, texts: page.texts.slice(step.texts - step.newTexts, step.texts) }))
      : [{ name: page.size && page.page.startsWith(`${page.size} `) ? page.page.slice(page.size.length + 1) : page.page, texts: page.texts }];
    for (const run of runs) {
      const held = out.get(run.name);
      if (!held) { for (const text of run.texts) kept.add(text.key); continue; }
      held.walked = true;
      outLinked.push({ held, page: page.page, texts: run.texts });
    }
  }
  for (const { held, page, texts: linked } of outLinked) {
    const missing = linked.filter((text) => !kept.has(text.key));
    if (missing.length === 0) continue;
    held.pages.push(page);
    for (const text of missing) held.missing.set(text.key, text.name || text.key);
  }
  for (const [name, held] of out) {
    if (held.missing.size > 0 || (wholeSet && !partial && !held.walked)) stale.push(name);
    if (held.missing.size > 0) fails.push(`${name}: LET OUT of the gate's set (${held.entry.date}: ${held.entry.measure}) and it links ${held.missing.size} text${held.missing.size === 1 ? '' : 's'} no kept step links (${[...held.missing.values()].slice(0, 3).join(', ')}${held.missing.size > 3 ? ', ...' : ''}; on ${held.pages.join(', ')}): it goes back into the gate's set, strike its line in LET_OUT (tools/lib/compile-set.mjs)`);
    else if (wholeSet && !partial && !held.walked) fails.push(`${name} is entered in LET_OUT and is no step and no live page of the set: strike the entry`);
  }
  return {
    fails, told, stale,
    programs: pages.reduce((sum, page) => sum + page.programs, 0),
    failed: pages.reduce((sum, page) => sum + page.bad.length, 0),
    texts: texts.size,
    src: { strings: pieces.length, counted: counted.length, whole: whole.length, partly: partly.map((text) => text.at), never: never.map((text) => text.at) },
  };
}
