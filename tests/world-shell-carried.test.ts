// LAB (the lead's D1465 of Dec 13, 2026, row 610; not for main): the shell carried past the half of Now to Places.
// The stage hands the chosen place's body (part dome-weather, the cloud arrival) in place of the sculpture from the
// half on (src/motion/stageMove.ts, chosenBetween), and the pipeline dropped the shell in that one frame. Here the
// reader of the pipeline is run on objects as the stage hands them (MEASURED on the built lab, iPad, kind rain:
// frame 121 of 240 holds places.dome.0.weather at -1.121, 0.669, 0 with glass 0.012), and the lines that hand the
// shell to the glass drawer are pinned. The pixels are read on the built app (lab/glass/_fmscan3.mjs, never committed).
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CARRIED_SHELL_KINDS, carriedShell } from '../src/world/pipeline';

const pipeline = readFileSync('src/world/pipeline.ts', 'utf8');
const at = (x: number, y: number, z: number) => ({ position: [x, y, z], rotation: [0, 0, 0], scale: [1, 1, 1] });
const arrival = (glass: number) => ({ way: 'cloud', share: 0.5 + glass / 2, vapour: 1, glass, opacity: 1, weatherBorn: true });
const body = (x: number, glass: number | null, kind = 'rain', piece = 'body') => ({ id: 'places.dome.0.weather', part: 'dome-weather', at: at(x, 0.669, 0), box: [0.6, 0.371, 0.3], values: { index: 0, kind, piece }, ...(glass === null ? {} : { arrival: arrival(glass) }) });
const jar = (x: number) => ({ id: 'places.dome.0', part: 'domes', at: at(x, 0.5, 0), box: [0.9, 1, 0.9], values: { index: 0 } });
const read = (objects: object[]) => carriedShell(objects as never);

describe('the shell carried past the half of Now to Places (LAB, D1465)', () => {
  it('is the chosen place\'s body as a glass object: all vapour, by 1 minus the body\'s own glass share', () => {
    for (const glass of [0, 0.012, 0.367, 0.914, 1]) {
      const shell = read([jar(-2.214), body(-1.121, glass)])!;
      expect(shell.part).toBe('glass');
      expect(shell.at.position).toEqual([-1.121, 0.669, 0]);
      expect(shell.box).toEqual([0.6, 0.371, 0.3]);
      expect(shell.arrival!.glass).toBe(0);
      expect(shell.arrival!.opacity).toBeCloseTo(1 - glass, 12);
    }
    // Whole at the half, nothing on the move's last frame.
    expect(read([jar(-2.214), body(-1.107, 0)])!.arrival!.opacity).toBe(1);
    expect(read([jar(-2.214), body(-2.2139, 1)])!.arrival!.opacity).toBe(0);
  });

  it('is none at rest, none for a body that clouds over on its own jar, none for the fall, none for another kind', () => {
    expect(read([jar(-2.214), body(-2.214, null)])).toBeUndefined();
    expect(read([jar(-2.214), body(-2.214, 0.4)])).toBeUndefined();
    expect(read([jar(-2.214), body(-1.121, 0.4, 'rain', 'fall')])).toBeUndefined();
    expect([...CARRIED_SHELL_KINDS]).toEqual(['rain', 'showers', 'heavy_rain', 'fog']);
    for (const kind of ['snow', 'cloudy', 'tornado', 'windy', 'dust', 'hurricane', 'sunny', 'full_moon', 'thunderstorm', 'null']) expect(read([jar(-2.214), body(-1.121, 0.4, kind)])).toBeUndefined();
  });

  it('stands for the sculpture only where the frame holds no glass object, and is handed to the glass drawer alone', () => {
    expect(pipeline).toContain('shellCarried = glassOwn === undefined ? carriedShell(frame.objects) : undefined;');
    expect(pipeline).toContain('const glass = glassOwn ?? shellCarried;');
    expect(pipeline).toContain("objects: shellCarried && d.part === 'glass' && !d.standIn ? [shellCarried] : d.objects,");
  });

  it('writes no depth under opacity 1 and is drawn after the others of its pass (D1392, way (a))', () => {
    expect(pipeline).toContain('for (const m of [glassMat, glassMirrorMat]) m.depthWrite = shellCarried === undefined || (arrival?.opacity ?? 1) >= 1;');
    expect(pipeline).toContain("for (const d of shellCarried && name === 'glass' ? [...list.filter((one) => one.part !== 'glass'), ...list.filter((one) => one.part === 'glass')] : list) {");
  });
});
