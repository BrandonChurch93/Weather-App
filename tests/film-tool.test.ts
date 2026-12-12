// The film tool starts nothing it was not asked for: `--help` prints its header and exits, and anything it does
// not know stops it with one line (the lead ran `--help` on Dec 5, 2026 and it began a whole detached recording).
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const run = (...words: string[]) => spawnSync(process.execPath, ['tools/film.mjs', ...words], { encoding: 'utf8', timeout: 20000 });
const pidFiles = () => (existsSync('out/work/previews') ? readdirSync('out/work/previews').filter((name) => name.endsWith('.pid')).sort() : []);

describe('film-tool', () => {
  it('--help prints the header, exits clean and starts no recording', () => {
    const before = pidFiles();
    const help = run('--help');
    expect(help.status).toBe(0);
    expect(help.stdout).toContain('npm run film -- --preview 2 --what Blockout');
    for (const name of ['--shots', '--every', '--prompt', '--fresh', '--foreground', '--status', '--panes', '--standins', '--stills-real', '--stills', '--stop', '--sound', '--music-at', '--help']) expect(help.stdout).toContain(name);
    expect(help.stdout).not.toContain('recording, detached');
    expect(pidFiles()).toEqual(before);
  });

  it('--help wins over every other word on the line', () => {
    const help = run('--shots', '3', '--fresh', '--help');
    expect(help.status).toBe(0);
    expect(help.stdout).not.toContain('recording, detached');
  });

  it('a flag it does not know, a stray word and a missing value each stop it with one line', () => {
    const before = pidFiles();
    for (const words of [['--hlep'], ['--shots', '3', '--fersh'], ['whole'], ['--every'], ['--shots', '--fresh'], ['-x']]) {
      const stopped = run(...words);
      expect(stopped.status).toBe(2);
      expect(stopped.stdout).toBe('');
      expect(stopped.stderr.trim().split('\n')).toHaveLength(1);
      expect(stopped.stderr).toContain('Nothing was started.');
    }
    expect(pidFiles()).toEqual(before);
  });

  it('a shot, a cue or a frame the cut list does not have, and an --every that is no whole number, stop it too', () => {
    for (const words of [['--shots', '3,44'], ['--stills', 'no:cue'], ['--stills', '999999'], ['--every', '0'], ['--every', 'two']]) {
      const stopped = run(...words);
      expect(stopped.status).toBe(2);
      expect(stopped.stderr.trim().split('\n')).toHaveLength(1);
    }
  });

  it('--status names the commit the tree is on and starts nothing', () => {
    const before = pidFiles();
    const status = run('--shots', '1', '--every', '600', '--status');
    expect(status.status).toBe(0);
    expect(status.stdout).toMatch(/the tree is on: commit [0-9a-f]{7}/);
    // Where the head stands beside main, so a preview recorded before its head lands says so in its own record.
    expect(status.stdout).toMatch(/the head: (\S+ at [0-9a-f]{8}, (over|NOT holding) main [0-9a-f]{8} as last fetched; (every commit of it is on main|\d+ of its commits not on main yet)|the head beside main is not known here)/);
    expect(readFileSync('tools/film.mjs', 'utf8')).toMatch(/recordedFrom: headBesideMain\(\)/);
    expect(status.stdout).toMatch(/recording now: (no|process \d+)/);
    expect(status.stdout).toMatch(/launch list of (the frames: \S+; of )?this tool: [0-9a-f]{12} \(\d+ flags\)/);
    expect(pidFiles()).toEqual(before);
  });

  it('frames taken on another launch list of the browser, or on one that was not kept, are refused on a resume', () => {
    const listed = spawnSync(process.execPath, ['-e', "import('./tools/lib/browser.mjs').then((m) => console.log(JSON.stringify(m.LAUNCH_FLAGS)))"], { encoding: 'utf8' });
    const LAUNCH_FLAGS = JSON.parse(listed.stdout) as string[];
    expect(LAUNCH_FLAGS.length).toBeGreaterThan(0);
    const hash = createHash('sha256').update(LAUNCH_FLAGS.join('\n')).digest('hex').slice(0, 12);
    const words = ['--preview', '97', '--shots', '1', '--every', '599'];
    const status = run(...words, '--status');
    const frames = /recorded under (\S+)/.exec(status.stdout)?.[1] as string;
    expect(frames).toMatch(/^out\/work\/film-frames\/preview-97-every-599$/);
    const commit = spawnSync('git', ['rev-parse', 'HEAD'], { encoding: 'utf8' }).stdout.trim();
    const before = pidFiles();
    try {
      mkdirSync(frames, { recursive: true });
      for (const [launch, said] of [
        [{ flags: ['--another-list'], hash: '000000000000' }, new RegExp(`another launch list of the browser \\(000000000000, now ${hash}\\)`)],
        [undefined, /a launch list of the browser that was not kept/],
      ] as const) {
        writeFileSync(`${frames}/progress.json`, JSON.stringify({ buildHash: 'x', commit, changed: false, launch, name: 'test', every: 599, shots: {} }));
        const stopped = run(...words);
        expect(stopped.status).toBe(2);
        expect(stopped.stderr).toMatch(said);
        expect(stopped.stderr).toMatch(/--fresh/);
        expect(stopped.stderr.trim().split('\n')).toHaveLength(1);
        expect(pidFiles()).toEqual(before);
      }
    } finally {
      rmSync(frames, { recursive: true, force: true });
    }
    // The record of a run keeps the list it was taken on, and the check is made before the commit's and the build's.
    const tool = readFileSync('tools/film.mjs', 'utf8');
    expect(tool).toMatch(/const progress = \{[^}]*launch: launchList\(\)/);
    expect(tool.indexOf('if (kept !== list.hash)')).toBeGreaterThan(-1);
    expect(tool.indexOf('if (kept !== list.hash)')).toBeLessThan(tool.indexOf('if (before.commit && before.commit !== here.commit)'));
  });

  it('the cue check has a page of its own, closed before the first frame is recorded (fault 112)', () => {
    // Measured Dec 6, 2026, Preview 04: the cue check drew 29 frames on the recording page before shot 1, twelve of
    // them close views, and the plain Desktop frames recorded after them kept the close view.
    const tool = readFileSync('tools/film.mjs', 'utf8');
    expect(tool).not.toContain('await cueCheck(page, film)');
    // Restated Dec 11, 2026: the cue check's page is at a preview's scale whatever the film's (the final's outlasts a turn).
    const opened = tool.indexOf('const cues = await openPage(CUE_CHECK_SCALE);');
    expect(tool).toContain('const CUE_CHECK_SCALE = 0.5;');
    // Restated Dec 12, 2026: the check goes on over turns (tests/film-turns.test.ts), still on its own page.
    const checked = tool.indexOf('const found = await cueCheck(cues.page, film, cuesSoFar,');
    const closed = tool.indexOf('await cues.context.close();');
    expect(opened).toBeGreaterThan(-1);
    expect(checked).toBeGreaterThan(opened);
    expect(closed).toBeGreaterThan(checked);
    // Closed before the panes are laid on the recording page and before the shots' loop.
    expect(closed).toBeLessThan(tool.indexOf("window.drawn.usePanes(base, frames), ['/panes', panesLaid]"));
    expect(closed).toBeLessThan(tool.indexOf('for (const shot of shots) {\n      const frames = framesOfShot(shot);\n      mkdirSync(shotFolder(shot)'));
    // Every page of the tool is opened one way, fresh; the recording page is one of them and reads the film alone before shot 1.
    expect(tool.match(/browser\.newContext\(/g)?.length).toBe(2);
    expect(tool).toContain('const { context, page } = await openPage(SIZE.scale);');
  });

  it('the order pin: after each shot one frame on a fresh page, byte for byte, or the run stops and names the shot, the frame and both hashes', () => {
    const tool = readFileSync('tools/film.mjs', 'utf8');
    // Taken after a shot recorded now and after a shot found recorded, on a fresh page closed again.
    expect(tool.match(/await pinShot\(shot, frames\);/g)?.length).toBe(2);
    expect(tool).toContain('const fresh = await openPage(SIZE.scale);');
    expect(tool).toContain('await fresh.context.close();');
    // The same way the recording takes a frame: the panes laid in, JPG 92, the whole page.
    // Restated Dec 11, 2026 (the final's frames are PNG): both are taken with the run's one frame form, JPG 92 in a preview.
    expect(tool).toContain('await fresh.page.screenshot({ path: freshFile, ...FRAME.shot });');
    expect(tool).toContain('await page.screenshot({ path: part, ...FRAME.shot });');
    expect(tool).toContain("{ ext: 'jpg', shot: { type: 'jpeg', quality: 92 }, pane: { type: 'jpeg', quality: 92 } }");
    expect(tool).toContain("if (flag('panes')) await fresh.page.evaluate(([base, laid]) => window.drawn.usePanes(base, laid), ['/panes', panesLaid]);");
    // By the bytes of the two files, and a difference is thrown: the run stops with exit 1.
    expect(tool).toContain('pin.same = pin.recorded === pin.fresh;');
    expect(tool).toMatch(/if \(!pin\.same\) throw new Error\(`ORDER PIN: shot \$\{pin\.shot\} \(\$\{pin\.starts_on\}\), frame \$\{pin\.frame\}: the recorded frame is \$\{pin\.recorded\} and the same frame drawn on a fresh page is \$\{pin\.fresh\}/);
    // The record is written before the stop, and names what stopped it; a whole run keeps its pins in its own record.
    expect(tool.indexOf('writeJson(PIN_RECORD')).toBeLessThan(tool.indexOf('if (!pin.same) throw'));
    expect(tool).toContain("stoppedOn: pin.same || flag('pins-noted') ? null : { shot: pin.shot, frame: pin.frame, recorded: pin.recorded, fresh: pin.fresh }");
    expect(tool).toContain('orderPin: { rule: ORDER_PIN_RULE, pins: orderPins, pinsNoted:');
    expect(tool).toContain('record: relative(ROOT, PIN_RECORD) }');
    // `--pins-noted` (D394), a preview's choice, never the final's: a pin that differs is written whole and the run
    // goes on, only under the word; the stop stands after it for every run without the word. The record names each
    // pin that differs, and the last line of such a run reads red with exit 3, never green.
    expect(tool).toContain("if (!pin.same && flag('pins-noted')) {");
    expect(tool.indexOf("if (!pin.same && flag('pins-noted')) {")).toBeLessThan(tool.indexOf('if (!pin.same) throw'));
    expect(tool.indexOf('writeJson(PIN_RECORD')).toBeLessThan(tool.indexOf("if (!pin.same && flag('pins-noted')) {"));
    expect(tool).toContain('ORDER PIN DIFFERS, NOTED (--pins-noted), the run goes on: shot ${pin.shot} (${pin.starts_on}), frame ${pin.frame}: the recorded frame is ${pin.recorded} and the same frame drawn on a fresh page is ${pin.fresh}');
    expect(tool).toContain("pinsNoted: flag('pins-noted'), differing,");
    expect(tool).toContain('process.exitCode = 3;');
    expect(tool).toContain('RED, WITH PINS NOTED (--pins-noted): ${pinsDiffering.length} of ${orderPins.length} order pins differ from the fresh page');
    expect(run('--help').stdout).toContain("--pins-noted       a preview's choice, never the final's");
    // The help says so.
    expect(run('--help').stdout).toContain('ORDER PIN');
  });

  it('--turn records in turns: the cue check is kept, a turn ends by itself with exit 4, and a number under 30 starts nothing', () => {
    // Dec 11, 2026: one browser at a time and no more than 170 s of it (D61), and the cue check alone takes 143 s.
    // MEASURED on shots 14 and 16 with --turn 60: turn 1 the cue check, turn 2 shot 14 and its pin and one frame of
    // shot 16, turn 3 the rest of shot 16, its pin byte for byte the fresh page's, turn 4 the file.
    const short = run('--turn', '5');
    expect(short.status).toBe(2);
    expect(short.stderr).toContain('--turn takes seconds, 30 or more');
    expect(run('--prompt-from', 'x').status).toBe(2);
    const help = run('--help').stdout;
    expect(help).toContain('--turn S           record in turns');
    expect(help).toContain('--prompt-from N    with --prompt: Part 0 is not drawn again');
    const tool = readFileSync('tools/film.mjs', 'utf8');
    // What the turns learned stands only for the same commit and the same build of the film page.
    expect(tool).toContain('const kept = keptTurns && keptTurns.buildHash === buildHash && keptTurns.commit === here.commit ? keptTurns : null;');
    // The cue check is a turn of its own, and is not made again.
    expect(tool).toContain("if (inTurns && !checkedBefore) endTurn('the cue check took this turn; the recording starts with the next one');");
    // A turn over is not a stop: exit 4, and the line says to run the same command again.
    expect(tool).toContain('TURN OVER (--turn ${turnSeconds}): ${error.message}. Run the same command again to go on.');
    // (The last one in the file: the loop's own turn, `--loop --turn S`, ends with exit 4 too, and stands before it.)
    expect(tool.lastIndexOf('process.exitCode = 4;')).toBeGreaterThan(tool.indexOf('if (error.turnOver) {'));
    // A turn that starts inside a shot comes to its first frame from the frame before it.
    expect(tool).toContain('if (inTurns && missing[0] !== frames[0]) await page.evaluate((n) => window.drawn.frame(n), frames[frames.indexOf(missing[0]) - 1]);');
    // A pin that differed and was not noted is taken again; one that was the same stands.
    expect(tool).toContain("if (pinned >= 0 && (orderPins[pinned].same || flag('pins-noted'))) {");
    // The record says the file was made in turns.
    expect(tool).toContain('inTurns: inTurns ? { turns: (kept?.turns ?? 0) + 1, turnSeconds,');
  });

  it('a soft plate is blurred once: the rings are never stroked through a filter on the frame\'s own context', () => {
    // Measured Dec 5, 2026: with the filter on the frame's context every ring was blurred as a whole-frame picture
    // of its own, about 5 s a frame of shot 2 in software drawing.
    const draw = readFileSync('src/film/street/draw.ts', 'utf8');
    const filters = draw.split('\n').filter((line) => /\.filter = `blur/.test(line));
    expect(filters).toHaveLength(1);
    expect(filters[0]).toContain('frameCtx.filter');
    expect(draw.indexOf('for (const ring of street.rings)')).toBeLessThan(draw.indexOf('frameCtx.filter = `blur'));
  });

  it('the world-time guard holds the address\'s own instant: the hours the hand turns the sky on are taken off first', () => {
    // Measured Dec 5, 2026, on main 4a332a9: the app adds `ahead=` to the address's instant, so through the drag of
    // shot 3 world time moves by the cue sheet's hours. The guard read it as time moving with the frame number.
    const tool = readFileSync('tools/film.mjs', 'utf8');
    expect(tool).toContain('window.drawn.hours.read()');
    expect(tool).toContain('at.worldTime = instantUnderTheHand(at.shown, at.hoursTurned);');
    expect(tool).toContain('new Date(Date.parse(shown) - Math.floor(hoursTurned * 3600000)).toISOString()');
    // The guard still compares the instant after the hours are off, never the hours themselves, and lets one millisecond by.
    expect(tool.indexOf('at.worldTime = instantUnderTheHand')).toBeLessThan(tool.indexOf('Math.abs(Date.parse(first.worldTime) - Date.parse(at.worldTime)) > 1'));
  });

  it('a recorded day is served to the film page from data/recorded/, a file not there is a 404, and a day the page never read stops the run', () => {
    const tool = readFileSync('tools/film.mjs', 'utf8');
    expect(tool).toMatch(/path\.startsWith\('\/data\/recorded\/'\)/);
    expect(tool).toMatch(/file = join\(RECORDED, path\.slice\('\/data\/recorded\/'\.length\)\)/);
    expect(tool).toMatch(/if \(!there\) \{\s*response\.writeHead\(404\)/);
    expect(tool).toContain('the film page never read data/recorded/');
    // The day the real-data shot plays has its manifest in the folder the tool serves.
    const day = readdirSync('data/recorded').filter((name) => /^\d{8}T\d{4}Z$/.test(name)).sort()[0];
    expect(JSON.parse(readFileSync(`data/recorded/${day}/manifest.json`, 'utf8')).recorded).toBe(true);
  });

  it('the music is laid with one fixed gain and no limiter, and the peak of its AAC is at or under the ceiling', () => {
    const tool = readFileSync('tools/film.mjs', 'utf8');
    const gain = Number(/const MUSIC_GAIN_DB = (-?[\d.]+);/.exec(tool)?.[1]);
    const ceiling = Number(/const MUSIC_PEAK_CEILING_DB = (-?[\d.]+);/.exec(tool)?.[1]);
    const rate = /const MUSIC_AAC = '(\d+k)';/.exec(tool)?.[1] as string;
    expect(gain).toBeLessThanOrEqual(0);
    expect(ceiling).toBeLessThanOrEqual(-1);
    expect(rate).toMatch(/^\d+k$/);
    // Every encode of the music is at the one rate.
    expect(tool.match(/'-c:a', 'aac', '-b:a', MUSIC_AAC/g)?.length).toBe(3);
    expect(tool).not.toMatch(/'-b:a', '\d+k'/);
    expect(tool).toContain("const musicFilter = (seconds) => `atrim=0:${seconds},asetpts=PTS-STARTPTS,volume=${MUSIC_GAIN_DB}dB`;");
    // No limiter, no compressor, no loudness filter anywhere in the tool: the music is not reshaped.
    expect(tool).not.toMatch(/alimiter|acompressor|loudnorm|dynaudnorm/);
    // Every file with the music on it has its peak read back, and one over the ceiling stops the run.
    expect(tool.match(/checkedPeak\(OUT(_WITH_PROMPT)?\)/g)?.length).toBe(2);
    // The peak itself, read where the track is on the machine (it is never committed): the track through the tool's
    // own filter and codec, then the true peak and the highest sample of what was made.
    const track = JSON.parse(readFileSync('cut/CUTLIST.json', 'utf8')).music.file as string;
    const ffmpeg = spawnSync('ffmpeg', ['-version'], { encoding: 'utf8' });
    if (!existsSync(track) || ffmpeg.status !== 0) return;
    mkdirSync('out/work/check', { recursive: true });
    const made = 'out/work/check/film-music-peak.m4a';
    const encode = spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', track, '-af', `atrim=0:110,asetpts=PTS-STARTPTS,volume=${gain}dB`, '-c:a', 'aac', '-b:a', rate, made], { encoding: 'utf8', timeout: 60000 });
    expect(encode.status).toBe(0);
    const read = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', made, '-af', 'ebur128=peak=true,volumedetect', '-f', 'null', '-'], { encoding: 'utf8', timeout: 60000, maxBuffer: 1 << 28 });
    const truePeak = Number(/True peak:\s*Peak:\s*(-?[\d.]+) dBFS/.exec(read.stderr)?.[1]);
    const sample = Number(/max_volume: (-?[\d.]+) dB/.exec(read.stderr)?.[1]);
    expect(truePeak).toBeLessThanOrEqual(ceiling);
    expect(sample).toBeLessThanOrEqual(ceiling);
  }, 120000);

  it('the quiet passages of every file made are listed beside the track\'s own, and a file quiet where the track is not is red', () => {
    const tool = readFileSync('tools/film.mjs', 'utf8');
    // Both files with the music on them are read back, and both lists go into the record.
    expect(tool).toContain('const quiet = music ? checkedQuiet(OUT, seconds) : null;');
    expect(tool).toContain('const joinedQuiet = music ? checkedQuiet(OUT_WITH_PROMPT, seconds, promptSeconds) : null;');
    expect(tool).toContain('peak, quiet } : null,');
    expect(tool).toContain('peak: joinedPeak, quiet: joinedQuiet } : null,');
    expect(tool).toContain('mix, track: { underDb: QUIET_DB - MUSIC_GAIN_DB, passages: track }');
    // The sound alone, where the track is on the machine: the track through the tool's own filter and codec is quiet
    // only where the track is, and the same with one second of it muted is red and names the second.
    const track = JSON.parse(readFileSync('cut/CUTLIST.json', 'utf8')).music.file as string;
    const gain = Number(/const MUSIC_GAIN_DB = (-?[\d.]+);/.exec(tool)?.[1]);
    const rate = /const MUSIC_AAC = '(\d+k)';/.exec(tool)?.[1] as string;
    const ffmpeg = spawnSync('ffmpeg', ['-version'], { encoding: 'utf8' });
    if (!existsSync(track) || ffmpeg.status !== 0) return;
    mkdirSync('out/work/check', { recursive: true });
    const laid = `atrim=0:110,asetpts=PTS-STARTPTS,volume=${gain}dB`;
    const made = (name: string, filter: string) => {
      const file = `out/work/check/${name}`;
      expect(spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', track, '-af', filter, '-c:a', 'aac', '-b:a', rate, file], { encoding: 'utf8', timeout: 60000 }).status).toBe(0);
      return file;
    };
    const plain = run('--sound', made('film-quiet-plain.m4a', laid));
    expect(plain.status).toBe(0);
    expect(plain.stdout).toContain('no gap of the mix');
    expect(plain.stdout).toContain('the track\'s own quiet');
    expect(plain.stdout).not.toContain('RED');
    const gap = run('--sound', made('film-quiet-gap.m4a', `${laid},volume=enable='between(t,40,41)':volume=0`));
    expect(gap.status).toBe(1);
    expect(gap.stdout).toMatch(/RED: .*quiet where the track is not, a gap of the mix: 40\.\d+ to 41\.\d+ s/);
    // The music laid later in the file (the With Prompt cut): the silence before it is no gap.
    const late = run('--sound', made('film-quiet-late.m4a', `${laid},adelay=5000:all=1`), '--music-at', '5');
    expect(late.status).toBe(0);
    expect(late.stdout).toContain('no music is laid here: before its start');
  }, 120000);
});
