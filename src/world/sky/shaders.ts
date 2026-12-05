// The sky as GLSL. STAND-IN: an analytic dusk gradient with noise streaks, not the air model of
// kit/03-METHOD.md part 4. Declares the uniforms of the one light (see ../light/env.ts).

// The one light and the sky and sea every part reads (STAND-IN sky; see settings.js).
export const SKY = /* glsl */ `
uniform vec3 uSunDir, uSunCol, uZenith, uMidSky, uHorizonSun, uHorizonFar, uCloudSun, uCloudFar, uDeep;
uniform vec3 uZenithLight, uHorizonLight, uSeaUp;
uniform float uLoop;
uniform sampler3D uNoise;
vec3 skyColor(vec3 d){
  float y = max(d.y, 0.0);
  float side = 0.5 + 0.5 * dot(safeNormalize2(d.xz), safeNormalize2(uSunDir.xz));
  float s3 = side * side * side; s3 = s3 * s3 * side; // sun side, narrow
  vec3 hor = mix(uHorizonFar, uHorizonSun, s3);
  vec3 c = mix(uZenith, uMidSky, exp(-y * 2.6));
  c = mix(c, hor, exp(-y * 13.0) * 0.92);
  c += hor * 0.05 * exp(-y * 3.5);
  float mu = max(dot(d, uSunDir), 0.0);
  float mu2 = mu * mu; float mu8 = mu2 * mu2 * mu2 * mu2;
  c += uSunCol * (0.05 * mu8 + 0.5 * safePow(mu, 300.0));
  c += uSunCol * 60.0 * smoothstep(0.99997, 0.99999, mu);
  vec2 q = d.xz / (y + 0.15);
  float n = texture(uNoise, vec3(q.x * 0.045, q.y * 0.17, 0.31)).r;
  float n2 = texture(uNoise, vec3(q.x * 0.13 + 0.5, q.y * 0.5, uLoop)).g;
  float cover = smoothstep(0.5, 0.72, n * 0.82 + n2 * 0.18) * exp(-y * 1.6) * smoothstep(0.0, 0.05, y);
  c = mix(c, mix(uCloudFar, uCloudSun, s3), cover * 0.7);
  return c;
}
`;
