export default function StatCard({ icon, label, value, sub, iconStyle }) {
  return (
    <div className="stat-card">
      <div className="stat-icon" style={iconStyle}>
        {icon}
      </div>
      <div className="stat-label">{label}</div>
      <div className="stat-value">{value ?? '—'}</div>
      {sub && <div className="stat-sub">{sub}</div>}
    </div>
  );
}
