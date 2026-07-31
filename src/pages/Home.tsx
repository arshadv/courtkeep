import {
  ClipboardList,
  History,
  Trophy,
  TableProperties,
  Play,
  RotateCcw,
} from 'lucide-react';
import { format } from 'date-fns';
import { Layout } from '../components/Layout';
import { TeamBadge } from '../components/TeamBadge';
import { useStore } from '../store';

export function Home() {
  const setView = useStore((s) => s.setView);
  const games = useStore((s) => s.games);
  const teams = useStore((s) => s.teams);
  const tournaments = useStore((s) => s.tournaments);
  const leagues = useStore((s) => s.leagues);
  const resetDemoData = useStore((s) => s.resetDemoData);

  const live = games.filter((g) => g.status === 'live');
  const recent = games
    .filter((g) => g.status === 'final')
    .slice()
    .sort((a, b) => +new Date(b.date) - +new Date(a.date))
    .slice(0, 3);

  return (
    <Layout>
      <div className="hero">
        <div className="hero-card">
          <h1>Rec league stats, without the friction.</h1>
          <p>
            Tap-first live scorekeeping for team and player stats, plus game
            history, league standings, and tournament brackets — all in one place.
          </p>
          <div className="hero-actions">
            <button
              type="button"
              className="btn btn-primary btn-lg"
              onClick={() => setView({ name: 'scorekeeper' })}
            >
              <Play size={18} />
              Start scorekeeping
            </button>
            <button
              type="button"
              className="btn btn-secondary btn-lg"
              onClick={() => setView({ name: 'tournaments' })}
            >
              <Trophy size={18} />
              Brackets
            </button>
          </div>
        </div>
        <div className="stack">
          <div className="stat-tile">
            <div className="label">Teams</div>
            <div className="value">{teams.length}</div>
          </div>
          <div className="stat-tile">
            <div className="label">Games logged</div>
            <div className="value">{games.length}</div>
          </div>
          <div className="stat-tile">
            <div className="label">Live now</div>
            <div className="value" style={{ color: live.length ? 'var(--danger)' : undefined }}>
              {live.length}
            </div>
          </div>
        </div>
      </div>

      {live.length > 0 && (
        <>
          <div className="section-title">
            <h2>Live games</h2>
          </div>
          <div className="game-list" style={{ marginBottom: '1.5rem' }}>
            {live.map((g) => (
              <button
                key={g.id}
                type="button"
                className="game-row"
                onClick={() => setView({ name: 'scorekeeper', gameId: g.id })}
              >
                <div className="game-matchup">
                  <div className="line">
                    <TeamBadge teamId={g.homeTeamId} />
                    <span className="score">{g.homeScore}</span>
                  </div>
                  <div className="line">
                    <TeamBadge teamId={g.awayTeamId} />
                    <span className="score">{g.awayScore}</span>
                  </div>
                </div>
                <div className="game-meta">
                  <span className="badge badge-live">● Live</span>
                  <span>P{g.period}</span>
                </div>
              </button>
            ))}
          </div>
        </>
      )}

      <div className="section-title">
        <h2>Jump in</h2>
      </div>
      <div className="quick-links">
        <button type="button" className="quick-link" onClick={() => setView({ name: 'scorekeeper' })}>
          <span className="icon-wrap"><ClipboardList size={20} /></span>
          <span>
            <h3>Live scorekeeper</h3>
            <p>Minimal-click player & team stats mid-game</p>
          </span>
        </button>
        <button type="button" className="quick-link" onClick={() => setView({ name: 'history' })}>
          <span className="icon-wrap"><History size={20} /></span>
          <span>
            <h3>Game history</h3>
            <p>{games.filter((g) => g.status === 'final').length} completed games</p>
          </span>
        </button>
        <button type="button" className="quick-link" onClick={() => setView({ name: 'standings' })}>
          <span className="icon-wrap"><TableProperties size={20} /></span>
          <span>
            <h3>League standings</h3>
            <p>{leagues[0]?.name ?? 'Standings'} — edit or auto-update</p>
          </span>
        </button>
        <button type="button" className="quick-link" onClick={() => setView({ name: 'tournaments' })}>
          <span className="icon-wrap"><Trophy size={20} /></span>
          <span>
            <h3>Tournaments</h3>
            <p>{tournaments.length} bracket{tournaments.length === 1 ? '' : 's'}</p>
          </span>
        </button>
      </div>

      {recent.length > 0 && (
        <>
          <div className="section-title">
            <h2>Recent results</h2>
            <button type="button" className="btn btn-ghost btn-sm" onClick={() => setView({ name: 'history' })}>
              View all
            </button>
          </div>
          <div className="game-list">
            {recent.map((g) => {
              const homeWin = g.homeScore > g.awayScore;
              const awayWin = g.awayScore > g.homeScore;
              return (
                <button
                  key={g.id}
                  type="button"
                  className="game-row"
                  onClick={() => setView({ name: 'game-detail', gameId: g.id })}
                >
                  <div className="game-matchup">
                    <div className={`line ${homeWin ? 'winner' : 'loser'}`}>
                      <TeamBadge teamId={g.homeTeamId} />
                      <span className="score">{g.homeScore}</span>
                    </div>
                    <div className={`line ${awayWin ? 'winner' : 'loser'}`}>
                      <TeamBadge teamId={g.awayTeamId} />
                      <span className="score">{g.awayScore}</span>
                    </div>
                  </div>
                  <div className="game-meta">
                    <span className="badge badge-final">Final</span>
                    <span>{format(new Date(g.date), 'MMM d')}</span>
                  </div>
                </button>
              );
            })}
          </div>
        </>
      )}

      <div className="divider" />
      <div className="row">
        <p className="hint">
          Data is saved in this browser. Share the link — no install required.
        </p>
        <span className="spacer" />
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => {
            if (confirm('Reset all data to the demo league?')) resetDemoData();
          }}
        >
          <RotateCcw size={14} />
          Reset demo data
        </button>
      </div>
    </Layout>
  );
}
