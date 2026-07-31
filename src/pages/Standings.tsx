import { RefreshCw, Pencil } from 'lucide-react';
import { Layout } from '../components/Layout';
import { useStore } from '../store';
import { winPct } from '../lib/stats';

export function Standings() {
  const leagues = useStore((s) => s.leagues);
  const teams = useStore((s) => s.teams);
  const updateStanding = useStore((s) => s.updateStanding);
  const setAutoStandings = useStore((s) => s.setAutoStandings);
  const refreshStandings = useStore((s) => s.refreshStandings);

  const league = leagues[0];

  if (!league) {
    return (
      <Layout>
        <div className="empty card">
          <h3>No league configured</h3>
        </div>
      </Layout>
    );
  }

  const rows = [...league.standings].sort((a, b) => {
    const pa = a.wins + a.ties * 0.5;
    const pb = b.wins + b.ties * 0.5;
    const ga = a.wins + a.losses + a.ties || 1;
    const gb = b.wins + b.losses + b.ties || 1;
    return pb / gb - pa / ga;
  });

  return (
    <Layout wide>
      <div className="page-header">
        <div>
          <h1>{league.name}</h1>
          <p>
            {league.season} standings
            {league.autoUpdateFromGames
              ? ' — auto-updated from final games'
              : ' — manual edit mode'}
          </p>
        </div>
        <div className="row">
          <button
            type="button"
            className={`btn btn-sm ${league.autoUpdateFromGames ? 'btn-secondary' : 'btn-primary'}`}
            onClick={() => setAutoStandings(league.id, !league.autoUpdateFromGames)}
          >
            <Pencil size={14} />
            {league.autoUpdateFromGames ? 'Edit manually' : 'Manual mode on'}
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={() => refreshStandings(league.id)}
          >
            <RefreshCw size={14} />
            Recalc from games
          </button>
        </div>
      </div>

      {!league.autoUpdateFromGames && (
        <p className="hint" style={{ marginBottom: '1rem' }}>
          Edit W / L / T and points directly. Saving a cell turns off auto-update until you recalc.
        </p>
      )}

      <div className="table-wrap">
        <table className="data">
          <thead>
            <tr>
              <th>#</th>
              <th>Team</th>
              <th className="num">W</th>
              <th className="num">L</th>
              <th className="num">T</th>
              <th className="num">PCT</th>
              <th className="num">PF</th>
              <th className="num">PA</th>
              <th className="num">DIFF</th>
              <th className="num">GP</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row, i) => {
              const team = teams.find((t) => t.id === row.teamId);
              const gp = row.wins + row.losses + row.ties;
              const diff = row.pointsFor - row.pointsAgainst;
              const editable = !league.autoUpdateFromGames;

              return (
                <tr key={row.teamId}>
                  <td className="dim">{i + 1}</td>
                  <td>
                    <span className="team-cell">
                      <span
                        className="team-dot"
                        style={{
                          background: team?.color ?? '#64748b',
                          ['--dot' as string]: team?.color ?? '#64748b',
                        }}
                      />
                      {team?.name ?? 'Unknown'}
                    </span>
                  </td>
                  {(['wins', 'losses', 'ties'] as const).map((key) => (
                    <td key={key} className="num">
                      {editable ? (
                        <input
                          className="inline"
                          type="number"
                          min={0}
                          value={row[key]}
                          onChange={(e) =>
                            updateStanding(league.id, row.teamId, {
                              [key]: Math.max(0, parseInt(e.target.value, 10) || 0),
                            })
                          }
                        />
                      ) : (
                        row[key]
                      )}
                    </td>
                  ))}
                  <td className="num">{winPct(row.wins, row.losses, row.ties)}</td>
                  {(['pointsFor', 'pointsAgainst'] as const).map((key) => (
                    <td key={key} className="num">
                      {editable ? (
                        <input
                          className="inline"
                          type="number"
                          min={0}
                          value={row[key]}
                          onChange={(e) =>
                            updateStanding(league.id, row.teamId, {
                              [key]: Math.max(0, parseInt(e.target.value, 10) || 0),
                            })
                          }
                        />
                      ) : (
                        row[key]
                      )}
                    </td>
                  ))}
                  <td
                    className="num"
                    style={{
                      color: diff > 0 ? 'var(--success)' : diff < 0 ? 'var(--danger)' : undefined,
                    }}
                  >
                    {diff > 0 ? `+${diff}` : diff}
                  </td>
                  <td className="num dim">{gp}</td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    </Layout>
  );
}
