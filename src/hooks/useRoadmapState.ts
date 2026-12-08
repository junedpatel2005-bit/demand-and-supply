import { useCallback, useEffect, useMemo, useState } from 'react';
import { ROADMAP_MILESTONES, ROADMAP_PHASES } from '../data/roadmapData';
import type {
  MilestoneStatus,
  PersistedProgressState,
  PhaseId,
  ResolvedMilestone,
} from '../types/roadmap';
import {
  computeMarketplaceImpact,
  computeOverallCompletion,
  computePhaseSummaries,
  filterMilestones,
  resolveMilestones,
} from '../utils/roadmapMetrics';
import {
  clearPersistedProgress,
  EMPTY_PROGRESS_STATE,
  loadPersistedProgress,
  savePersistedProgress,
} from '../utils/storage';

const TOUR_INTERVAL_MS = 3500;

export function useRoadmapState() {
  const [progress, setProgress] = useState<PersistedProgressState>(() =>
    loadPersistedProgress(),
  );
  const [selectedMilestoneId, setSelectedMilestoneId] = useState<string | null>(null);
  const [hoveredMilestoneId, setHoveredMilestoneId] = useState<string | null>(null);
  const [phaseFilter, setPhaseFilter] = useState<PhaseId | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<MilestoneStatus | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [tourPlaying, setTourPlaying] = useState(false);

  useEffect(() => {
    savePersistedProgress(progress);
  }, [progress]);

  const milestones: readonly ResolvedMilestone[] = useMemo(
    () => resolveMilestones(ROADMAP_MILESTONES, progress),
    [progress],
  );

  const filteredMilestones = useMemo(
    () =>
      filterMilestones(milestones, {
        phaseFilter,
        statusFilter,
        query: searchQuery,
      }),
    [milestones, phaseFilter, statusFilter, searchQuery],
  );

  const visibleMilestoneIds = useMemo(() => {
    const isFiltering =
      phaseFilter !== 'all' || statusFilter !== 'all' || searchQuery.trim() !== '';
    if (!isFiltering) return null;
    return new Set(filteredMilestones.map((m) => m.id));
  }, [filteredMilestones, phaseFilter, statusFilter, searchQuery]);

  const selectedMilestone = useMemo(
    () => milestones.find((m) => m.id === selectedMilestoneId) ?? null,
    [milestones, selectedMilestoneId],
  );

  const overallCompletion = useMemo(
    () => computeOverallCompletion(milestones),
    [milestones],
  );

  const phaseSummaries = useMemo(
    () => computePhaseSummaries(ROADMAP_PHASES, milestones),
    [milestones],
  );

  const marketplaceImpact = useMemo(
    () => computeMarketplaceImpact(milestones),
    [milestones],
  );

  const stopTour = useCallback(() => {
    setTourPlaying(false);
  }, []);

  const toggleTour = useCallback(() => {
    const pool = filteredMilestones.length > 0 ? filteredMilestones : milestones;
    if (tourPlaying) {
      setTourPlaying(false);
      return;
    }

    const currentIdx = pool.findIndex((m) => m.id === selectedMilestoneId);
    const isAtEnd = currentIdx !== -1 && currentIdx >= pool.length - 1;
    if (currentIdx === -1 || isAtEnd) {
      const first = pool[0];
      if (first) setSelectedMilestoneId(first.id);
    }
    setTourPlaying(true);
  }, [filteredMilestones, milestones, selectedMilestoneId, tourPlaying]);

  useEffect(() => {
    if (!tourPlaying) return;
    const pool = filteredMilestones.length > 0 ? filteredMilestones : milestones;
    const currentIdx = pool.findIndex((m) => m.id === selectedMilestoneId);
    const nextItem = currentIdx === -1 ? pool[0] : pool[currentIdx + 1];

    const timer = window.setTimeout(() => {
      if (!nextItem) {
        setTourPlaying(false);
        return;
      }
      setSelectedMilestoneId(nextItem.id);
    }, TOUR_INTERVAL_MS);

    return () => {
      window.clearTimeout(timer);
    };
  }, [filteredMilestones, milestones, selectedMilestoneId, tourPlaying]);

  const updateMilestoneStatus = useCallback(
    (milestoneId: string, status: MilestoneStatus) => {
      setProgress((prev) => ({
        ...prev,
        statuses: {
          ...prev.statuses,
          [milestoneId]: status,
        },
      }));
    },
    [],
  );

  const toggleDeliverable = useCallback(
    (
      milestoneId: string,
      deliverableId: string,
      isCustom: boolean,
      currentDone: boolean,
    ) => {
      if (isCustom) {
        setProgress((prev) => {
          const existing = prev.customTasks[milestoneId] ?? [];
          return {
            ...prev,
            customTasks: {
              ...prev.customTasks,
              [milestoneId]: existing.map((t) =>
                t.id === deliverableId ? { ...t, done: !currentDone } : t,
              ),
            },
          };
        });
        return;
      }

      setProgress((prev) => ({
        ...prev,
        deliverables: {
          ...prev.deliverables,
          [deliverableId]: !currentDone,
        },
      }));
    },
    [],
  );

  const addCustomTask = useCallback((milestoneId: string, label: string) => {
    const trimmed = label.trim();
    if (!trimmed) return;

    const newTask = {
      id: `custom-${String(Date.now())}-${Math.random().toString(36).slice(2, 7)}`,
      label: trimmed,
      done: false,
    };

    setProgress((prev) => ({
      ...prev,
      customTasks: {
        ...prev.customTasks,
        [milestoneId]: [...(prev.customTasks[milestoneId] ?? []), newTask],
      },
    }));
  }, []);

  const removeCustomTask = useCallback((milestoneId: string, taskId: string) => {
    setProgress((prev) => {
      const updated = (prev.customTasks[milestoneId] ?? []).filter(
        (t) => t.id !== taskId,
      );
      return {
        ...prev,
        customTasks: {
          ...prev.customTasks,
          [milestoneId]: updated,
        },
      };
    });
  }, []);

  const updateMilestoneNote = useCallback((milestoneId: string, note: string) => {
    setProgress((prev) => ({
      ...prev,
      notes: {
        ...prev.notes,
        [milestoneId]: note,
      },
    }));
  }, []);

  const resetProgress = useCallback(() => {
    clearPersistedProgress();
    setProgress(EMPTY_PROGRESS_STATE);
    setTourPlaying(false);
  }, []);

  const stepMilestone = useCallback(
    (direction: -1 | 1) => {
      setTourPlaying(false);
      const pool = filteredMilestones.length > 0 ? filteredMilestones : milestones;
      if (pool.length === 0) return;

      if (!selectedMilestoneId) {
        const edge = direction === 1 ? pool[0] : pool[pool.length - 1];
        if (edge) setSelectedMilestoneId(edge.id);
        return;
      }

      const currentIdx = pool.findIndex((m) => m.id === selectedMilestoneId);
      if (currentIdx === -1) {
        const first = pool[0];
        if (first) setSelectedMilestoneId(first.id);
        return;
      }

      const nextIdx = (currentIdx + direction + pool.length) % pool.length;
      const target = pool[nextIdx];
      if (target) setSelectedMilestoneId(target.id);
    },
    [filteredMilestones, milestones, selectedMilestoneId],
  );

  return {
    phases: ROADMAP_PHASES,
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
  };
}
