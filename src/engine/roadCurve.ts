import * as THREE from 'three';
import { ROAD_CONFIG } from './constants';

/**
 * Control points forming a sweeping S-curve ascent across 5 phases
 * from Q1 Foundation (foreground-left) to Q4 Global Scale (background-right).
 */
export const ROAD_CONTROL_POINTS: readonly [number, number, number][] = [
  [-48, 0.2, 34],
  [-32, 0.5, 22],
  [-18, 0.9, 28],
  [-4, 1.3, 18],
  [6, 1.6, 4],
  [22, 2.0, 10],
  [30, 2.5, -6],
  [12, 3.0, -18],
  [-8, 3.6, -14],
  [-18, 4.2, -30],
  [4, 4.9, -40],
  [30, 5.6, -34],
  [48, 6.4, -46],
];

export interface RoadFrame {
  readonly position: THREE.Vector3;
  readonly tangent: THREE.Vector3;
  /** Horizontal unit vector pointing to the right of the road direction. */
  readonly right: THREE.Vector3;
}

export function createRoadCurve(): THREE.CatmullRomCurve3 {
  const vectors = ROAD_CONTROL_POINTS.map(([x, y, z]) => new THREE.Vector3(x, y, z));
  return new THREE.CatmullRomCurve3(vectors, false, 'catmullrom', 0.5);
}

/**
 * Computes a world-space point, forward tangent, and horizontal right vector
 * at normalized parameter t in [0, 1].
 */
export function sampleRoadFrame(curve: THREE.CatmullRomCurve3, t: number): RoadFrame {
  const clampedT = THREE.MathUtils.clamp(t, 0, 1);
  const position = curve.getPointAt(clampedT);
  const tangent = curve.getTangentAt(clampedT).normalize();
  const up = new THREE.Vector3(0, 1, 0);
  const right = new THREE.Vector3().crossVectors(tangent, up).normalize();
  return { position, tangent, right };
}

/**
 * Computes the milestone checkpoint pad world position on the left or right road shoulder.
 */
export function getMilestoneAnchorPosition(
  curve: THREE.CatmullRomCurve3,
  roadProgress: number,
  sideOffset: -1 | 1,
): THREE.Vector3 {
  const frame = sampleRoadFrame(curve, roadProgress);
  return frame.position
    .clone()
    .addScaledVector(frame.right, sideOffset * ROAD_CONFIG.shoulderOffset);
}

/**
 * Computes the world position and orientation frame for a phase gate arch.
 */
export function getPhaseGateFrame(
  curve: THREE.CatmullRomCurve3,
  firstMilestoneRoadProgress: number,
): RoadFrame {
  const gateT = Math.max(0.018, firstMilestoneRoadProgress - 0.025);
  return sampleRoadFrame(curve, gateT);
}

/**
 * Computes an unobstructed camera position and look-at target to inspect a milestone.
 */
export function getMilestoneCameraPose(
  curve: THREE.CatmullRomCurve3,
  roadProgress: number,
  sideOffset: -1 | 1,
): { position: THREE.Vector3; target: THREE.Vector3 } {
  const frame = sampleRoadFrame(curve, roadProgress);
  const anchor = getMilestoneAnchorPosition(curve, roadProgress, sideOffset);
  const target = anchor.clone().add(new THREE.Vector3(0, 2.2, 0));

  // Position camera slightly behind and outward from the milestone so the road curves ahead cleanly.
  const position = anchor
    .clone()
    .addScaledVector(frame.tangent, -15)
    .addScaledVector(frame.right, sideOffset * 12)
    .add(new THREE.Vector3(0, 11.5, 0));

  return { position, target };
}
