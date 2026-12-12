// The portfolio loop is a mode of the film tool (`npm run loop`, kit/08-BUILD-ORDER.md, The final, 9): it draws the
// app's own ring of `loop.kinds` from the built app and never opens the film page. Here: what it refuses, and the
// numbers it reads. The drawing itself needs a browser and is run by the film seat, not by this test.
import { spawnSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const config = JSON.parse(readFileSync('config/showcase.json', 'utf8'));
const run = (env: Record<string, string>, ...words: string[]) => spawnSync(process.execPath, ['tools/film.mjs', ...words], { encoding: 'utf8', timeout: 20000, env: { ...process.env, ...env } });

describe('film-loop', () => {
  it('`npm run loop` is the film tool in its loop mode, and --help names it', () => {
    expect(JSON.parse(readFileSync('package.json', 'utf8')).scripts.loop).toBe('node tools/film.mjs --loop');
    const help = run({}, '--help');
    expect(help.status).toBe(0);
    expect(help.stdout).toContain('--loop');
  });

  it('with no built app it stops with one line and draws nothing', () => {
    const stopped = run({ WEATHER_DIST: 'out/work/no-such-build' }, '--loop');
    expect(stopped.status).toBe(2);
    expect(stopped.stdout).toBe('');
    expect(stopped.stderr.trim().split('\n')).toHaveLength(1);
    expect(stopped.stderr).toContain('npm run build');
  });

  it('the loop is a whole number of frames, each kind 2 bars, inside the 6 to 9 seconds asked', () => {
    const { seconds, fps, kinds, barSeconds, minSeconds, maxSeconds, width } = config.loop;
    expect(Number.isInteger(seconds * fps)).toBe(true);
    expect(seconds).toBeGreaterThanOrEqual(minSeconds);
    expect(seconds).toBeLessThanOrEqual(maxSeconds);
    expect(kinds.length * 2 * barSeconds).toBe(seconds);
    expect(width % 2).toBe(0);
    expect(config.export.files.loop).toContain(`${width}x${width / 2}`);
    expect(config.export.files.loopStill).toContain(`${width}x${width / 2}`);
  });

  it('the tool proves the ring closes by the pictures and writes the screenshot from the file itself', () => {
    const tool = readFileSync('tools/film.mjs', 'utf8');
    expect(tool).toMatch(/for \(let n = 0; n <= frames; n \+= 1\)/);
    expect(tool).toMatch(/'-frames:v', String\(frames\)/);
    expect(tool).toMatch(/'-i', video, '-frames:v', '1'/);
    expect(tool).toContain("'-an'");
  });
});
