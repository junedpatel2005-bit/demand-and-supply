import type { ResolvedMilestone } from '../types/roadmap';

export interface SpeakOptions {
  readonly rate?: number;
  readonly onEnd?: () => void;
  readonly onError?: () => void;
}

export function isSpeechSupported(): boolean {
  return (
    typeof window !== 'undefined' &&
    'speechSynthesis' in window &&
    typeof window.SpeechSynthesisUtterance === 'function'
  );
}

/**
 * Picks a clear English voice when available, preferring natural/desktop voices.
 */
export function pickPreferredVoice(
  voices: readonly SpeechSynthesisVoice[],
): SpeechSynthesisVoice | null {
  if (voices.length === 0) return null;

  const englishVoices = voices.filter((v) =>
    v.lang.toLowerCase().startsWith('en'),
  );
  const pool = englishVoices.length > 0 ? englishVoices : voices;

  const preferred =
    pool.find((v) => /natural|google|samantha|aria|jenny/i.test(v.name)) ??
    pool.find((v) => v.default) ??
    pool[0];

  return preferred ?? null;
}

export function buildGuideNarrationText(): string {
  return [
    'Welcome to the Demand and Supply 3D website plan.',
    'This 22-week roadmap shows how to build a marketplace where verified sellers share live stock and prices, and buyers search, request quotes, and get matched automatically.',
    'On the 3D road, the green lane and warehouses on the left represent seller supply.',
    'The amber lane and towers on the right represent buyer demand.',
    'Click any checkpoint along the road, or press Play to hear and inspect all 12 steps one by one.',
  ].join(' ');
}

export function buildMilestoneNarrationText(
  milestone: ResolvedMilestone,
  stepNumber: number,
  totalSteps: number,
): string {
  return [
    `Step ${String(stepNumber)} of ${String(totalSteps)}: ${milestone.title}.`,
    milestone.summary,
    `Why this matters: ${milestone.whyItMatters}`,
    milestone.example,
  ].join(' ');
}

export function stopSpeaking(): void {
  if (!isSpeechSupported()) return;
  try {
    window.speechSynthesis.cancel();
  } catch {
    // Ignore speech synthesis errors on restricted platforms.
  }
}

/**
 * Speaks the provided text using Web Speech API and returns a cleanup callback.
 */
export function speakText(text: string, options: SpeakOptions = {}): () => void {
  if (!isSpeechSupported() || !text.trim()) {
    options.onError?.();
    return () => {};
  }

  let cancelled = false;
  try {
    window.speechSynthesis.cancel();
    const utterance = new window.SpeechSynthesisUtterance(text);
    utterance.rate = options.rate ?? 1;
    utterance.pitch = 1;

    const voices = window.speechSynthesis.getVoices();
    const chosenVoice = pickPreferredVoice(voices);
    if (chosenVoice) {
      utterance.voice = chosenVoice;
    }

    utterance.onend = () => {
      if (!cancelled) {
        options.onEnd?.();
      }
    };
    utterance.onerror = () => {
      if (!cancelled) {
        options.onError?.();
      }
    };

    window.speechSynthesis.speak(utterance);
  } catch {
    options.onError?.();
  }

  return () => {
    cancelled = true;
    stopSpeaking();
  };
}
