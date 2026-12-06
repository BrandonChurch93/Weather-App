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
    for (const name of ['--shots', '--every', '--prompt', '--fresh', '--foreground', '--status', '--panes', '--standins', '--stills-real', '--stills', '--stop', '--help']) expect(help.stdout).toContain(name);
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

  it('a shot or a cue the cut list does not have, and an --every that is no whole number, stop it too', () => {
    for (const words of [['--shots', '3,44'], ['--stills', 'no:cue'], ['--every', '0'], ['--every', 'two']]) {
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
    expect(gain).toBeLessThanOrEqual(0);
    expect(ceiling).toBeLessThanOrEqual(-1);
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
    const encode = spawnSync('ffmpeg', ['-v', 'error', '-y', '-i', track, '-af', `atrim=0:110,asetpts=PTS-STARTPTS,volume=${gain}dB`, '-c:a', 'aac', '-b:a', '192k', made], { encoding: 'utf8', timeout: 60000 });
    expect(encode.status).toBe(0);
    const read = spawnSync('ffmpeg', ['-hide_banner', '-nostats', '-i', made, '-af', 'ebur128=peak=true,volumedetect', '-f', 'null', '-'], { encoding: 'utf8', timeout: 60000, maxBuffer: 1 << 28 });
    const truePeak = Number(/True peak:\s*Peak:\s*(-?[\d.]+) dBFS/.exec(read.stderr)?.[1]);
    const sample = Number(/max_volume: (-?[\d.]+) dB/.exec(read.stderr)?.[1]);
    expect(truePeak).toBeLessThanOrEqual(ceiling);
    expect(sample).toBeLessThanOrEqual(ceiling);
  }, 120000);
});
