import { useState } from 'react';
import { ACCENT_PALETTES, AVATARS } from '../data/avatars';
import { getProfileTotals } from '../engine/storage';
import type { AccentPaletteId, TwinProfile } from '../types/game';
import { AvatarBadge } from './AvatarBadge';
import { DownloadIcon, EditIcon, StarIcon } from './Icons';

export function ProfilePicker({
  profiles,
  isInstalled,
  onOpenInstall,
  onSelectProfile,
  onUpdateProfile,
}: {
  profiles: [TwinProfile, TwinProfile];
  isInstalled: boolean;
  onOpenInstall: () => void;
  onSelectProfile: (profileId: string) => void;
  onUpdateProfile: (
    profileId: string,
    patch: Partial<Pick<TwinProfile, 'name' | 'avatarId' | 'accent'>>,
  ) => void;
}) {
  const [editing, setEditing] = useState<TwinProfile | null>(null);
  const [draftName, setDraftName] = useState('');
  const [draftAvatar, setDraftAvatar] = useState('compass');
  const [draftAccent, setDraftAccent] = useState<AccentPaletteId>('teal');

  const openEditor = (profile: TwinProfile) => {
    setEditing(profile);
    setDraftName(profile.name);
    setDraftAvatar(profile.avatarId);
    setDraftAccent(profile.accent);
  };

  const saveEdit = () => {
    if (!editing) return;
    onUpdateProfile(editing.id, {
      name: draftName.trim() || editing.name,
      avatarId: draftAvatar,
      accent: draftAccent,
    });
    setEditing(null);
  };

  return (
    <main className="picker-screen">
      <header className="picker-hero">
        <div className="brand-mark">
          <div className="brand-icon" aria-hidden="true">
            <svg width="24" height="24" viewBox="0 0 24 24" fill="none">
              <circle cx="12" cy="12" r="8.5" stroke="#FAF8F4" strokeWidth="2.2" />
              <path d="M12 6l2 4.5L18.5 12 14 13.5 12 18l-2-4.5L5.5 12 10 10.5 12 6z" fill="#FAF8F4" />
            </svg>
          </div>
          <span className="brand-title">Pocket English RPG</span>
        </div>

        <h1 className="picker-title">
          Parle vrai anglais.<br />Prête pour Londres ?
        </h1>
        <p className="picker-subtitle">
          8 micro-scénarios concrets de 3 à 5 min pour s’entraîner sans listes de vocabulaire — 100 % sur ton téléphone, même en mode avion.
        </p>
        <div className="offline-chip">
          <span className="offline-dot" />
          <span>100 % local · Zéro cloud · Zéro compte</span>
        </div>
      </header>

      <section aria-label="Choisir ton profil">
        <div className="twin-cards-grid">
          {profiles.map((profile) => {
            const totals = getProfileTotals(profile);
            const palette =
              ACCENT_PALETTES.find((p) => p.id === profile.accent) ?? ACCENT_PALETTES[0];
            return (
              <div
                key={profile.id}
                className="twin-card"
                style={{ '--card-accent': palette.primary } as React.CSSProperties}
              >
                <button
                  type="button"
                  className="twin-card-edit"
                  aria-label={`Personnaliser ${profile.name}`}
                  onClick={() => openEditor(profile)}
                >
                  <EditIcon size={15} />
                </button>
                <AvatarBadge avatarId={profile.avatarId} size={64} />
                <div className="twin-card-name">{profile.name}</div>
                <div className="twin-card-stats">
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 3 }}>
                    <StarIcon size={14} filled />
                    {totals.totalStars}
                  </span>
                  <span>{totals.completedCount}/8</span>
                </div>
                <button
                  type="button"
                  className="twin-card-cta"
                  onClick={() => onSelectProfile(profile.id)}
                  id={`select-profile-${profile.id}`}
                >
                  Jouer
                </button>
              </div>
            );
          })}
        </div>
      </section>

      {!isInstalled && (
        <button
          type="button"
          id="picker-install-btn"
          className="install-banner-btn"
          onClick={onOpenInstall}
        >
          <DownloadIcon size={17} />
          <span>Installer l’app sur mon téléphone</span>
        </button>
      )}

      <footer className="picker-footer">
        <p>Touche le crayon pour changer les prénoms, avatars ou couleurs.</p>
      </footer>

      {editing && (
        <div
          className="modal-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Personnaliser le profil"
          onClick={() => setEditing(null)}
        >
          <div className="modal-sheet" onClick={(e) => e.stopPropagation()}>
            <h2 className="panel-title">Personnaliser ce profil</h2>
            <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--ink-secondary)' }}>
                Prénom
              </span>
              <input
                type="text"
                className="search-input"
                maxLength={24}
                value={draftName}
                onChange={(e) => setDraftName(e.target.value)}
                placeholder="Ex : Maya"
                autoFocus
              />
            </label>

            <div>
              <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--ink-secondary)', display: 'block', marginBottom: 8 }}>
                Avatar
              </span>
              <div className="avatar-grid">
                {AVATARS.map((av) => (
                  <button
                    key={av.id}
                    type="button"
                    className={`avatar-option ${draftAvatar === av.id ? 'selected' : ''}`}
                    onClick={() => setDraftAvatar(av.id)}
                  >
                    <AvatarBadge avatarId={av.id} size={44} />
                  </button>
                ))}
              </div>
            </div>

            <div>
              <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--ink-secondary)', display: 'block', marginBottom: 8 }}>
                Couleur
              </span>
              <div className="accent-grid">
                {ACCENT_PALETTES.map((p) => (
                  <button
                    key={p.id}
                    type="button"
                    className={`accent-option ${draftAccent === p.id ? 'selected' : ''}`}
                    onClick={() => setDraftAccent(p.id)}
                  >
                    <span className="accent-swatch" style={{ background: p.primary }} />
                    <span>{p.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div style={{ display: 'flex', gap: 10 }}>
              <button
                type="button"
                className="btn-secondary"
                style={{ flex: 1 }}
                onClick={() => setEditing(null)}
              >
                Annuler
              </button>
              <button
                type="button"
                className="btn-primary"
                style={{ flex: 1.4 }}
                onClick={saveEdit}
              >
                Enregistrer
              </button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}
