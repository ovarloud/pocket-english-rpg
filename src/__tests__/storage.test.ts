import { beforeEach, describe, expect, it } from 'vitest';
import {
  STORAGE_KEY,
  createDefaultAppData,
  exportAppDataJson,
  importAppDataJson,
  loadAppData,
  recordScenarioCompletion,
  resetProfileProgress,
  saveAppData,
  updateProfile,
} from '../engine/storage';
import type { RunSummary } from '../types/game';

describe('Local twin profile storage', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('initializes 2 twin profiles cleanly when localStorage is empty', () => {
    const data = loadAppData();
    expect(data.version).toBe(1);
    expect(data.profiles).toHaveLength(2);
    expect(data.profiles[0].name).toBe('Maya');
    expect(data.profiles[1].name).toBe('Léa');
  });

  it('persists profile edits, best scores, deduplicated phrases, and unlocks badges', () => {
    let data = createDefaultAppData();
    data = updateProfile(data, 'twin-1', { name: 'Chloé', accent: 'oxford' });

    const summary1: RunSummary = {
      scenarioId: 'london-cafe',
      scenarioTitle: 'London Coffee Shop',
      stars: 2,
      clarity: 7,
      politeness: 7,
      scorePercent: 72,
      hintsUsed: 1,
      translationsOpened: 0,
      zeroHintCompleted: false,
      unlockedPhrases: [
        {
          id: 'p1',
          en: 'Could I have ..., please?',
          fr: 'Est-ce que je pourrais avoir ... ?',
          scenarioId: 'london-cafe',
          scenarioTitle: 'London Coffee Shop',
        },
      ],
      completedAt: new Date().toISOString(),
    };

    const res1 = recordScenarioCompletion(data, 'twin-1', summary1);
    data = res1.data;
    expect(res1.newBadgeIds).toContain('first-passport');
    expect(res1.newBadgeIds).toContain('london-barista');

    // Second run has lower stars -> should keep bestStars=2 and deduplicate phrase
    const res2 = recordScenarioCompletion(data, 'twin-1', {
      ...summary1,
      stars: 1,
      scorePercent: 55,
      zeroHintCompleted: true,
    });
    data = res2.data;
    const p1 = data.profiles[0];
    expect(p1.completedScenarios['london-cafe'].bestStars).toBe(2);
    expect(p1.completedScenarios['london-cafe'].attempts).toBe(2);
    expect(p1.completedScenarios['london-cafe'].zeroHintCompleted).toBe(true);
    expect(p1.unlockedPhrases).toHaveLength(1);
    expect(p1.badgeIds).toContain('zero-hint-hero');

    saveAppData(data);
    const reloaded = loadAppData();
    expect(reloaded.profiles[0].name).toBe('Chloé');
    expect(window.localStorage.getItem(STORAGE_KEY)).toBeTruthy();
  });

  it('supports JSON export/import roundtrip and rejects malformed JSON', () => {
    const data = createDefaultAppData();
    const json = exportAppDataJson(data);
    const parsed = importAppDataJson(json);
    expect(parsed.ok).toBe(true);

    const invalid = importAppDataJson('{"hello":"world"}');
    expect(invalid.ok).toBe(false);

    const broken = importAppDataJson('{not-json');
    expect(broken.ok).toBe(false);
  });

  it('resets only the targeted twin profile', () => {
    let data = createDefaultAppData();
    const sample: RunSummary = {
      scenarioId: 'london-cafe',
      scenarioTitle: 'London Coffee Shop',
      stars: 3,
      clarity: 10,
      politeness: 10,
      scorePercent: 98,
      hintsUsed: 0,
      translationsOpened: 0,
      zeroHintCompleted: true,
      unlockedPhrases: [],
      completedAt: new Date().toISOString(),
    };
    data = recordScenarioCompletion(data, 'twin-1', sample).data;
    data = recordScenarioCompletion(data, 'twin-2', sample).data;

    data = resetProfileProgress(data, 'twin-1');
    expect(Object.keys(data.profiles[0].completedScenarios)).toHaveLength(0);
    expect(Object.keys(data.profiles[1].completedScenarios)).toHaveLength(1);
  });
});
