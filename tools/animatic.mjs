#!/usr/bin/env node
// npm run animatic: the rough cut, Preview 01. The approved pictures laid on the cut list, on the real music.
//
//   npm run animatic            make the preview under out/work/previews/, then measure it with ffprobe
//   npm run animatic -- --plan  print the plan (which picture from which preview frame) and make nothing
//
// What it reads: config/showcase.json, cut/CUTLIST.json (every frame comes from there), cut/ANIMATIC.json
// (which picture each cue shows), references/approved/ (read only, each picture checked against
// MANIFEST.sha256) and the music file. What it writes: only under out/work/, which is never committed.
// It needs ffmpeg and ffprobe on the path and no package.
//
// The label in the corner (shot, cue, bar and beat, ANIMATIC) changes on every cue, and the picture changes
// on the cues that cut/ANIMATIC.json names. Every change is a hard change on the preview frame that holds the
// cue's instant: the cut list's frame divided by its film frames per preview frame, rounded down.
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import { closeSync, existsSync, mkdirSync, openSync, readFileSync, readSync, statSync, writeFileSync } from 'node:fs';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const APPROVED = join(ROOT, 'references', 'approved');
const CLIPS = 'assets-src/street/'; // where kept footage of the street lives, with its recipe (kit/06-ASSETS.md)
const WORK = join(ROOT, 'out', 'work', 'animatic');
const OUT_DIR = join(ROOT, 'out', 'work', 'previews');

// Named settings of the animatic's look. None of them is a number of the kit.
const LOOK = {
  number: '01', // the number of this preview (kit/08-BUILD-ORDER.md, The numbered previews)
  what: 'Animatic',
  surround: '0x07090d', // the dark round a contained picture and behind a card
  stillScale: 2, // a still is kept at this many times the preview's size, so the slow push stays sharp
  labelPx: 14, // the lead's brief: about 14 px at 960x540
  labelMarginPx: 12,
  labelPlate: 'black@0.55',
  labelPlatePadPx: 6,
  font: 'DejaVu Sans',
  cardHeadPx: 22, // sizes on the card, in preview pixels
  cardBodyPx: 19,
  cardWrapChars: 58,
  cardHeadColor: '0xe8b04a',
  cardBodyColor: '0xd8dde6',
  audioKbps: 192,
  crf: 21,
  preset: 'veryfast',
  maxBytes: 50 * 1024 * 1024, // kit/agents/RULES.md: no file over 50 MB
};

const sha256File = (p) => createHash('sha256').update(readFileSync(p)).digest('hex');
const readJson = (p) => JSON.parse(readFileSync(p, 'utf8'));
const rel = (p) => relative(ROOT, p);

function run(cmd, args, opts = {}) {
  const r = spawnSync(cmd, args, { encoding: 'utf8', maxBuffer: 256 * 1024 * 1024, ...opts });
  if (r.error) throw new Error(`${cmd} could not be run: ${r.error.message}`);
  if (r.status !== 0) throw new Error(`${cmd} failed (${r.status}): ${(r.stderr || '').trim().split('\n').slice(-6).join(' / ')}`);
  return r.stdout;
}

// ---------- the plan: what stands on every preview frame ----------

export function buildPlan() {
  const config = readJson(join(ROOT, 'config', 'showcase.json'));
  const list = readJson(join(ROOT, 'cut', 'CUTLIST.json'));
  const table = readJson(join(ROOT, 'cut', 'ANIMATIC.json'));
  const pfps = list.preview.fps;
  const total = list.preview.frames;
  const per = list.preview.film_frames_per_preview_frame;
  const problems = [];
  if (pfps !== config.film.previewFps) problems.push(`cut/CUTLIST.json: preview.fps ${pfps} is not film.previewFps ${config.film.previewFps}; run npm run cut`);
  if (total !== config.film.bodySeconds * config.film.previewFps) problems.push(`cut/CUTLIST.json: preview.frames ${total} is not film.bodySeconds times film.previewFps`);
  if (!Number.isInteger(per) || per < 1) problems.push(`cut/CUTLIST.json: ${per} film frames to a preview frame is not a whole number`);
  // The cut list carries no preview frame for each cue, so it is derived here: the preview frame that holds the cue's film frame.
  const previewFrame = (filmFrame) => Math.floor(filmFrame / per);
  const manifest = new Map(readFileSync(join(APPROVED, 'MANIFEST.sha256'), 'utf8').split('\n').filter(Boolean).map((l) => {
    const m = /^([0-9a-f]{64})\s+\*?(.+)$/.exec(l);
    return m ? [m[2], m[1]] : [l, ''];
  }));
  const byCue = new Map();
  for (const e of table.entries) {
    if (byCue.has(e.at)) problems.push(`cut/ANIMATIC.json: two entries start on ${e.at}`);
    byCue.set(e.at, e);
    if (!list.cues.some((c) => c.id === e.at)) problems.push(`cut/ANIMATIC.json: ${e.at} is not a cue of the cut list`);
    if ([e.picture, e.stand_in, e.clip, e.plate].filter(Boolean).length !== 1) problems.push(`cut/ANIMATIC.json: ${e.at} must have a picture, the words of a stand-in, a clip or a plate, one of the four`);
    // A plate is a kept still of the street, the build's own (kit/spec/FILM.md, The street: fallback and proof shot).
    if (e.plate && !e.plate.startsWith(CLIPS)) problems.push(`cut/ANIMATIC.json: ${e.at}: the plate ${e.plate} is not under ${CLIPS}`);
    if (e.plate && !existsSync(join(ROOT, e.plate))) problems.push(`cut/ANIMATIC.json: ${e.at}: the plate ${e.plate} is not there`);
    if (e.plate && !['contain', 'cover'].includes(e.fit)) problems.push(`cut/ANIMATIC.json: ${e.at}: fit is "${e.fit}", not contain or cover`);
    // A clip is kept footage of the street, the one place the film may use it (kit/spec/FILM.md, The street: fallback and proof shot).
    if (e.clip && !e.clip.startsWith(CLIPS)) problems.push(`cut/ANIMATIC.json: ${e.at}: the clip ${e.clip} is not under ${CLIPS}`);
    if (e.clip && !existsSync(join(ROOT, e.clip))) problems.push(`cut/ANIMATIC.json: ${e.at}: the clip ${e.clip} is not there`);
    if (e.clip && e.speed !== undefined && !(typeof e.speed === 'number' && e.speed > 0 && e.speed <= 1)) problems.push(`cut/ANIMATIC.json: ${e.at}: speed ${e.speed} is not a share of natural speed, above 0 and at most 1`);
    if (e.clip && !(typeof e.from_s === 'number' && e.from_s >= 0)) problems.push(`cut/ANIMATIC.json: ${e.at}: a clip needs from_s, the second of the clip that stands on the cue`);
    if (e.picture && !manifest.has(e.picture)) problems.push(`cut/ANIMATIC.json: ${e.at}: ${e.picture} is not listed in references/approved/MANIFEST.sha256`);
    if (e.picture && !existsSync(join(APPROVED, e.picture))) problems.push(`cut/ANIMATIC.json: ${e.at}: ${e.picture} is not in references/approved/`);
    if (e.picture && !['contain', 'cover'].includes(e.fit)) problems.push(`cut/ANIMATIC.json: ${e.at}: fit is "${e.fit}", not contain or cover`);
    if (e.crop && !(e.crop.length === 4 && e.crop.every((n) => n >= 0 && n <= 1) && e.crop[0] + e.crop[2] <= 1.0001 && e.crop[1] + e.crop[3] <= 1.0001 && e.crop[2] > 0 && e.crop[3] > 0)) problems.push(`cut/ANIMATIC.json: ${e.at}: crop ${JSON.stringify(e.crop)} is not left, top, width, height as shares inside the picture`);
    if (!e.why) problems.push(`cut/ANIMATIC.json: ${e.at} has no why`);
  }
  for (const s of list.shots) if (!s.cues.some((id) => byCue.has(id))) problems.push(`shot ${s.shot} (${s.starts_on}) has no entry in cut/ANIMATIC.json`);
  if (!byCue.has(list.shots[0].starts_on)) problems.push(`cut/ANIMATIC.json: no entry starts on the first cue, ${list.shots[0].starts_on}`);
  for (const s of list.shots) if (!byCue.has(s.starts_on)) problems.push(`cut/ANIMATIC.json: no entry starts on the cut of shot ${s.shot}, ${s.starts_on}; the shot before would run over the cut`);

  const segments = [];
  let entry = null;
  let entryFrom = 0;
  list.cues.forEach((c, i) => {
    const from = previewFrame(c.frame);
    const to = i + 1 < list.cues.length ? previewFrame(list.cues[i + 1].frame) : total;
    if (byCue.has(c.id)) { entry = byCue.get(c.id); entryFrom = from; }
    const where = c.at ? c.at : `ring-out ${c.at_s} s`;
    segments.push({
      n: i + 1, cue: c.id, shot: c.shot, at: where, fixed: c.fixed === true, cut: c.cut === true,
      from_frame: from, to_frame: to, frames: to - from, film_frame: c.frame,
      entry: entry ? entry.at : null, entry_from_frame: entryFrom, starts_entry: byCue.has(c.id),
      picture: entry && entry.picture ? entry.picture : null, fit: entry ? entry.fit || null : null, crop: entry ? entry.crop || null : null,
      stand_in: entry && entry.stand_in ? entry.stand_in : null,
      clip: entry && entry.clip ? entry.clip : null,
      plate: entry && entry.plate ? entry.plate : null,
      clip_speed: entry && entry.clip ? entry.speed || 1 : null,
      clip_at_s: entry && entry.clip ? Number((entry.from_s + ((from - entryFrom) / pfps) * (entry.speed || 1)).toFixed(6)) : null,
      label: `ANIMATIC   shot ${String(c.shot).padStart(2, '0')}   ${c.id}   ${where}`,
    });
  });
  let at = 0;
  for (const s of segments) {
    if (s.from_frame !== at) problems.push(`the segment of ${s.cue} starts on preview frame ${s.from_frame}; the one before ends on ${at - 1}`);
    if (s.frames <= 0) problems.push(`the segment of ${s.cue} has ${s.frames} preview frames`);
    at = s.to_frame;
  }
  if (at !== total) problems.push(`the segments end on preview frame ${at}; the preview is ${total} frames`);
  return { config, list, table, manifest, segments, total, pfps, per, problems };
}

// ---------- stills: each picture fitted once, each card drawn once ----------

function stillFor(seg, size, lines) {
  const W = size.width * LOOK.stillScale;
  const H = size.height * LOOK.stillScale;
  const key = createHash('sha1').update(JSON.stringify(['still 2', seg.picture || seg.plate, seg.fit, seg.crop, seg.stand_in, W, H, LOOK.surround, LOOK.cardHeadPx, LOOK.cardBodyPx, LOOK.cardWrapChars])).digest('hex').slice(0, 16);
  const file = join(WORK, 'stills', `${key}.png`);
  if (existsSync(file)) return file;
  if (seg.picture || seg.plate) {
    const c = seg.crop;
    const crop = c ? `crop=iw*${c[2]}:ih*${c[3]}:iw*${c[0]}:ih*${c[1]},` : '';
    const fit = seg.fit === 'cover'
      ? `scale=${W}:${H}:force_original_aspect_ratio=increase:flags=lanczos,crop=${W}:${H}`
      : `scale=${W}:${H}:force_original_aspect_ratio=decrease:flags=lanczos,pad=${W}:${H}:(ow-iw)/2:(oh-ih)/2:color=${LOOK.surround}`;
    run('ffmpeg', ['-v', 'error', '-y', '-i', seg.picture ? join(APPROVED, seg.picture) : join(ROOT, seg.plate), '-vf', `${crop}${fit},setsar=1,format=rgb24`, '-frames:v', '1', file]);
    return file;
  }
  // A plain dark card with the words of what will be there.
  const words = seg.stand_in.replace(/^STAND-IN:\s*/, '').replace(/^./, (ch) => ch.toUpperCase());
  const wrapped = [];
  let line = '';
  for (const w of words.split(/\s+/)) {
    if (line && (line + ' ' + w).length > LOOK.cardWrapChars) { wrapped.push(line); line = w; } else line = line ? `${line} ${w}` : w;
  }
  if (line) wrapped.push(line);
  const k = LOOK.stillScale;
  const gap = Math.round(LOOK.cardBodyPx * k * 1.5);
  const top = Math.round(H / 2 - ((wrapped.length + 1.6) * gap) / 2);
  const draw = [];
  const put = (text, y, px, color) => {
    const f = join(WORK, 'labels', `card-${key}-${draw.length}.txt`);
    writeFileSync(f, text);
    lines.push(f);
    draw.push(`drawtext=font='${LOOK.font}':textfile=${rel(f).replace(/\\/g, '/')}:expansion=none:fontsize=${px * k}:fontcolor=${color}:x=(w-text_w)/2:y=${y}`);
  };
  put('STAND-IN', top, LOOK.cardHeadPx, LOOK.cardHeadColor);
  wrapped.forEach((t, i) => put(t, top + Math.round(gap * 1.6) + i * gap, LOOK.cardBodyPx, LOOK.cardBodyColor));
  run('ffmpeg', ['-v', 'error', '-y', '-f', 'lavfi', '-i', `color=c=${LOOK.surround}:s=${W}x${H}:d=1`, '-vf', `drawbox=x=${W * 0.08}:y=${H * 0.08}:w=${W * 0.84}:h=${H * 0.84}:color=white@0.10:t=${k},${draw.join(',')},format=rgb24`, '-frames:v', '1', file], { cwd: ROOT });
  return file;
}

// ---------- the top boxes of an MP4, to see that moov comes before mdat ----------

function topBoxes(path) {
  const fd = openSync(path, 'r');
  const size = statSync(path).size;
  const names = [];
  const head = Buffer.alloc(16);
  let pos = 0;
  while (pos + 8 <= size && names.length < 16) {
    readSync(fd, head, 0, 16, pos);
    let len = head.readUInt32BE(0);
    names.push(head.toString('latin1', 4, 8));
    if (len === 1) len = Number(head.readBigUInt64BE(8));
    if (len === 0) break;
    pos += len;
  }
  closeSync(fd);
  return names;
}

// ---------- make ----------

function main() {
  const plan = buildPlan();
  const { config, list, segments, total, pfps } = plan;
  console.log('npm run animatic: the approved pictures on cut/CUTLIST.json');
  if (plan.problems.length) {
    for (const p of plan.problems) console.log(`FAIL plan: ${p}`);
    process.exit(1);
  }
  const pictures = [...new Set(segments.map((s) => s.picture).filter(Boolean))];
  const changes = segments.filter((s) => s.starts_entry).length;
  console.log(`PASS plan: ${segments.length} cues on ${total} preview frames at ${pfps} a second; ${changes} changes of picture, ${pictures.length} approved pictures, ${new Set(segments.map((s) => s.stand_in).filter(Boolean)).size} stand-in cards, ${new Set(segments.map((s) => s.clip).filter(Boolean)).size} clips, ${new Set(segments.map((s) => s.plate).filter(Boolean)).size} plates of the street; every shot of ${list.shots.length} has a picture, a card, a clip or a plate`);
  console.log(`NOTE preview-frames: the cut list carries no preview frame for each cue; each is its film frame divided by ${plan.per}, rounded down`);
  if (process.argv.includes('--plan')) {
    for (const s of segments) console.log(`${String(s.from_frame).padStart(4)} to ${String(s.to_frame - 1).padStart(4)}  ${s.label}  ${s.starts_entry ? '>>' : '  '} ${s.plate ? s.plate : s.clip ? `${s.clip} from ${s.clip_at_s} s${s.clip_speed === 1 ? '' : ` at ${s.clip_speed} of natural speed`}` : s.picture ? `${s.picture}${s.crop ? ` crop ${s.crop.join(' ')}` : ''}` : s.stand_in}`);
    return;
  }

  // The pictures are the approved ones, byte for byte.
  const hashes = {};
  const wrong = [];
  for (const p of pictures) {
    hashes[p] = sha256File(join(APPROVED, p));
    if (hashes[p] !== plan.manifest.get(p)) wrong.push(p);
  }
  if (wrong.length) {
    for (const p of wrong) console.log(`FAIL pictures: ${p} does not have the sha256 that references/approved/MANIFEST.sha256 gives it`);
    process.exit(1);
  }
  console.log(`PASS pictures: ${pictures.length} of ${pictures.length} pictures have the sha256 of references/approved/MANIFEST.sha256`);

  // The music: the real track from its first sample, or silence when it is not here.
  const musicPath = join(ROOT, config.music.file);
  let music = existsSync(musicPath);
  let musicSha = null;
  if (music) {
    musicSha = sha256File(musicPath);
    if (musicSha !== config.music.sha256) {
      console.log(`FAIL music: ${config.music.file} has sha256 ${musicSha}; music.sha256 is ${config.music.sha256}`);
      process.exit(1);
    }
    console.log(`PASS music: the track is here and its sha256 is music.sha256 ${musicSha.slice(0, 12)}; it starts on frame 0 and is cut to ${config.film.bodySeconds} s`);
  } else {
    console.log(`NOTE music: the music file is not here (${config.music.file}): this preview is SILENT`);
  }

  const size = config.formats.preview;
  mkdirSync(join(WORK, 'stills'), { recursive: true });
  mkdirSync(join(WORK, 'labels'), { recursive: true });
  mkdirSync(OUT_DIR, { recursive: true });
  const name = config.export.files.preview.replace('NN', LOOK.number).replace('<what>', LOOK.what).replace(/\d+x\d+$/, `${size.width}x${size.height}`);
  const out = join(OUT_DIR, `${name}.mp4`);
  const rate = plan.table.push ? plan.table.push.percent_per_second / 100 / pfps : 0;
  const most = plan.table.push ? 1 + plan.table.push.most_percent / 100 : 1;

  const inputs = [];
  const chains = [];
  const textFiles = [];
  const clipHashes = {};
  for (const c of new Set(segments.map((s) => s.clip).filter(Boolean))) {
    const length = Number(run('ffprobe', ['-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', join(ROOT, c)]).trim());
    const need = Math.max(...segments.filter((s) => s.clip === c).map((s) => s.clip_at_s + ((s.frames - 1) / pfps) * s.clip_speed));
    if (!(length >= need)) {
      console.log(`FAIL clip: ${c} is ${length.toFixed(3)} s long and the cut needs it to ${need.toFixed(3)} s`);
      process.exit(1);
    }
    clipHashes[c] = sha256File(join(ROOT, c));
    console.log(`PASS clip: ${c} is ${length.toFixed(3)} s long; the cut uses it to ${need.toFixed(3)} s, laid by nearest frame at ${[...new Set(segments.filter((s) => s.clip === c).map((s) => s.clip_speed === 1 ? 'natural speed' : `${(s.clip_speed * 100).toFixed(1)}% of natural speed`))].join(' and ')}`);
  }
  segments.forEach((s, i) => {
    if (s.clip) {
      // Kept footage: the frame that belongs to each preview frame, by nearest frame, at the entry's speed (natural speed unless the table says otherwise).
      inputs.push('-ss', s.clip_at_s.toFixed(6), '-i', s.clip);
    } else {
      const still = stillFor(s, size, textFiles);
      inputs.push('-framerate', String(pfps), '-i', rel(still)); // the still's clock is the preview's, so every frame keeps its own time
    }
    const labelFile = join(WORK, 'labels', `${String(s.n).padStart(3, '0')}.txt`);
    writeFileSync(labelFile, s.label);
    const off = s.from_frame - s.entry_from_frame;
    const move = (s.picture || s.plate) && rate > 0
      ? `zoompan=z='min(1+${rate.toFixed(8)}*(on+${off}),${most})':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=1:s=${size.width}x${size.height}:fps=${pfps}`
      : `scale=${size.width}:${size.height}:flags=lanczos`;
    const label = `drawtext=font='${LOOK.font}':textfile=${rel(labelFile).replace(/\\/g, '/')}:expansion=none:fontsize=${LOOK.labelPx}:fontcolor=white:box=1:boxcolor=${LOOK.labelPlate}:boxborderw=${LOOK.labelPlatePadPx}:x=${LOOK.labelMarginPx}:y=h-text_h-${LOOK.labelMarginPx}`;
    chains.push(s.clip
      ? `[${i}:v]setpts=(PTS-STARTPTS)/${s.clip_speed},fps=${pfps}:start_time=0,trim=end_frame=${s.frames},setpts=N/(${pfps}*TB),scale=${size.width}:${size.height}:force_original_aspect_ratio=increase:flags=lanczos,crop=${size.width}:${size.height},${label},setsar=1,format=yuv420p[v${i}]`
      : `[${i}:v]format=rgb24,loop=loop=${s.frames - 1}:size=1:start=0,setpts=N/(${pfps}*TB),${move},${label},setsar=1,format=yuv420p[v${i}]`);
  });
  const graph = `${chains.join(';')};${segments.map((_, i) => `[v${i}]`).join('')}concat=n=${segments.length}:v=1:a=0,fps=${pfps},format=yuv420p[v]`;
  const graphFile = join(WORK, 'graph.txt');
  writeFileSync(graphFile, graph);
  const seconds = config.film.bodySeconds;
  const audioIn = music ? ['-i', musicPath] : ['-f', 'lavfi', '-i', 'anullsrc=channel_layout=stereo:sample_rate=48000'];
  const args = ['-v', 'error', '-y', ...inputs, ...audioIn, '-/filter_complex', rel(graphFile), '-map', '[v]', '-map', `${segments.length}:a`,
    '-af', `atrim=0:${seconds},asetpts=PTS-STARTPTS`, '-c:v', 'libx264', '-preset', LOOK.preset, '-crf', String(LOOK.crf), '-pix_fmt', 'yuv420p',
    '-r', String(pfps), '-fps_mode', 'cfr', '-frames:v', String(total), '-c:a', 'aac', '-b:a', `${LOOK.audioKbps}k`, '-t', String(seconds), '-movflags', '+faststart', out];
  const started = Date.now();
  run('ffmpeg', args, { cwd: ROOT });
  console.log(`made: ${rel(out)} in ${((Date.now() - started) / 1000).toFixed(1)} s`);

  // Measure what was made.
  const probe = JSON.parse(run('ffprobe', ['-v', 'error', '-count_frames', '-show_entries', 'stream=index,codec_type,codec_name,pix_fmt,width,height,r_frame_rate,avg_frame_rate,nb_read_frames,duration,sample_rate,channels,bit_rate:format=duration,size,bit_rate', '-of', 'json', out]));
  const v = probe.streams.find((s) => s.codec_type === 'video') || {};
  const a = probe.streams.find((s) => s.codec_type === 'audio');
  const durations = new Set(run('ffprobe', ['-v', 'error', '-select_streams', 'v:0', '-show_entries', 'packet=duration', '-of', 'csv=p=0', out]).split('\n').map((l) => l.replace(/,$/, '').trim()).filter(Boolean));
  const boxes = topBoxes(out);
  const bytes = statSync(out).size;
  const frame = 1 / pfps;
  const checks = [];
  const check = (name, ok, text) => { checks.push({ check: name, pass: ok, line: text }); console.log(`${ok ? 'PASS' : 'FAIL'} ${name}: ${text}`); };
  check('frames', Number(v.nb_read_frames) === total, `${v.nb_read_frames} frames counted; ${seconds} s times ${pfps} is ${total}`);
  check('rate', v.r_frame_rate === `${pfps}/1` && v.avg_frame_rate === `${pfps}/1` && durations.size === 1, `rate ${v.r_frame_rate}, average ${v.avg_frame_rate}, ${durations.size} length(s) of frame among the packets (constant is 1)`);
  check('size', v.width === size.width && v.height === size.height, `${v.width}x${v.height}; formats.preview is ${size.width}x${size.height}`);
  check('codec', v.codec_name === 'h264' && v.pix_fmt === 'yuv420p', `${v.codec_name}, ${v.pix_fmt}`);
  check('length', Math.abs(Number(v.duration) - seconds) <= frame + 1e-6 && Math.abs(Number(probe.format.duration) - seconds) <= frame + 1e-6, `picture ${Number(v.duration).toFixed(3)} s, file ${Number(probe.format.duration).toFixed(3)} s; the film is ${seconds.toFixed(3)} s (one frame either way allowed)`);
  check('audio', Boolean(a) && a.codec_name === 'aac' && Math.abs(Number(a.duration) - seconds) <= frame + 1e-6, a ? `${a.codec_name}, ${a.sample_rate} Hz, ${a.channels} channels, ${Math.round(Number(a.bit_rate) / 1000)} kb/s, ${Number(a.duration).toFixed(3)} s${music ? ', the real track' : ', SILENT: the music file is not here'}` : 'no audio stream');
  check('faststart', boxes.indexOf('moov') >= 0 && boxes.indexOf('moov') < boxes.indexOf('mdat'), `the file's boxes in order: ${boxes.join(' ')}`);
  check('bytes', bytes < LOOK.maxBytes, `${bytes} bytes, ${(bytes / 1048576).toFixed(2)} MB (the limit is 50 MB)`);

  const record = {
    made: new Date().toISOString(),
    file: rel(out), bytes, sha256: sha256File(out),
    ffmpeg: run('ffmpeg', ['-version']).split('\n')[0],
    inputs: {
      'cut/CUTLIST.json': sha256File(join(ROOT, 'cut', 'CUTLIST.json')),
      'cut/ANIMATIC.json': sha256File(join(ROOT, 'cut', 'ANIMATIC.json')),
      'config/showcase.json': sha256File(join(ROOT, 'config', 'showcase.json')),
      music: music ? { file: config.music.file, sha256: musicSha } : { file: config.music.file, present: false, silent: true },
      pictures: hashes,
      clips: clipHashes,
      plates: Object.fromEntries([...new Set(segments.map((s) => s.plate).filter(Boolean))].map((f) => [f, sha256File(join(ROOT, f))])),
    },
    frames: Number(v.nb_read_frames), fps: pfps, width: v.width, height: v.height, seconds: Number(probe.format.duration),
    probe, checks, segments,
  };
  writeFileSync(join(OUT_DIR, `${name}.json`), `${JSON.stringify(record, null, 1)}\n`);
  console.log(`record: ${rel(join(OUT_DIR, `${name}.json`))}`);
  if (checks.some((c) => !c.pass)) process.exit(1);
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  try {
    main();
  } catch (err) {
    console.log(`FAIL animatic: ${err.message}`);
    process.exit(1);
  }
}
