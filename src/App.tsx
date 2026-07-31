import { useStore } from './store';
import { Home } from './pages/Home';
import { Scorekeeper } from './pages/Scorekeeper';
import { History } from './pages/History';
import { GameDetail } from './pages/GameDetail';
import { Standings } from './pages/Standings';
import { Tournaments } from './pages/Tournaments';
import { TournamentDetail } from './pages/TournamentDetail';
import { Teams } from './pages/Teams';

export default function App() {
  const view = useStore((s) => s.view);

  switch (view.name) {
    case 'home':
      return <Home />;
    case 'scorekeeper':
      return <Scorekeeper gameId={view.gameId} />;
    case 'history':
      return <History />;
    case 'game-detail':
      return <GameDetail gameId={view.gameId} />;
    case 'standings':
      return <Standings />;
    case 'tournaments':
      return <Tournaments />;
    case 'tournament-detail':
      return <TournamentDetail tournamentId={view.tournamentId} />;
    case 'teams':
      return <Teams />;
    default:
      return <Home />;
  }
}
