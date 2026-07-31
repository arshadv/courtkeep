import type { BracketMatch, Tournament } from '../types';
import { uid } from './id';

/** Build a single-elimination bracket for 4 or 8 teams. */
export function buildBracket(
  teamIds: string[],
  size: 4 | 8,
): BracketMatch[] {
  const seeded = [...teamIds];
  while (seeded.length < size) seeded.push(''); // byes as empty → null

  const matches: BracketMatch[] = [];

  if (size === 4) {
    const sf1: BracketMatch = {
      id: uid('m'),
      round: 'SF',
      position: 0,
      homeTeamId: seeded[0] || null,
      awayTeamId: seeded[3] || null,
      homeScore: null,
      awayScore: null,
      winnerId: null,
      gameId: null,
      nextMatchId: null,
      nextSlot: 'home',
    };
    const sf2: BracketMatch = {
      id: uid('m'),
      round: 'SF',
      position: 1,
      homeTeamId: seeded[1] || null,
      awayTeamId: seeded[2] || null,
      homeScore: null,
      awayScore: null,
      winnerId: null,
      gameId: null,
      nextMatchId: null,
      nextSlot: 'away',
    };
    const final: BracketMatch = {
      id: uid('m'),
      round: 'F',
      position: 0,
      homeTeamId: null,
      awayTeamId: null,
      homeScore: null,
      awayScore: null,
      winnerId: null,
      gameId: null,
      nextMatchId: null,
      nextSlot: null,
    };
    sf1.nextMatchId = final.id;
    sf2.nextMatchId = final.id;
    matches.push(sf1, sf2, final);
  } else {
    // 8-team: QF → SF → F
    const qf: BracketMatch[] = [
      pair(seeded[0], seeded[7], 0),
      pair(seeded[3], seeded[4], 1),
      pair(seeded[1], seeded[6], 2),
      pair(seeded[2], seeded[5], 3),
    ];
    const sf1: BracketMatch = {
      id: uid('m'),
      round: 'SF',
      position: 0,
      homeTeamId: null,
      awayTeamId: null,
      homeScore: null,
      awayScore: null,
      winnerId: null,
      gameId: null,
      nextMatchId: null,
      nextSlot: 'home',
    };
    const sf2: BracketMatch = {
      id: uid('m'),
      round: 'SF',
      position: 1,
      homeTeamId: null,
      awayTeamId: null,
      homeScore: null,
      awayScore: null,
      winnerId: null,
      gameId: null,
      nextMatchId: null,
      nextSlot: 'away',
    };
    const final: BracketMatch = {
      id: uid('m'),
      round: 'F',
      position: 0,
      homeTeamId: null,
      awayTeamId: null,
      homeScore: null,
      awayScore: null,
      winnerId: null,
      gameId: null,
      nextMatchId: null,
      nextSlot: null,
    };
    qf[0].nextMatchId = sf1.id;
    qf[0].nextSlot = 'home';
    qf[1].nextMatchId = sf1.id;
    qf[1].nextSlot = 'away';
    qf[2].nextMatchId = sf2.id;
    qf[2].nextSlot = 'home';
    qf[3].nextMatchId = sf2.id;
    qf[3].nextSlot = 'away';
    sf1.nextMatchId = final.id;
    sf1.nextSlot = 'home';
    sf2.nextMatchId = final.id;
    sf2.nextSlot = 'away';
    matches.push(...qf, sf1, sf2, final);
  }

  return matches;
}

function pair(
  home: string,
  away: string,
  position: number,
): BracketMatch {
  return {
    id: uid('m'),
    round: 'QF',
    position,
    homeTeamId: home || null,
    awayTeamId: away || null,
    homeScore: null,
    awayScore: null,
    winnerId: null,
    gameId: null,
    nextMatchId: null,
    nextSlot: null,
  };
}

export function advanceWinner(
  tournament: Tournament,
  matchId: string,
  winnerId: string,
  homeScore: number,
  awayScore: number,
): Tournament {
  const matches = tournament.matches.map((m) => ({ ...m }));
  const match = matches.find((m) => m.id === matchId);
  if (!match) return tournament;

  match.winnerId = winnerId;
  match.homeScore = homeScore;
  match.awayScore = awayScore;

  if (match.nextMatchId && match.nextSlot) {
    const next = matches.find((m) => m.id === match.nextMatchId);
    if (next) {
      if (match.nextSlot === 'home') next.homeTeamId = winnerId;
      else next.awayTeamId = winnerId;
    }
  }

  const final = matches.find((m) => m.round === 'F');
  const championId =
    final?.winnerId ?? tournament.championId;
  const status =
    final?.winnerId != null
      ? 'complete'
      : matches.some((m) => m.winnerId)
        ? 'in_progress'
        : 'setup';

  return {
    ...tournament,
    matches,
    championId: championId ?? null,
    status,
  };
}

export const ROUND_LABEL: Record<string, string> = {
  R16: 'Round of 16',
  QF: 'Quarterfinals',
  SF: 'Semifinals',
  F: 'Final',
  '3P': '3rd Place',
};
