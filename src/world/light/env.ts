// The one light: every material asks `env(direction)` and reads the same sky, sun and sea.
import { SKY } from '../sky/shaders';
import { SEA_SHORT } from '../water/seaShort';

export const ENV = /* glsl */ `${SKY}${SEA_SHORT}
vec3 env(vec3 d){ return d.y >= 0.0 ? skyColor(d) : seaShort(d); }
`;
