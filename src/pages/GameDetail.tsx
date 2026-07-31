import { format } from 'date-fns';
import { ArrowLeft, Trash2, Play } from 'lucide-react';
import { Layout } from '../components/Layout';
import { useStore } from '../store';
import { fgPct, teamColor, teamName } from '../lib/stats';
import type { GamePlayerLine, PlayerStats } from '../types';

export function GameDetail({ gameId }: { gameId: string }) {
  const game = useStore((s) => s.games.find((g) => g.id === gameId));
  const teams = useStore((s) => s.teams);
  const players = useStore((s) => s.players);
  const setView = useStore((s) => s.setView);
  const deleteGame = useStore((s) => s.deleteGame);

  if (!game) {
    return (
      <Layout>
        <div className="empty card">
          <h3>Game not found</h3>
          <button type="button" className="btn btn-secondary" onClick={() => setView({ name: 'history' })}>
            Back to history
          </button>
        </div>
      </Layout>
    );
  }

  const homeC = teamColor(teams, game.homeTeamId);
  const awayC = teamColor(teams, game.awayTeamId);

  return (
    <Layout wide>
      <div className="box-header">
        <div className="row">
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            onClick={() => setView({ name: 'history' })}
          >
            <ArrowLeft size={16} />
            History
          </button>
        </div>
        <div className="row">
          {game.status !== 'final' && (
            <button
              type="button"
              className="btn btn-primary btn-sm"
              onClick={() => setView({ name: 'scorekeeper', gameId: game.id })}
            >
              <Play size={14} />
              Resume
            </button>
          )}
          <button
            type="button"
            className="btn btn-danger btn-sm"
            onClick={() => {
              if (confirm('Delete this game?')) deleteGame(game.id);
            }}
          >
            <Trash2 size={14} />
            Delete
          </button>
        </div>
      </div>

      <div className="scoreboard">
        <div className="score-team">
          <div className="team-name">
            <span className="team-dot" style={{ background: homeC, ['--dot' as string]: homeC }} />
            {teamName(teams, game.homeTeamId)}
          </div>
          <div className="score-num" style={{ color: homeC }}>{game.homeScore}</div>
        </div>
        <div className="score-mid">
          <span className={`badge ${game.status === 'final' ? 'badge-final' : game.status === 'live' ? 'badge-live' : 'badge-setup'}`}>
            {game.status === 'final' ? 'Final' : game.status === 'live' ? '● Live' : 'Setup'}
          </span>
          <span className="dim" style={{ fontSize: '0.8rem' }}>
            {format(new Date(game.date), 'MMM d, yyyy · h:mm a')}
          </span>
          {game.location && <span className="dim" style={{ fontSize: '0.8rem' }}>{game.location}</span>}
        </div>
        <div className="score-team away">
          <div className="team-name">
            <span className="team-dot" style={{ background: awayC, ['--dot' as string]: awayC }} />
            {teamName(teams, game.awayTeamId)}
          </div>
          <div className="score-num" style={{ color: awayC }}>{game.awayScore}</div>
        </div>
      </div>

      <BoxScoreTable
        title={teamName(teams, game.homeTeamId)}
        color={homeC}
        lines={game.homePlayers}
        players={players}
        teamStats={game.homeTeamStats}
      />
      <BoxScoreTable
        title={teamName(teams, game.awayTeamId)}
        color={awayC}
        lines={game.awayPlayers}
        players={players}
        teamStats={game.awayTeamStats}
      />
    </Layout>
  );
}

function BoxScoreTable({
  title,
  color,
  lines,
  players,
  teamStats,
}: {
  title: string;
  color: string;
  lines: GamePlayerLine[];
  players: { id: string; name: string; number: string }[];
  teamStats: PlayerStats;
}) {
  const rows = lines
    .map((l) => ({
      line: l,
      player: players.find((p) => p.id === l.playerId),
    }))
    .filter((r) => r.player)
    .sort((a, b) => b.line.stats.points - a.line.stats.points);

  const totals = rows.reduce(
    (acc, r) => {
      (Object.keys(acc) as (keyof PlayerStats)[]).forEach((k) => {
        acc[k] += r.line.stats[k];
      });
      return acc;
    },
    { ...teamStats } as PlayerStats,
  );

  // Prefer summed player stats for display totals when players have points
  const displayTotals = rows.some((r) => r.line.stats.points > 0)
    ? rows.reduce(
        (acc, r) => {
          (Object.keys(acc) as (keyof PlayerStats)[]).forEach((k) => {
            acc[k] += r.line.stats[k];
          });
          return acc;
        },
        {
          points: 0, fgm: 0, fga: 0, tpm: 0, tpa: 0, ftm: 0, fta: 0,
          rebounds: 0, assists: 0, steals: 0, blocks: 0, turnovers: 0, fouls: 0,
        } as PlayerStats,
      )
    : totals;

  return (
    <div className="box-score-block">
      <h3>
        <span className="team-dot" style={{ background: color, ['--dot' as string]: color }} />
        {title}
      </h3>
      <div className="table-wrap">
        <table className="data">
          <thead>
            <tr>
              <th>Player</th>
              <th className="num">PTS</th>
              <th className="num">FGM</th>
              <th className="num">FGA</th>
              <th className="num">FG%</th>
              <th className="num">3PM</th>
              <th className="num">3PA</th>
              <th className="num">FTM</th>
              <th className="num">FTA</th>
              <th className="num">REB</th>
              <th className="num">AST</th>
              <th className="num">STL</th>
              <th className="num">BLK</th>
              <th className="num">TO</th>
              <th className="num">PF</th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ line, player }) => (
              <tr key={line.playerId}>
                <td>
                  <span className="dim mono">#{player!.number}</span>{' '}
                  {player!.name}
                </td>
                <StatCells s={line.stats} />
              </tr>
            ))}
            <tr style={{ fontWeight: 700, background: 'rgba(0,0,0,0.15)' }}>
              <td>TOTALS</td>
              <StatCells s={displayTotals} />
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}

function StatCells({ s }: { s: PlayerStats }) {
  return (
    <>
      <td className="num">{s.points}</td>
      <td className="num">{s.fgm}</td>
      <td className="num">{s.fga}</td>
      <td className="num">{fgPct(s.fgm, s.fga)}</td>
      <td className="num">{s.tpm}</td>
      <td className="num">{s.tpa}</td>
      <td className="num">{s.ftm}</td>
      <td className="num">{s.fta}</td>
      <td className="num">{s.rebounds}</td>
      <td className="num">{s.assists}</td>
      <td className="num">{s.steals}</td>
      <td className="num">{s.blocks}</td>
      <td className="num">{s.turnovers}</td>
      <td className="num">{s.fouls}</td>
    </>
  );
}

