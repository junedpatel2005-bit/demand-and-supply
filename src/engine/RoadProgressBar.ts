import * as THREE from 'three';
import type { ResolvedMilestone } from '../types/roadmap';
import { ROAD_CONFIG, SCENE_COLORS } from './constants';
import { sampleRoadFrame } from './roadCurve';

/**
 * Renders a segmented glowing center spine along the 3D road that turns emerald green
 * up to the furthest completed milestone, giving immediate visual progress feedback.
 */
export class RoadProgressBar {
  public readonly mesh: THREE.InstancedMesh;
  private readonly segmentPositions: number[] = [];
  private readonly doneColor = new THREE.Color(SCENE_COLORS.progressDone);
  private readonly pendingColor = new THREE.Color(SCENE_COLORS.progressPending);

  constructor(curve: THREE.CatmullRomCurve3) {
    const count = ROAD_CONFIG.progressSegments;
    const geom = new THREE.BoxGeometry(0.46, 0.05, 0.72);
    const mat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    this.mesh = new THREE.InstancedMesh(geom, mat, count);
    this.mesh.name = 'road-progress-strip';

    const dummy = new THREE.Object3D();
    for (let i = 0; i < count; i += 1) {
      const t = (i + 0.5) / count;
      this.segmentPositions.push(t);
      const frame = sampleRoadFrame(curve, t);
      dummy.position.copy(frame.position).add(new THREE.Vector3(0, 0.035, 0));
      dummy.lookAt(dummy.position.clone().add(frame.tangent));
      dummy.updateMatrix();
      this.mesh.setMatrixAt(i, dummy.matrix);
      this.mesh.setColorAt(i, this.pendingColor);
    }

    this.mesh.instanceMatrix.needsUpdate = true;
    if (this.mesh.instanceColor) {
      this.mesh.instanceColor.needsUpdate = true;
    }
  }

  public syncProgress(milestones: readonly ResolvedMilestone[]): void {
    let completedCutoff = 0;
    for (const milestone of milestones) {
      if (milestone.status === 'completed') {
        completedCutoff = Math.max(completedCutoff, milestone.roadProgress);
      }
    }

    for (let i = 0; i < this.segmentPositions.length; i += 1) {
      const t = this.segmentPositions[i] ?? 0;
      this.mesh.setColorAt(
        i,
        t <= completedCutoff ? this.doneColor : this.pendingColor,
      );
    }

    if (this.mesh.instanceColor) {
      this.mesh.instanceColor.needsUpdate = true;
    }
  }
}
