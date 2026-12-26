import type {
  PhraseSnippet,
  RunState,
  RunSummary,
  Scenario,
  ScenarioStep,
  UnlockedPhrase,
} from '../types/game';
import { evaluateBuilder, evaluateFreeText, formatBuilderSentence } from './evaluator';

const INITIAL_GAUGE = 5;

function clampGauge(value: number): number {
  return Math.max(0, Math.min(10, Math.round(value)));
}

export function getStepById(scenario: Scenario, stepId: string | null): ScenarioStep | null {
  if (!stepId) return null;
  return scenario.steps.find((s) => s.id === stepId) ?? null;
}

function makePhrase(
  scenario: Scenario,
  stepId: string,
  snippet?: PhraseSnippet,
): UnlockedPhrase | null {
  if (!snippet) return null;
  return {
    id: `${scenario.id}::${stepId}::${snippet.en.toLowerCase().slice(0, 32)}`,
    en: snippet.en,
    fr: snippet.fr,
    tipFr: snippet.tipFr,
    scenarioId: scenario.id,
    scenarioTitle: scenario.title,
  };
}

function appendUniquePhrase(
  list: UnlockedPhrase[],
  phrase: UnlockedPhrase | null,
): UnlockedPhrase[] {
  if (!phrase) return list;
  const key = phrase.en.trim().toLowerCase();
  if (list.some((p) => p.en.trim().toLowerCase() === key)) return list;
  return [...list, phrase];
}

export function createRunState(scenario: Scenario): RunState {
  const startStep = getStepById(scenario, scenario.startStepId);
  return {
    scenario,
    currentStepId: startStep?.id ?? null,
    clarity: INITIAL_GAUGE,
    politeness: INITIAL_GAUGE,
    hintsUsed: 0,
    translationsOpened: 0,
    correctOnFirstTry: 0,
    totalStepsAnswered: 0,
    currentStepAttempts: 0,
    transcript: startStep
      ? [
          {
            id: `npc-${startStep.id}`,
            sender: 'npc',
            speaker: startStep.speaker,
            text: startStep.npcText,
            translationFr: startStep.npcTranslationFr,
            stepType: startStep.type,
          },
        ]
      : [],
    unlockedPhrases: [],
    isComplete: !startStep,
  };
}

function advanceToStep(state: RunState, nextStepId: string | null): RunState {
  if (!nextStepId) {
    return {
      ...state,
      currentStepId: null,
      currentStepAttempts: 0,
      isComplete: true,
    };
  }

  const nextStep = getStepById(state.scenario, nextStepId);
  if (!nextStep) {
    return {
      ...state,
      currentStepId: null,
      currentStepAttempts: 0,
      isComplete: true,
    };
  }

  return {
    ...state,
    currentStepId: nextStep.id,
    currentStepAttempts: 0,
    transcript: [
      ...state.transcript,
      {
        id: `npc-${nextStep.id}-${state.transcript.length}`,
        sender: 'npc',
        speaker: nextStep.speaker,
        text: nextStep.npcText,
        translationFr: nextStep.npcTranslationFr,
        stepType: nextStep.type,
      },
    ],
  };
}

export function recordHint(state: RunState): RunState {
  return {
    ...state,
    hintsUsed: state.hintsUsed + 1,
  };
}

export function recordTranslation(state: RunState): RunState {
  return {
    ...state,
    translationsOpened: state.translationsOpened + 1,
  };
}

export function submitChoice(state: RunState, optionId: string): RunState {
  const step = getStepById(state.scenario, state.currentStepId);
  if (!step || step.type !== 'choice') return state;

  const option = step.options.find((o) => o.id === optionId);
  if (!option) return state;

  const isPositive = option.politenessDelta >= 0 && option.clarityDelta >= 1;
  const tone =
    option.register === 'natural' || (option.politenessDelta >= 2 && option.clarityDelta >= 1)
      ? 'good'
      : option.politenessDelta < 0 || option.register === 'blunt'
      ? 'tip'
      : 'ok';

  const updatedTranscript: import('../types/game').TranscriptEntry[] = [
    ...state.transcript,
    {
      id: `player-${step.id}-${state.transcript.length}`,
      sender: 'player',
      text: option.text,
      stepType: 'choice',
    },
    {
      id: `feedback-${step.id}-${state.transcript.length}`,
      sender: 'feedback',
      text: option.feedbackFr,
      tone,
    },
    {
      id: `reply-${step.id}-${state.transcript.length}`,
      sender: 'npc',
      speaker: step.speaker,
      text: option.npcReply,
      translationFr: option.npcReplyTranslationFr,
    },
  ];

  const unlockedPhrases = appendUniquePhrase(
    state.unlockedPhrases,
    makePhrase(state.scenario, step.id, option.unlockedPhrase),
  );

  return advanceToStep(
    {
      ...state,
      clarity: clampGauge(state.clarity + option.clarityDelta),
      politeness: clampGauge(state.politeness + option.politenessDelta),
      correctOnFirstTry: state.correctOnFirstTry + (isPositive ? 1 : 0),
      totalStepsAnswered: state.totalStepsAnswered + 1,
      transcript: updatedTranscript,
      unlockedPhrases,
    },
    option.nextStepId,
  );
}

export function submitBuilder(
  state: RunState,
  selectedTokens: string[],
  allowSkipAfterAttempt = false,
): { state: RunState; isCorrect: boolean; feedbackFr: string; expectedSentence: string } {
  const step = getStepById(state.scenario, state.currentStepId);
  if (!step || step.type !== 'builder') {
    return { state, isCorrect: false, feedbackFr: '', expectedSentence: '' };
  }

  const evalRes = evaluateBuilder(selectedTokens, step);

  if (evalRes.isCorrect) {
    const firstTry = state.currentStepAttempts === 0;
    const bonus = firstTry ? 1 : 0;
    const updatedTranscript = [
      ...state.transcript,
      {
        id: `player-${step.id}-${state.transcript.length}`,
        sender: 'player' as const,
        text: formatBuilderSentence(selectedTokens),
        stepType: 'builder' as const,
      },
      {
        id: `feedback-${step.id}-${state.transcript.length}`,
        sender: 'feedback' as const,
        text: evalRes.feedbackFr,
        tone: 'good' as const,
      },
      {
        id: `reply-${step.id}-${state.transcript.length}`,
        sender: 'npc' as const,
        speaker: step.speaker,
        text: step.npcReply,
        translationFr: step.npcReplyTranslationFr,
      },
    ];

    const unlockedPhrases = appendUniquePhrase(
      state.unlockedPhrases,
      makePhrase(state.scenario, step.id, step.unlockedPhrase),
    );

    const nextState = advanceToStep(
      {
        ...state,
        clarity: clampGauge(state.clarity + step.clarityDelta),
        politeness: clampGauge(state.politeness + step.politenessDelta + bonus * 0),
        correctOnFirstTry: state.correctOnFirstTry + (firstTry ? 1 : 0),
        totalStepsAnswered: state.totalStepsAnswered + 1,
        transcript: updatedTranscript,
        unlockedPhrases,
      },
      step.nextStepId,
    );

    return {
      state: nextState,
      isCorrect: true,
      feedbackFr: evalRes.feedbackFr,
      expectedSentence: evalRes.expectedSentence,
    };
  }

  if (allowSkipAfterAttempt && state.currentStepAttempts >= 1) {
    const updatedTranscript = [
      ...state.transcript,
      {
        id: `player-${step.id}-${state.transcript.length}`,
        sender: 'player' as const,
        text: evalRes.expectedSentence,
        stepType: 'builder' as const,
      },
      {
        id: `feedback-${step.id}-${state.transcript.length}`,
        sender: 'feedback' as const,
        text: `Modèle retenu : « ${evalRes.expectedSentence} ». ${step.feedbackSuccessFr}`,
        tone: 'ok' as const,
      },
      {
        id: `reply-${step.id}-${state.transcript.length}`,
        sender: 'npc' as const,
        speaker: step.speaker,
        text: step.npcReply,
        translationFr: step.npcReplyTranslationFr,
      },
    ];

    const unlockedPhrases = appendUniquePhrase(
      state.unlockedPhrases,
      makePhrase(state.scenario, step.id, step.unlockedPhrase),
    );

    const nextState = advanceToStep(
      {
        ...state,
        clarity: clampGauge(state.clarity + Math.max(0, step.clarityDelta - 1)),
        politeness: clampGauge(state.politeness + Math.max(0, step.politenessDelta - 1)),
        totalStepsAnswered: state.totalStepsAnswered + 1,
        transcript: updatedTranscript,
        unlockedPhrases,
      },
      step.nextStepId,
    );

    return {
      state: nextState,
      isCorrect: false,
      feedbackFr: step.feedbackRetryFr,
      expectedSentence: evalRes.expectedSentence,
    };
  }

  return {
    state: {
      ...state,
      currentStepAttempts: state.currentStepAttempts + 1,
    },
    isCorrect: false,
    feedbackFr: evalRes.feedbackFr,
    expectedSentence: evalRes.expectedSentence,
  };
}

export function submitFreeText(
  state: RunState,
  input: string,
  acceptWithModel = false,
) {
  const step = getStepById(state.scenario, state.currentStepId);
  if (!step || step.type !== 'free_text') {
    return { state, evaluation: null };
  }

  const evaluation = evaluateFreeText(input, step);

  if (evaluation.passed || acceptWithModel) {
    const firstTry = evaluation.passed && state.currentStepAttempts === 0;
    const displayedText = acceptWithModel && !evaluation.passed
      ? step.nativeExample
      : input.trim();

    const feedbackText = evaluation.passed
      ? evaluation.warningsFr.length > 0
        ? `${step.feedbackSuccessFr} Astuce : ${evaluation.warningsFr.join(' ')}`
        : step.feedbackSuccessFr
      : `Exemple naturel : « ${step.nativeExample} » (${step.nativeExampleFr}). Tu pourras le réutiliser dans ton Carnet !`;

    const updatedTranscript = [
      ...state.transcript,
      {
        id: `player-${step.id}-${state.transcript.length}`,
        sender: 'player' as const,
        text: displayedText,
        stepType: 'free_text' as const,
      },
      {
        id: `feedback-${step.id}-${state.transcript.length}`,
        sender: 'feedback' as const,
        text: feedbackText,
        tone: (evaluation.passed && evaluation.warningsFr.length === 0 ? 'good' : 'ok') as 'good' | 'ok',
      },
      {
        id: `reply-${step.id}-${state.transcript.length}`,
        sender: 'npc' as const,
        speaker: step.speaker,
        text: step.npcReply,
        translationFr: step.npcReplyTranslationFr,
      },
    ];

    const unlockedPhrases = appendUniquePhrase(
      state.unlockedPhrases,
      makePhrase(
        state.scenario,
        step.id,
        step.unlockedPhrase ?? { en: step.nativeExample, fr: step.nativeExampleFr },
      ),
    );

    const nextState = advanceToStep(
      {
        ...state,
        clarity: clampGauge(state.clarity + (acceptWithModel && !evaluation.passed ? 1 : evaluation.clarityDelta)),
        politeness: clampGauge(state.politeness + (acceptWithModel && !evaluation.passed ? 1 : evaluation.politenessDelta)),
        correctOnFirstTry: state.correctOnFirstTry + (firstTry ? 1 : 0),
        totalStepsAnswered: state.totalStepsAnswered + 1,
        transcript: updatedTranscript,
        unlockedPhrases,
      },
      step.nextStepId,
    );

    return { state: nextState, evaluation };
  }

  return {
    state: {
      ...state,
      currentStepAttempts: state.currentStepAttempts + 1,
    },
    evaluation,
  };
}

export function computeRunSummary(state: RunState): RunSummary {
  const clarity = clampGauge(state.clarity);
  const politeness = clampGauge(state.politeness);
  const avgGauge = (clarity + politeness) / 2;
  const accuracy =
    state.totalStepsAnswered > 0
      ? state.correctOnFirstTry / state.totalStepsAnswered
      : 0;

  // Score out of 100 combining communication gauges (70 %) and first-try mastery (30 %)
  const rawPercent = avgGauge * 7 + accuracy * 30;
  const hintPenalty = Math.min(8, state.hintsUsed * 2);
  const scorePercent = Math.max(20, Math.min(100, Math.round(rawPercent - hintPenalty)));

  // Benevolent pedagogy: completing a scenario always awards at least 1 star
  let stars = 1;
  if (scorePercent >= 80 && politeness >= 7 && clarity >= 7) {
    stars = 3;
  } else if (scorePercent >= 58) {
    stars = 2;
  }

  return {
    scenarioId: state.scenario.id,
    scenarioTitle: state.scenario.title,
    stars,
    clarity,
    politeness,
    scorePercent,
    hintsUsed: state.hintsUsed,
    translationsOpened: state.translationsOpened,
    zeroHintCompleted: state.hintsUsed === 0,
    unlockedPhrases: state.unlockedPhrases,
    completedAt: new Date().toISOString(),
  };
}
