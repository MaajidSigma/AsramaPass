"use client";
import { useEffect, useState } from "react";

const pad = (n) => String(n).padStart(2, "0");

export default function Countdown({ target, start, variant = "full" }) {
  const [now, setNow] = useState(null);
  useEffect(() => {
    setNow(Date.now());
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);
  if (now === null) return <span className="cd chip-green">--:--:--</span>;

  const tgt = new Date(target).getTime();
  const diff = tgt - now;
  const late = diff < 0;
  const s = Math.abs(Math.floor(diff / 1000));
  const text = `${pad(Math.floor(s / 3600))}:${pad(Math.floor((s % 3600) / 60))}:${pad(s % 60)}`;
  const tone = late ? "red" : diff < 30 * 60000 ? "amber" : "green";

  if (variant === "chip") return <span className={"cd chip-" + tone}>{late ? "Telat " : ""}{text}</span>;

  const total = start ? tgt - new Date(start).getTime() : 0;
  const pct = total > 0 ? Math.max(0, Math.min(1, (now - new Date(start).getTime()) / total)) : 0;
  return (
    <div className={"cd-full " + tone}>
      <small>{late ? "Melewati batas kembali" : "Waktu tersisa sampai batas kembali"}</small>
      <strong>{late ? "-" : ""}{text}</strong>
      {total > 0 && <div className="cd-bar"><i style={{ width: `${pct * 100}%` }} /></div>}
    </div>
  );
}
