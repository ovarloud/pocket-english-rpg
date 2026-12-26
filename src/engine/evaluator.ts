import type {
  BuilderEvaluation,
  BuilderStep,
  FreeTextEvaluation,
  FreeTextStep,
} from '../types/game';

const CONTRACTION_RULES: Array<[RegExp, string]> = [
  [/\bi'm\b/g, 'i am'],
  [/\bi'd\b/g, 'i would'],
  [/\bi'll\b/g, 'i will'],
  [/\bi've\b/g, 'i have'],
  [/\bcan't\b/g, 'cannot'],
  [/\bwon't\b/g, 'will not'],
  [/\bdon't\b/g, 'do not'],
  [/\bdoesn't\b/g, 'does not'],
  [/\bdidn't\b/g, 'did not'],
  [/\bit's\b/g, 'it is'],
  [/\bthat's\b/g, 'that is'],
  [/\bthere's\b/g, 'there is'],
  [/\bwe're\b/g, 'we are'],
  [/\bwe'll\b/g, 'we will'],
  [/\bwe've\b/g, 'we have'],
  [/\byou're\b/g, 'you are'],
  [/\bthey're\b/g, 'they are'],
  [/\bisn't\b/g, 'is not'],
  [/\baren't\b/g, 'are not'],
  [/\bwasn't\b/g, 'was not'],
  [/\bweren't\b/g, 'were not'],
  [/\bweren't\b/g, 'were not'],
  [/\bcouldn't\b/g, 'could not'],
  [/\bwouldn't\b/g, 'would not'],
  [/\bshouldn't\b/g, 'should not'],
  [/\blet's\b/g, 'let us'],
];

/**
 * Normalise une phrase anglaise pour comparaison déterministe :
 * - minuscules, apostrophes droites
 * - expansion des contractions courantes (I'm -> i am, don't -> do not...)
 * - retrait de la ponctuation superflue et des espaces doubles
 */
export function normalizeText(raw: string): string {
  let out = raw
    .toLowerCase()
    .replace(/[\u2018\u2019\u2032`]/g, "'")
    .replace(/[\u201c\u201d]/g, '"')
    .replace(/£/g, ' pounds ')
    .replace(/€/g, ' euros ')
    .trim();

  for (const [pattern, replacement] of CONTRACTION_RULES) {
    out = out.replace(pattern, replacement);
  }

  out = out
    .replace(/[^a-z0-9\s']/g, ' ')
    .replace(/'/g, '')
    .replace(/\s+/g, ' ')
    .trim();

  return out;
}

export function levenshteinDistance(a: string, b: string): number {
  if (a === b) return 0;
  if (a.length === 0) return b.length;
  if (b.length === 0) return a.length;

  const prev = new Array<number>(b.length + 1);
  const curr = new Array<number>(b.length + 1);

  for (let j = 0; j <= b.length; j++) prev[j] = j;

  for (let i = 1; i <= a.length; i++) {
    curr[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const cost = a[i - 1] === b[j - 1] ? 0 : 1;
      curr[j] = Math.min(curr[j - 1] + 1, prev[j] + 1, prev[j - 1] + cost);
    }
    for (let j = 0; j <= b.length; j++) prev[j] = curr[j];
  }

  return prev[b.length];
}

function normalizeToken(token: string): string {
  return normalizeText(token);
}

export function formatBuilderSentence(tokens: string[]): string {
  return tokens
    .join(' ')
    .replace(/\s+([?.!,;:])/g, '$1')
    .trim();
}

export function evaluateBuilder(
  selectedTokens: string[],
  step: BuilderStep,
): BuilderEvaluation {
  const expectedSentence = formatBuilderSentence(step.correctSequence);
  const userNorm = normalizeToken(formatBuilderSentence(selectedTokens));

  const candidates = [
    step.correctSequence,
    ...(step.acceptableSequences ?? []),
  ];

  const isCorrect = candidates.some(
    (seq) => normalizeToken(formatBuilderSentence(seq)) === userNorm,
  );

  return {
    isCorrect,
    feedbackFr: isCorrect ? step.feedbackSuccessFr : step.feedbackRetryFr,
    expectedSentence,
  };
}

function maxAllowedTypos(word: string): number {
  if (word.length >= 8) return 2;
  if (word.length >= 5) return 1;
  return 0;
}

function matchesPhrase(normalizedInput: string, inputWords: string[], phrase: string): boolean {
  const targetNorm = normalizeText(phrase);
  if (!targetNorm) return false;

  // Match exact substring with word boundaries
  const paddedInput = ` ${normalizedInput} `;
  if (paddedInput.includes(` ${targetNorm} `)) {
    return true;
  }

  // Fuzzy word-sequence matching for minor spelling typos
  const targetWords = targetNorm.split(' ').filter(Boolean);
  if (targetWords.length === 0 || targetWords.length > inputWords.length) {
    return false;
  }

  // Allow non-adjacent fuzzy match for single word or contiguous window for multi-word
  if (targetWords.length === 1) {
    const t = targetWords[0];
    const allowed = maxAllowedTypos(t);
    if (allowed === 0) return false;
    return inputWords.some((w) => {
      if (Math.abs(w.length - t.length) > allowed) return false;
      return levenshteinDistance(w, t) <= allowed;
    });
  }

  for (let start = 0; start <= inputWords.length - targetWords.length; start++) {
    let allOk = true;
    for (let offset = 0; offset < targetWords.length; offset++) {
      const t = targetWords[offset];
      const w = inputWords[start + offset];
      const allowed = maxAllowedTypos(t);
      if (w !== t && (allowed === 0 || levenshteinDistance(w, t) > allowed)) {
        allOk = false;
        break;
      }
    }
    if (allOk) return true;
  }

  return false;
}

export function countWords(raw: string): number {
  const norm = normalizeText(raw);
  if (!norm) return 0;
  return norm.split(' ').filter(Boolean).length;
}

export function evaluateFreeText(
  input: string,
  step: FreeTextStep,
): FreeTextEvaluation {
  const normalizedInput = normalizeText(input);
  const inputWords = normalizedInput ? normalizedInput.split(' ') : [];
  const wordCount = inputWords.length;

  const matchedCriteriaIds: string[] = [];
  const missingCriteria = [];

  for (const criterion of step.criteria) {
    const matched = criterion.anyOf.some((candidate) =>
      matchesPhrase(normalizedInput, inputWords, candidate),
    );
    if (matched) {
      matchedCriteriaIds.push(criterion.id);
    } else {
      missingCriteria.push(criterion);
    }
  }

  const warningsFr: string[] = [];
  if (step.falseFriends) {
    for (const ff of step.falseFriends) {
      const ffNorm = normalizeText(ff.pattern);
      if (ffNorm && ` ${normalizedInput} `.includes(` ${ffNorm} `)) {
        warningsFr.push(ff.warningFr);
      }
    }
  }

  const criteriaTotal = Math.max(1, step.criteria.length);
  const scoreRatio = matchedCriteriaIds.length / criteriaTotal;
  const passed =
    wordCount >= step.minWords &&
    matchedCriteriaIds.length >= step.minCriteriaToPass;

  const clarityDelta = passed
    ? step.clarityDelta
    : Math.max(0, Math.floor(step.clarityDelta * 0.4));
  const politenessDelta = passed
    ? warningsFr.length > 0
      ? Math.max(0, step.politenessDelta - 1)
      : step.politenessDelta
    : Math.max(0, Math.floor(step.politenessDelta * 0.4));

  return {
    passed,
    matchedCriteriaIds,
    missingCriteria,
    warningsFr,
    wordCount,
    scoreRatio,
    clarityDelta,
    politenessDelta,
  };
}
