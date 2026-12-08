import { forwardRef, useImperativeHandle, useRef } from 'react';
import type {
  ProjectedMilestoneLabel,
  ProjectedStageLabel,
} from '../types/roadmap';

export interface MilestoneLabelsHandle {
  updateLabels: (
    milestones: readonly ProjectedMilestoneLabel[],
    stages: readonly ProjectedStageLabel[],
  ) => void;
}

interface MilestoneLabelsOverlayProps {
  readonly selectedMilestoneId: string | null;
  readonly hoveredMilestoneId: string | null;
  readonly onSelectMilestone: (milestoneId: string) => void;
}

/**
 * Renders crisp DOM milestone and stage tags anchored to 3D coordinates.
 * Position updates bypass React re-renders via direct transform mutations
 * so the WebGL loop runs smoothly at native frame rate.
 */
export const MilestoneLabelsOverlay = forwardRef<
  MilestoneLabelsHandle,
  MilestoneLabelsOverlayProps
>(function MilestoneLabelsOverlay(
  { selectedMilestoneId, hoveredMilestoneId, onSelectMilestone },
  ref,
) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const buttonRefs = useRef(new Map<string, HTMLButtonElement>());
  const stageRefs = useRef(new Map<string, HTMLDivElement>());

  useImperativeHandle(
    ref,
    () => ({
      updateLabels(labels, stages) {
        const container = containerRef.current;
        if (!container) return;

        const visibleStageSet = new Set<string>();
        for (const stage of stages) {
          if (!stage.visible) continue;
          visibleStageSet.add(stage.id);
          let el = stageRefs.current.get(stage.id);

          if (!el) {
            el = document.createElement('div');
            el.className = 'scene-stage-sign';
            stageRefs.current.set(stage.id, el);
            container.appendChild(el);
          }

          if (el.textContent !== stage.label) {
            el.textContent = stage.label;
          }
          el.style.borderColor = stage.colorHex;
          el.style.color = stage.colorHex;
          el.style.display = 'inline-flex';
          el.style.transform = `translate3d(${stage.x.toFixed(1)}px, ${stage.y.toFixed(1)}px, 0) translate(-50%, -100%)`;
        }

        for (const [id, el] of stageRefs.current.entries()) {
          if (!visibleStageSet.has(id)) {
            el.style.display = 'none';
          }
        }

        const visibleSet = new Set<string>();
        for (const item of labels) {
          if (!item.visible) continue;
          visibleSet.add(item.id);
          let btn = buttonRefs.current.get(item.id);

          if (!btn) {
            btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'scene-label';
            btn.dataset['milestoneId'] = item.id;
            btn.innerHTML = `<span class="scene-label-dot"></span><span class="scene-label-code"></span><span class="scene-label-title"></span>`;
            btn.addEventListener('click', () => {
              onSelectMilestone(item.id);
            });
            buttonRefs.current.set(item.id, btn);
            container.appendChild(btn);
          }

          const dot = btn.querySelector<HTMLElement>('.scene-label-dot');
          const codeEl = btn.querySelector('.scene-label-code');
          const titleEl = btn.querySelector('.scene-label-title');

          if (dot) {
            dot.style.backgroundColor = item.phaseColor;
          }
          if (codeEl && codeEl.textContent !== item.code) {
            codeEl.textContent = item.code;
          }
          if (titleEl && titleEl.textContent !== item.title) {
            titleEl.textContent = item.title;
          }

          const isSelected = item.id === selectedMilestoneId;
          const isHovered = item.id === hoveredMilestoneId;
          btn.classList.toggle('scene-label-selected', isSelected);
          btn.classList.toggle('scene-label-hovered', isHovered);
          btn.dataset['status'] = item.status;

          const scale = item.distance > 90 ? 0.88 : 1;
          btn.style.display = 'inline-flex';
          btn.style.transform = `translate3d(${item.x.toFixed(1)}px, ${item.y.toFixed(1)}px, 0) translate(-50%, -100%) scale(${String(scale)})`;
          btn.style.zIndex = isSelected
            ? '30'
            : String(Math.max(1, Math.round(200 - item.distance)));
        }

        for (const [id, btn] of buttonRefs.current.entries()) {
          if (!visibleSet.has(id)) {
            btn.style.display = 'none';
          }
        }
      },
    }),
    [hoveredMilestoneId, onSelectMilestone, selectedMilestoneId],
  );

  return <div ref={containerRef} className="scene-labels-layer" aria-hidden="true" />;
});
