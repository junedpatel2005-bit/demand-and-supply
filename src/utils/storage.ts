import type {
  CustomTaskItem,
  MilestoneStatus,
  PersistedProgressState,
} from '../types/roadmap';

const STORAGE_KEY = 'demand-supply-roadmap:progress:v1';
const MAX_NOTE_LENGTH = 2000;
const MAX_TASK_LABEL_LENGTH = 160;

const VALID_STATUSES: ReadonlySet<string> = new Set<MilestoneStatus>([
  'completed',
  'in_progress',
  'planned',
]);

export const EMPTY_PROGRESS_STATE: PersistedProgressState = {
  version: 1,
  statuses: {},
  deliverables: {},
  notes: {},
  customTasks: {},
};

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function sanitizeCustomTasks(raw: unknown): Record<string, CustomTaskItem[]> {
  const customTasks: Record<string, CustomTaskItem[]> = {};
  if (!isRecord(raw)) {
    return customTasks;
  }

  for (const [milestoneId, list] of Object.entries(raw)) {
    if (!Array.isArray(list)) continue;
    const validItems: CustomTaskItem[] = [];

    for (const item of list) {
      if (!isRecord(item)) continue;
      if (
        typeof item.id === 'string' &&
        item.id.length > 0 &&
        typeof item.label === 'string' &&
        item.label.trim().length > 0 &&
        typeof item.done === 'boolean'
      ) {
        validItems.push({
          id: item.id,
          label: item.label.trim().slice(0, MAX_TASK_LABEL_LENGTH),
          done: item.done,
        });
      }
    }

    if (validItems.length > 0) {
      customTasks[milestoneId] = validItems;
    }
  }

  return customTasks;
}

/**
 * Validates and sanitizes raw parsed JSON from localStorage at the boundary.
 * Invalid entries are dropped rather than throwing or propagating untrusted shapes.
 */
export function parsePersistedProgress(raw: string | null): PersistedProgressState {
  if (!raw) {
    return EMPTY_PROGRESS_STATE;
  }

  try {
    const parsed: unknown = JSON.parse(raw);
    if (!isRecord(parsed) || parsed.version !== 1) {
      return EMPTY_PROGRESS_STATE;
    }

    const statuses: Record<string, MilestoneStatus> = {};
    if (isRecord(parsed.statuses)) {
      for (const [key, val] of Object.entries(parsed.statuses)) {
        if (typeof val === 'string' && VALID_STATUSES.has(val)) {
          statuses[key] = val as MilestoneStatus;
        }
      }
    }

    const deliverables: Record<string, boolean> = {};
    if (isRecord(parsed.deliverables)) {
      for (const [key, val] of Object.entries(parsed.deliverables)) {
        if (typeof val === 'boolean') {
          deliverables[key] = val;
        }
      }
    }

    const notes: Record<string, string> = {};
    if (isRecord(parsed.notes)) {
      for (const [key, val] of Object.entries(parsed.notes)) {
        if (typeof val === 'string' && val.length > 0) {
          notes[key] = val.slice(0, MAX_NOTE_LENGTH);
        }
      }
    }

    const customTasks = sanitizeCustomTasks(parsed.customTasks);

    return {
      version: 1,
      statuses,
      deliverables,
      notes,
      customTasks,
    };
  } catch {
    return EMPTY_PROGRESS_STATE;
  }
}

export function loadPersistedProgress(): PersistedProgressState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return parsePersistedProgress(raw);
  } catch {
    return EMPTY_PROGRESS_STATE;
  }
}

export function savePersistedProgress(state: PersistedProgressState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Storage may be unavailable in restricted/private environments; fail gracefully.
  }
}

export function clearPersistedProgress(): void {
  try {
    window.localStorage.removeItem(STORAGE_KEY);
  } catch {
    // Ignore storage access errors during reset.
  }
}
