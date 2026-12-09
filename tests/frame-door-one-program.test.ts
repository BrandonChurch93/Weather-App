// ONE PROGRAM A CALL OF A DOOR OVER SEVERAL DRESSES (the lead's ruling of Dec 7, 2026, 7:52 PM MT, on gate 3's red
// line: tests/warm-door.mjs, "no slice asked the card for more than one program"). The glass's REAL dress
// (src/world/glass/dress.ts, `warmBuffers`) on a card that only writes down what it is asked to draw, as
// tests/small-door.test.ts makes one: a PROGRAM is a material's two texts, its defines, its side and whether it
// blends. A part's door walks its dresses in the form the world's parts use,
// `for (const dress of dresses) if (dress.warmBuffers()) return true; return false;`. MEASURED before the mend on a
// live page: the call that drew a dress's LAST material answered false, the loop went on to the next dress, and the
// one call linked two programs (storm-sculpture twice, northern-lights-ice-crystals once).
import { NormalBlending, Vector2, type ShaderMaterial, type WebGLRenderer } from 'three';
import { describe, expect, it } from 'vitest';
import { dressGlass, publishGlass } from '../src/world/glass/dress';
import { holderMesh } from '../src/world/small/door';
import { clearDress } from '../src/world/small/moon';

/** A card that draws nothing and writes down the programs it is handed and how often it is asked to draw. */
function card() {
  const programs = new Set<string>();
  let draws = 0;
  const renderer = { autoClear: true, render(scene: { children: { material: ShaderMaterial }[] }) { const m = scene.children[0]!.material; draws += 1; programs.add(`${m.vertexShader}\n${m.fragmentShader}\n${JSON.stringify(m.defines ?? {})}|${m.side}|${m.transparent === false && m.blending === NormalBlending}`); } };
  publishGlass(renderer as unknown as WebGLRenderer, { uRT: { value: new Vector2(800, 600) } });
  return { renderer: renderer as unknown as WebGLRenderer, count: () => ({ programs: programs.size, draws }) };
}
/** The door of a part of several dresses, in the parts' own form: the first dress that drew ends the call. */
const doorOf = (dresses: readonly { warmBuffers(): boolean }[]) => (): boolean => { for (const dress of dresses) if (dress.warmBuffers()) return true; return false; };

describe('a door over several dresses (src/world/glass/dress.ts, `warmBuffers`)', () => {
  it('two dresses of two different texts: no call hands the card more than one draw or makes more than one program, and every program of both is made', () => {
    const { renderer, count } = card();
    // Two bodies whose texts differ: the small clear glass, and the same with milk inside (another fragment text).
    const dresses = [dressGlass(renderer, holderMesh(false), clearDress('small')), dressGlass(renderer, holderMesh(false), clearDress('small', 0.01))];
    const door = doorOf(dresses);
    const calls: { programs: number; draws: number; more: boolean }[] = [];
    for (let more = true; more;) {
      const before = count();
      more = door();
      const after = count();
      calls.push({ programs: after.programs - before.programs, draws: after.draws - before.draws, more });
      if (calls.length > 100) throw new Error('the door never says no more');
    }
    const made = count().programs;
    expect(Math.max(...calls.map((call) => call.draws))).toBe(1);
    expect(Math.max(...calls.map((call) => call.programs))).toBe(1);
    // The same two walked each to its end on a second card make the same programs (texts the two share are one
    // program on a card), and each makes some the other does not: the two texts differ.
    const second = card(), each = [undefined, 0.01].map((acrossM) => { const before = second.count().programs, dress = dressGlass(second.renderer, holderMesh(false), clearDress('small', acrossM)); while (dress.warmBuffers()) { /* one program a call */ } dress.dispose(); return second.count().programs - before; });
    expect(each.every((programs) => programs > 0)).toBe(true);
    expect(made).toBe(second.count().programs);
    // The answer's meaning: true after a draw, false when nothing was left and nothing was drawn.
    expect(calls.every((call) => call.more === (call.draws === 1))).toBe(true);
    expect(calls.at(-1)).toEqual({ programs: 0, draws: 0, more: false });
    for (const dress of dresses) { expect(dress.warmBuffers()).toBe(false); dress.dispose(); }
    expect(count().programs).toBe(made);
  });

  it('a dress with no pipeline on its renderer does nothing and answers true (a part waits, it does not go on)', () => {
    const bare = { autoClear: true, render() { throw new Error('nothing may be drawn'); } } as unknown as WebGLRenderer;
    const dress = dressGlass(bare, holderMesh(false), clearDress('small'));
    expect([dress.warmBuffers(), dress.warmBuffers()]).toEqual([true, true]);
    dress.dispose();
  });
});
