// column (kit/03-METHOD.md part 3): a small test light 7.5 degrees above the water gives a reflection at least 5
// times taller than wide on the still sea. Worked by rays over the list the sea is drawn from, no drawing.
// Its second half (broken into at least 3 pieces under rain) waits for the rings' read and is not written yet.
import { describe, expect, it } from 'vitest';
import config from '../config/showcase.json';
import { MOTION } from '../src/world/shared/motion';
import { lightColumn, waveTrains } from '../src/world/water/trains';

const LOOP_S = MOTION.loopBars * MOTION.beatsPerBar * config.motion.liveBeatSeconds;
const LIGHT = { upDeg: 7.5, radiusDeg: 0.25, stepDeg: 0.02, reachDeg: 4 };

describe('column', () => {
  it('the light\'s reflection is at least 5 times taller than wide, with the wind along the view and across it', () => {
    for (const windTo of [0, 118]) {
      const trains = waveTrains((windTo * Math.PI) / 180, LOOP_S, config.seed, MOTION.g, MOTION.S);
      const c = lightColumn(trains, config.camera.now.desktop.heightM, LIGHT.upDeg, LIGHT.radiusDeg, 0.3, LIGHT.stepDeg, LIGHT.reachDeg);
      expect(c.lit).toBeGreaterThan(50);
      expect(c.tallDeg / c.wideDeg).toBeGreaterThanOrEqual(5);
    }
  });
});
