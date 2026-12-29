import { type Plugin } from 'vite';
import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import { createHash } from 'node:crypto';
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

const ROOT = import.meta.dirname;

function filesUnder(folder: string): string[] {
  return readdirSync(folder).sort().flatMap((name) => {
    const path = join(folder, name);
    return statSync(path).isDirectory() ? filesUnder(path) : [path];
  });
}

const sha256 = (data: string | Buffer) => createHash('sha256').update(data).digest('hex');

/** One hash of everything that can change a pixel: the code, the config, the parts register and the pinned packages. */
function codeHash(): string {
  const files = [...filesUnder(join(ROOT, 'src')), join(ROOT, 'parts', 'PARTS.json'), join(ROOT, 'package.json'), join(ROOT, 'index.html')];
  const hash = createHash('sha256');
  for (const file of files) hash.update(file.slice(ROOT.length).replace(/\\/g, '/')).update(readFileSync(file));
  return hash.digest('hex');
}

const pkg = JSON.parse(readFileSync(join(ROOT, 'package.json'), 'utf8')) as { version: string };

// What the site never ships (kit/05-ARCHITECTURE.md, Hosting and the live address).
const NEVER_IN_DIST = ['/src/film/', '/data/recorded/'];

// Config blocks a visitor's app never reads. They are left out of the bundle,
// so the shipped code carries no build record. The whole file is still
// validated in Node before every build (tools/build.mjs).
const BUILD_ONLY_BLOCKS = [
  'repo', 'host', 'quality', 'work', 'review', 'units', 'keys', 'settled', 'settledAll',
  'film', 'export', 'music', 'audio', 'elevenlabs', 'formats',
];

function neverInDist(): Plugin {
  return {
    name: 'never-in-dist',
    apply: 'build',
    load(id) {
      const path = id.split('?')[0].replace(/\\/g, '/');
      const hit = NEVER_IN_DIST.find((part) => path.includes(part));
      if (hit) this.error(`${hit} must never reach dist/, yet the app imports ${path}`);
      return null;
    },
  };
}

/**
 * The files of the 3D program (src/app/graphics/runtime.ts and all it reads that the page's first file does not),
 * named in the page: a visitor's page asks the browser to fetch them when its first page stands, before the program
 * is asked for (src/app/ahead.ts). A note in the page's head, a file a word, from the page's own folder.
 */
function programFiles(): Plugin {
  return {
    name: 'program-files',
    apply: 'build',
    transformIndexHtml: {
      order: 'post',
      handler(_html, context) {
        const chunks = Object.values(context.bundle ?? {}).flatMap((file) => (file.type === 'chunk' ? [file] : []));
        const byName = new Map(chunks.map((chunk) => [chunk.fileName, chunk]));
        const reached = (from: string, seen = new Set<string>()): Set<string> => {
          if (seen.has(from)) return seen;
          seen.add(from);
          for (const name of byName.get(from)?.imports ?? []) reached(name, seen);
          return seen;
        };
        const program = chunks.find((chunk) => chunk.facadeModuleId?.replace(/\\/g, '/').endsWith('/src/app/graphics/runtime.ts'));
        if (!program) return undefined;
        const first = new Set(chunks.filter((chunk) => chunk.isEntry).flatMap((chunk) => [...reached(chunk.fileName)]));
        const files = [...reached(program.fileName)].filter((name) => !first.has(name));
        return [{ tag: 'meta', attrs: { name: 'program-files', content: files.join(' ') }, injectTo: 'head' }];
      },
    },
  };
}

function shippedConfig(): Plugin {
  return {
    name: 'shipped-config',
    enforce: 'pre',
    load(id) {
      const path = id.split('?')[0].replace(/\\/g, '/');
      if (!path.endsWith('/config/showcase.json')) return null;
      const whole = JSON.parse(readFileSync(path, 'utf8')) as Record<string, unknown>;
      const film = whole.film as Record<string, unknown>;
      const kept: Record<string, unknown> = {};
      for (const [name, value] of Object.entries(whole)) {
        if (!BUILD_ONLY_BLOCKS.includes(name)) kept[name] = value;
      }
      // The frame rate is the one film number every mode needs.
      kept.film = { fps: film.fps, previewFps: film.previewFps };
      kept.__blocksLeftOut = BUILD_ONLY_BLOCKS;
      return JSON.stringify(kept);
    },
  };
}

export default defineConfig({
  base: './',
  define: {
    __CODE_HASH__: JSON.stringify(codeHash()),
    __CONFIG_HASH__: JSON.stringify(sha256(readFileSync(join(ROOT, 'config', 'showcase.json')))),
    __APP_VERSION__: JSON.stringify(pkg.version),
  },
  plugins: [shippedConfig(), react(), neverInDist(), programFiles()],
  build: {
    outDir: 'dist',
    emptyOutDir: true,
    target: 'es2022',
    sourcemap: false,
    rollupOptions: {
      output: {
        // The zone index is data (the zones of the place list; tools/lib/chunks.mjs tells data from program): it
        // ships as a chunk of its own, read with the program's first file as before, so it counts toward
        // perf.firstPaintMb and perf.loadedMb and not toward perf.codeKb (the lead's order of Dec 7, 2026, 9:29 AM MT).
        manualChunks: (id: string) => (id.split('?')[0].replace(/\\/g, '/').endsWith('/src/data/zoneIndex.json') ? 'zoneIndex' : undefined),
      },
    },
  },
  css: { modules: { localsConvention: 'camelCaseOnly' } },
  test: {
    include: ['tests/**/*.test.ts'],
    environment: 'node',
    setupFiles: ['tests/shipped.setup.ts'],
    testTimeout: 600000,
    hookTimeout: 600000,
    fileParallelism: false,
  },
});
