// A rain that lands on its box's floor (the rain's births, `atSea` false) raises no ring and no crown at the sea:
// the water hides both scenes for that frame, so none of their triangles is drawn (fault 144).
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

describe('the rings and the crowns of a rain that does not land on the sea', () => {
  const pipeline = readFileSync('src/world/pipeline.ts', 'utf8');
  it('are hidden by the rain\'s own word, read once, on the water\'s line', () => {
    expect(pipeline.split('sRing.visible = sCrown.visible = rainBirthsNow.atSea !== false;').length - 1).toBe(1);
    expect(pipeline.split('sCrown.visible').length - 1).toBe(1); // nothing else sets them
    expect(pipeline.split('sRing.visible').length - 1).toBe(1);
  });
  it('is set after the births of the frame are read and before the frame is drawn', () => {
    const births = pipeline.indexOf('rainBirthsNow = updateRainWeather(');
    const line = pipeline.indexOf('sRing.visible = sCrown.visible = rainBirthsNow.atSea !== false;');
    const stamp = pipeline.indexOf("ringsNow(rainHere); call('stamp', rtRings, true);");
    expect(births).toBeGreaterThan(0);
    expect(line).toBeGreaterThan(births);
    expect(stamp).toBeGreaterThan(line);
  });
  it('leaves the rain\'s rule the rain\'s: no ring is stamped for a drop that is not born at the sea', async () => {
    const { slotBorn } = await import('../src/world/weather/births');
    const births = { stoppedS: 0, startedS: null as unknown as number, countK: 1, rateK: 1, reduced: false, atSea: false };
    expect(slotBorn({ } as never, 0.5, 4, births as never)).toBe(false);
  });
});
