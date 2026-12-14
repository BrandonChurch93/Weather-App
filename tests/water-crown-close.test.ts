import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { CROWN } from '../src/world/water/settings';
import { CROWN_FRAG, CROWN_VERT } from '../src/world/water/shaders';

// The crowns with the camera come close (the lead's order of Dec 6, 1:31 AM MT): fewer, larger, on one line. On a
// screen the nearness is 0 and the burst is the old one: every factor is a mix from 1, the line's test is skipped.
describe('the crowns with the camera close', () => {
  it('has sane numbers, and the card is as tall as its parts', () => {
    const c = CROWN.close;
    expect(c.wide).toBeGreaterThanOrEqual(1);
    expect(c.part).toBeGreaterThanOrEqual(1);
    expect(c.tall).toBeGreaterThanOrEqual(c.part);
    expect(c.lineM).toBeGreaterThan(0);
  });
  it('is a mix from 1 by the nearness, and skips the line on a screen', () => {
    expect(CROWN_VERT).toContain(`mix(1.0, ${CROWN.close.wide.toFixed(3)}, close)`);
    expect(CROWN_VERT).toContain(`mix(1.0, ${CROWN.close.tall.toFixed(3)}, close)`);
    expect(CROWN_VERT).toContain(`mix(1.0, ${CROWN.close.part.toFixed(3)}, close)`);
    expect(CROWN_VERT).toContain(`(close > 0.0 ? step(abs(c.y) * close, ${CROWN.close.lineM.toFixed(4)}) : 1.0)`);
  });
  it('keeps a crown where its drop lands: the spread moves the parts about the hit, never the hit', () => {
    expect(CROWN_VERT).toContain('vec3 wp = vec3(c.x + uPlace.x, 0.0, c.y + uPlace.y) + right * qx + vec3(0.0, qy, 0.0);');
    expect(CROWN_FRAG).toContain('at * vSpread.xy');
  });
});

// The crown of every rain (the lead's ruling of Dec 6, 11:16 AM MT, from thunderstorm's close-up and the approved
// Rain With a Rainbow): fine hard specks along the water's line, a few flung higher, one or two short jets. No blob,
// and no key to the rate: the rate sets how many land, not what a landing is.
describe('the crown of every rain: fine spray and short jets', () => {
  const b = CROWN.burst;
  it('has specks, not blobs: small, hard, never under a pixel, of mixed strength', () => {
    expect(b.sizeM[0]).toBeLessThan(b.sizeM[1]);
    expect(b.sizeM[1]).toBeLessThan(0.0006); // the old beads' least size
    expect(b.fine.sizeM[1]).toBeLessThan(0.0006);
    expect(b.hard).toBeGreaterThan(0);
    expect(b.hard).toBeLessThan(1);
    expect(b.leastPx).toBeGreaterThanOrEqual(0.5);
    expect(b.leastPx).toBeLessThanOrEqual(1);
    expect(b.dim).toBeLessThan(b.most);
    expect(b.fine.cover[0]).toBeLessThan(b.fine.cover[1]);
    expect(CROWN_FRAG).toContain(`float leastM = ${b.leastPx.toFixed(3)} * fwidth(q.x);`);
  });
  it('stands in a band on the line with a few flung higher', () => {
    expect(b.fine.high).toBeGreaterThan(0);
    expect(b.fine.high).toBeLessThan(0.25);
    expect(b.fine.share).toBeGreaterThan(0.5);
    expect(b.fine.low[0]).toBeLessThan(b.fine.low[1]);
    expect(b.fine.low[1]).toBeLessThan(1);
  });
  it('has one or two jets, taller than wide', () => {
    expect(b.blobs).toBeGreaterThanOrEqual(1);
    expect(b.blobs).toBeLessThanOrEqual(2);
    expect(b.blobTall[0]).toBeGreaterThan(1);
    expect(b.blobWide[1]).toBeLessThan(0.5); // the old blobs' least width
  });
  it('is not keyed to the rate', () => {
    expect(CROWN_FRAG).not.toContain('uBirths.w');
    expect(CROWN_FRAG).not.toContain('vHeavy');
  });
  it('takes the flash through light() by a share that is 0 with no flash', () => {
    expect(CROWN.near).toBeGreaterThan(0);
    expect(CROWN.near).toBeLessThanOrEqual(20); // the lead's ruling of Dec 6, 2:24 PM MT: by night the line is not white dots before the bolt lands
    expect(CROWN_FRAG).toContain('uniform float uCrownNear;');
    expect(CROWN_FRAG).toContain('col += crownLight.nearby * uCrownNear * nearFall;');
    // By the bolt's foot, not the heart in the cloud: whole near the foot, a named share far along the line and with no strike.
    expect(CROWN_FRAG).toContain(`float nearFall = ${CROWN.nearFoot.far.toFixed(4)};`);
    expect(CROWN_FRAG).toContain(`if(uBoltFoot.w > 0.0) nearFall = mix(1.0, nearFall, smoothstep(${CROWN.nearFoot.reach[0].toFixed(4)}, ${CROWN.nearFoot.reach[1].toFixed(4)}, length(vWp.xz - uBoltFoot.xy) / max(uBoltFoot.z, 1e-4)));`);
    expect(CROWN.nearFoot.far).toBeGreaterThanOrEqual(0); expect(CROWN.nearFoot.far).toBeLessThan(1); // fault 298: 0, the crowns far from the foot take none
    expect(CROWN.nearFoot.reach[0]).toBeGreaterThan(0); expect(CROWN.nearFoot.reach[1]).toBeGreaterThan(CROWN.nearFoot.reach[0]);
    const pipeline = readFileSync('src/world/pipeline.ts', 'utf8');
    expect(pipeline).toContain('uCrownNear: { value: 0 }');
    expect(pipeline).toContain('uBoltFoot: bgMat.uniforms.uBoltFoot'); // the one uniform, shared: no second set line
    expect(pipeline).toContain('crownMat.uniforms.uCrownNear.value = bolts.length > 0 ? CROWN.near : 0;');
  });
  // The lead's ruling of Dec 8, 6:05 AM MT: the crowns' light follows the rain's. The rain's own share `uLand`
  // (./weather/setup.ts: 1 on every frame but under a boxed rain's land and where the rain's own head dims its
  // fall), the same object the marks are multiplied by, so a crown is never brighter than the fall that raised it.
  it('follows the rain\'s light by the rain\'s own share, the one object, whole where the rain keeps its light', () => {
    expect(CROWN_FRAG).toContain('uniform float uLand;');
    expect(CROWN_FRAG).toContain('gl_FragColor = vec4(col * a, a) * uLand * uFallSeen;'); // restated (D1411, D1449): the crowns fade with the leaving fall too
    expect(CROWN_FRAG.split('uLand').length - 1).toBe(2); // the one read
    const pipeline = readFileSync('src/world/pipeline.ts', 'utf8');
    expect(pipeline).toContain('uBirths: rainOwn.uBirths, uPlace: rainOwn.uPlace, uLand: rainOwn.uLand,'); // the rain's own holder, no second uniform
    expect(pipeline).not.toContain('crownMat.uniforms.uLand'); // the water sets nothing: the rain writes it
    const setup = readFileSync('src/world/weather/setup.ts', 'utf8');
    expect(setup).toContain('uLand: { value: 1 }'); // whole until the rain says otherwise
  });
});
