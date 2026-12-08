import { Pause, Play } from 'lucide-react';
import { PHASE_MAP } from '../data/roadmapData';
import type { ResolvedMilestone } from '../types/roadmap';

interface BottomTimelineProps {
  readonly milestones: readonly ResolvedMilestone[];
  readonly selectedMilestoneId: string | null;
  readonly visibleMilestoneIds: ReadonlySet<string> | null;
  readonly tourPlaying: boolean;
  readonly onToggleTour: () => void;
  readonly onSelectMilestone: (milestoneId: string) => void;
}

export function BottomTimeline({
  milestones,
  selectedMilestoneId,
  visibleMilestoneIds,
  tourPlaying,
  onToggleTour,
  onSelectMilestone,
}: BottomTimelineProps) {
  return (
    <nav className="bottom-timeline" aria-label="Quick milestone timeline">
      <button
        type="button"
        className={`timeline-play-btn ${tourPlaying ? 'timeline-play-active' : ''}`}
        onClick={onToggleTour}
        aria-label={tourPlaying ? 'Pause auto tour' : 'Play all steps 1 by 1'}
        title={tourPlaying ? 'Pause auto play' : 'Auto run all steps 1 by 1 with details'}
      >
        {tourPlaying ? (
          <Pause size={16} strokeWidth={1.5} />
        ) : (
          <Play size={16} strokeWidth={1.5} />
        )}
        <span>{tourPlaying ? 'Pause' : 'Play'}</span>
      </button>

      <div className="timeline-track">
        {milestones.map((milestone) => {
          const phase = PHASE_MAP.get(milestone.phaseId);
          const isSelected = milestone.id === selectedMilestoneId;
          const isDimmed =
            visibleMilestoneIds !== null && !visibleMilestoneIds.has(milestone.id);

          return (
            <button
              key={milestone.id}
              type="button"
              className={`timeline-node ${isSelected ? 'timeline-node-active' : ''} ${
                isDimmed ? 'timeline-node-dimmed' : ''
              }`}
              onClick={() => {
                onSelectMilestone(milestone.id);
              }}
              style={{
                borderBottomColor: phase?.colorHex ?? '#38bdf8',
              }}
              title={`${milestone.code}: ${milestone.title}`}
            >
              <span className={`timeline-dot status-dot-${milestone.status}`} />
              <span className="timeline-code">{milestone.code}</span>
            </button>
          );
        })}
      </div>

      <div className="controls-hint">
        <span>Drag rotate</span>
        <span>Scroll zoom</span>
        <span>
          <kbd className="keycap">←</kbd> <kbd className="keycap">→</kbd> step
        </span>
        <span>
          <kbd className="keycap">Esc</kbd> full view
        </span>
      </div>
    </nav>
  );
}
