import type { PlayerStats, StandingRow, Game, Team } from '../types';
import { EMPTY_STATS } from '../types';

export function addStats(a: PlayerStats, b: Partial<PlayerStats>): PlayerStats {
  const out = { ...a };
  (Object.keys(b) as (keyof PlayerStats)[]).forEach((k) => {
    out[k] = (out[k] ?? 0) + (b[k] ?? 0);
  });
  return out;
}

export function clampStats(s: PlayerStats): PlayerStats {
  const out = { ...s };
  (Object.keys(out) as (keyof PlayerStats)[]).forEach((k) => {
    if (out[k] < 0) out[k] = 0;
  });
  return out;
}

export function fgPct(made: number, att: number): string {
  if (att <= 0) return '—';
  return `${Math.round((made / att) * 100)}%`;
}

export function winPct(w: number, l: number, t: number): string {
  const g = w + l + t;
  if (g === 0) return '—';
  const pct = (w + t * 0.5) / g;
  return pct.toFixed(3).replace(/^0/, '');
}

export function computeStandingsFromGames(
  teamIds: string[],
  games: Game[],
): StandingRow[] {
  const map = new Map<string, StandingRow>();
  teamIds.forEach((id) => {
    map.set(id, {
      teamId: id,
      wins: 0,
      losses: 0,
      ties: 0,
      pointsFor: 0,
      pointsAgainst: 0,
    });
  });

  games
    .filter((g) => g.status === 'final')
    .forEach((g) => {
      const home = map.get(g.homeTeamId);
      const away = map.get(g.awayTeamId);
      if (!home || !away) return;

      home.pointsFor += g.homeScore;
      home.pointsAgainst += g.awayScore;
      away.pointsFor += g.awayScore;
      away.pointsAgainst += g.homeScore;

      if (g.homeScore > g.awayScore) {
        home.wins += 1;
        away.losses += 1;
      } else if (g.awayScore > g.homeScore) {
        away.wins += 1;
        home.losses += 1;
      } else {
        home.ties += 1;
        away.ties += 1;
      }
    });

  return Array.from(map.values()).sort((a, b) => {
    const pa = a.wins + a.ties * 0.5;
    const pb = b.wins + b.ties * 0.5;
    const ga = a.wins + a.losses + a.ties;
    const gb = b.wins + b.losses + b.ties;
    const wa = ga ? pa / ga : 0;
    const wb = gb ? pb / gb : 0;
    if (wb !== wa) return wb - wa;
    const diffA = a.pointsFor - a.pointsAgainst;
    const diffB = b.pointsFor - b.pointsAgainst;
    if (diffB !== diffA) return diffB - diffA;
    return b.pointsFor - a.pointsFor;
  });
}

export function teamName(teams: Team[], id: string | null | undefined): string {
  if (!id) return 'TBD';
  return teams.find((t) => t.id === id)?.name ?? 'Unknown';
}

export function teamAbbr(teams: Team[], id: string | null | undefined): string {
  if (!id) return 'TBD';
  return teams.find((t) => t.id === id)?.abbreviation ?? '???';
}

export function teamColor(teams: Team[], id: string | null | undefined): string {
  if (!id) return '#64748b';
  return teams.find((t) => t.id === id)?.color ?? '#64748b';
}

export function sumPlayerLines(
  lines: { stats: PlayerStats }[],
): PlayerStats {
  return lines.reduce((acc, l) => addStats(acc, l.stats), EMPTY_STATS());
}
