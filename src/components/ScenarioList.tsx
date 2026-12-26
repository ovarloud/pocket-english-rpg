import { useState } from 'react';
import { getProfileTotals } from '../engine/storage';
import type { Level, Scenario, TwinProfile } from '../types/game';
import { AvatarBadge } from './AvatarBadge';
import { DownloadIcon, StarIcon } from './Icons';
import { SceneIllustration } from './SceneIllustration';

type FilterValue = 'ALL' | Level;

export function ScenarioList({
  profile,
  scenarios,
  isOffline,
  isInstalled,
  onOpenInstall,
  onStartScenario,
  onSwitchProfile,
}: {
  profile: TwinProfile;
  scenarios: Scenario[];
  isOffline: boolean;
  isInstalled: boolean;
  onOpenInstall: () => void;
  onStartScenario: (scenario: Scenario) => void;
  onSwitchProfile: () => void;
}) {
  const [filter, setFilter] = useState<FilterValue>('ALL');
  const totals = getProfileTotals(profile);
  const pct = Math.round((totals.completedCount / scenarios.length) * 100);

  const visibleScenarios =
    filter === 'ALL' ? scenarios : scenarios.filter((s) => s.level === filter);

  return (
    <div className="page-scroll">
      <header className="top-header">
        <button
          type="button"
          className="profile-switch-btn"
          onClick={onSwitchProfile}
          aria-label="Changer de profil"
        >
          <AvatarBadge avatarId={profile.avatarId} size={36} />
          <span>
            {profile.name}
            <span className="profile-switch-sub">Changer</span>
          </span>
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
          {!isInstalled && (
            <button
              type="button"
              id="header-install-btn"
              className="header-install-btn"
              onClick={onOpenInstall}
            >
              <DownloadIcon size={14} />
              <span>Installer</span>
            </button>
          )}
          <div className="offline-chip" aria-live="polite" title={isOffline ? 'Mode hors-ligne' : 'Prêt hors-ligne'}>
            <span
              className="offline-dot"
              style={{ background: isOffline ? '#d97706' : '#16a34a' }}
            />
            <span>{isOffline ? 'Hors-ligne' : 'Local'}</span>
          </div>
        </div>
      </header>

      <div>
        <h1 className="screen-heading">Missions à Londres</h1>
        <p className="screen-lead">Choisis une situation réelle pour pratiquer 3 à 5 min.</p>
      </div>

      <section className="passport-card" aria-label="Progression du passeport">
        <div className="passport-top">
          <div>
            <div className="passport-label">Passeport de {profile.name}</div>
            <div className="passport-count">
              {totals.completedCount} / {scenarios.length} missions
            </div>
          </div>
          <div className="passport-metrics">
            <div className="passport-metric">
              <div className="passport-metric-val">{totals.totalStars}</div>
              <div className="passport-metric-lbl">étoiles</div>
            </div>
            <div className="passport-metric">
              <div className="passport-metric-val">{totals.phraseCount}</div>
              <div className="passport-metric-lbl">phrases</div>
            </div>
          </div>
        </div>
        <div className="progress-track" aria-hidden="true">
          <div className="progress-fill" style={{ width: `${pct}%` }} />
        </div>
      </section>

      <div className="filter-row" role="tablist" aria-label="Filtrer par niveau">
        {(['ALL', 'A2', 'A2+', 'B1'] as FilterValue[]).map((value) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={filter === value}
            className={`filter-chip ${filter === value ? 'active' : ''}`}
            onClick={() => setFilter(value)}
          >
            {value === 'ALL' ? `Tous (${scenarios.length})` : value}
          </button>
        ))}
      </div>

      <section className="scenarios-list" aria-label="Liste des scénarios">
        {visibleScenarios.map((scenario) => {
          const prog = profile.completedScenarios[scenario.id];
          return (
            <button
              key={scenario.id}
              type="button"
              id={`scenario-card-${scenario.id}`}
              className="scenario-card"
              onClick={() => onStartScenario(scenario)}
            >
              <div className="scenario-thumb">
                <SceneIllustration scene={scenario.scene} variant="thumb" />
              </div>
              <div className="scenario-body">
                <div className="scenario-meta-row">
                  <span className={`level-tag ${scenario.level === 'B1' ? 'b1' : ''}`}>
                    {scenario.level}
                  </span>
                  <span className="duration-tag">
                    {scenario.durationMinutes} min · {scenario.location}
                  </span>
                </div>
                <div className="scenario-title">{scenario.title}</div>
                <div className="scenario-sub">{scenario.titleFr}</div>
                <div className="scenario-stars-row">
                  <div className="stars-group" aria-label={`${prog?.bestStars ?? 0} étoiles sur 3`}>
                    {[1, 2, 3].map((n) => (
                      <StarIcon key={n} size={15} filled={(prog?.bestStars ?? 0) >= n} />
                    ))}
                  </div>
                  {prog ? (
                    <span className="done-pill">Fait · {prog.bestScorePercent}%</span>
                  ) : (
                    <span className="duration-tag" style={{ color: 'var(--accent)', fontWeight: 700 }}>
                      Jouer →
                    </span>
                  )}
                </div>
              </div>
            </button>
          );
        })}
      </section>
    </div>
  );
}
