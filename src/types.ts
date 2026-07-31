export type StatKey =
  | 'points'
  | 'fgm'
  | 'fga'
  | 'tpm'
  | 'tpa'
  | 'ftm'
  | 'fta'
  | 'rebounds'
  | 'assists'
  | 'steals'
  | 'blocks'
  | 'turnovers'
  | 'fouls';

export interface PlayerStats {
  points: number;
  fgm: number;
  fga: number;
  tpm: number;
  tpa: number;
  ftm: number;
  fta: number;
  rebounds: number;
  assists: number;
  steals: number;
  blocks: number;
  turnovers: number;
  fouls: number;
}

export interface Player {
  id: string;
  name: string;
  number: string;
  teamId: string;
}

export interface Team {
  id: string;
  name: string;
  color: string;
  abbreviation: string;
}

export type GameStatus = 'setup' | 'live' | 'final';
export type Side = 'home' | 'away';

export interface GamePlayerLine {
  playerId: string;
  stats: PlayerStats;
}

export interface Game {
  id: string;
  homeTeamId: string;
  awayTeamId: string;
  homeScore: number;
  awayScore: number;
  status: GameStatus;
  period: number;
  maxPeriods: number;
  date: string;
  location?: string;
  notes?: string;
  homePlayers: GamePlayerLine[];
  awayPlayers: GamePlayerLine[];
  homeTeamStats: PlayerStats;
  awayTeamStats: PlayerStats;
  leagueId?: string;
  tournamentId?: string;
  bracketMatchId?: string;
}

export interface StandingRow {
  teamId: string;
  wins: number;
  losses: number;
  ties: number;
  pointsFor: number;
  pointsAgainst: number;
}

export interface League {
  id: string;
  name: string;
  season: string;
  teamIds: string[];
  standings: StandingRow[];
  autoUpdateFromGames: boolean;
}

export type BracketRound = 'R16' | 'QF' | 'SF' | 'F' | '3P';

export interface BracketMatch {
  id: string;
  round: BracketRound;
  position: number;
  homeTeamId: string | null;
  awayTeamId: string | null;
  homeScore: number | null;
  awayScore: number | null;
  winnerId: string | null;
  gameId: string | null;
  nextMatchId: string | null;
  nextSlot: Side | null;
}

export interface Tournament {
  id: string;
  name: string;
  createdAt: string;
  teamIds: string[];
  size: 4 | 8;
  matches: BracketMatch[];
  championId: string | null;
  status: 'setup' | 'in_progress' | 'complete';
}

export type View =
  | { name: 'home' }
  | { name: 'scorekeeper'; gameId?: string }
  | { name: 'history' }
  | { name: 'game-detail'; gameId: string }
  | { name: 'standings' }
  | { name: 'tournaments' }
  | { name: 'tournament-detail'; tournamentId: string }
  | { name: 'teams' };

export interface StatAction {
  id: string;
  gameId: string;
  side: Side;
  playerId: string | null; // null = team-only
  deltas: Partial<PlayerStats>;
  scoreDelta: number;
  timestamp: number;
  label: string;
}

export const EMPTY_STATS = (): PlayerStats => ({
  points: 0,
  fgm: 0,
  fga: 0,
  tpm: 0,
  tpa: 0,
  ftm: 0,
  fta: 0,
  rebounds: 0,
  assists: 0,
  steals: 0,
  blocks: 0,
  turnovers: 0,
  fouls: 0,
});
