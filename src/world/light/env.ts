// The one light: every material asks `env(direction)` and reads the same sky, sun and sea.
// `env` is the sky panorama on the whole sphere: the sky above the horizon, the sea's short answer below it
// (kit/03-METHOD.md part 1). `envRough` is its blurred copy for a rough face. `light` is the one light of part 4.
import { SKY } from '../sky/shaders';
import { SEA_SHORT } from '../water/seaShort';
import { ROUGH } from './settings';

export const ENV = /* glsl */ `${SKY}${SEA_SHORT}
vec3 env(vec3 d){ return d.y >= 0.0 ? skyColor(d) : seaShort(d); }
vec3 envSoft(vec3 d){ return d.y >= 0.0 ? skyBlend(d, 1.0) : seaShort(d); }
// The panorama blurred by roughness: the centre and four fixed taps on a cone that opens with roughness.
vec3 envRough(vec3 d, float rough){
  if(rough <= 0.0) return env(d);
  vec3 t = safeNormalize(cross(d, abs(d.y) < 0.9 ? vec3(0.0, 1.0, 0.0) : vec3(1.0, 0.0, 0.0)));
  vec3 b = cross(d, t);
  float w = rough * ${ROUGH.coneTan.toFixed(4)};
  vec3 sum = envSoft(d) * ${ROUGH.centreWeight.toFixed(4)};
  sum += envSoft(safeNormalize(d + t * w)) + envSoft(safeNormalize(d - t * w)) + envSoft(safeNormalize(d + b * w)) + envSoft(safeNormalize(d - b * w));
  return mix(env(d), sum / ${(ROUGH.centreWeight + 4).toFixed(4)}, clamp(rough * ${ROUGH.fullBy.toFixed(4)}, 0.0, 1.0));
}
// The fill on a facing: the sky overhead, the ring of the horizon, and what the sea throws up.
vec3 lightFill(vec3 n){
  float up = 0.5 + 0.5 * n.y;
  return uZenithLight * up * up + uHorizonLight * (1.0 - n.y * n.y) * 0.5 + uSeaUp * (1.0 - up);
}
// The one light (METHOD part 4): the direct light after the air, where it comes from, and the three fills.
// The short-lived lights of part 6 join here when lightning is built.
struct Light { vec3 sun; vec3 sunDir; vec3 zenith; vec3 horizon; vec3 seaUp; };
Light light(vec3 p, vec3 n){ return Light(uSunCol, uSunDir, uZenithLight, uHorizonLight, uSeaUp); }
`;
