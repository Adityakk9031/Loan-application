import { useState, useEffect, useCallback } from 'react';
import { api } from '../api';
import StatsBar from '../components/StatsBar';
import StatusBadge from '../components/StatusBadge';

function fmt(n) {
  return new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(n);
}

function fmtDate(iso) {
  return new Date(iso).toLocaleString('en-IN', {
    day: '2-digit', month: 'short', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

function StatusModal({ app, onClose, onUpdated }) {
  const [loading, setLoading] = useState(false);
  const [err,     setErr]     = useState('');

  async function update(status) {
    setLoading(true);
    setErr('');
    try {
      const updated = await api.updateStatus(app.id, status);
      onUpdated(updated);
    } catch (e) {
      setErr(e.error || 'Update failed');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={e => e.stopPropagation()}>
        <h3>Update Status</h3>
        <p style={{ fontSize: '.875rem', color: '#4b5563', marginBottom: '.5rem' }}>
          <strong>{app.name}</strong> — ₹{fmt(app.amount)}<br />
          Current status: <StatusBadge status={app.status} />
        </p>
        {err && <p style={{ color: 'var(--danger)', fontSize: '.85rem', margin: '.5rem 0' }}>{err}</p>}
        <div className="btn-row">
          <button className="btn btn-ghost btn-sm" onClick={onClose} disabled={loading}>
            Cancel
          </button>
          <button
            className="btn btn-success btn-sm"
            onClick={() => update('approved')}
            disabled={loading || app.status === 'approved'}
          >
            Approve
          </button>
          <button
            className="btn btn-danger btn-sm"
            onClick={() => update('rejected')}
            disabled={loading || app.status === 'rejected'}
          >
            Reject
          </button>
        </div>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const [apps,    setApps]    = useState([]);
  const [summary, setSummary] = useState(null);
  const [status,  setStatus]  = useState('');
  const [search,  setSearch]  = useState('');
  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);
  const [selected, setSelected] = useState(null);
  const [err, setErr] = useState('');

  const loadApps = useCallback(async () => {
    setLoading(true);
    setErr('');
    try {
      const data = await api.getApplications({ status: status || undefined, search: search || undefined });
      setApps(data);
    } catch (e) {
      setErr(e.error || 'Failed to load applications');
    } finally {
      setLoading(false);
    }
  }, [status, search]);

  const loadSummary = useCallback(async () => {
    setStatsLoading(true);
    try {
      const data = await api.getSummary();
      setSummary(data);
    } catch { /* non-critical */ }
    finally { setStatsLoading(false); }
  }, []);

  useEffect(() => { loadApps(); }, [loadApps]);
  useEffect(() => { loadSummary(); }, [loadSummary]);

  function handleUpdated(updated) {
    setApps(prev => prev.map(a => a.id === updated.id ? updated : a));
    setSelected(null);
    loadSummary();
  }

  return (
    <div className="page-wide">
      <h1 className="page-title">Applications Dashboard</h1>

      <StatsBar summary={summary} loading={statsLoading} />

      <div className="card">
        <div className="toolbar">
          <input
            type="text"
            placeholder="Search by name or mobile…"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <select value={status} onChange={e => setStatus(e.target.value)}>
            <option value="">All Statuses</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
          <button className="btn btn-ghost btn-sm" onClick={() => { setSearch(''); setStatus(''); }}>
            Clear
          </button>
        </div>

        {err && <p style={{ color: 'var(--danger)', marginBottom: '1rem' }}>{err}</p>}

        {loading ? (
          <p className="text-muted">Loading applications…</p>
        ) : apps.length === 0 ? (
          <div className="empty-state">No applications found.</div>
        ) : (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Applicant</th>
                  <th>Mobile</th>
                  <th>Amount (₹)</th>
                  <th>Purpose</th>
                  <th>Language</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {apps.map(app => (
                  <tr key={app.id}>
                    <td style={{ fontWeight: 500 }}>{app.name}</td>
                    <td>{app.mobile}</td>
                    <td>₹{fmt(app.amount)}</td>
                    <td style={{ maxWidth: 180, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {app.purpose}
                    </td>
                    <td>
                      <span className={`lang-badge lang-${app.language}`}>{app.language}</span>
                    </td>
                    <td><StatusBadge status={app.status} /></td>
                    <td style={{ color: '#6b7280', fontSize: '.8rem', whiteSpace: 'nowrap' }}>
                      {fmtDate(app.created_at)}
                    </td>
                    <td>
                      <button
                        className="btn btn-ghost btn-sm"
                        onClick={() => setSelected(app)}
                      >
                        Update
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selected && (
        <StatusModal
          app={selected}
          onClose={() => setSelected(null)}
          onUpdated={handleUpdated}
        />
      )}
    </div>
  );
}
