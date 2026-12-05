// `real-data-bytes` (kit/spec/FILM.md, Tests the film adds): every file of the
// recorded day the film's real-data shot plays equals the SHA-256 in its
// manifest, the manifest says "recorded": true, and no file of it carries
// "authored".
import { createHash } from 'node:crypto';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';

const folder = join('data', 'recorded');
const days = existsSync(folder) ? readdirSync(folder).filter((name) => /^\d{8}T\d{4}Z$/.test(name) && statSync(join(folder, name)).isDirectory()).sort() : [];
const g = globalThis as Record<string, unknown>;
g.__FILM_BLOCK__ = JSON.parse(readFileSync('config/showcase.json', 'utf8')).film;
g.__FILM_RECORDED__ = days;

let config: typeof import('../src/film/config');
let shots: typeof import('../src/film/shots');
let timeline: typeof import('../src/film/timeline');
beforeAll(async () => {
  config = await import('../src/film/config');
  shots = await import('../src/film/shots');
  timeline = await import('../src/film/timeline');
});

interface Manifest {
  recorded?: unknown;
  authored?: unknown;
  id?: string;
  files: { path: string; bytes: number; sha256: string }[];
}

describe('real-data-bytes', () => {
  it('the day the shot plays is the day its address names, and a folder of data/recorded/', () => {
    const day = config.realDataDay();
    expect(day).not.toBeNull();
    expect(days).toContain(day);
    const address = shots.shotState(timeline.cueFrame(config.filmBlock().realDataShot)).address!;
    expect(new URLSearchParams(address.split('?')[1]).get('recorded')).toBe(day);
  });

  it('its manifest says "recorded": true and every file equals the SHA-256 and the bytes written there', () => {
    const day = config.realDataDay()!;
    const manifest = JSON.parse(readFileSync(join(folder, day, 'manifest.json'), 'utf8')) as Manifest;
    expect(manifest.recorded).toBe(true);
    expect(manifest.authored).toBeUndefined();
    expect(manifest.id).toBe(day);
    expect(manifest.files.length).toBeGreaterThan(0);
    for (const file of manifest.files) {
      const body = readFileSync(join(folder, day, file.path));
      expect(body.length, file.path).toBe(file.bytes);
      expect(createHash('sha256').update(body).digest('hex'), file.path).toBe(file.sha256);
    }
  });

  it('no file of it carries "authored"', () => {
    const day = config.realDataDay()!;
    const manifest = JSON.parse(readFileSync(join(folder, day, 'manifest.json'), 'utf8')) as Manifest;
    for (const file of manifest.files) {
      const text = readFileSync(join(folder, day, file.path), 'utf8');
      expect(text.includes('"authored"'), file.path).toBe(false);
    }
  });
});
