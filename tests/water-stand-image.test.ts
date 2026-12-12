// A stand's image on the sea (WATER.columnOwn.tall; the lead's fault and order of Dec 11, 2026, 4:54 PM MT, Fog,
// Desktop: "under each of the seven stands a pale upright pillar runs to the frame's foot. The picture has no such
// columns. Mend: each stand's image no longer than about the stand's own height, broken by the sea's ripple. A test
// holds it: no pale column below a plate longer than a length you name from approved Desktop 01").
// THE LENGTH, named from approved Desktop 01 Now (MEASURED, the water seat's pillar.py, app size 1408 x 792, the
// plates' base at row 668): the light under the plates' middles is gone from row 740 down: 72 px, 0.09 of the
// frame's height. On a flat sea the column's own share must be out no farther than that under every plate.
import { describe, expect, it } from 'vitest';
import { parseAddress } from '../src/app/address';
import type { AppConfig, Layout } from '../src/core/config';
import type { WorldFrame } from '../src/core/frame';
import { stageFrame } from '../src/scenes';
import { backgroundFrag } from '../src/world/water/shaders';
import { WATER } from '../src/world/water/settings';
import { plateDiscs } from '../src/world/water/stand';
import { readFileSync } from 'node:fs';
import { readJson } from './helpers';

const config = readJson<AppConfig>('config/showcase.json');
/** The longest a plate's own column may stand under the plate's base, as a share of the frame's height (approved Desktop 01 Now: 72 of 792). */
const LONGEST_OF_HEIGHT = 0.09;
/** And it is not cut to nothing: the picture's light stands at least 36 px under the base (to row 704, where the words begin). */
const SHORTEST_OF_HEIGHT = 0.02;

function frameOf(route: string, layout: Layout): WorldFrame {
  const size = config.sizes[layout];
  return stageFrame({
    address: parseAddress(route, config),
    format: { layout, width: size.width, height: size.height, pixelRatio: size.pixelRatio, tier: 'final', capture: true, diagnostic: null },
    motionBars: 0,
    worldMs: Date.parse(config.showcase.moment),
    place: { id: 'denver-co', latDeg: 39.7392, lonDeg: -104.9903, heightM: 1609, utcOffsetMinutes: -360 },
    values: null,
    config,
  });
}

describe('a stand\'s image on the sea: the column under a plate\'s own width', () => {
  const src = backgroundFrag(WATER.trains);
  const pipeline = readFileSync('src/world/pipeline.ts', 'utf8');
  it('ends, on a flat sea, no farther under any plate of Desktop Now than the length named from approved Desktop 01', () => {
    const frame = frameOf('/now', 'desktop'), cam = frame.camera, [cx, cy, cz] = cam.position;
    const discs = plateDiscs(frame.objects, WATER.platesMost).filter((disc) => disc[2] > 0);
    expect(discs.length).toBe(7);
    expect(cam.pitchDeg).toBe(0); expect(cam.yawDeg).toBe(0); // level, along -z: a row under the line is focal * height / depth
    const rowUnderLine = (levelFar: number, depthShare: number) => cam.focalPx * cy / (levelFar * depthShare);
    for (const [x, z, rad] of discs) {
      const far = Math.hypot(x - cx, z - cz), depthShare = (cz - z) / far; // the eye's level line through the plate's middle
      const endHigh = WATER.columnOwn.tall[1] * rad; // the mirrored ray passes the plate's middle this high where the column's own share is out
      const endFar = far * cy / (cy + endHigh); // from (far - d) * cy / d = endHigh
      const length = rowUnderLine(endFar, depthShare) - rowUnderLine(far - rad, depthShare); // from the plate's near base down, CSS px
      expect(length / config.sizes.desktop.height).toBeLessThanOrEqual(LONGEST_OF_HEIGHT);
      expect(length / config.sizes.desktop.height).toBeGreaterThan(SHORTEST_OF_HEIGHT);
    }
  });
  it('is whole near the plate and falls over a soft span, cut by the ripple and not ruled', () => {
    const [whole, none] = WATER.columnOwn.tall;
    expect(whole).toBeGreaterThan(0); expect(none).toBeGreaterThan(whole * 2);
    expect(WATER.columnOwn.ripple).toBeGreaterThan(0);
    expect(src).toContain(`float eyeRise = uCamPos.y / eyeFar + ${WATER.columnOwn.ripple.toFixed(4)} * dot(sl, eyeDir);`);
    expect(src).toContain(`1.0 - smoothstep(max(uPlates[i].z, 1e-5) * ${whole.toFixed(4)}, max(uPlates[i].z, 1e-5) * ${none.toFixed(4)}, dot(uPlates[i].xy - p.xz, eyeDir) * eyeRise), uOwnTall);`);
  });
  it('is by layout: whole on Desktop, where the fall toward the foot is widened; none on iPad and iPhone, where the column is as it was', () => {
    expect(WATER.columnOwn.tallShare.desktop).toBe(1);
    expect(WATER.columnOwn.tallShare.ipad).toBe(0); expect(WATER.columnOwn.tallShare.iphone).toBe(0);
    expect(src).toContain('float ownTall = mix(1.0, '); // a share of 0 gives 1: the column as it was
    expect(pipeline.split('uOwnTall: { value: WATER.columnOwn.tallShare[layout] }').length - 1).toBe(1);
    expect(pipeline.split('u.uOwnTall.value = one((l) => WATER.columnOwn.tallShare[l]);').length - 1).toBe(1); // crossed in a change of size with the layout's other numbers
  });
});
