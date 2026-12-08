// THE SHIPPED SETS IN A TEST. On the page the app's entry gives the source its reader of the shipped sets (`browserOptions`,
// src/data/browser.ts: the sets' own list, then the file from the app's own origin), and src/data/source.ts holds no default.
// A test has no page: here every `createSource` that is given no `shipped` reads the same files from the repo's folders, and a
// path that is no set's file is absent, as on the page. Named in vite.config.ts (`test.setupFiles`); what the BUILT page gives
// is not proved here but on the build itself (tests/values-built-list.mjs).
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { vi } from 'vitest';

// @ts-expect-error a plain Node module, the script that writes the lists
import { SETS_LIST } from '../scripts/values/shipped-pictures.mjs';

const ROOT = join(__dirname, '..');
/** Whether a path is a file of the sets' own list, by the rule the list is written by. */
const listed = (address: string): boolean => (SETS_LIST as { has(path: string): string | null }).has(address) !== null;

/** Reads a file of a shipped set from the repo's folders by its path from the root; any other path is absent. */
const shippedFromDisk = async (address: string): Promise<unknown> => {
  const at = join(ROOT, address);
  return listed(address) && existsSync(at) ? JSON.parse(readFileSync(at, 'utf8')) : null;
};

vi.mock('../src/data/source', async (importOriginal) => {
  const real = await importOriginal<typeof import('../src/data/source')>();
  const createSource: typeof real.createSource = (config, loadedAt, options = {}) => real.createSource(config, loadedAt, { ...options, shipped: options.shipped ?? shippedFromDisk });
  return { ...real, createSource };
});
