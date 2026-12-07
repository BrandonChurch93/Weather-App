// Where the config is checked once its checker is out of the product (src/core/config/index.ts, `loadConfig`; the
// lead's ruling of Dec 6, 2026, 10:37 PM MT): wherever the build has not run first, which is here and on the dev
// server, a config that fails still throws `ConfigError` at first use, with every failure named. And the two lists
// of names the world reads are the same lists from either file.
import { describe, expect, it, vi } from 'vitest';
import { LAYOUTS, LEVELS } from '../src/core/config/names';
import * as checker from '../src/core/config/validate';

vi.mock('../config/showcase.json', () => ({ default: { name: 'a config that fails', __blocksLeftOut: [] } }));

describe('the config, read where the build has not checked it', () => {
  it('throws ConfigError at first use, naming what failed', async () => {
    expect(import.meta.env.DEV).toBe(true);
    const { loadConfig } = await import('../src/core/config');
    let thrown: unknown = null;
    try {
      loadConfig();
    } catch (error) {
      thrown = error;
    }
    expect(thrown).toBeInstanceOf(checker.ConfigError);
    expect((thrown as checker.ConfigError).failures.length).toBeGreaterThan(0);
    expect(String((thrown as Error).message)).toMatch(/^config\/showcase\.json failed \d+ check\(s\):/);
    // It throws each time: nothing that failed is kept as loaded.
    expect(() => loadConfig()).toThrow(checker.ConfigError);
  });

  it('hands on the same two lists from the checker\'s file as from the file with no checker', () => {
    expect(checker.LAYOUTS).toBe(LAYOUTS);
    expect(checker.LEVELS).toBe(LEVELS);
    expect([...LAYOUTS]).toEqual(['desktop', 'ipad', 'iphone']);
    expect([...LEVELS]).toEqual(['high', 'medium', 'low']);
  });
});
