// LAB (the lead's D1465 of Dec 13, 2026, row 610; not for main): the shell carried past the half of Now to Places.
// The stage hands the chosen place's body (part dome-weather, the cloud arrival) in place of the sculpture from the
// half on (src/motion/stageMove.ts, chosenBetween), and the pipeline dropped the shell in that one frame. Here the
// reader of the pipeline is run on objects as the stage hands them (MEASURED on the built lab, iPad, kind rain:
// frame 121 of 240 holds places.dome.0.weather at -1.121, 0.669, 0 with glass 0.012), and the lines that hand the
// shell to the glass drawer are pinned. The pixels are read on the built app (lab/glass/_fmscan3.mjs, never committed).
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CARRIED_SHELL_KINDS, SHELL_SEAT_BY, carriedShell, heldSeat } from '../src/world/pipeline';

const pipeline = readFileSync('src/world/pipeline.ts', 'utf8');
const at = (x: number, y: number, z: number) => ({ position: [x, y, z], rotation: [0, 0, 0], scale: [1, 1, 1] });
const arrival = (glass: number) => ({ way: 'cloud', share: 0.5 + glass / 2, vapour: 1, glass, opacity: 1, weatherBorn: true });
const body = (x: number, glass: number | null, kind = 'rain', piece = 'body') => ({ id: 'places.dome.0.weather', part: 'dome-weather', at: at(x, 0.669, 0), box: [0.6, 0.371, 0.3], values: { index: 0, kind, piece }, ...(glass === null ? {} : { arrival: arrival(glass) }) });
const jar = (x: number) => ({ id: 'places.dome.0', part: 'domes', at: at(x, 0.5, 0), box: [0.9, 1, 0.9], values: { index: 0 } });
const icon = (x: number, opacity = 1) => ({ id: 'places.dome.0.icon', part: 'jar-icons', at: at(x, 0.94, 0), box: [0.6, 0.417, 0.3], values: { index: 0, code: 'I12' }, arrival: { way: 'form', share: 0.25, vapour: 0.5, glass: 0, opacity, weatherBorn: false } });
const read = (objects: object[]) => carriedShell(objects as never);
const seat = (objects: object[]) => heldSeat(objects as never);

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
    expect(pipeline).toContain("handed = shellCarried && d.part === 'glass' && !d.standIn ? (name === 'glass-back' ? [] : [shellCarried]) : seat && d.objects.some((one) => one.id === seat.id) ? d.objects.map((one) => (one.id === seat.id ? seat : one)) : d.objects;");
    expect(pipeline).toContain('frame, objects: handed, camera: mirrored ? camMirror : cam });');
  });

  it('step 2: leaves the body\'s box for the seat of its jar\'s own cloud by SHELL_SEAT_BY of the body\'s glass, and stays on it', () => {
    expect(SHELL_SEAT_BY).toBe(0.45);
    const placed = (glass: number) => read([jar(-2.214), body(-1.5, glass), icon(-2.214)])!.at.position;
    expect(placed(0)).toEqual([-1.5, 0.669, 0]);
    const half = placed(SHELL_SEAT_BY / 2);
    expect(half[0]).toBeCloseTo((-1.5 - 2.214) / 2, 12);
    expect(half[1]).toBeCloseTo((0.669 + 0.94) / 2, 12);
    for (const glass of [SHELL_SEAT_BY, 0.6, 0.9, 1]) expect(placed(glass)).toEqual([-2.214, 0.94, 0]);
    // Ever nearer the seat, never past it.
    let last = -1.5;
    for (let glass = 0.01; glass <= SHELL_SEAT_BY; glass += 0.01) { const x = placed(glass)[0]; expect(x).toBeLessThan(last); expect(x).toBeGreaterThanOrEqual(-2.214); last = x; }
    // The shell's own two numbers are not moved by the seat.
    // The thin middle of e9bb5bb0: with a seat to go to the shell is whole until it is on the seat, then leaves by the rest of the body's glass share.
    expect(read([jar(-2.214), body(-1.5, 0.3), icon(-2.214)])!.arrival).toMatchObject({ glass: 0, opacity: 1 });
    expect(read([jar(-2.214), body(-1.5, SHELL_SEAT_BY), icon(-2.214)])!.arrival!.opacity).toBe(1);
    expect(read([jar(-2.214), body(-1.5, 0.725), icon(-2.214)])!.arrival!.opacity).toBeCloseTo(0.5, 12);
    expect(read([jar(-2.214), body(-1.5, 1), icon(-2.214)])!.arrival!.opacity).toBe(0);
    expect(read([jar(-2.214), body(-1.5, 0.3)])!.arrival!.opacity).toBeCloseTo(0.7, 12);
  });

  it('step 2: the jar\'s own cloud is out until the shell is on the seat, then up by the root of the rest of the body\'s glass, over its own forming', () => {
    const up = (glass: number, opacity = 1) => seat([jar(-2.214), body(-1.5, glass), icon(-2.214, opacity)])!;
    for (const glass of [0, 0.2, SHELL_SEAT_BY]) expect(up(glass).arrival!.opacity).toBe(0);
    expect(up(0.725).arrival!.opacity).toBeCloseTo(Math.sqrt(0.5), 12);
    expect(up(1).arrival!.opacity).toBe(1);
    expect(up(0.725, 0.5).arrival!.opacity).toBeCloseTo(Math.sqrt(0.5) / 2, 12);
    expect(up(0.725)).toMatchObject({ id: 'places.dome.0.icon', part: 'jar-icons', at: at(-2.214, 0.94, 0), arrival: { way: 'form', vapour: 0.5, glass: 0 } });
    // None with no shell carried (rest; a body on its own jar; another kind) and none where the jar holds no cloud of its own.
    expect(seat([jar(-2.214), body(-2.214, null), icon(-2.214)])).toBeUndefined();
    expect(seat([jar(-2.214), body(-2.214, 0.4), icon(-2.214)])).toBeUndefined();
    expect(seat([jar(-2.214), body(-1.5, 0.4, 'snow'), icon(-2.214)])).toBeUndefined();
    expect(seat([jar(-2.214), body(-1.5, 0.4)])).toBeUndefined();
    expect(pipeline).toContain('seatHeld = shellCarried ? heldSeat(frame.objects) : undefined;');
  });

  it('writes no depth under opacity 1 and is drawn after the others of its pass (D1392, way (a))', () => {
    expect(pipeline).toContain('for (const m of [glassMat, glassMirrorMat]) m.depthWrite = shellCarried === undefined || (arrival?.opacity ?? 1) >= 1;');
    expect(pipeline).toContain("const late = (one: { part: string | null }) => one.part === 'jar-icons';");
    expect(pipeline).toContain("for (const d of shellCarried && name === 'glass' ? [...list.filter((one) => one.part !== 'glass' && !late(one)), ...list.filter((one) => one.part === 'glass'), ...list.filter(late)] : list) {");
  });
});
