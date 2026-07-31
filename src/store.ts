import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import type {
  Team,
  Player,
  Game,
  League,
  Tournament,
  View,
  Side,
  PlayerStats,
  StatAction,
  StandingRow,
  BracketMatch,
} from './types';
import { EMPTY_STATS } from './types';
import { uid } from './lib/id';
import { addStats, clampStats, computeStandingsFromGames } from './lib/stats';
import { buildBracket, advanceWinner } from './lib/bracket';
import {
  SEED_TEAMS,
  SEED_PLAYERS,
  SEED_LEAGUE,
  SEED_GAMES,
  SEED_TOURNAMENT,
} from './data/seed';

interface AppState {
  teams: Team[];
  players: Player[];
  games: Game[];
  leagues: League[];
  tournaments: Tournament[];
  view: View;
  undoStack: StatAction[];
  selectedPlayerId: string | null;
  activeSide: Side;

  setView: (view: View) => void;
  setSelectedPlayer: (id: string | null) => void;
  setActiveSide: (side: Side) => void;

  // Teams / players
  addTeam: (name: string, abbr: string, color: string) => string;
  updateTeam: (id: string, patch: Partial<Team>) => void;
  addPlayer: (teamId: string, name: string, number: string) => string;
  updatePlayer: (id: string, patch: Partial<Player>) => void;
  removePlayer: (id: string) => void;

  // Games / scorekeeper
  createGame: (homeTeamId: string, awayTeamId: string, opts?: {
    leagueId?: string;
    tournamentId?: string;
    bracketMatchId?: string;
    location?: string;
  }) => string;
  startGame: (gameId: string) => void;
  finalizeGame: (gameId: string) => void;
  setPeriod: (gameId: string, period: number) => void;
  recordStat: (
    gameId: string,
    side: Side,
    playerId: string | null,
    deltas: Partial<PlayerStats>,
    scoreDelta: number,
    label: string,
  ) => void;
  undoLast: () => void;
  deleteGame: (gameId: string) => void;

  // League
  updateStanding: (leagueId: string, teamId: string, patch: Partial<StandingRow>) => void;
  setAutoStandings: (leagueId: string, auto: boolean) => void;
  refreshStandings: (leagueId: string) => void;
  addTeamToLeague: (leagueId: string, teamId: string) => void;

  // Tournaments
  createTournament: (name: string, teamIds: string[], size: 4 | 8) => string;
  setMatchScore: (
    tournamentId: string,
    matchId: string,
    homeScore: number,
    awayScore: number,
  ) => void;
  linkGameToMatch: (tournamentId: string, matchId: string, gameId: string) => void;
  deleteTournament: (id: string) => void;

  resetDemoData: () => void;
}

function rosterLines(players: Player[], teamId: string) {
  return players
    .filter((p) => p.teamId === teamId)
    .map((p) => ({ playerId: p.id, stats: EMPTY_STATS() }));
}

function applyDeltasToGame(
  game: Game,
  side: Side,
  playerId: string | null,
  deltas: Partial<PlayerStats>,
  scoreDelta: number,
): Game {
  const next = {
    ...game,
    homePlayers: game.homePlayers.map((l) => ({ ...l, stats: { ...l.stats } })),
    awayPlayers: game.awayPlayers.map((l) => ({ ...l, stats: { ...l.stats } })),
    homeTeamStats: { ...game.homeTeamStats },
    awayTeamStats: { ...game.awayTeamStats },
  };

  if (side === 'home') {
    next.homeScore = Math.max(0, next.homeScore + scoreDelta);
    next.homeTeamStats = clampStats(addStats(next.homeTeamStats, deltas));
    if (playerId) {
      const line = next.homePlayers.find((l) => l.playerId === playerId);
      if (line) line.stats = clampStats(addStats(line.stats, deltas));
    }
  } else {
    next.awayScore = Math.max(0, next.awayScore + scoreDelta);
    next.awayTeamStats = clampStats(addStats(next.awayTeamStats, deltas));
    if (playerId) {
      const line = next.awayPlayers.find((l) => l.playerId === playerId);
      if (line) line.stats = clampStats(addStats(line.stats, deltas));
    }
  }
  return next;
}

function initialSeed() {
  const league = {
    ...SEED_LEAGUE,
    standings: computeStandingsFromGames(
      SEED_LEAGUE.teamIds,
      SEED_GAMES,
    ),
  };
  return {
    teams: SEED_TEAMS,
    players: SEED_PLAYERS,
    games: SEED_GAMES,
    leagues: [league],
    tournaments: [SEED_TOURNAMENT],
  };
}

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      ...initialSeed(),
      view: { name: 'home' },
      undoStack: [],
      selectedPlayerId: null,
      activeSide: 'home',

      setView: (view) => set({ view }),
      setSelectedPlayer: (id) => set({ selectedPlayerId: id }),
      setActiveSide: (side) => set({ activeSide: side, selectedPlayerId: null }),

      addTeam: (name, abbr, color) => {
        const id = uid('tm');
        set((s) => ({
          teams: [...s.teams, { id, name, abbreviation: abbr.slice(0, 4).toUpperCase(), color }],
        }));
        return id;
      },

      updateTeam: (id, patch) =>
        set((s) => ({
          teams: s.teams.map((t) => (t.id === id ? { ...t, ...patch } : t)),
        })),

      addPlayer: (teamId, name, number) => {
        const id = uid('pl');
        set((s) => ({
          players: [...s.players, { id, teamId, name, number }],
        }));
        return id;
      },

      updatePlayer: (id, patch) =>
        set((s) => ({
          players: s.players.map((p) => (p.id === id ? { ...p, ...patch } : p)),
        })),

      removePlayer: (id) =>
        set((s) => ({ players: s.players.filter((p) => p.id !== id) })),

      createGame: (homeTeamId, awayTeamId, opts = {}) => {
        const id = uid('gm');
        const { players } = get();
        const game: Game = {
          id,
          homeTeamId,
          awayTeamId,
          homeScore: 0,
          awayScore: 0,
          status: 'setup',
          period: 1,
          maxPeriods: 4,
          date: new Date().toISOString(),
          location: opts.location,
          homePlayers: rosterLines(players, homeTeamId),
          awayPlayers: rosterLines(players, awayTeamId),
          homeTeamStats: EMPTY_STATS(),
          awayTeamStats: EMPTY_STATS(),
          leagueId: opts.leagueId ?? get().leagues[0]?.id,
          tournamentId: opts.tournamentId,
          bracketMatchId: opts.bracketMatchId,
        };
        set((s) => ({ games: [game, ...s.games] }));
        return id;
      },

      startGame: (gameId) =>
        set((s) => ({
          games: s.games.map((g) =>
            g.id === gameId ? { ...g, status: 'live' as const } : g,
          ),
          undoStack: [],
        })),

      finalizeGame: (gameId) => {
        set((s) => {
          const games = s.games.map((g) =>
            g.id === gameId ? { ...g, status: 'final' as const } : g,
          );
          const game = games.find((g) => g.id === gameId);

          let tournaments = s.tournaments;
          if (game?.tournamentId && game.bracketMatchId) {
            const t = tournaments.find((x) => x.id === game.tournamentId);
            if (t) {
              const winnerId =
                game.homeScore >= game.awayScore
                  ? game.homeTeamId
                  : game.awayTeamId;
              const updated = advanceWinner(
                t,
                game.bracketMatchId,
                winnerId,
                game.homeScore,
                game.awayScore,
              );
              // link game id on match
              updated.matches = updated.matches.map((m) =>
                m.id === game.bracketMatchId
                  ? { ...m, gameId: game.id }
                  : m,
              );
              tournaments = tournaments.map((x) =>
                x.id === updated.id ? updated : x,
              );
            }
          }

          let leagues = s.leagues;
          if (game?.leagueId) {
            leagues = leagues.map((lg) => {
              if (lg.id !== game.leagueId || !lg.autoUpdateFromGames) return lg;
              return {
                ...lg,
                standings: computeStandingsFromGames(lg.teamIds, games),
              };
            });
          }

          return { games, tournaments, leagues, undoStack: [] };
        });
      },

      setPeriod: (gameId, period) =>
        set((s) => ({
          games: s.games.map((g) =>
            g.id === gameId ? { ...g, period: Math.max(1, period) } : g,
          ),
        })),

      recordStat: (gameId, side, playerId, deltas, scoreDelta, label) => {
        const action: StatAction = {
          id: uid('act'),
          gameId,
          side,
          playerId,
          deltas,
          scoreDelta,
          timestamp: Date.now(),
          label,
        };
        set((s) => ({
          games: s.games.map((g) =>
            g.id === gameId
              ? applyDeltasToGame(g, side, playerId, deltas, scoreDelta)
              : g,
          ),
          undoStack: [...s.undoStack.slice(-49), action],
        }));
      },

      undoLast: () => {
        const { undoStack } = get();
        if (!undoStack.length) return;
        const last = undoStack[undoStack.length - 1];
        const inverse: Partial<PlayerStats> = {};
        (Object.keys(last.deltas) as (keyof PlayerStats)[]).forEach((k) => {
          inverse[k] = -(last.deltas[k] ?? 0);
        });
        set((s) => ({
          games: s.games.map((g) =>
            g.id === last.gameId
              ? applyDeltasToGame(
                  g,
                  last.side,
                  last.playerId,
                  inverse,
                  -last.scoreDelta,
                )
              : g,
          ),
          undoStack: s.undoStack.slice(0, -1),
        }));
      },

      deleteGame: (gameId) =>
        set((s) => ({
          games: s.games.filter((g) => g.id !== gameId),
          view:
            s.view.name === 'game-detail' && s.view.gameId === gameId
              ? { name: 'history' }
              : s.view,
        })),

      updateStanding: (leagueId, teamId, patch) =>
        set((s) => ({
          leagues: s.leagues.map((lg) => {
            if (lg.id !== leagueId) return lg;
            return {
              ...lg,
              autoUpdateFromGames: false,
              standings: lg.standings.map((row) =>
                row.teamId === teamId ? { ...row, ...patch } : row,
              ),
            };
          }),
        })),

      setAutoStandings: (leagueId, auto) =>
        set((s) => {
          const leagues = s.leagues.map((lg) => {
            if (lg.id !== leagueId) return lg;
            if (auto) {
              return {
                ...lg,
                autoUpdateFromGames: true,
                standings: computeStandingsFromGames(lg.teamIds, s.games),
              };
            }
            return { ...lg, autoUpdateFromGames: false };
          });
          return { leagues };
        }),

      refreshStandings: (leagueId) =>
        set((s) => ({
          leagues: s.leagues.map((lg) =>
            lg.id === leagueId
              ? {
                  ...lg,
                  standings: computeStandingsFromGames(lg.teamIds, s.games),
                  autoUpdateFromGames: true,
                }
              : lg,
          ),
        })),

      addTeamToLeague: (leagueId, teamId) =>
        set((s) => ({
          leagues: s.leagues.map((lg) => {
            if (lg.id !== leagueId || lg.teamIds.includes(teamId)) return lg;
            const teamIds = [...lg.teamIds, teamId];
            return {
              ...lg,
              teamIds,
              standings: [
                ...lg.standings,
                {
                  teamId,
                  wins: 0,
                  losses: 0,
                  ties: 0,
                  pointsFor: 0,
                  pointsAgainst: 0,
                },
              ],
            };
          }),
        })),

      createTournament: (name, teamIds, size) => {
        const id = uid('tn');
        const padded = teamIds.slice(0, size);
        const t: Tournament = {
          id,
          name,
          createdAt: new Date().toISOString(),
          teamIds: padded,
          size,
          matches: buildBracket(padded, size),
          championId: null,
          status: 'setup',
        };
        set((s) => ({ tournaments: [t, ...s.tournaments] }));
        return id;
      },

      setMatchScore: (tournamentId, matchId, homeScore, awayScore) => {
        set((s) => {
          const t = s.tournaments.find((x) => x.id === tournamentId);
          if (!t) return s;
          const match = t.matches.find((m) => m.id === matchId);
          if (!match?.homeTeamId || !match?.awayTeamId) return s;
          const winnerId =
            homeScore >= awayScore ? match.homeTeamId : match.awayTeamId;
          const updated = advanceWinner(
            t,
            matchId,
            winnerId,
            homeScore,
            awayScore,
          );
          return {
            tournaments: s.tournaments.map((x) =>
              x.id === tournamentId ? updated : x,
            ),
          };
        });
      },

      linkGameToMatch: (tournamentId, matchId, gameId) =>
        set((s) => ({
          tournaments: s.tournaments.map((t) => {
            if (t.id !== tournamentId) return t;
            return {
              ...t,
              matches: t.matches.map((m: BracketMatch) =>
                m.id === matchId ? { ...m, gameId } : m,
              ),
            };
          }),
        })),

      deleteTournament: (id) =>
        set((s) => ({
          tournaments: s.tournaments.filter((t) => t.id !== id),
          view:
            s.view.name === 'tournament-detail' && s.view.tournamentId === id
              ? { name: 'tournaments' }
              : s.view,
        })),

      resetDemoData: () =>
        set({
          ...initialSeed(),
          undoStack: [],
          selectedPlayerId: null,
          activeSide: 'home',
          view: { name: 'home' },
        }),
    }),
    {
      name: 'courtkeep-v1',
      partialize: (s) => ({
        teams: s.teams,
        players: s.players,
        games: s.games,
        leagues: s.leagues,
        tournaments: s.tournaments,
      }),
    },
  ),
);
