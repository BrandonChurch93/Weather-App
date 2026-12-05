// What the cloud tests share: the look sample's cloud and its light, as the pipeline places them.
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { GLASS, CLOUD_LOBES } from '../src/world/glass/settings';
import { fitLobes, type Lobe } from '../src/world/glass/shape';
import { sunInStage } from '../src/world/light/bodies';
import { SHOWCASE_PLACE } from '../src/world/light/settings';
import { skyUniforms, setSky } from '../src/world/sky/index';
import { makeVapourModel, type ModelLight, type Vec3 } from '../src/world/vapour/model';

export const ROOT = join(__dirname, '..');
const showcase = JSON.parse(readFileSync(join(ROOT, 'config/showcase.json'), 'utf8'));
export const SEED: number = showcase.seed ?? 1;
const world = showcase.world as { sculptureWidthM: number; sculptureLowM: number };
/** The eye of the look sample's desktop frame: on the axis, at its height and distance (config, camera.now.desktop). */
export const eye: [number, number, number] = [0, showcase.camera.now.desktop.heightM, showcase.camera.now.desktop.distanceM];
const kind = showcase.kinds.rainbow as { testTime: string; headingDeg: number };

export const lobes = fitLobes(CLOUD_LOBES as Lobe[], GLASS.smoothK, world.sculptureWidthM, world.sculptureLowM);
const top = Math.max(...lobes.map((L) => L[1] + L[3]));
export const box = { x0: -world.sculptureWidthM / 2, x1: world.sculptureWidthM / 2, y0: world.sculptureLowM, y1: top, z1: Math.max(...lobes.map((L) => L[2] + L[3])) };
export const model = () => makeVapourModel({ seed: SEED, lobes, lobeK: GLASS.smoothK, widthM: world.sculptureWidthM, lowM: world.sculptureLowM, heightM: top - world.sculptureLowM, kind: 'rainbow' });

/** The one light at the look sample's moment (the kind's test hour at the showcase's place and heading). */
export function lightOfTheMoment(): ModelLight {
  const sun = sunInStage(Date.parse(kind.testTime), SHOWCASE_PLACE, kind.headingDeg);
  const u = skyUniforms();
  setSky(u, { sunDirection: sun.direction, sunAltitudeDeg: sun.altitudeDeg, loop01: 0 } as Parameters<typeof setSky>[1]);
  const v = (h: { value: unknown }) => Array.from(h.value as number[]) as Vec3;
  return { sun: v(u.uSunCol), sunDir: [sun.direction[0], sun.direction[1], sun.direction[2]], zenith: v(u.uZenithLight), horizon: v(u.uHorizonLight), seaUp: v(u.uSeaUp) };
}

/** The vapour's sources, as text. */
export const SOURCES = ['src/world/glass/vapour.ts', 'src/world/vapour/settings.ts', 'src/world/vapour/noise.ts', 'src/world/vapour/model.ts', 'src/world/vapour/index.ts']
  .map((file) => ({ file, text: readFileSync(join(ROOT, file), 'utf8') }));
