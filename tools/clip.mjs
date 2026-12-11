// npm run clip -- --out <path, no ending> --pane <folder> [--label <words>] [--mark <words>] [--crop x,y,w,h] [--pane <folder> ...]
//                  [--from n] [--to n] [--step n] [--scale 0.5 | --width 640] [--fps 12|15|20|30] [--slow n] [--source-fps 60]
//                  [--strip-every n] [--strip-cols 4] [--strip-width 1200] [--anchor topleft|center] [--stack] [--gaps]
//                  [--budget 150] [--work <folder>] [--font <file>] [--fresh]
//
// The one clip command (the lead's order of 10:43 AM MT, Dec 9, 2026): a short film of a motion from stills that are
// already drawn, and a strip of every nth frame of it. In: one folder of stills a pane (`npm run seq` writes
// f<frame>.png, the frame's sweep script writes k<frame>.png; any PNG or JPEG whose name ends in its frame number).
// Out: <out>.mp4 (h264, yuv420p, even sizes), <out>-strip.jpg and <out>.json (the record).
//
//   --pane     a folder of stills. Named more than once, the panes stand side by side, the same frame number in each.
//   --label    the words under the pane named last ("as it stands", a cell's name). Before any pane: under every pane.
//   --mark     the mark of the build under the pane named last. Left out, it is read from the folder (mark.txt, or the
//              records `npm run seq` writes); where neither is there the pane says "mark NOT READ", never a guess.
//   --crop     a box in the still's own pixels, cut before the scale (to the thing that moves).
//   --scale    of the stills (1 by default); or --width, the width of one pane in px.
//   --fps      frames a second of the film: a whole number from 5 to 60 that divides 60 (5, 6, 10, 12, 15, 20, 30, 60;
//              15 by default), so a seat keeps the frames it drew: every 5th frame of 60 a second at --fps 12, every
//              4th at 15, every 3rd at 20, every 2nd at 30 are real speed.
//   --slow n   every frame is held n frames (n times slower). The speed is said under the picture from the frames'
//              own step: `fps x step / (source-fps x slow)`. Frames unevenly spaced: the speed says NOT READ.
//   --stack    the panes stand one over the other, each with its words under it (for wide thin crops: a band 704 x 50).
//   --anchor   where a still smaller than its pane stands (a window that changes size): topleft (default) or center.
//   --gaps     a pane that lacks a frame another pane has is a NOT DRAWN cell and the clip is still made (exit 0).
//              Without it the clip is made and the exit is 1.
//
// No browser, no product code, nothing of src/: ffmpeg and ffprobe alone (both on the path). It is still a heavy run:
// `flock /tmp/heavy.lock npm run clip -- ...`. A frame laid out before whose stills and options are the same is not
// laid out again. The run stops cleanly after `--budget` seconds (150 by default, under the lock's 3 minutes) and
// exits 75 with frames owed: run the same line again until it ends 0. The last line of every run is its count line.
//
// This file stands alone (it reads nothing of tools/lib), so a seat can run it from any tree:
//   git show origin/agent/tools-compile:tools/clip.mjs > /tmp/clip.mjs && node /tmp/clip.mjs --out ... --pane ...
import { execFileSync, spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, renameSync, rmSync, statSync, symlinkSync, writeFileSync } from 'node:fs';
import { basename, dirname, join, resolve } from 'node:path';

const MORE_TO_DO = 75; // as `npm run seq`: frames are owed, run it again
const GAP = 8, PAD = 6, BACK = '0x101014', RED = '0x401414';
const LABEL = { size: 14, color: '0xFFE65A' }, SMALL = { size: 11, color: '0xC8C8C8' }, FOOT = { size: 13, color: '0xFFFFFF' };
const ADVANCE = 0.62; // of the size: the width of one letter of a fixed-width face, with a little to spare
const LINE = 1.35;
const began = Date.now();
const sha = (data) => createHash('sha256').update(data).digest('hex');
const even = (n) => n + (n % 2);
const say = (line) => console.log(line);
function stop(code, line) { console.error(line); say(`CLIP: NOT MADE: ${line}`); process.exit(code); }

// The words of the command line, in order: an option before any pane is for every pane.
const USAGE = 'Usage: npm run clip -- --out <path, no ending> --pane <folder> [--label <words>] [--mark <words>] [--crop x,y,w,h] [--pane <folder> ...] [--from n] [--to n] [--step n] [--scale s | --width px] [--fps 12|15|20|30] [--slow n] [--strip-every n] [--stack] [--budget 150] [--gaps] [--fresh]';
const words = process.argv.slice(2);
const one = {}, panes = [], every = {};
const FLAGS = new Set(['gaps', 'fresh', 'stack']);
const PER_PANE = new Set(['label', 'mark', 'crop']);
for (let i = 0; i < words.length; i += 1) {
  const word = words[i];
  if (!word.startsWith('--')) stop(2, `"${word}" is not an option. ${USAGE}`);
  const name = word.slice(2);
  if (FLAGS.has(name)) { one[name] = true; continue; }
  const value = words[i + 1];
  if (value === undefined) stop(2, `--${name} has no value. ${USAGE}`);
  i += 1;
  if (name === 'pane') panes.push({ folder: resolve(value) });
  else if (PER_PANE.has(name)) (panes.length ? panes[panes.length - 1] : every)[name] = value;
  else one[name] = value;
}
const KNOWN = new Set(['out', 'from', 'to', 'step', 'scale', 'width', 'fps', 'slow', 'source-fps', 'strip-every', 'strip-cols', 'strip-width', 'anchor', 'budget', 'work', 'font', 'gaps', 'fresh', 'stack']);
for (const name of Object.keys(one)) if (!KNOWN.has(name)) stop(2, `--${name} is not an option of this tool. ${USAGE}`);
if (!one.out || panes.length === 0) stop(2, USAGE);
if (panes.length > 4) stop(2, 'At most four panes in one clip.');
const whole = (name, fallback, least) => {
  const n = one[name] === undefined ? fallback : Number(one[name]);
  if (n !== null && (!Number.isInteger(n) || n < least)) stop(2, `--${name} is a whole number from ${least}.`);
  return n;
};
const fps = whole('fps', 15, 1);
if (fps < 5 || fps > 60 || 60 % fps !== 0) stop(2, '--fps is a whole number from 5 to 60 that divides 60 (5, 6, 10, 12, 15, 20, 30, 60).');
const slow = whole('slow', 1, 1), sourceFps = whole('source-fps', 60, 1), stepAsked = whole('step', 1, 1);
const from = whole('from', null, 0), to = whole('to', null, 0);
const stripCols = whole('strip-cols', 4, 1), stripWidth = whole('strip-width', 1200, 120), budget = whole('budget', 150, 0);
const anchor = one.anchor ?? 'topleft';
if (anchor !== 'topleft' && anchor !== 'center') stop(2, '--anchor is topleft or center.');
if (one.scale !== undefined && one.width !== undefined) stop(2, '--scale or --width, not both.');
const out = resolve(one.out);
if (/\.(mp4|jpg|json)$/i.test(out)) stop(2, '--out is a path with no ending: the tool writes <out>.mp4, <out>-strip.jpg and <out>.json.');
const name = basename(out);
const work = resolve(one.work ?? join('out', 'work', 'clip', name));

for (const tool of ['ffmpeg', 'ffprobe']) {
  if (spawnSync(tool, ['-version'], { stdio: 'ignore' }).status !== 0) stop(1, `${tool} is not on the path of this machine.`);
}
const ffmpeg = (args, cwd = work) => {
  const run = spawnSync('ffmpeg', ['-v', 'error', '-y', ...args], { cwd, encoding: 'utf8' });
  if (run.status !== 0) throw new Error(`ffmpeg ended ${run.status}: ${(run.stderr || '').trim().slice(0, 600)}`);
};

// A still's size, read from its own head (PNG) or asked of ffprobe (JPEG).
function sizeOf(file) {
  if (/\.png$/i.test(file)) {
    const head = readFileSync(file).subarray(0, 24);
    if (head.length < 24 || head.toString('latin1', 12, 16) !== 'IHDR') throw new Error(`${file} is not a PNG.`);
    return [head.readUInt32BE(16), head.readUInt32BE(20)];
  }
  const read = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', file], { encoding: 'utf8' }).trim().split(',').map(Number);
  if (read.length !== 2 || !(read[0] > 0 && read[1] > 0)) throw new Error(`${file}: no size read.`);
  return read;
}

// The mark of a pane's build: the words given, else the folder's own (mark.txt, or the records of `npm run seq`), else NOT READ.
function markOf(pane) {
  if (pane.mark !== undefined) return { words: pane.mark, from: 'the command line' };
  for (const file of ['mark.txt', 'MARK.txt']) {
    if (existsSync(join(pane.folder, file))) {
      const first = readFileSync(join(pane.folder, file), 'utf8').split('\n').map((line) => line.trim()).find(Boolean);
      if (first) return { words: first, from: file };
    }
  }
  try {
    const record = JSON.parse(readFileSync(join(pane.folder, `${basename(pane.frames[0].file).replace(/\.[^.]+$/, '')}.json`), 'utf8'));
    if (typeof record.codeHash === 'string' && typeof record.distHash === 'string') {
      return { words: `code ${record.codeHash.slice(0, 12)}, build ${record.distHash.slice(0, 12)}`, from: "the stills' own records" };
    }
  } catch { /* no record beside the still */ }
  return { words: 'mark NOT READ', from: null };
}

// The stills of each pane, by the frame number their names end in.
const lacking = [];
for (const [index, pane] of panes.entries()) {
  pane.label = pane.label ?? every.label ?? basename(pane.folder);
  if (pane.mark === undefined && every.mark !== undefined) pane.mark = every.mark;
  const cropWords = pane.crop ?? every.crop ?? null;
  pane.crop = cropWords === null ? null : cropWords.split(',').map(Number);
  if (pane.crop && (pane.crop.length !== 4 || pane.crop.some((n) => !Number.isInteger(n) || n < 0) || pane.crop[2] < 2 || pane.crop[3] < 2)) stop(2, `--crop is x,y,w,h in whole px (pane ${index + 1}: "${cropWords}").`);
  if (!existsSync(pane.folder) || !statSync(pane.folder).isDirectory()) stop(1, `Pane ${index + 1}: ${pane.folder} is not a folder.`);
  const byFrame = new Map();
  let unnamed = 0;
  for (const file of readdirSync(pane.folder).sort()) {
    if (!/\.(png|jpe?g)$/i.test(file)) continue;
    const found = /(\d+)\.[^.]+$/.exec(file);
    if (!found) { unnamed += 1; continue; }
    const frame = Number(found[1]);
    if (byFrame.has(frame)) stop(1, `Pane ${index + 1}: two stills of frame ${frame} (${byFrame.get(frame)} and ${file}).`);
    byFrame.set(frame, file);
  }
  pane.unnamed = unnamed;
  pane.all = byFrame;
}
const numbers = [...new Set(panes.flatMap((pane) => [...pane.all.keys()]))].sort((a, b) => a - b)
  .filter((frame) => (from === null || frame >= from) && (to === null || frame <= to));
const first = numbers[0];
const frames = numbers.filter((frame) => (frame - first) % stepAsked === 0);
if (frames.length < 2) stop(1, `Fewer than 2 frames to show (${frames.length}) in ${panes.map((pane) => pane.folder).join(', ')}${from !== null || to !== null ? ` between ${from ?? 'the first'} and ${to ?? 'the last'}` : ''}.`);
for (const [index, pane] of panes.entries()) {
  pane.frames = [];
  for (const frame of frames) {
    if (!pane.all.has(frame)) { lacking.push({ pane: index + 1, label: pane.label, frame }); continue; }
    const file = join(pane.folder, pane.all.get(frame));
    const [w, h] = sizeOf(file);
    // The crop, held inside the still (a window that changes size is smaller on some frames).
    const c = pane.crop ? [Math.min(pane.crop[0], w), Math.min(pane.crop[1], h)] : [0, 0];
    const cw = pane.crop ? Math.max(0, Math.min(pane.crop[2], w - c[0])) : w, ch = pane.crop ? Math.max(0, Math.min(pane.crop[3], h - c[1])) : h;
    pane.frames.push({ frame, file, w, h, cut: [c[0], c[1], cw, ch] });
  }
  if (pane.frames.length === 0) stop(1, `Pane ${index + 1} (${pane.folder}) holds none of the frames asked.`);
  pane.boxW = pane.crop ? pane.crop[2] : Math.max(...pane.frames.map((f) => f.w));
  pane.boxH = pane.crop ? pane.crop[3] : Math.max(...pane.frames.map((f) => f.h));
  const mark = markOf(pane);
  pane.markWords = mark.words; pane.markFrom = mark.from;
}
const scale = one.width !== undefined ? Number(one.width) / Math.max(...panes.map((pane) => pane.boxW)) : Number(one.scale ?? 1);
if (!(scale > 0 && scale <= 4)) stop(2, '--scale is above 0 and at most 4 (--width: a pane\'s width in px).');
for (const pane of panes) { pane.paneW = even(Math.max(2, Math.round(pane.boxW * scale))); pane.paneH = even(Math.max(2, Math.round(pane.boxH * scale))); }
const picH = Math.max(...panes.map((pane) => pane.paneH));
const stack = Boolean(one.stack); // one over the other: the lead's yes of 11:16 AM MT, Dec 9, 2026 (the sky's ask)
const canvasW = stack ? even(Math.max(...panes.map((pane) => pane.paneW))) : even(panes.reduce((sum, pane) => sum + pane.paneW, 0) + GAP * (panes.length - 1));

// The speed, from the frames' own step.
const steps = [...new Set(frames.slice(1).map((frame, i) => frame - frames[i]))];
const speed = steps.length === 1 ? (fps * steps[0]) / (sourceFps * slow) : null;
const speedWords = speed === null ? `frames unevenly spaced (steps ${steps.slice(0, 4).join(', ')}${steps.length > 4 ? '...' : ''}): speed NOT READ`
  : `every ${steps[0] === 1 ? '' : `${steps[0]}${steps[0] === 2 ? 'nd' : steps[0] === 3 ? 'rd' : 'th'} `}frame of ${sourceFps} a second${slow > 1 ? `, each held ${slow} frames` : ''}: ${Math.abs(speed - 1) < 0.005 ? 'real speed' : `${speed.toFixed(2)} of real speed`}`;

// Words under the picture: wrapped to the width they have, never cut.
const wrap = (text, width, size) => {
  const most = Math.max(8, Math.floor((width - 2 * PAD) / (size * ADVANCE)));
  const lines = [];
  let line = '';
  for (const word of String(text).split(/\s+/).filter(Boolean)) {
    let rest = word;
    while (rest.length > most) { if (line) { lines.push(line); line = ''; } lines.push(rest.slice(0, most)); rest = rest.slice(most); }
    if (line && line.length + 1 + rest.length > most) { lines.push(line); line = rest; } else line = line ? `${line} ${rest}` : rest;
  }
  if (line) lines.push(line);
  return lines.length ? lines : [''];
};
const high = (size) => Math.ceil(size * LINE);
const tall = (lines, size) => lines.length * high(size);
for (const pane of panes) { pane.labelLines = wrap(pane.label, stack ? canvasW : pane.paneW, LABEL.size); pane.markLines = wrap(pane.markWords, stack ? canvasW : pane.paneW, SMALL.size); }
const labelH = Math.max(...panes.map((pane) => tall(pane.labelLines, LABEL.size))), markH = Math.max(...panes.map((pane) => tall(pane.markLines, SMALL.size)));
const footOf = (frame, at) => wrap(`FRAME ${frame} (${at + 1} of ${frames.length}); ${fps} a second, ${speedWords}`, canvasW, FOOT.size);
const footH = Math.max(...frames.map((frame, at) => tall(footOf(frame, at), FOOT.size)));
// Where each pane and its words stand. Side by side: the words of every pane start on one line under the tallest
// picture. One over the other: each pane is a block of its picture, its label and its mark.
let across = 0, down = 0;
for (const [index, pane] of panes.entries()) {
  if (stack) {
    pane.x = 0; pane.cellH = pane.paneH; pane.padW = canvasW;
    pane.labelY = down + pane.paneH + PAD; pane.markY = pane.labelY + tall(pane.labelLines, LABEL.size);
    pane.padH = pane.paneH + PAD + tall(pane.labelLines, LABEL.size) + tall(pane.markLines, SMALL.size) + (index < panes.length - 1 ? GAP : 0);
    down += pane.padH;
  } else {
    pane.x = across; across += pane.paneW + GAP; pane.cellH = picH; pane.padW = pane.paneW + (index < panes.length - 1 ? GAP : 0); pane.padH = picH;
    pane.labelY = picH + PAD; pane.markY = picH + PAD + labelH;
  }
}
const bodyH = stack ? down : picH + PAD + labelH + markH; // the pictures and their words; the frame's own line stands under it
const shownH = stack ? bodyH : picH; // what a cell of the strip shows
const canvasH = even(bodyH + footH + PAD);

// The font: a fixed-width face, so the words' width is known before they are drawn.
function fontFile() {
  if (one.font) { if (!existsSync(one.font)) stop(1, `--font ${one.font} is not a file.`); return resolve(one.font); }
  const match = spawnSync('fc-match', ['-f', '%{file}', 'DejaVu Sans Mono:style=Book'], { encoding: 'utf8' });
  const found = [match.status === 0 ? match.stdout.trim() : '', '/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf', '/usr/share/fonts/dejavu/DejaVuSansMono.ttf',
    '/usr/share/fonts/truetype/liberation/LiberationMono-Regular.ttf', '/System/Library/Fonts/Menlo.ttc', '/System/Library/Fonts/Monaco.ttf', 'C:\\Windows\\Fonts\\consola.ttf'].find((file) => file && existsSync(file));
  if (!found) stop(1, 'No fixed-width font found on this machine: name one with --font <file>.');
  return found;
}
if (one.fresh) rmSync(work, { recursive: true, force: true });
mkdirSync(work, { recursive: true });
mkdirSync(dirname(out), { recursive: true });
const font = fontFile();
const fontName = `font${/\.ttc$/i.test(font) ? '.ttc' : '.ttf'}`;
if (!existsSync(join(work, fontName)) || sha(readFileSync(join(work, fontName))) !== sha(readFileSync(font))) copyFileSync(font, join(work, fontName));
// Each line is drawn alone from a file of its own (no word of it is read as an option, and no line break is drawn as a letter).
const draw = (file, lines, style, x, y) => lines.map((line, i) => {
  writeFileSync(join(work, `${file}-${i}.txt`), line);
  return `drawtext=fontfile=${fontName}:textfile=${file}-${i}.txt:expansion=none:fontsize=${style.size}:fontcolor=${style.color}:x=${x}:y=${y + i * high(style.size)}`;
}).join(',');
// The cell of a pane that lacks a frame: said in the picture.
const lacks = (pane, frame) => lacking.some((gap) => gap.pane === panes.indexOf(pane) + 1 && gap.frame === frame);
if (lacking.length > 0) {
  for (const [index, pane] of panes.entries()) {
    if (lacking.some((gap) => gap.pane === index + 1)) ffmpeg(['-f', 'lavfi', '-i', `color=c=${RED}:s=${pane.paneW}x${pane.cellH}`, '-frames:v', '1', '-vf', draw('notdrawn', ['NOT DRAWN'], { size: Math.max(10, Math.min(28, Math.floor(pane.paneW / 8))), color: '0xFF8080' }, PAD, PAD), `notdrawn${index}.png`]);
  }
}

// One frame laid out: its panes side by side, the words under them. Its name holds the key of all that made it.
const layout = JSON.stringify({ v: 1, ...(stack ? { stack: true } : {}), GAP, PAD, BACK, LABEL, SMALL, FOOT, LINE, anchor, scale, canvasW, canvasH, picH, fontSha: sha(readFileSync(font)).slice(0, 16), panes: panes.map((pane) => [pane.paneW, pane.paneH, pane.crop, pane.labelLines, pane.markLines]) });
const shaOfFile = new Map();
const fileSha = (file) => { if (!shaOfFile.has(file)) shaOfFile.set(file, sha(readFileSync(file))); return shaOfFile.get(file); };
const composed = [];
let reused = 0, drawn = 0, owed = 0;
for (const [at, frame] of frames.entries()) {
  const foot = footOf(frame, at);
  const sources = panes.map((pane) => (lacks(pane, frame) ? null : pane.frames.find((f) => f.frame === frame)));
  const key = sha(JSON.stringify([layout, foot, sources.map((source) => (source ? [fileSha(source.file), source.cut] : 'NOT DRAWN'))])).slice(0, 12);
  const file = `c${String(frame).padStart(6, '0')}-${key}.png`;
  composed.push(file);
  if (existsSync(join(work, file)) && statSync(join(work, file)).size > 0) { reused += 1; continue; }
  if ((Date.now() - began) / 1000 >= budget) { owed += 1; continue; }
  const inputs = [], chain = [];
  for (const [index, pane] of panes.entries()) {
    const source = sources[index];
    const tail = `pad=${pane.padW}:${pane.padH}`;
    if (!source || source.cut[2] < 1 || source.cut[3] < 1) {
      if (!source) inputs.push('-i', `notdrawn${index}.png`); else inputs.push('-f', 'lavfi', '-i', `color=c=${BACK}:s=${pane.paneW}x${pane.cellH}`);
      chain.push(`[${index}:v]${source ? 'trim=end_frame=1,' : ''}${tail}:0:0:color=${BACK},setsar=1[p${index}]`);
      continue;
    }
    inputs.push('-i', source.file);
    const [cx, cy, cw, ch] = source.cut;
    const sw = Math.max(1, Math.min(pane.paneW, Math.round(cw * scale))), sh = Math.max(1, Math.min(pane.paneH, Math.round(ch * scale)));
    const ox = anchor === 'center' ? Math.floor((pane.paneW - sw) / 2) : 0, oy = anchor === 'center' ? Math.floor((pane.cellH - sh) / 2) : 0;
    chain.push(`[${index}:v]crop=${cw}:${ch}:${cx}:${cy},scale=${sw}:${sh}:flags=lanczos,${tail}:${ox}:${oy}:color=${BACK},setsar=1[p${index}]`);
  }
  const stacked = panes.length > 1 ? `${panes.map((_, index) => `[p${index}]`).join('')}${stack ? 'vstack' : 'hstack'}=inputs=${panes.length}[row];[row]` : '[p0]';
  const words = [
    ...panes.map((pane, index) => draw(`label${index}`, pane.labelLines, LABEL, pane.x + PAD, pane.labelY)),
    ...panes.map((pane, index) => draw(`mark${index}`, pane.markLines, SMALL, pane.x + PAD, pane.markY)),
    draw('foot', foot, FOOT, PAD, bodyH),
  ];
  chain.push(`${stacked}pad=${canvasW}:${canvasH}:0:0:color=${BACK},${words.join(',')}[out]`);
  try {
    ffmpeg([...inputs, '-filter_complex', chain.join(';'), '-map', '[out]', '-frames:v', '1', `tmp-${file}`]);
    renameSync(join(work, `tmp-${file}`), join(work, file)); // whole or not there: the name is given last
  } catch (error) { rmSync(join(work, `tmp-${file}`), { force: true }); rmSync(join(work, file), { force: true }); stop(1, `frame ${frame} was not laid out: ${String(error.message).slice(0, 500)}`); }
  drawn += 1;
}
const record = {
  tool: 'tools/clip.mjs', name, out: { mp4: `${out}.mp4`, strip: `${out}-strip.jpg` }, work,
  panes: panes.map((pane) => ({ folder: pane.folder, label: pane.label, mark: pane.markWords, markFrom: pane.markFrom, crop: pane.crop, stills: pane.frames.length, namedNoFrame: pane.unnamed, pane: [pane.paneW, pane.paneH] })),
  frames: { first: frames[0], last: frames[frames.length - 1], count: frames.length, steps, list: frames }, fps, slow, sourceFps, speed, scale, anchor, stack, canvas: [canvasW, canvasH],
  notDrawn: lacking, reused, drawn, owed,
};
const lackWords = lacking.length ? `${lacking.length} NOT DRAWN (${lacking.slice(0, 6).map((gap) => `pane ${gap.pane} frame ${gap.frame}`).join(', ')}${lacking.length > 6 ? ', ...' : ''})` : '0 NOT DRAWN';
if (owed > 0) {
  writeFileSync(`${out}.json`, `${JSON.stringify({ ...record, ended: false }, null, 2)}\n`);
  say(`CLIP ${name}: OWED ${owed} of ${frames.length} frames after ${Math.round((Date.now() - began) / 1000)} s (the budget is ${budget} s; ${reused} reused, ${drawn} laid out, ${lackWords}); no mp4 yet: run the same line again; exit ${MORE_TO_DO}`);
  process.exit(MORE_TO_DO);
}

// The film: every frame held `slow` frames, h264, yuv420p, even sizes.
const run = join(work, 'run');
rmSync(run, { recursive: true, force: true });
mkdirSync(run);
let n = 0;
for (const file of composed) for (let hold = 0; hold < slow; hold += 1) { n += 1; symlinkSync(join(work, file), join(run, `${String(n).padStart(6, '0')}.png`)); }
ffmpeg(['-framerate', String(fps), '-i', join('run', '%06d.png'), '-c:v', 'libx264', '-preset', 'medium', '-crf', '18', '-pix_fmt', 'yuv420p', '-r', String(fps), '-movflags', '+faststart', '-an', `${out}.mp4`]);

// The strip: every nth frame, the picture alone with its frame number under it, and one line of what the panes are.
const nth = whole('strip-every', Math.max(1, Math.ceil(frames.length / 12)), 1);
const picked = frames.map((frame, at) => ({ frame, at })).filter((one_) => one_.at % nth === 0);
const cols = Math.min(stripCols, picked.length), rows = Math.ceil(picked.length / cols);
const cellW = even(Math.min(canvasW, Math.floor((stripWidth - GAP * (cols - 1)) / cols) - 1)), cellPic = even(Math.round(shownH * cellW / canvasW)), cellWords = high(SMALL.size) + 4;
const cellH = even(cellPic + cellWords);
const cells = [];
for (const { frame, at } of picked) {
  const cell = `s${composed[at].slice(1, -4)}-${cellW}.png`;
  cells.push(cell);
  if (existsSync(join(work, cell))) continue;
  ffmpeg(['-i', composed[at], '-vf', `crop=${canvasW}:${shownH}:0:0,scale=${cellW}:${cellPic}:flags=lanczos,pad=${cellW}:${cellH}:0:0:color=${BACK},${draw('cell', [`frame ${frame}`], SMALL, 4, cellPic + 3)}`, '-frames:v', '1', cell]);
}
const stripW = even(cols * cellW + GAP * (cols - 1));
const legend = wrap(`${name}: ${panes.map((pane, index) => `${panes.length > 1 ? `pane ${index + 1}: ` : ''}${pane.label} [${pane.markWords}]`).join('; ')}; frames ${frames[0]} to ${frames[frames.length - 1]}, every ${nth === 1 ? '' : `${nth}${nth === 2 ? 'nd' : nth === 3 ? 'rd' : 'th'} `}frame of the clip's ${frames.length}; ${fps} a second, ${speedWords}`, stripW, SMALL.size);
const legendH = tall(legend, SMALL.size) + 2 * PAD;
const stripH = even(rows * cellH + GAP * (rows - 1) + legendH);
writeFileSync(join(work, 'cells.txt'), cells.map((cell) => `file '${cell}'\nduration 1\n`).join(''));
ffmpeg(['-f', 'concat', '-safe', '0', '-i', 'cells.txt', '-vf', `tile=${cols}x${rows}:padding=${GAP}:color=${BACK},pad=${stripW}:${stripH}:0:0:color=${BACK},${draw('legend', legend, SMALL, PAD, rows * cellH + GAP * (rows - 1) + PAD)}`, '-frames:v', '1', '-q:v', '3', `${out}-strip.jpg`]);

const probe = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-count_frames', '-show_entries', 'stream=codec_name,pix_fmt,width,height,r_frame_rate,nb_read_frames', '-of', 'json', `${out}.mp4`], { encoding: 'utf8' });
const film = JSON.parse(probe).streams[0];
const mp4Bytes = statSync(`${out}.mp4`).size, stripBytes = statSync(`${out}-strip.jpg`).size;
const seconds = Number(film.nb_read_frames) / fps;
writeFileSync(`${out}.json`, `${JSON.stringify({ ...record, ended: true, film: { ...film, seconds, bytes: mp4Bytes, sha256: sha(readFileSync(`${out}.mp4`)) }, strip: { every: nth, cells: cells.length, size: [stripW, stripH], bytes: stripBytes } }, null, 2)}\n`);
const group = (number) => String(number).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
const red = lacking.length > 0 && !one.gaps;
for (const gap of lacking.slice(0, 40)) say(`NOT DRAWN: pane ${gap.pane} (${gap.label}) has no still of frame ${gap.frame}`);
say(`CLIP ${name}: ${frames.length} of ${frames.length} frames (${frames[0]} to ${frames[frames.length - 1]}; ${reused} reused, ${drawn} laid out, ${lackWords}), ${panes.length} pane${panes.length > 1 ? 's' : ''}${stack && panes.length > 1 ? ' one over the other' : ''}, ${film.width} x ${film.height}, ${film.codec_name} ${film.pix_fmt}, ${fps} a second, ${film.nb_read_frames} frames = ${seconds.toFixed(2)} s, ${speedWords}; mp4 ${group(mp4Bytes)} B as written (${out}.mp4); strip of ${cells.length} cells, ${stripW} x ${stripH}, ${group(stripBytes)} B as written (${out}-strip.jpg); ${Math.round((Date.now() - began) / 1000)} s; exit ${red ? 1 : 0}`);
process.exit(red ? 1 : 0);
