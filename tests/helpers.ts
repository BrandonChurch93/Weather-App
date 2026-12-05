import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

export const ROOT = join(import.meta.dirname, '..');

export function readJson<T = unknown>(path: string): T {
  return JSON.parse(readFileSync(join(ROOT, path), 'utf8')) as T;
}

export function filesUnder(folder: string): string[] {
  return readdirSync(folder).sort().flatMap((name) => {
    const path = join(folder, name);
    return statSync(path).isDirectory() ? filesUnder(path) : [path];
  });
}

/** Every source file under src/, as a path from the repo root and its text. */
export function sources(): { path: string; text: string }[] {
  return filesUnder(join(ROOT, 'src'))
    .filter((path) => /\.(ts|tsx|js|jsx|mjs|glsl|vert|frag|css)$/.test(path))
    .map((path) => ({ path: path.slice(ROOT.length + 1).replace(/\\/g, '/'), text: readFileSync(path, 'utf8') }));
}

/** The one file that may read a real clock: the injected live clock. */
export const LIVE_CLOCK = 'src/core/liveClock.ts';

/** Lines of a source that match, with comments left out, as `path:line: text`. */
export function findInCode(pattern: RegExp, allow: readonly string[] = []): string[] {
  const hits: string[] = [];
  for (const { path, text } of sources()) {
    if (allow.includes(path)) continue;
    const code = text.replace(/\/\*[\s\S]*?\*\//g, (block) => block.replace(/[^\n]/g, ' '));
    code.split('\n').forEach((line, i) => {
      const bare = line.replace(/\/\/.*$/, '');
      if (pattern.test(bare)) hits.push(`${path}:${i + 1}: ${line.trim()}`);
    });
  }
  return hits;
}
