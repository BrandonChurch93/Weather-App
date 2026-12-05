// `real-data-only-there` (kit/spec/FILM.md, Tests the film adds): no frame
// outside the real-data shot shows the line, and no frame of the loop does.
// The loop is drawn by the app alone; the line is drawn by the film's layer
// alone. So the loop half is proved on what can draw the line: nothing of the
// app holds the line's words or the key that names them.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { beforeAll, describe, expect, it } from 'vitest';

const film = JSON.parse(readFileSync('config/showcase.json', 'utf8')).film as { realDataLine: string; realDataShot: string };
const g = globalThis as Record<string, unknown>;
g.__FILM_BLOCK__ = film;
g.__FILM_RECORDED__ = ['20261205T0639Z'];

let shots: typeof import('../src/film/shots');
let timeline: typeof import('../src/film/timeline');
let texts: typeof import('../src/film/texts');
beforeAll(async () => {
  shots = await import('../src/film/shots');
  timeline = await import('../src/film/timeline');
  texts = await import('../src/film/texts');
});

function filesUnder(folder: string): string[] {
  return readdirSync(folder).flatMap((name) => {
    const path = join(folder, name);
    return statSync(path).isDirectory() ? filesUnder(path) : [path];
  });
}

describe('real-data-only-there', () => {
  it('no frame of the body outside the shot shows the line, in its state or in the words its layer draws', () => {
    const shot = timeline.CUTLIST.shots.find((one) => one.starts_on === film.realDataShot)!;
    let shown = 0;
    for (let frame = 0; frame < timeline.FILM_FRAMES; frame += 1) {
      const state = shots.shotState(frame);
      const inShot = frame >= shot.from_frame && frame < shot.to_frame;
      const words = texts.layerTexts(state, { shortName: 'Weather' });
      if (!inShot) {
        expect(state.layer.line, `frame ${frame}`).toBeNull();
        expect(words, `frame ${frame}`).not.toContain(film.realDataLine);
      } else if (state.layer.line) {
        shown += 1;
      }
    }
    expect(shown).toBeGreaterThan(0);
  });

  it('the first frame after the shot\'s cut does not show it, and the prompt opening never does', () => {
    const shot = timeline.CUTLIST.shots.find((one) => one.starts_on === film.realDataShot)!;
    expect(shots.shotState(shot.to_frame - 1).layer.line).not.toBeNull();
    expect(shots.shotState(shot.to_frame).layer.line).toBeNull();
    for (const frame of [0, 100, 400]) expect(JSON.stringify(shots.promptState(frame))).not.toContain(film.realDataLine);
  });

  it('no frame of the loop can show it: nothing of the app outside src/film/ holds the line or names its key', () => {
    const sources = filesUnder('src').filter((path) => !path.startsWith(join('src', 'film')) && /\.(ts|tsx|css|html|json)$/.test(path));
    expect(sources.length).toBeGreaterThan(10);
    for (const path of sources) {
      const text = readFileSync(path, 'utf8');
      expect(text.includes(film.realDataLine), path).toBe(false);
      expect(text.includes('realDataLine'), path).toBe(false);
    }
    expect(readFileSync('index.html', 'utf8')).not.toContain(film.realDataLine);
    // The app's bundle is built without the film's block of the config, so the words are not in it to draw.
    expect(readFileSync('vite.config.ts', 'utf8')).toMatch(/BUILD_ONLY_BLOCKS = \[[^\]]*'film'/);
    if (existsSync('dist')) for (const path of filesUnder('dist').filter((one) => /\.(js|html|css|json)$/.test(one))) expect(readFileSync(path, 'utf8').includes(film.realDataLine), path).toBe(false);
  });
});
