import * as THREE from 'three';
import { DECOR_CONFIG, ROAD_CONFIG, SCENE_COLORS } from './constants';
import { sampleRoadFrame } from './roadCurve';

export interface ShuttleFlowController {
  update: (elapsedSeconds: number) => void;
}

/**
 * Deterministic PRNG (Mulberry32) so architectural blocks appear consistently across renders.
 */
function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t ^= t + Math.imul(t ^ (t >>> 7), 61 | t);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Computes minimum planar distance from (x, z) to sampled points along the road spline
 * so background buildings never clip into the road or milestone pads.
 */
export function minDistanceToRoad(
  roadSamples: readonly THREE.Vector3[],
  x: number,
  z: number,
): number {
  let minDistSq = Infinity;
  for (const pt of roadSamples) {
    const dx = pt.x - x;
    const dz = pt.z - z;
    const distSq = dx * dx + dz * dz;
    if (distSq < minDistSq) {
      minDistSq = distSq;
    }
  }
  return Math.sqrt(minDistSq);
}

/**
 * Builds a low-poly 3D Supply Warehouse (loading bay + cargo crates + emerald beacon strip).
 */
function createSupplyWarehouse(scaleFactor: number): THREE.Group {
  const warehouse = new THREE.Group();

  const bodyMat = new THREE.MeshStandardMaterial({
    color: SCENE_COLORS.warehouseBody,
    roughness: 0.65,
    metalness: 0.3,
  });
  const roofMat = new THREE.MeshStandardMaterial({
    color: SCENE_COLORS.warehouseRoof,
    roughness: 0.5,
    metalness: 0.45,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: SCENE_COLORS.flowSupply,
    emissive: SCENE_COLORS.flowSupply,
    emissiveIntensity: 0.65,
    roughness: 0.3,
  });

  const base = new THREE.Mesh(new THREE.BoxGeometry(4.4, 2.2, 3.2), bodyMat);
  base.position.y = 1.1;
  base.castShadow = true;
  base.receiveShadow = true;
  warehouse.add(base);

  const roof = new THREE.Mesh(new THREE.BoxGeometry(4.65, 0.3, 3.45), roofMat);
  roof.position.y = 2.35;
  roof.castShadow = true;
  warehouse.add(roof);

  // Glowing emerald loading dock strip
  const dockStrip = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.14, 0.14), accentMat);
  dockStrip.position.set(0, 1.95, 1.64);
  warehouse.add(dockStrip);

  // Two stacked supply cargo containers beside the bay
  const crateGeom = new THREE.BoxGeometry(0.95, 0.72, 0.95);
  const crate1 = new THREE.Mesh(crateGeom, roofMat);
  crate1.position.set(-1.35, 0.36, 2.25);
  crate1.castShadow = true;
  const crate2 = new THREE.Mesh(crateGeom, accentMat);
  crate2.position.set(-0.25, 0.36, 2.25);
  crate2.castShadow = true;
  warehouse.add(crate1, crate2);

  warehouse.scale.setScalar(scaleFactor);
  return warehouse;
}

/**
 * Builds a low-poly 3D Buyer / Demand Hub (stepped glass tower + amber demand beacon).
 */
function createDemandBuyerHub(heightFactor: number): THREE.Group {
  const hub = new THREE.Group();

  const bodyMat = new THREE.MeshStandardMaterial({
    color: SCENE_COLORS.hubBody,
    roughness: 0.45,
    metalness: 0.55,
  });
  const glassMat = new THREE.MeshStandardMaterial({
    color: SCENE_COLORS.hubGlass,
    roughness: 0.25,
    metalness: 0.7,
  });
  const accentMat = new THREE.MeshStandardMaterial({
    color: SCENE_COLORS.flowDemand,
    emissive: SCENE_COLORS.flowDemand,
    emissiveIntensity: 0.7,
    roughness: 0.3,
  });

  const lowerTier = new THREE.Mesh(new THREE.BoxGeometry(3.1, 2.4, 3.1), bodyMat);
  lowerTier.position.y = 1.2;
  lowerTier.castShadow = true;
  lowerTier.receiveShadow = true;
  hub.add(lowerTier);

  const upperHeight = 2.6 * heightFactor;
  const upperTier = new THREE.Mesh(
    new THREE.BoxGeometry(2.15, upperHeight, 2.15),
    glassMat,
  );
  upperTier.position.y = 2.4 + upperHeight / 2;
  upperTier.castShadow = true;
  hub.add(upperTier);

  const crown = new THREE.Mesh(new THREE.BoxGeometry(2.3, 0.18, 2.3), accentMat);
  crown.position.y = 2.4 + upperHeight + 0.09;
  hub.add(crown);

  const antenna = new THREE.Mesh(
    new THREE.CylinderGeometry(0.05, 0.08, 1.1, 6),
    bodyMat,
  );
  antenna.position.y = 2.4 + upperHeight + 0.72;
  hub.add(antenna);

  return hub;
}

function buildSupplyAndDemandBuildings(curve: THREE.CatmullRomCurve3): THREE.Group {
  const group = new THREE.Group();
  group.name = 'supply-demand-buildings';

  const supplyProgressSpots = [0.16, 0.35, 0.62, 0.86];
  const demandProgressSpots = [0.09, 0.44, 0.71, 0.93];

  supplyProgressSpots.forEach((t, idx) => {
    const frame = sampleRoadFrame(curve, t);
    const pos = frame.position
      .clone()
      .addScaledVector(frame.right, -DECOR_CONFIG.buildingSideOffset);
    const warehouse = createSupplyWarehouse(idx % 2 === 0 ? 1 : 0.88);
    warehouse.position.set(pos.x, pos.y - 0.15, pos.z);
    warehouse.lookAt(frame.position.x, pos.y - 0.15, frame.position.z);
    group.add(warehouse);
  });

  demandProgressSpots.forEach((t, idx) => {
    const frame = sampleRoadFrame(curve, t);
    const pos = frame.position
      .clone()
      .addScaledVector(frame.right, DECOR_CONFIG.buildingSideOffset);
    const hub = createDemandBuyerHub(idx % 2 === 0 ? 1.15 : 0.9);
    hub.position.set(pos.x, pos.y - 0.15, pos.z);
    hub.lookAt(frame.position.x, pos.y - 0.15, frame.position.z);
    group.add(hub);
  });

  return group;
}

function buildArchitecturalCityBlocks(curve: THREE.CatmullRomCurve3): THREE.InstancedMesh {
  const roadSamples = curve.getPoints(90);
  const rand = createSeededRandom(20261208);

  const blockGeom = new THREE.BoxGeometry(1, 1, 1);
  const blockMat = new THREE.MeshStandardMaterial({
    color: SCENE_COLORS.cityBlock,
    roughness: 0.85,
    metalness: 0.25,
  });

  const placements: Array<{ x: number; z: number; w: number; h: number; d: number }> = [];
  let attempts = 0;

  while (placements.length < DECOR_CONFIG.cityBlockCount && attempts < 500) {
    attempts += 1;
    const x = (rand() * 2 - 1) * DECOR_CONFIG.cityGridRadiusX;
    const z = (rand() * 2 - 1) * DECOR_CONFIG.cityGridRadiusZ;

    if (minDistanceToRoad(roadSamples, x, z) < DECOR_CONFIG.roadClearanceRadius) {
      continue;
    }

    placements.push({
      x,
      z,
      w: 2.4 + rand() * 4.2,
      h: 1.2 + rand() * 5.8,
      d: 2.4 + rand() * 4.2,
    });
  }

  const instanced = new THREE.InstancedMesh(blockGeom, blockMat, placements.length);
  instanced.receiveShadow = true;
  const dummy = new THREE.Object3D();

  placements.forEach((block, i) => {
    dummy.position.set(block.x, block.h * 0.5 - 0.35, block.z);
    dummy.scale.set(block.w, block.h, block.d);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    instanced.setMatrixAt(i, dummy.matrix);
  });

  instanced.instanceMatrix.needsUpdate = true;
  return instanced;
}

/**
 * Builds sleek 3D directional cargo shuttles moving in opposite Supply & Demand lanes.
 */
export function buildTransportShuttles(curve: THREE.CatmullRomCurve3): {
  mesh: THREE.InstancedMesh;
  controller: ShuttleFlowController;
} {
  const count = ROAD_CONFIG.shuttleCount;
  // Sleek aerodynamic cargo pod aligned along Z so lookAt() points forward cleanly.
  const podGeom = new THREE.BoxGeometry(0.42, 0.24, 0.95);
  const podMat = new THREE.MeshStandardMaterial({
    color: 0xffffff,
    roughness: 0.25,
    metalness: 0.5,
  });

  const instanced = new THREE.InstancedMesh(podGeom, podMat, count);
  instanced.castShadow = true;

  const supplyColor = new THREE.Color(SCENE_COLORS.flowSupply);
  const demandColor = new THREE.Color(SCENE_COLORS.flowDemand);
  const dummy = new THREE.Object3D();
  const lookTarget = new THREE.Vector3();

  const lanes = Array.from({ length: count }, (_, idx) => {
    const isSupplyLane = idx % 2 === 0;
    return {
      offset: idx / count,
      direction: isSupplyLane ? 1 : -1,
      lateralOffset: isSupplyLane ? -1.35 : 1.35,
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
        .add(new THREE.Vector3(0, 0.22, 0));

      lookTarget
        .copy(dummy.position)
        .addScaledVector(frame.tangent, lane.direction);
      dummy.lookAt(lookTarget);
      dummy.updateMatrix();
      instanced.setMatrixAt(i, dummy.matrix);
    }
    instanced.instanceMatrix.needsUpdate = true;
  };

  update(0);

  return { mesh: instanced, controller: { update } };
}

export function buildRoadDecor(curve: THREE.CatmullRomCurve3): THREE.Group {
  const group = new THREE.Group();
  group.name = 'road-decor';

  group.add(buildSupplyAndDemandBuildings(curve));
  group.add(buildArchitecturalCityBlocks(curve));

  return group;
}
