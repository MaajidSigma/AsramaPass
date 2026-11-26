export function BarChart({ data }) {
  const max = Math.max(1, ...data.map((d) => d.value));
  return (
    <div className="bars">
      {data.map((d, i) => (
        <div className="bar-col" key={d.label}>
          <span className="bar-val">{d.value}</span>
          <div className="bar-track"><i className={d.today ? "today" : ""} style={{ height: `${(d.value / max) * 100}%`, animationDelay: `${i * 70}ms` }} /></div>
          <small>{d.label}</small>
        </div>
      ))}
    </div>
  );
}

// segments: [{label, value, color}]
export function Donut({ segments, center, sub }) {
  const total = segments.reduce((a, s) => a + s.value, 0) || 1;
  let acc = 0;
  return (
    <div className="donut-wrap">
      <div className="donut">
        <svg viewBox="0 0 42 42">
          <circle cx="21" cy="21" r="15.9155" fill="none" strokeWidth="5" className="donut-bg" />
          {segments.map((s, i) => {
            const pct = (s.value / total) * 100;
            const el = (
              <circle key={s.label} cx="21" cy="21" r="15.9155" fill="none" stroke={s.color} strokeWidth="5"
                strokeDasharray={`${pct} ${100 - pct}`} strokeDashoffset={25 - acc} className="seg" style={{ animationDelay: `${i * 150}ms` }} />
            );
            acc += pct;
            return el;
          })}
        </svg>
        <div className="donut-c"><strong>{center}</strong><small>{sub}</small></div>
      </div>
      <ul className="legend">
        {segments.map((s) => (<li key={s.label}><i style={{ background: s.color }} />{s.label}<b>{s.value}</b></li>))}
      </ul>
    </div>
  );
}
