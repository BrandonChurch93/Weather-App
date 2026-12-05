// The review page (tools/review.mjs, review/): both builds on a tiny fixture.
// Run with: node --test tests/
import { test, before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { SETTINGS, WORDS, appCopy, buildReview, clock, findPreviews, firstManifest, kindName, screenNames } from '../tools/review.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const run = (cmd, args) => {
  const done = spawnSync(cmd, args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  assert.equal(done.status, 0, `${cmd}: ${done.stderr}`);
  return done.stdout;
};
const has = (cmd) => spawnSync(cmd, ['-version'], { encoding: 'utf8' }).status === 0 || spawnSync(cmd, ['-ver'], { encoding: 'utf8' }).status === 0;
const walk = (dir) => readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(join(dir, e.name)) : [join(dir, e.name)]));
const probe = (file) => JSON.parse(run('ffprobe', ['-v', 'error', '-print_format', 'json', '-show_format', '-show_streams', file]));
/** The words a visitor reads: the page without its markup. */
const visible = (html) => html.replace(/<!doctype html>/i, '').replace(/<[^>]+>/g, ' ').replace(/&amp;/g, '&').replace(/\s+/g, ' ');

/** The bytes of the typeface, carried in the style sheet: letters of base64, not words. */
const CARRIED = /data:font\/woff2;base64,[A-Za-z0-9+/=]+/g;
const RECORD = 'made by a maker of pictures';
const WORKING_ADDRESS = 'https://working.invalid/the-working-address';
const fx = mkdtempSync(join(tmpdir(), 'review-fixture-'));
const META = ['-metadata', `title=${RECORD}`, '-metadata', `comment=${RECORD}`, '-metadata', `artist=${RECORD}`];
const EXIFTOOL = has('exiftool');
const color = (file, size) => {
  run('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', `testsrc2=s=${size}:r=30:d=1`, ...META, '-frames:v', '1', file]);
  // The record a picture carries, written the way a maker's tool writes one.
  if (EXIFTOOL) run('exiftool', ['-q', '-overwrite_original', `-Artist=${RECORD}`, `-Software=${RECORD}`, `-XMP-dc:Creator=${RECORD}`, `-Comment=${RECORD}`, file]);
};
const clip = (file, size) => run('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', `testsrc2=s=${size}:r=30:d=1`, '-f', 'lavfi', '-i', 'sine=f=330:d=1', ...META, '-shortest', '-c:v', 'libx264', '-preset', 'ultrafast', '-pix_fmt', 'yuv420p', '-c:a', 'aac', file]);

const config = { name: 'Weather App', host: { whileBuilding: WORKING_ADDRESS, public: null }, film: { realDataShot: 'tour:map', realDataDay: null } };
const cutlist = { fps: 60, cues: [{ id: 'tour:map', frame: 3017 }] };
let copy;
let working;
let pub;
let pubRecorded;

before(async () => {
  copy = await appCopy();
  mkdirSync(join(fx, 'pictures'), { recursive: true });
  mkdirSync(join(fx, 'previews'), { recursive: true });
  mkdirSync(join(fx, 'portfolio'), { recursive: true });
  mkdirSync(join(fx, 'data', 'recorded', '20261205T0639Z'), { recursive: true });
  color(join(fx, 'pictures', 'screen.png'), '2816x1584');
  color(join(fx, 'pictures', 'phone.png'), '1179x2556');
  color(join(fx, 'pictures', 'kind.jpg'), '640x360');
  clip(join(fx, 'pictures', 'kind-clip.mp4'), '320x180');
  // Made out of order, to show the page puts them in the order of their numbers.
  clip(join(fx, 'previews', 'Weather App - Preview 02 - First Light - 960x540.mp4'), '960x540');
  clip(join(fx, 'previews', 'Weather App - Preview 01 - Animatic - 960x540.mp4'), '960x540');
  writeFileSync(join(fx, 'previews', 'notes.txt'), 'not a preview');
  clip(join(fx, 'portfolio', `${SETTINGS.filmName}.mp4`), '1920x1080');
  clip(join(fx, 'portfolio', 'Weather App - With Prompt - 1920x1080.mp4'), '1920x1080');
  clip(join(fx, 'portfolio', 'Weather App - Portfolio Looping Video - 1600x900.mp4'), '320x180');
  color(join(fx, 'portfolio', 'Weather App - Portfolio Screenshot - 2816x1584.png'), '640x360');
  writeFileSync(join(fx, 'data', 'recorded', '20261205T0639Z', 'manifest.json'), JSON.stringify({ recorded: true, id: '20261205T0639Z', instant: '2026-12-05T06:39:00Z' }));
  const tiles = [
    { section: 'screens', size: 'desktop', id: '01', source: join(fx, 'pictures', 'screen.png'), approved: true },
    { section: 'screens', size: 'iphone', id: '09', source: join(fx, 'pictures', 'phone.png'), approved: true },
    { section: 'kinds', id: 'sunny', source: join(fx, 'pictures', 'kind.jpg'), approved: true },
    { section: 'kinds', id: 'stars', source: join(fx, 'pictures', 'kind-clip.mp4'), approved: false },
  ];
  writeFileSync(join(fx, 'manifest.json'), JSON.stringify({ schema: 'weather-app/review-manifest 1', tiles }));
  const shared = { root: fx, config, cutlist, copy, manifest: join(fx, 'manifest.json') };
  working = await buildReview({ ...shared, working: true, previews: join(fx, 'previews'), address: WORKING_ADDRESS, portfolio: join(fx, 'none'), out: join(fx, 'out-working') });
  pub = await buildReview({ ...shared, portfolio: join(fx, 'portfolio'), out: join(fx, 'out-public') });
  pubRecorded = await buildReview({ ...shared, config: { ...config, film: { ...config.film, realDataDay: '20261205T0639Z' } }, portfolio: join(fx, 'portfolio'), out: join(fx, 'out-public-recorded') });
});

after(() => rmSync(fx, { recursive: true, force: true }));

const page = (built) => readFileSync(join(built.out, 'index.html'), 'utf8');
const sectionIds = (html) => [...html.matchAll(/<section class="[^"]*" id="([a-z]+)"/g)].map((m) => m[1]);

test('the working page: the newest preview on top, every section in the kit\'s order, the previews in the order made', () => {
  const html = page(working);
  assert.deepEqual(sectionIds(html), ['film', 'address', 'loop', 'screens', 'kinds', 'family', 'previews']);
  const first = html.slice(html.indexOf('id="film"'), html.indexOf('id="address"'));
  assert.match(first, /Preview%2002%20-%20First%20Light/);
  assert.doesNotMatch(first, /Preview%2001/);
  const list = html.slice(html.indexOf('id="previews"'));
  assert.ok(list.indexOf('Preview%2001%20-%20Animatic') > 0 && list.indexOf('Preview%2001%20-%20Animatic') < list.indexOf('Preview%2002%20-%20First%20Light'));
  assert.deepEqual(findPreviews(join(fx, 'previews')).map((p) => `${p.number} ${p.what}`), ['01 Animatic', '02 First Light']);
  // A section with nothing yet shows one plain line: here the loop and the small family.
  assert.equal(html.split(`<p class="none">${WORDS.notMade}</p>`).length - 1, 2);
  assert.equal(WORDS.notMade, 'Not made yet.');
  assert.ok(html.includes(`href="${WORKING_ADDRESS}"`));
  assert.ok(existsSync(join(working.out, 'media', 'previews', 'Weather App - Preview 01 - Animatic - 960x540.mp4')));
});

test('the working page leaves the address line out without the flag, and shows the plain line with no preview', async () => {
  const bare = await buildReview({ root: fx, config, cutlist, copy, manifest: join(fx, 'manifest.json'), working: true, previews: join(fx, 'none'), portfolio: join(fx, 'none'), out: join(fx, 'out-working-bare') });
  const html = page(bare);
  assert.deepEqual(sectionIds(html), ['film', 'loop', 'screens', 'kinds', 'family', 'previews']);
  assert.equal(html.split(WORDS.notMade).length - 1, 4);
  assert.doesNotMatch(html, /https?:\/\//);
});

test('the public page: the Without Prompt cut on top and no other cut, the sentences under it, nothing unmade', () => {
  const html = page(pub);
  assert.deepEqual(sectionIds(html), ['film', 'loop', 'screens', 'kinds']);
  const first = html.slice(html.indexOf('id="film"'), html.indexOf('id="loop"'));
  assert.ok(first.includes(`media/film/${encodeURIComponent(`${SETTINGS.filmName}.mp4`)}`));
  assert.equal(first.split('<video').length - 1, 1);
  assert.ok(first.indexOf('<video') < first.indexOf(WORDS.showcaseDay));
  assert.equal(WORDS.showcaseDay, 'The weather in the film is a showcase day made for it.');
  // No recorded day plays in the cut: the second sentence is left out.
  assert.doesNotMatch(html, /recorded live/);
  assert.doesNotMatch(html, new RegExp(WORDS.notMade));
  const files = walk(pub.out).map((f) => f.slice(pub.out.length + 1));
  assert.deepEqual(files.filter((f) => /with prompt/i.test(f)), []);
  assert.deepEqual(files.filter((f) => /preview/i.test(f)), []);
  assert.deepEqual(files.filter((f) => f.startsWith('media/film/')).sort(), [`media/film/${SETTINGS.filmName}.jpg`, `media/film/${SETTINGS.filmName}.mp4`]);
  const film = probe(join(pub.out, 'media', 'film', `${SETTINGS.filmName}.mp4`));
  const stream = film.streams.find((s) => s.codec_type === 'video');
  assert.deepEqual([stream.width, stream.height], [1920, 1080]);
  assert.ok(statSync(join(pub.out, 'media', 'film', `${SETTINGS.filmName}.mp4`)).size < 100 * 1024 * 1024);
});

test('the public page refuses a With Prompt cut and a film of another size', async () => {
  const shared = { root: fx, config, cutlist, copy, manifest: join(fx, 'manifest.json'), portfolio: join(fx, 'none'), out: join(fx, 'out-refused') };
  await assert.rejects(buildReview({ ...shared, film: join(fx, 'portfolio', 'Weather App - With Prompt - 1920x1080.mp4') }), /Without Prompt cut and no other/);
  await assert.rejects(buildReview({ ...shared, film: join(fx, 'previews', 'Weather App - Preview 01 - Animatic - 960x540.mp4') }), /not 1920 by 1080/);
});

test('the public page never carries the working address, and has no address line while host.public is null', () => {
  for (const built of [pub, pubRecorded]) {
    for (const file of walk(built.out)) {
      const bytes = readFileSync(file).toString('latin1');
      assert.ok(!bytes.includes('working.invalid'), `${file} carries the working address`);
    }
    assert.doesNotMatch(page(built), /id="address"/);
    assert.doesNotMatch(page(built), /https?:\/\//);
  }
});

test('the second sentence gives the time in the cut and the recorded day\'s date, once a recorded day plays', () => {
  const html = page(pubRecorded);
  assert.ok(html.includes(`<p>${WORDS.showcaseDay}</p><p>The map at 0:50 in the film plays real data, recorded live on December 4, 2026.</p>`));
  assert.equal(clock(50.295052), '0:50');
  assert.equal(clock(3017 / 60), '0:50');
});

test('the committed cut and config: the real-data shot starts at 0:50', () => {
  const real = JSON.parse(readFileSync(join(ROOT, 'cut', 'CUTLIST.json'), 'utf8'));
  const realConfig = JSON.parse(readFileSync(join(ROOT, 'config', 'showcase.json'), 'utf8'));
  const cue = real.cues.find((c) => c.id === realConfig.film.realDataShot);
  assert.equal(clock(cue.frame / real.fps), '0:50');
});

test('no file in either output carries a maker\'s record', () => {
  // The fixture's own files do carry one, so the test would see it if it came through.
  assert.match(JSON.stringify(probe(join(fx, 'portfolio', `${SETTINGS.filmName}.mp4`)).format.tags), new RegExp(RECORD));
  if (EXIFTOOL) for (const name of ['screen.png', 'kind.jpg']) assert.ok(readFileSync(join(fx, 'pictures', name)).toString('latin1').includes(RECORD), `${name} of the fixture carries no record`);
  let seen = 0;
  for (const built of [working, pub, pubRecorded]) {
    for (const file of walk(built.out).filter((f) => /\.(jpg|mp4)$/.test(f))) {
      seen += 1;
      const bytes = readFileSync(file).toString('latin1');
      for (const mark of [RECORD, 'c2pa', 'jumb', 'Exif', 'ns.adobe.com', 'Lavf', 'Lavc', 'x264', 'Software', 'erplexity']) assert.ok(!bytes.includes(mark), `${file} carries "${mark}"`);
      const facts = probe(file);
      const formatTags = Object.keys(facts.format.tags ?? {}).filter((key) => !['major_brand', 'minor_version', 'compatible_brands'].includes(key));
      assert.deepEqual(formatTags, [], `${file}: tags of the file`);
      for (const stream of facts.streams) {
        const tags = Object.entries(stream.tags ?? {}).filter(([key]) => !['language', 'handler_name', 'vendor_id'].includes(key));
        assert.deepEqual(tags, [], `${file}: tags of a stream`);
        assert.ok(['VideoHandler', 'SoundHandler', undefined].includes(stream.tags?.handler_name), `${file}: ${stream.tags?.handler_name}`);
      }
      if (EXIFTOOL) {
        const fields = JSON.parse(run('exiftool', ['-j', '-G', file]))[0];
        const named = Object.keys(fields).filter((key) => /Artist|Author|Creator|Software|Comment|Title|Copyright|Encoder|Description|Make|Model|XMP|EXIF|JUMBF|C2PA/i.test(key) && !/^(File|ExifTool|Composite):/.test(key) && !/:HandlerDescription$/.test(key)); // the handler's name is the container's own word, checked above
        assert.deepEqual(named, [], `${file}: ${named.join(', ')}`);
      }
    }
  }
  assert.ok(seen >= 20);
});

test('pictures are at most 1568 px on the long side, and every one is lazy; every video waits with a poster', () => {
  for (const built of [working, pub]) {
    for (const file of walk(built.out).filter((f) => f.endsWith('.jpg'))) {
      const stream = probe(file).streams[0];
      assert.ok(Math.max(stream.width, stream.height) <= SETTINGS.pictureLongSidePx, `${file} is ${stream.width} by ${stream.height}`);
    }
    const html = page(built);
    const imgs = html.match(/<img [^>]*>/g) ?? [];
    assert.ok(imgs.length >= 3);
    for (const img of imgs) assert.match(img, /loading="lazy"/);
    const videos = html.match(/<video [^>]*>/g) ?? [];
    assert.ok(videos.length >= 2);
    for (const video of videos) {
      assert.match(video, /preload="none"/);
      const poster = /poster="([^"]+)"/.exec(video)?.[1];
      assert.ok(poster && existsSync(join(built.out, decodeURIComponent(poster))), `no poster: ${video}`);
    }
  }
  const long = probe(join(pub.out, 'media', 'screens', 'desktop', '01-now.jpg')).streams[0];
  assert.deepEqual([long.width, long.height], [1568, 882]);
  const tall = probe(join(pub.out, 'media', 'screens', 'iphone', '09-map-rain.jpg')).streams[0];
  assert.equal(tall.height, 1568);
});

test('no outside request and relative paths only', () => {
  for (const built of [working, pub, pubRecorded]) {
    const html = page(built);
    const refs = [...html.matchAll(/\s(?:src|href|poster)="([^"]*)"/g)].map((m) => m[1]);
    assert.ok(refs.length > 5);
    for (const ref of refs) {
      if (built === working && ref === WORKING_ADDRESS) continue; // the address line is a link a visitor follows, not a request
      if (ref === 'data:,') continue; // the empty icon, so no icon is asked of the server
      assert.doesNotMatch(ref, /^(?:[a-z]+:|\/)/i, `not a relative path: ${ref}`);
      assert.ok(existsSync(join(built.out, decodeURIComponent(ref))), `missing: ${ref}`);
    }
    const css = readFileSync(join(built.out, 'page.css'), 'utf8');
    const script = readFileSync(join(built.out, 'page.js'), 'utf8');
    for (const text of [css.replace(CARRIED, ''), script]) assert.doesNotMatch(text, /https?:|\/\/[a-z]|@import|fetch\(|XMLHttpRequest|import\(/i);
    // The one address in the style sheet is the typeface, carried inside it, so a sandboxed frame has it too.
    const urls = [...css.matchAll(/url\(['"]?([^'")]+)/g)].map((m) => m[1]);
    assert.equal(urls.length, 1);
    assert.ok(urls[0].startsWith('data:font/woff2;base64,'));
    assert.ok(Buffer.from(urls[0].slice('data:font/woff2;base64,'.length), 'base64').equals(readFileSync(join(ROOT, 'public', 'fonts', 'InterVariable.woff2'))), 'the typeface is not the app\'s');
    assert.ok(existsSync(join(built.out, 'fonts', 'LICENSE.txt')));
    assert.doesNotMatch(script, /Math\.random|Date\.now|performance\.now/);
  }
});

test('no banned word or mark in either page, and the screens and kinds carry the app\'s own words', () => {
  for (const built of [working, pub, pubRecorded]) {
    for (const file of walk(built.out)) {
      const bytes = readFileSync(file).toString('latin1');
      assert.doesNotMatch(bytes, /perplexity/i, `${file} names a maker`);
      assert.doesNotMatch(file.slice(built.out.length), /perplexity|[!\u2014]/i);
    }
    for (const file of walk(built.out).filter((f) => /\.(html|css|js|json)$/.test(f))) {
      const text = readFileSync(file, 'utf8').replace(CARRIED, '');
      assert.doesNotMatch(text, /\u2014|&mdash;|&#8212;|&#x2014;/i, `${file} has an em dash`);
      assert.doesNotMatch(text, /claude|anthropic|openai|chatgpt|\bAI\b|ffmpeg|ffprobe|playwright|vite\b|chromium|node\.js|\bnpm\b|generated (?:by|with)|built (?:by|with)|made (?:by|with)|powered by/i, `${file} names a tool or a builder`);
    }
    const words = visible(page(built));
    assert.doesNotMatch(words, /!/, 'an exclamation point');
    assert.doesNotMatch(words, /\bkm\b|kilomet|hPa|°C|Celsius|\bmb\b|m\/s|millimet|\bmm\b/);
  }
  const html = page(pub);
  assert.ok(html.includes(`<span class="name">${copy.screen.now}</span>`));
  assert.ok(html.includes(`<span class="name">${copy.mapScreen(copy.layer.rain)}</span>`));
  assert.ok(html.includes(`<span class="name">${copy.condition.sunny}</span>`));
  assert.ok(html.includes(`<span class="name">${copy.condition.stars}</span><span class="more">${copy.note.stars[1]}</span>`));
  // An approved picture says so; a capture swapped in by its line of the manifest does not.
  assert.equal(html.split(`<span class="mark">${WORDS.approved}</span>`).length - 1, 3);
  assert.equal(WORDS.approved, 'Approved picture');
  assert.match(html.slice(html.indexOf(copy.note.stars[1]) - 600, html.indexOf(copy.note.stars[1])), /<video /);
});

test('the names of the 16 screens and the 25 kinds come from src/ui/copy.ts, and the first manifest holds a line for each', () => {
  const names = screenNames(copy);
  assert.equal(names.length, 16);
  assert.equal(new Set(names).size, 16);
  const kinds = Object.keys(JSON.parse(readFileSync(join(ROOT, 'config', 'showcase.json'), 'utf8')).kinds);
  assert.equal(kinds.length, 25);
  const labels = kinds.map((kind) => Object.values(kindName(copy, kind)).join(' / '));
  assert.equal(new Set(labels).size, 25, 'two kinds read the same on the page');
  const first = firstManifest();
  assert.equal(first.tiles.filter((t) => t.section === 'screens').length, 48);
  assert.deepEqual(first.tiles.filter((t) => t.section === 'kinds').map((t) => t.id).sort(), [...kinds].sort());
  for (const tile of first.tiles) assert.ok(existsSync(join(ROOT, tile.source)), tile.source);
  const committed = JSON.parse(readFileSync(join(ROOT, 'review', 'review-manifest.json'), 'utf8'));
  for (const tile of committed.tiles) assert.ok(existsSync(join(ROOT, tile.source)), tile.source);
  // One line a tile, so a capture is swapped in by changing one line.
  const lines = readFileSync(join(ROOT, 'review', 'review-manifest.json'), 'utf8').split('\n').filter((line) => line.includes('"section"'));
  assert.equal(lines.length, committed.tiles.length);
});

test('the page is not part of the app: the source names nothing under dist/, and the script line is in package.json', () => {
  const source = readFileSync(join(ROOT, 'tools', 'review.mjs'), 'utf8');
  assert.doesNotMatch(source, /ROOT, 'dist'|root, 'dist'|DIST/);
  for (const built of [working, pub]) assert.ok(!built.files.some((file) => file.startsWith('dist/')));
  assert.equal(JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')).scripts.review, 'node tools/review.mjs');
  for (const file of ['page.html', 'page.css', 'page.js']) assert.doesNotMatch(readFileSync(join(ROOT, 'review', file), 'utf8'), /perplexity|\u2014/i);
});
