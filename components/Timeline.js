import Icon from "./Icon";

// items: [{ title, desc, time, state: "done" | "current" | "todo" | "bad" }]
export default function Timeline({ items }) {
  return (
    <ol className="timeline">
      {items.map((it, i) => (
        <li key={i} className={it.state} style={{ animationDelay: `${i * 90}ms` }}>
          <span className="tl-dot">
            {it.state === "done" && <Icon name="check" size={13} />}
            {it.state === "bad" && <Icon name="x" size={13} />}
          </span>
          <div>
            <strong>{it.title}</strong>
            {it.desc && <p>{it.desc}</p>}
          </div>
          {it.time && <time>{it.time}</time>}
        </li>
      ))}
    </ol>
  );
}
