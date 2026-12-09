import { describe, expect, it } from 'vitest';
import { PHASE_MAP, ROADMAP_MILESTONES, ROADMAP_PHASES } from '../../data/roadmapData';
import {
  computeMarketplaceImpact,
  computeOverallCompletion,
  computePhaseSummaries,
  filterMilestones,
  resolveMilestones,
} from '../roadmapMetrics';
import { EMPTY_PROGRESS_STATE } from '../storage';

describe('roadmapData invariants', () => {
  it('has unique milestone IDs, unique codes, valid phases, and ascending roadProgress', () => {
    const ids = new Set<string>();
    const codes = new Set<string>();
    let prevProgress = -1;

    for (const milestone of ROADMAP_MILESTONES) {
      expect(ids.has(milestone.id)).toBe(false);
      expect(codes.has(milestone.code)).toBe(false);
      ids.add(milestone.id);
      codes.add(milestone.code);

      expect(PHASE_MAP.has(milestone.phaseId)).toBe(true);
      expect(milestone.roadProgress).toBeGreaterThan(prevProgress);
      expect(milestone.roadProgress).toBeLessThanOrEqual(1);
      expect(milestone.tools.length).toBeGreaterThan(0);
      expect(milestone.example.length).toBeGreaterThan(0);
      expect(milestone.riskTip.length).toBeGreaterThan(0);
      expect(milestone.whyItMatters.length).toBeGreaterThan(0);
      expect(milestone.howItWorks.length).toBeGreaterThan(0);
      expect(milestone.includes.length).toBeGreaterThan(0);
      expect(milestone.whoUsesIt.length).toBeGreaterThan(0);
      prevProgress = milestone.roadProgress;
    }

    for (const milestone of ROADMAP_MILESTONES) {
      for (const depId of milestone.dependencies) {
        expect(ids.has(depId)).toBe(true);
      }
    }
  });
});

describe('roadmapMetrics', () => {
  it('merges persisted overrides, notes, and custom tasks onto default milestones', () => {
    const resolved = resolveMilestones(ROADMAP_MILESTONES, {
      version: 1,
      statuses: { 'm-04-inventory-feeds': 'completed' },
      deliverables: { 'm04-d3': true },
      notes: { 'm-04-inventory-feeds': 'Need load test' },
      customTasks: {
        'm-04-inventory-feeds': [{ id: 'c1', label: 'Verify webhook retry', done: false }],
      },
    });

    const target = resolved.find((m) => m.id === 'm-04-inventory-feeds');
    expect(target?.status).toBe('completed');
    expect(target?.userNote).toBe('Need load test');
    expect(target?.deliverablesState.find((d) => d.id === 'm04-d3')?.done).toBe(true);
    expect(target?.deliverablesState.find((d) => d.id === 'c1')?.isCustom).toBe(true);
  });

  it('computes overall completion, phase summaries, and marketplace impact', () => {
    const resolved = resolveMilestones(ROADMAP_MILESTONES, EMPTY_PROGRESS_STATE);
    const overall = computeOverallCompletion(resolved);

    expect(overall.total).toBe(ROADMAP_MILESTONES.length);
    expect(overall.completed + overall.inProgress + overall.planned).toBe(overall.total);

    const summaries = computePhaseSummaries(ROADMAP_PHASES, resolved);
    expect(summaries).toHaveLength(ROADMAP_PHASES.length);
    const totalAcrossPhases = summaries.reduce((sum, s) => sum + s.total, 0);
    expect(totalAcrossPhases).toBe(overall.total);

    const impactDefault = computeMarketplaceImpact(resolved);
    expect(impactDefault.sellersReadyLabel).toBe('Sign-Up Open');

    const withMatchingDone = resolveMilestones(ROADMAP_MILESTONES, {
      ...EMPTY_PROGRESS_STATE,
      statuses: {
        'm-04-inventory-feeds': 'completed',
        'm-06-buyer-discovery': 'completed',
        'm-09-matching-engine': 'completed',
      },
    });
    const impactMatched = computeMarketplaceImpact(withMatchingDone);
    expect(impactMatched.sellersReadyLabel).toBe('Live Stock Sync');
    expect(impactMatched.autoMatchPercent).toBe(94);
  });

  it('filters milestones by phase, status, and search query', () => {
    const resolved = resolveMilestones(ROADMAP_MILESTONES, EMPTY_PROGRESS_STATE);

    const supplyOnly = filterMilestones(resolved, {
      phaseFilter: 'supply',
      statusFilter: 'all',
      query: '',
    });
    expect(supplyOnly.every((m) => m.phaseId === 'supply')).toBe(true);
    expect(supplyOnly.length).toBeGreaterThan(0);

    const paymentsMatch = filterMilestones(resolved, {
      phaseFilter: 'all',
      statusFilter: 'planned',
      query: 'invoices',
    });
    expect(paymentsMatch.map((m) => m.id)).toEqual(['m-10-escrow-orders']);
  });
});
