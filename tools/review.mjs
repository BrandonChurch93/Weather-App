// npm run review: the review page, built from review/ to plain static files.
//   npm run review                                   the public page, to review-page/
//   npm run review -- --working --previews <dir>     the working page, to out/work/review-working/
// Other flags: --address <url> (working page only), --film <file>, --portfolio <dir>,
// --manifest <file>, --out <dir>.
// kit/05-ARCHITECTURE.md, Hosting and the live address; kit/09-QA-GAUNTLET.md, row H3a.
// The page is never part of the app's folder dist/ and never part of a hash.
// Every picture and video is encoded again with its record stripped. It needs
// ffmpeg and ffprobe on the path.
import { spawnSync } from 'node:child_process';
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { basename, dirname, isAbsolute, join, relative, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');

/** The settings of the page's build. None of them is a key of the config. */
export const SETTINGS = {
  pictureLongSidePx: 1568, // the lead's brief: pictures at most 1568 px on the long side
  pictureQuality: 3, // ffmpeg's scale for JPEG, 2 (best) to 31
  videoCrf: 20,
  filmCrf: 18,
  filmSize: { width: 1920, height: 1080 }, // kit/09-QA-GAUNTLET.md, row H3a
  filmMaxBytes: 100 * 1024 * 1024, // under 100 MiB (the same row)
  filmName: 'Weather App - Portfolio Video - 1920x1080', // kit/05-ARCHITECTURE.md, Hosting and the live address
  posterAtShare: 0.25, // a video's poster is its frame at this share of its length
  zone: 'America/Denver', // the recorded day's date is said in Mountain Time
};

/** The sizes, in the kit's order, with the names of the devices. */
export const SIZES = [
  { id: 'desktop', word: 'Desktop', grid: 'grid' },
  { id: 'ipad', word: 'iPad', grid: 'grid' },
  { id: 'iphone', word: 'iPhone', grid: 'grid tall' },
];

/** The 16 screens in the kit's order, as the approved pictures are numbered and named. */
const SCREEN_FILES = ['Now', 'Tonight', 'This Week', 'Wind', 'Humidity', 'Pressure', 'Sun', 'Moon', 'Map Rain', 'Map Temperature', 'Map Wind', 'Map Cloud', 'Storm', 'Warning', 'Search', 'Places'];

/** The approved close-up of each of the 25 kinds, under references/approved/showcases/. */
const KIND_FILES = {
  sunny: 'Sunny.jpg',
  partly_cloudy: 'Partly Cloudy.jpg',
  cloudy: 'Cloudy.jpg',
  rain: 'Rain.jpg',
  showers: 'Showers.jpg',
  rainbow: 'Rain With a Rainbow.jpg',
  heavy_rain: 'Heavy Rain.jpg',
  thunderstorm: 'Thunderstorm.jpg',
  snow: 'Snow.jpg',
  blizzard: 'Blizzard.jpg',
  ice: 'Freezing Rain and Sleet.jpg',
  fog: 'Fog.png',
  haze: 'Haze.jpg',
  smoke: 'Smoke.jpg',
  dust: 'Dust.png',
  windy: 'Windy.png',
  hot: 'Hot.jpg',
  cold: 'Cold.jpg',
  tornado: 'Tornado.jpg',
  hurricane: 'Hurricane.jpg',
  clear_night: 'Clear Night.png',
  stars: 'Clear Night Moon Down.png',
  partly_cloudy_night: 'Partly Cloudy Night.jpg',
  full_moon: 'Full Moon.png',
  northern_lights: 'Northern Lights.jpg',
};

/** The page's own words. The names of screens and kinds are not here: they come from src/ui/copy.ts. */
export const WORDS = {
  working: 'Working review',
  showcaseDay: 'The weather in the film is a showcase day made for it.', // kit/spec/FILM.md, The real-data line
  recordedDay: (time, date) => `The map at ${time} in the film plays real data, recorded live on ${date}.`,
  notMade: 'Not made yet.',
  approved: 'Approved picture',
  film: 'The film',
  address: 'The app',
  loop: 'The portfolio loop',
  loopVideo: 'Loop',
  loopPicture: 'Screenshot',
  screens: 'The screens',
  kinds: 'The weather',
  family: 'The small family',
  previews: 'Previews',
  preview: (number) => `Preview ${number}`,
};

/** The font's address as review/page.css writes it; the build puts the font's own bytes in its place. */
const FONT_URL = 'fonts/InterVariable.woff2';
const VIDEO = /\.(mp4|mov|webm|m4v)$/i;
const PREVIEW = /^Weather App - Preview (\d+) - (.+) - (\d+)x(\d+)\.mp4$/;

function run(cmd, args) {
  const done = spawnSync(cmd, args, { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  if (done.error) throw new Error(`${cmd} did not start: ${done.error.message}`);
  if (done.status !== 0) throw new Error(`${cmd} failed: ${done.stderr.trim().split('\n').slice(-3).join(' | ')}`);
  return done.stdout;
}

const esc = (text) => String(text).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const href = (path) => path.split('/').map(encodeURIComponent).join('/');
const slug = (text) => text.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

/** The app's own words, read from src/ui/copy.ts (the table is TypeScript with no import of its own). */
export async function appCopy(root = ROOT) {
  const source = readFileSync(join(root, 'src', 'ui', 'copy.ts'), 'utf8');
  const { transformWithOxc } = await import(pathToFileURL(join(ROOT, 'node_modules', 'vite', 'dist', 'node', 'index.js')).href);
  const plain = await transformWithOxc(source, 'copy.ts');
  const module = await import(`data:text/javascript;base64,${Buffer.from(plain.code).toString('base64')}`);
  return module.copy;
}

/** The names of the 16 screens, in order, from the app's words. */
export function screenNames(copy) {
  const s = copy.screen;
  return [s.now, s.tonight, s.thisWeek, s.wind, s.humidity, s.pressure, s.sun, s.moon, ...Object.values(copy.layer).map((layer) => copy.mapScreen(layer)), s.storm, s.warning, s.search, s.places];
}

/** The name of a kind, and a second line that tells apart the kinds whose word is the same. */
export function kindName(copy, kind) {
  const note = copy.note[kind];
  const night = kind === 'clear_night' || kind === 'partly_cloudy_night';
  return { name: copy.condition[kind], more: Array.isArray(note) ? note[note.length - 1] : night ? copy.title.tonight : '' };
}

/** The manifest as the tool first writes it: every tile from the approved pictures. */
export function firstManifest() {
  const tiles = [];
  for (const size of SIZES) {
    SCREEN_FILES.forEach((name, index) => {
      const number = String(index + 1).padStart(2, '0');
      const dir = join(ROOT, 'references', 'approved', 'screens', size.id);
      const file = existsSync(dir) ? readdirSync(dir).find((f) => f.startsWith(`Weather App - ${size.word} ${number} ${name} - `)) : undefined;
      if (file) tiles.push({ section: 'screens', size: size.id, id: number, source: `references/approved/screens/${size.id}/${file}`, approved: true });
    });
  }
  for (const [kind, tail] of Object.entries(KIND_FILES)) {
    const dir = join(ROOT, 'references', 'approved', 'showcases');
    const stem = `Weather App - Showcase ${tail.replace(/\.\w+$/, '')} - `;
    const file = existsSync(dir) ? readdirSync(dir).find((f) => f.startsWith(stem)) : undefined;
    if (file) tiles.push({ section: 'kinds', id: kind, source: `references/approved/showcases/${file}`, approved: true });
  }
  return {
    schema: 'weather-app/review-manifest 1',
    how: 'One line a tile. To swap in a capture from the build, change that line: set `source` to the capture (a picture or a clip, from the repo root) and set `approved` to false. Sections: screens (with `size`), kinds, family. `npm run review` reads this file and writes it only when it is missing.',
    tiles,
  };
}

function writeManifest(path, manifest) {
  const lines = manifest.tiles.map((tile) => `    ${JSON.stringify(tile)}`);
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, `{\n  "schema": ${JSON.stringify(manifest.schema)},\n  "how": ${JSON.stringify(manifest.how)},\n  "tiles": [\n${lines.join(',\n')}\n  ]\n}\n`);
}

function probe(file) {
  const out = JSON.parse(run('ffprobe', ['-v', 'error', '-print_format', 'json', '-show_format', '-show_streams', file]));
  const video = out.streams.find((s) => s.codec_type === 'video');
  return { width: video?.width, height: video?.height, seconds: Number(out.format.duration ?? 0), raw: out };
}

const BITEXACT = ['-map_metadata', '-1', '-map_chapters', '-1', '-fflags', '+bitexact', '-flags:v', '+bitexact'];

/** A picture, encoded again as JPEG with nothing carried over, at most the long side of the settings. */
export function encodePicture(source, target) {
  const max = SETTINGS.pictureLongSidePx;
  mkdirSync(dirname(target), { recursive: true });
  run('ffmpeg', ['-v', 'error', '-y', '-i', source, ...BITEXACT, '-vf', `scale=w='min(iw,${max})':h='min(ih,${max})':force_original_aspect_ratio=decrease:flags=lanczos,format=yuvj420p`, '-frames:v', '1', '-q:v', String(SETTINGS.pictureQuality), '-f', 'image2', target]);
}

/** A video, encoded again with nothing carried over: no tags, no chapters, no note of the encoder in the stream. */
export function encodeVideo(source, target, crf = SETTINGS.videoCrf) {
  mkdirSync(dirname(target), { recursive: true });
  const sound = probe(source).raw.streams.some((s) => s.codec_type === 'audio');
  run('ffmpeg', [
    '-v', 'error', '-y', '-i', source, '-map', '0:v:0', ...(sound ? ['-map', '0:a:0'] : []), ...BITEXACT,
    '-c:v', 'libx264', '-preset', 'medium', '-crf', String(crf), '-pix_fmt', 'yuv420p', '-bsf:v', 'filter_units=remove_types=6',
    ...(sound ? ['-c:a', 'aac', '-b:a', '160k', '-flags:a', '+bitexact'] : []),
    '-movflags', '+faststart', target,
  ]);
  blankCompressorName(target);
}

/**
 * The description of the picture track holds a 32-byte name of the encoder
 * ("compressor name"), which the stripping of tags does not reach. It is a
 * field of fixed size, 50 bytes into the sample entry, so it is set to zeros
 * in place: no other byte of the file moves.
 */
function blankCompressorName(file) {
  const bytes = readFileSync(file);
  let changed = false;
  for (let at = bytes.indexOf('stsd', 0, 'latin1'); at >= 0; at = bytes.indexOf('stsd', at + 4, 'latin1')) {
    if (bytes.toString('latin1', at + 16, at + 20) !== 'avc1') continue;
    bytes.fill(0, at + 62, at + 94);
    changed = true;
  }
  if (changed) writeFileSync(file, bytes);
}

/** The poster of a video: one frame of the copy, through the pictures' path. */
function encodePoster(video, target, seconds) {
  mkdirSync(dirname(target), { recursive: true });
  const max = SETTINGS.pictureLongSidePx;
  run('ffmpeg', ['-v', 'error', '-y', '-ss', (seconds * SETTINGS.posterAtShare).toFixed(3), '-i', video, ...BITEXACT, '-vf', `scale=w='min(iw,${max})':h='min(ih,${max})':force_original_aspect_ratio=decrease:flags=lanczos,format=yuvj420p`, '-frames:v', '1', '-q:v', String(SETTINGS.pictureQuality), '-f', 'image2', target]);
}

/** minutes:seconds, as "0:50". */
export const clock = (seconds) => `${Math.floor(seconds / 60)}:${String(Math.floor(seconds % 60)).padStart(2, '0')}`;

/** The second sentence, or null while no recorded day plays in the cut. */
export function recordedSentence({ config, cutlist, root = ROOT, copy }) {
  const day = config.film?.realDataDay;
  const cue = cutlist?.cues?.find((c) => c.id === config.film?.realDataShot);
  if (!day || !cue) return null;
  const record = join(root, 'data', 'recorded', day, 'manifest.json');
  if (!existsSync(record)) return null;
  const instant = new Date(JSON.parse(readFileSync(record, 'utf8')).instant);
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: SETTINGS.zone, year: 'numeric', month: 'numeric', day: 'numeric' }).formatToParts(instant).map((p) => [p.type, p.value]));
  const frame = cue.frame ?? cue.from_frame ?? cue.at_frame;
  const seconds = cue.from_s ?? cue.seconds_in ?? cue.s ?? (frame !== undefined ? frame / cutlist.fps : cutlist.shots?.find((s) => s.starts_on === cue.id)?.from_s);
  if (seconds === undefined) return null;
  return WORDS.recordedDay(clock(seconds), `${copy.month[Number(parts.month) - 1]} ${parts.day}, ${parts.year}`);
}

/** The numbered previews of a folder, in the order they were made. */
export function findPreviews(dir) {
  if (!dir || !existsSync(dir)) return [];
  return readdirSync(dir)
    .map((file) => ({ file, match: PREVIEW.exec(file) }))
    .filter((entry) => entry.match)
    .map(({ file, match }) => ({ file: join(dir, file), name: file, number: match[1], what: match[2] }))
    .sort((a, b) => Number(a.number) - Number(b.number) || a.name.localeCompare(b.name));
}

/**
 * Builds one page. `working` false is the public page. Returns what it wrote.
 * Every path is a flag so a test can build from a small fixture.
 */
export async function buildReview(options = {}) {
  const root = options.root ?? ROOT;
  const working = Boolean(options.working);
  const out = resolve(options.out ?? (working ? join(ROOT, 'out', 'work', 'review-working') : join(ROOT, 'review-page')));
  const config = options.config ?? JSON.parse(readFileSync(join(root, 'config', 'showcase.json'), 'utf8'));
  const cutlist = options.cutlist ?? (existsSync(join(root, 'cut', 'CUTLIST.json')) ? JSON.parse(readFileSync(join(root, 'cut', 'CUTLIST.json'), 'utf8')) : null);
  const copy = options.copy ?? (await appCopy(ROOT));
  const manifestPath = resolve(options.manifest ?? join(ROOT, 'review', 'review-manifest.json'));
  if (!existsSync(manifestPath)) writeManifest(manifestPath, firstManifest());
  const manifest = JSON.parse(readFileSync(manifestPath, 'utf8'));
  const from = (source) => (isAbsolute(source) ? source : join(root, source));

  if (existsSync(out)) rmSync(out, { recursive: true, force: true });
  mkdirSync(out, { recursive: true });
  const written = [];

  // The page's own files and the app's typeface.
  // The typeface is written into the style sheet itself. A page inside a sandboxed frame has no
  // origin of its own, and a browser gives such a page no font from a file beside it.
  copyFileSync(join(ROOT, 'review', 'page.js'), join(out, 'page.js'));
  const font = readFileSync(join(ROOT, 'public', 'fonts', 'InterVariable.woff2')).toString('base64');
  const css = readFileSync(join(ROOT, 'review', 'page.css'), 'utf8');
  if (!css.includes(FONT_URL)) throw new Error(`review/page.css does not name ${FONT_URL}.`);
  writeFileSync(join(out, 'page.css'), css.replace(FONT_URL, `data:font/woff2;base64,${font}`));
  mkdirSync(join(out, 'fonts'), { recursive: true });
  copyFileSync(join(ROOT, 'public', 'fonts', 'LICENSE.txt'), join(out, 'fonts', 'LICENSE.txt'));

  const picture = (source, target) => {
    encodePicture(source, join(out, target));
    const { width, height } = probe(join(out, target));
    written.push(target);
    return { src: target, width, height };
  };
  const video = (source, target, crf) => {
    encodeVideo(source, join(out, target), crf);
    const { width, height, seconds } = probe(join(out, target));
    const poster = target.replace(/\.mp4$/, '.jpg');
    encodePoster(join(out, target), join(out, poster), seconds);
    written.push(target, poster);
    return { src: target, poster, width, height, seconds };
  };
  const videoTag = (v) => `<video controls playsinline preload="none" poster="${href(v.poster)}" width="${v.width}" height="${v.height}"><source src="${href(v.src)}" type="video/mp4"></video>`;
  const imgTag = (p, alt) => `<a href="${href(p.src)}"><img loading="lazy" decoding="async" src="${href(p.src)}" width="${p.width}" height="${p.height}" alt="${esc(alt)}"></a>`;
  const caption = (name, more, approved) => `<figcaption><span class="name">${esc(name)}</span>${more ? `<span class="more">${esc(more)}</span>` : ''}${approved ? `<span class="mark">${esc(WORDS.approved)}</span>` : ''}</figcaption>`;
  /** One tile of the manifest: a picture, or a clip with its poster. */
  const tile = (entry, target, name, more) => {
    const source = from(entry.source);
    if (!existsSync(source)) return '';
    const body = VIDEO.test(source) ? videoTag(video(source, `${target}.mp4`)) : imgTag(picture(source, `${target}.jpg`), more ? `${name}, ${more}` : name);
    return `<figure class="tile">${body}${caption(name, more, entry.approved)}</figure>`;
  };
  const none = `<p class="none">${esc(WORDS.notMade)}</p>`;
  /** A section of the page: left out of the public page while it has nothing, one plain line on the working page. */
  const section = (id, heading, body) => {
    if (!body && !working) return '';
    return `<section class="panel" id="${id}">\n<h2>${esc(heading)}</h2>\n${body || none}\n</section>`;
  };

  const previews = working ? findPreviews(options.previews) : [];
  const sections = [];
  const made = [];

  // 1. The film, or on the working page the newest numbered preview.
  if (working) {
    const newest = previews[previews.length - 1];
    if (newest) {
      const v = video(newest.file, `media/previews/${newest.name}`);
      newest.copy = v;
      sections.push(`<section class="panel lead" id="film">\n${videoTag(v)}\n<p class="caption"><span class="name">${esc(WORDS.preview(newest.number))}</span><span class="more">${esc(newest.what)}</span></p>\n</section>`);
      made.push('film');
    } else {
      sections.push(section('film', WORDS.film, ''));
    }
  } else {
    const film = options.film ?? [join(root, 'portfolio', `${SETTINGS.filmName}.mp4`)].find((file) => existsSync(file));
    if (film) {
      if (/with prompt/i.test(basename(film))) throw new Error('The public page shows the Without Prompt cut and no other.');
      const v = video(film, `media/film/${SETTINGS.filmName}.mp4`, SETTINGS.filmCrf);
      const bytes = statSync(join(out, v.src)).size;
      if (v.width !== SETTINGS.filmSize.width || v.height !== SETTINGS.filmSize.height) throw new Error(`The page's copy of the film is ${v.width} by ${v.height}, not ${SETTINGS.filmSize.width} by ${SETTINGS.filmSize.height}.`);
      if (bytes >= SETTINGS.filmMaxBytes) throw new Error(`The page's copy of the film is ${bytes} bytes, not under 100 MiB.`);
      const second = recordedSentence({ config, cutlist, root, copy });
      sections.push(`<section class="panel lead" id="film">\n${videoTag(v)}\n<div class="words"><p>${esc(WORDS.showcaseDay)}</p>${second ? `<p>${esc(second)}</p>` : ''}</div>\n</section>`);
      made.push('film');
    }
  }

  // 2. The app's address. The working address is never written on the public page.
  const address = working ? options.address : config.host?.public;
  if (address) made.push('address');
  // The line is left out of either page while there is no address to write.
  if (address) sections.push(`<section class="panel address" id="address">\n<h2>${esc(WORDS.address)}</h2>\n<p><a href="${esc(address)}" rel="noreferrer">${esc(address)}</a></p>\n</section>`);

  // 3. The portfolio loop and its screenshot.
  {
    const dir = options.portfolio ?? join(root, 'portfolio');
    const files = existsSync(dir) ? readdirSync(dir) : [];
    const loop = files.find((f) => /^Weather App - Portfolio Looping Video - .+\.(mp4|webm|mov)$/.test(f));
    const shot = files.find((f) => /^Weather App - Portfolio Screenshot - .+\.(png|jpe?g|webp)$/.test(f));
    const parts = [];
    if (loop) parts.push(`<figure class="tile">${videoTag(video(join(dir, loop), `media/portfolio/${loop.replace(/\.\w+$/, '')}.mp4`))}${caption(WORDS.loopVideo, '', false)}</figure>`);
    if (shot) parts.push(`<figure class="tile">${imgTag(picture(join(dir, shot), `media/portfolio/${shot.replace(/\.\w+$/, '')}.jpg`), WORDS.loopPicture)}${caption(WORDS.loopPicture, '', false)}</figure>`);
    if (parts.length) made.push('loop');
    sections.push(section('loop', WORDS.loop, parts.length ? `<div class="grid wide">\n${parts.join('\n')}\n</div>` : ''));
  }

  // 4. The 16 screens on the three sizes.
  {
    const names = screenNames(copy);
    const groups = [];
    for (const size of SIZES) {
      const tiles = manifest.tiles
        .filter((entry) => entry.section === 'screens' && entry.size === size.id)
        .map((entry) => tile(entry, `media/screens/${size.id}/${entry.id}-${slug(names[Number(entry.id) - 1] ?? entry.id)}`, names[Number(entry.id) - 1] ?? entry.id, ''))
        .filter(Boolean);
      if (tiles.length) groups.push(`<h3>${esc(size.word)}</h3>\n<div class="${size.grid}">\n${tiles.join('\n')}\n</div>`);
    }
    if (groups.length) made.push('screens');
    sections.push(section('screens', WORDS.screens, groups.join('\n')));
  }

  // 5. The 25 kinds.
  {
    const tiles = manifest.tiles
      .filter((entry) => entry.section === 'kinds' && copy.condition[entry.id])
      .map((entry) => {
        const { name, more } = kindName(copy, entry.id);
        return tile(entry, `media/kinds/${slug(entry.id)}`, name, more);
      })
      .filter(Boolean);
    if (tiles.length) made.push('kinds');
    sections.push(section('kinds', WORDS.kinds, tiles.length ? `<div class="grid">\n${tiles.join('\n')}\n</div>` : ''));
  }

  // 6. The small family: icons and glyphs.
  {
    const tiles = manifest.tiles
      .filter((entry) => entry.section === 'family')
      .map((entry) => tile(entry, `media/family/${slug(entry.id)}`, entry.name ?? '', ''))
      .filter(Boolean);
    if (tiles.length) made.push('family');
    sections.push(section('family', WORDS.family, tiles.length ? `<div class="grid tall">\n${tiles.join('\n')}\n</div>` : ''));
  }

  // 7. The numbered previews, in the order they were made. The working page only.
  if (working) {
    const tiles = previews.map((preview) => {
      const v = preview.copy ?? video(preview.file, `media/previews/${preview.name}`);
      return `<figure class="tile">${videoTag(v)}${caption(WORDS.preview(preview.number), preview.what, false)}</figure>`;
    });
    if (tiles.length) made.push('previews');
    sections.push(section('previews', WORDS.previews, tiles.length ? `<div class="grid wide">\n${tiles.join('\n')}\n</div>` : ''));
  }

  const html = readFileSync(join(ROOT, 'review', 'page.html'), 'utf8')
    .replace('{{title}}', esc(working ? `${config.name}, ${WORDS.working.toLowerCase()}` : config.name))
    .replace('{{name}}', esc(config.name))
    .replace('{{kicker}}', working ? `<p class="kicker">${esc(WORDS.working)}</p>` : '')
    .replace('{{sections}}', sections.filter(Boolean).join('\n'));
  writeFileSync(join(out, 'index.html'), html);
  return { out, working, made, files: ['index.html', 'page.css', 'page.js', 'fonts/LICENSE.txt', ...written], manifest: manifestPath };
}

function flag(name) {
  const at = process.argv.indexOf(`--${name}`);
  return at > 0 && process.argv[at + 1] && !process.argv[at + 1].startsWith('--') ? process.argv[at + 1] : undefined;
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const working = process.argv.includes('--working');
  if (!working && (flag('address') || flag('previews'))) {
    console.error('The public page takes no --address and no --previews: its address is host.public of the config, and it shows no preview.');
    process.exit(1);
  }
  try {
    const done = await buildReview({ working, previews: flag('previews'), address: flag('address'), film: flag('film'), portfolio: flag('portfolio'), manifest: flag('manifest'), out: flag('out') });
    console.log(`review: ${working ? 'working' : 'public'} page, ${done.files.length} files, in ${relative(process.cwd(), done.out) || '.'}`);
    console.log(`sections with something to show: ${done.made.join(', ') || 'none'}`);
  } catch (error) {
    console.error(`review: ${error.message}`);
    process.exit(1);
  }
}
