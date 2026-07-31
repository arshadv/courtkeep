import { useMemo, useState } from 'react';
import {
  Undo2,
  Play,
  Flag,
  ChevronLeft,
  ChevronRight,
  Plus,
} from 'lucide-react';
import { Layout } from '../components/Layout';
import { Modal } from '../components/Modal';
import { TeamBadge } from '../components/TeamBadge';
import { useStore } from '../store';
import type { PlayerStats, Side } from '../types';
import { teamColor, teamName } from '../lib/stats';

type StatButton = {
  label: string;
  sub: string;
  deltas: Partial<PlayerStats>;
  scoreDelta: number;
  points?: boolean;
  neg?: boolean;
};

const STAT_BUTTONS: StatButton[] = [
  { label: '+2', sub: 'Made 2PT', deltas: { points: 2, fgm: 1, fga: 1 }, scoreDelta: 2, points: true },
  { label: '+3', sub: 'Made 3PT', deltas: { points: 3, fgm: 1, fga: 1, tpm: 1, tpa: 1 }, scoreDelta: 3, points: true },
  { label: '+1', sub: 'Made FT', deltas: { points: 1, ftm: 1, fta: 1 }, scoreDelta: 1, points: true },
  { label: 'Miss 2', sub: 'Missed FG', deltas: { fga: 1 }, scoreDelta: 0 },
  { label: 'Miss 3', sub: 'Missed 3', deltas: { fga: 1, tpa: 1 }, scoreDelta: 0 },
  { label: 'Miss FT', sub: 'Missed FT', deltas: { fta: 1 }, scoreDelta: 0 },
  { label: 'REB', sub: 'Rebound', deltas: { rebounds: 1 }, scoreDelta: 0 },
  { label: 'AST', sub: 'Assist', deltas: { assists: 1 }, scoreDelta: 0 },
  { label: 'STL', sub: 'Steal', deltas: { steals: 1 }, scoreDelta: 0 },
  { label: 'BLK', sub: 'Block', deltas: { blocks: 1 }, scoreDelta: 0 },
  { label: 'TO', sub: 'Turnover', deltas: { turnovers: 1 }, scoreDelta: 0 },
  { label: 'PF', sub: 'Foul', deltas: { fouls: 1 }, scoreDelta: 0 },
];

export function Scorekeeper({ gameId }: { gameId?: string }) {
  const games = useStore((s) => s.games);
  const teams = useStore((s) => s.teams);
  const players = useStore((s) => s.players);
  const createGame = useStore((s) => s.createGame);
  const startGame = useStore((s) => s.startGame);
  const finalizeGame = useStore((s) => s.finalizeGame);
  const setPeriod = useStore((s) => s.setPeriod);
  const recordStat = useStore((s) => s.recordStat);
  const undoLast = useStore((s) => s.undoLast);
  const undoStack = useStore((s) => s.undoStack);
  const selectedPlayerId = useStore((s) => s.selectedPlayerId);
  const setSelectedPlayer = useStore((s) => s.setSelectedPlayer);
  const activeSide = useStore((s) => s.activeSide);
  const setActiveSide = useStore((s) => s.setActiveSide);
  const setView = useStore((s) => s.setView);

  const [showNew, setShowNew] = useState(!gameId);
  const [homeId, setHomeId] = useState(teams[0]?.id ?? '');
  const [awayId, setAwayId] = useState(teams[1]?.id ?? '');
  const [lastLabel, setLastLabel] = useState('');

  const liveGames = games.filter((g) => g.status === 'live' || g.status === 'setup');
  const game = games.find((g) => g.id === gameId) ?? liveGames[0];

  const homePlayers = useMemo(() => {
    if (!game) return [];
    return game.homePlayers
      .map((l) => ({ line: l, player: players.find((p) => p.id === l.playerId)! }))
      .filter((x) => x.player);
  }, [game, players]);

  const awayPlayers = useMemo(() => {
    if (!game) return [];
    return game.awayPlayers
      .map((l) => ({ line: l, player: players.find((p) => p.id === l.playerId)! }))
      .filter((x) => x.player);
  }, [game, players]);

  const activeLines = activeSide === 'home' ? homePlayers : awayPlayers;

  function handleCreate() {
    if (!homeId || !awayId || homeId === awayId) return;
    const id = createGame(homeId, awayId);
    startGame(id);
    setShowNew(false);
    setView({ name: 'scorekeeper', gameId: id });
  }

  function tapStat(btn: StatButton) {
    if (!game || game.status === 'final') return;
    if (game.status === 'setup') startGame(game.id);
    const player = selectedPlayerId
      ? players.find((p) => p.id === selectedPlayerId)
      : null;
    const name = player?.name?.split(' ').pop() ?? 'Team';
    const label = `${name} ${btn.label}`;
    recordStat(game.id, activeSide, selectedPlayerId, btn.deltas, btn.scoreDelta, label);
    setLastLabel(label);
  }

  if (!game || showNew) {
    return (
      <Layout>
        <div className="page-header">
          <div>
            <h1>Live scorekeeper</h1>
            <p>Pick two teams and start tracking with one-tap stats.</p>
          </div>
        </div>

        {liveGames.length > 0 && (
          <>
            <h2 style={{ marginBottom: '0.75rem' }}>Resume a game</h2>
            <div className="game-list" style={{ marginBottom: '1.5rem' }}>
              {liveGames.map((g) => (
                <button
                  key={g.id}
                  type="button"
                  className="game-row"
                  onClick={() => {
                    setShowNew(false);
                    setView({ name: 'scorekeeper', gameId: g.id });
                  }}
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
                    <span className={`badge ${g.status === 'live' ? 'badge-live' : 'badge-setup'}`}>
                      {g.status === 'live' ? '● Live' : 'Setup'}
                    </span>
                  </div>
                </button>
              ))}
            </div>
          </>
        )}

        <div className="card" style={{ maxWidth: 480 }}>
          <h2>New game</h2>
          <div className="stack" style={{ marginTop: '1rem' }}>
            <div className="field">
              <label>Home team</label>
              <select className="select" value={homeId} onChange={(e) => setHomeId(e.target.value)}>
                {teams.map((t) => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
            </div>
            <div className="field">
              <label>Away team</label>
              <select className="select" value={awayId} onChange={(e) => setAwayId(e.target.value)}>
                {teams.map((t) => (
                  <option key={t.id} value={t.id}>{t.name}</option>
                ))}
              </select>
            </div>
            <button
              type="button"
              className="btn btn-primary btn-lg"
              disabled={!homeId || !awayId || homeId === awayId}
              onClick={handleCreate}
            >
              <Play size={18} />
              Tip off
            </button>
          </div>
        </div>
      </Layout>
    );
  }

  const homeC = teamColor(teams, game.homeTeamId);
  const awayC = teamColor(teams, game.awayTeamId);
  const lastUndo = undoStack.filter((a) => a.gameId === game.id).at(-1);

  return (
    <Layout wide full={false}>
      <div className="sk-toolbar">
        <button
          type="button"
          className="btn btn-ghost btn-sm"
          onClick={() => setShowNew(true)}
        >
          <Plus size={14} />
          New
        </button>
        {game.status === 'live' && (
          <span className="badge badge-live">● Live</span>
        )}
        {game.status === 'setup' && (
          <span className="badge badge-setup">Ready</span>
        )}
        {game.status === 'final' && (
          <span className="badge badge-final">Final</span>
        )}
        <span className="spacer" />
        <div className="row">
          <button
            type="button"
            className="btn btn-secondary btn-sm btn-icon"
            disabled={game.period <= 1 || game.status === 'final'}
            onClick={() => setPeriod(game.id, game.period - 1)}
            aria-label="Previous period"
          >
            <ChevronLeft size={16} />
          </button>
          <span className="period-pill">Period {game.period}</span>
          <button
            type="button"
            className="btn btn-secondary btn-sm btn-icon"
            disabled={game.status === 'final'}
            onClick={() => setPeriod(game.id, game.period + 1)}
            aria-label="Next period"
          >
            <ChevronRight size={16} />
          </button>
        </div>
        <button
          type="button"
          className="btn btn-secondary btn-sm"
          disabled={!lastUndo}
          onClick={() => {
            undoLast();
            setLastLabel(lastUndo ? `Undid ${lastUndo.label}` : '');
          }}
        >
          <Undo2 size={14} />
          Undo
        </button>
        {game.status !== 'final' ? (
          <button
            type="button"
            className="btn btn-success btn-sm"
            onClick={() => {
              if (confirm('End game and lock the box score?')) {
                finalizeGame(game.id);
                setView({ name: 'game-detail', gameId: game.id });
              }
            }}
          >
            <Flag size={14} />
            Final
          </button>
        ) : (
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => setView({ name: 'game-detail', gameId: game.id })}
          >
            Box score
          </button>
        )}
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
          <span className="period-pill">
            {game.status === 'final' ? 'FINAL' : `P${game.period}`}
          </span>
          <span className="dim" style={{ fontSize: '0.75rem' }}>vs</span>
        </div>
        <div className="score-team away">
          <div className="team-name">
            <span className="team-dot" style={{ background: awayC, ['--dot' as string]: awayC }} />
            {teamName(teams, game.awayTeamId)}
          </div>
          <div className="score-num" style={{ color: awayC }}>{game.awayScore}</div>
        </div>
      </div>

      <div className="sk-layout">
        <div>
          <div className="side-tabs">
            <SideTab
              side="home"
              active={activeSide}
              label={teamName(teams, game.homeTeamId)}
              score={game.homeScore}
              onClick={() => setActiveSide('home')}
            />
            <SideTab
              side="away"
              active={activeSide}
              label={teamName(teams, game.awayTeamId)}
              score={game.awayScore}
              onClick={() => setActiveSide('away')}
            />
          </div>

          <p className="hint" style={{ marginBottom: '0.5rem' }}>
            1. Tap a player · 2. Tap a stat — that&apos;s it
          </p>

          <div className="player-grid">
            <button
              type="button"
              className={`player-chip ${selectedPlayerId === null ? 'selected' : ''}`}
              onClick={() => setSelectedPlayer(null)}
            >
              <span className="num">TEAM</span>
              <span className="name">Team only</span>
              <span className="pts">no player credit</span>
            </button>
            {activeLines.map(({ line, player }) => (
              <button
                key={player.id}
                type="button"
                className={`player-chip ${selectedPlayerId === player.id ? 'selected' : ''}`}
                onClick={() => setSelectedPlayer(player.id)}
              >
                <span className="num">#{player.number}</span>
                <span className="name">{player.name}</span>
                <span className="pts">{line.stats.points} PTS</span>
              </button>
            ))}
          </div>

          <div className="stat-pad">
            {STAT_BUTTONS.map((btn) => (
              <button
                key={btn.label}
                type="button"
                className={`stat-btn ${btn.points ? 'points' : ''} ${btn.neg ? 'neg' : ''}`}
                disabled={game.status === 'final'}
                onClick={() => tapStat(btn)}
              >
                <span className="label">{btn.label}</span>
                <span className="sub">{btn.sub}</span>
              </button>
            ))}
          </div>

          <div className="undo-toast">{lastLabel || (lastUndo ? `Last: ${lastUndo.label}` : 'Tap stats to record')}</div>
        </div>

        <aside className="card sk-sidebar">
          <h3>Live box</h3>
          <MiniBox
            lines={activeSide === 'home' ? homePlayers : awayPlayers}
          />
        </aside>
      </div>

      {showNew && (
        <Modal title="Switch game" onClose={() => setShowNew(false)}>
          <p className="muted">Close to keep scoring the current game.</p>
        </Modal>
      )}
    </Layout>
  );
}

function SideTab({
  side,
  active,
  label,
  score,
  onClick,
}: {
  side: Side;
  active: Side;
  label: string;
  score: number;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      className={`side-tab ${side} ${active === side ? 'active' : ''}`}
      onClick={onClick}
    >
      {label} · {score}
    </button>
  );
}

function MiniBox({
  lines,
}: {
  lines: { line: { stats: PlayerStats }; player: { name: string; number: string } }[];
}) {
  const sorted = [...lines].sort((a, b) => b.line.stats.points - a.line.stats.points);
  return (
    <table className="live-box">
      <thead>
        <tr>
          <th>Player</th>
          <th>PTS</th>
          <th>REB</th>
          <th>AST</th>
          <th>PF</th>
        </tr>
      </thead>
      <tbody>
        {sorted.map(({ line, player }) => (
          <tr key={player.number + player.name}>
            <td className="name-cell">
              #{player.number} {player.name.split(' ').pop()}
            </td>
            <td>{line.stats.points}</td>
            <td>{line.stats.rebounds}</td>
            <td>{line.stats.assists}</td>
            <td>{line.stats.fouls}</td>
          </tr>
        ))}
        {sorted.length === 0 && (
          <tr>
            <td colSpan={5} className="dim">No roster</td>
          </tr>
        )}
      </tbody>
    </table>
  );
}
