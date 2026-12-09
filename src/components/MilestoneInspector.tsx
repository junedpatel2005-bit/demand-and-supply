import {
  AlertCircle,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Circle,
  GitBranch,
  Layers,
  Lightbulb,
  ListOrdered,
  Plus,
  StickyNote,
  Target,
  Trash2,
  UserCheck,
  Users,
  Volume2,
  VolumeX,
  Wrench,
  X,
} from 'lucide-react';
import { useState } from 'react';
import { PHASE_MAP } from '../data/roadmapData';
import type { MilestoneStatus, ResolvedMilestone } from '../types/roadmap';
import { formatStatusLabel } from '../utils/roadmapMetrics';

interface MilestoneInspectorProps {
  readonly milestone: ResolvedMilestone | null;
  readonly allMilestones: readonly ResolvedMilestone[];
  readonly tourPlaying: boolean;
  readonly speechSupported: boolean;
  readonly isSpeaking: boolean;
  readonly onClose: () => void;
  readonly onStep: (direction: -1 | 1) => void;
  readonly onSpeakMilestone: (milestone: ResolvedMilestone) => void;
  readonly onSelectMilestone: (milestoneId: string) => void;
  readonly onStatusChange: (milestoneId: string, status: MilestoneStatus) => void;
  readonly onToggleDeliverable: (
    milestoneId: string,
    deliverableId: string,
    isCustom: boolean,
    currentDone: boolean,
  ) => void;
  readonly onAddCustomTask: (milestoneId: string, label: string) => void;
  readonly onRemoveCustomTask: (milestoneId: string, taskId: string) => void;
  readonly onUpdateNote: (milestoneId: string, note: string) => void;
}

const STATUS_CHOICES: readonly MilestoneStatus[] = [
  'planned',
  'in_progress',
  'completed',
];

export function MilestoneInspector({
  milestone,
  allMilestones,
  tourPlaying,
  speechSupported,
  isSpeaking,
  onClose,
  onStep,
  onSpeakMilestone,
  onSelectMilestone,
  onStatusChange,
  onToggleDeliverable,
  onAddCustomTask,
  onRemoveCustomTask,
  onUpdateNote,
}: MilestoneInspectorProps) {
  const [newTaskText, setNewTaskText] = useState('');

  if (!milestone) return null;

  const phase = PHASE_MAP.get(milestone.phaseId);
  const stepNumber = allMilestones.findIndex((m) => m.id === milestone.id) + 1;
  const completedTasks = milestone.deliverablesState.filter((d) => d.done).length;
  const milestoneById = new Map(allMilestones.map((m) => [m.id, m]));

  const handleAddTaskSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!newTaskText.trim()) return;
    onAddCustomTask(milestone.id, newTaskText);
    setNewTaskText('');
  };

  return (
    <aside className="inspector" aria-label={`Details for ${milestone.title}`}>
      <div className="inspector-header">
        <div className="inspector-badges">
          <span className="milestone-code">{milestone.code}</span>
          {phase && (
            <span className="phase-tag">
              <span
                className="phase-dot"
                style={{ backgroundColor: phase.colorHex }}
                aria-hidden="true"
              />
              {phase.shortLabel}
            </span>
          )}
        </div>

        <div className="inspector-nav">
          {speechSupported && (
            <button
              type="button"
              className={`icon-btn ${isSpeaking ? 'btn-tour-active' : ''}`}
              onClick={() => {
                onSpeakMilestone(milestone);
              }}
              aria-label={isSpeaking ? 'Stop reading step' : 'Listen to this step'}
              title={isSpeaking ? 'Stop voice' : 'Listen to this step'}
            >
              {isSpeaking ? (
                <VolumeX size={16} strokeWidth={1.5} />
              ) : (
                <Volume2 size={16} strokeWidth={1.5} />
              )}
            </button>
          )}
          <button
            type="button"
            className="icon-btn"
            onClick={() => {
              onStep(-1);
            }}
            aria-label="Previous step"
            title="Previous step"
          >
            <ChevronLeft size={16} strokeWidth={1.5} />
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={() => {
              onStep(1);
            }}
            aria-label="Next step"
            title="Next step"
          >
            <ChevronRight size={16} strokeWidth={1.5} />
          </button>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close inspector"
            title="Close"
          >
            <X size={16} strokeWidth={1.5} />
          </button>
        </div>
      </div>

      <div className="inspector-body">
        {tourPlaying && (
          <div className="tour-banner" role="status">
            <span className="tour-pulse-dot" aria-hidden="true" />
            <span>
              Auto-playing step {stepNumber} of {allMilestones.length}
            </span>
          </div>
        )}
        <h2 className="inspector-title">{milestone.title}</h2>
        <p className="inspector-summary">{milestone.summary}</p>

        <div className="why-box">
          <span className="why-label">Why this step matters</span>
          <p>{milestone.whyItMatters}</p>
        </div>

        <section className="inspector-section">
          <h3 className="section-heading">
            <ListOrdered size={16} strokeWidth={1.5} /> How it works
          </h3>
          <ol className="how-list">
            {milestone.howItWorks.map((stepText) => (
              <li key={stepText}>{stepText}</li>
            ))}
          </ol>
        </section>

        <section className="inspector-section">
          <h3 className="section-heading">
            <Layers size={16} strokeWidth={1.5} /> What is included
          </h3>
          <ul className="includes-list">
            {milestone.includes.map((part) => (
              <li key={part}>{part}</li>
            ))}
          </ul>
        </section>

        <div className="example-box">
          <Lightbulb size={16} strokeWidth={1.5} className="callout-icon" />
          <p>{milestone.example}</p>
        </div>

        <div className="inspector-meta-grid">
          <div className="meta-box">
            <span className="meta-label">Timeline</span>
            <span className="meta-value">{milestone.timeframe}</span>
          </div>
          <div className="meta-box">
            <span className="meta-label">
              <Users size={16} strokeWidth={1.5} /> Team
            </span>
            <span className="meta-value">{milestone.ownerTeam}</span>
          </div>
        </div>

        <section className="inspector-section">
          <h3 className="section-heading">
            <UserCheck size={16} strokeWidth={1.5} /> Who uses it
          </h3>
          <div className="tools-row">
            {milestone.whoUsesIt.map((role) => (
              <span key={role} className="tool-tag">
                {role}
              </span>
            ))}
          </div>
        </section>

        <section className="inspector-section">
          <h3 className="section-heading">Status</h3>
          <div className="status-segmented" role="group" aria-label="Step status">
            {STATUS_CHOICES.map((status) => (
              <button
                key={status}
                type="button"
                className={`status-seg-btn ${
                  milestone.status === status ? `status-seg-active status-${status}` : ''
                }`}
                onClick={() => {
                  onStatusChange(milestone.id, status);
                }}
              >
                {formatStatusLabel(status)}
              </button>
            ))}
          </div>
        </section>

        <section className="inspector-section">
          <h3 className="section-heading">
            <Wrench size={16} strokeWidth={1.5} /> Tools needed
          </h3>
          <div className="tools-row">
            {milestone.tools.map((tool) => (
              <span key={tool} className="tool-tag">
                {tool}
              </span>
            ))}
          </div>
        </section>

        <section className="inspector-section">
          <div className="section-heading-row">
            <h3 className="section-heading">Checklist</h3>
            <span className="mono-label">
              {completedTasks} of {milestone.deliverablesState.length}
            </span>
          </div>
          <ul className="deliverables-list">
            {milestone.deliverablesState.map((item) => (
              <li key={item.id} className="deliverable-item-wrap">
                <button
                  type="button"
                  className={`deliverable-row ${item.done ? 'deliverable-done' : ''}`}
                  onClick={() => {
                    onToggleDeliverable(
                      milestone.id,
                      item.id,
                      item.isCustom,
                      item.done,
                    );
                  }}
                >
                  {item.done ? (
                    <CheckCircle2
                      size={16}
                      strokeWidth={1.5}
                      className="deliverable-check"
                    />
                  ) : (
                    <Circle
                      size={16}
                      strokeWidth={1.5}
                      className="deliverable-uncheck"
                    />
                  )}
                  <span>{item.label}</span>
                </button>
                {item.isCustom && (
                  <button
                    type="button"
                    className="delete-task-btn"
                    onClick={() => {
                      onRemoveCustomTask(milestone.id, item.id);
                    }}
                    aria-label={`Remove task ${item.label}`}
                    title="Remove custom task"
                  >
                    <Trash2 size={16} strokeWidth={1.5} />
                  </button>
                )}
              </li>
            ))}
          </ul>

          <form className="add-task-form" onSubmit={handleAddTaskSubmit}>
            <input
              type="text"
              value={newTaskText}
              onChange={(e) => {
                setNewTaskText(e.target.value);
              }}
              placeholder="New task"
              aria-label="Add custom task"
              maxLength={160}
            />
            <button
              type="submit"
              className="btn-secondary add-task-btn"
              disabled={!newTaskText.trim()}
            >
              <Plus size={16} strokeWidth={1.5} />
              Add
            </button>
          </form>
        </section>

        <section className="inspector-section">
          <h3 className="section-heading">
            <Target size={16} strokeWidth={1.5} /> Goals
          </h3>
          <ul className="metrics-list">
            {milestone.successMetrics.map((metric) => (
              <li key={metric}>{metric}</li>
            ))}
          </ul>
        </section>

        <div className="risk-box">
          <AlertCircle size={16} strokeWidth={1.5} className="callout-icon" />
          <div>
            <span className="risk-label">Watch out for</span>
            <p>{milestone.riskTip}</p>
          </div>
        </div>

        <section className="inspector-section">
          <h3 className="section-heading">
            <StickyNote size={16} strokeWidth={1.5} /> Your notes
          </h3>
          <textarea
            className="notes-textarea"
            rows={3}
            value={milestone.userNote}
            onChange={(e) => {
              onUpdateNote(milestone.id, e.target.value);
            }}
            placeholder="Add a note"
            aria-label="Your notes for this step"
            maxLength={2000}
          />
        </section>

        {milestone.dependencies.length > 0 && (
          <section className="inspector-section">
            <h3 className="section-heading">
              <GitBranch size={16} strokeWidth={1.5} /> Needs these first
            </h3>
            <div className="dependency-list">
              {milestone.dependencies.map((depId) => {
                const dep = milestoneById.get(depId);
                if (!dep) return null;
                return (
                  <button
                    key={dep.id}
                    type="button"
                    className="dependency-chip"
                    onClick={() => {
                      onSelectMilestone(dep.id);
                    }}
                  >
                    <span className="milestone-code">{dep.code}</span>
                    <span>{dep.title}</span>
                  </button>
                );
              })}
            </div>
          </section>
        )}
      </div>
    </aside>
  );
}
