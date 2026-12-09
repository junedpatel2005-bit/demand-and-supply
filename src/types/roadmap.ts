/**
 * Domain types for the Demand & Supply 3D Roadmap application.
 */

export type MilestoneStatus = 'completed' | 'in_progress' | 'planned';

export type PhaseId =
  | 'foundation'
  | 'supply'
  | 'demand'
  | 'matching'
  | 'intelligence';

export interface DeliverableItem {
  readonly id: string;
  readonly label: string;
  readonly defaultDone: boolean;
}

export interface CustomTaskItem {
  readonly id: string;
  readonly label: string;
  readonly done: boolean;
}

export interface RoadmapPhase {
  readonly id: PhaseId;
  readonly index: number;
  readonly name: string;
  readonly shortLabel: string;
  readonly colorHex: string;
  readonly quarterRange: string;
  readonly description: string;
}

export interface RoadmapMilestone {
  readonly id: string;
  readonly code: string;
  readonly phaseId: PhaseId;
  readonly title: string;
  readonly summary: string;
  readonly whyItMatters: string;
  readonly howItWorks: readonly string[];
  readonly includes: readonly string[];
  readonly whoUsesIt: readonly string[];
  readonly example: string;
  readonly tools: readonly string[];
  readonly riskTip: string;
  readonly defaultStatus: MilestoneStatus;
  readonly timeframe: string;
  readonly ownerTeam: string;
  /** Normalized position along the 3D road curve in [0.03, 0.97]. */
  readonly roadProgress: number;
  /** Shoulder placement relative to road direction: -1 (left) or 1 (right). */
  readonly sideOffset: -1 | 1;
  readonly deliverables: readonly DeliverableItem[];
  readonly successMetrics: readonly string[];
  readonly dependencies: readonly string[];
}

export interface ResolvedDeliverable {
  readonly id: string;
  readonly label: string;
  readonly done: boolean;
  readonly isCustom: boolean;
}

export interface ResolvedMilestone extends RoadmapMilestone {
  readonly status: MilestoneStatus;
  readonly deliverablesState: readonly ResolvedDeliverable[];
  readonly userNote: string;
}

export interface PersistedProgressState {
  readonly version: 1;
  readonly statuses: Readonly<Record<string, MilestoneStatus>>;
  readonly deliverables: Readonly<Record<string, boolean>>;
  readonly notes: Readonly<Record<string, string>>;
  readonly customTasks: Readonly<Record<string, readonly CustomTaskItem[]>>;
}

export interface ProjectedMilestoneLabel {
  readonly id: string;
  readonly code: string;
  readonly title: string;
  readonly status: MilestoneStatus;
  readonly phaseColor: string;
  readonly x: number;
  readonly y: number;
  readonly visible: boolean;
  readonly distance: number;
}

export interface ProjectedStageLabel {
  readonly id: PhaseId;
  readonly index: number;
  readonly label: string;
  readonly colorHex: string;
  readonly x: number;
  readonly y: number;
  readonly visible: boolean;
}

export interface PhaseProgressSummary {
  readonly phase: RoadmapPhase;
  readonly total: number;
  readonly completed: number;
  readonly inProgress: number;
  readonly planned: number;
  readonly completionPercent: number;
}

export interface MarketplaceImpactStats {
  readonly sellersReadyLabel: string;
  readonly buyerSpeedLabel: string;
  readonly autoMatchPercent: number;
  readonly stockSafetyPercent: number;
}
