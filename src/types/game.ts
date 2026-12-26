export type Level = 'A2' | 'A2+' | 'B1';

export type AccentPaletteId = 'teal' | 'rose' | 'oxford' | 'sage';

export type SceneId =
  | 'coffee'
  | 'airport'
  | 'market'
  | 'message'
  | 'tube'
  | 'penpal'
  | 'restaurant'
  | 'cinema';

export interface UnlockedPhrase {
  id: string;
  en: string;
  fr: string;
  tipFr?: string;
  scenarioId: string;
  scenarioTitle: string;
}

export interface PhraseSnippet {
  en: string;
  fr: string;
  tipFr?: string;
}

export interface ChoiceOption {
  id: string;
  text: string;
  clarityDelta: number;
  politenessDelta: number;
  feedbackFr: string;
  npcReply: string;
  npcReplyTranslationFr?: string;
  register?: 'natural' | 'neutral' | 'franglais' | 'blunt';
  unlockedPhrase?: PhraseSnippet;
  nextStepId: string | null;
}

export interface ChoiceStep {
  id: string;
  type: 'choice';
  speaker: string;
  npcText: string;
  npcTranslationFr: string;
  hintFr: string;
  options: ChoiceOption[];
}

export interface BuilderStep {
  id: string;
  type: 'builder';
  speaker: string;
  promptFr: string;
  npcText: string;
  npcTranslationFr: string;
  hintFr: string;
  tokens: string[];
  correctSequence: string[];
  acceptableSequences?: string[][];
  clarityDelta: number;
  politenessDelta: number;
  feedbackSuccessFr: string;
  feedbackRetryFr: string;
  npcReply: string;
  npcReplyTranslationFr?: string;
  unlockedPhrase?: PhraseSnippet;
  nextStepId: string | null;
}

export interface FreeTextCriterion {
  id: string;
  labelFr: string;
  anyOf: string[];
  tipFr: string;
}

export interface FalseFriendWarning {
  pattern: string;
  warningFr: string;
}

export interface FreeTextStep {
  id: string;
  type: 'free_text';
  speaker: string;
  promptFr: string;
  placeholderEn: string;
  npcText: string;
  npcTranslationFr: string;
  hintFr: string;
  minWords: number;
  criteria: FreeTextCriterion[];
  minCriteriaToPass: number;
  falseFriends?: FalseFriendWarning[];
  nativeExample: string;
  nativeExampleFr: string;
  clarityDelta: number;
  politenessDelta: number;
  feedbackSuccessFr: string;
  npcReply: string;
  npcReplyTranslationFr?: string;
  unlockedPhrase?: PhraseSnippet;
  nextStepId: string | null;
}

export type ScenarioStep = ChoiceStep | BuilderStep | FreeTextStep;

export interface Scenario {
  id: string;
  title: string;
  titleFr: string;
  scene: SceneId;
  location: string;
  level: Level;
  durationMinutes: number;
  characterName: string;
  characterRole: string;
  missionFr: string;
  badgeId: string;
  startStepId: string;
  steps: ScenarioStep[];
}

export interface ScenarioProgress {
  bestStars: number;
  bestClarity: number;
  bestPoliteness: number;
  bestScorePercent: number;
  attempts: number;
  zeroHintCompleted: boolean;
  lastPlayedAt: string;
}

export interface ProfileSettings {
  ttsEnabled: boolean;
  ttsSlow: boolean;
  autoSpeak: boolean;
}

export interface TwinProfile {
  id: string;
  name: string;
  avatarId: string;
  accent: AccentPaletteId;
  completedScenarios: Record<string, ScenarioProgress>;
  unlockedPhrases: UnlockedPhrase[];
  badgeIds: string[];
  challengeWins: number;
  settings: ProfileSettings;
}

export interface ChallengeRecord {
  id: string;
  scenarioId: string;
  scenarioTitle: string;
  playedAt: string;
  results: {
    profileId: string;
    profileName: string;
    stars: number;
    clarity: number;
    politeness: number;
    scorePercent: number;
    hintsUsed: number;
  }[];
  winnerId: string | 'tie';
}

export interface AppData {
  version: 1;
  activeProfileId: string;
  profiles: [TwinProfile, TwinProfile];
  sisterChallenges: ChallengeRecord[];
}

export interface TranscriptEntry {
  id: string;
  sender: 'npc' | 'player' | 'feedback';
  speaker?: string;
  text: string;
  translationFr?: string;
  tone?: 'good' | 'ok' | 'tip';
  stepType?: ScenarioStep['type'];
}

export interface RunState {
  scenario: Scenario;
  currentStepId: string | null;
  clarity: number;
  politeness: number;
  hintsUsed: number;
  translationsOpened: number;
  correctOnFirstTry: number;
  totalStepsAnswered: number;
  currentStepAttempts: number;
  transcript: TranscriptEntry[];
  unlockedPhrases: UnlockedPhrase[];
  isComplete: boolean;
}

export interface RunSummary {
  scenarioId: string;
  scenarioTitle: string;
  stars: number;
  clarity: number;
  politeness: number;
  scorePercent: number;
  hintsUsed: number;
  translationsOpened: number;
  zeroHintCompleted: boolean;
  unlockedPhrases: UnlockedPhrase[];
  completedAt: string;
}

export interface BuilderEvaluation {
  isCorrect: boolean;
  feedbackFr: string;
  expectedSentence: string;
}

export interface FreeTextEvaluation {
  passed: boolean;
  matchedCriteriaIds: string[];
  missingCriteria: FreeTextCriterion[];
  warningsFr: string[];
  wordCount: number;
  scoreRatio: number;
  clarityDelta: number;
  politenessDelta: number;
}
