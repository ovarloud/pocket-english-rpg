import { describe, expect, it } from 'vitest';
import { londonCafeScenario } from '../data/scenarios/londonCafe';
import {
  computeRunSummary,
  createRunState,
  recordHint,
  submitBuilder,
  submitChoice,
  submitFreeText,
} from '../engine/scenarioRunner';

describe('ScenarioRunner', () => {
  it('completes London Coffee Shop cleanly with 3 stars and unlocked phrases', () => {
    let state = createRunState(londonCafeScenario);
    expect(state.currentStepId).toBe('cafe-1');
    expect(state.clarity).toBe(5);
    expect(state.politeness).toBe(5);

    state = submitChoice(state, 'polite');
    expect(state.currentStepId).toBe('cafe-2');
    expect(state.politeness).toBe(7);

    const b1 = submitBuilder(state, ['Can', 'I', 'have', 'it', 'with', 'oat milk,', 'please?']);
    expect(b1.isCorrect).toBe(true);
    state = b1.state;
    expect(state.currentStepId).toBe('cafe-3');

    state = submitChoice(state, 'have-in');
    expect(state.currentStepId).toBe('cafe-4');

    const b2 = submitBuilder(state, ['Could', 'I', 'pay', 'by', 'contactless', 'card,', 'please?']);
    expect(b2.isCorrect).toBe(true);
    state = b2.state;
    expect(state.currentStepId).toBe('cafe-5');

    const f1 = submitFreeText(
      state,
      'Thanks so much! Could I have the Wi-Fi password, please?',
    );
    expect(f1.evaluation?.passed).toBe(true);
    state = f1.state;

    expect(state.isComplete).toBe(true);
    expect(state.clarity).toBe(10);
    expect(state.politeness).toBe(10);

    const summary = computeRunSummary(state);
    expect(summary.stars).toBe(3);
    expect(summary.zeroHintCompleted).toBe(true);
    expect(summary.unlockedPhrases.length).toBeGreaterThanOrEqual(4);
  });

  it('tracks hints and allows gentle skip-with-model after a failed attempt', () => {
    let state = createRunState(londonCafeScenario);
    state = recordHint(state);
    state = submitChoice(state, 'direct');

    const wrong = submitBuilder(state, ['want', 'oat milk,'], false);
    expect(wrong.isCorrect).toBe(false);
    expect(wrong.state.currentStepAttempts).toBe(1);

    const skipped = submitBuilder(wrong.state, ['want', 'oat milk,'], true);
    expect(skipped.state.currentStepId).toBe('cafe-3');

    const summary = computeRunSummary(skipped.state);
    expect(summary.hintsUsed).toBe(1);
    expect(summary.zeroHintCompleted).toBe(false);
    expect(summary.stars).toBeGreaterThanOrEqual(1);
    expect(summary.stars).toBeLessThanOrEqual(3);
  });
});
