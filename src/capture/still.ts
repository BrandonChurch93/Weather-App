/**
 * The still of a fade (kit/spec/MOTION.md 9.2, reduced motion, as ruled in
 * D53): the last picture is held, and the new live picture fades in over it.
 * No camera pose between the two is ever drawn: every frame of the fade is a
 * blend of exactly two pictures, the held one and the live one.
 *
 * Both pictures are the canvas's own bytes; the frame of the fade is their
 * mix at the fade's share, written with no blending. Nothing here reads the time.
 */
import { DataTexture, GLSL3, Mesh, NearestFilter, OrthographicCamera, PlaneGeometry, RawShaderMaterial, RGBAFormat, Scene, UnsignedByteType, type WebGLRenderer } from 'three';

export interface Still {
  /** Holds a picture: RGBA bytes, bottom row first, as `readPixels` gives them. */
  hold(pixels: Uint8Array, width: number, height: number): void;
  /** Draws the mix of the held picture and `live` (the same form, the same size) at `share` 0 to 1 of the way to `live`. */
  fade(live: Uint8Array, share: number): void;
  dispose(): void;
}

const VERTEX = `
in vec3 position;
out vec2 at;
void main() {
  at = position.xy * 0.5 + 0.5;
  gl_Position = vec4(position.xy, 0.0, 1.0);
}`;
// The bytes as held: no colour conversion, no tone mapping.
const FRAGMENT = `
precision highp float;
uniform sampler2D held;
uniform sampler2D live;
uniform float share;
in vec2 at;
out vec4 colour;
void main() {
  colour = vec4(mix(texture(held, at).rgb, texture(live, at).rgb, share), 1.0);
}`;

export function createStill(three: WebGLRenderer): Still {
  const scene = new Scene();
  const camera = new OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const material = new RawShaderMaterial({
    glslVersion: GLSL3, vertexShader: VERTEX, fragmentShader: FRAGMENT, depthTest: false, depthWrite: false, transparent: false,
    uniforms: { held: { value: null as DataTexture | null }, live: { value: null as DataTexture | null }, share: { value: 0 } },
  });
  const geometry = new PlaneGeometry(2, 2);
  const mesh = new Mesh(geometry, material);
  mesh.frustumCulled = false;
  scene.add(mesh);
  let size = { width: 0, height: 0 };
  const picture = (pixels: Uint8Array, width: number, height: number): DataTexture => {
    const texture = new DataTexture(pixels, width, height, RGBAFormat, UnsignedByteType);
    texture.minFilter = NearestFilter;
    texture.magFilter = NearestFilter;
    texture.generateMipmaps = false;
    texture.needsUpdate = true;
    return texture;
  };
  return {
    hold(pixels, width, height) {
      material.uniforms.held.value?.dispose();
      material.uniforms.held.value = picture(pixels, width, height);
      size = { width, height };
    },
    fade(live, share) {
      if (!material.uniforms.held.value) return;
      material.uniforms.live.value?.dispose();
      material.uniforms.live.value = picture(live, size.width, size.height);
      const cleared = three.autoClear;
      three.autoClear = false;
      three.setRenderTarget(null);
      material.uniforms.share.value = Math.min(1, Math.max(0, share));
      three.render(scene, camera);
      three.autoClear = cleared;
    },
    dispose() {
      material.uniforms.held.value?.dispose();
      material.uniforms.live.value?.dispose();
      geometry.dispose();
      material.dispose();
    },
  };
}
