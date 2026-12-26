import { useEffect, useState } from 'react';
import { AvatarBadge } from './components/AvatarBadge';
import { BottomNav, type NavTab } from './components/BottomNav';
import { StarIcon } from './components/Icons';
import { InstallModal } from './components/InstallModal';
import { PhrasebookView } from './components/PhrasebookView';
import { ProfilePicker } from './components/ProfilePicker';
import { ProfileSettingsView } from './components/ProfileSettingsView';
import { ScenarioList } from './components/ScenarioList';
import { ScenarioPlayer } from './components/ScenarioPlayer';
import { SisterChallengeView } from './components/SisterChallengeView';
import { ALL_SCENARIOS } from './data/scenarios';
import {
  getActiveProfile,
  loadAppData,
  recordScenarioCompletion,
  recordSisterChallenge,
  resetProfileProgress,
  saveAppData,
  updateProfile,
} from './engine/storage';
import { usePwaInstall } from './hooks/usePwaInstall';
import type { AppData, ChallengeRecord, RunSummary, Scenario, TwinProfile } from './types/game';

interface DuelSession {
  scenario: Scenario;
  stage: 'p1' | 'handoff' | 'p2' | 'result';
  p1Summary: RunSummary | null;
  p2Summary: RunSummary | null;
}

function decideWinner(
  p1Id: string,
  p1: RunSummary,
  p2Id: string,
  p2: RunSummary,
): string | 'tie' {
  if (p1.scorePercent !== p2.scorePercent) {
    return p1.scorePercent > p2.scorePercent ? p1Id : p2Id;
  }
  if (p1.hintsUsed !== p2.hintsUsed) {
    return p1.hintsUsed < p2.hintsUsed ? p1Id : p2Id;
  }
  return 'tie';
}

export function App() {
  const [appData, setAppData] = useState<AppData>(() => loadAppData());
  const [showPicker, setShowPicker] = useState(true);
  const [activeTab, setActiveTab] = useState<NavTab>('missions');
  const [activeScenario, setActiveScenario] = useState<Scenario | null>(null);
  const [duel, setDuel] = useState<DuelSession | null>(null);
  const [showInstallModal, setShowInstallModal] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [isOffline, setIsOffline] = useState(
    typeof navigator !== 'undefined' ? !navigator.onLine : false,
  );
  const pwaInstall = usePwaInstall();

  const activeProfile = getActiveProfile(appData);

  // Sync accent theme attribute
  useEffect(() => {
    document.documentElement.setAttribute('data-accent', activeProfile.accent);
  }, [activeProfile.accent]);

  // Persist locally on every state update
  useEffect(() => {
    saveAppData(appData);
  }, [appData]);

  // Scroll to top cleanly when switching views
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [showPicker, activeTab, activeScenario, duel?.stage]);

  // Online/offline detection
  useEffect(() => {
    const onOnline = () => setIsOffline(false);
    const onOffline = () => setIsOffline(true);
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2800);
  };

  const handleUpdateProfile = (
    profileId: string,
    patch: Partial<Pick<TwinProfile, 'name' | 'avatarId' | 'accent' | 'settings'>>,
  ) => {
    setAppData((prev) => updateProfile(prev, profileId, patch));
  };

  const handleSelectProfile = (profileId: string) => {
    setAppData((prev) => ({ ...prev, activeProfileId: profileId }));
    setShowPicker(false);
    setActiveTab('missions');
  };

  const handleScenarioComplete = (profileId: string, summary: RunSummary): string[] => {
    let earnedBadges: string[] = [];
    setAppData((prev) => {
      const res = recordScenarioCompletion(prev, profileId, summary);
      earnedBadges = res.newBadgeIds;
      return res.data;
    });
    return earnedBadges;
  };

  // Duel Pass & Play flow
  if (duel) {
    const [p1, p2] = appData.profiles;

    if (duel.stage === 'p1') {
      return (
        <div className="app-shell" data-accent={p1.accent}>
          <ScenarioPlayer
            scenario={duel.scenario}
            profile={p1}
            challengeModeLabel={`Tour 1/2 · ${p1.name}`}
            onComplete={(summary) => {
              const earned = handleScenarioComplete(p1.id, summary);
              setDuel((d) => (d ? { ...d, p1Summary: summary } : null));
              return earned;
            }}
            onExit={() => {
              setDuel((d) =>
                d && d.p1Summary ? { ...d, stage: 'handoff' } : null,
              );
            }}
          />
        </div>
      );
    }

    if (duel.stage === 'handoff') {
      return (
        <div className="app-shell" data-accent={p2.accent}>
          <main className="handoff-screen">
            <AvatarBadge avatarId={p2.avatarId} size={82} />
            <h1 className="screen-heading">Passe le téléphone à {p2.name} !</h1>
            <p className="screen-lead" style={{ maxWidth: '30ch' }}>
              Le tour de {p1.name} est enregistré. Son score reste secret jusqu’à la fin du duel !
            </p>
            <button
              type="button"
              className="btn-primary full-width"
              style={{ maxWidth: 280 }}
              onClick={() => setDuel((d) => (d ? { ...d, stage: 'p2' } : null))}
            >
              C’est parti, {p2.name} !
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setDuel(null)}
            >
              Annuler le duel
            </button>
          </main>
        </div>
      );
    }

    if (duel.stage === 'p2') {
      return (
        <div className="app-shell" data-accent={p2.accent}>
          <ScenarioPlayer
            scenario={duel.scenario}
            profile={p2}
            challengeModeLabel={`Tour 2/2 · ${p2.name}`}
            onComplete={(summary) => {
              const earned = handleScenarioComplete(p2.id, summary);
              if (duel.p1Summary) {
                const winnerId = decideWinner(p1.id, duel.p1Summary, p2.id, summary);
                const record: ChallengeRecord = {
                  id: `duel-${Date.now()}`,
                  scenarioId: duel.scenario.id,
                  scenarioTitle: duel.scenario.title,
                  playedAt: new Date().toISOString(),
                  winnerId,
                  results: [
                    {
                      profileId: p1.id,
                      profileName: p1.name,
                      stars: duel.p1Summary.stars,
                      clarity: duel.p1Summary.clarity,
                      politeness: duel.p1Summary.politeness,
                      scorePercent: duel.p1Summary.scorePercent,
                      hintsUsed: duel.p1Summary.hintsUsed,
                    },
                    {
                      profileId: p2.id,
                      profileName: p2.name,
                      stars: summary.stars,
                      clarity: summary.clarity,
                      politeness: summary.politeness,
                      scorePercent: summary.scorePercent,
                      hintsUsed: summary.hintsUsed,
                    },
                  ],
                };
                setAppData((prev) => recordSisterChallenge(prev, record));
              }
              setDuel((d) => (d ? { ...d, p2Summary: summary } : null));
              return earned;
            }}
            onExit={() => {
              setDuel((d) =>
                d && d.p2Summary ? { ...d, stage: 'result' } : null,
              );
            }}
          />
        </div>
      );
    }

    // Duel result screen
    if (duel.stage === 'result' && duel.p1Summary && duel.p2Summary) {
      const winnerId = decideWinner(p1.id, duel.p1Summary, p2.id, duel.p2Summary);
      const winnerName =
        winnerId === 'tie'
          ? 'Égalité parfaite !'
          : `${winnerId === p1.id ? p1.name : p2.name} remporte la manche !`;

      return (
        <div className="app-shell">
          <div className="page-scroll no-nav">
            <section className="summary-hero">
              <span className="level-tag b1">Défi terminé · {duel.scenario.title}</span>
              <h1 className="screen-heading">{winnerName}</h1>
              <p className="screen-lead">Bravo à toutes les deux pour vos efforts !</p>
            </section>

            <div className="versus-card">
              {[
                { profile: p1, summary: duel.p1Summary },
                { profile: p2, summary: duel.p2Summary },
              ].map((entry, idx) => (
                <div
                  key={entry.profile.id}
                  style={{
                    gridColumn: idx === 0 ? 1 : 3,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 6,
                  }}
                >
                  <AvatarBadge avatarId={entry.profile.avatarId} size={56} />
                  <strong>{entry.profile.name}</strong>
                  <div className="stars-group">
                    {[1, 2, 3].map((n) => (
                      <StarIcon key={n} size={16} filled={entry.summary.stars >= n} />
                    ))}
                  </div>
                  <div style={{ fontSize: 18, fontWeight: 800 }}>
                    {entry.summary.scorePercent}%
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--ink-secondary)' }}>
                    Clarity {entry.summary.clarity}/10
                    <br />
                    Politeness {entry.summary.politeness}/10
                    <br />
                    {entry.summary.hintsUsed} indice(s)
                  </div>
                </div>
              ))}
              <div className="vs-badge" style={{ gridColumn: 2, gridRow: 1 }}>
                VS
              </div>
            </div>

            <button
              type="button"
              className="btn-primary full-width"
              onClick={() => {
                setDuel(null);
                setActiveTab('challenge');
              }}
            >
              Retour aux défis
            </button>
          </div>
        </div>
      );
    }
  }

  // Solo Scenario Player
  if (activeScenario) {
    return (
      <div className="app-shell" data-accent={activeProfile.accent}>
        <ScenarioPlayer
          scenario={activeScenario}
          profile={activeProfile}
          onComplete={(summary) => handleScenarioComplete(activeProfile.id, summary)}
          onExit={() => setActiveScenario(null)}
        />
      </div>
    );
  }

  // Twin Profile Picker
  if (showPicker) {
    return (
      <div className="app-shell">
        <ProfilePicker
          profiles={appData.profiles}
          isInstalled={pwaInstall.isInstalled}
          onOpenInstall={() => setShowInstallModal(true)}
          onSelectProfile={handleSelectProfile}
          onUpdateProfile={handleUpdateProfile}
        />
        {showInstallModal && (
          <InstallModal
            platform={pwaInstall.platform}
            isIosNonSafari={pwaInstall.isIosNonSafari}
            canNativeInstall={pwaInstall.canNativeInstall}
            onTriggerNativeInstall={pwaInstall.triggerNativeInstall}
            onClose={() => setShowInstallModal(false)}
          />
        )}
      </div>
    );
  }

  return (
    <div className="app-shell" data-accent={activeProfile.accent}>
      {activeTab === 'missions' && (
        <ScenarioList
          profile={activeProfile}
          scenarios={ALL_SCENARIOS}
          isOffline={isOffline}
          isInstalled={pwaInstall.isInstalled}
          onOpenInstall={() => setShowInstallModal(true)}
          onStartScenario={(s) => setActiveScenario(s)}
          onSwitchProfile={() => setShowPicker(true)}
        />
      )}

      {activeTab === 'phrasebook' && <PhrasebookView profile={activeProfile} />}

      {activeTab === 'challenge' && (
        <SisterChallengeView
          profiles={appData.profiles}
          scenarios={ALL_SCENARIOS}
          challenges={appData.sisterChallenges}
          onStartDuel={(scenario) =>
            setDuel({ scenario, stage: 'p1', p1Summary: null, p2Summary: null })
          }
        />
      )}

      {activeTab === 'profile' && (
        <ProfileSettingsView
          profile={activeProfile}
          appData={appData}
          isInstalled={pwaInstall.isInstalled}
          onOpenInstall={() => setShowInstallModal(true)}
          onUpdateProfile={handleUpdateProfile}
          onImportData={(next) => setAppData(next)}
          onResetProfile={(id) => setAppData((prev) => resetProfileProgress(prev, id))}
          onSwitchProfile={() => setShowPicker(true)}
          onToast={showToast}
        />
      )}

      <BottomNav activeTab={activeTab} onChangeTab={setActiveTab} />

      {showInstallModal && (
        <InstallModal
          platform={pwaInstall.platform}
          isIosNonSafari={pwaInstall.isIosNonSafari}
          canNativeInstall={pwaInstall.canNativeInstall}
          onTriggerNativeInstall={pwaInstall.triggerNativeInstall}
          onClose={() => setShowInstallModal(false)}
        />
      )}

      {toast && (
        <div className="toast" role="status" aria-live="polite">
          {toast}
        </div>
      )}
    </div>
  );
}

export default App;
