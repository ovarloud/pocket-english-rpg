import { useState } from 'react';
import type { PwaPlatform } from '../hooks/usePwaInstall';
import { CheckIcon, DownloadIcon } from './Icons';

function ShareIconIos() {
  return (
    <svg
      width="16"
      height="16"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ display: 'inline-block', verticalAlign: '-3px' }}
      aria-hidden="true"
    >
      <path d="M12 3v12" />
      <path d="M8 7l4-4 4 4" />
      <path d="M5 13v6a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-6" />
    </svg>
  );
}

export function InstallModal({
  platform,
  isIosNonSafari,
  canNativeInstall,
  onTriggerNativeInstall,
  onClose,
}: {
  platform: PwaPlatform;
  isIosNonSafari: boolean;
  canNativeInstall: boolean;
  onTriggerNativeInstall: () => Promise<'accepted' | 'dismissed' | 'unavailable'>;
  onClose: () => void;
}) {
  const [copied, setCopied] = useState(false);

  const handleCopyUrl = async () => {
    const url = window.location.href;
    try {
      if (navigator.clipboard?.writeText) {
        await navigator.clipboard.writeText(url);
      } else {
        const ta = document.createElement('textarea');
        ta.value = url;
        ta.style.position = 'fixed';
        ta.style.opacity = '0';
        document.body.appendChild(ta);
        ta.select();
        document.execCommand('copy');
        document.body.removeChild(ta);
      }
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2500);
    } catch {
      // Ignore clipboard failure on restricted contexts
    }
  };

  const handleNativeInstall = async () => {
    const result = await onTriggerNativeInstall();
    if (result === 'accepted') {
      onClose();
    }
  };

  const showIosFirst = platform === 'ios' || platform === 'desktop';

  const iosSection = (
    <div className="install-guide-block">
      <strong className="install-guide-title">Sur iPhone / iPad (Safari)</strong>
      <ol className="install-modal-steps">
        <li>
          <span className="install-step-badge">1</span>
          <span>
            Ouvre ce lien dans <strong>Safari</strong>.
          </span>
        </li>
        <li>
          <span className="install-step-badge">2</span>
          <span>
            Touche <strong>Partager</strong> <ShareIconIos /> en bas de l’écran.
          </span>
        </li>
        <li>
          <span className="install-step-badge">3</span>
          <span>
            Choisis <strong>Sur l’écran d’accueil</strong> puis <strong>Ajouter</strong>.
          </span>
        </li>
      </ol>
    </div>
  );

  const androidSection = (
    <div className="install-guide-block">
      <strong className="install-guide-title">Sur Android (Chrome)</strong>
      <ol className="install-modal-steps">
        <li>
          <span className="install-step-badge">1</span>
          <span>
            Ouvre ce lien dans <strong>Chrome</strong>.
          </span>
        </li>
        <li>
          <span className="install-step-badge">2</span>
          <span>
            Touche le menu <strong>⋮</strong> en haut à droite.
          </span>
        </li>
        <li>
          <span className="install-step-badge">3</span>
          <span>
            Sélectionne <strong>Installer l’application</strong> (ou « Ajouter à l’écran d’accueil »).
          </span>
        </li>
      </ol>
    </div>
  );

  return (
    <div
      className="modal-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label="Installer l’application sur mon téléphone"
      onClick={onClose}
    >
      <div
        id="install-modal"
        className="modal-sheet"
        onClick={(e) => e.stopPropagation()}
      >
        <div>
          <h2 className="panel-title">Installer PocketEN sur ton téléphone</h2>
          <p className="screen-lead">
            Une fois ajoutée à l’écran d’accueil, l’app fonctionne 100 % hors-ligne, sans cloud ni compte.
          </p>
        </div>

        {canNativeInstall && (
          <button
            type="button"
            id="install-native-btn"
            className="btn-primary full-width"
            onClick={handleNativeInstall}
          >
            <DownloadIcon size={17} />
            Installer l’application maintenant
          </button>
        )}

        {isIosNonSafari && (
          <div className="install-callout" role="note">
            <strong>Astuce iPhone :</strong> l’installation fonctionne uniquement depuis <strong>Safari</strong> (pas depuis Chrome ni WhatsApp). Copie le lien ci-dessous et ouvre-le dans Safari.
          </div>
        )}

        {showIosFirst ? (
          <>
            {iosSection}
            {androidSection}
          </>
        ) : (
          <>
            {androidSection}
            {iosSection}
          </>
        )}

        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          <button
            type="button"
            id="install-copy-url-btn"
            className="btn-soft full-width"
            onClick={handleCopyUrl}
          >
            {copied ? (
              <>
                <CheckIcon size={16} />
                Lien copié !
              </>
            ) : (
              isIosNonSafari ? 'Copier le lien pour Safari' : 'Copier le lien de l’app'
            )}
          </button>
          <button
            type="button"
            id="install-close-btn"
            className="btn-secondary full-width"
            onClick={onClose}
          >
            Fermer
          </button>
        </div>
      </div>
    </div>
  );
}
