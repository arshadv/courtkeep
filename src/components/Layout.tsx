import type { ReactNode } from 'react';
import {
  Home,
  ClipboardList,
  History,
  Trophy,
  TableProperties,
  Users,
} from 'lucide-react';
import { useStore } from '../store';
import type { View } from '../types';

const NAV: { view: View['name']; label: string; icon: typeof Home }[] = [
  { view: 'home', label: 'Home', icon: Home },
  { view: 'scorekeeper', label: 'Live', icon: ClipboardList },
  { view: 'history', label: 'History', icon: History },
  { view: 'standings', label: 'Standings', icon: TableProperties },
  { view: 'tournaments', label: 'Brackets', icon: Trophy },
  { view: 'teams', label: 'Teams', icon: Users },
];

export function Layout({ children, wide, full }: { children: ReactNode; wide?: boolean; full?: boolean }) {
  const view = useStore((s) => s.view);
  const setView = useStore((s) => s.setView);

  const active = view.name === 'game-detail'
    ? 'history'
    : view.name === 'tournament-detail'
      ? 'tournaments'
      : view.name;

  return (
    <div className="app-shell">
      <header className="topbar">
        <button className="brand" onClick={() => setView({ name: 'home' })} type="button">
          <span className="brand-mark">CK</span>
          CourtKeep
        </button>
        <nav className="nav">
          {NAV.map(({ view: name, label, icon: Icon }) => (
            <button
              key={name}
              type="button"
              className={`nav-btn ${active === name ? 'active' : ''}`}
              onClick={() => setView({ name } as View)}
            >
              <Icon size={16} strokeWidth={2.25} />
              <span className="label">{label}</span>
            </button>
          ))}
        </nav>
      </header>
      <main className={`main ${full ? 'full' : wide ? 'wide' : ''}`}>{children}</main>
    </div>
  );
}
