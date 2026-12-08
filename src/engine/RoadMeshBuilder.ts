import * as THREE from 'three';
import type { RoadmapMilestone, RoadmapPhase } from '../types/roadmap';
import { ROAD_CONFIG, SCENE_COLORS } from './constants';
import { getPhaseGateFrame, sampleRoadFrame } from './roadCurve';

export interface RoadFlowController {
  update: (elapsedSeconds: number) => void;
}

/**
 * Builds a flat ribbon mesh extruded vertically by `thickness` along the spline.
 */
function buildRoadRibbonGeometry(
  curve: THREE.CatmullRomCurve3,
  width: number,
  segments: number,
  yOffset: number,
): THREE.BufferGeometry {
  const positions: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];
  const halfWidth = width / 2;

  for (let i = 0; i <= segments; i += 1) {
    const t = i / segments;
    const frame = sampleRoadFrame(curve, t);
    const left = frame.position.clone().addScaledVector(frame.right, -halfWidth);
    const right = frame.position.clone().addScaledVector(frame.right, halfWidth);

    positions.push(left.x, left.y + yOffset, left.z);
    positions.push(right.x, right.y + yOffset, right.z);

    uvs.push(0, t * 20);
    uvs.push(1, t * 20);

    if (i < segments) {
      const base = i * 2;
      indices.push(base, base + 1, base + 2);
      indices.push(base + 1, base + 3, base + 2);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  return geometry;
}

/**
 * Builds a thin side-rail tube along the left or right edge of the road deck.
 */
function buildEdgeRail(
  curve: THREE.CatmullRomCurve3,
  lateralOffset: number,
  yOffset: number,
  radius: number,
  colorHex: number,
): THREE.Mesh {
  const samplePoints: THREE.Vector3[] = [];
  const steps = 140;

  for (let i = 0; i <= steps; i += 1) {
    const t = i / steps;
    const frame = sampleRoadFrame(curve, t);
    samplePoints.push(
      frame.position
        .clone()
        .addScaledVector(frame.right, lateralOffset)
        .add(new THREE.Vector3(0, yOffset, 0)),
    );
  }

  const railCurve = new THREE.CatmullRomCurve3(samplePoints);
  const geometry = new THREE.TubeGeometry(railCurve, 180, radius, 6, false);
  const material = new THREE.MeshStandardMaterial({
    color: colorHex,
    emissive: colorHex,
    emissiveIntensity: 0.45,
    roughness: 0.35,
    metalness: 0.5,
  });

  const mesh = new THREE.Mesh(geometry, material);
  mesh.receiveShadow = true;
  return mesh;
}

function buildTerrainBase(): THREE.Group {
  const group = new THREE.Group();
  group.name = 'terrain-base';

  const grid = new THREE.GridHelper(180, 45, SCENE_COLORS.gridMajor, SCENE_COLORS.gridMinor);
  grid.position.y = -0.35;
  group.add(grid);

  // Subtle stepped contour rings underneath the road for spatial depth.
  const planeGeom = new THREE.PlaneGeometry(180, 160, 48, 48);
  const posAttr = planeGeom.attributes.position;
  if (posAttr) {
    for (let i = 0; i < posAttr.count; i += 1) {
      const x = posAttr.getX(i);
      const y = posAttr.getY(i);
      const wave = Math.sin(x * 0.065) * Math.cos(y * 0.065) * 1.15 - 1.5;
      posAttr.setZ(i, wave);
    }
    planeGeom.computeVertexNormals();
  }

  const wireMat = new THREE.MeshBasicMaterial({
    color: SCENE_COLORS.terrainWire,
    wireframe: true,
    transparent: true,
    opacity: 0.32,
  });

  const terrainWire = new THREE.Mesh(planeGeom, wireMat);
  terrainWire.rotation.x = -Math.PI / 2;
  group.add(terrainWire);

  return group;
}

function buildPhaseGates(
  curve: THREE.CatmullRomCurve3,
  phases: readonly RoadmapPhase[],
  milestones: readonly RoadmapMilestone[],
): THREE.Group {
  const gatesGroup = new THREE.Group();
  gatesGroup.name = 'phase-gates';

  for (const phase of phases) {
    const phaseMilestones = milestones.filter((m) => m.phaseId === phase.id);
    const first = phaseMilestones[0];
    if (!first) continue;

    const frame = getPhaseGateFrame(curve, first.roadProgress);
    const phaseColor = new THREE.Color(phase.colorHex);

    const gate = new THREE.Group();
    gate.position.copy(frame.position);
    gate.lookAt(frame.position.clone().add(frame.tangent));

    const pillarGeom = new THREE.BoxGeometry(0.32, 4.4, 0.32);
    const pillarMat = new THREE.MeshStandardMaterial({
      color: SCENE_COLORS.pedestalMetal,
      roughness: 0.4,
      metalness: 0.65,
    });

    const halfSpan = ROAD_CONFIG.shoulderWidth / 2 + 0.35;
    const leftPillar = new THREE.Mesh(pillarGeom, pillarMat);
    leftPillar.position.set(-halfSpan, 2.2, 0);
    leftPillar.castShadow = true;

    const rightPillar = new THREE.Mesh(pillarGeom, pillarMat);
    rightPillar.position.set(halfSpan, 2.2, 0);
    rightPillar.castShadow = true;

    const beamGeom = new THREE.BoxGeometry(halfSpan * 2 + 0.4, 0.24, 0.38);
    const beamMat = new THREE.MeshStandardMaterial({
      color: phaseColor,
      emissive: phaseColor,
      emissiveIntensity: 0.65,
      roughness: 0.3,
      metalness: 0.5,
    });
    const topBeam = new THREE.Mesh(beamGeom, beamMat);
    topBeam.position.set(0, 4.45, 0);

    gate.add(leftPillar, rightPillar, topBeam);
    gatesGroup.add(gate);
  }

  return gatesGroup;
}

function buildCenterDashes(curve: THREE.CatmullRomCurve3): THREE.InstancedMesh {
  const dashGeom = new THREE.BoxGeometry(0.18, 0.04, 1.05);
  const dashMat = new THREE.MeshStandardMaterial({
    color: SCENE_COLORS.roadCenterLine,
    emissive: SCENE_COLORS.roadCenterLine,
    emissiveIntensity: 0.2,
    roughness: 0.5,
  });

  const count = ROAD_CONFIG.dashCount;
  const instanced = new THREE.InstancedMesh(dashGeom, dashMat, count);
  const dummy = new THREE.Object3D();

  for (let i = 0; i < count; i += 1) {
    const t = (i + 0.5) / count;
    const frame = sampleRoadFrame(curve, t);
    dummy.position.copy(frame.position).add(new THREE.Vector3(0, 0.05, 0));
    dummy.lookAt(dummy.position.clone().add(frame.tangent));
    dummy.updateMatrix();
    instanced.setMatrixAt(i, dummy.matrix);
  }

  instanced.instanceMatrix.needsUpdate = true;
  return instanced;
}

function buildFlowParticles(curve: THREE.CatmullRomCurve3): {
  mesh: THREE.InstancedMesh;
  controller: RoadFlowController;
} {
  const count = ROAD_CONFIG.flowParticleCount;
  const geom = new THREE.SphereGeometry(0.18, 10, 10);
  const mat = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const instanced = new THREE.InstancedMesh(geom, mat, count);

  const supplyColor = new THREE.Color(SCENE_COLORS.flowSupply);
  const demandColor = new THREE.Color(SCENE_COLORS.flowDemand);
  const dummy = new THREE.Object3D();

  // Half the particles flow forward (Supply -> Market), half flow in reverse (Demand signals).
  const lanes = Array.from({ length: count }, (_, idx) => {
    const isSupplyLane = idx % 2 === 0;
    return {
      offset: idx / count,
      direction: isSupplyLane ? 1 : -1,
      lateralOffset: isSupplyLane ? -1.25 : 1.25,
      speed: isSupplyLane ? 0.036 : 0.031,
      color: isSupplyLane ? supplyColor : demandColor,
    };
  });

  lanes.forEach((lane, idx) => {
    instanced.setColorAt(idx, lane.color);
  });
  if (instanced.instanceColor) {
    instanced.instanceColor.needsUpdate = true;
  }

  const update = (elapsedSeconds: number): void => {
    for (let i = 0; i < lanes.length; i += 1) {
      const lane = lanes[i];
      if (!lane) continue;
      const rawT = (lane.offset + elapsedSeconds * lane.speed * lane.direction) % 1;
      const t = rawT < 0 ? rawT + 1 : rawT;
      const frame = sampleRoadFrame(curve, t);

      dummy.position
        .copy(frame.position)
        .addScaledVector(frame.right, lane.lateralOffset)
        .add(new THREE.Vector3(0, 0.24, 0));
      dummy.scale.setScalar(1);
      dummy.updateMatrix();
      instanced.setMatrixAt(i, dummy.matrix);
    }
    instanced.instanceMatrix.needsUpdate = true;
  };

  update(0);

  return { mesh: instanced, controller: { update } };
}

export function buildRoadEnvironment(
  curve: THREE.CatmullRomCurve3,
  phases: readonly RoadmapPhase[],
  milestones: readonly RoadmapMilestone[],
): { group: THREE.Group; flowController: RoadFlowController } {
  const group = new THREE.Group();
  group.name = 'road-environment';

  group.add(buildTerrainBase());

  // Lower shoulder deck
  const shoulderGeom = buildRoadRibbonGeometry(
    curve,
    ROAD_CONFIG.shoulderWidth,
    ROAD_CONFIG.segments,
    -0.06,
  );
  const shoulderMat = new THREE.MeshStandardMaterial({
    color: SCENE_COLORS.roadShoulder,
    roughness: 0.85,
    metalness: 0.15,
    side: THREE.DoubleSide,
  });
  const shoulderMesh = new THREE.Mesh(shoulderGeom, shoulderMat);
  shoulderMesh.receiveShadow = true;
  group.add(shoulderMesh);

  // Main asphalt deck
  const deckGeom = buildRoadRibbonGeometry(
    curve,
    ROAD_CONFIG.roadWidth,
    ROAD_CONFIG.segments,
    0.01,
  );
  const deckMat = new THREE.MeshStandardMaterial({
    color: SCENE_COLORS.roadAsphalt,
    roughness: 0.72,
    metalness: 0.2,
    side: THREE.DoubleSide,
  });
  const deckMesh = new THREE.Mesh(deckGeom, deckMat);
  deckMesh.receiveShadow = true;
  group.add(deckMesh);

  // Glowing side rails representing Supply (left, emerald) and Demand (right, amber) lanes
  group.add(
    buildEdgeRail(
      curve,
      -ROAD_CONFIG.roadWidth / 2,
      0.08,
      0.07,
      SCENE_COLORS.flowSupply,
    ),
  );
  group.add(
    buildEdgeRail(
      curve,
      ROAD_CONFIG.roadWidth / 2,
      0.08,
      0.07,
      SCENE_COLORS.flowDemand,
    ),
  );

  group.add(buildCenterDashes(curve));
  group.add(buildPhaseGates(curve, phases, milestones));

  const flow = buildFlowParticles(curve);
  group.add(flow.mesh);

  return { group, flowController: flow.controller };
}
