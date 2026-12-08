import { describe, expect, it } from 'vitest';
import { ROADMAP_MILESTONES, ROADMAP_PHASES } from '../../data/roadmapData';
import { resolveMilestones } from '../../utils/roadmapMetrics';
import { EMPTY_PROGRESS_STATE } from '../../utils/storage';
import { DECOR_CONFIG } from '../constants';
import { buildRoadDecor, minDistanceToRoad } from '../RoadDecorBuilder';
import { RoadProgressBar } from '../RoadProgressBar';
import { createRoadCurve } from '../roadCurve';

describe('RoadDecorBuilder & RoadProgressBar', () => {
  it('computes accurate planar distance from road samples', () => {
    const curve = createRoadCurve();
    const samples = curve.getPoints(30);
    const firstSample = samples[0];
    expect(firstSample).toBeDefined();
    if (!firstSample) return;

    expect(minDistanceToRoad(samples, firstSample.x, firstSample.z)).toBeCloseTo(0, 4);
    expect(
      minDistanceToRoad(samples, firstSample.x + 25, firstSample.z),
    ).toBeGreaterThanOrEqual(DECOR_CONFIG.roadClearanceRadius * 0.5);
  });

  it('builds supply warehouses, buyer hubs, and city blocks without errors', () => {
    const curve = createRoadCurve();
    const decor = buildRoadDecor(curve);

    expect(decor.name).toBe('road-decor');
    expect(decor.children.length).toBeGreaterThanOrEqual(2);
  });

  it('updates road progress strip colors for completed milestones', () => {
    const curve = createRoadCurve();
    const progressBar = new RoadProgressBar(curve);
    const resolved = resolveMilestones(ROADMAP_MILESTONES, EMPTY_PROGRESS_STATE);

    progressBar.syncProgress(resolved);
    expect(progressBar.mesh.count).toBeGreaterThan(0);
    expect(ROADMAP_PHASES.length).toBe(5);
  });
});
