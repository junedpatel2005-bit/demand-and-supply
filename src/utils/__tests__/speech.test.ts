import { afterEach, describe, expect, it, vi } from 'vitest';
import { ROADMAP_MILESTONES } from '../../data/roadmapData';
import { resolveMilestones } from '../roadmapMetrics';
import {
  buildGuideNarrationText,
  buildMilestoneNarrationText,
  pickPreferredVoice,
  speakText,
} from '../speech';
import { EMPTY_PROGRESS_STATE } from '../storage';

describe('speech narration helpers', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('builds readable narration strings for guide and milestones', () => {
    const resolved = resolveMilestones(ROADMAP_MILESTONES, EMPTY_PROGRESS_STATE);
    const first = resolved[0];
    expect(first).toBeDefined();
    if (!first) return;

    const milestoneText = buildMilestoneNarrationText(first, 1, resolved.length);
    expect(milestoneText).toContain('Step 1 of 12');
    expect(milestoneText).toContain(first.title);
    expect(milestoneText).toContain('Why this matters');

    const guideText = buildGuideNarrationText();
    expect(guideText).toContain('Demand and Supply');
  });

  it('prefers English natural voices when available', () => {
    const voices = [
      { name: 'French Default', lang: 'fr-FR', default: true },
      { name: 'Microsoft Aria Online (Natural)', lang: 'en-US', default: false },
      { name: 'Standard English', lang: 'en-GB', default: false },
    ] as unknown as SpeechSynthesisVoice[];

    const chosen = pickPreferredVoice(voices);
    expect(chosen?.name).toContain('Aria');
  });

  it('calls speechSynthesis.speak and cancels cleanly on cleanup', () => {
    const speakMock = vi.fn();
    const cancelMock = vi.fn();
    const getVoicesMock = vi.fn(() => []);

    class MockUtterance {
      public text: string;
      public rate = 1;
      public pitch = 1;
      public voice: SpeechSynthesisVoice | null = null;
      public onend: (() => void) | null = null;
      public onerror: (() => void) | null = null;

      constructor(text: string) {
        this.text = text;
      }
    }

    vi.stubGlobal('speechSynthesis', {
      speak: speakMock,
      cancel: cancelMock,
      getVoices: getVoicesMock,
    });
    vi.stubGlobal('SpeechSynthesisUtterance', MockUtterance);

    const onEnd = vi.fn();
    const cancel = speakText('Hello demand and supply', { onEnd });

    expect(cancelMock).toHaveBeenCalledTimes(1);
    expect(speakMock).toHaveBeenCalledTimes(1);

    const spokenArg = speakMock.mock.calls[0]?.[0] as MockUtterance | undefined;
    spokenArg?.onend?.();
    expect(onEnd).toHaveBeenCalledTimes(1);

    cancel();
    expect(cancelMock).toHaveBeenCalledTimes(2);
  });
});
