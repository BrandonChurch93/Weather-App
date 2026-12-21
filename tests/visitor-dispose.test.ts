import { expect, it, vi } from 'vitest';
import { parseAddress } from '../src/app/address';
import { createRuntime } from '../src/capture/drawn';
import { loadConfig } from '../src/core/config';

const cleanup = vi.hoisted(() => ({ scene: vi.fn(), still: vi.fn(), renderer: vi.fn() }));
vi.mock('../src/core/renderer', () => ({ createRenderer: () => ({ dispose: cleanup.renderer }) }));
vi.mock('../src/capture/still', () => ({ createStill: () => ({ dispose: cleanup.still }) }));
vi.mock('../src/world', () => ({ createWorld: () => ({ dispose: cleanup.scene }) }));

it('releases the still and renderer once even if a lost world fails to dispose', () => {
  const config = loadConfig();
  const runtime = createRuntime({
    config, canvas: {} as HTMLCanvasElement, address: parseAddress('/', config),
    width: 1280, height: 800, devicePixelRatio: 1,
    realStartMs: null, clock: { seconds: () => 0 }, bars: null,
  });
  cleanup.scene.mockImplementationOnce(() => { throw new Error('lost world'); });
  expect(() => runtime.dispose()).toThrow('lost world');
  runtime.dispose();
  expect(runtime.partsOf()).toEqual([]);
  for (const release of Object.values(cleanup)) expect(release).toHaveBeenCalledTimes(1);
});
