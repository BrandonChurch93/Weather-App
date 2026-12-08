// The sums of `npm run weigh` (tools/weigh.mjs): what a file weighs on the wire, what a page asked up to a mark,
// and the judgement against the kit's load sizes. Pure: nothing here opens a page or reads the clock.
import { gzipSync } from 'node:zlib';

/** The text kinds: a host sends them compressed. Every other kind (fonts, pictures, binary) goes as written. */
export const TEXT_KINDS = ['js', 'mjs', 'css', 'html', 'json', 'svg', 'txt', 'map'];
export const isText = (name) => TEXT_KINDS.includes((/\.([a-z0-9]+)$/i.exec(name)?.[1] ?? '').toLowerCase());

/** One megabyte of a limit, bytes (as hostcheck counts repo.maxFileMb). */
export const MB = 1024 * 1024;

/**
 * A file's weight: the bytes as written, the bytes by gzip level 9 of the file alone, and the bytes a host sends
 * (`sent`, the judged ones: gzip for a text kind, as written for every other kind).
 */
export function weighFile(name, bytes) {
  const gzip = gzipSync(bytes, { level: 9 }).length;
  return { name, written: bytes.length, gzip, sent: isText(name) ? gzip : bytes.length };
}

/** The sum of files, each counted once by its name, with the five that send most. */
export function sumOf(files) {
  const once = [...new Map(files.map((file) => [file.name, file])).values()];
  const sum = (field) => once.reduce((total, file) => total + file[field], 0);
  const largest = [...once].sort((a, b) => b.sent - a.sent || (a.name < b.name ? -1 : 1)).slice(0, 5);
  return { files: once.length, written: sum('written'), gzip: sum('gzip'), sent: sum('sent'), largest };
}

/**
 * What a page asked up to a mark. `requests`: each { name, method, at } in the clock of `mark` (`name` null for a
 * call the page's own files do not answer with a file of their own: it is counted as a request and weighs nothing;
 * a HEAD brings no body). `weights`: a Map of a file's name to its weight. A mark of null gives null.
 */
export function askedBy(requests, weights, mark) {
  if (mark === null || mark === undefined) return null;
  const asked = requests.filter((request) => request.at <= mark);
  const files = asked.filter((request) => request.name !== null && request.method !== 'HEAD' && weights.has(request.name)).map((request) => weights.get(request.name));
  return { requests: asked.length, ...sumOf(files) };
}

const B = (n) => `${Math.round(n).toLocaleString('en-US')} B`;
const share = (n, limit) => `${((n / limit) * 100).toFixed(0)}%`;
const three = (sum) => `${B(sum.written)} as written, ${B(sum.gzip)} by gzip, ${B(sum.sent)} as a host sends`;
const largestWords = (sum) => sum.largest.map((file) => `${file.name} ${B(file.written)} as written, ${B(file.gzip)} by gzip`).join('; ');

/**
 * The judgement of one page. `first`: what it asked to its first frame (null: no frame was drawn in time).
 * `later`: what it asked to the later mark, `laterBy` 'cover' (the preloader's cover has gone and its list is
 * met: judged against the size's loaded limit), 'opening' (no preloader on this tree: the opening is over;
 * printed, not judged) or null (the mark did not come in time). `whole`: to the end of the second list, where it
 * was waited for (printed). `folder`: every file of the build, the most a page can ever ask (judged against the
 * same loaded limit). `outside`: the addresses asked outside the page's own origin; `errors`: the page's own.
 * `seconds`: { first, later, laterFrame }, the marks in the page's own clock from its start, printed as this
 * card's and never judged; `gaveUp`: why the wait for the later mark ended without it, in the tool's words.
 * A page over a limit as written and under it as a host sends passes, and its line says so in plain words.
 * Gives { fails, line }.
 */
export function judgePage({ page, size, address, first, later = null, laterBy = null, whole = null, folder, firstPaintMb, loadedMb, outside = [], errors = [], seconds = null, gaveUp = null }) {
  const fails = [];
  const who = `${size} ${page}`;
  const parts = [];
  const on = (value, frame = null) => (typeof value === 'number' ? ` (${value.toFixed(1)} s on this card${frame === null ? '' : `, frame ${frame}`})` : '');
  const why = gaveUp ? ` (${gaveUp})` : ' in the time given';
  const against = (sum, limitMb, name, what) => {
    const limit = limitMb * MB;
    if (sum.sent > limit) { fails.push(`${who}: ${what} is ${B(sum.sent)} as a host sends, over ${name} ${limitMb} MB (${B(limit)}) by ${B(sum.sent - limit)}`); return `OVER ${name} ${limitMb} MB`; }
    return `${share(sum.sent, limit)} of ${name} ${limitMb} MB${sum.written > limit ? `: over it as written and under it as a host sends, which is what is judged, so it passes` : ''}`;
  };
  if (first === null) {
    fails.push(`${who}: no first frame was drawn in the time given, so nothing could be weighed`);
    parts.push('to the first frame: NO FRAME DRAWN');
  } else {
    parts.push(`to the first frame${on(seconds?.first)} ${first.requests} requests for ${first.files} files, ${three(first)}, ${against(first, firstPaintMb, 'perf.firstPaintMb', 'what it asks to its first frame')}; largest: ${largestWords(first)}`);
  }
  if (laterBy === 'cover' && later !== null) {
    parts.push(`to the cover's end (the preloader's list met)${on(seconds?.later, seconds?.laterFrame ?? null)} ${later.requests} requests for ${later.files} files, ${three(later)}, ${against(later, loadedMb, 'perf.loadedMb', 'what it asks to the cover\'s end')}`);
  } else if (laterBy === 'opening' && later !== null) {
    parts.push(`to the opening's end${on(seconds?.later, seconds?.laterFrame ?? null)} ${later.requests} requests for ${later.files} files, ${three(later)}, PRINTED AND NOT JUDGED: this tree has no preloader, the cover's mark waits for the frame's head`);
  } else if (first !== null) {
    if (laterBy === 'cover') fails.push(`${who}: the preloader's cover did not end with its list met${why}`);
    parts.push(laterBy === 'cover' ? `to the cover's end: THE COVER DID NOT END${why}` : `to the opening's end: the opening was not over${why}, nothing printed`);
  }
  if (whole !== null) parts.push(`to the second list's end ${whole.requests} requests for ${whole.files} files, ${three(whole)}, printed`);
  parts.push(`the whole folder, the most a page can ever ask: ${folder.files} files, ${three(folder)}, ${against(folder, loadedMb, 'perf.loadedMb', 'the whole folder')}`);
  for (const url of outside) fails.push(`${who}: the page asked outside its own origin: ${url}`);
  for (const error of errors) fails.push(`${who}: the page threw ${error}`);
  return { fails, line: `weigh ${who} (${address}): ${parts.join('. ')}` };
}
