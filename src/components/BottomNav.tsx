import { BookNavIcon, CompassNavIcon, DuelNavIcon, UserNavIcon } from './Icons';

export type NavTab = 'missions' | 'phrasebook' | 'challenge' | 'profile';

export function BottomNav({
  activeTab,
  onChangeTab,
}: {
  activeTab: NavTab;
  onChangeTab: (tab: NavTab) => void;
}) {
  const items: Array<{ id: NavTab; label: string; icon: React.ReactNode }> = [
    { id: 'missions', label: 'Missions', icon: <CompassNavIcon /> },
    { id: 'phrasebook', label: 'Carnet', icon: <BookNavIcon /> },
    { id: 'challenge', label: 'Défi', icon: <DuelNavIcon /> },
    { id: 'profile', label: 'Profil', icon: <UserNavIcon /> },
  ];

  return (
    <nav className="bottom-nav" aria-label="Navigation principale">
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          id={`nav-${item.id}`}
          className={`nav-item ${activeTab === item.id ? 'active' : ''}`}
          aria-current={activeTab === item.id ? 'page' : undefined}
          onClick={() => onChangeTab(item.id)}
        >
          {item.icon}
          <span>{item.label}</span>
        </button>
      ))}
    </nav>
  );
}
