import { useEffect, useMemo, useRef, useState } from 'react';
import { BADGES } from '../data/badges';
import { countWords, formatBuilderSentence } from '../engine/evaluator';
import {
  computeRunSummary,
  createRunState,
  getStepById,
  recordHint,
  recordTranslation,
  submitBuilder,
  submitChoice,
  submitFreeText,
} from '../engine/scenarioRunner';
import { speakEnglish, stopSpeech } from '../services/tts';
import type {
  FreeTextEvaluation,
  RunState,
  RunSummary,
  Scenario,
  TwinProfile,
} from '../types/game';
import { AudioButton } from './AudioButton';
import {
  BackIcon,
  BadgeSymbolIcon,
  CheckIcon,
  LightbulbIcon,
  StarIcon,
  TranslateIcon,
} from './Icons';
import { SceneIllustration } from './SceneIllustration';

export function ScenarioPlayer({
  scenario,
  profile,
  challengeModeLabel,
  onComplete,
  onExit,
}: {
  scenario: Scenario;
  profile: TwinProfile;
  challengeModeLabel?: string;
  onComplete: (summary: RunSummary) => string[];
  onExit: () => void;
}) {
  const [phase, setPhase] = useState<'intro' | 'playing' | 'summary'>('intro');
  const [runState, setRunState] = useState<RunState>(() => createRunState(scenario));
  const [summary, setSummary] = useState<RunSummary | null>(null);
  const [newBadges, setNewBadges] = useState<string[]>([]);
  const [openedTranslations, setOpenedTranslations] = useState<Record<string, boolean>>({});
  const [showHint, setShowHint] = useState(false);

  // Builder state
  const [selectedTokenIndexes, setSelectedTokenIndexes] = useState<number[]>([]);
  const [builderFeedback, setBuilderFeedback] = useState<string | null>(null);

  // Free text state
  const [freeInput, setFreeInput] = useState('');
  const [freeEval, setFreeEval] = useState<FreeTextEvaluation | null>(null);

  const endRef = useRef<HTMLDivElement | null>(null);
  const currentStep = useMemo(
    () => getStepById(scenario, runState.currentStepId),
    [scenario, runState.currentStepId],
  );

  // Scroll to top when entering intro, playing, or summary
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [phase]);

  // Gently scroll down only when a new dialogue turn is added
  useEffect(() => {
    if (phase === 'playing' && runState.transcript.length > 1) {
      window.scrollTo({
        top: document.documentElement.scrollHeight,
        behavior: 'smooth',
      });
    }
  }, [runState.transcript.length, phase]);

  // Clean up speech when leaving player
  useEffect(() => {
    return () => stopSpeech();
  }, []);

  const resetStepLocalUi = () => {
    setShowHint(false);
    setSelectedTokenIndexes([]);
    setBuilderFeedback(null);
    setFreeInput('');
    setFreeEval(null);
  };

  const finalizeIfDone = (nextState: RunState) => {
    if (nextState.isComplete) {
      const s = computeRunSummary(nextState);
      const earned = onComplete(s);
      setSummary(s);
      setNewBadges(earned);
      setPhase('summary');
    }
  };

  const handleStart = () => {
    const fresh = createRunState(scenario);
    setRunState(fresh);
    setOpenedTranslations({});
    resetStepLocalUi();
    setPhase('playing');
    if (profile.settings.ttsEnabled && profile.settings.autoSpeak) {
      const firstStep = getStepById(scenario, fresh.currentStepId);
      if (firstStep) {
        speakEnglish(firstStep.npcText, { slow: profile.settings.ttsSlow });
      }
    }
  };

  const handleExitConfirm = () => {
    if (phase === 'playing' && runState.totalStepsAnswered > 0) {
      const ok = window.confirm('Quitter ce scénario ? Ta progression de cette partie ne sera pas enregistrée.');
      if (!ok) return;
    }
    stopSpeech();
    onExit();
  };

  const toggleTranslation = (entryId: string) => {
    setOpenedTranslations((prev) => {
      const next = !prev[entryId];
      if (next) {
        setRunState((st) => recordTranslation(st));
      }
      return { ...prev, [entryId]: next };
    });
  };

  const handleToggleHint = () => {
    if (!showHint) {
      setRunState((st) => recordHint(st));
    }
    setShowHint((h) => !h);
  };

  const handleChoice = (optionId: string) => {
    const nextState = submitChoice(runState, optionId);
    setRunState(nextState);
    resetStepLocalUi();
    finalizeIfDone(nextState);
  };

  const handleBuilderCheck = (allowSkip = false) => {
    if (!currentStep || currentStep.type !== 'builder') return;
    const chosen = selectedTokenIndexes.map((idx) => currentStep.tokens[idx]);
    const res = submitBuilder(runState, chosen, allowSkip);
    setRunState(res.state);
    if (res.isCorrect || allowSkip) {
      resetStepLocalUi();
      finalizeIfDone(res.state);
    } else {
      setBuilderFeedback(res.feedbackFr);
    }
  };

  const handleFreeTextSubmit = (acceptWithModel = false) => {
    if (!currentStep || currentStep.type !== 'free_text') return;
    const res = submitFreeText(runState, freeInput, acceptWithModel);
    setRunState(res.state);
    if (res.evaluation?.passed || acceptWithModel) {
      resetStepLocalUi();
      finalizeIfDone(res.state);
    } else {
      setFreeEval(res.evaluation);
    }
  };

  // Intro Screen
  if (phase === 'intro') {
    return (
      <div className="player-shell">
        <div className="intro-wrap">
          <div className="top-header">
            <button
              type="button"
              className="btn-icon"
              onClick={onExit}
              aria-label="Retour aux missions"
            >
              <BackIcon />
            </button>
            {challengeModeLabel && (
              <span className="level-tag b1">{challengeModeLabel}</span>
            )}
          </div>

          <div className="intro-banner">
            <SceneIllustration scene={scenario.scene} variant="banner" />
          </div>

          <div className="intro-card">
            <div className="intro-badges">
              <span className={`level-tag ${scenario.level === 'B1' ? 'b1' : ''}`}>
                Niveau {scenario.level}
              </span>
              <span className="info-pill">{scenario.durationMinutes} min</span>
              <span className="info-pill">{scenario.location}</span>
            </div>

            <div>
              <h1 className="screen-heading">{scenario.title}</h1>
              <p className="screen-lead">{scenario.titleFr}</p>
            </div>

            <div className="mission-box">
              <strong>Ta mission · {profile.name}</strong>
              {scenario.missionFr}
            </div>

            <p style={{ fontSize: 13.5, color: 'var(--ink-secondary)' }}>
              Face à toi : <strong>{scenario.characterName}</strong> ({scenario.characterRole}) ·{' '}
              {scenario.steps.length} échanges concrets.
            </p>

            <button
              type="button"
              id="start-scenario-btn"
              className="btn-primary full-width"
              onClick={handleStart}
            >
              Commencer la scène
            </button>
          </div>
        </div>
      </div>
    );
  }

  // Summary Screen
  if (phase === 'summary' && summary) {
    const unlockedBadgeDefs = BADGES.filter((b) => newBadges.includes(b.id));
    return (
      <div className="player-shell">
        <div className="page-scroll no-nav">
          <section className="summary-hero">
            <div className="summary-stars" aria-label={`${summary.stars} étoiles sur 3`}>
              {[1, 2, 3].map((n) => (
                <StarIcon key={n} size={34} filled={summary.stars >= n} />
              ))}
            </div>
            <h1 className="screen-heading">
              {summary.stars === 3
                ? `Bravo ${profile.name} !`
                : summary.stars === 2
                ? `Super partie ${profile.name} !`
                : `Bien joué ${profile.name} !`}
            </h1>
            <p className="screen-lead" style={{ marginTop: 0 }}>
              {scenario.title} terminé ·{' '}
              {summary.zeroHintCompleted
                ? 'Sans aucun indice !'
                : `${summary.hintsUsed} indice${summary.hintsUsed > 1 ? 's' : ''} utilisé${summary.hintsUsed > 1 ? 's' : ''}`}
            </p>

            <div className="summary-score-grid">
              <div className="stat-tile">
                <strong>{summary.scorePercent}%</strong>
                <span>Score</span>
              </div>
              <div className="stat-tile">
                <strong>{summary.clarity}/10</strong>
                <span>Clarity</span>
              </div>
              <div className="stat-tile">
                <strong>{summary.politeness}/10</strong>
                <span>Politeness</span>
              </div>
            </div>
          </section>

          {unlockedBadgeDefs.length > 0 && (
            <section className="panel-card">
              <h2 className="panel-title">Nouveaux badges débloqués</h2>
              <div className="badges-grid">
                {unlockedBadgeDefs.map((b) => (
                  <div key={b.id} className="badge-tile unlocked">
                    <div className="badge-icon-wrap" style={{ background: b.bg }}>
                      <BadgeSymbolIcon symbol={b.symbol} color={b.color} />
                    </div>
                    <strong>{b.title}</strong>
                    <span>{b.descriptionFr}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {summary.unlockedPhrases.length > 0 && (
            <section className="panel-card">
              <h2 className="panel-title">
                Ajouté à ton Carnet ({summary.unlockedPhrases.length})
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {summary.unlockedPhrases.map((p) => (
                  <div
                    key={p.id}
                    style={{
                      background: 'var(--bg-subtle)',
                      borderRadius: 12,
                      padding: '10px 12px',
                    }}
                  >
                    <div style={{ fontWeight: 700, fontSize: 14.5 }}>{p.en}</div>
                    <div style={{ fontSize: 13, color: 'var(--ink-secondary)', marginTop: 2 }}>
                      {p.fr}
                    </div>
                    <div className="bubble-controls">
                      <AudioButton
                        text={p.en}
                        enabled={profile.settings.ttsEnabled}
                        defaultSlow={profile.settings.ttsSlow}
                        compact
                      />
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginTop: 4 }}>
            <button
              type="button"
              id="summary-continue-btn"
              className="btn-primary full-width"
              onClick={onExit}
            >
              {challengeModeLabel ? 'Continuer le défi' : 'Retour aux missions'}
            </button>
            {!challengeModeLabel && (
              <button
                type="button"
                className="btn-secondary full-width"
                onClick={handleStart}
              >
                Rejouer ce scénario
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  // Active Gameplay Screen
  const currentStepIdx = Math.max(
    0,
    scenario.steps.findIndex((s) => s.id === runState.currentStepId),
  );

  return (
    <div className="player-shell">
      <header className="player-topbar">
        <div className="player-topbar-row">
          <button
            type="button"
            className="btn-icon"
            onClick={handleExitConfirm}
            aria-label="Quitter le scénario"
          >
            <BackIcon />
          </button>
          <div className="player-title-wrap">
            <strong>{scenario.title}</strong>
            <span>
              Étape {Math.min(currentStepIdx + 1, scenario.steps.length)} / {scenario.steps.length}
              {challengeModeLabel ? ` · ${challengeModeLabel}` : ''}
            </span>
          </div>
          <div style={{ width: 44 }} />
        </div>

        <div className="step-dots" aria-hidden="true">
          {scenario.steps.map((s, idx) => (
            <div
              key={s.id}
              className={`step-dot ${
                idx < currentStepIdx ? 'done' : idx === currentStepIdx ? 'active' : ''
              }`}
            />
          ))}
        </div>

        <div className="gauges-row">
          <div className="gauge-item">
            <div className="gauge-label">
              <span>Clarity</span>
              <span>{runState.clarity}/10</span>
            </div>
            <div className="gauge-track">
              <div
                className="gauge-fill clarity"
                style={{ width: `${runState.clarity * 10}%` }}
              />
            </div>
          </div>
          <div className="gauge-item">
            <div className="gauge-label">
              <span>Politeness</span>
              <span>{runState.politeness}/10</span>
            </div>
            <div className="gauge-track">
              <div
                className="gauge-fill politeness"
                style={{ width: `${runState.politeness * 10}%` }}
              />
            </div>
          </div>
        </div>
      </header>

      <main className="transcript-area" aria-label="Dialogue">
        {runState.transcript.map((entry) => {
          if (entry.sender === 'feedback') {
            return (
              <div
                key={entry.id}
                className={`feedback-card ${entry.tone ?? 'ok'}`}
                role="status"
              >
                <span style={{ fontWeight: 800, flexShrink: 0 }}>
                  {entry.tone === 'good' ? '✓' : entry.tone === 'tip' ? '!' : '•'}
                </span>
                <span>{entry.text}</span>
              </div>
            );
          }

          if (entry.sender === 'player') {
            return (
              <div key={entry.id} className="bubble-row player">
                <div className="chat-bubble player">{entry.text}</div>
              </div>
            );
          }

          const isTransOpen = Boolean(openedTranslations[entry.id]);
          return (
            <div key={entry.id} className="bubble-row npc">
              {entry.speaker && <span className="bubble-speaker">{entry.speaker}</span>}
              <div className="chat-bubble npc">
                <div>{entry.text}</div>
                <div className="bubble-controls">
                  <AudioButton
                    text={entry.text}
                    enabled={profile.settings.ttsEnabled}
                    defaultSlow={profile.settings.ttsSlow}
                    compact
                  />
                  {entry.translationFr && (
                    <button
                      type="button"
                      className={`micro-btn ${isTransOpen ? 'playing' : ''}`}
                      onClick={() => toggleTranslation(entry.id)}
                    >
                      <TranslateIcon size={14} />
                      <span>{isTransOpen ? 'Masquer FR' : 'Traduire FR'}</span>
                    </button>
                  )}
                </div>
                {isTransOpen && entry.translationFr && (
                  <div className="translation-text">{entry.translationFr}</div>
                )}
              </div>
            </div>
          );
        })}
        <div ref={endRef} />
      </main>

      {currentStep && (
        <section className="action-dock" aria-label="Ta réponse">
          <div className="dock-header">
            <span className="step-kind-label">
              {currentStep.type === 'choice'
                ? 'Choisis ta réplique'
                : currentStep.type === 'builder'
                ? 'Assemble la phrase'
                : 'Écris ton message'}
            </span>
            <button
              type="button"
              className={`micro-btn ${showHint ? 'playing' : ''}`}
              onClick={handleToggleHint}
            >
              <LightbulbIcon size={14} />
              <span>{showHint ? 'Masquer indice' : 'Indice FR'}</span>
            </button>
          </div>

          {showHint && <div className="hint-box">{currentStep.hintFr}</div>}

          {currentStep.type === 'choice' && (
            <div className="choice-list">
              {currentStep.options.map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  className="choice-option-btn"
                  onClick={() => handleChoice(opt.id)}
                >
                  {opt.text}
                </button>
              ))}
            </div>
          )}

          {currentStep.type === 'builder' && (
            <>
              <p className="prompt-fr">{currentStep.promptFr}</p>
              <div className="builder-tray" aria-label="Phrase assemblée">
                {selectedTokenIndexes.length === 0 ? (
                  <span className="builder-placeholder">
                    Touche les mots ci-dessous dans le bon ordre…
                  </span>
                ) : (
                  selectedTokenIndexes.map((tokenIdx, pos) => (
                    <button
                      key={`${tokenIdx}-${pos}`}
                      type="button"
                      className="word-chip selected"
                      onClick={() =>
                        setSelectedTokenIndexes((prev) =>
                          prev.filter((_, i) => i !== pos),
                        )
                      }
                    >
                      {currentStep.tokens[tokenIdx]}
                    </button>
                  ))
                )}
              </div>

              <div className="token-bank" aria-label="Banque de mots">
                {currentStep.tokens.map((tok, idx) => {
                  const used = selectedTokenIndexes.includes(idx);
                  return (
                    <button
                      key={`${tok}-${idx}`}
                      type="button"
                      className="word-chip"
                      disabled={used}
                      onClick={() => {
                        setBuilderFeedback(null);
                        setSelectedTokenIndexes((prev) => [...prev, idx]);
                      }}
                    >
                      {tok}
                    </button>
                  );
                })}
              </div>

              {builderFeedback && (
                <div className="feedback-card ok" role="alert">
                  <span>{builderFeedback}</span>
                </div>
              )}

              <div className="builder-actions">
                <button
                  type="button"
                  className="btn-secondary"
                  disabled={selectedTokenIndexes.length === 0}
                  onClick={() => {
                    setSelectedTokenIndexes([]);
                    setBuilderFeedback(null);
                  }}
                >
                  Effacer
                </button>
                <button
                  type="button"
                  id="builder-check-btn"
                  className="btn-primary"
                  style={{ flex: 1 }}
                  disabled={selectedTokenIndexes.length === 0}
                  onClick={() => handleBuilderCheck(false)}
                >
                  Vérifier
                </button>
              </div>

              {runState.currentStepAttempts >= 1 && (
                <button
                  type="button"
                  className="btn-soft full-width"
                  onClick={() => handleBuilderCheck(true)}
                >
                  Voir la phrase modèle et continuer (
                  {formatBuilderSentence(currentStep.correctSequence).slice(0, 26)}…)
                </button>
              )}
            </>
          )}

          {currentStep.type === 'free_text' && (
            <>
              <p className="prompt-fr">{currentStep.promptFr}</p>
              <textarea
                id="free-text-input"
                className="free-textarea"
                rows={3}
                value={freeInput}
                onChange={(e) => setFreeInput(e.target.value)}
                placeholder={currentStep.placeholderEn}
                autoCapitalize="sentences"
                autoCorrect="on"
                spellCheck
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span className="word-counter">
                  {countWords(freeInput)} mot{countWords(freeInput) > 1 ? 's' : ''} (min.{' '}
                  {currentStep.minWords})
                </span>
                <span className="word-counter">Évaluation 100 % locale</span>
              </div>

              {freeEval && !freeEval.passed && (
                <div className="criteria-list" role="alert">
                  {currentStep.criteria.map((c) => {
                    const ok = freeEval.matchedCriteriaIds.includes(c.id);
                    return (
                      <div key={c.id} className={`criteria-item ${ok ? 'ok' : 'miss'}`}>
                        {ok ? (
                          <CheckIcon size={14} style={{ flexShrink: 0, marginTop: 2 }} />
                        ) : (
                          <span style={{ width: 14, textAlign: 'center', flexShrink: 0 }}>○</span>
                        )}
                        <span>
                          <strong>{c.labelFr}</strong>
                          {!ok ? ` — ${c.tipFr}` : ''}
                        </span>
                      </div>
                    );
                  })}
                  {freeEval.warningsFr.map((w, i) => (
                    <div key={i} style={{ color: 'var(--tip-ink)', fontWeight: 600, marginTop: 4 }}>
                      Astuce : {w}
                    </div>
                  ))}
                  {freeEval.wordCount < currentStep.minWords && (
                    <div style={{ color: 'var(--ok-ink)', fontWeight: 600 }}>
                      Ajoute encore quelques mots pour faire une phrase complète.
                    </div>
                  )}
                </div>
              )}

              <div className="builder-actions">
                <button
                  type="button"
                  id="free-text-submit-btn"
                  className="btn-primary"
                  style={{ flex: 1 }}
                  disabled={freeInput.trim().length === 0}
                  onClick={() => handleFreeTextSubmit(false)}
                >
                  Envoyer mon message
                </button>
              </div>

              {runState.currentStepAttempts >= 1 && (
                <button
                  type="button"
                  className="btn-soft full-width"
                  onClick={() => handleFreeTextSubmit(true)}
                >
                  Voir le modèle naturel et continuer
                </button>
              )}
            </>
          )}
        </section>
      )}
    </div>
  );
}
