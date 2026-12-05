// What is on disk, gathered for the config's checks (src/core/config/validate.ts).
// Reads only.
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');

export const sha256 = (data) => createHash('sha256').update(data).digest('hex');

export function readJson(path) {
  return JSON.parse(readFileSync(join(ROOT, path), 'utf8'));
}

/** The facts the validator is handed in Node. A fact whose source is absent is left out, and its check is not run. */
export function gatherFacts({ hashPictures = false } = {}) {
  const facts = {
    fileExists: (path) => existsSync(join(ROOT, path)),
    phase2GatePassed: false,
  };
  // Hashing 178 pictures and the music takes a while, so it is asked for by name.
  facts.fileSha256 = (path) => {
    const full = join(ROOT, path);
    if (!existsSync(full)) return null;
    const isPicture = path.startsWith('references/');
    if (isPicture && !hashPictures) return null;
    return sha256(readFileSync(full));
  };
  const manifest = join(ROOT, 'references', 'approved', 'MANIFEST.sha256');
  if (existsSync(manifest)) {
    facts.manifestHashes = new Set(
      readFileSync(manifest, 'utf8').split('\n').map((line) => line.trim().split(/\s+/)[0]).filter((hash) => /^[0-9a-f]{64}$/.test(hash)),
    );
  }
  const assets = join(ROOT, 'kit', '06-ASSETS.md');
  if (existsSync(assets)) facts.assetsSettledIds = new Set(readFileSync(assets, 'utf8').match(/\bSP\d+\b/g) ?? []);
  const cues = join(ROOT, 'cut', 'cues.json');
  if (existsSync(cues)) {
    const sheet = JSON.parse(readFileSync(cues, 'utf8'));
    facts.cueParts = (sheet.scenes ?? []).flatMap((scene) => (scene.cues ?? []).map((cue) => String(cue.id).split(':')[0]));
  }
  // kit/spec/DATA.md, 10.1: `data/showcase/kinds/<showcase key>/` holds each of the 25 kinds; `day/` holds the showcase day.
  const sets = join(ROOT, 'data', 'showcase', 'kinds');
  if (existsSync(sets)) {
    facts.showcaseSets = new Set(readdirSync(sets).map((name) => name.replace(/\.json$/, '')));
  }
  const folders = new Set();
  for (const parent of ['src/scenes', 'src/film']) {
    const full = join(ROOT, parent);
    if (!existsSync(full)) continue;
    for (const name of readdirSync(full)) if (statSync(join(full, name)).isDirectory()) folders.add(`${parent}/${name}`);
  }
  facts.unitFolders = folders;
  return facts;
}

/** Loads a TypeScript module of src/ in Node, through Vite. Returns the module and a function that closes the loader. */
export async function loadSource(path) {
  const { createServer } = await import('vite');
  const server = await createServer({ root: ROOT, logLevel: 'error', appType: 'custom', server: { middlewareMode: true, hmr: false, watch: null }, optimizeDeps: { noDiscovery: true } });
  const module = await server.ssrLoadModule(path);
  return { module, close: () => server.close() };
}

export function machine() {
  return { host: process.env.HOSTNAME ?? null, platform: process.platform, arch: process.arch, node: process.version };
}
