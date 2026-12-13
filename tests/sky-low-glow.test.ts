// The low glow on the horizon (D148): authored, a painted light of the approved pictures, not physics. A band that
// only adds, in the colour of the model's own sun through the far air turned by an authored tint (D158), whose place,
// reach, height, gain and tint are given by layout; one smooth fall with no flat top, partly behind the bank's cloud
// where the layout says so (D169). With no layout given it is off, so a caller that does not name one draws the sky as it was.
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { SKY } from '../src/world/sky/shaders';
import { LOW_GLOW, REFLOW_TURN } from '../src/world/sky/constants';
import { setSky, skyUniforms } from '../src/world/sky';
import { sunInStage } from '../src/world/light/bodies';
import { SHOWCASE_PLACE } from '../src/world/light/settings';
import showcase from '../config/showcase.json';

const DEG = 180 / Math.PI;
const kind = showcase.kinds.rainbow as { testTime: string; headingDeg: number };
const sun = sunInStage(Date.parse(kind.testTime), SHOWCASE_PLACE, kind.headingDeg);
const stateOf = (layout?: string) => ({ sunDirection: sun.direction, sunAltitudeDeg: sun.altitudeDeg, loop01: 0, kind: 'rainbow', layout });
const three = (v: unknown): number[] => Array.from(v as number[]);

describe('the authored low glow', () => {
  it('is off where no layout is given, and off for a layout it does not know', () => {
    const u = skyUniforms();
    setSky(u, stateOf());
    expect(three(u.uLowGlowGain.value)).toEqual([0, 0, 0]);
    setSky(u, stateOf('watch'));
    expect(three(u.uLowGlowGain.value)).toEqual([0, 0, 0]);
  });

  it('hands each layout its own numbers, the gain turned by the layout tint', () => {
    const u = skyUniforms();
    for (const layout of ['desktop', 'ipad', 'iphone']) {
      const g = LOW_GLOW.byLayout[layout];
      setSky(u, stateOf(layout));
      expect(three(u.uLowGlow.value)).toEqual([g.atDeg, g.reachDeg, g.heightDeg]);
      expect(three(u.uLowGlowGain.value)).toEqual(g.tint.map((t) => g.gain * t));
      expect(g.tint.every((t) => t >= 0)).toBe(true);
      expect(g.gain).toBeGreaterThan(0);
      expect(g.reachDeg).toBeGreaterThan(0);
      expect(g.heightDeg).toBeGreaterThan(0);
    }
  });

  it('leaves as the sun climbs: whole at the kind\'s own hour, less between the two heights, none over the second (LOW_GLOW.sunDeg)', () => {
    const u = skyUniforms();
    const at = (deg: number): number[] => { setSky(u, { ...stateOf('desktop'), sunAltitudeDeg: deg }); return three(u.uLowGlowGain.value); };
    const g = LOW_GLOW.byLayout.desktop;
    expect(sun.altitudeDeg).toBeLessThan(LOW_GLOW.sunDeg[0]);
    expect(LOW_GLOW.sunDeg[1]).toBeGreaterThan(LOW_GLOW.sunDeg[0]);
    expect(at(sun.altitudeDeg)).toEqual(g.tint.map((t) => g.gain * t));
    expect(at(LOW_GLOW.sunDeg[0])).toEqual(g.tint.map((t) => g.gain * t));
    const mid = at((LOW_GLOW.sunDeg[0] + LOW_GLOW.sunDeg[1]) / 2);
    for (let i = 0; i < 3; i++) expect(mid[i]).toBeCloseTo(g.gain * g.tint[i] * 0.5, 10);
    expect(at(LOW_GLOW.sunDeg[1])).toEqual([0, 0, 0]);
    expect(at(73.7)).toEqual([0, 0, 0]);
    let last = Infinity;
    for (let deg = 0; deg <= 30; deg += 0.5) { const v = at(deg)[2]!; expect(v).toBeLessThanOrEqual(last); last = v; }
  });

  it('stands left of the heading, on the side of the sun, at or inside the left edge of its frame', () => {
    expect(sun.direction[0]).toBeLessThan(0);
    const sizes = showcase.sizes as Record<string, { width: number }>;
    const focal = showcase.camera.focalPx as Record<string, number>;
    for (const layout of ['desktop', 'ipad', 'iphone']) {
      const half = Math.atan(sizes[layout].width / 2 / focal[layout]) * DEG;
      const g = LOW_GLOW.byLayout[layout];
      expect(g.atDeg).toBeLessThan(0);
      expect(-g.atDeg).toBeLessThan(half + 1);
    }
  });

  it('only adds, in the colour of the sun at the low cloud after the low air, and only where the kind has a break', () => {
    const body = SKY.slice(SKY.indexOf('vec3 skyGlow(vec3 d){'), SKY.indexOf('vec4 skyBody('));
    expect(body).toContain('skyBandSun() * exp(-skyLowExt() *');
    expect(body).toContain('uBreakShape.z');
    expect(body).not.toMatch(/-\s*skyBandSun|1\.0 - body/);
    const blend = SKY.slice(SKY.indexOf('vec4 skyBody('));
    expect(blend).toContain('+ skyGlow(up) * (1.0 - ');
  });

  it('falls smoothly up and to both sides from one foot, with no flat top and no step (D158)', () => {
    const body = SKY.slice(SKY.indexOf('vec3 skyGlow(vec3 d){'), SKY.indexOf('vec4 skyBody('));
    const shape = body.slice(0, body.indexOf('float bend ='));
    expect(shape).toContain('float reach = uLowGlow.y * mix(1.0, uLowGlowHide.z, step(az, 0.0));');
    expect(shape).toContain('float ra = abs(az) / max(reach, 1e-2);');
    expect(shape).toContain('float r = length(vec2(ra, el / max(uLowGlow.z, 1e-2)));');
    // D190: the short right side has no end one can point at. Past endFrom of its reach the distance counts by its
    // root; the measure is unbroken, never falls, and is the plain one where the layout has no longer left side.
    // In a change of size the left reach is mixed between two layouts (REFLOW_TURN), so the root's share rises with it
    // from 1 to the longest left reach any layout has and does not switch on at once: 0 and 1 at rest, as before.
    const longest = Math.max(...Object.values(LOW_GLOW.byLayout).map((row) => row.leftReach - 1), 1e-3);
    expect(shape).toContain(`step(0.0, az) * clamp((uLowGlowHide.z - 1.0) / ${Number.isInteger(longest) ? longest.toFixed(1) : String(longest)}, 0.0, 1.0) * smoothstep(`);
    for (const row of Object.values(LOW_GLOW.byLayout)) expect([0, 1]).toContain(Math.min(1, Math.max(0, (row.leftReach - 1) / longest)));
    const sstep = (a: number, b: number, x: number) => { const k = Math.min(1, Math.max(0, (x - a) / (b - a))); return k * k * (3 - 2 * k); };
    const tail = (ra: number) => ra + (Math.sqrt(ra) - ra) * sstep(LOW_GLOW.endFrom[0], LOW_GLOW.endFrom[1], ra);
    expect(tail(0)).toBe(0);
    expect(tail(LOW_GLOW.endFrom[0])).toBe(LOW_GLOW.endFrom[0]);
    let before = 0;
    for (let ra = 0.02; ra <= 6; ra += 0.02) {
      const v = tail(ra);
      expect(v).toBeGreaterThan(before);
      expect(v - before).toBeLessThan(0.03);
      expect(v).toBeLessThanOrEqual(Math.max(ra, 1) + 1e-9);
      before = v;
    }
    expect(tail(4)).toBe(2);
    const fall = (r: number) => Math.exp(-0.5 * Math.pow(r, LOW_GLOW.fall));
    let last = fall(0);
    expect(last).toBe(1);
    for (let r = 0.1; r <= 3; r += 0.1) { const v = fall(r); expect(v).toBeLessThan(last); last = v; }
    expect(last).toBeLessThan(0.001);
  });

  it('lies behind the bank where the layout says so: the cloud on the line of sight hides it, in the per ray sky and in the panorama', () => {
    const u = skyUniforms();
    for (const layout of ['desktop', 'ipad', 'iphone']) {
      const g = LOW_GLOW.byLayout[layout];
      expect(g.behindCloud).toBeGreaterThanOrEqual(0);
      expect(g.behindCloud).toBeLessThanOrEqual(1);
      setSky(u, stateOf(layout));
      expect(three(u.uLowGlowHide.value)[0]).toBe(g.behindCloud);
    }
    // On iPad 01 the light shows through the bank (D169): hidden in part, not wholly, or the left edge has none.
    expect(LOW_GLOW.byLayout.ipad.behindCloud).toBeGreaterThan(0);
    expect(LOW_GLOW.byLayout.ipad.behindCloud).toBeLessThan(1);
    // On Desktop 01 the far streaks stand dark before the light: the cloud nearer than the glow hides the whole of it,
    // and the light is rose, not tan: its green is not turned up over its red.
    expect(LOW_GLOW.byLayout.desktop.behindCloud).toBe(1);
    expect(LOW_GLOW.byLayout.desktop.tint[1]).toBeLessThanOrEqual(LOW_GLOW.byLayout.desktop.tint[0]);
    // The type is the limit of the fit (the judge on rainbow's Now pages): Desktop's light stays under the summary's
    // second line (4.07 to 1 at height 2.3; 2.92 at 3.5 with this reach), and iPad's reach stops short of the hour
    // ring's 8 PM on the line (3.76 to 1 at 3.1; 3.22 at 3.6).
    expect(LOW_GLOW.byLayout.desktop.heightDeg).toBeLessThanOrEqual(2.5);
    expect(LOW_GLOW.byLayout.ipad.reachDeg).toBeLessThanOrEqual(3.2);
    setSky(u, stateOf());
    expect(three(u.uLowGlowHide.value)).toEqual([0, 0, 1]);
    const blend = SKY.slice(SKY.indexOf('vec4 skyBody('));
    expect(blend).toContain('skyGlow(up) * (1.0 - uLowGlowHide.x * cloud.a * nearer)');
    // Only the cloud nearer than the glow hides it: the strip at the horizon, where the layer lies beyond it, keeps the light.
    expect(blend).toContain('float nearer = 1.0 - smoothstep(');
    expect(LOW_GLOW.hideFromKm).toBeLessThan(LOW_GLOW.farKm);
    const src = readFileSync(new URL('../src/world/sky/panorama.ts', import.meta.url), 'utf8');
    expect(src).toContain('gl_FragColor = skyBody(d, 0.0, pass);');
  });

  it('runs longer to the left where the layout says so, and is crossed by no authored bar: the bars and wisps are out', () => {
    const u = skyUniforms();
    for (const layout of ['desktop', 'ipad', 'iphone']) {
      const g = LOW_GLOW.byLayout[layout];
      expect(g).not.toHaveProperty('streaks');
      expect(g.leftReach).toBeGreaterThanOrEqual(1);
      setSky(u, stateOf(layout));
      expect(three(u.uLowGlowHide.value).slice(1)).toEqual([g.underDown, g.leftReach]);
    }
    expect(LOW_GLOW.byLayout.ipad.leftReach).toBeGreaterThan(1);
    // The glow's own function, to the storm deck's relief that stands after it (that one billows by the loop: tests/sky-deck-shut.test.ts).
    const body = SKY.slice(SKY.indexOf('vec3 skyGlow(vec3 d){'), SKY.indexOf('float skyDeckHeap('));
    expect(body.length).toBeGreaterThan(200);
    expect(body).not.toContain('uLoop');
    // D261 set every layout's bars to 0; their text is gone, so the glow reads no noise and nothing of it takes light.
    expect(body).not.toContain('bars');
    expect(body).not.toContain('wisps');
    expect(body).not.toContain('uNoise');
    expect(body).not.toContain('uLowGlowHide.y');
    expect(Object.keys(LOW_GLOW).filter((k) => /^(streak|wisp)/.test(k))).toEqual([]);
  });

  it('has a long thin right side only where a layout names one (D1016): 0, 0, 0 elsewhere, so the body stands to the bit', () => {
    const u = skyUniforms();
    const form = LOW_GLOW.byLayout.ipad!.tail!;
    for (const layout of [undefined, 'watch', 'desktop', 'iphone']) {
      if (layout === 'desktop' || layout === 'iphone') expect(LOW_GLOW.byLayout[layout]!.tail).toBeUndefined();
      for (const name of Object.keys(showcase.kinds)) {
        setSky(u, { ...stateOf(layout), kind: name });
        expect(three(u.uLowGlowTail.value), `${name} ${layout}`).toEqual([0, 0, 0]);
        // The form is the named one on every layout: only the share crosses in a change of size.
        expect(three(u.uLowGlowTailForm.value), `${name} ${layout}`).toEqual([form.reachDeg, form.heightDeg, form.fromDeg]);
      }
    }
    const tail = LOW_GLOW.byLayout.ipad!.tail!;
    setSky(u, stateOf('ipad'));
    expect(three(u.uLowGlowTail.value)).toEqual([...tail.share]);
    expect(three(u.uLowGlowTailForm.value)).toEqual([tail.reachDeg, tail.heightDeg, tail.fromDeg]);
    // Through a change of size the side stays where it stands and only its share goes: never a form between two.
    for (const [from, to] of [['ipad', 'desktop'], ['desktop', 'ipad'], ['iphone', 'ipad'], ['ipad', 'iphone']] as const) {
      let last = -1;
      for (let i = 0; i <= 40; i++) {
        setSky(u, { ...stateOf(to), reflow: { from, to, share: i / 40 } });
        expect(three(u.uLowGlowTailForm.value), `${from} to ${to} at ${i}`).toEqual([tail.reachDeg, tail.heightDeg, tail.fromDeg]);
        const blue = three(u.uLowGlowTail.value)[2]!, way = to === 'ipad' ? blue : tail.share[2] - blue;
        expect(way, `${from} to ${to} at ${i}`).toBeGreaterThanOrEqual(last);
        last = way;
      }
      expect(last).toBeCloseTo(tail.share[2], 6);
    }
    // The share goes by the move's share alone and not by the short cross at the flip (REFLOW_TURN.whole; row 563): in
    // the shortest move's 120 even steps none takes more than 4.1 / 120 of the way (a square over half the move at the most).
    expect(REFLOW_TURN.whole).toContain('uLowGlowTail');
    for (const [from, to] of [['ipad', 'desktop'], ['desktop', 'ipad'], ['iphone', 'ipad'], ['ipad', 'iphone']] as const) {
      let before = -1;
      for (let i = 0; i <= 120; i++) {
        setSky(u, { ...stateOf(to), reflow: { from, to, share: i / 120 } });
        const blue = three(u.uLowGlowTail.value)[2]!;
        if (before >= 0) expect(Math.abs(blue - before), `${from} to ${to} at ${i}`).toBeLessThanOrEqual((4.1 / 120) * tail.share[2] + 1e-9);
        before = blue;
      }
    }
    // A share of the glow, none of it over the glow's own light, and bluer than it is red (the picture's lilac grey).
    for (const v of tail.share) { expect(v).toBeGreaterThan(0); expect(v).toBeLessThanOrEqual(1); }
    expect(tail.share[2]).toBeGreaterThan(tail.share[0]);
    // Its left shoulder comes in after the body has fallen, and ends where the side stands whole: no step.
    expect(LOW_GLOW.tailInDeg).toBeGreaterThan(0);
    expect(tail.fromDeg - LOW_GLOW.tailInDeg).toBeGreaterThan(LOW_GLOW.byLayout.ipad!.reachDeg);
    const body = SKY.slice(SKY.indexOf('vec3 skyGlow(vec3 d){'), SKY.indexOf('vec4 skyBody('));
    expect(body).toContain(`vec3 tail = uLowGlowTail * (smoothstep(uLowGlowTailForm.z - ${Number.isInteger(LOW_GLOW.tailInDeg) ? LOW_GLOW.tailInDeg.toFixed(1) : String(LOW_GLOW.tailInDeg)}, uLowGlowTailForm.z, az) * exp(-0.5 * safePow(`);
    // It is laid where the body has gone and never under it, inside the break's share like the body.
    expect(body).toContain('(mix(tail, vec3(1.0), body) * uBreakShape.z)');
    expect(SKY.split('uLowGlowTail').length - 1).toBe(8);
    const pano = readFileSync(new URL('../src/world/sky/panorama.ts', import.meta.url), 'utf8');
    expect(pano).toContain("'uLowGlowTail', 'uLowGlowTailForm'");
  });

  it('is in the panorama too, so the glass and the rain see what the sea sees', () => {
    const src = readFileSync(new URL('../src/world/sky/panorama.ts', import.meta.url), 'utf8');
    expect(src).toContain('gl_FragColor = skyBody(d, 0.0, pass);');
    expect(src).toContain("'uLowGlow', 'uLowGlowGain', 'uLowGlowHide'");
  });

  it('is one sky (D158): the panorama stores what the per ray sky draws, but for the disc of the sun', () => {
    const src = readFileSync(new URL('../src/world/sky/panorama.ts', import.meta.url), 'utf8');
    const frag = src.slice(src.indexOf('const PANO_FRAG'), src.indexOf('const SKY_NAMES'));
    expect(frag).toContain('gl_FragColor = skyBody(d, 0.0, pass);');
    expect(frag).not.toMatch(/skyAir\(|skyCloud\(|skyLow\(|skyGlow\(/);
    const blend = SKY.slice(SKY.indexOf('vec3 skyBlendWith('), SKY.indexOf('vec3 skyColor('));
    expect(blend).toContain('vec4 body = skyBody(up, soft, pass);');
    expect(blend).toContain('vec3 col = body.rgb + disc * pass;');
    // Past that only the dome's small stars are added, and only where the caller asks for them (0 in the panorama's sky).
    expect(blend).toContain('vec3 skyBlend(vec3 d, float soft){ return skyBlendWith(d, soft, 0.0); }');
    const body = SKY.slice(SKY.indexOf('vec4 skyBody('), SKY.indexOf('vec3 skyBlend('));
    expect(body).toContain('vec3 direct = skyUnderLit(up, even);');
    expect(body).not.toContain('uSunCol');
  });

  it('brings the warm under side of the bands down by layout, only where the break stands (look B, 7:16 AM MT, Dec 7, 2026)', () => {
    // Desktop and iPhone are 0, so their skies are the same to the bit; a kind with no break has 0 on every layout.
    expect(LOW_GLOW.byLayout.desktop.underDown).toBe(0);
    expect(LOW_GLOW.byLayout.iphone.underDown).toBe(0);
    expect(LOW_GLOW.byLayout.ipad.underDown).toBeGreaterThan(0);
    expect(LOW_GLOW.byLayout.ipad.underDown).toBeLessThanOrEqual(1);
    const u = skyUniforms();
    setSky(u, { ...stateOf('ipad'), kind: 'sunny' });
    expect(three(u.uLowGlowHide.value)[1]).toBe(0);
    // One line takes it off the under side's light and one factor off the hanging bodies' share of the sky.
    expect(SKY.split('underSun *= 1.0 - uLowGlowHide.y;').length).toBe(2);
    expect(SKY.split('uLowGlowHide.y').length).toBe(3);
  });

  it.todo('one band in the azimuth of the world for all three layouts: the approved pictures disagree (iPad 01 wants its peak 14 degrees left of the heading, where Desktop 01 has none)');
});
