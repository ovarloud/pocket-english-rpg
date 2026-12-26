import { describe, expect, it } from 'vitest';
import {
  countWords,
  evaluateBuilder,
  evaluateFreeText,
  levenshteinDistance,
  normalizeText,
} from '../engine/evaluator';
import type { BuilderStep, FreeTextStep } from '../types/game';

const sampleBuilder: BuilderStep = {
  id: 'b1',
  type: 'builder',
  speaker: 'Oliver',
  promptFr: 'Demande du lait d’avoine',
  npcText: 'Would you like another milk?',
  npcTranslationFr: 'Tu veux un autre lait ?',
  hintFr: 'Can I have...',
  tokens: ['Can', 'I', 'have', 'oat milk,', 'please?', 'want'],
  correctSequence: ['Can', 'I', 'have', 'oat milk,', 'please?'],
  acceptableSequences: [['Could', 'I', 'have', 'oat milk,', 'please?']],
  clarityDelta: 2,
  politenessDelta: 2,
  feedbackSuccessFr: 'Super !',
  feedbackRetryFr: 'Essaie encore !',
  npcReply: 'Sure!',
  nextStepId: null,
};

const sampleFreeText: FreeTextStep = {
  id: 'f1',
  type: 'free_text',
  speaker: 'Sophie',
  promptFr: 'Complimente et demande l’addition',
  placeholderEn: 'Everything was great! Could we have the bill, please?',
  npcText: 'How was everything?',
  npcTranslationFr: 'Comment était votre repas ?',
  hintFr: 'bill + please',
  minWords: 5,
  criteria: [
    {
      id: 'praise',
      labelFr: 'Compliment',
      anyOf: ['delicious', 'great', 'amazing'],
      tipFr: 'Ajoute delicious',
    },
    {
      id: 'bill',
      labelFr: 'Addition',
      anyOf: ['bill', 'check'],
      tipFr: 'Dis the bill',
    },
    {
      id: 'polite',
      labelFr: 'Politesse',
      anyOf: ['please', 'could', 'thank'],
      tipFr: 'Ajoute please',
    },
  ],
  minCriteriaToPass: 2,
  falseFriends: [
    {
      pattern: 'addition',
      warningFr: 'Dis « the bill », pas « addition ».',
    },
  ],
  nativeExample: 'Everything was delicious! Could we have the bill, please?',
  nativeExampleFr: 'Tout était délicieux ! Pourrions-nous avoir l’addition ?',
  clarityDelta: 2,
  politenessDelta: 2,
  feedbackSuccessFr: 'Top !',
  npcReply: 'Coming right up!',
  nextStepId: null,
};

describe('Evaluator helpers', () => {
  it('normalizes casing, contractions, and punctuation', () => {
    expect(normalizeText("Hi! I'm ready — don't worry, £10!")).toBe(
      'hi i am ready do not worry pounds 10',
    );
    expect(countWords("We're ready, thanks!")).toBe(4);
  });

  it('computes levenshtein distance accurately', () => {
    expect(levenshteinDistance('delicious', 'delicious')).toBe(0);
    expect(levenshteinDistance('delicous', 'delicious')).toBe(1);
    expect(levenshteinDistance('understanding', 'understndng')).toBe(2);
  });

  it('evaluates builder sentences strictly including acceptable sequences', () => {
    expect(
      evaluateBuilder(['Can', 'I', 'have', 'oat milk,', 'please?'], sampleBuilder).isCorrect,
    ).toBe(true);
    expect(
      evaluateBuilder(['Could', 'I', 'have', 'oat milk,', 'please?'], sampleBuilder).isCorrect,
    ).toBe(true);
    expect(
      evaluateBuilder(['I', 'want', 'oat milk,'], sampleBuilder).isCorrect,
    ).toBe(false);
  });

  it('evaluates free text with fuzzy typo tolerance and false-friend warnings', () => {
    const exact = evaluateFreeText(
      'Everything was delicious! Could we have the bill, please?',
      sampleFreeText,
    );
    expect(exact.passed).toBe(true);
    expect(exact.matchedCriteriaIds).toHaveLength(3);
    expect(exact.warningsFr).toHaveLength(0);

    const typo = evaluateFreeText(
      'Everything was delicous, can we have the bill please',
      sampleFreeText,
    );
    expect(typo.passed).toBe(true);
    expect(typo.matchedCriteriaIds).toContain('praise');

    const withWarning = evaluateFreeText(
      'Everything was great, the addition please thank you',
      sampleFreeText,
    );
    expect(withWarning.passed).toBe(true);
    expect(withWarning.warningsFr).toHaveLength(1);

    const tooShort = evaluateFreeText('bill please', sampleFreeText);
    expect(tooShort.passed).toBe(false);
  });
});
