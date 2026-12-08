import type { MilestoneStatus } from '../types/roadmap';

export const SCENE_COLORS = {
  background: 0x090d13,
  fog: 0x090d13,
  gridMajor: 0x1c2736,
  gridMinor: 0x111923,
  terrainWire: 0x162230,
  roadAsphalt: 0x161c24,
  roadShoulder: 0x242e3b,
  roadCurb: 0x334155,
  roadCenterLine: 0x94a3b8,
  padBase: 0x1b2430,
  pedestalMetal: 0x2a3646,
  flowSupply: 0x10b981,
  flowDemand: 0xf59e0b,
  warehouseBody: 0x17222f,
  warehouseRoof: 0x223244,
  hubBody: 0x182334,
  hubGlass: 0x1e3348,
  cityBlock: 0x111924,
  cityBlockRim: 0x1d2b3b,
  dependencyArc: 0x38bdf8,
  progressDone: 0x10b981,
  progressPending: 0x263242,
} as const;

export const STATUS_COLORS: Readonly<Record<MilestoneStatus, number>> = {
  completed: 0x10b981,
  in_progress: 0xf59e0b,
  planned: 0x38bdf8,
};

export const ROAD_CONFIG = {
  segments: 360,
  roadWidth: 5.4,
  shoulderWidth: 6.4,
  deckThickness: 0.42,
  shoulderOffset: 5.2,
  dashCount: 72,
  shuttleCount: 28,
  progressSegments: 96,
} as const;

export const DECOR_CONFIG = {
  buildingSideOffset: 10.6,
  cityBlockCount: 54,
  cityGridRadiusX: 78,
  cityGridRadiusZ: 68,
  roadClearanceRadius: 13.5,
} as const;

export const CAMERA_CONFIG = {
  fov: 45,
  near: 0.5,
  far: 450,
  minDistance: 12,
  maxDistance: 145,
  maxPolarAngle: Math.PI * 0.46,
  minPolarAngle: 0.22,
  overviewPosition: [0, 52, 74] as const,
  overviewTarget: [0, 1, -2] as const,
  flyDurationSeconds: 0.9,
} as const;

export const INTERACTION_CONFIG = {
  dragThresholdPx: 6,
  maxDevicePixelRatio: 2,
} as const;
