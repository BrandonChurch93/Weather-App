// This Week's pillars as the config alone gives them (kit/spec/MOTION.md 12.6): the one place the scene stages them from and the
// stage's door makes them ahead from (src/world/stage/index.ts, `createRodDrawer`).

import type { AppConfig } from '../../core/config';
import type { Vec3 } from '../../core/frame';
import { cameraConfig } from '../camera';
import { HEIGHT_SHARES, PILLAR_TOP_ROUND_SHARE } from './settings';

/** Each day's pillar, the first day first: its box, one on the three layouts (rigid glass, SP35), and its top's rounding. */
export function weekPillars(config: AppConfig): { box: Vec3; round: number }[] {
  const pillars = cameraConfig(config).heroes.pillars;
  return HEIGHT_SHARES.map((share) => ({ box: [pillars.widthM, pillars.tallestM * share, pillars.widthM], round: PILLAR_TOP_ROUND_SHARE }));
}
