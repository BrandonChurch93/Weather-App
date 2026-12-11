// tests/every-address.mjs in parts (the lead's ruling of 7:55 PM MT, Dec 10, 2026, (b)): over the world the file no
// longer ends in one hold (tree 38's dry gate: cut at 1,500 s; run alone, cut at 2,700 s at its last block's last
// lines, 52 stills made and no count line), and a longer limit is not the mend. With `--part <name>` the file opens
// that part's share alone, on the same pages in the same order as the whole; without one it runs whole, as before.
//
// THE PARTS ARE READ FROM ONE TABLE (`ADDRESS_PARTS`): the file asks it what a run opens (`partPlan`) and prints, in
// every run, the line that proves the parts' addresses together are the whole list, each once (`partsProof`); the
// gate runs the parts one after another, each under its own named limit and into its own kept log, and its one line
// quotes each part's count line (`addressPartsLine`).

/** The blocks of the file after the walk of the addresses, in the file's order. */
export const ADDRESS_BLOCKS = ['wide-window', 'size-by-px', 'chrome', 'keys', 'frame-list', 'whole-window', 'set-address'];

/**
 * The parts, in the order the gate runs them: the sizes whose addresses a part opens (each address, then that size's
 * real path and its unknown address) and the blocks it runs. `limitS`: the part's own limit over the world, a guard
 * against a hang named before the run. The three layouts' are a little over twice what each took on Dec 10 (386 s,
 * 429 s, 357 s on tree 38's dry tip, the software card); the two parts of blocks took over 1,528 s TOGETHER on that
 * run and how they share it is not measured: each has 1,800 s until a run says its own.
 */
export const ADDRESS_PARTS = [
  { name: 'desktop', sizes: ['desktop'], blocks: [], limitS: 900 },
  { name: 'ipad', sizes: ['ipad'], blocks: [], limitS: 900 },
  { name: 'iphone', sizes: ['iphone'], blocks: [], limitS: 900 },
  { name: 'frames', sizes: [], blocks: ['wide-window', 'size-by-px', 'chrome', 'keys', 'frame-list'], limitS: 1800 },
  { name: 'window', sizes: [], blocks: ['whole-window', 'set-address'], limitS: 1800 },
];

export const ADDRESS_PART_NAMES = ADDRESS_PARTS.map((part) => part.name);

/** What a run opens: with no part, everything (`sizes` as handed, every block); with one, its row's. Null for a name that is no part. */
export function partPlan(name, sizes) {
  if (name === null || name === undefined) return { name: null, sizes: [...sizes], blocks: [...ADDRESS_BLOCKS], limitS: null };
  const part = ADDRESS_PARTS.find((one) => one.name === name);
  return part ? { name: part.name, sizes: part.sizes.filter((size) => sizes.includes(size)), blocks: [...part.blocks], limitS: part.limitS } : null;
}

/** An address of the walk in one word: its size and its screen's name. */
export const addressesOf = (sizes, screens) => sizes.flatMap((size) => screens.map((screen) => `${size} ${screen.name}`));

/**
 * The proof that the parts are the whole: every address of the whole list (`sizes` by `screens`) is opened by exactly
 * one part, no part opens one the whole does not, and every block is run by exactly one part. `{ ok, line, problems }`;
 * the line says the counts by part, and where it does not hold, what is missing or twice.
 */
export function partsProof(sizes, screens, parts = ADDRESS_PARTS) {
  const whole = addressesOf(sizes, screens);
  const times = new Map(whole.map((address) => [address, 0]));
  const problems = [];
  const counts = [];
  for (const part of parts) {
    const own = addressesOf(part.sizes, screens);
    counts.push(`${part.name} ${own.length}`);
    for (const address of own) {
      if (!times.has(address)) problems.push(`${address} (part ${part.name}) is no address of the whole list`);
      else times.set(address, times.get(address) + 1);
    }
  }
  for (const [address, count] of times) if (count !== 1) problems.push(`${address} is opened by ${count} parts`);
  const blocks = new Map(ADDRESS_BLOCKS.map((block) => [block, 0]));
  for (const part of parts) {
    for (const block of part.blocks) {
      if (!blocks.has(block)) problems.push(`${block} (part ${part.name}) is no block of the file`);
      else blocks.set(block, blocks.get(block) + 1);
    }
  }
  for (const [block, count] of blocks) if (count !== 1) problems.push(`the block ${block} is run by ${count} parts`);
  const once = [...times.values()].filter((count) => count === 1).length;
  const ok = problems.length === 0;
  const line = ok
    ? `every-address: the ${parts.length} parts' addresses together are the whole list, each once: ${once} of ${whole.length} (${counts.join(', ')}); the ${ADDRESS_BLOCKS.length} blocks after them each in one part (${parts.filter((part) => part.blocks.length > 0).map((part) => `${part.name}: ${part.blocks.join(', ')}`).join('; ')})`
    : `every-address: THE PARTS ARE NOT THE WHOLE LIST, EACH ONCE: ${once} of ${whole.length} addresses are opened by exactly one part (${counts.join(', ')}); ${problems.slice(0, 6).join('; ')}${problems.length > 6 ? `; and ${problems.length - 6} more` : ''}`;
  return { ok, line, problems };
}

/** Where the gate keeps the whole of what a part printed (both streams), from the top of the tree. */
export const addressPartKept = (part, world = true) => `out/work/gate/every-address-${world ? 'world-' : ''}${part}.log`;

/** What goes into a part's kept file: what it printed, whole, and after it what it wrote as errors, if anything. */
export const addressPartText = (stdout, stderr) => `${stdout ?? ''}${(stderr ?? '').trim() === '' ? '' : `\n--- written as errors (stderr) ---\n${stderr}`}`;

/** A part's own count line in what it printed: `{ line, addresses, stills, failed }`, or null where it wrote none. */
export function addressCountLineOf(text, part) {
  const found = new RegExp(`^every-address, part ${part}: (\\d+) addresses, (\\d+) blocks, (\\d+) stills, (\\d+) failed, in [\\d.]+ s.*$`, 'm').exec(text ?? '');
  return found ? { line: found[0], addresses: Number(found[1]), blocks: Number(found[2]), stills: Number(found[3]), failed: Number(found[4]) } : null;
}

/** The whole list's count as a run's own proof line says it (`partsProof`): the number, or null where the run printed no green proof line. */
export function wholeCountOf(text) {
  const found = /^every-address: the \d+ parts' addresses together are the whole list, each once: (\d+) of (\d+) /m.exec(text ?? '');
  return found && found[1] === found[2] ? Number(found[2]) : null;
}

/**
 * The gate's line for the parts. `runs`: `[{ part, status, text, stderr, seconds }]` in the parts' order, a part not
 * run left out. Green only where every part ran, ended 0, wrote its count line with 0 failed, every part printed the
 * green proof line with one and the same count of the whole list, and the parts' counted addresses are that count in
 * sum (the number is read from the runs, typed nowhere). A red part's last line is quoted; each kept file is named.
 */
export function addressPartsLine(runs, world = true) {
  const told = ADDRESS_PART_NAMES.map((part) => {
    const run = runs.find((one) => one.part === part);
    if (!run) return { part, ran: false, ok: false, count: null, words: `part ${part}: NOT RUN` };
    const count = addressCountLineOf(run.text, part);
    const last = `${run.stderr ?? ''}`.trim().split('\n').slice(-1)[0] || `${run.text ?? ''}`.trim().split('\n').slice(-1)[0] || '';
    const ok = run.status === 0 && count !== null && count.failed === 0;
    const words = count
      ? `part ${part}: exit ${run.status}, "${count.line}", ${run.seconds}${ok ? '' : `, its last line: "${last.slice(0, 200)}"`}`
      : `part ${part}: exit ${run.status}, NO COUNT LINE (its last line: "${last.slice(0, 200)}"), ${run.seconds}`;
    return { part, ran: true, ok, count, words: `${words}, the whole of it: ${addressPartKept(part, world)}` };
  });
  const counted = told.every((one) => one.count !== null);
  const sum = counted ? told.reduce((total, one) => total + one.count.addresses, 0) : null;
  const wholes = [...new Set(runs.map((run) => wholeCountOf(run.text)))];
  const addresses = runs.length > 0 && wholes.length === 1 ? wholes[0] : null;
  const whole = counted && addresses !== null && sum === addresses;
  const pass = told.every((one) => one.ok) && whole;
  const total = !counted ? 'the sum is not given: a part wrote no count line'
    : addresses === null ? `together ${sum} addresses; THE WHOLE LIST'S COUNT IS NOT PROVEN: not every part printed the line that the parts are the whole list, each once, with one count`
      : `together ${sum} addresses of the list's ${addresses}${whole ? ', each once by the parts\' own proof line' : ': NOT THE WHOLE LIST'}, ${told.reduce((n, one) => n + one.count.stills, 0)} stills, ${told.reduce((n, one) => n + one.count.failed, 0)} failed`;
  return { pass, note: `${told.map((one) => one.words).join('; ')}; ${total}` };
}
