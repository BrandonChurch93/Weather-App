// The film tool starts nothing it was not asked for: `--help` prints its header and exits, and anything it does
// not know stops it with one line (the lead ran `--help` on Dec 5, 2026 and it began a whole detached recording).
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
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
    expect(status.stdout).toMatch(/recording now: (no|process \d+)/);
    expect(pidFiles()).toEqual(before);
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
});
