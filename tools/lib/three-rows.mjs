// three's own shader text, let out of the built text's reading BY EXACT TEXT ONLY (tools/lib/strict.mjs, net 2;
// the lead's ruling of Dec 10, 2026, 7:55 PM MT, (f)). three writes its shaders with bare normalize( and pow(, and
// its text arrives at the driver with ours. A row of a built text that holds a bare call is three's own only where
// it is, to the letter, a row of THREE_ROWS; nothing is let out by a pattern, by a name or by where it stands.
//
// A row: one statement of a shader text in the one form of `builtForm` (cut at `;`, `{` and `}`). Each row here is
// FOUND in three's own source (node_modules/three/src), and tests/tools-strict-nets.test.mjs fails when a row is no
// longer found there: a three that changed a row no longer vouches for it, and the row is then ours to read.
// A row says how it came here: `seen` (the date and the address it was seen on, in a text the built app handed the
// driver) or `read` (the date it was read from three's file, not yet seen in a handed text). The rows read are every
// bare row of the shader texts of three's ShaderChunk and ShaderLib (`threeFileRows`; the same test fails when one
// of them is not in the table). three holds shader text in other files too (its cube target, its PMREM maker, its
// shadow pass); a row of those is entered when it is seen, as the first of them was. And where three writes a row
// anew before it hands it on (a loop unrolled, `[ i ]` made `[ 0 ]`), the row handed is not the file's and fails
// until it is seen and entered.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT } from './facts.mjs';
import { bareRows, builtForm } from './strict.mjs';

/** The rows, each with how it came here and where three holds it. Kept in the order they were entered. */
export const THREE_ROWS = [
  { row: 'return vec4(mix(pow(value.rgb*.9478672986+vec3(.0521327014),vec3(2.4)),value.rgb*.0773993808,vec3(lessThanEqual(value.rgb,vec3(.04045)))),value.a)', seen: 'Dec 10, 2026, desktop ?kind=rain', in: 'node_modules/three/src/renderers/shaders/ShaderChunk/colorspace_pars_fragment.glsl.js' },
  { row: 'return vec4(mix(pow(value.rgb,vec3(.41666))*1.055-vec3(.055),value.rgb*12.92,vec3(lessThanEqual(value.rgb,vec3(.0031308)))),value.a)', seen: 'Dec 10, 2026, desktop ?kind=rain', in: 'node_modules/three/src/renderers/shaders/ShaderChunk/colorspace_pars_fragment.glsl.js' },
  { row: 'return normalize((matrix*vec4(dir,0.)).xyz)', seen: 'Dec 10, 2026, desktop ?kind=rain', in: 'node_modules/three/src/renderers/WebGLCubeRenderTarget.js' },
  { row: 'return normalize((vec4(normal,0.)*viewMatrix).xyz)', seen: 'Dec 10, 2026, desktop ?kind=rain', in: 'node_modules/three/src/renderers/shaders/ShaderChunk/common.glsl.js' },
  { row: 'return normalize((vec4(dir,0.)*viewMatrix).xyz)', seen: 'Dec 10, 2026, desktop ?kind=rain', in: 'node_modules/three/src/renderers/shaders/ShaderChunk/common.glsl.js' },
  { row: 'float u=atan(dir.z,dir.x)*RECIPROCAL_PI2+.5', seen: 'Dec 10, 2026, desktop ?kind=rain', in: 'node_modules/three/src/renderers/shaders/ShaderChunk/common.glsl.js' },
  { row: 'float v=asin(clamp(dir.y,-1.,1.))*RECIPROCAL_PI+.5', seen: 'Dec 10, 2026, desktop ?kind=rain', in: 'node_modules/three/src/renderers/shaders/ShaderChunk/common.glsl.js' },
  { row: 'return pow((color*(6.2*color+.5))/(color*(6.2*color+1.7)+.06),vec3(2.2))', seen: 'Dec 10, 2026, desktop ?kind=rain', in: 'node_modules/three/src/renderers/shaders/ShaderChunk/tonemapping_pars_fragment.glsl.js' },
  { row: 'color=pow(max(vec3(0.),color),vec3(2.2))', seen: 'Dec 10, 2026, desktop ?kind=rain', in: 'node_modules/three/src/renderers/shaders/ShaderChunk/tonemapping_pars_fragment.glsl.js' },
  // Below: every other bare row of three's ShaderChunk and ShaderLib, read from the files and not yet seen in a handed
  // text (the lead's ruling of Dec 10, 2026, 9:36 PM MT, D441). In the files' order.
  { row: 'return RECIPROCAL_PI*(shininess*.5+1.)*pow(dotNH,shininess)', read: 'Dec 10, 2026, from the file', in: 'node_modules/three/src/renderers/shaders/ShaderChunk/bsdfs.glsl.js' },
  { row: 'vec3 halfDir=normalize(lightDir+viewDir)', read: 'Dec 10, 2026, from the file', in: 'node_modules/three/src/renderers/shaders/ShaderChunk/bsdfs.glsl.js' },
  { row: 'vec3 vSigmaX=normalize(dFdx(surf_pos.xyz))', read: 'Dec 10, 2026, from the file', in: 'node_modules/three/src/renderers/shaders/ShaderChunk/bumpmap_pars_fragment.glsl.js' },
  { row: 'vec3 vSigmaY=normalize(dFdy(surf_pos.xyz))', read: 'Dec 10, 2026, from the file', in: 'node_modules/three/src/renderers/shaders/ShaderChunk/bumpmap_pars_fragment.glsl.js' },
  { row: 'return normalize(abs(fDet)*surf_norm-vGrad)', read: 'Dec 10, 2026, from the file', in: 'node_modules/three/src/renderers/shaders/ShaderChunk/bumpmap_pars_fragment.glsl.js' },
  { row: 'clearcoatNormal=normalize(tbn2*clearcoatMapN)', read: 'Dec 10, 2026, from the file', in: 'node_modules/three/src/renderers/shaders/ShaderChunk/clearcoat_normal_fragment_maps.glsl.js' },
  { row: 'transformed+=normalize(objectNormal)*(texture2D(displacementMap,vDisplacementMapUv).x*displacementScale+displacementBias)', read: 'Dec 10, 2026, from the file', in: 'node_modules/three/src/renderers/shaders/ShaderChunk/displacementmap_vertex.glsl.js' },
  { row: 'cameraToFrag=normalize(vec3(-viewMatrix[0][2],-viewMatrix[1][2],-viewMatrix[2][2]))', read: 'Dec 10, 2026, from the file', in: 'node_modules/three/src/renderers/shaders/ShaderChunk/envmap_fragment.glsl.js' },
  { row: 'cameraToFrag=normalize(vWorldPosition-cameraPosition)', read: 'Dec 10, 2026, from the file', in: 'node_modules/three/src/renderers/shaders/ShaderChunk/envmap_fragment.glsl.js' },
  { row: 'reflectVec=normalize(mix(reflectVec,normal,pow4(roughness)))', read: 'Dec 10, 2026, from the file', in: 'node_modules/three/src/renderers/shaders/ShaderChunk/envmap_physical_pars_fragment.glsl.js' },
  { row: 'vec3 retroVec=normalize(mix(viewDir,normal,pow4(roughness)))', read: 'Dec 10, 2026, from the file', in: 'node_modules/three/src/renderers/shaders/ShaderChunk/envmap_physical_pars_fragment.glsl.js' },
  { row: 'bentNormal=normalize(cross(bentNormal,bitangent))', read: 'Dec 10, 2026, from the file', in: 'node_modules/three/src/renderers/shaders/ShaderChunk/envmap_physical_pars_fragment.glsl.js' },
  { row: 'bentNormal=normalize(mix(bentNormal,normal,pow2(pow2(1.-anisotropy*(1.-roughness)))))', read: 'Dec 10, 2026, from the file', in: 'node_modules/three/src/renderers/shaders/ShaderChunk/envmap_physical_pars_fragment.glsl.js' },
  { row: 'cameraToVertex=normalize(vec3(-viewMatrix[0][2],-viewMatrix[1][2],-viewMatrix[2][2]))', read: 'Dec 10, 2026, from the file', in: 'node_modules/three/src/renderers/shaders/ShaderChunk/envmap_vertex.glsl.js' },
  { row: 'cameraToVertex=normalize(worldPosition.xyz-cameraPosition)', read: 'Dec 10, 2026, from the file', in: 'node_modules/three/src/renderers/shaders/ShaderChunk/envmap_vertex.glsl.js' },
  { row: 'vec3 geometryViewDir=(isOrthographic)?vec3(0,0,1):normalize(vViewPosition)', read: 'Dec 10, 2026, from the file', in: 'node_modules/three/src/renderers/shaders/ShaderChunk/lights_fragment_begin.glsl.js' },
  { row: 'float distanceFalloff=1./max(pow(lightDistance,decayExponent),.01)', read: 'Dec 10, 2026, from the file', in: 'node_modules/three/src/renderers/shaders/ShaderChunk/lights_pars_begin.glsl.js' },
  { row: 'light.direction=normalize(lVector)', read: 'Dec 10, 2026, from the file', in: 'node_modules/three/src/renderers/shaders/ShaderChunk/lights_pars_begin.glsl.js' },
  { row: 'vec2 anisotropyV=anisotropyMat*normalize(2.*anisotropyPolar.rg-vec2(1.))*anisotropyPolar.b', read: 'Dec 10, 2026, from the file', in: 'node_modules/three/src/renderers/shaders/ShaderChunk/lights_physical_fragment.glsl.js' },
  { row: 'T1=normalize(V-N*dot(V,N))', read: 'Dec 10, 2026, from the file', in: 'node_modules/three/src/renderers/shaders/ShaderChunk/lights_physical_pars_fragment.glsl.js' },
  { row: 'coords[0]=normalize(coords[0])', read: 'Dec 10, 2026, from the file', in: 'node_modules/three/src/renderers/shaders/ShaderChunk/lights_physical_pars_fragment.glsl.js' },
  { row: 'coords[1]=normalize(coords[1])', read: 'Dec 10, 2026, from the file', in: 'node_modules/three/src/renderers/shaders/ShaderChunk/lights_physical_pars_fragment.glsl.js' },
  { row: 'coords[2]=normalize(coords[2])', read: 'Dec 10, 2026, from the file', in: 'node_modules/three/src/renderers/shaders/ShaderChunk/lights_physical_pars_fragment.glsl.js' },
  { row: 'coords[3]=normalize(coords[3])', read: 'Dec 10, 2026, from the file', in: 'node_modules/three/src/renderers/shaders/ShaderChunk/lights_physical_pars_fragment.glsl.js' },
  { row: 'return(2.+invAlpha)*pow(sin2h,invAlpha*.5)/(2.*PI)', read: 'Dec 10, 2026, from the file', in: 'node_modules/three/src/renderers/shaders/ShaderChunk/lights_physical_pars_fragment.glsl.js' },
  { row: 'vec3 halfDir=normalize(directLight.direction+geometryViewDir)', read: 'Dec 10, 2026, from the file', in: 'node_modules/three/src/renderers/shaders/ShaderChunk/lights_physical_pars_fragment.glsl.js' },
  { row: 'vec3 retroHalfDir=normalize(directLight.direction+retroViewDir)', read: 'Dec 10, 2026, from the file', in: 'node_modules/three/src/renderers/shaders/ShaderChunk/lights_physical_pars_fragment.glsl.js' },
  { row: 'return saturate(pow(dotNV+ambientOcclusion,exp2(-16.*roughness-1.))-1.+ambientOcclusion)', read: 'Dec 10, 2026, from the file', in: 'node_modules/three/src/renderers/shaders/ShaderChunk/lights_physical_pars_fragment.glsl.js' },
  { row: 'vec3 normal=normalize(cross(fdx,fdy))', read: 'Dec 10, 2026, from the file', in: 'node_modules/three/src/renderers/shaders/ShaderChunk/normal_fragment_begin.glsl.js' },
  { row: 'vec3 normal=normalize(vNormal)', read: 'Dec 10, 2026, from the file', in: 'node_modules/three/src/renderers/shaders/ShaderChunk/normal_fragment_begin.glsl.js' },
  { row: 'mat3 tbn=mat3(normalize(vTangent),normalize(vBitangent),normal)', read: 'Dec 10, 2026, from the file', in: 'node_modules/three/src/renderers/shaders/ShaderChunk/normal_fragment_begin.glsl.js' },
  { row: 'mat3 tbn2=mat3(normalize(vTangent),normalize(vBitangent),normal)', read: 'Dec 10, 2026, from the file', in: 'node_modules/three/src/renderers/shaders/ShaderChunk/normal_fragment_begin.glsl.js' },
  { row: 'normal=normalize(normalMatrix*normal)', read: 'Dec 10, 2026, from the file', in: 'node_modules/three/src/renderers/shaders/ShaderChunk/normal_fragment_maps.glsl.js' },
  { row: 'normal=normalize(tbn*mapN)', read: 'Dec 10, 2026, from the file', in: 'node_modules/three/src/renderers/shaders/ShaderChunk/normal_fragment_maps.glsl.js' },
  { row: 'vNormal=normalize(transformedNormal)', read: 'Dec 10, 2026, from the file', in: 'node_modules/three/src/renderers/shaders/ShaderChunk/normal_vertex.glsl.js' },
  { row: 'vTangent=normalize(transformedTangent)', read: 'Dec 10, 2026, from the file', in: 'node_modules/three/src/renderers/shaders/ShaderChunk/normal_vertex.glsl.js' },
  { row: 'vBitangent=normalize(cross(vNormal,vTangent)*tangent.w)', read: 'Dec 10, 2026, from the file', in: 'node_modules/three/src/renderers/shaders/ShaderChunk/normal_vertex.glsl.js' },
  { row: 'return normalize(normal)*.5+.5', read: 'Dec 10, 2026, from the file', in: 'node_modules/three/src/renderers/shaders/ShaderChunk/packing.glsl.js' },
  { row: 'vec3 bd3D=normalize(lightToPosition)', read: 'Dec 10, 2026, from the file', in: 'node_modules/three/src/renderers/shaders/ShaderChunk/shadowmap_pars_fragment.glsl.js' },
  { row: 'tangent=normalize(cross(bd3D,tangent))', read: 'Dec 10, 2026, from the file', in: 'node_modules/three/src/renderers/shaders/ShaderChunk/shadowmap_pars_fragment.glsl.js' },
  { row: 'vec3 v=normalize(cameraPosition-pos)', read: 'Dec 10, 2026, from the file', in: 'node_modules/three/src/renderers/shaders/ShaderChunk/transmission_fragment.glsl.js' },
  { row: 'vec3 refractionVector=refract(-v,normalize(n),1./ior)', read: 'Dec 10, 2026, from the file', in: 'node_modules/three/src/renderers/shaders/ShaderChunk/transmission_pars_fragment.glsl.js' },
  { row: 'return normalize(refractionVector)*thickness*modelScale', read: 'Dec 10, 2026, from the file', in: 'node_modules/three/src/renderers/shaders/ShaderChunk/transmission_pars_fragment.glsl.js' },
  { row: 'texColor=vec4(mix(pow(texColor.rgb*.9478672986+vec3(.0521327014),vec3(2.4)),texColor.rgb*.0773993808,vec3(lessThanEqual(texColor.rgb,vec3(.04045)))),texColor.w)', read: 'Dec 10, 2026, from the file', in: 'node_modules/three/src/renderers/shaders/ShaderLib/background.glsl.js' },
  { row: 'vec3 direction=normalize(vWorldDirection)', read: 'Dec 10, 2026, from the file', in: 'node_modules/three/src/extras/PMREMGenerator.js' },
  { row: 'vec3 viewDir=normalize(vViewPosition)', read: 'Dec 10, 2026, from the file', in: 'node_modules/three/src/renderers/shaders/ShaderLib/meshmatcap.glsl.js' },
  { row: 'vec3 x=normalize(vec3(viewDir.z,0.,-viewDir.x))', read: 'Dec 10, 2026, from the file', in: 'node_modules/three/src/renderers/shaders/ShaderLib/meshmatcap.glsl.js' },
  { row: 'gl_FragColor=vec4(normalize(normal)*.5+.5,diffuseColor.a)', read: 'Dec 10, 2026, from the file', in: 'node_modules/three/src/renderers/shaders/ShaderLib/meshnormal.glsl.js' },
];

/** three's own source, each file in the one form, read once. */
let source = null;
function threeSource(root) {
  if (source && source.root === root) return source.files;
  const files = [];
  const walk = (folder) => {
    for (const name of readdirSync(folder).sort()) {
      const full = join(folder, name);
      if (statSync(full).isDirectory()) walk(full);
      else if (name.endsWith('.js')) files.push({ file: full.slice(root.length + 1), text: builtForm(readFileSync(full, 'utf8')) });
    }
  };
  walk(join(root, 'node_modules', 'three', 'src'));
  source = { root, files };
  return files;
}

/** The file of three's source that holds `row` to the letter (in the one form), or null. */
export function threeHolds(row, root = ROOT) {
  const found = threeSource(root).find((one) => one.text.includes(row));
  return found ? found.file : null;
}

/** The folders of three whose every bare row the table holds. */
export const THREE_ROW_FOLDERS = ['node_modules/three/src/renderers/shaders/ShaderChunk', 'node_modules/three/src/renderers/shaders/ShaderLib'];

/** Every bare row of the shader texts in THREE_ROW_FOLDERS (each file's texts between its backticks), each once, with its file. */
export function threeFileRows(root = ROOT) {
  const rows = new Map();
  for (const folder of THREE_ROW_FOLDERS) {
    for (const name of readdirSync(join(root, folder)).sort()) {
      if (!name.endsWith('.js')) continue;
      for (const found of readFileSync(join(root, folder, name), 'utf8').matchAll(/`([\s\S]*?)`/g)) {
        for (const { row } of bareRows(found[1])) if (!rows.has(row)) rows.set(row, { row, file: `${folder}/${name}` });
      }
    }
  }
  return [...rows.values()];
}

/** three's version as the tree's own copy says it. */
export const threeVersion = (root = ROOT) => JSON.parse(readFileSync(join(root, 'node_modules', 'three', 'package.json'), 'utf8')).version;
