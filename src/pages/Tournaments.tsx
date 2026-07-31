import { useState } from 'react';
import { format } from 'date-fns';
import { Plus, Trophy, Trash2 } from 'lucide-react';
import { Layout } from '../components/Layout';
import { Modal } from '../components/Modal';
import { useStore } from '../store';

export function Tournaments() {
  const tournaments = useStore((s) => s.tournaments);
  const teams = useStore((s) => s.teams);
  const createTournament = useStore((s) => s.createTournament);
  const deleteTournament = useStore((s) => s.deleteTournament);
  const setView = useStore((s) => s.setView);

  const [open, setOpen] = useState(false);
  const [name, setName] = useState('New Invitational');
  const [size, setSize] = useState<4 | 8>(8);
  const [selected, setSelected] = useState<string[]>([]);

  function toggle(id: string) {
    setSelected((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= size) return prev;
      return [...prev, id];
    });
  }

  function handleCreate() {
    if (selected.length < 2) return;
    const id = createTournament(name.trim() || 'Tournament', selected, size);
    setOpen(false);
    setName('New Invitational');
    setSelected([]);
    setView({ name: 'tournament-detail', tournamentId: id });
  }

  return (
    <Layout>
      <div className="page-header">
        <div>
          <h1>Tournaments</h1>
          <p>Single-elimination brackets — create, score matches, crown a champion.</p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => setOpen(true)}>
          <Plus size={16} />
          New tournament
        </button>
      </div>

      {tournaments.length === 0 ? (
        <div className="empty card">
          <Trophy size={32} style={{ opacity: 0.4, marginBottom: 8 }} />
          <h3>No tournaments yet</h3>
          <p>Create an 4- or 8-team bracket to get started.</p>
        </div>
      ) : (
        <div className="grid-2">
          {tournaments.map((t) => {
            const champ = teams.find((x) => x.id === t.championId);
            return (
              <div key={t.id} className="card card-hover" style={{ cursor: 'pointer' }}>
                <div
                  role="link"
                  tabIndex={0}
                  onClick={() => setView({ name: 'tournament-detail', tournamentId: t.id })}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') setView({ name: 'tournament-detail', tournamentId: t.id });
                  }}
                >
                  <div className="row" style={{ marginBottom: '0.5rem' }}>
                    <span
                      className={`badge ${
                        t.status === 'complete'
                          ? 'badge-success'
                          : t.status === 'in_progress'
                            ? 'badge-live'
                            : 'badge-setup'
                      }`}
                    >
                      {t.status === 'complete'
                        ? 'Complete'
                        : t.status === 'in_progress'
                          ? 'In progress'
                          : 'Setup'}
                    </span>
                    <span className="spacer" />
                    <span className="dim" style={{ fontSize: '0.8rem' }}>
                      {t.size}-team
                    </span>
                  </div>
                  <h3>{t.name}</h3>
                  <p className="muted" style={{ margin: '0.25rem 0 0', fontSize: '0.9rem' }}>
                    {format(new Date(t.createdAt), 'MMM d, yyyy')} · {t.teamIds.length} teams
                  </p>
                  {champ && (
                    <p style={{ margin: '0.75rem 0 0', color: 'var(--warning)', fontWeight: 600 }}>
                      🏆 {champ.name}
                    </p>
                  )}
                </div>
                <div className="row" style={{ marginTop: '1rem' }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-sm"
                    onClick={() => setView({ name: 'tournament-detail', tournamentId: t.id })}
                  >
                    Open bracket
                  </button>
                  <span className="spacer" />
                  <button
                    type="button"
                    className="btn btn-ghost btn-sm"
                    onClick={(e) => {
                      e.stopPropagation();
                      if (confirm(`Delete “${t.name}”?`)) deleteTournament(t.id);
                    }}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {open && (
        <Modal title="Create tournament" onClose={() => setOpen(false)}>
          <div className="stack">
            <div className="field">
              <label>Name</label>
              <input
                className="input"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Spring Cup"
              />
            </div>
            <div className="field">
              <label>Bracket size</label>
              <select
                className="select"
                value={size}
                onChange={(e) => {
                  const n = Number(e.target.value) as 4 | 8;
                  setSize(n);
                  setSelected((prev) => prev.slice(0, n));
                }}
              >
                <option value={4}>4 teams</option>
                <option value={8}>8 teams</option>
              </select>
            </div>
            <div>
              <label className="field">
                <span style={{ fontSize: '0.8rem', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                  Select teams ({selected.length}/{size})
                </span>
              </label>
              <div className="team-pick-list">
                {teams.map((t) => {
                  const on = selected.includes(t.id);
                  return (
                    <button
                      key={t.id}
                      type="button"
                      className={`team-pick ${on ? 'selected' : ''}`}
                      onClick={() => toggle(t.id)}
                    >
                      <input type="checkbox" checked={on} readOnly />
                      <span
                        className="team-dot"
                        style={{ background: t.color, ['--dot' as string]: t.color }}
                      />
                      {t.name}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
          <div className="modal-actions">
            <button type="button" className="btn btn-ghost" onClick={() => setOpen(false)}>
              Cancel
            </button>
            <button
              type="button"
              className="btn btn-primary"
              disabled={selected.length < 2}
              onClick={handleCreate}
            >
              Create bracket
            </button>
          </div>
        </Modal>
      )}
    </Layout>
  );
}
