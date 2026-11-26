export default function Ring({ value, max, size = 104 }) {
  const r = 40;
  const c = 2 * Math.PI * r;
  const pct = max ? Math.min(1, value / max) : 0;
  return (
    <div className="ring" style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100">
        <circle cx="50" cy="50" r={r} className="ring-bg" />
        <circle cx="50" cy="50" r={r} className="ring-fg" strokeDasharray={c} style={{ "--c": c, "--o": c * (1 - pct) }} />
      </svg>
      <div className="ring-label"><strong>{value}/{max}</strong></div>
    </div>
  );
}
