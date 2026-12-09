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
  buildGuideNarrationText,
  buildMilestoneNarrationText,
  isSpeechSupported,
  speakText,
  stopSpeaking,
} from '../utils/speech';
import {
  clearPersistedProgress,
  EMPTY_PROGRESS_STATE,
  loadPersistedProgress,
  savePersistedProgress,
} from '../utils/storage';

const TOUR_INTERVAL_MS = 3500;
const VOICE_ADVANCE_PAUSE_MS = 900;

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
  const [guideOpen, setGuideOpen] = useState(true);
  const [voiceEnabled, setVoiceEnabled] = useState(() => isSpeechSupported());
  const [isSpeaking, setIsSpeaking] = useState(false);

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

  const stopAudio = useCallback(() => {
    stopSpeaking();
    setIsSpeaking(false);
  }, []);

  const stopTour = useCallback(() => {
    setTourPlaying(false);
    stopAudio();
  }, [stopAudio]);

  const toggleVoice = useCallback(() => {
    setVoiceEnabled((prev) => {
      const next = !prev;
      if (!next) {
        stopSpeaking();
        setIsSpeaking(false);
      }
      return next;
    });
  }, []);

  const toggleTour = useCallback(() => {
    const pool = filteredMilestones.length > 0 ? filteredMilestones : milestones;
    if (tourPlaying) {
      setTourPlaying(false);
      stopAudio();
      return;
    }

    const currentIdx = pool.findIndex((m) => m.id === selectedMilestoneId);
    const isAtEnd = currentIdx !== -1 && currentIdx >= pool.length - 1;
    if (currentIdx === -1 || isAtEnd) {
      const first = pool[0];
      if (first) setSelectedMilestoneId(first.id);
    }
    setTourPlaying(true);
  }, [filteredMilestones, milestones, selectedMilestoneId, stopAudio, tourPlaying]);

  const speakMilestone = useCallback(
    (milestone: ResolvedMilestone) => {
      if (isSpeaking) {
        stopAudio();
        return;
      }
      const stepNumber = milestones.findIndex((m) => m.id === milestone.id) + 1;
      const text = buildMilestoneNarrationText(
        milestone,
        stepNumber,
        milestones.length,
      );
      setIsSpeaking(true);
      speakText(text, {
        onEnd: () => {
          setIsSpeaking(false);
        },
        onError: () => {
          setIsSpeaking(false);
        },
      });
    },
    [isSpeaking, milestones, stopAudio],
  );

  const speakGuide = useCallback(() => {
    if (isSpeaking) {
      stopAudio();
      return;
    }
    setIsSpeaking(true);
    speakText(buildGuideNarrationText(), {
      onEnd: () => {
        setIsSpeaking(false);
      },
      onError: () => {
        setIsSpeaking(false);
      },
    });
  }, [isSpeaking, stopAudio]);

  useEffect(() => {
    if (!tourPlaying) return;
    const pool = filteredMilestones.length > 0 ? filteredMilestones : milestones;
    const currentIdx = pool.findIndex((m) => m.id === selectedMilestoneId);
    const currentItem = currentIdx === -1 ? pool[0] : pool[currentIdx];
    const nextItem = currentIdx === -1 ? pool[1] : pool[currentIdx + 1];

    let timerId: number | null = null;
    let cancelSpeech: (() => void) | null = null;

    const scheduleAdvance = (delayMs: number) => {
      timerId = window.setTimeout(() => {
        if (!nextItem) {
          setTourPlaying(false);
          setIsSpeaking(false);
          return;
        }
        setSelectedMilestoneId(nextItem.id);
      }, delayMs);
    };

    if (voiceEnabled && isSpeechSupported() && currentItem) {
      const stepNumber = milestones.findIndex((m) => m.id === currentItem.id) + 1;
      const text = buildMilestoneNarrationText(
        currentItem,
        stepNumber,
        milestones.length,
      );
      setIsSpeaking(true);
      cancelSpeech = speakText(text, {
        onEnd: () => {
          setIsSpeaking(false);
          scheduleAdvance(VOICE_ADVANCE_PAUSE_MS);
        },
        onError: () => {
          setIsSpeaking(false);
          scheduleAdvance(TOUR_INTERVAL_MS);
        },
      });
    } else {
      scheduleAdvance(TOUR_INTERVAL_MS);
    }

    return () => {
      if (timerId !== null) {
        window.clearTimeout(timerId);
      }
      cancelSpeech?.();
      setIsSpeaking(false);
    };
  }, [
    filteredMilestones,
    milestones,
    selectedMilestoneId,
    tourPlaying,
    voiceEnabled,
  ]);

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
    guideOpen,
    setGuideOpen,
    voiceEnabled,
    toggleVoice,
    isSpeaking,
    speechSupported: isSpeechSupported(),
    speakMilestone,
    speakGuide,
    stopAudio,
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
