import { useRef, useState } from 'react';
import { ACCENT_PALETTES, AVATARS } from '../data/avatars';
import { BADGES } from '../data/badges';
import { exportAppDataJson, importAppDataJson } from '../engine/storage';
import { isSpeechSupported, speakEnglish } from '../services/tts';
import type { AccentPaletteId, AppData, TwinProfile } from '../types/game';
import { AvatarBadge } from './AvatarBadge';
import { BadgeSymbolIcon, DownloadIcon, UploadIcon } from './Icons';

export function ProfileSettingsView({
  profile,
  appData,
  isInstalled,
  onOpenInstall,
  onUpdateProfile,
  onImportData,
  onResetProfile,
  onSwitchProfile,
  onToast,
}: {
  profile: TwinProfile;
  appData: AppData;
  isInstalled: boolean;
  onOpenInstall: () => void;
  onUpdateProfile: (
    profileId: string,
    patch: Partial<Pick<TwinProfile, 'name' | 'avatarId' | 'accent' | 'settings'>>,
  ) => void;
  onImportData: (data: AppData) => void;
  onResetProfile: (profileId: string) => void;
  onSwitchProfile: () => void;
  onToast: (message: string) => void;
}) {
  const [nameInput, setNameInput] = useState(profile.name);
  const [showInstallGuide, setShowInstallGuide] = useState(false);
  const [showImportBox, setShowImportBox] = useState(false);
  const [importText, setImportText] = useState('');
  const fileRef = useRef<HTMLInputElement | null>(null);
  const speechOk = isSpeechSupported();

  const saveName = () => {
    const clean = nameInput.trim();
    if (!clean) return;
    onUpdateProfile(profile.id, { name: clean });
    onToast('Prénom mis à jour');
  };

  const toggleSetting = (key: keyof TwinProfile['settings']) => {
    onUpdateProfile(profile.id, {
      settings: {
        ...profile.settings,
        [key]: !profile.settings[key],
      },
    });
  };

  const handleDownloadJson = () => {
    const content = exportAppDataJson(appData);
    const blob = new Blob([content], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `pocket-english-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    onToast('Sauvegarde JSON téléchargée');
  };

  const handleImportRaw = (raw: string) => {
    const result = importAppDataJson(raw);
    if (!result.ok) {
      onToast(result.errorFr);
      return;
    }
    onImportData(result.data);
    setShowImportBox(false);
    setImportText('');
    onToast('Progression importée avec succès !');
  };

  const handleFileChange = (file: File | undefined) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        handleImportRaw(reader.result);
      }
    };
    reader.readAsText(file);
  };

  const handleReset = () => {
    const ok = window.confirm(
      `Réinitialiser toute la progression de ${profile.name} (scénarios, étoiles, badges et carnet) ? Cette action est locale et irréversible.`,
    );
    if (!ok) return;
    onResetProfile(profile.id);
    onToast(`Profil ${profile.name} réinitialisé`);
  };

  return (
    <div className="page-scroll">
      <div className="top-header">
        <div>
          <h1 className="screen-heading">Profil &amp; Badges</h1>
          <p className="screen-lead">Tout est stocké uniquement sur cet appareil.</p>
        </div>
        <button type="button" className="btn-secondary" onClick={onSwitchProfile}>
          Changer
        </button>
      </div>

      <section className="panel-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <AvatarBadge avatarId={profile.avatarId} size={58} />
          <div style={{ flex: 1, display: 'flex', gap: 8 }}>
            <input
              type="text"
              className="search-input"
              maxLength={24}
              value={nameInput}
              onChange={(e) => setNameInput(e.target.value)}
              aria-label="Prénom du profil"
            />
            <button type="button" className="btn-soft" onClick={saveName}>
              OK
            </button>
          </div>
        </div>

        <div>
          <span style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--ink-secondary)', display: 'block', marginBottom: 8 }}>
            Avatar
          </span>
          <div className="avatar-grid">
            {AVATARS.map((av) => (
              <button
                key={av.id}
                type="button"
                className={`avatar-option ${profile.avatarId === av.id ? 'selected' : ''}`}
                onClick={() => onUpdateProfile(profile.id, { avatarId: av.id })}
              >
                <AvatarBadge avatarId={av.id} size={42} />
              </button>
            ))}
          </div>
        </div>

        <div>
          <span style={{ fontSize: 12.5, fontWeight: 700, color: 'var(--ink-secondary)', display: 'block', marginBottom: 8 }}>
            Thème couleur
          </span>
          <div className="accent-grid">
            {ACCENT_PALETTES.map((p) => (
              <button
                key={p.id}
                type="button"
                className={`accent-option ${profile.accent === p.id ? 'selected' : ''}`}
                onClick={() => onUpdateProfile(profile.id, { accent: p.id as AccentPaletteId })}
              >
                <span className="accent-swatch" style={{ background: p.primary }} />
                <span>{p.label}</span>
              </button>
            ))}
          </div>
        </div>
      </section>

      <section className="panel-card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h2 className="panel-title">Badges</h2>
          <span className="info-pill">
            {profile.badgeIds.length} / {BADGES.length}
          </span>
        </div>
        <div className="badges-grid">
          {BADGES.map((b) => {
            const unlocked = profile.badgeIds.includes(b.id);
            return (
              <div
                key={b.id}
                className={`badge-tile ${unlocked ? 'unlocked' : 'locked'}`}
              >
                <div
                  className="badge-icon-wrap"
                  style={{ background: unlocked ? b.bg : 'var(--bg-muted)' }}
                >
                  <BadgeSymbolIcon
                    symbol={b.symbol}
                    color={unlocked ? b.color : '#8C94A6'}
                  />
                </div>
                <strong>{b.title}</strong>
                <span>{b.descriptionFr}</span>
              </div>
            );
          })}
        </div>
      </section>

      <section className="panel-card">
        <h2 className="panel-title">Voix anglaise (audio local)</h2>
        {!speechOk ? (
          <p style={{ fontSize: 13, color: 'var(--ink-secondary)' }}>
            La synthèse vocale du navigateur n’est pas disponible sur cet appareil. Le jeu reste 100 % jouable sans audio.
          </p>
        ) : (
          <>
            <div className="setting-row">
              <div>
                <strong>Activer l’audio</strong>
                <span>Utilise la voix anglaise intégrée au téléphone</span>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={profile.settings.ttsEnabled}
                className={`toggle-btn ${profile.settings.ttsEnabled ? 'on' : ''}`}
                onClick={() => toggleSetting('ttsEnabled')}
              >
                <span className="toggle-knob" />
              </button>
            </div>
            <div className="setting-row">
              <div>
                <strong>Vitesse lente par défaut (0.8x)</strong>
                <span>Idéal pour bien distinguer chaque mot</span>
              </div>
              <button
                type="button"
                role="switch"
                aria-checked={profile.settings.ttsSlow}
                className={`toggle-btn ${profile.settings.ttsSlow ? 'on' : ''}`}
                onClick={() => toggleSetting('ttsSlow')}
              >
                <span className="toggle-knob" />
              </button>
            </div>
            <button
              type="button"
              className="btn-soft"
              onClick={() =>
                speakEnglish("Hello! Ready for London today?", {
                  slow: profile.settings.ttsSlow,
                })
              }
            >
              Tester la voix anglaise
            </button>
          </>
        )}
      </section>

      <section className="panel-card">
        <h2 className="panel-title">Installer hors-ligne (iPhone &amp; Android)</h2>
        {!isInstalled && (
          <button
            type="button"
            id="settings-install-btn"
            className="btn-primary full-width"
            onClick={onOpenInstall}
          >
            <DownloadIcon size={16} />
            Installer sur mon téléphone
          </button>
        )}
        <button
          type="button"
          className="btn-secondary full-width"
          onClick={() => setShowInstallGuide((v) => !v)}
        >
          {showInstallGuide ? 'Masquer le guide' : 'Voir les étapes d’installation'}
        </button>
        {showInstallGuide && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div>
              <strong style={{ fontSize: 14 }}>Sur iPhone (Safari)</strong>
              <ol className="install-steps">
                <li>Ouvre l’application une première fois dans Safari.</li>
                <li>Touche l’icône <strong>Partager</strong> (carré avec flèche vers le haut).</li>
                <li>Choisis <strong>Sur l’écran d’accueil</strong> puis <strong>Ajouter</strong>.</li>
                <li>Tu peux ensuite passer en mode avion : tout fonctionne localement !</li>
              </ol>
            </div>
            <div>
              <strong style={{ fontSize: 14 }}>Sur Android (Chrome)</strong>
              <ol className="install-steps">
                <li>Ouvre l’application dans Chrome.</li>
                <li>Touche le menu <strong>⋮</strong> puis <strong>Installer l’application</strong> (ou « Ajouter à l’écran d’accueil »).</li>
                <li>Une fois installée, elle reste disponible même sans Wi-Fi ni 4G.</li>
              </ol>
            </div>
          </div>
        )}
      </section>

      <section className="panel-card">
        <h2 className="panel-title">Sauvegarde locale (sans cloud)</h2>
        <p style={{ fontSize: 13, color: 'var(--ink-secondary)' }}>
          Exporte les 2 profils en fichier JSON pour sauvegarder ou transférer la progression vers un autre téléphone.
        </p>
        <div style={{ display: 'flex', gap: 8 }}>
          <button
            type="button"
            className="btn-secondary"
            style={{ flex: 1 }}
            onClick={handleDownloadJson}
          >
            <DownloadIcon size={15} />
            Exporter
          </button>
          <button
            type="button"
            className="btn-secondary"
            style={{ flex: 1 }}
            onClick={() => fileRef.current?.click()}
          >
            <UploadIcon size={15} />
            Importer
          </button>
          <input
            ref={fileRef}
            type="file"
            accept="application/json,.json"
            style={{ display: 'none' }}
            onChange={(e) => handleFileChange(e.target.files?.[0])}
          />
        </div>
        <button
          type="button"
          className="btn-soft"
          onClick={() => setShowImportBox((v) => !v)}
        >
          {showImportBox ? 'Fermer la zone texte' : 'Coller une sauvegarde JSON'}
        </button>
        {showImportBox && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <textarea
              className="free-textarea"
              placeholder='{"version": 1, "profiles": [...]}'
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
            />
            <button
              type="button"
              className="btn-primary"
              disabled={!importText.trim()}
              onClick={() => handleImportRaw(importText)}
            >
              Valider l’import
            </button>
          </div>
        )}
        <button
          type="button"
          className="btn-danger-outline full-width"
          onClick={handleReset}
        >
          Réinitialiser le profil de {profile.name}
        </button>
      </section>
    </div>
  );
}
