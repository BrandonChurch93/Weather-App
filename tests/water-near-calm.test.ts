// The near sea's calm and the column's own width (WATER.nearCalm, WATER.columnOwn; the lead's rulings of Dec 6,
// 12:29 and 1:09 PM MT). From the eye to behind the plates the share of the sky the water gives back swings with the
// wave's slope by less, so a wave's far face is not a long light streak; before the plates the soft column stands
// under its plate's own width along the eye's ray. Both are 0 with the camera close and under a steep camera (the
// Map), where the read is the old one. In numbers and in the shader's text.
import { describe, expect, it } from 'vitest';
import { backgroundFrag } from '../src/world/water/shaders';
import { WATER } from '../src/world/water/settings';

// The streak relief of the approved Desktop 01 Now, frame 240's pair (the sd of the level less its mean over 21
// rows, x 561..600, y 1335..1435), and ours with the share as set. MEASURED Dec 6.
// THE RECORD, MEASURED Dec 6 on tree 34 at de3e7c13 with and without the two terms. The stills that must not
// move, by the unit's own hash of the pixels, equal both ways: the Map's stills on Desktop, iPad and iPhone
// (61de1ca0cd9b, 3db675a73f53, 41f2663f0d51) and rainbow's close-up (9c6745d9f852). Now's frame 240 moves on the
// three sizes, as ruled (sha256 of the canvas's bytes, without and with):
// Desktop 5ac4dd22c81872d43f35666c3c0791d270f119a964b54ae842944ef1c987a521 to 420859886e31656b119d6cc659f3ca8b8eaed8bcbe5c62faf80b982628aa3331,
// iPad 06b72f465964ff38a28ac374cbeb703578289640199dc49c1fd79a3b991c5592 to c87ee28b6a6dcc54792137b4cfdb3b79d2dabcf03dba9a55b35b8fa346356a05,
// iPhone 0f0e9b76e71621bd12edd751887ba51f370091261f37c6d975ddebd81c22c712 to 680f004ccfb81b4f8d42006f654ff238b5ae0ed8a8fc704153f27e309f83efac.
const PICTURE_RELIEF = 1.8;
const OURS_RELIEF = 1.7;
const RELIEF_OFF_MOST = 0.25;

describe('water-near-calm', () => {
  it('the swing is held by a share that leaves the picture\'s relief, and only before and at the plates', () => {
    expect(WATER.nearCalm.share).toBeGreaterThan(0);
    expect(WATER.nearCalm.share).toBeLessThan(1);
    expect(Math.abs(OURS_RELIEF - PICTURE_RELIEF)).toBeLessThanOrEqual(RELIEF_OFF_MOST);
    expect(WATER.nearCalm.behind[0]).toBeGreaterThanOrEqual(1); // whole to the plates' own depth
    expect(WATER.nearCalm.behind[1]).toBeGreaterThan(WATER.nearCalm.behind[0]);
  });

  it('the shader holds the swing by the share, and by nothing with the camera close or steep', () => {
    const src = backgroundFrag(WATER.trains);
    expect(src).toContain('float cWave = dot(-d, n);');
    expect(src).toContain(`float calmAt = ${WATER.nearCalm.share.toFixed(4)} * (1.0 - close) * (1.0 - smoothstep(${Math.sin((WATER.steepCam.fromDeg * Math.PI) / 180).toFixed(5)}, ${Math.sin((WATER.steepCam.byDeg * Math.PI) / 180).toFixed(5)}, uCamWorld[2].y))`);
    expect(src).toContain('if(calmAt > 0.0) cWave = mix(cWave, -d.y, calmAt);'); // no calm: the old read, to the bit
    expect(src).toContain('float c = min(max(cWave, 0.0) + tilt, 1.0);');
  });

  it('the column keeps its whole share under its plate and a named share beside it, before the plates and on a screen only', () => {
    const [whole, none] = WATER.columnOwn.wide;
    expect(whole).toBeGreaterThan(0);
    expect(none).toBeGreaterThan(whole);
    expect(none).toBeLessThanOrEqual(1 + WATER.tightEdge); // no wider than the tight image's own edge
    expect(WATER.columnOwn.strip).toBeGreaterThanOrEqual(0);
    expect(WATER.columnOwn.strip).toBeLessThan(1);
    const src = backgroundFrag(WATER.trains);
    expect(src).toContain(`uColumnDim * steep * mix(1.0, mix(${WATER.columnOwn.strip.toFixed(4)}, 1.0, colOwn), (1.0 - behind) * (1.0 - close))`);
    expect(src).toContain('float offEye = abs(dot((p.xz - uCamPos.xz) * (dot(uPlates[i].xy - uCamPos.xz, safeNormalize2(-uCamWorld[2].xz))');
  });
});
