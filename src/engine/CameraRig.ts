import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import { CAMERA_CONFIG } from './constants';

interface FlyAnimation {
  readonly startPos: THREE.Vector3;
  readonly endPos: THREE.Vector3;
  readonly startTarget: THREE.Vector3;
  readonly endTarget: THREE.Vector3;
  elapsed: number;
  readonly duration: number;
}

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
}

export class CameraRig {
  public readonly camera: THREE.PerspectiveCamera;
  public readonly controls: OrbitControls;
  private activeFly: FlyAnimation | null = null;
  private readonly handleControlStart = (): void => {
    // Yield immediately to manual user orbit/pan input.
    this.activeFly = null;
  };

  constructor(domElement: HTMLElement, aspect: number) {
    this.camera = new THREE.PerspectiveCamera(
      CAMERA_CONFIG.fov,
      aspect,
      CAMERA_CONFIG.near,
      CAMERA_CONFIG.far,
    );

    const [ox, oy, oz] = CAMERA_CONFIG.overviewPosition;
    const [tx, ty, tz] = CAMERA_CONFIG.overviewTarget;
    this.camera.position.set(ox, oy, oz);

    this.controls = new OrbitControls(this.camera, domElement);
    this.controls.target.set(tx, ty, tz);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.075;
    this.controls.minDistance = CAMERA_CONFIG.minDistance;
    this.controls.maxDistance = CAMERA_CONFIG.maxDistance;
    this.controls.minPolarAngle = CAMERA_CONFIG.minPolarAngle;
    this.controls.maxPolarAngle = CAMERA_CONFIG.maxPolarAngle;
    this.controls.screenSpacePanning = false;
    this.controls.update();

    this.controls.addEventListener('start', this.handleControlStart);
  }

  public flyTo(position: THREE.Vector3, target: THREE.Vector3): void {
    this.activeFly = {
      startPos: this.camera.position.clone(),
      endPos: position.clone(),
      startTarget: this.controls.target.clone(),
      endTarget: target.clone(),
      elapsed: 0,
      duration: CAMERA_CONFIG.flyDurationSeconds,
    };
  }

  public flyToOverview(): void {
    const [ox, oy, oz] = CAMERA_CONFIG.overviewPosition;
    const [tx, ty, tz] = CAMERA_CONFIG.overviewTarget;
    this.flyTo(new THREE.Vector3(ox, oy, oz), new THREE.Vector3(tx, ty, tz));
  }

  public resize(width: number, height: number): void {
    if (width <= 0 || height <= 0) return;
    this.camera.aspect = width / height;
    this.camera.updateProjectionMatrix();
  }

  public update(deltaSeconds: number): void {
    if (this.activeFly) {
      this.activeFly.elapsed += deltaSeconds;
      const progress = Math.min(1, this.activeFly.elapsed / this.activeFly.duration);
      const eased = easeInOutCubic(progress);

      this.camera.position.lerpVectors(
        this.activeFly.startPos,
        this.activeFly.endPos,
        eased,
      );
      this.controls.target.lerpVectors(
        this.activeFly.startTarget,
        this.activeFly.endTarget,
        eased,
      );

      if (progress >= 1) {
        this.activeFly = null;
      }
    }

    this.controls.update();
  }

  public dispose(): void {
    this.controls.removeEventListener('start', this.handleControlStart);
    this.controls.dispose();
  }
}
