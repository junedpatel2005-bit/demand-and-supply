import {
  ArrowLeftRight,
  BookOpen,
  Compass,
  PanelLeftClose,
  PanelLeftOpen,
  Pause,
  Play,
  RotateCcw,
  Volume2,
  VolumeX,
} from 'lucide-react';

interface HeaderBarProps {
  readonly sidebarOpen: boolean;
  readonly tourPlaying: boolean;
  readonly guideOpen: boolean;
  readonly voiceEnabled: boolean;
  readonly speechSupported: boolean;
  readonly onToggleSidebar: () => void;
  readonly onToggleTour: () => void;
  readonly onToggleGuide: () => void;
  readonly onToggleVoice: () => void;
  readonly onOverviewClick: () => void;
  readonly onResetProgress: () => void;
  readonly completion: {
    readonly completed: number;
    readonly inProgress: number;
    readonly total: number;
    readonly percent: number;
  };
}

export function HeaderBar({
  sidebarOpen,
  tourPlaying,
  guideOpen,
  voiceEnabled,
  speechSupported,
  onToggleSidebar,
  onToggleTour,
  onToggleGuide,
  onToggleVoice,
  onOverviewClick,
  onResetProgress,
  completion,
}: HeaderBarProps) {
  return (
    <header className="header-bar">
      <div className="header-left">
        <button
          type="button"
          className="icon-btn"
          onClick={onToggleSidebar}
          aria-label={sidebarOpen ? 'Collapse roadmap sidebar' : 'Expand roadmap sidebar'}
          title={sidebarOpen ? 'Hide sidebar' : 'Show sidebar'}
        >
          {sidebarOpen ? (
            <PanelLeftClose size={16} strokeWidth={1.5} />
          ) : (
            <PanelLeftOpen size={16} strokeWidth={1.5} />
          )}
        </button>

        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            <ArrowLeftRight size={16} strokeWidth={1.5} />
          </span>
          <div>
            <h1 className="brand-title">Demand &amp; Supply</h1>
            <p className="brand-subtitle">3D website build map</p>
          </div>
        </div>
      </div>

      <div className="header-center">
        <div className="progress-pill" aria-label="Overall roadmap completion">
          <div className="progress-meta">
            <span className="mono-label">
              {completion.completed} of {completion.total} done
            </span>
            <span className="progress-percent">{completion.percent}%</span>
          </div>
          <div className="progress-track">
            <div
              className="progress-fill"
              style={{ width: `${String(completion.percent)}%` }}
            />
          </div>
        </div>

        <div className="lane-legend" aria-label="3D road lane legend">
          <span className="legend-item">
            <span className="legend-dot legend-supply" />
            Supply (sellers)
          </span>
          <span className="legend-item">
            <span className="legend-dot legend-demand" />
            Demand (buyers)
          </span>
        </div>
      </div>

      <div className="header-actions">
        {speechSupported && (
          <button
            type="button"
            className={`btn-secondary ${voiceEnabled ? 'btn-tour-active' : ''}`}
            onClick={onToggleVoice}
            aria-label={voiceEnabled ? 'Mute voice narration' : 'Enable voice narration'}
            title={voiceEnabled ? 'Voice narration on' : 'Voice narration muted'}
          >
            {voiceEnabled ? (
              <Volume2 size={16} strokeWidth={1.5} />
            ) : (
              <VolumeX size={16} strokeWidth={1.5} />
            )}
            <span>{voiceEnabled ? 'Voice on' : 'Muted'}</span>
          </button>
        )}

        <button
          type="button"
          className={`btn-secondary ${guideOpen ? 'btn-tour-active' : ''}`}
          onClick={onToggleGuide}
          title="Explain how the Demand & Supply 3D roadmap works"
        >
          <BookOpen size={16} strokeWidth={1.5} />
          <span>Guide</span>
        </button>

        <button
          type="button"
          className={`btn-secondary ${tourPlaying ? 'btn-tour-active' : ''}`}
          onClick={onToggleTour}
          title={tourPlaying ? 'Pause 3D road tour' : 'Auto-fly through all 12 steps'}
        >
          {tourPlaying ? (
            <Pause size={16} strokeWidth={1.5} />
          ) : (
            <Play size={16} strokeWidth={1.5} />
          )}
          <span>{tourPlaying ? 'Pause tour' : 'Play tour'}</span>
        </button>

        <button
          type="button"
          className="btn-secondary"
          onClick={onOverviewClick}
          title="Reset camera to full 3D view (Esc)"
        >
          <Compass size={16} strokeWidth={1.5} />
          <span>Full view</span>
        </button>

        <button
          type="button"
          className="btn-ghost"
          onClick={onResetProgress}
          title="Restore default step statuses"
        >
          <RotateCcw size={16} strokeWidth={1.5} />
          <span>Reset</span>
        </button>
      </div>
    </header>
  );
}
