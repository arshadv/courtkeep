import { format } from 'date-fns';
import { Layout } from '../components/Layout';
import { TeamBadge } from '../components/TeamBadge';
import { useStore } from '../store';

export function History() {
  const games = useStore((s) => s.games);
  const setView = useStore((s) => s.setView);

  const sorted = [...games].sort(
    (a, b) => +new Date(b.date) - +new Date(a.date),
  );

  return (
    <Layout>
      <div className="page-header">
        <div>
          <h1>Game history</h1>
          <p>Past and in-progress games with full box scores.</p>
        </div>
        <button
          type="button"
          className="btn btn-primary"
          onClick={() => setView({ name: 'scorekeeper' })}
        >
          New game
        </button>
      </div>

      {sorted.length === 0 ? (
        <div className="empty card">
          <h3>No games yet</h3>
          <p>Start a live game from the scorekeeper to build history.</p>
        </div>
      ) : (
        <div className="game-list">
          {sorted.map((g) => {
            const homeWin = g.status === 'final' && g.homeScore > g.awayScore;
            const awayWin = g.status === 'final' && g.awayScore > g.homeScore;
            return (
              <button
                key={g.id}
                type="button"
                className="game-row"
                onClick={() =>
                  g.status === 'live' || g.status === 'setup'
                    ? setView({ name: 'scorekeeper', gameId: g.id })
                    : setView({ name: 'game-detail', gameId: g.id })
                }
              >
                <div className="game-matchup">
                  <div className={`line ${homeWin ? 'winner' : g.status === 'final' ? 'loser' : ''}`}>
                    <TeamBadge teamId={g.homeTeamId} />
                    <span className="score">{g.homeScore}</span>
                  </div>
                  <div className={`line ${awayWin ? 'winner' : g.status === 'final' ? 'loser' : ''}`}>
                    <TeamBadge teamId={g.awayTeamId} />
                    <span className="score">{g.awayScore}</span>
                  </div>
                </div>
                <div className="game-meta">
                  {g.status === 'live' && <span className="badge badge-live">● Live</span>}
                  {g.status === 'setup' && <span className="badge badge-setup">Setup</span>}
                  {g.status === 'final' && <span className="badge badge-final">Final</span>}
                  <span>{format(new Date(g.date), 'MMM d, yyyy')}</span>
                  {g.location && <span className="dim">{g.location}</span>}
                </div>
              </button>
            );
          })}
        </div>
      )}
    </Layout>
  );
}
