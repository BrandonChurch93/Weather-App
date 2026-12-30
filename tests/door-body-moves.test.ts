// A DOOR WHOSE BODY MOVES BETWEEN TWO CALLS STILL ENDS (src/world/small/door.ts, `plainDoor`). Behind a page whose
// frames go on, the list of doors is given a call a frame, and a body that moves (the small stars bob) is another
// dress at each call. MEASURED before the mend, Dec 28, 2026 (software drawing, 390 by 844 at 3, clear night, Now's
// own doors met behind the simple picture): "clear-night-small-stars@now: its door was given 1600 calls and never
// said "done"", 33 s of the page's time. The glass's REAL dress on a card that only writes down what it is asked to
// draw, as tests/frame-door-one-program.test.ts makes one.
import { readFileSync } from 'node:fs';
import { NormalBlending, Vector2, type ShaderMaterial, type WebGLRenderer } from 'three';
import { describe, expect, it } from 'vitest';
import { dressGlass, publishGlass, type GlassDress } from '../src/world/glass/dress';
import { holderMesh, plainDoor } from '../src/world/small/door';
import { clearDress } from '../src/world/small/moon';

/** A card that draws nothing and writes down the programs it is handed and how often it is asked to draw. */
function card() {
  const programs = new Set<string>();
  let draws = 0;
  const renderer = { autoClear: true, render(scene: { children: { material: ShaderMaterial }[] }) { const m = scene.children[0]!.material; draws += 1; programs.add(`${m.vertexShader}\n${m.fragmentShader}\n${JSON.stringify(m.defines ?? {})}|${m.side}|${m.transparent === false && m.blending === NormalBlending}`); } };
  publishGlass(renderer as unknown as WebGLRenderer, { uRT: { value: new Vector2(800, 600) } });
  return { renderer: renderer as unknown as WebGLRenderer, count: () => ({ programs: programs.size, draws }) };
}
/** Every program of the dress, on a card of its own. */
function programsOf(acrossM?: number): number {
  const { renderer, count } = card(), dress = dressGlass(renderer, holderMesh(false), clearDress('small', acrossM));
  while (dress.warmBuffers()) { /* one program a call */ }
  dress.dispose();
  return count().programs;
}

describe('the door of a drawer of few bodies (src/world/small/door.ts, `plainDoor`)', () => {
  it('a body that stands still: the door ends, with every program of its dress made and one program a call at the most', () => {
    const { renderer, count } = card(), door = plainDoor(renderer), wear = { opts: clearDress('small', 0.01), pieced: false };
    const dress = dressGlass(renderer, holderMesh(false), wear.opts);
    let calls = 0;
    for (let more = true; more; calls += 1) {
      const before = count().programs;
      more = door.step([{ dress: () => dress, wear }], []);
      expect(count().programs - before).toBeLessThanOrEqual(1);
      if (calls > 100) throw new Error('the door never says no more');
    }
    expect(count().programs).toBe(programsOf(0.01));
    expect(dress.warmBuffers()).toBe(false);
    dress.dispose(); door.dispose();
  });

  it('a body that is another dress at every call: the door still ends, and every program of its name is made', () => {
    const { renderer, count } = card(), door = plainDoor(renderer), wear = { opts: clearDress('small', 0.01), pieced: false };
    const made: GlassDress[] = [];
    let calls = 0;
    for (let more = true; more; calls += 1) {
      // As the stars' one body is at each call of a page that moves: a new dress of the same name, the one before let go.
      made.at(-1)?.dispose();
      const dress = dressGlass(renderer, holderMesh(false), wear.opts);
      made.push(dress);
      const before = count().programs;
      more = door.step([{ dress: () => dress, wear }], []);
      expect(count().programs - before).toBeLessThanOrEqual(1);
      if (calls > 100) throw new Error('the door never says no more');
    }
    expect(count().programs).toBe(programsOf(0.01));
    // A dress of that name made after the door ended asks the card for no new program.
    const after = dressGlass(renderer, holderMesh(false), wear.opts), before = count().programs;
    while (after.warmBuffers()) { /* one program a call */ }
    expect(count().programs).toBe(before);
    after.dispose(); made.at(-1)?.dispose(); door.dispose();
  });

  it('two bodies of one name that stand in the same frame are no moved body: no holder is made for them', () => {
    const { renderer, count } = card(), door = plainDoor(renderer), wear = { opts: clearDress('small', 0.01), pieced: false };
    const two = [dressGlass(renderer, holderMesh(false), wear.opts), dressGlass(renderer, holderMesh(false), wear.opts)];
    let calls = 0;
    for (let more = true; more; calls += 1) {
      more = door.step(two.map((dress) => ({ dress: () => dress, wear })), []);
      if (calls > 100) throw new Error('the door never says no more');
    }
    expect(count().programs).toBe(programsOf(0.01));
    // Each of the two was walked to its own end by the door: neither has a program left to ask for.
    expect(two.map((dress) => dress.warmBuffers())).toEqual([false, false]);
    for (const dress of two) dress.dispose();
    door.dispose();
  });

  it('the page hands the world frames of a change of view behind the simple picture, and its own tab\'s doors with the others', () => {
    const main = readFileSync('src/app/main.tsx', 'utf8'), drawn = readFileSync('src/capture/drawn.ts', 'utf8');
    // The moves are tried before the pictures change places, never in sight, and no frame of the page's own is drawn between them.
    expect(main).toContain("if (!visitor || !fenced || !asksFirst || !behindSimple() || !afterOver || tabsMade) return false;");
    expect(main).toContain('if (afterOver && !movesDue() && !landDue()) { tabsMade = true;');
    expect(main).toContain('try { whole = tryFrame(() => { live.rehearse(from, to, share); }, `move ${from}>${to}`); } catch { whole = true; }');
    // The tab in sight last, behind the simple picture alone.
    expect(main).toContain('if (tabs > 1) { try { for (const part of live.partsAt(here)) out.push(awayItem(part, here)); }');
    // What a rehearsed frame leaves behind is put back, and a capture is never handed one.
    expect(drawn).toContain("if (!world || !clock || built === INTERFACE_VIEW || address.mode !== 'live' || mover.reducedMotion || from === to) return false;");
    expect(drawn).toContain('({ mover, motionBars, address, faceDrawn, eventMoves, events, eventsDrawn, openingTold, needleTold, objectsDrawn, seenDrawn } = now);');
  });
});
