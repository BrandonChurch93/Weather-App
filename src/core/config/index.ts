// The one way the app reads config/showcase.json. Validated once, at startup.
import raw from '../../../config/showcase.json';
import { assertConfig, type Json } from './validate';

export type Layout = 'desktop' | 'ipad' | 'iphone';
export type Level = 'high' | 'medium' | 'low';

export interface SizeConfig {
  width: number;
  height: number;
  pixelRatio: number;
  picture: { width: number; height: number };
  marginPx: number;
  insets: { top: number; right: number; bottom: number; left: number };
}

export interface KindConfig {
  testTime: string;
  windFromDeg: number;
  windMph: number;
  gustMph: number | null;
  rateMmH?: number | null;
  headingDeg: number;
}

/** The blocks the app reads. Blocks only the build reads are not typed here. */
export interface AppConfig {
  name: string;
  slug: string;
  seed: number;
  app: { name: string; shortName: string };
  sizes: Record<Layout, SizeConfig>;
  kinds: Record<string, KindConfig>;
  showcase: { moment: string };
  motion: { liveBeatSeconds: number; hourHoldBars: number };
  world: Record<string, number>;
  camera: Record<string, unknown>;
  tiers: {
    final: { samples: number };
    floorFps: Record<Level, number>;
    probeFrames: number;
    budgets: Record<Layout, Record<Level, { maxTriangles: number; maxDrawCalls: number; maxMemoryMb: number; pixelRatioCap: number }>>;
  };
  film: { fps: number; previewFps: number };
  perf: { codeKb: number; firstPaintMb: number; loadedMb: Record<Layout, number> };
  look: Record<string, unknown>;
  [block: string]: unknown;
}

let loaded: AppConfig | null = null;

/**
 * Validates on first use and fails loudly. Every later call returns the same object.
 *
 * WHERE THE CONFIG IS CHECKED (the lead's ruling of Dec 6, 2026, 10:37 PM MT). The product is made by
 * tools/build.mjs alone, whose first act is this same checker on the whole config with the facts on disk: a config
 * that fails makes no product. So in the product the check here was a second run of checks already passed, and it
 * carried the checker into the program (3 kB compressed). It now runs wherever the build has not run first: on the
 * dev server and in every test (`import.meta.env.DEV`), where a config that fails throws `ConfigError` here as it
 * always did. In the product the line is dropped at the build, and the checker with it.
 */
export function loadConfig(): AppConfig {
  if (loaded) return loaded;
  const whole = raw as unknown as { __blocksLeftOut?: string[] };
  if (import.meta.env.DEV) assertConfig(raw as unknown as Json, {}, { blocksLeftOut: whole.__blocksLeftOut ?? [] });
  loaded = raw as unknown as AppConfig;
  return loaded;
}
