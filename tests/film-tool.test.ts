// The film tool starts nothing it was not asked for: `--help` prints its header and exits, and anything it does
// not know stops it with one line (the lead ran `--help` on Dec 5, 2026 and it began a whole detached recording).
import { spawnSync } from 'node:child_process';
import { existsSync, readdirSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const run = (...words: string[]) => spawnSync(process.execPath, ['tools/film.mjs', ...words], { encoding: 'utf8', timeout: 20000 });
const pidFiles = () => (existsSync('out/work/previews') ? readdirSync('out/work/previews').filter((name) => name.endsWith('.pid')).sort() : []);

describe('film-tool', () => {
  it('--help prints the header, exits clean and starts no recording', () => {
    const before = pidFiles();
    const help = run('--help');
    expect(help.status).toBe(0);
    expect(help.stdout).toContain('npm run film -- --preview 2 --what Blockout');
    for (const name of ['--shots', '--every', '--prompt', '--fresh', '--foreground', '--status', '--panes', '--stills', '--stop', '--help']) expect(help.stdout).toContain(name);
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
});
