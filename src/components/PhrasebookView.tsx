import { useMemo, useState } from 'react';
import type { TwinProfile } from '../types/game';
import { AudioButton } from './AudioButton';

export function PhrasebookView({ profile }: { profile: TwinProfile }) {
  const [query, setQuery] = useState('');
  const [scenarioFilter, setScenarioFilter] = useState<string>('ALL');

  const scenarioOptions = useMemo(() => {
    const map = new Map<string, string>();
    for (const p of profile.unlockedPhrases) {
      map.set(p.scenarioId, p.scenarioTitle);
    }
    return Array.from(map.entries());
  }, [profile.unlockedPhrases]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return profile.unlockedPhrases.filter((p) => {
      if (scenarioFilter !== 'ALL' && p.scenarioId !== scenarioFilter) return false;
      if (!q) return true;
      return (
        p.en.toLowerCase().includes(q) ||
        p.fr.toLowerCase().includes(q) ||
        p.scenarioTitle.toLowerCase().includes(q)
      );
    });
  }, [profile.unlockedPhrases, query, scenarioFilter]);

  return (
    <div className="page-scroll">
      <div>
        <h1 className="screen-heading">Carnet d’expressions</h1>
        <p className="screen-lead">
          {profile.unlockedPhrases.length} tournure
          {profile.unlockedPhrases.length > 1 ? 's' : ''} débloquée
          {profile.unlockedPhrases.length > 1 ? 's' : ''} en situation réelle par {profile.name}.
        </p>
      </div>

      {profile.unlockedPhrases.length > 0 && (
        <>
          <input
            type="search"
            className="search-input"
            placeholder="Chercher en anglais ou en français…"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            aria-label="Rechercher dans le carnet"
          />

          {scenarioOptions.length > 1 && (
            <div className="filter-row">
              <button
                type="button"
                className={`filter-chip ${scenarioFilter === 'ALL' ? 'active' : ''}`}
                onClick={() => setScenarioFilter('ALL')}
              >
                Toutes
              </button>
              {scenarioOptions.map(([id, title]) => (
                <button
                  key={id}
                  type="button"
                  className={`filter-chip ${scenarioFilter === id ? 'active' : ''}`}
                  onClick={() => setScenarioFilter(id)}
                >
                  {title}
                </button>
              ))}
            </div>
          )}
        </>
      )}

      {profile.unlockedPhrases.length === 0 ? (
        <div className="empty-state">
          <strong style={{ color: 'var(--ink-primary)', fontSize: 16 }}>
            Ton carnet est encore vierge
          </strong>
          <p style={{ fontSize: 14 }}>
            Termine un micro-scénario pour collectionner automatiquement des vraies phrases utiles — zéro liste à apprendre par cœur !
          </p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <p style={{ fontSize: 14 }}>Aucune expression ne correspond à « {query} ».</p>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {filtered.map((phrase) => (
            <article key={phrase.id} className="phrase-item">
              <div className="phrase-en">{phrase.en}</div>
              <div className="phrase-fr">{phrase.fr}</div>
              {phrase.tipFr && <div className="phrase-tip">{phrase.tipFr}</div>}
              <div className="phrase-footer">
                <span className="info-pill">{phrase.scenarioTitle}</span>
                <div style={{ display: 'flex', gap: 6 }}>
                  <AudioButton
                    text={phrase.en}
                    enabled={profile.settings.ttsEnabled}
                    defaultSlow={profile.settings.ttsSlow}
                    compact
                  />
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
