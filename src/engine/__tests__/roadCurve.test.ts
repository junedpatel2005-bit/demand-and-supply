import { describe, expect, it } from 'vitest';
import { ROAD_CONFIG } from '../constants';
import {
  createRoadCurve,
  getMilestoneAnchorPosition,
  getMilestoneCameraPose,
  sampleRoadFrame,
} from '../roadCurve';

describe('roadCurve geometry helpers', () => {
  it('computes unit tangent and orthogonal horizontal right vector', () => {
    const curve = createRoadCurve();
    const frame = sampleRoadFrame(curve, 0.5);

    expect(frame.tangent.length()).toBeCloseTo(1, 4);
    expect(frame.right.length()).toBeCloseTo(1, 4);
    expect(frame.right.y).toBeCloseTo(0, 5);
    expect(frame.tangent.dot(frame.right)).toBeCloseTo(0, 4);
  });

  it('places milestone anchor pads at configured shoulder offset on left/right sides', () => {
    const curve = createRoadCurve();
    const center = sampleRoadFrame(curve, 0.35).position;
    const leftAnchor = getMilestoneAnchorPosition(curve, 0.35, -1);
    const rightAnchor = getMilestoneAnchorPosition(curve, 0.35, 1);

    expect(leftAnchor.distanceTo(center)).toBeCloseTo(ROAD_CONFIG.shoulderOffset, 3);
    expect(rightAnchor.distanceTo(center)).toBeCloseTo(ROAD_CONFIG.shoulderOffset, 3);
    expect(leftAnchor.distanceTo(rightAnchor)).toBeCloseTo(ROAD_CONFIG.shoulderOffset * 2, 3);
  });

  it('computes elevated finite camera poses for milestone inspection', () => {
    const curve = createRoadCurve();
    const pose = getMilestoneCameraPose(curve, 0.6, 1);

    expect(Number.isFinite(pose.position.x)).toBe(true);
    expect(Number.isFinite(pose.position.y)).toBe(true);
    expect(Number.isFinite(pose.position.z)).toBe(true);
    expect(pose.position.y).toBeGreaterThan(pose.target.y);
  });
});
