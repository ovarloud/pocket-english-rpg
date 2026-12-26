import { describe, expect, it } from 'vitest';
import { ALL_SCENARIOS } from '../data/scenarios';
import { validateAllScenarios } from '../engine/validation';

describe('Scenarios graph integrity', () => {
  it('ships exactly 8 scenarios including all 4 user-requested themes', () => {
    expect(ALL_SCENARIOS).toHaveLength(8);
    const ids = ALL_SCENARIOS.map((s) => s.id);
    expect(ids).toContain('london-cafe');
    expect(ids).toContain('airport-luggage');
    expect(ids).toContain('camden-bargain');
    expect(ids).toContain('polite-message');
  });

  it('has zero structural errors (no broken links, orphans, or cycles)', () => {
    const errors = validateAllScenarios(ALL_SCENARIOS);
    expect(errors).toEqual([]);
  });

  it('mixes at least 2 mechanics and 5 steps in every scenario', () => {
    for (const scenario of ALL_SCENARIOS) {
      expect(scenario.steps.length).toBeGreaterThanOrEqual(5);
      const types = new Set(scenario.steps.map((s) => s.type));
      expect(types.size).toBeGreaterThanOrEqual(2);
    }
  });

  it('ensures every builder correctSequence tokens exist inside tokens array', () => {
    for (const scenario of ALL_SCENARIOS) {
      for (const step of scenario.steps) {
        if (step.type !== 'builder') continue;
        const pool = [...step.tokens];
        for (const needed of step.correctSequence) {
          const idx = pool.indexOf(needed);
          expect(
            idx,
            `[${scenario.id}/${step.id}] missing token "${needed}" in bank`,
          ).toBeGreaterThanOrEqual(0);
          pool.splice(idx, 1);
        }
      }
    }
  });
});
