// The record every output carries: code hashes, format, tier, machine.
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { ROOT, machine } from './facts.mjs';

export const WORK = join(ROOT, 'out', 'work');

export function writeJson(path, value) {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, `${JSON.stringify(value, null, 2)}\n`);
}

/** The record of one output, from the page's own `info()`. */
export function recordOf(info, extra = {}) {
  return {
    name: info.name,
    codeHash: info.hashes.code,
    configHash: info.hashes.config,
    versions: info.versions,
    format: info.format,
    tier: info.tier,
    samples: info.samples,
    mode: info.mode,
    dataMode: info.dataMode,
    kind: info.kind,
    place: info.place,
    frame: info.frame,
    worldTime: info.worldTime,
    motionTime: info.motionTime,
    standIns: info.standIns,
    standInNames: info.standInNames,
    machine: machine(),
    ...extra,
  };
}

/** The value after `--name`, or the fallback. */
export function arg(name, fallback = null) {
  const at = process.argv.indexOf(`--${name}`);
  return at >= 0 && at + 1 < process.argv.length ? process.argv[at + 1] : fallback;
}
export const flag = (name) => process.argv.includes(`--${name}`);
