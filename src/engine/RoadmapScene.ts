import * as THREE from 'three';
import type {
  ProjectedMilestoneLabel,
  ProjectedStageLabel,
  ResolvedMilestone,
  RoadmapPhase,
} from '../types/roadmap';
import { CameraRig } from './CameraRig';
import { INTERACTION_CONFIG, SCENE_COLORS } from './constants';
import { DependencyArcsManager } from './DependencyArcs';
import { MilestoneMarkersManager } from './MilestoneMarkers';
import { buildRoadEnvironment, type RoadFlowController } from './RoadMeshBuilder';
import { RoadProgressBar } from './RoadProgressBar';
import {
  createRoadCurve,
  getMilestoneCameraPose,
  getPhaseGateFrame,
} from './roadCurve';

export interface RoadmapSceneCallbacks {
  readonly onSelectMilestone: (milestoneId: string | null) => void;
  readonly onHoverMilestone: (milestoneId: string | null) => void;
  readonly onProjectedLabels: (
    milestones: readonly ProjectedMilestoneLabel[],
    stages: readonly ProjectedStageLabel[],
  ) => void;
}

export class RoadmapScene {
  private readonly container: HTMLElement;
  private readonly renderer: THREE.WebGLRenderer;
  private readonly scene: THREE.Scene;
  private readonly cameraRig: CameraRig;
  private readonly curve: THREE.CatmullRomCurve3;
  private readonly markers: MilestoneMarkersManager;
  private readonly progressBar: RoadProgressBar;
  private readonly dependencyArcs: DependencyArcsManager;
  private readonly flowController: RoadFlowController;
  private readonly callbacks: RoadmapSceneCallbacks;
  private readonly raycaster = new THREE.Raycaster();
  private readonly pointerNdc = new THREE.Vector2();
  private readonly clock = new THREE.Clock();
  private readonly resizeObserver: ResizeObserver;

  private milestones: readonly ResolvedMilestone[];
  private selectedMilestoneId: string | null = null;
  private readonly phases: readonly RoadmapPhase[];
  private readonly phaseMap: ReadonlyMap<RoadmapPhase['id'], RoadmapPhase>;
  private readonly stageAnchors: ReadonlyArray<{
    readonly phase: RoadmapPhase;
    readonly worldPos: THREE.Vector3;
  }>;
  private visibleIds: ReadonlySet<string> | null = null;
  private animationFrameId: number | null = null;
  private pointerDownPos: { x: number; y: number } | null = null;
  private disposed = false;

  constructor(
    container: HTMLElement,
    phases: readonly RoadmapPhase[],
    milestones: readonly ResolvedMilestone[],
    callbacks: RoadmapSceneCallbacks,
  ) {
    this.container = container;
    this.milestones = milestones;
    this.phases = phases;
    this.callbacks = callbacks;
    this.phaseMap = new Map(phases.map((p) => [p.id, p]));

    const width = Math.max(container.clientWidth, 1);
    const height = Math.max(container.clientHeight, 1);

    this.renderer = new THREE.WebGLRenderer({
      antialias: true,
      powerPreference: 'high-performance',
    });
    this.renderer.setPixelRatio(
      Math.min(window.devicePixelRatio, INTERACTION_CONFIG.maxDevicePixelRatio),
    );
    this.renderer.setSize(width, height);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;

    container.appendChild(this.renderer.domElement);

    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(SCENE_COLORS.background);
    this.scene.fog = new THREE.FogExp2(SCENE_COLORS.fog, 0.0046);

    this.cameraRig = new CameraRig(this.renderer.domElement, width / height);

    this.setupLighting();

    this.curve = createRoadCurve();
    this.stageAnchors = this.phases
      .map((phase) => {
        const first = milestones.find((m) => m.phaseId === phase.id);
        if (!first) return null;
        const frame = getPhaseGateFrame(this.curve, first.roadProgress);
        return {
          phase,
          worldPos: frame.position.clone().add(new THREE.Vector3(0, 5.2, 0)),
        };
      })
      .filter((entry): entry is NonNullable<typeof entry> => entry !== null);

    const roadEnv = buildRoadEnvironment(this.curve, phases, milestones);
    this.scene.add(roadEnv.group);
    this.flowController = roadEnv.flowController;

    this.markers = new MilestoneMarkersManager(this.curve, milestones, this.phaseMap);
    this.scene.add(this.markers.group);

    this.progressBar = new RoadProgressBar(this.curve);
    this.progressBar.syncProgress(milestones);
    this.scene.add(this.progressBar.mesh);

    this.dependencyArcs = new DependencyArcsManager();
    this.scene.add(this.dependencyArcs.group);

    this.bindEvents();
    this.resizeObserver = new ResizeObserver(() => {
      this.handleResize();
    });
    this.resizeObserver.observe(container);

    this.startLoop();
  }

  private setupLighting(): void {
    const hemi = new THREE.HemisphereLight(0xcbd5e1, 0x0f172a, 0.85);
    this.scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xf8fafc, 1.8);
    keyLight.position.set(32, 58, 42);
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.camera.near = 10;
    keyLight.shadow.camera.far = 175;
    keyLight.shadow.camera.left = -75;
    keyLight.shadow.camera.right = 75;
    keyLight.shadow.camera.top = 75;
    keyLight.shadow.camera.bottom = -75;
    keyLight.shadow.bias = -0.0005;
    this.scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x38bdf8, 0.55);
    rimLight.position.set(-48, 26, -55);
    this.scene.add(rimLight);
  }

  private bindEvents(): void {
    const canvas = this.renderer.domElement;
    canvas.addEventListener('pointerdown', this.handlePointerDown);
    canvas.addEventListener('pointermove', this.handlePointerMove);
    canvas.addEventListener('pointerup', this.handlePointerUp);
    canvas.addEventListener('pointerleave', this.handlePointerLeave);
  }

  private unbindEvents(): void {
    const canvas = this.renderer.domElement;
    canvas.removeEventListener('pointerdown', this.handlePointerDown);
    canvas.removeEventListener('pointermove', this.handlePointerMove);
    canvas.removeEventListener('pointerup', this.handlePointerUp);
    canvas.removeEventListener('pointerleave', this.handlePointerLeave);
  }

  private updatePointerNdc(event: PointerEvent): void {
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointerNdc.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointerNdc.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
  }

  private pickMilestoneId(event: PointerEvent): string | null {
    this.updatePointerNdc(event);
    this.raycaster.setFromCamera(this.pointerNdc, this.cameraRig.camera);
    const hits = this.raycaster.intersectObjects(this.markers.getHitTargets(), false);
    const first = hits[0];
    if (!first) return null;
    const rawId: unknown = first.object.userData['milestoneId'];
    return typeof rawId === 'string' ? rawId : null;
  }

  private readonly handlePointerDown = (event: PointerEvent): void => {
    this.pointerDownPos = { x: event.clientX, y: event.clientY };
  };

  private readonly handlePointerMove = (event: PointerEvent): void => {
    const hitId = this.pickMilestoneId(event);
    this.markers.setHovered(hitId);
    this.renderer.domElement.style.cursor = hitId ? 'pointer' : 'grab';
    this.callbacks.onHoverMilestone(hitId);
  };

  private readonly handlePointerUp = (event: PointerEvent): void => {
    if (!this.pointerDownPos) return;
    const dx = event.clientX - this.pointerDownPos.x;
    const dy = event.clientY - this.pointerDownPos.y;
    this.pointerDownPos = null;

    // Ignore orbit/pan drags; only treat stationary clicks as milestone selection.
    if (Math.hypot(dx, dy) > INTERACTION_CONFIG.dragThresholdPx) {
      return;
    }

    const hitId = this.pickMilestoneId(event);
    this.callbacks.onSelectMilestone(hitId);
  };

  private readonly handlePointerLeave = (): void => {
    this.markers.setHovered(null);
    this.callbacks.onHoverMilestone(null);
  };

  private handleResize(): void {
    if (this.disposed) return;
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;
    if (width <= 0 || height <= 0) return;

    this.renderer.setSize(width, height);
    this.cameraRig.resize(width, height);
  }

  public updateMilestones(milestones: readonly ResolvedMilestone[]): void {
    this.milestones = milestones;
    this.markers.syncMilestones(milestones);
    this.progressBar.syncProgress(milestones);
    this.dependencyArcs.updateForSelection(
      this.curve,
      milestones,
      this.selectedMilestoneId,
    );
  }

  public setSelectedMilestone(milestoneId: string | null, shouldFlyTo = true): void {
    this.selectedMilestoneId = milestoneId;
    this.markers.setSelection(milestoneId);
    this.dependencyArcs.updateForSelection(this.curve, this.milestones, milestoneId);
    if (!milestoneId || !shouldFlyTo) return;

    const milestone = this.milestones.find((m) => m.id === milestoneId);
    if (!milestone) return;

    const pose = getMilestoneCameraPose(
      this.curve,
      milestone.roadProgress,
      milestone.sideOffset,
    );
    this.cameraRig.flyTo(pose.position, pose.target);
  }

  public setVisibleMilestoneIds(ids: ReadonlySet<string> | null): void {
    this.visibleIds = ids;
    this.markers.setVisibleMilestoneIds(ids);
  }

  public flyToOverview(): void {
    this.cameraRig.flyToOverview();
  }

  private emitProjectedLabels(): void {
    const width = this.container.clientWidth;
    const height = this.container.clientHeight;
    if (width <= 0 || height <= 0) return;

    const camera = this.cameraRig.camera;
    const projected: ProjectedMilestoneLabel[] = [];

    for (const milestone of this.milestones) {
      if (this.visibleIds && !this.visibleIds.has(milestone.id)) {
        continue;
      }

      const anchor = this.markers.getLabelAnchor(milestone.id);
      if (!anchor) continue;

      const distance = camera.position.distanceTo(anchor);
      const vector = anchor.clone().project(camera);
      const inFront = vector.z >= -1 && vector.z <= 1;
      const x = (vector.x * 0.5 + 0.5) * width;
      const y = (-vector.y * 0.5 + 0.5) * height;
      const inBounds = x > 40 && x < width - 40 && y > 60 && y < height - 60;

      const phase = this.phaseMap.get(milestone.phaseId);
      projected.push({
        id: milestone.id,
        code: milestone.code,
        title: milestone.title,
        status: milestone.status,
        phaseColor: phase?.colorHex ?? '#38bdf8',
        x,
        y,
        visible: inFront && inBounds,
        distance,
      });
    }

    const stageLabels: ProjectedStageLabel[] = [];
    for (const { phase, worldPos } of this.stageAnchors) {
      const vector = worldPos.clone().project(camera);
      const inFront = vector.z >= -1 && vector.z <= 1;
      const x = (vector.x * 0.5 + 0.5) * width;
      const y = (-vector.y * 0.5 + 0.5) * height;
      const inBounds = x > 40 && x < width - 40 && y > 55 && y < height - 55;

      stageLabels.push({
        id: phase.id,
        index: phase.index,
        label: `Stage ${String(phase.index)}: ${phase.shortLabel}`,
        colorHex: phase.colorHex,
        x,
        y,
        visible: inFront && inBounds,
      });
    }

    this.callbacks.onProjectedLabels(projected, stageLabels);
  }

  private startLoop(): void {
    const tick = (): void => {
      if (this.disposed) return;
      this.animationFrameId = window.requestAnimationFrame(tick);

      const delta = Math.min(this.clock.getDelta(), 0.05);
      const elapsed = this.clock.elapsedTime;

      this.flowController.update(elapsed);
      this.markers.update(elapsed);
      this.dependencyArcs.update(elapsed);
      this.cameraRig.update(delta);
      this.renderer.render(this.scene, this.cameraRig.camera);
      this.emitProjectedLabels();
    };

    tick();
  }

  public dispose(): void {
    if (this.disposed) return;
    this.disposed = true;

    if (this.animationFrameId !== null) {
      window.cancelAnimationFrame(this.animationFrameId);
    }

    this.resizeObserver.disconnect();
    this.unbindEvents();
    this.cameraRig.dispose();
    this.dependencyArcs.clearArcs();

    this.scene.traverse((obj) => {
      if (obj instanceof THREE.Mesh) {
        const disposable = obj as unknown as {
          geometry: THREE.BufferGeometry;
          material: THREE.Material | THREE.Material[];
        };
        disposable.geometry.dispose();
        if (Array.isArray(disposable.material)) {
          disposable.material.forEach((mat) => {
            mat.dispose();
          });
        } else {
          disposable.material.dispose();
        }
      }
    });

    this.renderer.dispose();
    if (this.renderer.domElement.parentElement === this.container) {
      this.container.removeChild(this.renderer.domElement);
    }
  }
}
