import type {
  MarketplaceImpactStats,
  MilestoneStatus,
  PersistedProgressState,
  PhaseId,
  PhaseProgressSummary,
  ResolvedDeliverable,
  ResolvedMilestone,
  RoadmapMilestone,
  RoadmapPhase,
} from '../types/roadmap';

/**
 * Merges static roadmap definitions with user-persisted statuses, deliverables, notes, and custom tasks.
 */
export function resolveMilestones(
  milestones: readonly RoadmapMilestone[],
  progress: PersistedProgressState,
): ResolvedMilestone[] {
  return milestones.map((milestone) => {
    const status = progress.statuses[milestone.id] ?? milestone.defaultStatus;
    const baseDeliverables: ResolvedDeliverable[] = milestone.deliverables.map((item) => ({
      id: item.id,
      label: item.label,
      done: progress.deliverables[item.id] ?? item.defaultDone,
      isCustom: false,
    }));

    const userTasks: ResolvedDeliverable[] = (
      progress.customTasks[milestone.id] ?? []
    ).map((task) => ({
      id: task.id,
      label: task.label,
      done: task.done,
      isCustom: true,
    }));

    return {
      ...milestone,
      status,
      deliverablesState: [...baseDeliverables, ...userTasks],
      userNote: progress.notes[milestone.id] ?? '',
    };
  });
}

export function computeOverallCompletion(
  milestones: readonly ResolvedMilestone[],
): {
  completed: number;
  inProgress: number;
  planned: number;
  total: number;
  percent: number;
} {
  let completed = 0;
  let inProgress = 0;
  let planned = 0;

  for (const milestone of milestones) {
    if (milestone.status === 'completed') completed += 1;
    else if (milestone.status === 'in_progress') inProgress += 1;
    else planned += 1;
  }

  const total = milestones.length;
  const percent = total === 0 ? 0 : Math.round((completed / total) * 100);

  return { completed, inProgress, planned, total, percent };
}

export function computePhaseSummaries(
  phases: readonly RoadmapPhase[],
  milestones: readonly ResolvedMilestone[],
): PhaseProgressSummary[] {
  return phases.map((phase) => {
    const phaseMilestones = milestones.filter((m) => m.phaseId === phase.id);
    const total = phaseMilestones.length;
    const completed = phaseMilestones.filter((m) => m.status === 'completed').length;
    const inProgress = phaseMilestones.filter((m) => m.status === 'in_progress').length;
    const planned = phaseMilestones.filter((m) => m.status === 'planned').length;
    const completionPercent = total === 0 ? 0 : Math.round((completed / total) * 100);

    return {
      phase,
      total,
      completed,
      inProgress,
      planned,
      completionPercent,
    };
  });
}

/**
 * Estimates practical Demand & Supply website readiness numbers from completed milestones.
 */
export function computeMarketplaceImpact(
  milestones: readonly ResolvedMilestone[],
): MarketplaceImpactStats {
  const doneSet = new Set(
    milestones.filter((m) => m.status === 'completed').map((m) => m.id),
  );

  const sellersReadyLabel = doneSet.has('m-04-inventory-feeds')
    ? 'Live Stock Sync'
    : doneSet.has('m-03-supplier-portal')
      ? 'Sign-Up Open'
      : 'Setup Only';

  const buyerSpeedLabel = doneSet.has('m-06-buyer-discovery')
    ? '< 80ms Search'
    : doneSet.has('m-01-ontology')
      ? 'Basic Catalog'
      : 'Not Ready';

  const autoMatchPercent = doneSet.has('m-09-matching-engine')
    ? 94
    : doneSet.has('m-06-buyer-discovery')
      ? 45
      : 0;

  const stockSafetyPercent = doneSet.has('m-11-forecasting-heatmaps')
    ? 99
    : doneSet.has('m-04-inventory-feeds')
      ? 92
      : doneSet.has('m-01-ontology')
        ? 60
        : 20;

  return {
    sellersReadyLabel,
    buyerSpeedLabel,
    autoMatchPercent,
    stockSafetyPercent,
  };
}

export function filterMilestones(
  milestones: readonly ResolvedMilestone[],
  options: {
    phaseFilter: PhaseId | 'all';
    statusFilter: MilestoneStatus | 'all';
    query: string;
  },
): ResolvedMilestone[] {
  const normalizedQuery = options.query.trim().toLowerCase();

  return milestones.filter((milestone) => {
    if (options.phaseFilter !== 'all' && milestone.phaseId !== options.phaseFilter) {
      return false;
    }
    if (options.statusFilter !== 'all' && milestone.status !== options.statusFilter) {
      return false;
    }
    if (!normalizedQuery) {
      return true;
    }

    const haystack = [
      milestone.code,
      milestone.title,
      milestone.summary,
      milestone.example,
      milestone.ownerTeam,
      ...milestone.tools,
      ...milestone.deliverablesState.map((d) => d.label),
    ]
      .join(' ')
      .toLowerCase();

    return haystack.includes(normalizedQuery);
  });
}

export function formatStatusLabel(status: MilestoneStatus): string {
  switch (status) {
    case 'completed':
      return 'Done';
    case 'in_progress':
      return 'Working On It';
    case 'planned':
      return 'Up Next';
  }
}
