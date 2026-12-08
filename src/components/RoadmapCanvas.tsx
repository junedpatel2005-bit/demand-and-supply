import { useEffect, useRef, useState } from 'react';
import { PHASE_MAP } from '../data/roadmapData';
import { RoadmapScene } from '../engine/RoadmapScene';
import type {
  ProjectedMilestoneLabel,
  ProjectedStageLabel,
  ResolvedMilestone,
} from '../types/roadmap';
import {
  MilestoneLabelsOverlay,
  type MilestoneLabelsHandle,
} from './MilestoneLabelsOverlay';

interface RoadmapCanvasProps {
  readonly milestones: readonly ResolvedMilestone[];
  readonly selectedMilestoneId: string | null;
  readonly hoveredMilestoneId: string | null;
  readonly visibleMilestoneIds: ReadonlySet<string> | null;
  readonly onSelectMilestone: (milestoneId: string | null) => void;
  readonly onHoverMilestone: (milestoneId: string | null) => void;
  readonly sceneRef: React.MutableRefObject<RoadmapScene | null>;
}

function isWebGLSupported(): boolean {
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      typeof window.WebGLRenderingContext === 'function' &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl')),
    );
  } catch {
    return false;
  }
}

export function RoadmapCanvas({
  milestones,
  selectedMilestoneId,
  hoveredMilestoneId,
  visibleMilestoneIds,
  onSelectMilestone,
  onHoverMilestone,
  sceneRef,
}: RoadmapCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const labelsRef = useRef<MilestoneLabelsHandle | null>(null);
  const [webglError, setWebglError] = useState<string | null>(null);

  const selectCallbackRef = useRef(onSelectMilestone);
  selectCallbackRef.current = onSelectMilestone;
  const hoverCallbackRef = useRef(onHoverMilestone);
  hoverCallbackRef.current = onHoverMilestone;

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    if (!isWebGLSupported()) {
      setWebglError(
        'WebGL is unavailable in this browser/environment. Please enable hardware acceleration or use a WebGL-capable browser.',
      );
      return;
    }

    const phases = Array.from(PHASE_MAP.values());
    let scene: RoadmapScene | null = null;

    try {
      scene = new RoadmapScene(container, phases, milestones, {
        onSelectMilestone: (id) => {
          selectCallbackRef.current(id);
        },
        onHoverMilestone: (id) => {
          hoverCallbackRef.current(id);
        },
        onProjectedLabels: (
          labels: readonly ProjectedMilestoneLabel[],
          stages: readonly ProjectedStageLabel[],
        ) => {
          labelsRef.current?.updateLabels(labels, stages);
        },
      });
      sceneRef.current = scene;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Failed to initialize 3D WebGL scene.';
      setWebglError(message);
    }

    return () => {
      scene?.dispose();
      sceneRef.current = null;
    };
    // Initialize WebGL scene once on mount; incremental state updates happen via dedicated effects below.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    sceneRef.current?.updateMilestones(milestones);
  }, [milestones, sceneRef]);

  useEffect(() => {
    sceneRef.current?.setSelectedMilestone(selectedMilestoneId, true);
  }, [selectedMilestoneId, sceneRef]);

  useEffect(() => {
    sceneRef.current?.setVisibleMilestoneIds(visibleMilestoneIds);
  }, [visibleMilestoneIds, sceneRef]);

  if (webglError) {
    return (
      <div className="webgl-fallback" role="alert">
        <h2>3D Viewport Unavailable</h2>
        <p>{webglError}</p>
        <p className="webgl-fallback-hint">
          You can still browse and update every milestone from the sidebar and timeline.
        </p>
      </div>
    );
  }

  return (
    <div className="canvas-viewport">
      <div
        ref={containerRef}
        className="webgl-container"
        aria-label="Interactive 3D Demand and Supply roadmap canvas"
      />
      <MilestoneLabelsOverlay
        ref={labelsRef}
        selectedMilestoneId={selectedMilestoneId}
        hoveredMilestoneId={hoveredMilestoneId}
        onSelectMilestone={(id) => {
          onSelectMilestone(id);
        }}
      />
    </div>
  );
}
