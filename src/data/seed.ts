import type { Team, Player, League, Game, Tournament } from '../types';
import { EMPTY_STATS } from '../types';
import { buildBracket } from '../lib/bracket';

const t = (id: string, name: string, abbr: string, color: string): Team => ({
  id,
  name,
  abbreviation: abbr,
  color,
});

export const SEED_TEAMS: Team[] = [
  t('tm_hawks', 'Harbor Hawks', 'HWK', '#ef4444'),
  t('tm_wolves', 'Westside Wolves', 'WLV', '#3b82f6'),
  t('tm_storm', 'Southbay Storm', 'STM', '#8b5cf6'),
  t('tm_blaze', 'Bay Blaze', 'BLZ', '#f59e0b'),
  t('tm_titans', 'Terrace Titans', 'TTN', '#10b981'),
  t('tm_comets', 'City Comets', 'CMT', '#06b6d4'),
  t('tm_riders', 'River Riders', 'RDR', '#ec4899'),
  t('tm_kings', 'North Kings', 'KNG', '#6366f1'),
];

function roster(teamId: string, names: [string, string][]): Player[] {
  return names.map(([num, name], i) => ({
    id: `pl_${teamId}_${i}`,
    name,
    number: num,
    teamId,
  }));
}

export const SEED_PLAYERS: Player[] = [
  ...roster('tm_hawks', [
    ['3', 'Maya Chen'],
    ['7', 'Jordan Lee'],
    ['11', 'Sam Okonkwo'],
    ['15', 'Riley Park'],
    ['22', 'Avery Brooks'],
    ['30', 'Casey Nguyen'],
  ]),
  ...roster('tm_wolves', [
    ['1', 'Chris Alvarez'],
    ['5', 'Taylor Kim'],
    ['9', 'Morgan Diaz'],
    ['14', 'Jamie Torres'],
    ['21', 'Quinn Patel'],
    ['33', 'Drew Santos'],
  ]),
  ...roster('tm_storm', [
    ['2', 'Alex Rivera'],
    ['6', 'Harper Singh'],
    ['10', 'Reese Coleman'],
    ['18', 'Skyler Grant'],
    ['24', 'Cameron Walsh'],
    ['32', 'Peyton Brooks'],
  ]),
  ...roster('tm_blaze', [
    ['4', 'Logan Price'],
    ['8', 'Emery Cruz'],
    ['12', 'Finley Hart'],
    ['17', 'Rowan Blake'],
    ['23', 'Parker Mills'],
    ['31', 'Sage Ortega'],
  ]),
  ...roster('tm_titans', [
    ['0', 'Blake Foster'],
    ['5', 'Eden Shaw'],
    ['13', 'Nico Ramirez'],
    ['19', 'Jules Bennett'],
    ['25', 'Ari Cohen'],
    ['34', 'Remy Soto'],
  ]),
  ...roster('tm_comets', [
    ['1', 'Kai Nakamura'],
    ['8', 'Lennox Gray'],
    ['16', 'Phoenix Reed'],
    ['20', 'Dakota Bell'],
    ['28', 'Shiloh Ames'],
    ['35', 'Marley Quinn'],
  ]),
  ...roster('tm_riders', [
    ['3', 'Indie Cole'],
    ['9', 'Zion Hayes'],
    ['14', 'River Stone'],
    ['22', 'Aspen Ford'],
    ['27', 'Lane Brooks'],
    ['40', 'Tatum Vega'],
  ]),
  ...roster('tm_kings', [
    ['2', 'Charlie Dunn'],
    ['6', 'Frankie Ortiz'],
    ['11', 'Harley West'],
    ['15', 'Jessie Moon'],
    ['21', 'Kelly Frost'],
    ['30', 'Noel Banks'],
  ]),
];

export const SEED_LEAGUE: League = {
  id: 'lg_metro',
  name: 'Metro Rec Basketball',
  season: 'Spring 2026',
  teamIds: SEED_TEAMS.map((x) => x.id),
  autoUpdateFromGames: true,
  standings: SEED_TEAMS.map((team) => ({
    teamId: team.id,
    wins: 0,
    losses: 0,
    ties: 0,
    pointsFor: 0,
    pointsAgainst: 0,
  })),
};

function line(playerId: string, partial: Partial<ReturnType<typeof EMPTY_STATS>>) {
  return { playerId, stats: { ...EMPTY_STATS(), ...partial } };
}

/** One completed sample game for history */
export const SEED_GAMES: Game[] = [
  {
    id: 'gm_sample_1',
    homeTeamId: 'tm_hawks',
    awayTeamId: 'tm_wolves',
    homeScore: 58,
    awayScore: 52,
    status: 'final',
    period: 4,
    maxPeriods: 4,
    date: new Date(Date.now() - 3 * 86400000).toISOString(),
    location: 'Harbor Community Center',
    homePlayers: [
      line('pl_tm_hawks_0', { points: 18, fgm: 7, fga: 14, tpm: 2, tpa: 5, ftm: 2, fta: 2, rebounds: 4, assists: 5, steals: 2 }),
      line('pl_tm_hawks_1', { points: 14, fgm: 5, fga: 11, tpm: 1, tpa: 4, ftm: 3, fta: 4, rebounds: 6, assists: 3, steals: 1, blocks: 1 }),
      line('pl_tm_hawks_2', { points: 10, fgm: 4, fga: 8, tpm: 0, tpa: 1, ftm: 2, fta: 2, rebounds: 8, assists: 1, blocks: 2, fouls: 2 }),
      line('pl_tm_hawks_3', { points: 8, fgm: 3, fga: 7, tpm: 2, tpa: 4, ftm: 0, fta: 0, rebounds: 2, assists: 4, steals: 1, turnovers: 2 }),
      line('pl_tm_hawks_4', { points: 6, fgm: 2, fga: 5, tpm: 0, tpa: 2, ftm: 2, fta: 2, rebounds: 3, assists: 2, fouls: 1 }),
      line('pl_tm_hawks_5', { points: 2, fgm: 1, fga: 3, tpm: 0, tpa: 1, ftm: 0, fta: 0, rebounds: 1, assists: 1 }),
    ],
    awayPlayers: [
      line('pl_tm_wolves_0', { points: 16, fgm: 6, fga: 13, tpm: 2, tpa: 6, ftm: 2, fta: 3, rebounds: 3, assists: 6, steals: 2, turnovers: 3 }),
      line('pl_tm_wolves_1', { points: 12, fgm: 5, fga: 10, tpm: 0, tpa: 2, ftm: 2, fta: 2, rebounds: 7, assists: 2, blocks: 1, fouls: 3 }),
      line('pl_tm_wolves_2', { points: 9, fgm: 3, fga: 9, tpm: 1, tpa: 4, ftm: 2, fta: 2, rebounds: 4, assists: 1, steals: 1 }),
      line('pl_tm_wolves_3', { points: 8, fgm: 3, fga: 6, tpm: 0, tpa: 0, ftm: 2, fta: 4, rebounds: 5, assists: 2, fouls: 2 }),
      line('pl_tm_wolves_4', { points: 5, fgm: 2, fga: 5, tpm: 1, tpa: 3, ftm: 0, fta: 0, rebounds: 2, assists: 3, turnovers: 1 }),
      line('pl_tm_wolves_5', { points: 2, fgm: 1, fga: 2, tpm: 0, tpa: 0, ftm: 0, fta: 0, rebounds: 1, assists: 0 }),
    ],
    homeTeamStats: EMPTY_STATS(),
    awayTeamStats: EMPTY_STATS(),
    leagueId: 'lg_metro',
  },
  {
    id: 'gm_sample_2',
    homeTeamId: 'tm_storm',
    awayTeamId: 'tm_blaze',
    homeScore: 44,
    awayScore: 49,
    status: 'final',
    period: 4,
    maxPeriods: 4,
    date: new Date(Date.now() - 1 * 86400000).toISOString(),
    location: 'Southbay Gym',
    homePlayers: [
      line('pl_tm_storm_0', { points: 12, fgm: 5, fga: 12, tpm: 1, tpa: 5, ftm: 1, fta: 2, rebounds: 3, assists: 4 }),
      line('pl_tm_storm_1', { points: 11, fgm: 4, fga: 9, tpm: 1, tpa: 3, ftm: 2, fta: 2, rebounds: 5, assists: 2, steals: 2 }),
      line('pl_tm_storm_2', { points: 8, fgm: 3, fga: 7, tpm: 0, tpa: 1, ftm: 2, fta: 4, rebounds: 9, blocks: 1, fouls: 3 }),
      line('pl_tm_storm_3', { points: 7, fgm: 2, fga: 6, tpm: 1, tpa: 3, ftm: 2, fta: 2, rebounds: 2, assists: 3 }),
      line('pl_tm_storm_4', { points: 4, fgm: 2, fga: 4, tpm: 0, tpa: 0, ftm: 0, fta: 0, rebounds: 1, assists: 1 }),
      line('pl_tm_storm_5', { points: 2, fgm: 1, fga: 3, tpm: 0, tpa: 1, ftm: 0, fta: 0, rebounds: 2 }),
    ],
    awayPlayers: [
      line('pl_tm_blaze_0', { points: 15, fgm: 6, fga: 11, tpm: 1, tpa: 3, ftm: 2, fta: 2, rebounds: 4, assists: 5, steals: 1 }),
      line('pl_tm_blaze_1', { points: 12, fgm: 4, fga: 10, tpm: 2, tpa: 5, ftm: 2, fta: 3, rebounds: 3, assists: 2 }),
      line('pl_tm_blaze_2', { points: 10, fgm: 4, fga: 8, tpm: 0, tpa: 0, ftm: 2, fta: 2, rebounds: 8, blocks: 2, fouls: 2 }),
      line('pl_tm_blaze_3', { points: 6, fgm: 2, fga: 5, tpm: 0, tpa: 2, ftm: 2, fta: 2, rebounds: 2, assists: 4, turnovers: 2 }),
      line('pl_tm_blaze_4', { points: 4, fgm: 1, fga: 4, tpm: 0, tpa: 1, ftm: 2, fta: 2, rebounds: 3, assists: 1 }),
      line('pl_tm_blaze_5', { points: 2, fgm: 1, fga: 2, tpm: 0, tpa: 0, ftm: 0, fta: 0, rebounds: 1 }),
    ],
    homeTeamStats: EMPTY_STATS(),
    awayTeamStats: EMPTY_STATS(),
    leagueId: 'lg_metro',
  },
];

const tourneyTeams = [
  'tm_hawks',
  'tm_wolves',
  'tm_storm',
  'tm_blaze',
  'tm_titans',
  'tm_comets',
  'tm_riders',
  'tm_kings',
];

export const SEED_TOURNAMENT: Tournament = {
  id: 'tn_spring_cup',
  name: 'Spring Cup Invitational',
  createdAt: new Date(Date.now() - 7 * 86400000).toISOString(),
  teamIds: tourneyTeams,
  size: 8,
  matches: buildBracket(tourneyTeams, 8),
  championId: null,
  status: 'setup',
};
