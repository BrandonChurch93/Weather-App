/**
 * The still of a fade (kit/spec/MOTION.md 9.2, reduced motion, as ruled in
 * D53): the last picture is held, and the new live picture fades in over it.
 * No camera pose between the two is ever drawn: every frame of the fade is a
 * blend of exactly two pictures, the held one and the live one.
 *
 * Both pictures are the canvas's own bytes; the frame of the fade is their
 * mix at the fade's share, written with no blending. Nothing here reads the time.
 */
import { DataTexture, GLSL3, Mesh, NearestFilter, NormalBlending, OrthographicCamera, PlaneGeometry, RawShaderMaterial, RGBAFormat, Scene, UnsignedByteType, Vector3, type WebGLRenderer } from 'three';

export interface Still {
  /** Holds a picture: RGBA bytes, bottom row first, as `readPixels` gives them. */
  hold(pixels: Uint8Array, width: number, height: number): void;
  /** Draws the mix of the held picture and `live` (the same form, the same size) at `share` 0 to 1 of the way to `live`. */
  fade(live: Uint8Array, share: number): void;
  /**
   * Lays one colour over the picture already on the canvas, at `share` 0 to 1 of the way to the colour, by the card's own
   * blending: no picture is read back (O17: a whole-frame read back on every live frame of the opening holds the page).
   * The colour is in bytes, as `OPENING_BLUE` is written.
   */
  tint(colour: readonly [number, number, number], share: number): void;
  /**
   * THE TINT'S DOOR (the lead's ruling of Dec 7, 2026, 7:52 PM MT; kit/FAULTS.md 169): the tint's quad drawn once at
   * share 0, so its program is made here and not in the first frame's draw (MEASURED: the one program a live page's
   * first frame made was this one). No pixel changes: at share 0 the card's blending leaves the canvas as it stood.
   * What was bound is bound again.
   */
  door(): void;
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
// One colour, its strength in alpha: the card mixes it with what is on the canvas.
const TINT = `
precision highp float;
uniform vec3 tint;
uniform float share;
out vec4 colour;
void main() {
  colour = vec4(tint, share);
}`;
/** The most a byte holds: a colour in bytes over this is the colour in the shader's 0 to 1. */
const BYTE_MOST = 255;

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
  // The tint's own quad: blended as source alpha over the canvas (the canvas holds no alpha of its own).
  const tintMaterial = new RawShaderMaterial({
    glslVersion: GLSL3, vertexShader: VERTEX, fragmentShader: TINT, depthTest: false, depthWrite: false, transparent: true, blending: NormalBlending,
    uniforms: { tint: { value: new Vector3() }, share: { value: 0 } },
  });
  const tintScene = new Scene();
  const tintMesh = new Mesh(geometry, tintMaterial);
  tintMesh.frustumCulled = false;
  tintScene.add(tintMesh);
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
    tint(colour, share) {
      const cleared = three.autoClear;
      three.autoClear = false;
      three.setRenderTarget(null);
      tintMaterial.uniforms.tint.value.set(colour[0] / BYTE_MOST, colour[1] / BYTE_MOST, colour[2] / BYTE_MOST);
      tintMaterial.uniforms.share.value = Math.min(1, Math.max(0, share));
      three.render(tintScene, camera);
      three.autoClear = cleared;
    },
    door() {
      const kept = three.getRenderTarget();
      this.tint([0, 0, 0], 0);
      three.setRenderTarget(kept);
    },
    dispose() {
      tintMaterial.dispose();
      material.uniforms.held.value?.dispose();
      material.uniforms.live.value?.dispose();
      geometry.dispose();
      material.dispose();
    },
  };
}
