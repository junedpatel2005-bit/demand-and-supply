import * as THREE from 'three';
import type { ResolvedMilestone, RoadmapPhase } from '../types/roadmap';
import { ROAD_CONFIG, SCENE_COLORS, STATUS_COLORS } from './constants';
import { getMilestoneAnchorPosition, sampleRoadFrame } from './roadCurve';

interface MilestoneNodeVisual {
  readonly milestoneId: string;
  readonly root: THREE.Group;
  readonly hitTarget: THREE.Mesh;
  readonly beaconCore: THREE.Mesh;
  readonly statusRing: THREE.Mesh;
  readonly selectionHalo: THREE.Mesh;
  readonly selectionBeam: THREE.Mesh;
  readonly labelAnchorWorld: THREE.Vector3;
  readonly baseBeaconY: number;
}

export class MilestoneMarkersManager {
  public readonly group = new THREE.Group();
  private readonly nodes = new Map<string, MilestoneNodeVisual>();
  private readonly hitTargets: THREE.Mesh[] = [];
  private selectedId: string | null = null;
  private hoveredId: string | null = null;
  private visibleIds: Set<string> | null = null;

  constructor(
    curve: THREE.CatmullRomCurve3,
    milestones: readonly ResolvedMilestone[],
    phaseMap: ReadonlyMap<RoadmapPhase['id'], RoadmapPhase>,
  ) {
    this.group.name = 'milestone-markers';

    for (const milestone of milestones) {
      const phase = phaseMap.get(milestone.phaseId);
      const phaseColorHex = phase ? new THREE.Color(phase.colorHex).getHex() : 0x38bdf8;
      const visual = this.createMilestoneVisual(curve, milestone, phaseColorHex);
      this.nodes.set(milestone.id, visual);
      this.hitTargets.push(visual.hitTarget);
      this.group.add(visual.root);
    }
  }

  private createMilestoneVisual(
    curve: THREE.CatmullRomCurve3,
    milestone: ResolvedMilestone,
    phaseColorHex: number,
  ): MilestoneNodeVisual {
    const frame = sampleRoadFrame(curve, milestone.roadProgress);
    const anchor = getMilestoneAnchorPosition(
      curve,
      milestone.roadProgress,
      milestone.sideOffset,
    );

    const root = new THREE.Group();
    root.position.copy(anchor);

    // Connector walkway linking road shoulder to milestone pad
    const bridgeLength = ROAD_CONFIG.shoulderOffset - ROAD_CONFIG.roadWidth / 2;
    const bridgeGeom = new THREE.BoxGeometry(bridgeLength, 0.14, 0.72);
    const bridgeMat = new THREE.MeshStandardMaterial({
      color: SCENE_COLORS.roadShoulder,
      roughness: 0.65,
      metalness: 0.25,
    });
    const bridge = new THREE.Mesh(bridgeGeom, bridgeMat);
    bridge.lookAt(frame.right.clone());
    // Align bridge horizontally toward the road edge
    const toRoad = frame.position.clone().sub(anchor).setY(0).normalize();
    bridge.quaternion.setFromUnitVectors(new THREE.Vector3(1, 0, 0), toRoad);
    bridge.position.copy(toRoad).multiplyScalar(bridgeLength * 0.5);
    bridge.position.y = -0.02;
    root.add(bridge);

    // Hexagonal foundation pad
    const padGeom = new THREE.CylinderGeometry(1.75, 2.05, 0.34, 6);
    const padMat = new THREE.MeshStandardMaterial({
      color: SCENE_COLORS.padBase,
      roughness: 0.5,
      metalness: 0.45,
    });
    const pad = new THREE.Mesh(padGeom, padMat);
    pad.position.y = 0.05;
    pad.receiveShadow = true;
    pad.castShadow = true;
    root.add(pad);

    // Phase-colored rim ring around pad
    const phaseRingGeom = new THREE.TorusGeometry(1.68, 0.06, 8, 24);
    const phaseRingMat = new THREE.MeshStandardMaterial({
      color: phaseColorHex,
      emissive: phaseColorHex,
      emissiveIntensity: 0.4,
      roughness: 0.35,
    });
    const phaseRing = new THREE.Mesh(phaseRingGeom, phaseRingMat);
    phaseRing.rotation.x = Math.PI / 2;
    phaseRing.position.y = 0.23;
    root.add(phaseRing);

    // Vertical pylon stem
    const stemGeom = new THREE.CylinderGeometry(0.22, 0.32, 2.4, 12);
    const stemMat = new THREE.MeshStandardMaterial({
      color: SCENE_COLORS.pedestalMetal,
      roughness: 0.35,
      metalness: 0.7,
    });
    const stem = new THREE.Mesh(stemGeom, stemMat);
    stem.position.y = 1.35;
    stem.castShadow = true;
    root.add(stem);

    // Status-colored glowing beacon head
    const statusColor = STATUS_COLORS[milestone.status];
    const beaconGeom = new THREE.OctahedronGeometry(0.68, 0);
    const beaconMat = new THREE.MeshStandardMaterial({
      color: statusColor,
      emissive: statusColor,
      emissiveIntensity: 0.85,
      roughness: 0.2,
      metalness: 0.4,
    });
    const baseBeaconY = 3.15;
    const beaconCore = new THREE.Mesh(beaconGeom, beaconMat);
    beaconCore.position.y = baseBeaconY;
    beaconCore.castShadow = true;
    root.add(beaconCore);

    // Orbiting status ring around beacon
    const statusRingGeom = new THREE.TorusGeometry(1.02, 0.055, 8, 32);
    const statusRingMat = new THREE.MeshStandardMaterial({
      color: statusColor,
      emissive: statusColor,
      emissiveIntensity: 0.65,
      roughness: 0.3,
    });
    const statusRing = new THREE.Mesh(statusRingGeom, statusRingMat);
    statusRing.position.y = baseBeaconY;
    statusRing.rotation.x = Math.PI / 2.4;
    root.add(statusRing);

    // Selection halo on ground pad (visible when selected or hovered)
    const haloGeom = new THREE.RingGeometry(2.1, 2.45, 32);
    const haloMat = new THREE.MeshBasicMaterial({
      color: statusColor,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0,
    });
    const selectionHalo = new THREE.Mesh(haloGeom, haloMat);
    selectionHalo.rotation.x = -Math.PI / 2;
    selectionHalo.position.y = 0.24;
    root.add(selectionHalo);

    // Subtle vertical light beam rising above selected checkpoint
    const beamGeom = new THREE.CylinderGeometry(0.14, 0.65, 6.2, 16, 1, true);
    const beamMat = new THREE.MeshBasicMaterial({
      color: statusColor,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0,
      depthWrite: false,
    });
    const selectionBeam = new THREE.Mesh(beamGeom, beamMat);
    selectionBeam.position.y = 3.4;
    root.add(selectionBeam);

    // Invisible generous cylinder for reliable pointer raycasting
    const hitGeom = new THREE.CylinderGeometry(2.1, 2.1, 4.5, 12);
    const hitMat = new THREE.MeshBasicMaterial({ visible: false });
    const hitTarget = new THREE.Mesh(hitGeom, hitMat);
    hitTarget.position.y = 2.1;
    hitTarget.userData['milestoneId'] = milestone.id;
    root.add(hitTarget);

    const labelAnchorWorld = anchor.clone().add(new THREE.Vector3(0, 4.35, 0));

    return {
      milestoneId: milestone.id,
      root,
      hitTarget,
      beaconCore,
      statusRing,
      selectionHalo,
      selectionBeam,
      labelAnchorWorld,
      baseBeaconY,
    };
  }

  public getHitTargets(): THREE.Mesh[] {
    return this.hitTargets;
  }

  public syncMilestones(milestones: readonly ResolvedMilestone[]): void {
    for (const milestone of milestones) {
      const node = this.nodes.get(milestone.id);
      if (!node) continue;
      const color = STATUS_COLORS[milestone.status];
      const beaconMat = node.beaconCore.material as THREE.MeshStandardMaterial;
      const ringMat = node.statusRing.material as THREE.MeshStandardMaterial;
      const haloMat = node.selectionHalo.material as THREE.MeshBasicMaterial;
      const beamMat = node.selectionBeam.material as THREE.MeshBasicMaterial;

      beaconMat.color.setHex(color);
      beaconMat.emissive.setHex(color);
      ringMat.color.setHex(color);
      ringMat.emissive.setHex(color);
      haloMat.color.setHex(color);
      beamMat.color.setHex(color);
    }
  }

  public setSelection(selectedId: string | null): void {
    this.selectedId = selectedId;
  }

  public setHovered(hoveredId: string | null): void {
    this.hoveredId = hoveredId;
  }

  public setVisibleMilestoneIds(ids: ReadonlySet<string> | null): void {
    this.visibleIds = ids ? new Set(ids) : null;
  }

  public getLabelAnchor(milestoneId: string): THREE.Vector3 | null {
    return this.nodes.get(milestoneId)?.labelAnchorWorld ?? null;
  }

  public update(elapsedSeconds: number): void {
    for (const [id, node] of this.nodes.entries()) {
      const isSelected = id === this.selectedId;
      const isHovered = id === this.hoveredId;
      const isFilteredOut = this.visibleIds !== null && !this.visibleIds.has(id);

      const bob = Math.sin(elapsedSeconds * 2.1 + node.labelAnchorWorld.x * 0.2) * 0.14;
      node.beaconCore.position.y = node.baseBeaconY + bob + (isSelected ? 0.35 : 0);
      node.beaconCore.rotation.y = elapsedSeconds * (isSelected ? 1.6 : 0.7);

      node.statusRing.position.y = node.beaconCore.position.y;
      node.statusRing.rotation.z = elapsedSeconds * (isSelected ? -1.4 : -0.5);

      const targetScale = isFilteredOut ? 0.72 : isSelected ? 1.28 : isHovered ? 1.14 : 1;
      node.beaconCore.scale.lerp(
        new THREE.Vector3(targetScale, targetScale, targetScale),
        0.15,
      );

      const haloMat = node.selectionHalo.material as THREE.MeshBasicMaterial;
      const targetHaloOpacity = isSelected ? 0.85 : isHovered ? 0.45 : 0;
      haloMat.opacity = THREE.MathUtils.lerp(haloMat.opacity, targetHaloOpacity, 0.18);

      const beamMat = node.selectionBeam.material as THREE.MeshBasicMaterial;
      const targetBeamOpacity = isSelected ? 0.2 : 0;
      beamMat.opacity = THREE.MathUtils.lerp(beamMat.opacity, targetBeamOpacity, 0.16);

      const beaconMat = node.beaconCore.material as THREE.MeshStandardMaterial;
      beaconMat.emissiveIntensity = isFilteredOut ? 0.18 : isSelected ? 1.35 : 0.85;
    }
  }
}
