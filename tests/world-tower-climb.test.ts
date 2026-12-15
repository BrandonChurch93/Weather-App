// The cloud inside the Storm tower moves (kit/spec/MOTION.md 8.3: "Vapour inside the glass bubbles climbs the tower and
// spreads outward under the flat top"; "Vapour, curtain and rod light close every loop"), a first form. The glass's body
// of vapour by formula has one noise read; a dress that names `milk.flow` carries that read: `up` along the body's own
// height (the column), `out` from the body's own middle both ways along its x (the anvil). Pinned here: how far it has
// gone is a whole count of the noise's tiles a loop (so the loop closes), half as fast under reduced motion, the same
// for the same motion time; the text carries the line only for a dress that names a flow; the tower's two cloudy
// pieces name theirs and the drawer tells each draw. No pixel is read.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { glassFrag } from '../src/world/glass/shaders';
import { MOTION } from '../src/world/shared/motion';
import { TOWER } from '../src/world/stage/settings';
import { towerClimb } from '../src/world/stage/tower';

const read = (path: string): string => readFileSync(new URL(`../${path}`, import.meta.url), 'utf8');

describe('the cloud inside the Storm tower moves', () => {
  it('goes a whole count of tiles a loop, so the loop closes, and half as fast under reduced motion', () => {
    const { perLoop, stillPerLoop } = TOWER.inside.flow;
    expect(Number.isInteger(perLoop)).toBe(true); expect(Number.isInteger(stillPerLoop)).toBe(true);
    expect(perLoop).toBeGreaterThan(0); expect(stillPerLoop * 2).toBe(perLoop);
    expect(towerClimb(0, false)).toBe(0);
    expect(towerClimb(MOTION.loopBars, false)).toBe(perLoop);
    expect(towerClimb(MOTION.loopBars, true)).toBe(stillPerLoop);
    expect(towerClimb(MOTION.loopBars / 2, false)).toBeCloseTo(perLoop / 2, 12);
    expect(towerClimb(0.37, false)).toBe(towerClimb(0.37, false));
    for (let k = 1; k < 16; k++) expect(towerClimb((k * MOTION.loopBars) / 16, false)).toBeGreaterThan(towerClimb(((k - 1) * MOTION.loopBars) / 16, false));
  });

  it('is in the glass\'s text only for a dress that names a flow: up the height, or out from the middle both ways', () => {
    const own = { floorM: 0.1, small: true, body: 4 } as const;
    const plain = glassFrag(0, false, 'solid', false, own), up = glassFrag(0, false, 'solid', false, { ...own, flow: 'up' }), out = glassFrag(0, false, 'solid', false, { ...own, flow: 'out' });
    expect(plain).not.toContain('uMilkClimb');
    expect(plain).toContain('thick *= mix(1.0 - uMilk.z, 1.0, vNoise((uInvModelOwn * vec4(Pm, 1.0)).xyz / uMilk.y).r);');
    for (const text of [up, out]) {
      expect(text).toContain('uniform float uMilkClimb;');
      expect(text).toContain('vec3 mq = (uInvModelOwn * vec4(Pm, 1.0)).xyz / uMilk.y;');
      expect(text).toContain('float mn = vNoise(mq).r; thick *= mix(1.0 - uMilk.z, 1.0, mn);');
      // the wisps: the cover is cut between them by the same one read of the noise (no read more)
      expect(text).toContain('uniform vec4 uMilkWisp;');
      expect(text).toContain('am *= mix(1.0 - uMilkWisp.x, 1.0, smoothstep(uMilkWisp.y, uMilkWisp.z, mn));');
      expect(text.split('vNoise(mq)').length).toBe(2);
    }
    expect(up).toContain('mq.y = mq.y * uMilkWisp.w - uMilkClimb;'); expect(up).not.toContain('abs(mq.x)');
    expect(out).toContain('mq.x = abs(mq.x) * uMilkWisp.w - uMilkClimb;'); expect(out).not.toContain('mq.y = mq.y * uMilkWisp.w');
    expect(plain).not.toContain('uMilkWisp');
  });

  it('is told to the dress for each draw, and the tower\'s column and anvil name their flow', () => {
    const dress = read('src/world/glass/dress.ts'), tower = read('src/world/stage/tower.ts');
    expect(dress).toContain('if (opts.milk.flow) own.uMilkClimb = { value: 0 };');
    expect(dress).toContain('if (own.uMilkClimb) own.uMilkClimb.value = tiles;');
    expect(dress).toContain('if (opts.milk.flow) own.uMilkWisp = { value: new THREE.Vector4(...(opts.milk.wisp ?? [0, 0, 1, 1])) };'); // a flow that names no wisps: none cut, the noise not drawn out
    expect(tower).toContain('wisp: set.flow.wisp, flow:');
    const [cut, from, to, along] = TOWER.inside.flow.wisp;
    expect(cut).toBeGreaterThan(0); expect(cut).toBeLessThan(1); // some of the cover is left between the wisps
    expect(from).toBeLessThan(to); expect(along).toBeGreaterThan(0); expect(along).toBeLessThanOrEqual(1); // drawn out along its way, not squeezed
    expect(dress).toContain('...(bodied && opts.milk?.flow ? { flow: opts.milk.flow } : {})');
    expect(tower).toContain("flow: piece.name === 'top' ? 'out' : 'up' },");
    expect(tower).toContain('one.dress.milkClimb?.(towerClimb(pass.frame.motionBars, pass.frame.reducedMotion));');
  });

  it('LAB: a third flow word, trail: the noise drawn out along a leaning line with a slow wave, not mirrored, only for a dress that names it', () => {
    const own = { floorM: 0.1, small: true, body: 4 } as const, dress = read('src/world/glass/dress.ts');
    const trail = glassFrag(0, false, 'solid', false, { ...own, flow: 'trail' });
    expect(trail).toContain('uniform float uMilkClimb; uniform vec4 uMilkWisp; uniform vec4 uMilkTrail;');
    expect(trail).toContain('float mu = mq.x * uMilkTrail.x - mq.y * uMilkTrail.y; mq.xy = vec2(mu * uMilkWisp.w - uMilkClimb, mq.x * uMilkTrail.y + mq.y * uMilkTrail.x + uMilkTrail.z * sin(uMilkTrail.w * mu));');
    expect(trail).not.toContain('abs(mq.x)'); expect(trail).not.toContain('mq.y = mq.y * uMilkWisp.w'); // not mirrored, not the climb
    expect(trail.split('vNoise(mq)').length).toBe(2); // still the one read of the noise
    for (const flow of ['up', 'out'] as const) expect(glassFrag(0, false, 'solid', false, { ...own, flow })).not.toContain('uMilkTrail');
    expect(glassFrag(0, false, 'solid', false, own)).not.toContain('uMilkTrail');
    expect(dress).toContain("if (opts.milk.flow === 'trail') { const [lean, wave, turns] = opts.milk.trail ?? [0, 0, 0]; own.uMilkTrail = { value: new THREE.Vector4(Math.cos(lean), Math.sin(lean), wave, turns) }; }");
  });
});
