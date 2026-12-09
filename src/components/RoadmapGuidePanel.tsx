import { BookOpen, Layers, Play, Route, Volume2, VolumeX, X } from 'lucide-react';
import type { PhaseProgressSummary, ResolvedMilestone } from '../types/roadmap';

interface RoadmapGuidePanelProps {
  readonly open: boolean;
  readonly phaseSummaries: readonly PhaseProgressSummary[];
  readonly milestones: readonly ResolvedMilestone[];
  readonly speechSupported: boolean;
  readonly isSpeaking: boolean;
  readonly onClose: () => void;
  readonly onStartTour: () => void;
  readonly onSpeakGuide: () => void;
  readonly onSelectMilestone: (milestoneId: string) => void;
}

/**
 * Plain-English guide explaining what the Demand & Supply website is,
 * how to read the 3D road, and an interactive overview of all 5 stages.
 */
export function RoadmapGuidePanel({
  open,
  phaseSummaries,
  milestones,
  speechSupported,
  isSpeaking,
  onClose,
  onStartTour,
  onSpeakGuide,
  onSelectMilestone,
}: RoadmapGuidePanelProps) {
  if (!open) return null;

  return (
    <aside className="inspector" aria-label="How this 3D roadmap works">
      <div className="inspector-header">
        <div className="inspector-badges">
          <BookOpen size={16} strokeWidth={1.5} className="callout-icon" />
          <span className="guide-heading">How this map works</span>
        </div>

        <button
          type="button"
          className="icon-btn"
          onClick={onClose}
          aria-label="Close guide"
          title="Close guide"
        >
          <X size={16} strokeWidth={1.5} />
        </button>
      </div>

      <div className="inspector-body">
        <div className="guide-intro">
          <h2 className="inspector-title">Demand &amp; Supply Website Plan</h2>
          <p className="inspector-summary">
            This 3D road shows the complete 22-week plan to build a marketplace
            website where verified sellers share live stock and prices, and buyers
            search, request quotes, and get matched automatically.
          </p>
          <div className="guide-actions-row">
            <button type="button" className="btn-primary guide-cta" onClick={onStartTour}>
              <Play size={16} strokeWidth={1.5} />
              Start guided tour
            </button>
            {speechSupported && (
              <button
                type="button"
                className="btn-secondary"
                onClick={onSpeakGuide}
                aria-label={isSpeaking ? 'Stop overview voice' : 'Listen to overview'}
              >
                {isSpeaking ? (
                  <VolumeX size={16} strokeWidth={1.5} />
                ) : (
                  <Volume2 size={16} strokeWidth={1.5} />
                )}
                <span>{isSpeaking ? 'Stop' : 'Listen'}</span>
              </button>
            )}
          </div>
        </div>

        <section className="inspector-section">
          <h3 className="section-heading">
            <Route size={16} strokeWidth={1.5} /> How to read the 3D road
          </h3>
          <ul className="guide-legend-list">
            <li>
              <span className="legend-dot legend-supply" />
              <span>
                <strong>Green lane &amp; warehouses (left):</strong> Seller supply,
                inventory uploads, and stock moving into the market.
              </span>
            </li>
            <li>
              <span className="legend-dot legend-demand" />
              <span>
                <strong>Amber lane &amp; towers (right):</strong> Buyer searches,
                quote requests, and demand signals.
              </span>
            </li>
            <li>
              <span className="legend-dot legend-planned" />
              <span>
                <strong>Checkpoints (M-01 to M-12):</strong> Click any beacon in 3D
                to open full details, workflow, and checklist.
              </span>
            </li>
          </ul>
        </section>

        <section className="inspector-section">
          <h3 className="section-heading">
            <Layers size={16} strokeWidth={1.5} /> All 5 build stages
          </h3>
          <div className="guide-stages-list">
            {phaseSummaries.map(({ phase, completed, total }) => {
              const firstStep = milestones.find((m) => m.phaseId === phase.id);
              return (
                <button
                  key={phase.id}
                  type="button"
                  className="guide-stage-card"
                  onClick={() => {
                    if (firstStep) onSelectMilestone(firstStep.id);
                  }}
                >
                  <div className="guide-stage-top">
                    <span className="guide-stage-name">
                      <span
                        className="phase-dot"
                        style={{ backgroundColor: phase.colorHex }}
                        aria-hidden="true"
                      />
                      Stage {phase.index}: {phase.name}
                    </span>
                    <span className="phase-count">
                      {completed}/{total}
                    </span>
                  </div>
                  <p className="guide-stage-desc">{phase.description}</p>
                  <span className="guide-stage-time">{phase.quarterRange}</span>
                </button>
              );
            })}
          </div>
        </section>
      </div>
    </aside>
  );
}
