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
 * `cover`: a cover stood over the page at its first paint (index.html's `#pre`, src/app/preloader.ts). Then the
 * visitor's first paint is the cover's (the lead's ruling of Dec 8, 2026, 8:12 AM MT: kit/03-METHOD.md line 365
 * names two marks with two limits, the first paint and the end of the preloader): `paint`, what the page had asked
 * when the cover was first painted, is JUDGED against the first paint's limit (null: the paint was not read, which
 * fails), and `first`, what it asked behind the cover to the world's first frame, is JUDGED against the size's
 * loaded limit and printed once more as a line of its own, `behind`, with how many times the first paint's limit
 * it is. With no cover the first paint is the world's first frame, judged against the first paint's limit.
 * `later`: what it asked to the later mark, `laterBy` 'cover' (the preloader's cover has gone and its list is
 * met: judged against the size's loaded limit), 'opening' (no preloader on this tree: the opening is over;
 * printed, not judged) or null (the mark did not come in time). `whole`: to the end of the second list, where it
 * was waited for (printed). `folder`: every file of the build, the most a page can ever ask (judged against the
 * same loaded limit). `outside`: the addresses asked outside the page's own origin; `errors`: the page's own.
 * `seconds`: { paint, first, later, laterFrame }, the marks in the page's own clock from its start, printed as this
 * card's and never judged; `gaveUp`: why the wait for the later mark ended without it, in the tool's words.
 * A page over a limit as written and under it as a host sends passes, and its line says so in plain words.
 * Gives { fails, line, behind }: `behind` is null where no cover stood or a mark is missing.
 */
export function judgePage({ page, size, address, first, paint = null, cover = false, later = null, laterBy = null, whole = null, folder, firstPaintMb, loadedMb, outside = [], errors = [], seconds = null, gaveUp = null }) {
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
  let behind = null;
  if (cover) {
    if (paint === null) {
      fails.push(`${who}: the cover stood and its first paint could not be read, so the first paint could not be weighed`);
      parts.push('to the first paint (the cover\'s): THE PAINT WAS NOT READ');
    } else {
      parts.push(`to the first paint (the cover's${typeof seconds?.paint === 'number' ? `, ${seconds.paint.toFixed(1)} s on this card` : ''}) ${paint.requests} requests for ${paint.files} files, ${three(paint)}, ${against(paint, firstPaintMb, 'perf.firstPaintMb', 'what it asks to its first paint (the cover\'s)')}; largest: ${largestWords(paint)}`);
    }
    if (first === null) {
      fails.push(`${who}: no first frame was drawn in the time given, so nothing could be weighed`);
      parts.push('behind the cover, to the world\'s first frame: NO FRAME DRAWN');
    } else {
      parts.push(`behind the cover, to the world's first frame${on(seconds?.first)} ${first.requests} requests for ${first.files} files, ${three(first)}, ${against(first, loadedMb, 'perf.loadedMb', 'what it asks behind the cover to the world\'s first frame')}; largest: ${largestWords(first)}`);
      if (paint !== null) behind = `weigh ${who} behind the cover: ${B(first.sent)} as a host sends (${B(first.written)} as written) asked before the world's first frame, ${(first.sent / (firstPaintMb * MB)).toFixed(2)} times perf.firstPaintMb ${firstPaintMb} MB; of it ${B(first.sent - paint.sent)} as a host sends (${B(first.written - paint.written)} as written) in ${first.files - paint.files} files asked after the cover's paint. Printed beside the first paint, not judged by its limit: what judges it is perf.loadedMb ${loadedMb} MB`;
    }
  } else if (first === null) {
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
  return { fails, line: `weigh ${who} (${address}): ${parts.join('. ')}`, behind };
}
