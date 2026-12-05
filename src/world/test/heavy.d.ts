// The types of `heavy.js`, the heavy test scene (plain JavaScript from the glass lab).
import type { WebGLRenderer } from 'three';

export interface HeavyTestWorldOptions {
  renderer: WebGLRenderer;
  config: unknown;
  seed?: number;
  width: number;
  height: number;
  pixelRatio: number;
  layout?: string;
  level?: 'high' | 'medium' | 'low';
  glassRoute?: string;
  capture?: boolean;
}

export interface HeavyTestWorld {
  /** `worldTimeMinutes` is minutes from the Unix epoch. */
  render(motionTimeBars: number, worldTimeMinutes: number): void;
  dispose(): void;
  info(): Record<string, unknown>;
  slotList(): unknown;
}

export function createTestWorld(options: HeavyTestWorldOptions): HeavyTestWorld;
