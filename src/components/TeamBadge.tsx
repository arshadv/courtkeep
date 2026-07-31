import { useStore } from '../store';

export function TeamBadge({
  teamId,
  showName = true,
  abbr,
}: {
  teamId: string | null | undefined;
  showName?: boolean;
  abbr?: boolean;
}) {
  const teams = useStore((s) => s.teams);
  const team = teams.find((t) => t.id === teamId);
  if (!team) {
    return <span className="dim">TBD</span>;
  }
  return (
    <span className="team-cell">
      <span
        className="team-dot"
        style={{ background: team.color, ['--dot' as string]: team.color }}
      />
      {showName ? (abbr ? team.abbreviation : team.name) : null}
    </span>
  );
}
