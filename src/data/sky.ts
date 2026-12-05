// The sky in use: the port of skyPort.ts standing on src/data/astro/. This is
// the one file of the data module that names the astro folder.
import * as astro from './astro';
import { fromAstro, type SkyPort } from './skyPort';

export const sky: SkyPort = fromAstro(astro);
