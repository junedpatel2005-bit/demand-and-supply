import { useCallback, useEffect, useRef } from 'react';
import { BottomTimeline } from './components/BottomTimeline';
import { ErrorBoundary } from './components/ErrorBoundary';
import { HeaderBar } from './components/HeaderBar';
import { ImpactStatsCard } from './components/ImpactStatsCard';
import { MilestoneInspector } from './components/MilestoneInspector';
import { RoadmapCanvas } from './components/RoadmapCanvas';
import { RoadmapSidebar } from './components/RoadmapSidebar';
import type { RoadmapScene } from './engine/RoadmapScene';
import { useRoadmapState } from './hooks/useRoadmapState';

function RoadmapAppContent() {
  const sceneRef = useRef<RoadmapScene | null>(null);
  const {
    milestones,
    filteredMilestones,
    visibleMilestoneIds,
    selectedMilestone,
    selectedMilestoneId,
    setSelectedMilestoneId,
    hoveredMilestoneId,
    setHoveredMilestoneId,
    phaseFilter,
    setPhaseFilter,
    statusFilter,
    setStatusFilter,
    searchQuery,
    setSearchQuery,
    sidebarOpen,
    setSidebarOpen,
    tourPlaying,
    toggleTour,
    stopTour,
    overallCompletion,
    phaseSummaries,
    marketplaceImpact,
    updateMilestoneStatus,
    toggleDeliverable,
    addCustomTask,
    removeCustomTask,
    updateMilestoneNote,
    resetProgress,
    stepMilestone,
  } = useRoadmapState();

  const handleSelectMilestone = useCallback(
    (id: string | null) => {
      stopTour();
      setSelectedMilestoneId(id);
    },
    [setSelectedMilestoneId, stopTour],
  );

  const handleOverview = useCallback(() => {
    stopTour();
    setSelectedMilestoneId(null);
    sceneRef.current?.flyToOverview();
  }, [setSelectedMilestoneId, stopTour]);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target;
      if (
        target instanceof HTMLInputElement ||
        target instanceof HTMLTextAreaElement
      ) {
        if (event.key === 'Escape') {
          target.blur();
        }
        return;
      }

      if (event.key === 'ArrowRight') {
        event.preventDefault();
        stepMilestone(1);
      } else if (event.key === 'ArrowLeft') {
        event.preventDefault();
        stepMilestone(-1);
      } else if (event.key === 'Escape') {
        handleOverview();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [handleOverview, stepMilestone]);

  return (
    <div className="app-shell">
      <HeaderBar
        sidebarOpen={sidebarOpen}
        tourPlaying={tourPlaying}
        onToggleSidebar={() => {
          setSidebarOpen((prev) => !prev);
        }}
        onToggleTour={toggleTour}
        onOverviewClick={handleOverview}
        onResetProgress={resetProgress}
        completion={overallCompletion}
      />

      <main className="workspace-main">
        <RoadmapSidebar
          open={sidebarOpen}
          phaseSummaries={phaseSummaries}
          filteredMilestones={filteredMilestones}
          selectedMilestoneId={selectedMilestoneId}
          phaseFilter={phaseFilter}
          statusFilter={statusFilter}
          searchQuery={searchQuery}
          onPhaseFilterChange={setPhaseFilter}
          onStatusFilterChange={setStatusFilter}
          onSearchQueryChange={setSearchQuery}
          onSelectMilestone={(id) => {
            handleSelectMilestone(id);
          }}
        />

        <div className="stage-area">
          <RoadmapCanvas
            milestones={milestones}
            selectedMilestoneId={selectedMilestoneId}
            hoveredMilestoneId={hoveredMilestoneId}
            visibleMilestoneIds={visibleMilestoneIds}
            onSelectMilestone={handleSelectMilestone}
            onHoverMilestone={setHoveredMilestoneId}
            sceneRef={sceneRef}
          />

          <ImpactStatsCard stats={marketplaceImpact} />

          <MilestoneInspector
            milestone={selectedMilestone}
            allMilestones={milestones}
            tourPlaying={tourPlaying}
            onClose={() => {
              handleSelectMilestone(null);
            }}
            onStep={stepMilestone}
            onSelectMilestone={(id) => {
              handleSelectMilestone(id);
            }}
            onStatusChange={updateMilestoneStatus}
            onToggleDeliverable={toggleDeliverable}
            onAddCustomTask={addCustomTask}
            onRemoveCustomTask={removeCustomTask}
            onUpdateNote={updateMilestoneNote}
          />

          <BottomTimeline
            milestones={milestones}
            selectedMilestoneId={selectedMilestoneId}
            visibleMilestoneIds={visibleMilestoneIds}
            tourPlaying={tourPlaying}
            onToggleTour={toggleTour}
            onSelectMilestone={(id) => {
              handleSelectMilestone(id);
            }}
          />
        </div>
      </main>
    </div>
  );
}

export function App() {
  return (
    <ErrorBoundary>
      <RoadmapAppContent />
    </ErrorBoundary>
  );
}

export default App;
