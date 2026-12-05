// GLSL every group shares: the guarded maths, the full-frame triangle pair and the plain copy.
// Guarded maths only: no bare pow, normalize, asin, acos or atan (kit/03-METHOD.md, part 16).

export const GUARD = /* glsl */ `
precision highp sampler3D;
float safePow(float b, float e){ return pow(max(b, 1e-6), e); }
vec3 safeNormalize(vec3 v){ float l = length(v); return l > 1e-9 ? v / l : vec3(0.0, 1.0, 0.0); }
vec2 safeNormalize2(vec2 v){ float l = length(v); return l > 1e-9 ? v / l : vec2(1.0, 0.0); }
float safeAtan(float y, float x){ return (abs(x) + abs(y)) > 1e-9 ? atan(y, x) : 0.0; }
`;

export const FULLSCREEN_VERT = /* glsl */ `
varying vec2 vUv;
void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }
`;

export const COPY_FRAG = /* glsl */ `
varying vec2 vUv; uniform sampler2D uTex;
void main(){ gl_FragColor = texture2D(uTex, vUv); }`;
