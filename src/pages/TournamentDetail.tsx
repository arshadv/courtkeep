import { useState } from 'react';
import { ArrowLeft, Play, Check } from 'lucide-react';
import { Layout } from '../components/Layout';
import { useStore } from '../store';
import { ROUND_LABEL } from '../lib/bracket';
import { teamName, teamColor } from '../lib/stats';
import type { BracketMatch, BracketRound, Team } from '../types';

const ROUND_ORDER: BracketRound[] = ['QF', 'SF', 'F', '3P', 'R16'];

export function TournamentDetail({ tournamentId }: { tournamentId: string }) {
  const tournament = useStore((s) =>
    s.tournaments.find((t) => t.id === tournamentId),
  );
  const teams = useStore((s) => s.teams);
  const setView = useStore((s) => s.setView);
  const setMatchScore = useStore((s) => s.setMatchScore);
  const createGame = useStore((s) => s.createGame);
  const startGame = useStore((s) => s.startGame);
  const linkGameToMatch = useStore((s) => s.linkGameToMatch);

  const [editing, setEditing] = useState<string | null>(null);
  const [homeScore, setHomeScore] = useState('');
  const [awayScore, setAwayScore] = useState('');

  if (!tournament) {
    return (
      <Layout>
        <div className="empty card">
          <h3>Tournament not found</h3>
          <button type="button" className="btn btn-secondary" onClick={() => setView({ name: 'tournaments' })}>
            Back
          </button>
        </div>
      </Layout>
    );
  }

  const rounds = ROUND_ORDER.filter((r) =>
    tournament.matches.some((m) => m.round === r),
  );

  const champion = teams.find((t) => t.id === tournament.championId);

  function beginEdit(m: BracketMatch) {
    setEditing(m.id);
    setHomeScore(m.homeScore != null ? String(m.homeScore) : '');
    setAwayScore(m.awayScore != null ? String(m.awayScore) : '');
  }

  function submitScore(matchId: string) {
    const hs = parseInt(homeScore, 10);
    const as = parseInt(awayScore, 10);
    if (Number.isNaN(hs) || Number.isNaN(as)) return;
    setMatchScore(tournament!.id, matchId, hs, as);
    setEditing(null);
  }

  function startLive(m: BracketMatch) {
    if (!m.homeTeamId || !m.awayTeamId) return;
    const gameId = createGame(m.homeTeamId, m.awayTeamId, {
      tournamentId: tournament!.id,
      bracketMatchId: m.id,
    });
    linkGameToMatch(tournament!.id, m.id, gameId);
    startGame(gameId);
    setView({ name: 'scorekeeper', gameId });
  }

  return (
    <Layout wide>
      <div className="page-header">
        <div>
          <button
            type="button"
            className="btn btn-ghost btn-sm"
            style={{ marginBottom: '0.5rem', paddingLeft: 0 }}
            onClick={() => setView({ name: 'tournaments' })}
          >
            <ArrowLeft size={16} />
            All tournaments
          </button>
          <h1>{tournament.name}</h1>
          <p>
            {tournament.size}-team single elimination
            {champion ? ` · Champion: ${champion.name}` : ''}
          </p>
        </div>
        {champion && (
          <div className="card" style={{ padding: '0.85rem 1.1rem' }}>
            <div className="label dim" style={{ fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.06em', fontWeight: 700 }}>
              Champion
            </div>
            <div className="row" style={{ marginTop: 4 }}>
              <span
                className="team-dot"
                style={{ background: champion.color, ['--dot' as string]: champion.color }}
              />
              <strong>{champion.name}</strong>
            </div>
          </div>
        )}
      </div>

      <div className="bracket">
        {rounds.map((round) => {
          const matches = tournament.matches
            .filter((m) => m.round === round)
            .sort((a, b) => a.position - b.position);
          return (
            <div key={round} className="bracket-round">
              <div className="bracket-round-title">{ROUND_LABEL[round] ?? round}</div>
              {matches.map((m) => {
                const canScore = !!(m.homeTeamId && m.awayTeamId);
                const isEdit = editing === m.id;
                return (
                  <div
                    key={m.id}
                    className={`bracket-match ${m.winnerId ? 'complete' : ''}`}
                  >
                    <Slot
                      teamId={m.homeTeamId}
                      score={m.homeScore}
                      isWinner={m.winnerId === m.homeTeamId}
                      teams={teams}
                    />
                    <Slot
                      teamId={m.awayTeamId}
                      score={m.awayScore}
                      isWinner={m.winnerId === m.awayTeamId}
                      teams={teams}
                    />
                    {canScore && (
                      <div className="bracket-actions">
                        {isEdit ? (
                          <div className="score-entry">
                            <input
                              type="number"
                              min={0}
                              value={homeScore}
                              onChange={(e) => setHomeScore(e.target.value)}
                              aria-label="Home score"
                            />
                            <span className="dim">–</span>
                            <input
                              type="number"
                              min={0}
                              value={awayScore}
                              onChange={(e) => setAwayScore(e.target.value)}
                              aria-label="Away score"
                            />
                            <button
                              type="button"
                              className="btn btn-primary btn-sm"
                              onClick={() => submitScore(m.id)}
                            >
                              <Check size={14} />
                            </button>
                            <button
                              type="button"
                              className="btn btn-ghost btn-sm"
                              onClick={() => setEditing(null)}
                            >
                              Cancel
                            </button>
                          </div>
                        ) : (
                          <>
                            <button
                              type="button"
                              className="btn btn-secondary btn-sm"
                              onClick={() => beginEdit(m)}
                            >
                              {m.winnerId ? 'Edit score' : 'Set score'}
                            </button>
                            {!m.winnerId && (
                              <button
                                type="button"
                                className="btn btn-primary btn-sm"
                                onClick={() => startLive(m)}
                              >
                                <Play size={12} />
                                Live
                              </button>
                            )}
                            {m.gameId && (
                              <button
                                type="button"
                                className="btn btn-ghost btn-sm"
                                onClick={() =>
                                  setView({ name: 'game-detail', gameId: m.gameId! })
                                }
                              >
                                Box
                              </button>
                            )}
                          </>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>

      <p className="hint">
        Set a final score to advance the winner, or tap <strong>Live</strong> to
        score the match with the full scorekeeper (advances the bracket when you hit Final).
      </p>
    </Layout>
  );
}

function Slot({
  teamId,
  score,
  isWinner,
  teams,
}: {
  teamId: string | null;
  score: number | null;
  isWinner: boolean;
  teams: Team[];
}) {
  const color = teamColor(teams, teamId);
  const name = teamName(teams, teamId);
  return (
    <div className={`bracket-slot ${isWinner ? 'winner' : ''}`}>
      {teamId ? (
        <span className="team-dot" style={{ background: color, ['--dot' as string]: color }} />
      ) : null}
      <span className={`seed-name ${teamId ? '' : 'tbd'}`}>{name}</span>
      {score != null && <span className="m-score">{score}</span>}
    </div>
  );
}
