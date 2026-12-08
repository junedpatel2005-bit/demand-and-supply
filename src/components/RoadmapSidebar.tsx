import { Search, X } from 'lucide-react';
import type {
  MilestoneStatus,
  PhaseId,
  PhaseProgressSummary,
  ResolvedMilestone,
} from '../types/roadmap';
import { formatStatusLabel } from '../utils/roadmapMetrics';

interface RoadmapSidebarProps {
  readonly open: boolean;
  readonly phaseSummaries: readonly PhaseProgressSummary[];
  readonly filteredMilestones: readonly ResolvedMilestone[];
  readonly selectedMilestoneId: string | null;
  readonly phaseFilter: PhaseId | 'all';
  readonly statusFilter: MilestoneStatus | 'all';
  readonly searchQuery: string;
  readonly onPhaseFilterChange: (phaseId: PhaseId | 'all') => void;
  readonly onStatusFilterChange: (status: MilestoneStatus | 'all') => void;
  readonly onSearchQueryChange: (query: string) => void;
  readonly onSelectMilestone: (milestoneId: string) => void;
}

const STATUS_OPTIONS: ReadonlyArray<{ id: MilestoneStatus | 'all'; label: string }> = [
  { id: 'all', label: 'All' },
  { id: 'completed', label: 'Done' },
  { id: 'in_progress', label: 'Working on it' },
  { id: 'planned', label: 'Up next' },
];

export function RoadmapSidebar({
  open,
  phaseSummaries,
  filteredMilestones,
  selectedMilestoneId,
  phaseFilter,
  statusFilter,
  searchQuery,
  onPhaseFilterChange,
  onStatusFilterChange,
  onSearchQueryChange,
  onSelectMilestone,
}: RoadmapSidebarProps) {
  if (!open) return null;

  return (
    <aside className="sidebar" aria-label="Roadmap phases and milestones">
      <div className="sidebar-controls">
        <div className="search-box">
          <Search size={16} strokeWidth={1.5} className="search-icon" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              onSearchQueryChange(e.target.value);
            }}
            placeholder="Search steps"
            aria-label="Search roadmap milestones"
          />
          {searchQuery && (
            <button
              type="button"
              className="clear-search"
              onClick={() => {
                onSearchQueryChange('');
              }}
              aria-label="Clear search"
            >
              <X size={16} strokeWidth={1.5} />
            </button>
          )}
        </div>

        <div className="filter-chips" role="group" aria-label="Filter by status">
          {STATUS_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              className={`chip ${statusFilter === opt.id ? 'chip-active' : ''}`}
              onClick={() => {
                onStatusFilterChange(opt.id);
              }}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="phase-filter-strip">
        <button
          type="button"
          className={`phase-pill ${phaseFilter === 'all' ? 'phase-pill-active' : ''}`}
          onClick={() => {
            onPhaseFilterChange('all');
          }}
        >
          All stages
        </button>
        {phaseSummaries.map(({ phase, completed, total }) => (
          <button
            key={phase.id}
            type="button"
            className={`phase-pill ${phaseFilter === phase.id ? 'phase-pill-active' : ''}`}
            onClick={() => {
              onPhaseFilterChange(phaseFilter === phase.id ? 'all' : phase.id);
            }}
          >
            <span
              className="phase-dot"
              style={{ backgroundColor: phase.colorHex }}
              aria-hidden="true"
            />
            <span>
              S{phase.index} {phase.shortLabel}
            </span>
            <span className="phase-count">
              {completed}/{total}
            </span>
          </button>
        ))}
      </div>

      <div className="milestone-list">
        {filteredMilestones.length === 0 ? (
          <div className="empty-list">
            <p>No steps match your current filter</p>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => {
                onPhaseFilterChange('all');
                onStatusFilterChange('all');
                onSearchQueryChange('');
              }}
            >
              Clear filters
            </button>
          </div>
        ) : (
          filteredMilestones.map((milestone) => {
            const isSelected = milestone.id === selectedMilestoneId;
            const doneTasks = milestone.deliverablesState.filter((d) => d.done).length;
            return (
              <button
                key={milestone.id}
                type="button"
                className={`milestone-card ${isSelected ? 'milestone-card-selected' : ''}`}
                onClick={() => {
                  onSelectMilestone(milestone.id);
                }}
              >
                <div className="milestone-card-top">
                  <span className="milestone-code">{milestone.code}</span>
                  <span className={`status-badge status-${milestone.status}`}>
                    {formatStatusLabel(milestone.status)}
                  </span>
                </div>
                <div className="milestone-card-title">{milestone.title}</div>
                <div className="milestone-card-meta">
                  <span>{milestone.timeframe}</span>
                  <span>
                    {doneTasks}/{milestone.deliverablesState.length} tasks
                  </span>
                </div>
              </button>
            );
          })
        )}
      </div>
    </aside>
  );
}
