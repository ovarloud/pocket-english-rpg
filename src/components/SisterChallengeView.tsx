import { useState } from 'react';
import { getProfileTotals } from '../engine/storage';
import type { ChallengeRecord, Scenario, TwinProfile } from '../types/game';
import { AvatarBadge } from './AvatarBadge';
import { StarIcon } from './Icons';

export function SisterChallengeView({
  profiles,
  scenarios,
  challenges,
  onStartDuel,
}: {
  profiles: [TwinProfile, TwinProfile];
  scenarios: Scenario[];
  challenges: ChallengeRecord[];
  onStartDuel: (scenario: Scenario) => void;
}) {
  const [selectedId, setSelectedId] = useState(scenarios[0]?.id ?? '');
  const [p1, p2] = profiles;
  const t1 = getProfileTotals(p1);
  const t2 = getProfileTotals(p2);

  const selectedScenario =
    scenarios.find((s) => s.id === selectedId) ?? scenarios[0];

  return (
    <div className="page-scroll">
      <div>
        <h1 className="screen-heading">Défi entre sœurs</h1>
        <p className="screen-lead">
          Jouez le même scénario à tour de rôle sur ce téléphone (100 % local).
        </p>
      </div>

      <section className="versus-card" aria-label="Comparatif des jumelles">
        <div className="versus-col">
          <AvatarBadge avatarId={p1.avatarId} size={54} />
          <strong style={{ fontSize: 16 }}>{p1.name}</strong>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontWeight: 700, fontSize: 14 }}>
            <StarIcon size={15} filled /> {t1.totalStars}
          </div>
          <span style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
            {t1.completedCount}/8 missions · {t1.badgeCount} badges
          </span>
        </div>

        <div className="vs-badge">VS</div>

        <div className="versus-col">
          <AvatarBadge avatarId={p2.avatarId} size={54} />
          <strong style={{ fontSize: 16 }}>{p2.name}</strong>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: 4, fontWeight: 700, fontSize: 14 }}>
            <StarIcon size={15} filled /> {t2.totalStars}
          </div>
          <span style={{ fontSize: 12, color: 'var(--ink-muted)' }}>
            {t2.completedCount}/8 missions · {t2.badgeCount} badges
          </span>
        </div>
      </section>

      <section className="panel-card">
        <h2 className="panel-title">Lancer un duel Pass &amp; Play</h2>
        <p style={{ fontSize: 13.5, color: 'var(--ink-secondary)' }}>
          {p1.name} joue d’abord, puis un écran invite à passer le téléphone à {p2.name} pour comparer Clarity, Politeness et indices utilisés !
        </p>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {scenarios.map((s) => (
            <button
              key={s.id}
              type="button"
              className="choice-option-btn"
              style={{
                borderColor: selectedId === s.id ? 'var(--accent)' : undefined,
                background: selectedId === s.id ? 'var(--accent-soft)' : undefined,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 8,
              }}
              onClick={() => setSelectedId(s.id)}
            >
              <span>
                <strong>{s.title}</strong>
                <span style={{ display: 'block', fontSize: 12, color: 'var(--ink-muted)', fontWeight: 600 }}>
                  {s.titleFr}
                </span>
              </span>
              <span className={`level-tag ${s.level === 'B1' ? 'b1' : ''}`}>{s.level}</span>
            </button>
          ))}
        </div>

        <button
          type="button"
          className="btn-primary full-width"
          onClick={() => selectedScenario && onStartDuel(selectedScenario)}
        >
          Démarrer : {selectedScenario?.title}
        </button>
      </section>

      {challenges.length > 0 && (
        <section className="panel-card">
          <h2 className="panel-title">Derniers duels</h2>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {challenges.slice(0, 6).map((c) => {
              const winner =
                c.winnerId === 'tie'
                  ? 'Égalité parfaite !'
                  : `Gagné par ${c.results.find((r) => r.profileId === c.winnerId)?.profileName ?? ''}`;
              return (
                <div
                  key={c.id}
                  style={{
                    background: 'var(--bg-subtle)',
                    borderRadius: 14,
                    padding: 12,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: 6,
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                    <strong style={{ fontSize: 14 }}>{c.scenarioTitle}</strong>
                    <span className="done-pill">{winner}</span>
                  </div>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8, fontSize: 12.5 }}>
                    {c.results.map((r) => (
                      <div key={r.profileId} style={{ color: 'var(--ink-secondary)' }}>
                        <strong>{r.profileName}</strong> : {r.scorePercent}% ({r.stars}★, {r.hintsUsed} ind.)
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      )}
    </div>
  );
}
