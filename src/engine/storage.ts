import { evaluateUnlockedBadges } from '../data/badges';
import type {
  AppData,
  ChallengeRecord,
  ProfileSettings,
  RunSummary,
  TwinProfile,
  UnlockedPhrase,
} from '../types/game';

export const STORAGE_KEY = 'pocket_english_rpg_v1';

export function createDefaultProfile(
  id: string,
  name: string,
  avatarId: string,
  accent: TwinProfile['accent'],
): TwinProfile {
  return {
    id,
    name,
    avatarId,
    accent,
    completedScenarios: {},
    unlockedPhrases: [],
    badgeIds: [],
    challengeWins: 0,
    settings: {
      ttsEnabled: true,
      ttsSlow: false,
      autoSpeak: false,
    },
  };
}

export function createDefaultAppData(): AppData {
  return {
    version: 1,
    activeProfileId: 'twin-1',
    profiles: [
      createDefaultProfile('twin-1', 'Maya', 'compass', 'teal'),
      createDefaultProfile('twin-2', 'Léa', 'camera', 'rose'),
    ],
    sisterChallenges: [],
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function sanitizeSettings(raw: unknown): ProfileSettings {
  if (!isRecord(raw)) {
    return { ttsEnabled: true, ttsSlow: false, autoSpeak: false };
  }
  return {
    ttsEnabled: typeof raw.ttsEnabled === 'boolean' ? raw.ttsEnabled : true,
    ttsSlow: typeof raw.ttsSlow === 'boolean' ? raw.ttsSlow : false,
    autoSpeak: typeof raw.autoSpeak === 'boolean' ? raw.autoSpeak : false,
  };
}

function isValidAccent(accent: unknown): accent is TwinProfile['accent'] {
  return accent === 'teal' || accent === 'rose' || accent === 'oxford' || accent === 'sage';
}

function sanitizeProfile(raw: unknown, fallback: TwinProfile): TwinProfile {
  if (!isRecord(raw)) return fallback;
  const completedScenarios: TwinProfile['completedScenarios'] = {};

  if (isRecord(raw.completedScenarios)) {
    for (const [scenarioId, prog] of Object.entries(raw.completedScenarios)) {
      if (isRecord(prog)) {
        completedScenarios[scenarioId] = {
          bestStars: Math.max(1, Math.min(3, Number(prog.bestStars) || 1)),
          bestClarity: Math.max(0, Math.min(10, Number(prog.bestClarity) || 0)),
          bestPoliteness: Math.max(0, Math.min(10, Number(prog.bestPoliteness) || 0)),
          bestScorePercent: Math.max(0, Math.min(100, Number(prog.bestScorePercent) || 0)),
          attempts: Math.max(1, Number(prog.attempts) || 1),
          zeroHintCompleted: Boolean(prog.zeroHintCompleted),
          lastPlayedAt:
            typeof prog.lastPlayedAt === 'string'
              ? prog.lastPlayedAt
              : new Date().toISOString(),
        };
      }
    }
  }

  const unlockedPhrases: UnlockedPhrase[] = Array.isArray(raw.unlockedPhrases)
    ? raw.unlockedPhrases
        .filter(
          (p): p is UnlockedPhrase =>
            isRecord(p) &&
            typeof p.en === 'string' &&
            typeof p.fr === 'string' &&
            typeof p.scenarioId === 'string',
        )
        .map((p) => ({
          id: typeof p.id === 'string' ? p.id : `${p.scenarioId}::${p.en.slice(0, 24)}`,
          en: p.en,
          fr: p.fr,
          tipFr: typeof p.tipFr === 'string' ? p.tipFr : undefined,
          scenarioId: p.scenarioId,
          scenarioTitle: typeof p.scenarioTitle === 'string' ? p.scenarioTitle : p.scenarioId,
        }))
    : [];

  const profile: TwinProfile = {
    id: typeof raw.id === 'string' && raw.id.trim() ? raw.id : fallback.id,
    name:
      typeof raw.name === 'string' && raw.name.trim()
        ? raw.name.trim().slice(0, 24)
        : fallback.name,
    avatarId:
      typeof raw.avatarId === 'string' && raw.avatarId.trim()
        ? raw.avatarId
        : fallback.avatarId,
    accent: isValidAccent(raw.accent) ? raw.accent : fallback.accent,
    completedScenarios,
    unlockedPhrases,
    badgeIds: Array.isArray(raw.badgeIds)
      ? raw.badgeIds.filter((b): b is string => typeof b === 'string')
      : [],
    challengeWins: Math.max(0, Number(raw.challengeWins) || 0),
    settings: sanitizeSettings(raw.settings),
  };

  profile.badgeIds = evaluateUnlockedBadges(profile);
  return profile;
}

export function validateAndParseAppData(raw: unknown): AppData | null {
  if (!isRecord(raw) || raw.version !== 1 || !Array.isArray(raw.profiles) || raw.profiles.length !== 2) {
    return null;
  }

  const defaults = createDefaultAppData();
  const p1 = sanitizeProfile(raw.profiles[0], defaults.profiles[0]);
  const p2 = sanitizeProfile(raw.profiles[1], defaults.profiles[1]);
  const activeProfileId =
    raw.activeProfileId === p1.id || raw.activeProfileId === p2.id
      ? String(raw.activeProfileId)
      : p1.id;

  const sisterChallenges: ChallengeRecord[] = Array.isArray(raw.sisterChallenges)
    ? raw.sisterChallenges
        .filter((c): c is ChallengeRecord => isRecord(c) && typeof c.id === 'string' && Array.isArray(c.results))
        .slice(0, 30)
    : [];

  return {
    version: 1,
    activeProfileId,
    profiles: [p1, p2],
    sisterChallenges,
  };
}

export function loadAppData(): AppData {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createDefaultAppData();
    const parsed = JSON.parse(raw);
    return validateAndParseAppData(parsed) ?? createDefaultAppData();
  } catch {
    return createDefaultAppData();
  }
}

export function saveAppData(data: AppData): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Graceful fallback when storage is restricted (e.g., private browsing quota)
  }
}

export function getActiveProfile(data: AppData): TwinProfile {
  return data.profiles.find((p) => p.id === data.activeProfileId) ?? data.profiles[0];
}

export function mergeUniquePhrases(
  existing: UnlockedPhrase[],
  incoming: UnlockedPhrase[],
): UnlockedPhrase[] {
  const seen = new Set(existing.map((p) => p.en.trim().toLowerCase()));
  const merged = [...existing];
  for (const phrase of incoming) {
    const key = phrase.en.trim().toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      merged.push(phrase);
    }
  }
  return merged;
}

export function recordScenarioCompletion(
  data: AppData,
  profileId: string,
  summary: RunSummary,
): { data: AppData; newBadgeIds: string[] } {
  let newBadgeIds: string[] = [];

  const updatedProfiles = data.profiles.map((profile) => {
    if (profile.id !== profileId) return profile;

    const prev = profile.completedScenarios[summary.scenarioId];
    const updatedProgress = {
      bestStars: Math.max(prev?.bestStars ?? 0, summary.stars),
      bestClarity: Math.max(prev?.bestClarity ?? 0, summary.clarity),
      bestPoliteness: Math.max(prev?.bestPoliteness ?? 0, summary.politeness),
      bestScorePercent: Math.max(prev?.bestScorePercent ?? 0, summary.scorePercent),
      attempts: (prev?.attempts ?? 0) + 1,
      zeroHintCompleted: Boolean(prev?.zeroHintCompleted || summary.zeroHintCompleted),
      lastPlayedAt: summary.completedAt,
    };

    const nextProfile: TwinProfile = {
      ...profile,
      completedScenarios: {
        ...profile.completedScenarios,
        [summary.scenarioId]: updatedProgress,
      },
      unlockedPhrases: mergeUniquePhrases(profile.unlockedPhrases, summary.unlockedPhrases),
    };

    const nextBadges = evaluateUnlockedBadges(nextProfile);
    const prevSet = new Set(profile.badgeIds);
    newBadgeIds = nextBadges.filter((id) => !prevSet.has(id));
    nextProfile.badgeIds = nextBadges;
    return nextProfile;
  }) as [TwinProfile, TwinProfile];

  return {
    data: {
      ...data,
      profiles: updatedProfiles,
    },
    newBadgeIds,
  };
}

export function recordSisterChallenge(
  data: AppData,
  record: ChallengeRecord,
): AppData {
  const updatedProfiles = data.profiles.map((profile) => {
    if (record.winnerId !== profile.id) return profile;
    const next: TwinProfile = {
      ...profile,
      challengeWins: profile.challengeWins + 1,
    };
    next.badgeIds = evaluateUnlockedBadges(next);
    return next;
  }) as [TwinProfile, TwinProfile];

  return {
    ...data,
    profiles: updatedProfiles,
    sisterChallenges: [record, ...data.sisterChallenges].slice(0, 20),
  };
}

export function updateProfile(
  data: AppData,
  profileId: string,
  patch: Partial<Pick<TwinProfile, 'name' | 'avatarId' | 'accent' | 'settings'>>,
): AppData {
  const updatedProfiles = data.profiles.map((profile) => {
    if (profile.id !== profileId) return profile;
    return {
      ...profile,
      ...(patch.name !== undefined ? { name: patch.name.trim().slice(0, 24) || profile.name } : {}),
      ...(patch.avatarId !== undefined ? { avatarId: patch.avatarId } : {}),
      ...(patch.accent !== undefined ? { accent: patch.accent } : {}),
      ...(patch.settings !== undefined ? { settings: patch.settings } : {}),
    };
  }) as [TwinProfile, TwinProfile];

  return {
    ...data,
    profiles: updatedProfiles,
  };
}

export function resetProfileProgress(data: AppData, profileId: string): AppData {
  const updatedProfiles = data.profiles.map((profile) => {
    if (profile.id !== profileId) return profile;
    return {
      ...profile,
      completedScenarios: {},
      unlockedPhrases: [],
      badgeIds: [],
      challengeWins: 0,
    };
  }) as [TwinProfile, TwinProfile];

  return {
    ...data,
    profiles: updatedProfiles,
  };
}

export function exportAppDataJson(data: AppData): string {
  return JSON.stringify(data, null, 2);
}

export function importAppDataJson(rawJson: string): { ok: true; data: AppData } | { ok: false; errorFr: string } {
  try {
    const parsed = JSON.parse(rawJson);
    const validated = validateAndParseAppData(parsed);
    if (!validated) {
      return {
        ok: false,
        errorFr: 'Fichier invalide : ce n’est pas une sauvegarde Pocket English RPG valide.',
      };
    }
    return { ok: true, data: validated };
  } catch {
    return {
      ok: false,
      errorFr: 'Impossible de lire ce JSON. Vérifie qu’il n’a pas été tronqué.',
    };
  }
}

export function getProfileTotals(profile: TwinProfile): {
  completedCount: number;
  totalStars: number;
  phraseCount: number;
  badgeCount: number;
} {
  const entries = Object.values(profile.completedScenarios);
  return {
    completedCount: entries.length,
    totalStars: entries.reduce((sum, p) => sum + p.bestStars, 0),
    phraseCount: profile.unlockedPhrases.length,
    badgeCount: profile.badgeIds.length,
  };
}
