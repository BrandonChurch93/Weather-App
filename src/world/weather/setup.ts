// The rain's own set-up: every uniform of the rain's material that is the rain's alone, behind one call, so that a
// new named setting of the rain never needs a line of the pipeline.
import * as THREE from 'three';
import { RAIN } from './settings';

/** What the pipeline hands the rain: the shutter in shown seconds, the floor in CSS px, and the lens in px. */
export interface RainSetup { shutterS: number; minDrawPx: number; focalPx: number }

/** The rain's own uniforms. The pipeline adds the light's and the slots' beside them. */
export function rainUniforms(o: RainSetup) {
  return {
    uShutter: { value: o.shutterS }, uMinPx: { value: o.minDrawPx }, uFocal: { value: o.focalPx },
    uEdge: { value: RAIN.edgeShare },
    uThread: { value: new THREE.Vector2(...RAIN.thread) }, uThreadShare: { value: new THREE.Vector3(...RAIN.threadShare) },
    uHead: { value: new THREE.Vector2(...RAIN.head) }, uDash: { value: new THREE.Vector4(...RAIN.dash) },
    uRim: { value: new THREE.Vector3(...RAIN.sunRim) }, uGain: { value: new THREE.Vector2(RAIN.gain, RAIN.skyShare) },
    uShade: { value: new THREE.Vector4(RAIN.shade[0] * RAIN.areaM[0] / 2, RAIN.shade[0] * RAIN.areaM[1] / 2, RAIN.shade[1], RAIN.shade[2]) },
    uBehindAll: { value: RAIN.behindAll }, uAreaMid: { value: new THREE.Vector2(...RAIN.areaMidM) }, uBreakFrom: { value: new THREE.Vector2(RAIN.breakFrom, RAIN.threadFade) },
  };
}
