import * as THREE from 'three';
import type { ResolvedMilestone } from '../types/roadmap';
import { SCENE_COLORS } from './constants';
import { getMilestoneAnchorPosition } from './roadCurve';

interface ActiveArc {
  readonly curve: THREE.QuadraticBezierCurve3;
  readonly pulseMesh: THREE.Mesh;
}

/**
 * Draws elevated 3D dependency arcs between prerequisite milestones and the
 * currently selected milestone, with animated signal pulses showing flow direction.
 */
export class DependencyArcsManager {
  public readonly group = new THREE.Group();
  private readonly activeArcs: ActiveArc[] = [];

  constructor() {
    this.group.name = 'dependency-arcs';
  }

  public updateForSelection(
    roadCurve: THREE.CatmullRomCurve3,
    milestones: readonly ResolvedMilestone[],
    selectedId: string | null,
  ): void {
    this.clearArcs();
    if (!selectedId) return;

    const selected = milestones.find((m) => m.id === selectedId);
    if (!selected || selected.dependencies.length === 0) return;

    const endAnchor = getMilestoneAnchorPosition(
      roadCurve,
      selected.roadProgress,
      selected.sideOffset,
    ).add(new THREE.Vector3(0, 3.2, 0));

    for (const depId of selected.dependencies) {
      const dep = milestones.find((m) => m.id === depId);
      if (!dep) continue;

      const startAnchor = getMilestoneAnchorPosition(
        roadCurve,
        dep.roadProgress,
        dep.sideOffset,
      ).add(new THREE.Vector3(0, 3.2, 0));

      const distance = startAnchor.distanceTo(endAnchor);
      const midpoint = startAnchor
        .clone()
        .lerp(endAnchor, 0.5)
        .add(new THREE.Vector3(0, Math.min(14, 4.5 + distance * 0.18), 0));

      const arcCurve = new THREE.QuadraticBezierCurve3(
        startAnchor,
        midpoint,
        endAnchor,
      );

      const tubeGeom = new THREE.TubeGeometry(arcCurve, 36, 0.08, 6, false);
      const tubeMat = new THREE.MeshBasicMaterial({
        color: SCENE_COLORS.dependencyArc,
        transparent: true,
        opacity: 0.72,
      });
      const tubeMesh = new THREE.Mesh(tubeGeom, tubeMat);
      this.group.add(tubeMesh);

      const pulseGeom = new THREE.SphereGeometry(0.24, 10, 10);
      const pulseMat = new THREE.MeshBasicMaterial({ color: 0xe0f2fe });
      const pulseMesh = new THREE.Mesh(pulseGeom, pulseMat);
      this.group.add(pulseMesh);

      this.activeArcs.push({ curve: arcCurve, pulseMesh });
    }
  }

  public update(elapsedSeconds: number): void {
    if (this.activeArcs.length === 0) return;
    const t = (elapsedSeconds * 0.55) % 1;
    for (const arc of this.activeArcs) {
      arc.pulseMesh.position.copy(arc.curve.getPointAt(t));
    }
  }

  public clearArcs(): void {
    this.activeArcs.length = 0;
    while (this.group.children.length > 0) {
      const child = this.group.children[0];
      if (!child) break;
      this.group.remove(child);
      if (child instanceof THREE.Mesh) {
        const disposable = child as unknown as {
          geometry: THREE.BufferGeometry;
          material: THREE.Material;
        };
        disposable.geometry.dispose();
        disposable.material.dispose();
      }
    }
  }
}
