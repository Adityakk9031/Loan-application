function fmt(n) {
  return new Intl.NumberFormat('en-IN', { maximumFractionDigits: 0 }).format(n);
}

export default function StatsBar({ summary, loading }) {
  if (loading) {
    return (
      <div className="stats-bar">
        {[...Array(5)].map((_, i) => (
          <div key={i} className="stat-card">
            <div className="stat-label">Loading…</div>
            <div className="stat-value">—</div>
          </div>
        ))}
      </div>
    );
  }

  if (!summary) return null;
  const { totalApplications, totalAmount, byStatus } = summary;

  return (
    <div className="stats-bar">
      <div className="stat-card">
        <div className="stat-label">Total Applications</div>
        <div className="stat-value blue">{fmt(totalApplications)}</div>
      </div>
      <div className="stat-card">
        <div className="stat-label">Total Amount (₹)</div>
        <div className="stat-value blue">₹{fmt(totalAmount)}</div>
      </div>
      <div className="stat-card">
        <div className="stat-label">Pending</div>
        <div className="stat-value amber">{fmt(byStatus.pending)}</div>
      </div>
      <div className="stat-card">
        <div className="stat-label">Approved</div>
        <div className="stat-value green">{fmt(byStatus.approved)}</div>
      </div>
      <div className="stat-card">
        <div className="stat-label">Rejected</div>
        <div className="stat-value red">{fmt(byStatus.rejected)}</div>
      </div>
    </div>
  );
}
