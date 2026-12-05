// The sky in use: the port standing on src/data/astro/ once that folder is
// in the build, and null until then (the sun and moon values are then absent).
import { fromAstro, type AstroModule, type SkyPort } from './skyPort';

const found = import.meta.glob('./astro/index.ts', { eager: true }) as Record<string, AstroModule>;
const astro = Object.values(found)[0] ?? null;
export const sky: SkyPort | null = astro ? fromAstro(astro) : null;
