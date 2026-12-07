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
 * Gives the fails (a run with any ends 1), the lines only told, and the counts.
 */
export function judge({ pages, pieces, partial = false, notLinked = [] }) {
  const fails = [];
  const told = [];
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
  return {
    fails, told,
    programs: pages.reduce((sum, page) => sum + page.programs, 0),
    failed: pages.reduce((sum, page) => sum + page.bad.length, 0),
    texts: texts.size,
    src: { strings: pieces.length, counted: counted.length, whole: whole.length, partly: partly.map((text) => text.at), never: never.map((text) => text.at) },
  };
}
