import * as THREE from 'three';
import { clamp, easeInOutCubic, lerp } from '../shared/math';

const Z_FAR = 18;
const Z_NEAR = 4;

export class CameraRig {
  readonly camera: THREE.PerspectiveCamera;
  private progress = 0;

  constructor(aspect: number, isMobile: boolean) {
    this.camera = new THREE.PerspectiveCamera(isMobile ? 55 : 50, aspect, 0.1, 100);
    this.camera.position.set(0, 0, Z_FAR);
    this.camera.lookAt(0, 0, 0);
  }

  setProgress(progress: number): void {
    this.progress = clamp(progress, 0, 1);
    const eased = easeInOutCubic(this.progress);
    const z = lerp(Z_FAR, Z_NEAR, eased);
    this.camera.position.set(0, 0, z);
    this.camera.lookAt(0, 0, 0);
  }

  resize(aspect: number): void {
    this.camera.aspect = aspect;
    this.camera.updateProjectionMatrix();
  }

  getProgress(): number {
    return this.progress;
  }
}
