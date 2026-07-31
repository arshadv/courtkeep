import { useState } from 'react';
import { Plus, UserPlus } from 'lucide-react';
import { Layout } from '../components/Layout';
import { Modal } from '../components/Modal';
import { useStore } from '../store';

const COLORS = [
  '#ef4444', '#f59e0b', '#10b981', '#06b6d4',
  '#3b82f6', '#8b5cf6', '#ec4899', '#6366f1',
];

export function Teams() {
  const teams = useStore((s) => s.teams);
  const players = useStore((s) => s.players);
  const addTeam = useStore((s) => s.addTeam);
  const addPlayer = useStore((s) => s.addPlayer);
  const addTeamToLeague = useStore((s) => s.addTeamToLeague);
  const leagues = useStore((s) => s.leagues);

  const [teamOpen, setTeamOpen] = useState(false);
  const [playerOpen, setPlayerOpen] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [abbr, setAbbr] = useState('');
  const [color, setColor] = useState(COLORS[0]);
  const [pName, setPName] = useState('');
  const [pNum, setPNum] = useState('');

  function createTeam() {
    if (!name.trim()) return;
    const id = addTeam(name.trim(), abbr.trim() || name.slice(0, 3), color);
    if (leagues[0]) addTeamToLeague(leagues[0].id, id);
    setName('');
    setAbbr('');
    setTeamOpen(false);
  }

  function createPlayer() {
    if (!playerOpen || !pName.trim()) return;
    addPlayer(playerOpen, pName.trim(), pNum.trim() || '0');
    setPName('');
    setPNum('');
    setPlayerOpen(null);
  }

  return (
    <Layout>
      <div className="page-header">
        <div>
          <h1>Teams & rosters</h1>
          <p>Manage teams and players used by the scorekeeper and standings.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setTeamOpen(true)}>
          <Plus size={16} />
          Add team
        </button>
      </div>

      <div className="stack">
        {teams.map((t) => {
          const roster = players.filter((p) => p.teamId === t.id);
          return (
            <div key={t.id} className="card">
              <div className="row" style={{ marginBottom: '0.75rem' }}>
                <span
                  className="team-dot"
                  style={{ width: 16, height: 16, background: t.color, ['--dot' as string]: t.color }}
                />
                <h3 style={{ margin: 0 }}>{t.name}</h3>
                <span className="badge badge-final">{t.abbreviation}</span>
                <span className="spacer" />
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setPlayerOpen(t.id)}
                >
                  <UserPlus size={14} />
                  Add player
                </button>
              </div>
              {roster.length === 0 ? (
                <p className="hint">No players yet</p>
              ) : (
                <div className="table-wrap" style={{ border: 'none' }}>
                  <table className="data">
                    <thead>
                      <tr>
                        <th>#</th>
                        <th>Name</th>
                      </tr>
                    </thead>
                    <tbody>
                      {roster.map((p) => (
                        <tr key={p.id}>
                          <td className="mono dim">{p.number}</td>
                          <td>{p.name}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          );
        })}
      </div>

      {teamOpen && (
        <Modal title="Add team" onClose={() => setTeamOpen(false)}>
          <div className="stack">
            <div className="field">
              <label>Name</label>
              <input className="input" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="field">
              <label>Abbreviation</label>
              <input
                className="input"
                maxLength={4}
                value={abbr}
                onChange={(e) => setAbbr(e.target.value.toUpperCase())}
              />
            </div>
            <div className="field">
              <label>Color</label>
              <div className="row">
                {COLORS.map((c) => (
                  <button
                    key={c}
                    type="button"
                    className="color-swatch"
                    style={{
                      background: c,
                      outline: color === c ? '2px solid var(--accent)' : undefined,
                      outlineOffset: 2,
                    }}
                    onClick={() => setColor(c)}
                    aria-label={c}
                  />
                ))}
              </div>
            </div>
          </div>
          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={() => setTeamOpen(false)}>
              Cancel
            </button>
            <button type="button" className="btn btn-primary" onClick={createTeam} disabled={!name.trim()}>
              Add team
            </button>
          </div>
        </Modal>
      )}

      {playerOpen && (
        <Modal title="Add player" onClose={() => setPlayerOpen(null)}>
          <div className="stack">
            <div className="field">
              <label>Name</label>
              <input className="input" value={pName} onChange={(e) => setPName(e.target.value)} />
            </div>
            <div className="field">
              <label>Number</label>
              <input className="input" value={pNum} onChange={(e) => setPNum(e.target.value)} />
            </div>
          </div>
          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={() => setPlayerOpen(null)}>
              Cancel
            </button>
            <button type="button" className="btn btn-primary" onClick={createPlayer} disabled={!pName.trim()}>
              Add player
            </button>
          </div>
        </Modal>
      )}
    </Layout>
  );
}
