import { describe, expect, it } from 'vitest';
import { EMPTY_PROGRESS_STATE, parsePersistedProgress } from '../storage';

describe('parsePersistedProgress', () => {
  it('returns empty state for null or empty strings', () => {
    expect(parsePersistedProgress(null)).toEqual(EMPTY_PROGRESS_STATE);
    expect(parsePersistedProgress('')).toEqual(EMPTY_PROGRESS_STATE);
  });

  it('returns empty state for malformed JSON or mismatched version', () => {
    expect(parsePersistedProgress('{not-valid-json')).toEqual(EMPTY_PROGRESS_STATE);
    expect(parsePersistedProgress(JSON.stringify({ version: 2, statuses: {} }))).toEqual(
      EMPTY_PROGRESS_STATE,
    );
  });

  it('keeps valid fields and drops invalid statuses, deliverables, notes, and custom tasks', () => {
    const raw = JSON.stringify({
      version: 1,
      statuses: {
        'm-01-ontology': 'completed',
        'm-04-inventory-feeds': 'invalid_status',
        'm-05-pricing-tiers': 123,
      },
      deliverables: {
        'm04-d3': true,
        'm05-d2': 'yes',
      },
      notes: {
        'm-04-inventory-feeds': 'Check Redis timeout',
        'm-05-pricing-tiers': 42,
      },
      customTasks: {
        'm-04-inventory-feeds': [
          { id: 'c1', label: '  Test CSV upload  ', done: false },
          { id: '', label: 'missing id', done: true },
          'bad-item',
        ],
      },
    });

    expect(parsePersistedProgress(raw)).toEqual({
      version: 1,
      statuses: {
        'm-01-ontology': 'completed',
      },
      deliverables: {
        'm04-d3': true,
      },
      notes: {
        'm-04-inventory-feeds': 'Check Redis timeout',
      },
      customTasks: {
        'm-04-inventory-feeds': [
          { id: 'c1', label: 'Test CSV upload', done: false },
        ],
      },
    });
  });
});
